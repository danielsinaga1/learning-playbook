package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.status;
import static id.playbook.springai.ServerTiruan.teks;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration;
import org.springframework.ai.model.openai.autoconfigure.OpenAiChatAutoConfiguration;
import org.springframework.ai.model.tool.autoconfigure.ToolCallingAutoConfiguration;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.util.ClassUtils;

/** Retry dan timeout mana yang benar-benar berlaku untuk starter OpenAI. */
class KetahananTest extends UjiDenganServerTiruan {

    @Autowired ChatClient.Builder builder;

    /** Konteks kecil untuk mencoba nilai property lain tanpa menyalakan seluruh aplikasi. */
    private final ApplicationContextRunner konteks = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(ToolCallingAutoConfiguration.class,
                    OpenAiChatAutoConfiguration.class, ChatClientAutoConfiguration.class))
            .withPropertyValues("spring.ai.openai.api-key=kunci-tiruan", "spring.ai.openai.base-url=" + MODEL.alamat());

    @Test
    void spring_ai_retry_tidak_berpengaruh_ke_openai() {
        MODEL.balasSelalu(status(500, "sedang gangguan"));

        assertThatThrownBy(() -> builder.build().prompt("halo").call().content()).isInstanceOf(RuntimeException.class);

        // spring.ai.retry.max-attempts=1, tetapi yang dipakai spring.ai.openai.max-retries=2.
        assertThat(MODEL.requestChat()).hasSize(1 + 2);
        // Library spring-ai-retry bahkan tidak ikut terpasang bersama starter OpenAI.
        assertThat(ClassUtils.isPresent("org.springframework.ai.retry.RetryUtils", null)).isFalse();
    }

    @Test
    void max_retries_openai_menghitung_percobaan_ulang_bukan_total() {
        MODEL.balasSelalu(status(500, "sedang gangguan"));
        assertThat(panggilanSaatGagal("spring.ai.openai.max-retries=0")).isEqualTo(1);
        assertThat(panggilanSaatGagal("spring.ai.openai.max-retries=1")).isEqualTo(2);
    }

    @Test
    void kena_batas_laju_dicoba_lagi_tapi_permintaan_salah_tidak() {
        MODEL.balas(status(429, "terlalu banyak permintaan"), teks("Sudah normal."));
        assertThat(builder.build().prompt("halo").call().content()).isEqualTo("Sudah normal.");
        assertThat(MODEL.requestChat()).hasSize(2);

        MODEL.bersihkan();
        MODEL.balasSelalu(status(400, "parameter tidak didukung"));
        assertThatThrownBy(() -> builder.build().prompt("halo").call().content()).isInstanceOf(RuntimeException.class);
        assertThat(MODEL.requestChat()).hasSize(1);
    }

    @Test
    void timeout_memutus_panggilan_yang_menggantung() {
        MODEL.balasSelalu((x, request) -> {
            tidur(3000);
            teks("terlambat").kirim(x, request);
        });
        konteks.withPropertyValues("spring.ai.openai.max-retries=0", "spring.ai.openai.timeout=400ms").run(k -> {
            var klien = k.getBean(ChatClient.Builder.class).build();
            long mulai = System.nanoTime();
            assertThatThrownBy(() -> klien.prompt("halo").call().content())
                    // Bukan akar penyebab: akarnya berbeda tergantung batas baca atau batas panggilan yang habis dulu.
                    .hasCauseInstanceOf(java.io.InterruptedIOException.class);
            assertThat((System.nanoTime() - mulai) / 1_000_000).isLessThan(2500);
        });
    }

    private int panggilanSaatGagal(String property) {
        int sebelum = MODEL.requestChat().size();
        konteks.withPropertyValues(property).run(k -> {
            var klien = k.getBean(ChatClient.Builder.class).build();
            assertThatThrownBy(() -> klien.prompt("halo").call().content()).isInstanceOf(RuntimeException.class);
        });
        return MODEL.requestChat().size() - sebelum;
    }

    private static void tidur(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
