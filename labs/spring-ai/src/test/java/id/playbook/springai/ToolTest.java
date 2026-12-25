package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static id.playbook.springai.ServerTiruan.tool;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.springai.ServerTiruan.PanggilanTool;
import id.playbook.springai.rekening.AsistenTransaksi;
import id.playbook.springai.rekening.BukuRekening;
import id.playbook.springai.rekening.RekeningTools;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.model.tool.ToolCallingManager;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.support.ToolCallbacks;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.json.JsonMapper;

class ToolTest extends UjiDenganServerTiruan {

    private static final PanggilanTool CEK_BUDI = cek("call_1", "1111000011");
    private static final PanggilanTool CEK_SITI = cek("call_1", "2222000022");
    private static final PanggilanTool TRANSFER = new PanggilanTool("call_2", "transfer",
            "{\"dari\":\"1111000011\",\"ke\":\"2222000022\",\"nominal\":500000}");

    @Autowired ChatClient.Builder builder;
    @Autowired ChatModel chatModel;
    @Autowired BukuRekening buku;
    @Autowired RekeningTools rekeningTools;
    @Autowired AsistenTransaksi asisten;

    @BeforeEach
    void isiUlang() {
        buku.isiUlang();
    }

    @Test
    void satu_pertanyaan_dua_panggilan_model() {
        MODEL.balas(tool(CEK_BUDI), teks("Saldo Anda Rp5.000.000."));

        assertThat(asisten.tanya("budi", "Berapa saldo saya?").jawaban()).isEqualTo("Saldo Anda Rp5.000.000.");

        assertThat(MODEL.requestChat()).hasSize(2);
        // Putaran pertama membawa definisi tool. ToolContext tidak muncul sebagai parameter.
        assertThat(MODEL.requestChat(0).get("tools").toString()).contains("cek_saldo", "transfer", "nomorRekening")
                .doesNotContain("konteks");
        // Putaran kedua membawa hasilnya sebagai pesan ber-role tool.
        var hasil = MODEL.requestChat(1).at("/messages/3");
        assertThat(hasil.get("role").asString()).isEqualTo("tool");
        assertThat(hasil.get("content").asString()).isEqualTo("{\"nomorRekening\":\"1111000011\",\"rupiah\":5000000}");
    }

    @Test
    void toolContext_tidak_pernah_dikirim_ke_model() {
        MODEL.balas(tool(CEK_BUDI), teks("ok"));
        asisten.tanya("budi", "Berapa saldo saya?");
        assertThat(MODEL.requestChat().toString()).doesNotContain("budi").doesNotContain("nasabah\":");
    }

    @Test
    void rekening_orang_lain_dianggap_tidak_ada() {
        MODEL.balas(tool(CEK_SITI), teks("Rekening tidak ditemukan."));
        asisten.tanya("budi", "Berapa saldo rekening 2222000022?");
        assertThat(isiTool(1)).isEqualTo("Rekening tidak ditemukan.");
        assertThat(MODEL.requestChat(1).toString()).doesNotContain("87500000");
    }

    /** Pola di banyak tutorial: tool menerima nomor saja dan percaya pada pilihan model. */
    class ToolTanpaPemilik {
        @Tool(name = "cek_saldo", description = "Mengambil saldo rekening")
        long saldo(String nomorRekening) {
            return buku.cari(nomorRekening).orElseThrow().saldo();
        }
    }

    @Test
    void tool_tanpa_cek_pemilik_membocorkan_saldo_orang_lain() {
        MODEL.balas(tool(CEK_SITI), teks("Saldonya Rp87.500.000."));
        builder.build().prompt("Berapa saldo rekening 2222000022?").tools(new ToolTanpaPemilik()).call().content();
        assertThat(isiTool(1)).isEqualTo("87500000");
    }

    static class ToolRusak {
        @Tool(name = "cek_saldo", description = "Mengambil saldo rekening")
        long saldo(String nomorRekening) {
            throw new IllegalStateException("koneksi ke jdbc:postgresql://10.1.2.3/inti gagal");
        }
    }

    @Test
    void pesan_exception_tool_ikut_dikirim_ke_model() {
        MODEL.balas(tool(CEK_BUDI), teks("Maaf, sedang ada gangguan."));
        String jawaban = builder.build().prompt("Saldo?").tools(new ToolRusak()).call().content();
        assertThat(jawaban).isEqualTo("Maaf, sedang ada gangguan."); // aplikasi tidak melihat ada error
        assertThat(isiTool(1)).isEqualTo("koneksi ke jdbc:postgresql://10.1.2.3/inti gagal");
    }

    @Test
    void chatModel_langsung_hanya_mengembalikan_permintaan_tool() {
        MODEL.balas(tool(CEK_BUDI));
        var opsi = OpenAiChatOptions.builder().toolCallbacks(ToolCallbacks.from(rekeningTools)).build();
        var r = chatModel.call(new Prompt("Saldo?", opsi));
        assertThat(r.hasToolCalls()).isTrue();
        assertThat(MODEL.requestChat()).hasSize(1); // tool tidak dijalankan, model tidak dipanggil lagi
    }

    @Test
    void model_yang_terus_meminta_tool_dihentikan_batas() {
        MODEL.balasSelalu(tool(CEK_BUDI));
        var manager = ToolCallingManager.builder().maxCallsPerTool(3).build();
        var r = builder.build().prompt("Saldo?")
                .advisors(ToolCallingAdvisor.builder().toolCallingManager(manager).build())
                .tools(rekeningTools).toolContext(Map.of(RekeningTools.NASABAH, "budi"))
                .call().chatResponse();

        assertThat(MODEL.requestChat()).hasSize(4); // tiga kali dijalankan, permintaan keempat ditolak
        assertThat(r.getResult().getMetadata().getFinishReason()).isEqualTo("toolCallLimitExceeded");
        // Teks jawabannya pesan teknis berbahasa Inggris, jadi periksa finish reason sebelum menampilkannya.
        assertThat(r.getResult().getOutput().getText()).startsWith("Tool call limit (3) exceeded for tool 'cek_saldo'");
    }

