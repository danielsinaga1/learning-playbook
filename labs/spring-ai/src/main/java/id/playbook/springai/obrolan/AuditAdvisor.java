package id.playbook.springai.obrolan;

import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
import org.springframework.ai.chat.client.ChatClientRequest;
import org.springframework.ai.chat.client.ChatClientResponse;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisorChain;
import org.springframework.ai.chat.client.advisor.api.StreamAdvisor;
import org.springframework.ai.chat.client.advisor.api.StreamAdvisorChain;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;

/**
 * Satu baris audit per pertanyaan: siapa, berapa token, berapa lama. Isi percakapan sengaja tidak
 * dicatat. Kegagalan ikut tercatat, karena itu advisor ini tidak memakai BaseAdvisor: after() di sana
 * tidak dipanggil kalau model gagal.
 */
@Component
public class AuditAdvisor implements CallAdvisor, StreamAdvisor {

    /** Diisi lewat .advisors(a -> a.param(AuditAdvisor.PENGGUNA, nama)). */
    public static final String PENGGUNA = AuditAdvisor.class.getName() + ".pengguna";

    private static final Logger log = LoggerFactory.getLogger(AuditAdvisor.class);

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        long mulai = System.nanoTime();
        try {
            ChatClientResponse response = chain.nextCall(request);
            catat(request, response, mulai);
            return response;
        } catch (RuntimeException e) {
            catatGagal(request, e, mulai);
            throw e;
        }
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        long mulai = System.nanoTime();
        return new ChatClientMessageAggregator()
                .aggregateChatClientResponse(chain.nextStream(request), utuh -> catat(request, utuh, mulai))
                .doOnError(e -> catatGagal(request, e, mulai));
    }

    private static void catat(ChatClientRequest request, ChatClientResponse response, long mulai) {
        var jawaban = response.chatResponse();
        log.info("tanya pengguna={} token={} selesai={} ms={}", request.context().get(PENGGUNA),
                jawaban == null ? null : jawaban.getMetadata().getUsage().getTotalTokens(),
                jawaban == null || jawaban.getResult() == null ? null
                        : jawaban.getResult().getMetadata().getFinishReason(),
                ms(mulai));
    }

    private static void catatGagal(ChatClientRequest request, Throwable e, long mulai) {
        log.warn("tanya pengguna={} gagal={} ms={}", request.context().get(PENGGUNA),
                e.getClass().getSimpleName(), ms(mulai));
    }

    private static long ms(long mulai) {
        return Duration.ofNanos(System.nanoTime() - mulai).toMillis();
    }

    /** Di luar loop tool: sekali per pertanyaan, bukan sekali per putaran tool. */
    @Override
    public int getOrder() {
        return ToolCallingAdvisor.DEFAULT_ORDER - 100;
    }

    @Override
    public String getName() {
        return "AuditAdvisor";
    }
}
