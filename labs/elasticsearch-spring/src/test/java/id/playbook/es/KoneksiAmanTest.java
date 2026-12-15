package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import javax.net.ssl.SSLHandshakeException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;

@ExtendWith(OutputCaptureExtension.class)
class KoneksiAmanTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Autowired
    CekKoneksi cekKoneksi;

    @Test
    void terhubungLewatHttpsDenganCaYangDipercaya(CapturedOutput output) throws Exception {
        assertThat(client.info().version().number()).isEqualTo("9.5.7");

        cekKoneksi.run(null);
        assertThat(output).contains("Terhubung ke cluster docker-cluster (Elasticsearch 9.5.7)");
    }

    @Test
    void tanpaCaYangDipercayaHandshakeTlsGagal() {
        HttpClient biasa = HttpClient.newHttpClient();   // hanya memercayai CA publik bawaan JDK
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://" + ES.getHttpHostAddress())).build();

        assertThatThrownBy(() -> biasa.send(req, HttpResponse.BodyHandlers.ofString()))
                .isInstanceOf(SSLHandshakeException.class);
    }

    @Test
    void passwordSalahDijawab401() throws Exception {
        HttpClient percayaCa = HttpClient.newBuilder().sslContext(ES.createSslContextFromCa()).build();
        String basic = Base64.getEncoder().encodeToString("elastic:salah".getBytes(StandardCharsets.UTF_8));
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://" + ES.getHttpHostAddress()))
                .header("Authorization", "Basic " + basic).build();

        assertThat(percayaCa.send(req, HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(401);
    }

    @Test
    void placeholderYangTidakDitemukanTidakMenjadiStringKosong() {
        var env = new StandardEnvironment();
        env.getPropertySources().addFirst(new MapPropertySource("uji",
                Map.of("spring.elasticsearch.password", "${ELASTIC_PASSWORD_UJI_TIDAK_ADA}")));

        // Binder (dipakai @ConfigurationProperties) membiarkan placeholder apa adanya
        assertThat(Binder.get(env).bind("spring.elasticsearch.password", String.class).get())
                .isEqualTo("${ELASTIC_PASSWORD_UJI_TIDAK_ADA}");
    }

    @Test
    void variabelLingkunganTidakTerbacaAplikasiGagalStartDengan401() {
        // Teks "${ELASTIC_PASSWORD_UJI_TIDAK_ADA}" itulah yang terkirim sebagai password.
        assertThatThrownBy(() -> new SpringApplicationBuilder(PencarianApplication.class)
                .web(WebApplicationType.NONE)
                .run("--spring.elasticsearch.uris=https://" + ES.getHttpHostAddress(),
                        "--spring.elasticsearch.password=${ELASTIC_PASSWORD_UJI_TIDAK_ADA}",
                        "--spring.ssl.bundle.pem.elasticsearch.truststore.certificate=" + CA.toUri(),
                        "--spring.elasticsearch.connection-timeout=10s",
                        "--spring.elasticsearch.socket-timeout=60s")
                .close())
                .rootCause()
                .hasMessageContaining("401");
    }
}