    @Test
    void transfer_menunggu_persetujuan_dan_hanya_berjalan_sekali() {
        MODEL.balas(tool(TRANSFER), teks("Transfer Rp500.000 berhasil."));

        var tunda = asisten.tanya("budi", "Kirim 500 ribu ke 2222000022");

        assertThat(tunda.jawaban()).isNull();
        assertThat(tunda.menunggu()).extracting(AsistenTransaksi.Tindakan::tool).containsExactly("transfer");
        assertThat(buku.riwayatTransfer()).isEmpty();
        assertThat(MODEL.requestChat()).hasSize(1);

        assertThatThrownBy(() -> asisten.putuskan("siti", tunda.idPersetujuan(), true))
                .isInstanceOf(AsistenTransaksi.PersetujuanTidakBerlaku.class);

        assertThat(asisten.putuskan("budi", tunda.idPersetujuan(), true).jawaban())
                .isEqualTo("Transfer Rp500.000 berhasil.");
        assertThat(buku.riwayatTransfer()).containsExactly(
                new BukuRekening.Transfer("1111000011", "2222000022", 500_000));

        assertThatThrownBy(() -> asisten.putuskan("budi", tunda.idPersetujuan(), true))
                .isInstanceOf(AsistenTransaksi.PersetujuanTidakBerlaku.class);
        assertThat(buku.riwayatTransfer()).hasSize(1);
    }

    @Test
    void penolakan_dikirim_ke_model_sebagai_hasil_tool() {
        MODEL.balas(tool(TRANSFER), teks("Baik, transfer dibatalkan."));
        var tunda = asisten.tanya("budi", "Kirim 500 ribu ke 2222000022");
        asisten.putuskan("budi", tunda.idPersetujuan(), false);
        assertThat(isiTool(1)).isEqualTo("Nasabah membatalkan.");
        assertThat(buku.riwayatTransfer()).isEmpty();
    }

    @Test
    void satu_balasan_dengan_dua_tool_dijeda_seluruhnya() {
        var cek = cek("call_1", "1111000011");
        MODEL.balas(tool(cek, TRANSFER), teks("Selesai."));
        var tunda = asisten.tanya("budi", "Cek saldo lalu kirim 500 ribu ke 2222000022");
        assertThat(tunda.menunggu()).extracting(AsistenTransaksi.Tindakan::tool).containsExactly("cek_saldo", "transfer");
        assertThat(MODEL.requestChat()).hasSize(1);
    }

    @Test
    void content_tidak_memberi_tanda_kalau_loop_dijeda() {
        MODEL.balas(tool(TRANSFER));
        String isi = builder.build().prompt("Kirim 500 ribu").tools(rekeningTools)
                .toolContext(Map.of(RekeningTools.NASABAH, "budi")).call().content();
        assertThat(isi).isNullOrEmpty();
        assertThat(buku.riwayatTransfer()).isEmpty();
    }

    @Test
    void putaran_sebelum_jeda_tidak_ikut_saat_dilanjutkan() {
        MODEL.balas(tool(CEK_BUDI), tool(TRANSFER), teks("Selesai."));
        var tunda = asisten.tanya("budi", "Kalau saldo cukup, kirim 500 ribu ke 2222000022");
        asisten.putuskan("budi", tunda.idPersetujuan(), true);
        // Putaran kedua masih memuat hasil cek_saldo, tetapi lanjutan setelah persetujuan tidak.
        assertThat(isiTool(1)).contains("5000000");
        assertThat(MODEL.requestChat(2).get("messages").toString()).doesNotContain("5000000");
        assertThat(isiTool(2)).isEqualTo("\"Transfer berhasil.\""); // hasil String ditulis sebagai JSON, lengkap dengan kutip
    }

    @Test
    void alur_persetujuan_lewat_http() {
        MODEL.balas(tool(TRANSFER), teks("Transfer berhasil."));
        var r = JsonMapper.shared().readTree(
                kirim("budi", "/transaksi", "{\"teks\":\"Kirim 500 ribu ke 2222000022\"}").body());
        assertThat(r.get("jawaban").isNull()).isTrue();
        assertThat(r.at("/menunggu/0/tool").asString()).isEqualTo("transfer");
        String id = r.get("idPersetujuan").asString();
        assertThat(kirim("siti", "/transaksi/persetujuan/" + id, "{\"setuju\":true}").statusCode()).isEqualTo(404);
        assertThat(kirim("budi", "/transaksi/persetujuan/" + id, "{\"setuju\":true}").body()).contains("Transfer berhasil.");
        assertThat(kirim("budi", "/transaksi/persetujuan/" + id, "{\"setuju\":true}").statusCode()).isEqualTo(404);
    }

    private static PanggilanTool cek(String id, String nomor) {
        return new PanggilanTool(id, "cek_saldo", "{\"nomorRekening\":\"" + nomor + "\"}");
    }

    /** Isi pesan ber-role tool di request ke-n. */
    private static String isiTool(int request) {
        for (var pesan : MODEL.requestChat(request).get("messages")) {
            if ("tool".equals(pesan.get("role").asString())) {
                return pesan.get("content").asString();
            }
        }
        throw new AssertionError("tidak ada pesan tool");
    }
}
