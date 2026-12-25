package id.playbook.springai;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Meniru dua endpoint OpenAI, /v1/chat/completions dan /v1/embeddings, di localhost. Test menaruh
 * balasan yang diinginkan, lalu membaca request yang benar-benar dikirim Spring AI. Tidak ada model
 * sungguhan di sini: yang diuji adalah kode kita dan Spring AI, bukan kecerdasan model.
 *
 * <p>Dua aturan API asli ikut ditiru dari dokumentasi OpenAI: skema strict harus mewajibkan semua
 * field, dan pemakaian token saat streaming hanya dikirim kalau diminta.
 */
public final class ServerTiruan {

    /** Menulis satu balasan ke koneksi HTTP. */
    @FunctionalInterface
    public interface Balasan {
        void kirim(HttpExchange x, JsonNode request) throws IOException;
    }

    /** Satu permintaan tool dari "model". */
    public record PanggilanTool(String id, String nama, String argumenJson) {}

    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final int DIMENSI = 256;

    private final HttpServer server;
    private final Queue<Balasan> skrip = new ConcurrentLinkedQueue<>();
    private final List<JsonNode> chat = new CopyOnWriteArrayList<>();
    private final List<JsonNode> embedding = new CopyOnWriteArrayList<>();
    private volatile Balasan tanpaSkrip = status(400, "skrip balasan kosong");

