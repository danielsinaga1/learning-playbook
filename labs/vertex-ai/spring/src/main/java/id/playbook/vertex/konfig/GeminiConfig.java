package id.playbook.vertex.konfig;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import com.google.genai.types.HttpRetryOptions;
import java.io.IOException;
import org.springframework.ai.model.google.genai.autoconfigure.chat.GoogleGenAiConnectionProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

/**
 * Client dibuat sendiri karena starter tidak punya properti timeout,
 * sedangkan bawaan SDK menunggu tanpa batas.
 */
@Configuration(proxyBeanMethods = false) // auto-configuration Gemini membuat kelas ini sebelum sempat di-proxy
public class GeminiConfig {

    /** Application Default Credentials, dipakai bersama oleh semua pemanggil Vertex AI. */
    @Bean
    GoogleCredentials kredensial() throws IOException {
        return GoogleCredentials.getApplicationDefault()
                .createScoped("https://www.googleapis.com/auth/cloud-platform");
    }

    @Bean
    @Primary
    Client klienChat(GoogleGenAiConnectionProperties koneksi, GoogleCredentials kredensial) {
        return klien(koneksi.getProjectId(), koneksi.getLocation(), kredensial);
    }

    @Bean
    Client klienEmbedding(
            GoogleGenAiConnectionProperties koneksi,
            GoogleCredentials kredensial,
            @Value("${kebijakan.embedding.lokasi}") String lokasi) {
        return klien(koneksi.getProjectId(), lokasi, kredensial);
    }

    private static Client klien(String project, String lokasi, GoogleCredentials kredensial) {
        return Client.builder()
                .vertexAI(true)
                .project(project)
                .location(lokasi)
                .credentials(kredensial)
                .httpOptions(HttpOptions.builder()
                        .timeout(30_000) // milidetik, per percobaan
                        // attempts menghitung panggilan pertama; bawaan SDK Java 5
                        .retryOptions(HttpRetryOptions.builder().attempts(3).maxDelay(8.0).build())
                        .build())
                .build();
    }
}
