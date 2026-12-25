package id.playbook.vertex;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.google.auth.oauth2.GoogleCredentials;
import id.playbook.vertex.fraud.AnalisFraud;
import id.playbook.vertex.fraud.SkorFraud.Transaksi;
import id.playbook.vertex.kebijakan.TanyaKebijakan;
import java.io.FileInputStream;
import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.bean.override.convention.TestBean;

/**
 * Membaca indeks yang diisi Python dan memanggil model yang dilatih Python.
 * Dijalankan oleh uji-lintas-bahasa.mjs, yang menyiapkan database dan kedua server.
 */
@EnabledIfEnvironmentVariable(named = "LINTAS_KREDENSIAL", matches = ".+")
@SpringBootTest(properties = "kebijakan.ambang=0.2")
class LintasBahasaTest {

    @TestBean
    GoogleCredentials kredensial;

    /** Service account palsu; tokennya diambil lewat alur asli dari server tiruan. */
    static GoogleCredentials kredensial() throws IOException {
        try (var berkas = new FileInputStream(System.getenv("LINTAS_KREDENSIAL"))) {
            return GoogleCredentials.fromStream(berkas)
                    .createScoped("https://www.googleapis.com/auth/cloud-platform");
        }
    }

    @Autowired
    TanyaKebijakan kebijakan;

    @Autowired
    AnalisFraud analis;

    @Autowired
    ApplicationRunner penjagaIndeks;

    @Autowired
    JdbcClient db;

    @Test
    void menjawabDariPotonganYangDitulisPython() {
        // Server tiruan mengembalikan isi permintaan, jadi terlihat konteks apa yang diterima model.
        var jawaban = kebijakan.tanya("Berapa biaya transfer BI-FAST ke bank lain?");
        assertThat(jawaban.teks()).contains("Transfer BI-FAST ke bank lain dikenai biaya Rp2.500");
        assertThat(jawaban.sumber()).containsExactly("biaya-transfer.md");
    }

    @Test
    void dokumenInternalTidakPernahSampaiKeModel() {
        var jawaban = kebijakan.tanya("Berapa menit transaksi dengan skor fraud di atas ambang model ditahan?");
        assertThat(jawaban.teks()).doesNotContain("30 menit").doesNotContain("Rp250.000.000");
        assertThat(jawaban.sumber()).doesNotContain("penahanan-transaksi.md");
    }

    @Test
    void indeksDariModelLainMenghentikanAplikasi() throws Exception {
        penjagaIndeks.run((ApplicationArguments) null);
        String ubah = "UPDATE vector_store SET metadata = replace(metadata::text, ?, ?)::json";
        db.sql(ubah).params("gemini-embedding-001", "model-lain").update();
        try {
            assertThatThrownBy(() -> penjagaIndeks.run(null))
                    .hasMessageContaining("model-lain/768")
                    .hasMessageContaining("gemini-embedding-001/768");
        } finally {
            db.sql(ubah).params("model-lain", "gemini-embedding-001").update();
        }
    }

    @Test
    void skorDatangDariContainerPython() {
        var janggal = analis.periksa(new Transaksi(45_000_000, 2, true, 4));
        var wajar = analis.periksa(new Transaksi(150_000, 12, false, 0));
        assertThat(janggal.tahan()).isTrue();
        assertThat(janggal.skor()).isGreaterThan(0.9);
        assertThat(wajar.tahan()).isFalse();
        assertThat(janggal.penjelasan()).contains("Keputusan: DITAHAN");
    }
}
