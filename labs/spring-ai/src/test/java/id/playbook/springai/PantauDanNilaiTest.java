package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static id.playbook.springai.ServerTiruan.tool;
import static org.assertj.core.api.Assertions.assertThat;

import id.playbook.springai.ServerTiruan.PanggilanTool;
import id.playbook.springai.rekening.RekeningTools;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.evaluation.FactCheckingEvaluator;
import org.springframework.ai.chat.evaluation.RelevancyEvaluator;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.evaluation.EvaluationRequest;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class PantauDanNilaiTest extends UjiDenganServerTiruan {

    @Autowired ChatClient.Builder builder;
    @Autowired MeterRegistry metrik;
    @Autowired RekeningTools rekeningTools;
    @Autowired EmbeddingModel embedding;
    @Autowired VectorStore penyimpanan;

    @Test
    void metrik_token_dan_durasi_tercatat_tanpa_isi_prompt(CapturedOutput log) {
        double masuk = token("input");
        double keluar = token("output");
        MODEL.balas(teks("Baik.", 120, 8));

        builder.build().prompt("Nomor kartu saya 4000-0000-0000-0002").call().content();

        assertThat(token("input") - masuk).isEqualTo(120);
        assertThat(token("output") - keluar).isEqualTo(8);
        assertThat(metrik.find("gen_ai.client.operation").timers()).isNotEmpty();
        assertThat(metrik.find("spring.ai.chat.client").timers()).isNotEmpty();
        assertThat(log).doesNotContain("4000-0000-0000-0002");
    }

    @Test
    void pemakaian_token_dijumlahkan_dari_semua_putaran_tool() {
        MODEL.balas(tool(new PanggilanTool("call_1", "cek_saldo", "{\"nomorRekening\":\"1111000011\"}")),
                teks("Saldo Anda Rp5.000.000.", 50, 12));
        var r = builder.build().prompt("Saldo?").tools(rekeningTools)
                .toolContext(Map.of(RekeningTools.NASABAH, "budi")).call().chatResponse();
        assertThat(r.getMetadata().getUsage().getTotalTokens()).isEqualTo(30 + 62);
    }

    @Test
    void penyimpanan_vektor_buatan_sendiri_diam_tanpa_registry() {
        long awal = pencarianTercatat();
        SimpleVectorStore.builder(embedding).build().similaritySearch("denda");
        assertThat(pencarianTercatat()).isEqualTo(awal);

        penyimpanan.similaritySearch("denda"); // bean lab, diberi observationRegistry
        assertThat(pencarianTercatat()).isEqualTo(awal + 1);
    }

    @Test
    void metrics_hanya_untuk_operasional() {
        assertThat(jalankan(permintaan("budi", "/actuator/metrics").GET().build()).statusCode()).isEqualTo(403);
        assertThat(jalankan(permintaan("operasional", "/actuator/metrics").GET().build()).statusCode()).isEqualTo(200);
    }

    @Test
    void penilai_hanya_menerima_kata_yes() {
        var permintaan = new EvaluationRequest("Berapa dendanya?",
                List.of(new Document("Denda 1 persen, paling banyak Rp100.000.")), "Dendanya 5 persen.");
        var relevansi = new RelevancyEvaluator(builder);
        var fakta = FactCheckingEvaluator.builder(builder).build();

        MODEL.balas(teks("YES"), teks("Yes."), teks("NO"));
        assertThat(relevansi.evaluate(permintaan).isPass()).isTrue();
        assertThat(relevansi.evaluate(permintaan).isPass()).isFalse(); // titik di akhir saja sudah membuatnya gagal
        assertThat(relevansi.evaluate(permintaan).isPass()).isFalse();

        MODEL.balas(teks("no"));
        assertThat(fakta.evaluate(permintaan).isPass()).isFalse();
        // Penilai juga panggilan model biasa: dokumen dan klaimnya ikut dikirim dan ditagih.
        assertThat(MODEL.requestChat(3).at("/messages/0/content").asString())
                .contains("Denda 1 persen, paling banyak Rp100.000.", "Dendanya 5 persen.");
    }

    private long pencarianTercatat() {
        return metrik.find("db.vector.client.operation").timers().stream().mapToLong(Timer::count).sum();
    }

    private double token(String jenis) {
        return metrik.find("gen_ai.client.token.usage").tag("gen_ai.token.type", jenis).counters().stream()
                .mapToDouble(c -> c.count()).sum();
    }
}
