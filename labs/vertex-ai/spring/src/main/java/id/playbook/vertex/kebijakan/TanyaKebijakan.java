package id.playbook.vertex.kebijakan;

import java.util.List;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.rag.advisor.RetrievalAugmentationAdvisor;
import org.springframework.ai.rag.retrieval.search.VectorStoreDocumentRetriever;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class TanyaKebijakan {

    public record Jawaban(String teks, List<String> sumber) {
    }

    private final ChatClient klien;

    TanyaKebijakan(ChatClient.Builder builder, VectorStore indeks, @Value("${kebijakan.ambang}") double ambang) {
        var pencari = VectorStoreDocumentRetriever.builder()
                .vectorStore(indeks)
                .topK(4)
                .similarityThreshold(ambang)
                // Nasabah hanya boleh melihat dokumen publik. Saringan ini berjalan di SQL, sebelum LIMIT.
                .filterExpression(new FilterExpressionBuilder().eq("akses", "PUBLIK").build())
                .build();
        this.klien = builder
                .defaultAdvisors(RetrievalAugmentationAdvisor.builder().documentRetriever(pencari).build())
                .build();
    }

    public Jawaban tanya(String pertanyaan) {
        var hasil = klien.prompt().user(pertanyaan).call().chatClientResponse();
        List<Document> dokumen =
                (List<Document>) hasil.context().getOrDefault(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT, List.of());
        List<String> sumber = dokumen.stream()
                .map(d -> (String) d.getMetadata().get("sumber"))
                .distinct()
                .toList();
        return new Jawaban(hasil.chatResponse().getResult().getOutput().getText(), sumber);
    }
}
