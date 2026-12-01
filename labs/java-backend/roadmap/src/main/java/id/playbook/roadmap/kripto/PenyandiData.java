package id.playbook.roadmap.kripto;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Enkripsi data sensitif (NIK, nomor kartu) dengan AES-GCM: kerahasiaan + integritas sekaligus.
 * Format keluaran: Base64( IV 12 byte || ciphertext || tag 16 byte ).
 */
public final class PenyandiData {

    private static final int PANJANG_IV = 12;            // 96 bit: ukuran yang direkomendasikan untuk GCM
    private static final int PANJANG_TAG_BIT = 128;
    private static final SecureRandom ACAK = new SecureRandom();

    private final SecretKey kunci;                        // dari KMS/HSM/secret manager, bukan dari kode sumber

    public PenyandiData(SecretKey kunci) {
        this.kunci = kunci;
    }

    /** konteks (AAD) tidak dienkripsi tetapi diikat: data milik rekening A tidak bisa ditempel ke rekening B. */
    public String enkripsi(String data, String konteks) throws GeneralSecurityException {
        byte[] iv = new byte[PANJANG_IV];
        ACAK.nextBytes(iv);                               // IV baru untuk SETIAP enkripsi
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");   // objek Cipher tidak thread-safe: buat per operasi
        cipher.init(Cipher.ENCRYPT_MODE, kunci, new GCMParameterSpec(PANJANG_TAG_BIT, iv));
        cipher.updateAAD(konteks.getBytes(StandardCharsets.UTF_8));
        byte[] sandi = cipher.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(ByteBuffer.allocate(iv.length + sandi.length).put(iv).put(sandi).array());
    }

    public String dekripsi(String teksSandi, String konteks) throws GeneralSecurityException {
        ByteBuffer isi = ByteBuffer.wrap(Base64.getDecoder().decode(teksSandi));
        byte[] iv = new byte[PANJANG_IV];
        isi.get(iv);
        byte[] sandi = new byte[isi.remaining()];
        isi.get(sandi);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, kunci, new GCMParameterSpec(PANJANG_TAG_BIT, iv));
        cipher.updateAAD(konteks.getBytes(StandardCharsets.UTF_8));
        return new String(cipher.doFinal(sandi), StandardCharsets.UTF_8);   // AEADBadTagException bila diubah
    }
}
