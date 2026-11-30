package id.playbook.hackerrank.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.OutputStream;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Server tiruan berformat jsonmock (page, per_page, total, total_pages, data) dengan data fiktif di ../kasus/rest. */
class RestTest {

    private static HttpServer server;
    private static String base;
    private static final AtomicInteger REQUEST = new AtomicInteger();

    @BeforeAll
    static void mulai() throws IOException {
        JsonArray transaksi = baca("transaksi.json");
        JsonArray poin = baca("poin.json");
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/transactions", ex -> halaman(ex, transaksi));
        server.createContext("/api/poin", ex -> halaman(ex, poin));
        server.createContext("/api/rusak", ex -> kirim(ex, 500, "{\"error\":\"internal\"}"));
        server.start();
        base = "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @AfterAll
    static void berhenti() {
        server.stop(0);
    }

    @Test
    void totalDebitKreditDariSemuaHalamanDenganBigDecimal() throws IOException {
        REQUEST.set(0);
        BigDecimal[] dewi = MutasiNasabah.totalDebitKredit(base, 1); // 11 transaksi = 2 halaman
        assertThat(dewi[0]).isEqualByComparingTo("16943.99");
        assertThat(dewi[1]).isEqualByComparingTo("5747.94");
        assertThat(REQUEST.get()).isEqualTo(2);
        assertThat(MutasiNasabah.totalDebitKredit(base, 2)[0]).isEqualByComparingTo("15847.05");
        BigDecimal[] kosong = MutasiNasabah.totalDebitKredit(base, 4);
        assertThat(kosong[0]).isEqualByComparingTo("0");
        assertThat(kosong[1]).isEqualByComparingTo("0");
    }

    @Test
    void kotaTeratasSeriDiurutkanMenurutNama() throws IOException {
        assertThat(MutasiNasabah.kotaTeratas(base, 1)).isEqualTo("Bandung"); // Bandung, Medan, Surabaya: masing-masing 3
        assertThat(MutasiNasabah.kotaTeratas(base, 2)).isEqualTo("Surabaya");
        assertThat(MutasiNasabah.kotaTeratas(base, 3)).isEqualTo("Jakarta");
        assertThat(MutasiNasabah.kotaTeratas(base, 4)).isEmpty();
    }

    @Test
    void sumAllPagesMembacaAngkaBerformatString() throws IOException {
        assertThat(Result.sumAllPages(base + "/api/poin", "points")).isEqualTo(562); // 23 item = 3 halaman
        assertThat(Result.sumAllPages(base + "/api/poin?merchant=" + Result.param("Kopi Nusantara"), "points"))
                .isEqualTo(228);
    }

    @Test
    void parameterDenganSpasiDanAmpersandHarusDiEncode() throws IOException {
        assertThat(Result.param("Siti & Co")).isEqualTo("Siti+%26+Co");
        List<JsonObject> benar = MutasiNasabah.semuaData(base + "/api/transactions?userName=" + Result.param("Siti & Co"));
        assertThat(benar).hasSize(6);
        // tanpa encode, "&" memotong parameter: server menerima userName="Siti " dan parameter liar " Co"
        assertThat(MutasiNasabah.semuaData(base + "/api/transactions?userName=Siti%20&%20Co")).isEmpty();
    }

    @Test
    void statusSelain200MenjadiException() {
        assertThatThrownBy(() -> Result.getJson(base + "/api/rusak")).isInstanceOf(IOException.class).hasMessageContaining("HTTP 500");
    }

    @Test
    void parsingNominalString() {
        assertThat(MutasiNasabah.uang("$1,670.57")).isEqualByComparingTo("1670.57");
        assertThat(MutasiNasabah.uang("$99.18")).isEqualByComparingTo("99.18");
    }

    // ---- server tiruan ----

    private static void halaman(HttpExchange ex, JsonArray semua) throws IOException {
        REQUEST.incrementAndGet();
        Map<String, String> q = query(ex.getRequestURI().getRawQuery());
        int page = Integer.parseInt(q.getOrDefault("page", "1"));
        List<JsonElement> cocok = new ArrayList<>();
        for (JsonElement e : semua) {
            boolean lolos = true;
            for (Map.Entry<String, String> f : q.entrySet()) {
                if (f.getKey().equals("page")) continue;
                JsonElement nilai = e.getAsJsonObject().get(f.getKey());
                if (nilai == null || !nilai.getAsString().equals(f.getValue())) lolos = false;
            }
            if (lolos) cocok.add(e);
        }
        int perPage = 10;
        int totalPages = (cocok.size() + perPage - 1) / perPage;
        JsonArray data = new JsonArray();
        for (int i = (page - 1) * perPage; i < Math.min(cocok.size(), page * perPage); i++) data.add(cocok.get(i));
        JsonObject res = new JsonObject();
        res.addProperty("page", page);
        res.addProperty("per_page", perPage);
        res.addProperty("total", cocok.size());
        res.addProperty("total_pages", totalPages);
        res.add("data", data);
        kirim(ex, 200, res.toString());
    }

    private static Map<String, String> query(String raw) {
        Map<String, String> q = new HashMap<>();
        if (raw == null) return q;
        for (String bagian : raw.split("&")) {
            String[] kv = bagian.split("=", 2);
            q.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8), kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "");
        }
        return q;
    }

    private static void kirim(HttpExchange ex, int status, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(status, b.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(b);
        }
    }

    private static JsonArray baca(String nama) throws IOException {
        return new Gson().fromJson(Files.readString(Path.of("..", "kasus", "rest", nama)), JsonArray.class);
    }
}
