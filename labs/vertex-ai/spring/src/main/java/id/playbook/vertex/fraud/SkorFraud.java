package id.playbook.vertex.fraud;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auth.oauth2.GoogleCredentials;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Memanggil model fraud kita sendiri yang terpasang di endpoint Vertex AI. */
@Component
public class SkorFraud {

    public record Transaksi(
            long nominal,
            int jam,
            @JsonProperty("negara_baru") boolean negaraBaru,
            @JsonProperty("transaksi_1_jam") int transaksi1Jam) {
    }

    public record Skor(@JsonProperty("skor") double nilai, boolean tahan, String versi) {
    }

    /** Tidak ada skor berarti belum dinilai, bukan aman. Pemanggil harus memutuskan sendiri. */
    public static class SkorTidakTersedia extends RuntimeException {
        SkorTidakTersedia(Throwable sebab) {
            super("model fraud tidak menjawab", sebab);
        }
    }

    private record Permintaan(List<Transaksi> instances) {
    }

    private record Balasan(List<Skor> predictions) {
    }

    private final RestClient http;
    private final String alamat;

    SkorFraud(RestClient.Builder builder, GoogleCredentials kredensial, @Value("${fraud.endpoint}") String endpoint) {
        this.alamat = endpoint + ":predict";
        this.http = builder
                .requestInitializer(r -> r.getHeaders().setBearerAuth(token(kredensial)))
                .build();
    }

    public Skor hitung(Transaksi transaksi) {
        try {
            Balasan balasan = http.post()
                    .uri(alamat)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new Permintaan(List.of(transaksi)))
                    .retrieve()
                    .body(Balasan.class);
            return balasan.predictions().getFirst();
        } catch (RestClientException e) {
            throw new SkorTidakTersedia(e);
        }
    }

    private static String token(GoogleCredentials kredensial) {
        try {
            kredensial.refreshIfExpired();
            return kredensial.getAccessToken().getTokenValue();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
