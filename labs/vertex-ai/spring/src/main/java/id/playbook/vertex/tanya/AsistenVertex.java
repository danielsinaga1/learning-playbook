package id.playbook.vertex.tanya;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.stereotype.Service;

@Service
public class AsistenVertex {

    public record Jawaban(String teks, boolean terpotong, int tokenMasuk, int tokenKeluar) {
    }

    /** Gemini tidak memberi jawaban, misalnya karena filter keamanan. */
    public static class JawabanDiblokir extends RuntimeException {
        JawabanDiblokir(String alasan) {
            super(alasan);
        }
    }

    private final ChatClient klien;

    AsistenVertex(ChatClient.Builder builder) {
        this.klien = builder
                .defaultSystem("""
                        Kamu asisten Bank Nusantara. Jawab dalam bahasa Indonesia, paling banyak tiga kalimat.
                        Kalau tidak tahu, katakan tidak tahu.""")
                .build();
    }

    public Jawaban tanya(String pertanyaan) {
        ChatResponse respons = klien.prompt().user(pertanyaan).call().chatResponse();
        // Pertanyaan diblokir: daftar hasil kosong, bukan exception.
        if (respons == null || respons.getResult() == null) {
            throw new JawabanDiblokir("pertanyaan ditolak");
        }
        String alasan = respons.getResult().getMetadata().getFinishReason();
        boolean terpotong = "MAX_TOKENS".equals(alasan);
        if (!terpotong && !"STOP".equals(alasan)) {
            throw new JawabanDiblokir("jawaban dihentikan: " + alasan);
        }
        var pemakaian = respons.getMetadata().getUsage();
        return new Jawaban(
                respons.getResult().getOutput().getText(),
                terpotong,
                pemakaian.getPromptTokens(),
                // getCompletionTokens() tidak memuat token berpikir Gemini, padahal keduanya ditagih.
                pemakaian.getTotalTokens() - pemakaian.getPromptTokens());
    }
}
