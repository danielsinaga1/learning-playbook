package id.playbook.es;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch.core.InfoResponse;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Cek koneksi saat aplikasi start: panggil info() dan catat nama cluster serta versinya.
 * Kalau password salah (401) atau CA tidak dipercaya (TLS), aplikasi gagal start di sini,
 * bukan nanti saat request pertama dari pengguna.
 */
@Component
class CekKoneksi implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CekKoneksi.class);

    private final ElasticsearchClient client;

    CekKoneksi(ElasticsearchClient client) {
        this.client = client;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        InfoResponse info = client.info();
        log.info("Terhubung ke cluster {} (Elasticsearch {})", info.clusterName(), info.version().number());
    }
}
