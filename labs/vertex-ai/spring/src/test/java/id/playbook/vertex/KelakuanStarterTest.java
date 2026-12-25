package id.playbook.vertex;

import static id.playbook.vertex.ServerTiruan.galat;
import static id.playbook.vertex.ServerTiruan.jawaban;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import com.google.genai.types.HttpRetryOptions;
import id.playbook.vertex.ServerTiruan.Balasan;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
import org.springframework.ai.model.google.genai.autoconfigure.chat.GoogleGenAiChatAutoConfiguration;
import org.springframework.ai.model.google.genai.autoconfigure.embedding.GoogleGenAiEmbeddingConnectionAutoConfiguration;
import org.springframework.ai.model.google.genai.autoconfigure.embedding.GoogleGenAiTextEmbeddingAutoConfiguration;
import org.springframework.ai.model.tool.autoconfigure.ToolCallingAutoConfiguration;
import org.springframework.ai.retry.autoconfigure.SpringAiRetryAutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

/** Perilaku bawaan starter Google di Spring AI 2.1.1, tanpa konfigurasi buatan lab ini. */
class KelakuanStarterTest {

    static final ServerTiruan SERVER = new ServerTiruan();

    final ApplicationContextRunner chat = new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(
            SpringAiRetryAutoConfiguration.class,
            ToolCallingAutoConfiguration.class,
            GoogleGenAiChatAutoConfiguration.class));

    final ApplicationContextRunner embedding = new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(
            SpringAiRetryAutoConfiguration.class,
            GoogleGenAiEmbeddingConnectionAutoConfiguration.class,
            GoogleGenAiTextEmbeddingAutoConfiguration.class));

    @BeforeEach
    void siap() {
        SERVER.jawab(p -> p.path().contains("mbed")
                ? Balasan.ok("{\"embeddings\": [{\"values\": [0.1]}, {\"values\": [0.2]}]}")
                : Balasan.ok(jawaban("Halo", "STOP")));
    }

    /** Client dengan jeda retry yang dipendekkan; jumlah percobaannya tetap bawaan SDK. */
    static Client klien() {
        return Client.builder()
                .vertexAI(true)
                .project("bank-demo")
                .location("global")
                .credentials(UjiVertex.kredensial())
                .httpOptions(HttpOptions.builder()
                        .baseUrl(SERVER.url())
                        .retryOptions(HttpRetryOptions.builder().initialDelay(0.01).maxDelay(0.02).build())
                        .build())
                .build();
    }

    @Test
    void modelBawaanSudahDipensiunkan() {
        chat.withBean(Client.class, KelakuanStarterTest::klien).run(konteks -> {
            konteks.getBean(ChatModel.class).call("Halo");
            assertThat(SERVER.permintaan().getFirst().path()).contains("/models/gemini-2.5-flash:");
        });
    }

    @Test
    void retryBerasalDariSdkBukanDariPropertiSpringAi() {
        SERVER.jawab(p -> galat(503, "UNAVAILABLE"));
        chat.withBean(Client.class, KelakuanStarterTest::klien)
                .withPropertyValues("spring.ai.retry.max-attempts=1", "spring.ai.retry.on-http-codes=503")
                .run(konteks -> {
                    assertThatThrownBy(() -> konteks.getBean(ChatModel.class).call("Halo"))
                            .hasStackTraceContaining("503");
                    assertThat(SERVER.permintaan()).hasSize(5);
                });
    }

    @Test
    void taskTypeDiPropertiTidakPernahDikirim() {
        embedding.withBean(GoogleGenAiEmbeddingConnectionDetails.class,
                        () -> GoogleGenAiEmbeddingConnectionDetails.builder().genAiClient(klien()).build())
                .withPropertyValues(
                        "spring.ai.google.genai.embedding.text.task-type=RETRIEVAL_QUERY",
                        "spring.ai.google.genai.embedding.text.dimensions=768")
                .run(konteks -> {
                    konteks.getBean(EmbeddingModel.class).embed(List.of("satu", "dua"));
                    String isi = SERVER.permintaan().getFirst().body().toString();
                    assertThat(isi).contains("\"outputDimensionality\":768").doesNotContain("taskType");
                });
    }

    @Test
    void credentialsUriHanyaBerlakuUntukChat() {
        // Surefire menghapus Application Default Credentials, jadi hanya credentials-uri yang tersisa.
        chat.withPropertyValues(
                        "spring.ai.google.genai.project-id=bank-demo",
                        "spring.ai.google.genai.location=global",
                        "spring.ai.google.genai.credentials-uri=classpath:kredensial-palsu.json")
                .run(konteks -> assertThat(konteks).hasNotFailed());
        embedding.withPropertyValues(
                        "spring.ai.google.genai.embedding.project-id=bank-demo",
                        "spring.ai.google.genai.embedding.location=asia-southeast1",
                        "spring.ai.google.genai.embedding.credentials-uri=classpath:kredensial-palsu.json")
                .run(konteks -> assertThat(konteks.getStartupFailure())
                        .hasStackTraceContaining("default credentials"));
    }

    @Test
    void apiKeyMengalahkanProjectKecualiVertexAiDiaktifkan() {
        String[] properti = {
            "spring.ai.google.genai.api-key=kunci-palsu",
            "spring.ai.google.genai.project-id=bank-demo",
            "spring.ai.google.genai.location=global",
            "spring.ai.google.genai.credentials-uri=classpath:kredensial-palsu.json"
        };
        chat.withPropertyValues(properti)
                .run(konteks -> assertThat(konteks.getBean(Client.class).vertexAI()).isFalse());
        chat.withPropertyValues(properti)
                .withPropertyValues("spring.ai.google.genai.vertex-ai=true")
                .run(konteks -> assertThat(konteks.getBean(Client.class).vertexAI()).isTrue());
    }

    @Test
    void vertexAiDiabaikanUntukEmbeddingBilaAdaApiKey() {
        embedding.withPropertyValues(
                        "spring.ai.google.genai.embedding.vertex-ai=true",
                        "spring.ai.google.genai.embedding.api-key=kunci-palsu",
                        "spring.ai.google.genai.embedding.project-id=bank-demo",
                        "spring.ai.google.genai.embedding.location=asia-southeast1")
                .run(konteks -> assertThat(konteks.getBean(GoogleGenAiEmbeddingConnectionDetails.class)
                                .getGenAiClient()
                                .vertexAI())
                        .isFalse());
    }
}
