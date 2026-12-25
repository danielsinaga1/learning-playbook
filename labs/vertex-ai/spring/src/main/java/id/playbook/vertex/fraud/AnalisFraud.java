package id.playbook.vertex.fraud;

import id.playbook.vertex.fraud.SkorFraud.Skor;
import id.playbook.vertex.fraud.SkorFraud.Transaksi;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

/** Model sendiri memutuskan, Gemini hanya menjelaskan keputusan itu ke petugas. */
@Service
public class AnalisFraud {

    public record Hasil(boolean tahan, double skor, String penjelasan) {
    }

    private static final Logger log = LoggerFactory.getLogger(AnalisFraud.class);

    private final SkorFraud skorFraud;
    private final ChatClient klien;

    AnalisFraud(SkorFraud skorFraud, ChatClient.Builder builder) {
        this.skorFraud = skorFraud;
        this.klien = builder
                .defaultSystem("""
                        Jelaskan keputusan sistem fraud kepada petugas dalam dua kalimat.
                        Pakai hanya data yang diberikan. Jangan mengubah atau meragukan keputusannya.""")
                .build();
    }

    public Hasil periksa(Transaksi transaksi) {
        Skor skor = skorFraud.hitung(transaksi);
        // Keputusan diambil dari skor, tidak pernah dibaca dari teks Gemini.
        return new Hasil(skor.tahan(), skor.nilai(), jelaskan(transaksi, skor));
    }

    /** Penjelasan hanya pelengkap: kalau Gemini gagal, keputusannya tetap berlaku. */
    private String jelaskan(Transaksi transaksi, Skor skor) {
        try {
            return klien.prompt()
                    .user(u -> u.text("Data: {data}\nSkor: {skor}\nKeputusan: {keputusan}")
                            .param("data", transaksi)
                            .param("skor", skor.nilai())
                            .param("keputusan", skor.tahan() ? "DITAHAN" : "DILANJUTKAN"))
                    .call()
                    .content();
        } catch (RuntimeException e) {
            log.warn("penjelasan fraud gagal dibuat", e);
            return "Penjelasan belum tersedia.";
        }
    }
}
