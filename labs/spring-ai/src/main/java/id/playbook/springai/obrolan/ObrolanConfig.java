package id.playbook.springai.obrolan;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.ai.session.compaction.TurnCountTrigger;
import org.springframework.ai.session.compaction.WindowCompactionStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling // untuk PembersihSesi
class ObrolanConfig {

    /** SessionService disediakan starter spring-ai-starter-model-session-jdbc. */
    @Bean
    ChatClient klienObrolan(ChatClient.Builder builder, SessionService sesi, AuditAdvisor audit) {
        return builder
                .defaultSystem("Anda asisten Bank Nusantara. Jawab singkat dalam Bahasa Indonesia.")
                .defaultAdvisors(audit)
                .defaultAdvisors(SessionAdvisors.builder(sesi)
                        // Setelah lebih dari 20 giliran, hanya 10 giliran terakhir yang ikut dikirim.
                        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
                        .build())
                .build();
    }
}
