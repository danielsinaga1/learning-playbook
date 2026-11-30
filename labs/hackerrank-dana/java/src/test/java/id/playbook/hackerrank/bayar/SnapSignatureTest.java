package id.playbook.hackerrank.bayar;

import static org.assertj.core.api.Assertions.assertThat;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class SnapSignatureTest {

    private static KeyPair kunci;

    @BeforeAll
    static void buatKunci() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
        g.initialize(2048);
        kunci = g.generateKeyPair();
    }

    @Test
    void timestampWibDenganOffset() {
        ZonedDateTime utc = ZonedDateTime.of(2026, 11, 27, 3, 15, 30, 0, ZoneOffset.UTC);
        assertThat(SnapSignature.timestamp(utc)).isEqualTo("2026-11-27T10:15:30+07:00");
    }

    @Test
    void hashSha256HexHurufKecil() {
        assertThat(SnapSignature.sha256HexKecil(""))
                .isEqualTo("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
        assertThat(SnapSignature.sha256HexKecil("{}")).matches("[0-9a-f]{64}");
    }

    @Test
    void formatStringToSign() {
        String ts = "2026-11-27T10:15:30+07:00";
        String body = "{\"partnerReferenceNo\":\"INV-001\",\"amount\":{\"value\":\"15000.00\",\"currency\":\"IDR\"}}";
        assertThat(SnapSignature.stringToSignTransaksi("POST", "/v1.0/contoh/bayar", body, ts))
                .isEqualTo("POST:/v1.0/contoh/bayar:" + SnapSignature.sha256HexKecil(body) + ":" + ts);
        assertThat(SnapSignature.stringToSignToken("PARTNER-123", ts)).isEqualTo("PARTNER-123|" + ts);
    }

    @Test
    void tandaTanganValidDanGagalBilaBodyDiubah() throws Exception {
        String ts = "2026-11-27T10:15:30+07:00";
        String asli = SnapSignature.stringToSignTransaksi("POST", "/v1/bayar", "{\"amount\":\"15000.00\"}", ts);
        String sig = SnapSignature.tandaTangani(asli, kunci.getPrivate());
        assertThat(SnapSignature.verifikasi(asli, sig, kunci.getPublic())).isTrue();

        String diubah = SnapSignature.stringToSignTransaksi("POST", "/v1/bayar", "{\"amount\":\"95000.00\"}", ts);
        assertThat(SnapSignature.verifikasi(diubah, sig, kunci.getPublic())).isFalse();
    }

    @Test
    void bodyTidakMinifiedMenghasilkanHashBerbeda() {
        String minified = "{\"amount\":\"15000.00\"}";
        String rapi = "{\n  \"amount\": \"15000.00\"\n}";
        assertThat(SnapSignature.sha256HexKecil(rapi)).isNotEqualTo(SnapSignature.sha256HexKecil(minified));
    }
}
