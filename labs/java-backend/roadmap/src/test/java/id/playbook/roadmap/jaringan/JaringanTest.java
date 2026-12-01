package id.playbook.roadmap.jaringan;

import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.security.Security;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JaringanTest {

    /** Meniru TCP yang memotong data: setiap read() paling banyak mengembalikan 3 byte. */
    static class AliranTerpotong extends FilterInputStream {
        AliranTerpotong(InputStream in) {
            super(in);
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            return super.read(b, off, Math.min(len, 3));
        }
    }

    @Test
    void satuReadBelumTentuSatuPesan() throws IOException {
        ByteArrayOutputStream kabel = new ByteArrayOutputStream();
        DataOutputStream out = new DataOutputStream(kabel);
        Bingkai.tulis(out, "AUTH|4111111111111111|150000");
        Bingkai.tulis(out, "AUTH|4111111111111111|75000");

        InputStream naif = new AliranTerpotong(new ByteArrayInputStream(kabel.toByteArray()));
        byte[] buf = new byte[1024];
        assertThat(naif.read(buf)).isEqualTo(3);                 // bukan 31 byte yang dikirim

        DataInputStream in = new DataInputStream(new AliranTerpotong(new ByteArrayInputStream(kabel.toByteArray())));
        assertThat(Bingkai.baca(in)).isEqualTo("AUTH|4111111111111111|150000");   // readFully menyusun ulang
        assertThat(Bingkai.baca(in)).isEqualTo("AUTH|4111111111111111|75000");
    }

    @Test
    void logikaOtorisasi() {
        Otorisasi o = new Otorisasi().isi("4111111111111111", 200_000);
        assertThat(o.proses("AUTH|4111111111111111|150000")).isEqualTo("00");
        assertThat(o.proses("AUTH|4111111111111111|75000")).isEqualTo("51");     // sisa 50.000
        assertThat(o.proses("AUTH|5500000000000004|1000")).isEqualTo("14");
        assertThat(o.proses("CEK SALDO")).isEqualTo("30");
        assertThat(o.saldo("4111111111111111")).isEqualTo(50_000);
    }

    static List<String> kirimSemua(int port, List<String> permintaan) throws IOException {
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 2_000);   // batas waktu connect
            s.setSoTimeout(5_000);                                                          // batas waktu tiap read
            DataOutputStream out = new DataOutputStream(s.getOutputStream());
            DataInputStream in = new DataInputStream(s.getInputStream());
            List<String> balasan = new ArrayList<>();
            for (String p : permintaan) {
                Bingkai.tulis(out, p);
                balasan.add(Bingkai.baca(in));
            }
            return balasan;
        }
    }

    private static void ujiSeratusKlien(int port, Otorisasi o) throws Exception {
        List<Future<List<String>>> hasil = new ArrayList<>();
        try (ExecutorService klien = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 100; i++) {
                String kartu = "41111111111%05d".formatted(i);
                hasil.add(klien.submit(() -> kirimSemua(port, List.of(
                        "AUTH|" + kartu + "|60000", "AUTH|" + kartu + "|60000", "AUTH|" + kartu + "|60000"))));
            }
        }
        for (Future<List<String>> f : hasil) assertThat(f.get()).containsExactly("00", "00", "51");   // saldo 150.000
        assertThat(o.saldo("4111111111100042")).isEqualTo(30_000);
    }

    private static Otorisasi seratusKartu() {
        Otorisasi o = new Otorisasi();
        for (int i = 0; i < 100; i++) o.isi("41111111111%05d".formatted(i), 150_000);
        return o;
    }

    @Test
    void serverBlockingVirtualThreadPerKoneksi() throws Exception {
        Otorisasi o = seratusKartu();
        try (ServerBlocking server = new ServerBlocking(o::proses)) {
            ujiSeratusKlien(server.port(), o);
        }
    }

    @Test
    void serverNioSatuThreadUntukSemuaKoneksi() throws Exception {
        Otorisasi o = seratusKartu();
        try (ServerNio server = new ServerNio(o::proses)) {
            ujiSeratusKlien(server.port(), o);
            long threadNio = Thread.getAllStackTraces().keySet().stream()
                    .filter(t -> t.getName().equals("nio-loop")).count();
            assertThat(threadNio).isEqualTo(1);
        }
    }

    @Test
    void tanpaSoTimeoutReadBisaMenungguSelamanya() throws IOException {
        try (ServerSocket bisu = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());   // tidak pernah membalas
             Socket s = new Socket(InetAddress.getLoopbackAddress(), bisu.getLocalPort())) {
            s.setSoTimeout(200);
            long mulai = System.nanoTime();
            assertThatThrownBy(() -> s.getInputStream().read()).isInstanceOf(SocketTimeoutException.class);
            assertThat((System.nanoTime() - mulai) / 1_000_000).isGreaterThanOrEqualTo(150);
        }
    }

    @Test
    void cacheDnsJvm() {
        assertThat(Security.getProperty("networkaddress.cache.ttl")).isNull();          // tidak diset: 30 detik (tanpa SecurityManager)
        assertThat(Security.getProperty("networkaddress.cache.negative.ttl")).isEqualTo("10");   // gagal resolve diingat 10 detik
    }
}
