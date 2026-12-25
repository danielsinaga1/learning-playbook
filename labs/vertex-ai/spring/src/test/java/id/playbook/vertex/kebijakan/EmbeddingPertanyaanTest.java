package id.playbook.vertex.kebijakan;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.vertex.ServerTiruan.Balasan;
import id.playbook.vertex.UjiVertex;
import org.junit.jupiter.api.Test;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Autowired;

class EmbeddingPertanyaanTest extends UjiVertex {

    @Autowired
    EmbeddingModel embedding;

    @Test
    void mengirimTaskTypePertanyaanKeLokasiEmbedding() {
        SERVER.jawab(p -> Balasan.ok("{\"embedding\": {\"values\": [0.5, -0.25]}}"));

        assertThat(embedding.embed("Berapa biaya BI-FAST?")).containsExactly(0.5f, -0.25f);

        var permintaan = SERVER.permintaan().getFirst();
        assertThat(permintaan.path()).isEqualTo("/v1beta1/projects/bank-demo/locations/asia-southeast1"
                + "/publishers/google/models/gemini-embedding-001:embedContent");
        assertThat(permintaan.body().get("embedContentConfig").toString())
                .contains("\"taskType\":\"RETRIEVAL_QUERY\"")
                .contains("\"outputDimensionality\":768")
                .contains("\"autoTruncate\":false");
        assertThat(embedding.dimensions()).isEqualTo(768);
    }

    @Test
    void menolakMengindeksDokumen() {
        assertThatThrownBy(() -> embedding.embed(new Document("isi")))
                .isInstanceOf(UnsupportedOperationException.class);
    }
}
