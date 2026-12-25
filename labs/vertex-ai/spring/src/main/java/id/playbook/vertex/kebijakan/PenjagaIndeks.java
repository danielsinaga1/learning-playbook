package id.playbook.vertex.kebijakan;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Vektor dari model yang berbeda tidak bisa dibandingkan, jadi aplikasi menolak menyala. */
@Component
class PenjagaIndeks implements ApplicationRunner {

    private final JdbcClient db;
    private final String harapan;

    PenjagaIndeks(
            JdbcClient db,
            @Value("${kebijakan.embedding.model}") String model,
            @Value("${kebijakan.embedding.dimensi}") int dimensi) {
        this.db = db;
        this.harapan = model + "/" + dimensi;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<String> isi = db.sql("""
                        SELECT DISTINCT concat(metadata->>'model_embedding', '/', metadata->>'dimensi')
                        FROM vector_store""")
                .query(String.class)
                .list();
        if (!isi.equals(List.of(harapan))) {
            throw new IllegalStateException(
                    "Indeks berisi vektor dari " + isi + ", aplikasi memakai " + harapan + ". Jalankan ingest ulang.");
        }
    }
}
