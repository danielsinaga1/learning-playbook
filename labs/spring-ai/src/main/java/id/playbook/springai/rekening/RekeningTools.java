package id.playbook.springai.rekening;

import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

/**
 * Model hanya memilih tool dan mengisi argumen. Siapa nasabahnya datang dari ToolContext, yang diisi
 * server dan tidak pernah dikirim ke model.
 */
@Component
public class RekeningTools {

    public static final String NASABAH = "nasabah";

    public record Saldo(String nomorRekening, long rupiah) {}

    private final BukuRekening buku;

    RekeningTools(BukuRekening buku) {
        this.buku = buku;
    }

    @Tool(name = "cek_saldo", description = "Mengambil saldo satu rekening milik nasabah yang sedang login")
    Saldo cekSaldo(@ToolParam(description = "Nomor rekening, 10 digit") String nomorRekening, ToolContext konteks) {
        return buku.cariMilik(nasabah(konteks), nomorRekening)
                .map(r -> new Saldo(r.nomor(), r.saldo()))
                .orElseThrow(BukuRekening.RekeningTidakDitemukan::new);
    }

    @Tool(name = "transfer", requiresConfirmation = true,
            description = "Memindahkan uang dari rekening nasabah yang sedang login ke rekening lain")
    String transfer(@ToolParam(description = "Rekening asal, 10 digit") String dari,
            @ToolParam(description = "Rekening tujuan, 10 digit") String ke,
            @ToolParam(description = "Nominal dalam rupiah penuh") long nominal, ToolContext konteks) {
        buku.pindahkan(nasabah(konteks), dari, ke, nominal);
        return "Transfer berhasil.";
    }

    private static String nasabah(ToolContext konteks) {
        return (String) konteks.getContext().get(NASABAH);
    }
}
