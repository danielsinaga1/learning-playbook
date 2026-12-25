package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.alir;
import static id.playbook.springai.ServerTiruan.status;
import static id.playbook.springai.ServerTiruan.teks;
import static id.playbook.springai.ServerTiruan.tool;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.springai.ServerTiruan.PanggilanTool;
import id.playbook.springai.keluhan.Keluhan;
import id.playbook.springai.obrolan.AuditAdvisor;
import id.playbook.springai.rekening.RekeningTools;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.ChatClientRequest;
import org.springframework.ai.chat.client.ChatClientResponse;
import org.springframework.ai.chat.client.ContentFilteredException;
import org.springframework.ai.chat.client.advisor.SafeGuardAdvisor;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.client.advisor.api.AdvisorChain;
import org.springframework.ai.chat.client.advisor.api.BaseAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisorChain;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class AdvisorTest extends UjiDenganServerTiruan {

    private static final PanggilanTool CEK_SALDO =
            new PanggilanTool("call_1", "cek_saldo", "{\"nomorRekening\":\"1111000011\"}");

    @Autowired ChatClient.Builder builder;
    @Autowired RekeningTools rekeningTools;
    @Autowired AuditAdvisor audit;

    /** Menghitung berapa kali before dan after dijalankan pada urutan tertentu. */
    static class Penghitung implements BaseAdvisor {
        final AtomicInteger before = new AtomicInteger();
        final AtomicInteger after = new AtomicInteger();
        private final int order;

        Penghitung(int order) {
            this.order = order;
        }

        @Override
        public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
            before.incrementAndGet();
            return request;
        }

        @Override
        public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
            after.incrementAndGet();
            return response;
        }

        @Override
        public int getOrder() {
            return order;
        }
    }

    @Test
    void posisi_terhadap_loop_tool_menentukan_berapa_kali_advisor_berjalan() {
        var luar = new Penghitung(ToolCallingAdvisor.DEFAULT_ORDER - 1);
        var dalam = new Penghitung(0);
        MODEL.balas(tool(CEK_SALDO), teks("Saldo Anda Rp5.000.000."));

        builder.build().prompt("Saldo?").tools(rekeningTools).toolContext(Map.of(RekeningTools.NASABAH, "budi"))
                .advisors(luar, dalam).call().content();

        assertThat(luar.before).hasValue(1);
        assertThat(dalam.before).hasValue(2); // sekali per putaran tool
    }

    @Test
    void after_tidak_dipanggil_kalau_model_gagal() {
        var advisor = new Penghitung(0);
        MODEL.balasSelalu(status(400, "parameter tidak didukung"));
        assertThatThrownBy(() -> builder.build().prompt("x").advisors(advisor).call().content())
                .isInstanceOf(RuntimeException.class);
        assertThat(advisor.before).hasValue(1);
        assertThat(advisor.after).hasValue(0);
    }

    @Test
    void advisor_yang_hanya_CallAdvisor_dilewati_diam_diam_saat_stream() {
        var dipanggil = new AtomicInteger();
        CallAdvisor hanyaCall = new CallAdvisor() {
            @Override
            public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
                dipanggil.incrementAndGet();
                return chain.nextCall(request);
            }

            @Override
            public String getName() {
                return "hanya-call";
            }

            @Override
            public int getOrder() {
                return 0;
            }
        };
        var klien = builder.defaultAdvisors(hanyaCall).build();
        MODEL.balas(alir(0, "a"), teks("a"));

        klien.prompt("x").stream().content().blockLast();
        assertThat(dipanggil).hasValue(0);
        klien.prompt("x").call().content();
        assertThat(dipanggil).hasValue(1);
    }

    @Test
    void safeguard_memeriksa_system_prompt_kita_sendiri_juga() {
        var pagar = SafeGuardAdvisor.builder().sensitiveWords(List.of("PIN"))
                .failureResponse("Demi keamanan, saya tidak bisa membahas itu.").build();
        MODEL.balas(teks("Buka 08.00."));

        String tanpaSystem = builder.build().prompt("Jam buka?").advisors(pagar).call().content();
        assertThat(tanpaSystem).isEqualTo("Buka 08.00.");

        // Kata itu ada di system prompt, jadi semua pertanyaan ikut diblokir. "ping" pun mengandung "pin".
        String denganSystem = builder.defaultSystem("Jangan pernah meminta PIN.").build()
                .prompt("Jam buka?").advisors(pagar).call().content();
        assertThat(denganSystem).isEqualTo("Demi keamanan, saya tidak bisa membahas itu.");
        assertThat(MODEL.requestChat()).hasSize(1);
    }

    @Test
    void penolakan_safeguard_menjadi_exception_untuk_entity() {
        var pagar = SafeGuardAdvisor.builder().sensitiveWords(List.of("cvv")).build();
        assertThatThrownBy(() -> builder.build().prompt("CVV saya 123").advisors(pagar).call().entity(Keluhan.class))
                .isInstanceOf(ContentFilteredException.class);
        assertThat(MODEL.requestChat()).isEmpty();
    }

    @Test
    void audit_mencatat_sukses_dan_gagal_tanpa_isi_percakapan(CapturedOutput log) {
        var klien = builder.defaultAdvisors(audit).defaultAdvisors(a -> a.param(AuditAdvisor.PENGGUNA, "budi")).build();

        MODEL.balas(tool(CEK_SALDO), teks("Saldo Anda Rp5.000.000."));
        klien.prompt("Berapa saldo saya?").tools(rekeningTools)
                .toolContext(Map.of(RekeningTools.NASABAH, "budi")).call().content();
        assertThat(log).contains("tanya pengguna=budi token=60 selesai=STOP"); // 30 token x 2 putaran

        MODEL.balas(alir(0, "Halo", " Budi"));
        klien.prompt("Hai").stream().content().blockLast();
        assertThat(log).contains("tanya pengguna=budi token=30 selesai=STOP"); // stream ikut tercatat, satu baris

        MODEL.balasSelalu(status(400, "parameter tidak didukung"));
        assertThatThrownBy(() -> klien.prompt("Hai").call().content());
        assertThat(log).contains("tanya pengguna=budi gagal=");

        assertThat(log).doesNotContain("Berapa saldo saya?").doesNotContain("Rp5.000.000");
        assertThat(log.getOut().lines().filter(b -> b.contains("tanya pengguna="))).hasSize(3);
    }
}
