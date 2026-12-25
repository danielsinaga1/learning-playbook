package id.playbook.springai.asisten;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class KlienConfig {

    /**
     * ChatClient.Builder disediakan auto-konfigurasi dan ber-scope prototype: setiap suntikan
     * mendapat builder baru, jadi default satu klien tidak bocor ke klien lain.
     */
    @Bean
    ChatClient klienDasar(ChatClient.Builder builder) {
        return builder
                .defaultSystem("""
                        Anda asisten Bank Nusantara. Jawab singkat dalam Bahasa Indonesia.
                        Jangan pernah meminta PIN, OTP, atau CVV.""")
                .build();
    }
}
