package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static id.playbook.springai.ServerTiruan.tool;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.springai.ServerTiruan.PanggilanTool;
import id.playbook.springai.obrolan.PembersihSesi;
import id.playbook.springai.rekening.BukuRekening;
import id.playbook.springai.rekening.RekeningTools;
import java.net.http.HttpRequest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.MessageType;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.model.tool.ToolCallDecision;
import org.springframework.ai.model.tool.ToolCallDecisions;
import org.springframework.ai.model.tool.ToolCallingChatOptions;
import org.springframework.ai.model.tool.ToolCallingManager;
import org.springframework.ai.session.CreateSessionRequest;
import org.springframework.ai.session.DefaultSessionService;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.ai.session.jdbc.JdbcSessionRepository;
import org.springframework.ai.support.ToolCallbacks;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;

class ObrolanTest extends UjiDenganServerTiruan {

    @Autowired @Qualifier("klienObrolan") ChatClient klien;
    @Autowired SessionService sesi;
    @Autowired PembersihSesi pembersih;
    @Autowired DataSource dataSource;
    @Autowired RekeningTools rekeningTools;
    @Autowired ToolCallingManager manager;
    @Autowired BukuRekening buku;

    private final String obrolan = "/obrolan/" + UUID.randomUUID();

    @Test
    void riwayat_ikut_dikirim_hanya_untuk_obrolan_yang_sama() {
        MODEL.balas(teks("Halo Budi."), teks("Nama Anda Budi."), teks("Saya belum tahu."));

        kirim("budi", obrolan, "{\"teks\":\"Nama saya Budi.\"}");
        kirim("budi", obrolan, "{\"teks\":\"Siapa nama saya?\"}");
        kirim("budi", "/obrolan/" + UUID.randomUUID(), "{\"teks\":\"Siapa nama saya?\"}");

        assertThat(isi(1)).containsExactly("Anda asisten Bank Nusantara. Jawab singkat dalam Bahasa Indonesia.",
                "Nama saya Budi.", "Halo Budi.", "Siapa nama saya?");
        assertThat(isi(2)).hasSize(2);
    }

    @Test
    void id_obrolan_orang_lain_tidak_membuka_riwayatnya() {
        MODEL.balas(teks("Baik."), teks("Saya belum tahu."));
        kirim("budi", obrolan, "{\"teks\":\"Gaji saya 12 juta.\"}");
        kirim("siti", obrolan, "{\"teks\":\"Tadi saya bilang apa?\"}");
        assertThat(isi(1)).hasSize(2).noneMatch(t -> t.contains("12 juta"));
    }

    @Test
    void id_dari_parameter_membuka_riwayat_orang_lain() {
        MODEL.balas(teks("Baik."), teks("Gaji Anda 12 juta."));
        kirim("budi", "/bermasalah/obrolan?userId=budi", "Gaji saya 12 juta.");
        kirim("siti", "/bermasalah/obrolan?userId=budi", "Tadi saya bilang apa?");
        assertThat(isi(1)).anyMatch(t -> t.contains("12 juta"));
    }

    @Test
    void lupa_id_sesi_langsung_gagal() {
        assertThatThrownBy(() -> klien.prompt("Halo").call().content()).isInstanceOf(IllegalStateException.class)
                .hasMessageStartingWith("No session ID found in advisor context.");
        assertThat(MODEL.requestChat()).isEmpty();
    }

    @Test
    void setelah_20_giliran_hanya_10_terakhir_yang_dikirim() {
        String id = "uji:" + UUID.randomUUID();
        MODEL.balasSelalu(teks("ya"));
        for (int i = 1; i <= 22; i++) {
            int n = i;
            klien.prompt().user("pesan " + n).advisors(SessionAdvisors.session(id)).call().content();
        }
        assertThat(isi(20)).hasSize(1 + 20 * 2 + 1); // giliran 21: system + 20 giliran lama + pesan baru
        assertThat(isi(21)).hasSize(1 + 10 * 2 + 1).contains("pesan 12").doesNotContain("pesan 11");
        assertThat(sesi.getMessages(id)).hasSize(44); // log lengkap tetap tersimpan
    }

