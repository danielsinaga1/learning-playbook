package id.playbook.vertex;

import com.google.auth.oauth2.AccessToken;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.genai.Client;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

/** Aplikasi lengkap dengan kredensial palsu dan alamat Vertex AI yang diarahkan ke server tiruan. */
@SpringBootTest(properties = {
    "spring.ai.google.genai.project-id=bank-demo",
    "spring.ai.google.genai.location=global",
    "kebijakan.embedding.lokasi=asia-southeast1"
})
public abstract class UjiVertex {

    protected static final ServerTiruan SERVER = new ServerTiruan();

    static {
        Client.setDefaultBaseUrls(Optional.empty(), Optional.of(SERVER.url()));
    }

    @TestBean
    GoogleCredentials kredensial;

    /** Test di sini tidak memakai database. */
    @MockitoBean(name = "penjagaIndeks")
    ApplicationRunner penjagaIndeks;

    public static GoogleCredentials kredensial() {
        return GoogleCredentials.create(new AccessToken("token-uji", Date.from(Instant.now().plusSeconds(3600))));
    }

    @DynamicPropertySource
    static void alamat(DynamicPropertyRegistry daftar) {
        daftar.add("fraud.endpoint", () -> SERVER.url()
                + "/v1/projects/bank-demo/locations/asia-southeast2/endpoints/123");
    }
}
