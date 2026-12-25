package id.playbook.vertex.kebijakan;

import com.google.genai.Client;
import com.google.genai.types.ContentEmbedding;
import com.google.genai.types.EmbedContentConfig;
import java.util.ArrayList;
import java.util.List;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.AbstractEmbeddingModel;
import org.springframework.ai.embedding.Embedding;
import org.springframework.ai.embedding.EmbeddingRequest;
import org.springframework.ai.embedding.EmbeddingResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Embedding untuk pertanyaan, pasangan dari RETRIEVAL_DOCUMENT di sisi Python.
 * Starter embedding Google di Spring AI 2.1.1 menerima properti task-type, tetapi tidak mengirimnya ke API.
 */
@Component
class EmbeddingPertanyaan extends AbstractEmbeddingModel {

    private final Client klien;
    private final String model;
    private final EmbedContentConfig konfigurasi;

    EmbeddingPertanyaan(
            @Qualifier("klienEmbedding") Client klien,
            @Value("${kebijakan.embedding.model}") String model,
            @Value("${kebijakan.embedding.dimensi}") int dimensi) {
        this.klien = klien;
        this.model = model;
        this.konfigurasi = EmbedContentConfig.builder()
                .taskType("RETRIEVAL_QUERY")
                .outputDimensionality(dimensi)
                .autoTruncate(false)
                .build();
    }

    @Override
    public EmbeddingResponse call(EmbeddingRequest permintaan) {
        List<ContentEmbedding> hasil = klien.models
                .embedContent(model, permintaan.getInstructions(), konfigurasi)
                .embeddings()
                .orElseThrow(() -> new IllegalStateException("balasan embedding kosong"));
        List<Embedding> vektor = new ArrayList<>();
        for (ContentEmbedding satu : hasil) {
            vektor.add(new Embedding(keArray(satu.values().orElseThrow()), vektor.size()));
        }
        return new EmbeddingResponse(vektor);
    }

    @Override
    public float[] embed(Document dokumen) {
        throw new UnsupportedOperationException("dokumen diindeks oleh Python");
    }

    @Override
    public int dimensions() {
        return konfigurasi.outputDimensionality().orElseThrow();
    }

    private static float[] keArray(List<Float> nilai) {
        float[] hasil = new float[nilai.size()];
        for (int i = 0; i < hasil.length; i++) {
            hasil[i] = nilai.get(i);
        }
        return hasil;
    }
}
