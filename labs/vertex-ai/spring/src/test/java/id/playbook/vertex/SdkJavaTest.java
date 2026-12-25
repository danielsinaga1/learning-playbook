package id.playbook.vertex;

import static id.playbook.vertex.ServerTiruan.jawaban;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import com.google.genai.types.HttpRetryOptions;
import id.playbook.vertex.ServerTiruan.Balasan;
import java.io.InterruptedIOException;
import org.junit.jupiter.api.Test;

/** Perilaku SDK com.google.genai tanpa Spring, sebagai pembanding SDK Python. */
class SdkJavaTest {

    static final ServerTiruan SERVER = new ServerTiruan();
    static final String MODEL = "gemini-3.8-flash";

    static Client klien(int timeoutMilidetik) {
        return Client.builder()
                .vertexAI(true)
                .project("bank-demo")
                .location("global")
                .credentials(UjiVertex.kredensial())
                .httpOptions(HttpOptions.builder()
                        .baseUrl(SERVER.url())
                        .timeout(timeoutMilidetik)
                        .retryOptions(HttpRetryOptions.builder().attempts(3).initialDelay(0.01).maxDelay(0.02).build())
                        .build())
                .build();
    }

    @Test
    void pertanyaanDitolakMenghasilkanTeksNull() {
        SERVER.jawab(p -> Balasan.ok("""
                {"promptFeedback": {"blockReason": "PROHIBITED_CONTENT"}, "usageMetadata": {"promptTokenCount": 5}}"""));
        assertThat(klien(5_000).models.generateContent(MODEL, "...", null).text()).isNull();
    }

    @Test
    void tokenBerpikirAdalahFieldTersendiri() {
        SERVER.jawab(p -> Balasan.ok(jawaban("Gratis.", "STOP")));
        var pemakaian = klien(5_000).models.generateContent(MODEL, "Biaya?", null).usageMetadata().orElseThrow();
        assertThat(pemakaian.candidatesTokenCount()).hasValue(3);
        assertThat(pemakaian.thoughtsTokenCount()).hasValue(120);
    }

    /** Berbeda dengan SDK Python, yang ikut mengulang permintaan yang habis waktu. */
    @Test
    void permintaanYangHabisWaktuTidakDiulang() {
        SERVER.jawab(p -> {
            try {
                Thread.sleep(1_500);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return Balasan.ok(jawaban("terlambat", "STOP"));
        });
        assertThatThrownBy(() -> klien(400).models.generateContent(MODEL, "Halo", null))
                .hasCauseInstanceOf(InterruptedIOException.class);
        assertThat(SERVER.permintaan()).hasSize(1);
    }
}
