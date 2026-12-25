package id.playbook.vertex;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import java.util.function.Function;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Server HTTP lokal yang berperan sebagai Vertex AI. Tidak ada panggilan ke Google Cloud. */
public final class ServerTiruan {

    public record Permintaan(String path, String otorisasi, String batasWaktu, JsonNode body) {
    }

    public record Balasan(int status, String body) {
        public static Balasan ok(String body) {
            return new Balasan(200, body);
        }
    }

    private static final JsonMapper JSON = new JsonMapper();

    private final HttpServer server;
    private final List<Permintaan> permintaan = new CopyOnWriteArrayList<>();
    private volatile Function<Permintaan, Balasan> penjawab;

    public ServerTiruan() {
        try {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/", this::layani);
        server.start();
    }

    public String url() {
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    public void jawab(Function<Permintaan, Balasan> penjawab) {
        permintaan.clear();
        this.penjawab = penjawab;
    }

    public List<Permintaan> permintaan() {
        return permintaan;
    }

    private void layani(HttpExchange x) throws IOException {
        byte[] mentah = x.getRequestBody().readAllBytes();
        var masuk = new Permintaan(
                x.getRequestURI().getPath(),
                x.getRequestHeaders().getFirst("Authorization"),
                x.getRequestHeaders().getFirst("X-Server-Timeout"),
                mentah.length == 0 ? null : JSON.readTree(mentah));
        permintaan.add(masuk);
        Balasan balasan = penjawab.apply(masuk);
        byte[] isi = balasan.body().getBytes(StandardCharsets.UTF_8);
        x.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");
        x.sendResponseHeaders(balasan.status(), isi.length);
        x.getResponseBody().write(isi);
        x.close();
    }

    public static String jawaban(String teks, String alasanSelesai) {
        return """
                {"candidates": [{"content": {"role": "model", "parts": [{"text": %s}]}, "finishReason": "%s"}],
                 "usageMetadata": {"promptTokenCount": 40, "candidatesTokenCount": 3,
                                   "thoughtsTokenCount": 120, "totalTokenCount": 163}}
                """.formatted(JSON.writeValueAsString(teks), alasanSelesai);
    }

    public static Balasan galat(int kode, String status) {
        return new Balasan(kode, """
                {"error": {"code": %d, "message": "Resource exhausted, please try again later.", "status": "%s"}}
                """.formatted(kode, status));
    }
}
