package id.playbook.es;

import id.playbook.es.merchant.SaranMerchant;
import id.playbook.es.merchant.SaranMerchantRepository;
import id.playbook.es.transaksi.Transaksi;
import id.playbook.es.transaksi.TransaksiRepository;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.elasticsearch.ElasticsearchContainer;

/**
 * Satu container Elasticsearch 9.5.7 (security aktif: HTTPS + password) untuk semua kelas test.
 * Properti koneksinya sama persis dengan application.properties; hanya nilainya yang diganti.
 */
@SpringBootTest
public abstract class UjiDenganElasticsearch {

    static final ElasticsearchContainer ES =
            new ElasticsearchContainer("docker.elastic.co/elasticsearch/elasticsearch:9.5.7")
                    .withEnv("ES_JAVA_OPTS", "-Xms1g -Xmx1g")
                    .withEnv("xpack.ml.enabled", "false")           // fitur ML tidak dipakai lab ini
                    .withStartupTimeout(Duration.ofMinutes(8));     // start pertama 9.x bisa beberapa menit
    static final Path CA;

    static {
        ES.start();   // dihentikan otomatis oleh Testcontainers saat JVM test selesai
        CA = tulisCa(ES.caCertAsBytes().orElseThrow());
    }

    @DynamicPropertySource
    static void koneksi(DynamicPropertyRegistry r) {
        r.add("spring.elasticsearch.uris", () -> "https://" + ES.getHttpHostAddress());
        r.add("spring.elasticsearch.username", () -> "elastic");
        r.add("spring.elasticsearch.password", () -> ElasticsearchContainer.ELASTICSEARCH_DEFAULT_PASSWORD);
        r.add("spring.ssl.bundle.pem.elasticsearch.truststore.certificate", () -> CA.toUri().toString());
        r.add("spring.elasticsearch.restclient.ssl.bundle", () -> "elasticsearch");
        // Bawaan Boot: connect 1 detik, socket 30 detik. Terlalu ketat untuk mesin CI yang sibuk.
        r.add("spring.elasticsearch.connection-timeout", () -> "10s");
        r.add("spring.elasticsearch.socket-timeout", () -> "60s");
    }

    @Autowired
    protected ElasticsearchOperations operations;

    @Autowired
    protected TransaksiRepository transaksiRepository;

    @Autowired
    protected SaranMerchantRepository saranRepository;

    /** Index transaksi_v2 dibuat ulang dari anotasi entity lalu diisi data contoh. */
    protected void siapkanTransaksi() {
        IndexOperations index = operations.indexOps(Transaksi.class);
        index.delete();
        index.createWithMapping();
        transaksiRepository.saveAll(DataContoh.transaksi());   // repository: refresh setelah tulis
    }

    protected void siapkanSaranMerchant() {
        IndexOperations index = operations.indexOps(SaranMerchant.class);
        index.delete();
        index.createWithMapping();
        saranRepository.saveAll(DataContoh.merchant());
    }

    private static Path tulisCa(byte[] isi) {
        try {
            Path file = Files.createTempFile("http_ca", ".crt");
            file.toFile().deleteOnExit();
            return Files.write(file, isi);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
