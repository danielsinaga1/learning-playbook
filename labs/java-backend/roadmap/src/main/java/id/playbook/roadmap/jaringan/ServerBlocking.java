package id.playbook.roadmap.jaringan;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketException;
import java.net.SocketTimeoutException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Function;

/** Blocking I/O, satu virtual thread per koneksi: kode tetap lurus, ribuan koneksi tetap murah. */
public final class ServerBlocking implements AutoCloseable {

    private final ServerSocket server;
    private final ExecutorService pekerja = Executors.newVirtualThreadPerTaskExecutor();
    private final Function<String, String> proses;

    public ServerBlocking(Function<String, String> proses) throws IOException {
        this.proses = proses;
        this.server = new ServerSocket(0, 100, InetAddress.getLoopbackAddress());   // port 0 = port bebas apa saja
        Thread.ofPlatform().name("penerima-koneksi").daemon().start(this::terimaTerus);
    }

    public int port() {
        return server.getLocalPort();
    }

    private void terimaTerus() {
        while (!server.isClosed()) {
            try {
                Socket koneksi = server.accept();
                pekerja.submit(() -> layani(koneksi));
            } catch (IOException e) {
                if (!server.isClosed()) e.printStackTrace();
            }
        }
    }

    private void layani(Socket koneksi) {
        try (koneksi;
             var in = new DataInputStream(new BufferedInputStream(koneksi.getInputStream()));
             var out = new DataOutputStream(new BufferedOutputStream(koneksi.getOutputStream()))) {
            koneksi.setSoTimeout(30_000);                 // koneksi diam 30 detik diputus
            while (true) {
                Bingkai.tulis(out, proses.apply(Bingkai.baca(in)));
            }
        } catch (EOFException | SocketTimeoutException selesai) {
            // klien menutup koneksi atau diam terlalu lama: normal
        } catch (SocketException putus) {
            // reset oleh klien
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @Override
    public void close() throws IOException {
        server.close();
        pekerja.close();
    }
}
