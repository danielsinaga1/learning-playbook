package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.HealthStatus;
import id.playbook.es.merchant.SaranMerchant;
import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class KlusterTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Test
    void replikaTidakPernahDitaruhDiNodeYangSamaDenganPrimary() throws IOException {
        operations.indexOps(IndexCoordinates.of("uji_replika")).delete();
        client.indices().create(c -> c.index("uji_replika"));   // bawaan: 1 primary + 1 replica

        assertThat(status("uji_replika", HealthStatus.Yellow)).isEqualTo(HealthStatus.Yellow);
        assertThat(client.cat().shards(s -> s.index("uji_replika")).shards())
                .extracting(r -> r.prirep() + ":" + r.state())
                .containsExactlyInAnyOrder("p:STARTED", "r:UNASSIGNED");

        client.indices().putSettings(p -> p.index("uji_replika").settings(s -> s.numberOfReplicas("0")));
        assertThat(status("uji_replika", HealthStatus.Green)).isEqualTo(HealthStatus.Green);
    }

    @Test
    void indexAplikasiHijauKarenaReplikaNol() throws IOException {
        siapkanTransaksi();
        siapkanSaranMerchant();

        assertThat(status("transaksi_v2", HealthStatus.Green)).isEqualTo(HealthStatus.Green);   // dari file JSON
        assertThat(operations.indexOps(SaranMerchant.class).getSettings().flatten())
                .containsEntry("index.number_of_replicas", "0");                                  // dari anotasi
    }

    private HealthStatus status(String index, HealthStatus tunggu) throws IOException {
        return client.cluster().health(h -> h.index(index).waitForStatus(tunggu).timeout(t -> t.time("30s")))
                .status();
    }
}
