package id.playbook.roadmap.kripto;

import org.junit.jupiter.api.Test;

import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import java.util.Random;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class KriptoTest {

    static SecretKey kunciBaru() throws Exception {
        KeyGenerator gen = KeyGenerator.getInstance("AES");
        gen.init(256);
        return gen.generateKey();
    }

    @Test
    void enkripsiAesGcmBolakBalik() throws Exception {
        PenyandiData penyandi = new PenyandiData(kunciBaru());
        String a = penyandi.enkripsi("3273014501900001", "rekening:1111111111");
        String b = penyandi.enkripsi("3273014501900001", "rekening:1111111111");
        assertThat(a).isNotEqualTo(b);                             // IV acak: input sama, hasil beda
        assertThat(penyandi.dekripsi(a, "rekening:1111111111")).isEqualTo("3273014501900001");
        assertThat(Base64.getDecoder().decode(a)).hasSize(12 + 16 + 16);   // IV + data 16 byte + tag
    }

    @Test
    void perubahanSatuBitAtauKonteksLainDitolak() throws Exception {
        PenyandiData penyandi = new PenyandiData(kunciBaru());
        String sandi = penyandi.enkripsi("4111111111111111", "rekening:1111111111");
        byte[] rusak = Base64.getDecoder().decode(sandi);
        rusak[15] ^= 1;                                            // ubah satu bit ciphertext
        String dirusak = Base64.getEncoder().encodeToString(rusak);
        assertThatThrownBy(() -> penyandi.dekripsi(dirusak, "rekening:1111111111")).isInstanceOf(AEADBadTagException.class);
        assertThatThrownBy(() -> penyandi.dekripsi(sandi, "rekening:2222222222")).isInstanceOf(AEADBadTagException.class);
    }

    @Test
    void ivDipakaiUlangMembocorkanXorDuaPlaintext() throws Exception {
        SecretKey kunci = kunciBaru();
        byte[] ivTetap = new byte[12];                             // BUG: IV konstan
        byte[] p1 = "PIN=123456;TRF=1".getBytes(StandardCharsets.US_ASCII);
        byte[] p2 = "PIN=999999;TRF=2".getBytes(StandardCharsets.US_ASCII);
        byte[] c1 = enkripsiGcm(kunci, ivTetap, p1);
        byte[] c2 = enkripsiGcm(kunci, ivTetap, p2);
        for (int i = 0; i < p1.length; i++) {
            assertThat((byte) (c1[i] ^ c2[i])).isEqualTo((byte) (p1[i] ^ p2[i]));   // keystream sama: kunci tidak dibutuhkan
        }
    }

    @Test
    void objekCipherYangSamaMenolakIvYangSama() throws Exception {
        SecretKey kunci = kunciBaru();
        GCMParameterSpec spec = new GCMParameterSpec(128, new byte[12]);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, kunci, spec);
        cipher.doFinal("a".getBytes(StandardCharsets.UTF_8));
        assertThatThrownBy(() -> cipher.init(Cipher.ENCRYPT_MODE, kunci, spec))
                .isInstanceOf(InvalidAlgorithmParameterException.class);   // tetapi objek Cipher BARU tidak tahu apa-apa
    }

    @Test
    void namaPendekAesBerartiEcbYangMembocorkanPola() throws Exception {
        Cipher aes = Cipher.getInstance("AES");                    // tanpa mode: default provider SunJCE = ECB/PKCS5Padding
        aes.init(Cipher.ENCRYPT_MODE, kunciBaru());
        byte[] dua = "SALDO=1000000000SALDO=1000000000".getBytes(StandardCharsets.US_ASCII);   // dua blok 16 byte identik
        byte[] hasil = aes.doFinal(dua);
        assertThat(Arrays.copyOfRange(hasil, 0, 16)).isEqualTo(Arrays.copyOfRange(hasil, 16, 32));   // pola terlihat
        assertThat(aes.getIV()).isNull();                          // ECB tidak memakai IV sama sekali
    }

    @Test
    void randomBiasaBisaDitebak() {
        Random a = new Random(20261201L);
        Random b = new Random(20261201L);
        int otpA = 100_000 + a.nextInt(900_000);
        int otpB = 100_000 + b.nextInt(900_000);
        assertThat(otpA).isEqualTo(otpB);                          // seed sama = deret sama: jangan untuk OTP/token
    }

    @Test
    void bandingkanMacDenganWaktuKonstan() {
        byte[] dariHeader = "a1b2c3d4".getBytes(StandardCharsets.US_ASCII);
        byte[] hitungSendiri = "a1b2c3d4".getBytes(StandardCharsets.US_ASCII);
        assertThat(MessageDigest.isEqual(dariHeader, hitungSendiri)).isTrue();   // waktu tidak bergantung posisi beda
        assertThat(MessageDigest.isEqual(dariHeader, "a1b2c3d5".getBytes(StandardCharsets.US_ASCII))).isFalse();
    }

    private static byte[] enkripsiGcm(SecretKey kunci, byte[] iv, byte[] data) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");        // objek baru: pemeriksaan IV ulang tidak berlaku
        c.init(Cipher.ENCRYPT_MODE, kunci, new GCMParameterSpec(128, iv));
        return c.doFinal(data);
    }
}
