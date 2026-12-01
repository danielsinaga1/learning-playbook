package id.playbook.roadmap.jaringan;

import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * TCP adalah aliran byte tanpa batas pesan. Bingkai = 2 byte panjang (big-endian) + isi pesan,
 * pola yang umum dipakai protokol pembayaran di atas TCP (mis. pesan ISO 8583 dengan header panjang).
 */
public final class Bingkai {

    public static final int MAKS = 0xFFFF;

    private Bingkai() {
    }

    public static void tulis(DataOutputStream out, String pesan) throws IOException {
        byte[] isi = pesan.getBytes(StandardCharsets.UTF_8);
        if (isi.length > MAKS) throw new IllegalArgumentException("pesan terlalu panjang: " + isi.length);
        out.writeShort(isi.length);
        out.write(isi);
        out.flush();                               // tanpa flush, data bisa tertahan di BufferedOutputStream
    }

    public static String baca(DataInputStream in) throws IOException {
        int panjang = in.readUnsignedShort();      // EOFException bila koneksi ditutup sebelum header lengkap
        byte[] isi = new byte[panjang];
        in.readFully(isi);                         // ulangi read() sampai SEMUA byte tiba
        return new String(isi, StandardCharsets.UTF_8);
    }
}
