package id.playbook.springai.kebijakan;

import id.playbook.springai.kebijakan.PemuatKebijakan.Akses;
import io.micrometer.observation.ObservationRegistry;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

@Configuration
class KebijakanConfig {

    /**
     * Penyimpanan di memori, hanya untuk belajar. Di produksi hapus bean ini dan pasang starter vector
     * store, misalnya spring-ai-starter-vector-store-pgvector; kelas lain tetap memakai VectorStore.
     */
    @Bean
    VectorStore penyimpananVektor(EmbeddingModel embedding, ObservationRegistry registry) {
        return SimpleVectorStore.builder(embedding)
                .observationRegistry(registry) // starter mengisinya sendiri; bean buatan sendiri diam tanpa ini
                .build();
    }

    /**
     * Penyimpanan di memori kosong setiap kali aplikasi menyala, jadi lab mengisinya di sini. Dengan
     * penyimpanan permanen, jadikan ini job terpisah: embedding ditagih setiap kali dijalankan.
     */
    @Bean
    ApplicationRunner isiKebijakan(PemuatKebijakan pemuat,
            @Value("classpath:kebijakan/kartu-kredit.md") Resource kartuKredit,
            @Value("classpath:kebijakan/prosedur-fraud.md") Resource prosedurFraud) {
        return args -> {
            pemuat.muat(kartuKredit, "kartu-kredit.md", Akses.PUBLIK);
            pemuat.muat(prosedurFraud, "prosedur-fraud.md", Akses.INTERNAL);
        };
    }
}