    @Test
    void riwayat_ada_di_database_bukan_di_memori_aplikasi() {
        String id = "uji:" + UUID.randomUUID();
        MODEL.balas(teks("Halo Budi."));
        klien.prompt().user("Nama saya Budi.").advisors(SessionAdvisors.session(id)).call().content();

        var instansLain = DefaultSessionService.builder()
                .sessionRepository(JdbcSessionRepository.builder().dataSource(dataSource).build()).build();
        assertThat(instansLain.getMessages(id)).extracting(m -> m.getText())
                .containsExactly("Nama saya Budi.", "Halo Budi.");
    }

    @Test
    void nasabah_bisa_menghapus_obrolannya() {
        MODEL.balas(teks("Halo Budi."), teks("Saya belum tahu."));
        kirim("budi", obrolan, "{\"teks\":\"Nama saya Budi.\"}");
        assertThat(jalankan(permintaan("budi", obrolan).method("DELETE", HttpRequest.BodyPublishers.noBody()).build())
                .statusCode()).isEqualTo(204);
        kirim("budi", obrolan, "{\"teks\":\"Siapa nama saya?\"}");
        assertThat(isi(1)).hasSize(2);
    }

    @Test
    void sesi_kedaluwarsa_tetap_ada_sampai_dibersihkan() throws Exception {
        String lama = "uji:" + UUID.randomUUID();
        String baru = "uji:" + UUID.randomUUID();
        sesi.create(CreateSessionRequest.builder().id(lama).timeToLive(Duration.ofMillis(1)).build());
        sesi.create(CreateSessionRequest.builder().id(baru).build());
        Thread.sleep(50);
        assertThat(sesi.findById(lama)).isNotNull();

        pembersih.hapusYangKedaluwarsa();

        assertThat(sesi.findById(lama)).isNull();
        assertThat(sesi.findById(baru)).isNotNull();
    }

    /** Pasangan ToolTest.putaran_sebelum_jeda_tidak_ikut_saat_dilanjutkan: dengan sesi, semua putaran ikut. */
    @Test
    void sesi_menyimpan_semua_putaran_tool_sehingga_persetujuan_bisa_dilanjutkan_utuh() {
        buku.isiUlang();
        String id = "budi:" + UUID.randomUUID();
        var konteks = Map.<String, Object>of(RekeningTools.NASABAH, "budi");
        MODEL.balas(tool(new PanggilanTool("call_1", "cek_saldo", "{\"nomorRekening\":\"1111000011\"}")),
                tool(new PanggilanTool("call_2", "transfer",
                        "{\"dari\":\"1111000011\",\"ke\":\"2222000022\",\"nominal\":500000}")),
                teks("Selesai."));

        var balasan = klien.prompt().user("Kalau saldo cukup, kirim 500 ribu").tools(rekeningTools).toolContext(konteks)
                .advisors(SessionAdvisors.session(id)).call().chatResponse();
        assertThat(ToolCallDecisions.awaitingDecision(balasan)).containsExactly("call_2");

        var opsi = ToolCallingChatOptions.builder().toolCallbacks(ToolCallbacks.from(rekeningTools))
                .toolContext(konteks).build();
        var hasil = manager.executeToolCalls(new Prompt(List.of(), opsi), balasan,
                ToolCallDecisions.of(ToolCallDecision.allow("call_2")));
        // Cukup kirim hasil tool-nya; riwayat lain sudah ada di sesi.
        klien.prompt().messages(hasil.conversationHistory().getLast()).tools(rekeningTools).toolContext(konteks)
                .advisors(SessionAdvisors.session(id)).call().content();

        assertThat(MODEL.requestChat(2).toString()).contains("5000000", "Transfer berhasil.");
        assertThat(sesi.getMessages(id)).extracting(m -> m.getMessageType()).containsExactly(MessageType.USER,
                MessageType.ASSISTANT, MessageType.TOOL, MessageType.ASSISTANT, MessageType.TOOL, MessageType.ASSISTANT);
    }

    private static List<String> isi(int request) {
        var teks = new ArrayList<String>();
        MODEL.requestChat(request).get("messages").forEach(m -> teks.add(m.path("content").asString("")));
        return teks;
    }
}
