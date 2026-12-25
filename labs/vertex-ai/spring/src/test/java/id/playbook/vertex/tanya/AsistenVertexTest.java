package id.playbook.vertex.tanya;

import static id.playbook.vertex.ServerTiruan.galat;
import static id.playbook.vertex.ServerTiruan.jawaban;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.vertex.ServerTiruan.Balasan;
import id.playbook.vertex.UjiVertex;
import id.playbook.vertex.tanya.AsistenVertex.JawabanDiblokir;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;

class AsistenVertexTest extends UjiVertex {

    @Autowired
    AsistenVertex asisten;

    @Autowired
    ChatClient.Builder builder;

    @Test
    void permintaanMemakaiProjectLokasiDanModelDariProperti() {
        SERVER.jawab(p -> Balasan.ok(jawaban("Gratis.", "STOP")));

        var hasil = asisten.tanya("Berapa biaya transfer antarrekening?");

        assertThat(hasil).isEqualTo(new AsistenVertex.Jawaban("Gratis.", false, 40, 123));
        var permintaan = SERVER.permintaan().getFirst();
        assertThat(permintaan.path()).isEqualTo("/v1beta1/projects/bank-demo/locations/global"
                + "/publishers/google/models/gemini-3.8-flash:generateContent");
        assertThat(permintaan.otorisasi()).isEqualTo("Bearer token-uji");
        assertThat(permintaan.batasWaktu()).isEqualTo("30");
        var konfigurasi = permintaan.body().get("generationConfig");
        assertThat(konfigurasi.get("maxOutputTokens").asInt()).isEqualTo(1024);
        assertThat(konfigurasi.get("thinkingConfig").toString()).contains("LOW");
    }

    @Test
    void jawabanTerpotongDitandai() {
        SERVER.jawab(p -> Balasan.ok(jawaban("Biaya transfer adalah", "MAX_TOKENS")));
        assertThat(asisten.tanya("Biaya?").terpotong()).isTrue();
    }

    @Test
    void pertanyaanDiblokir() {
        SERVER.jawab(p -> Balasan.ok("""
                {"promptFeedback": {"blockReason": "PROHIBITED_CONTENT"}, "usageMetadata": {"promptTokenCount": 5}}"""));
        assertThatThrownBy(() -> asisten.tanya("...")).isInstanceOf(JawabanDiblokir.class);
        // Kode yang langsung mengambil content() tidak mendapat exception, hanya null.
        assertThat(builder.build().prompt("...").call().content()).isNull();
    }

    @Test
    void jawabanBerisiDataPribadiDiblokir() {
        SERVER.jawab(p -> Balasan.ok("""
                {"candidates": [{"finishReason": "SPII"}], "usageMetadata": {"promptTokenCount": 5}}"""));
        assertThatThrownBy(() -> asisten.tanya("...")).isInstanceOf(JawabanDiblokir.class).hasMessageContaining("SPII");
        assertThat(builder.build().prompt("...").call().content()).isNullOrEmpty();
    }

    @Test
    void galat429DicobaTigaKaliLaluMenyerah() {
        SERVER.jawab(p -> galat(429, "RESOURCE_EXHAUSTED"));
        assertThatThrownBy(() -> asisten.tanya("Biaya?")).hasStackTraceContaining("429");
        assertThat(SERVER.permintaan()).hasSize(3);
    }

    @Test
    void galat400TidakDiulang() {
        SERVER.jawab(p -> galat(400, "INVALID_ARGUMENT"));
        assertThatThrownBy(() -> asisten.tanya("Biaya?")).hasStackTraceContaining("400");
        assertThat(SERVER.permintaan()).hasSize(1);
    }
}