    public ServerTiruan() {
        try {
            server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        server.createContext("/v1/chat/completions", this::layaniChat);
        server.createContext("/v1/embeddings", this::layaniEmbedding);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
    }

    /** Nilai untuk spring.ai.openai.base-url. */
    public String alamat() {
        return "http://localhost:" + server.getAddress().getPort() + "/v1";
    }

    public void bersihkan() {
        skrip.clear();
        chat.clear();
        embedding.clear();
        tanpaSkrip = status(400, "skrip balasan kosong");
    }

    public ServerTiruan balas(Balasan... balasan) {
        skrip.addAll(List.of(balasan));
        return this;
    }

    /** Dipakai saat skrip habis. Bawaannya error 400 supaya panggilan yang tidak diduga ketahuan. */
    public void balasSelalu(Balasan balasan) {
        tanpaSkrip = balasan;
    }

    /** Body JSON setiap request chat, urut waktu. */
    public List<JsonNode> requestChat() {
        return List.copyOf(chat);
    }

    public JsonNode requestChat(int urutan) {
        return chat.get(urutan);
    }

    public List<JsonNode> requestEmbedding() {
        return List.copyOf(embedding);
    }

    // ---- bentuk balasan ----

    public static Balasan teks(String isi) {
        return teks(isi, 20, 10);
    }

    public static Balasan teks(String isi, int tokenMasuk, int tokenKeluar) {
        return selesai(Map.of("role", "assistant", "content", isi), "stop", tokenMasuk, tokenKeluar);
    }

    /** Model meminta satu atau beberapa tool dijalankan. */
    public static Balasan tool(PanggilanTool... panggilan) {
        var toolCalls = new ArrayList<Map<String, Object>>();
        for (var p : panggilan) {
            toolCalls.add(Map.of("id", p.id(), "type", "function",
                    "function", Map.of("name", p.nama(), "arguments", p.argumenJson())));
        }
        return selesai(Map.of("role", "assistant", "content", "", "tool_calls", toolCalls), "tool_calls", 20, 10);
    }

    public static Balasan status(int kode, String pesan) {
        return (x, request) -> tulis(x, kode, "application/json",
                JSON.writeValueAsBytes(Map.of("error", Map.of("message", pesan, "type", "tiruan"))));
    }

    /** Streaming: setiap potongan dikirim dan di-flush sendiri, dengan jeda di antaranya. */
    public static Balasan alir(long jedaMs, String... potongan) {
        return (x, request) -> {
            x.getResponseHeaders().set("Content-Type", "text/event-stream");
            x.sendResponseHeaders(200, 0);
            try (var out = x.getResponseBody()) {
                for (int i = 0; i < potongan.length; i++) {
                    out.write(kejadian(Map.of("content", potongan[i]), null));
                    out.flush();
                    tidur(jedaMs);
                }
                out.write(kejadian(Map.of(), "stop"));
                if (request.at("/stream_options/include_usage").asBoolean(false)) {
                    out.write(potongan(List.of(), Map.of("prompt_tokens", 20, "completion_tokens", 10,
                            "total_tokens", 30)));
                }
                out.write("data: [DONE]\n\n".getBytes(StandardCharsets.UTF_8));
            }
        };
    }

    // ---- pelayan ----

    private void layaniChat(HttpExchange x) throws IOException {
        JsonNode request = JSON.readTree(x.getRequestBody().readAllBytes());
        chat.add(request);
        String fieldOpsional = fieldOpsionalDiSkemaStrict(request);
        if (fieldOpsional != null) {
            status(400, "Invalid schema: 'required' must include every key in properties. Missing '"
                    + fieldOpsional + "'.").kirim(x, request);
            return;
        }
        Balasan b = skrip.poll();
        (b != null ? b : tanpaSkrip).kirim(x, request);
    }

    private static String fieldOpsionalDiSkemaStrict(JsonNode request) {
        JsonNode format = request.at("/response_format/json_schema");
        if (!format.path("strict").asBoolean(false)) {
            return null;
        }
        var wajib = new ArrayList<String>();
        format.at("/schema/required").forEach(n -> wajib.add(n.asString()));
        return format.at("/schema/properties").propertyNames().stream()
                .filter(nama -> !wajib.contains(nama)).findFirst().orElse(null);
    }

    private void layaniEmbedding(HttpExchange x) throws IOException {
        JsonNode body = JSON.readTree(x.getRequestBody().readAllBytes());
        embedding.add(body);
        var data = new ArrayList<Map<String, Object>>();
        int i = 0;
        for (JsonNode masukan : body.get("input").isArray() ? body.get("input") : List.of(body.get("input"))) {
            data.add(Map.of("object", "embedding", "index", i++, "embedding", vektor(masukan.asString())));
        }
        tulis(x, 200, "application/json", JSON.writeValueAsBytes(Map.of("object", "list", "data", data,
                "model", "embedding-tiruan", "usage", Map.of("prompt_tokens", 5, "total_tokens", 5))));
    }

    /**
     * Embedding tiruan: hitungan kata, jadi "mirip" di sini berarti berbagi kata yang sama. Embedding
     * sungguhan menangkap makna; angka skornya tidak bisa dibandingkan dengan yang di test ini.
     */
    static double[] vektor(String teks) {
        double[] v = new double[DIMENSI];
        v[0] = 0.01; // vektor nol tidak punya arah, cosine similarity-nya tidak terdefinisi
        for (String kata : teks.toLowerCase(Locale.ROOT).split("[^a-z0-9]+")) {
            if (kata.length() > 3) {
                v[1 + Math.floorMod(kata.hashCode(), DIMENSI - 1)] += 1;
            }
        }
        return v;
    }

    private static Balasan selesai(Map<String, Object> pesan, String alasan, int tokenMasuk, int tokenKeluar) {
        return (x, request) -> tulis(x, 200, "application/json", JSON.writeValueAsBytes(Map.of(
                "id", "chatcmpl-tiruan", "object", "chat.completion", "created", 1, "model", "model-tiruan",
                "choices", List.of(Map.of("index", 0, "message", pesan, "finish_reason", alasan)),
                "usage", Map.of("prompt_tokens", tokenMasuk, "completion_tokens", tokenKeluar,
                        "total_tokens", tokenMasuk + tokenKeluar))));
    }

    private static byte[] kejadian(Map<String, Object> delta, String alasan) {
        var pilihan = new HashMap<String, Object>(Map.of("index", 0, "delta", delta));
        pilihan.put("finish_reason", alasan);
        return potongan(List.of(pilihan), null);
    }

    private static byte[] potongan(List<Map<String, Object>> pilihan, Map<String, Object> pemakaian) {
        var isi = new HashMap<String, Object>(Map.of("id", "chatcmpl-tiruan", "object", "chat.completion.chunk",
                "created", 1, "model", "model-tiruan", "choices", pilihan));
        isi.put("usage", pemakaian);
        return ("data: " + JSON.writeValueAsString(isi) + "\n\n").getBytes(StandardCharsets.UTF_8);
    }

    private static void tulis(HttpExchange x, int kode, String tipe, byte[] isi) throws IOException {
        x.getResponseHeaders().set("Content-Type", tipe);
        x.sendResponseHeaders(kode, isi.length);
        try (var out = x.getResponseBody()) {
            out.write(isi);
        }
    }

    private static void tidur(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
