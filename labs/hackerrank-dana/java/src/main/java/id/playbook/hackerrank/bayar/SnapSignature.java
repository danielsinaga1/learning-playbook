package id.playbook.hackerrank.bayar;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

/**
 * Signature asimetris SNAP (SHA256withRSA), mengikuti DanaSignatureUtil di SDK resmi dana-id/dana-java:
 *   transaksi : METHOD:PATH:sha256Hex(body):X-TIMESTAMP   (hex huruf kecil, body persis seperti dikirim)
 *   token B2B : clientKey|X-TIMESTAMP
 * Contoh latihan, bukan klien produksi: pakai SDK resmi untuk integrasi sungguhan.
 */
public final class SnapSignature {

    private static final DateTimeFormatter FORMAT_WAKTU = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssXXX");
    private static final ZoneId JAKARTA = ZoneId.of("Asia/Jakarta");

    private SnapSignature() {
    }

    /** X-TIMESTAMP, mis. 2026-11-27T10:15:30+07:00. */
    public static String timestamp(ZonedDateTime waktu) {
        return waktu.withZoneSameInstant(JAKARTA).format(FORMAT_WAKTU);
    }

    public static String sha256HexKecil(String body) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(body.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    public static String stringToSignTransaksi(String method, String path, String body, String timestamp) {
        return method + ":" + path + ":" + sha256HexKecil(body) + ":" + timestamp;
    }

    public static String stringToSignToken(String clientKey, String timestamp) {
        return clientKey + "|" + timestamp;
    }

    /** Nilai header X-SIGNATURE: Base64(SHA256withRSA(stringToSign)). */
    public static String tandaTangani(String stringToSign, PrivateKey kunci) throws GeneralSecurityException {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(kunci);
        s.update(stringToSign.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(s.sign());
    }

    public static boolean verifikasi(String stringToSign, String signatureBase64, PublicKey kunci)
            throws GeneralSecurityException {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(kunci);
        s.update(stringToSign.getBytes(StandardCharsets.UTF_8));
        return s.verify(Base64.getDecoder().decode(signatureBase64));
    }
}
