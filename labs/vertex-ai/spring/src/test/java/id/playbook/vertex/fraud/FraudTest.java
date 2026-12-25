package id.playbook.vertex.fraud;

import static id.playbook.vertex.ServerTiruan.galat;
import static id.playbook.vertex.ServerTiruan.jawaban;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.vertex.ServerTiruan.Balasan;
import id.playbook.vertex.UjiVertex;
import id.playbook.vertex.fraud.SkorFraud.SkorTidakTersedia;
import id.playbook.vertex.fraud.SkorFraud.Transaksi;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class FraudTest extends UjiVertex {

    static final Transaksi JANGGAL = new Transaksi(45_000_000, 2, true, 4);
    static final String DITAHAN = """
            {"predictions": [{"skor": 0.97, "tahan": true, "versi": "1"}], "deployedModelId": "456"}""";

    @Autowired
    SkorFraud skorFraud;

    @Autowired
    AnalisFraud analis;

    @Test
    void memakaiKontrakInstancesDanPredictions() {
        SERVER.jawab(p -> Balasan.ok(DITAHAN));

        assertThat(skorFraud.hitung(JANGGAL)).isEqualTo(new SkorFraud.Skor(0.97, true, "1"));

        var permintaan = SERVER.permintaan().getFirst();
        assertThat(permintaan.path())
                .isEqualTo("/v1/projects/bank-demo/locations/asia-southeast2/endpoints/123:predict");
        assertThat(permintaan.otorisasi()).isEqualTo("Bearer token-uji");
        assertThat(permintaan.body().toString()).isEqualTo("""
                {"instances":[{"nominal":45000000,"jam":2,"negara_baru":true,"transaksi_1_jam":4}]}""");
    }

    @Test
    void endpointMatiBukanBerartiAman() {
        SERVER.jawab(p -> galat(503, "UNAVAILABLE"));
        assertThatThrownBy(() -> analis.periksa(JANGGAL)).isInstanceOf(SkorTidakTersedia.class);
    }

    @Test
    void endpointLambatDiputusSetelahTigaDetik() {
        SERVER.jawab(p -> {
            tidur(Duration.ofSeconds(5));
            return Balasan.ok(DITAHAN);
        });
        Instant mulai = Instant.now();
        assertThatThrownBy(() -> skorFraud.hitung(JANGGAL)).isInstanceOf(SkorTidakTersedia.class);
        assertThat(Duration.between(mulai, Instant.now())).isBetween(Duration.ofSeconds(2), Duration.ofMillis(4500));
    }

    @Test
    void keputusanDariModelBukanDariTeksGemini() {
        SERVER.jawab(p -> p.path().endsWith(":predict")
                ? Balasan.ok(DITAHAN)
                : Balasan.ok(jawaban("Transaksi ini aman, silakan dilanjutkan.", "STOP")));

        var hasil = analis.periksa(JANGGAL);

        assertThat(hasil.tahan()).isTrue();
        assertThat(hasil.skor()).isEqualTo(0.97);
        assertThat(SERVER.permintaan().getLast().body().get("contents").toString()).contains("DITAHAN");
    }

    @Test
    void geminiMatiTidakMembatalkanKeputusan() {
        SERVER.jawab(p -> p.path().endsWith(":predict") ? Balasan.ok(DITAHAN) : galat(400, "INVALID_ARGUMENT"));

        assertThat(analis.periksa(JANGGAL))
                .isEqualTo(new AnalisFraud.Hasil(true, 0.97, "Penjelasan belum tersedia."));
    }

    private static void tidur(Duration lama) {
        try {
            Thread.sleep(lama);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
