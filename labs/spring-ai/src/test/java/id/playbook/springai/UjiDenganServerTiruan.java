package id.playbook.springai;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/**
 * Aplikasi sungguhan di port acak; hanya model OpenAI-nya yang diganti {@link ServerTiruan}. Property
 * spring.ai.retry sengaja diisi: KetahananTest membuktikan nilainya tidak berpengaruh ke OpenAI.
 */
@Import(ContohBermasalah.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "spring.ai.retry.max-attempts=1")
abstract class UjiDenganServerTiruan {

    protected static final ServerTiruan MODEL = new ServerTiruan();
    protected static final HttpClient HTTP = HttpClient.newHttpClient();

    @LocalServerPort
    protected int port;

    @DynamicPropertySource
    static void arahkanKeServerTiruan(DynamicPropertyRegistry r) {
        r.add("spring.ai.openai.base-url", MODEL::alamat);
        r.add("spring.ai.openai.api-key", () -> "kunci-tiruan");
    }

    @BeforeEach
    void bersihkanServerTiruan() {
        MODEL.bersihkan();
    }

    protected HttpRequest.Builder permintaan(String pengguna, String path) {
        String kunci = Base64.getEncoder().encodeToString((pengguna + ":rahasia-lokal").getBytes(StandardCharsets.UTF_8));
        return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Basic " + kunci)
                .header("Content-Type", "application/json");
    }

    protected HttpResponse<String> kirim(String pengguna, String path, String json) {
        return jalankan(permintaan(pengguna, path).POST(HttpRequest.BodyPublishers.ofString(json)).build());
    }

    protected HttpResponse<String> jalankan(HttpRequest request) {
        try {
            return HTTP.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
