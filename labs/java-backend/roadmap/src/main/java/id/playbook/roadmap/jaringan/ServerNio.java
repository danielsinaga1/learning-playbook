package id.playbook.roadmap.jaringan;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.ClosedSelectorException;
import java.nio.channels.SelectionKey;
import java.nio.channels.Selector;
import java.nio.channels.ServerSocketChannel;
import java.nio.channels.SocketChannel;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.function.Function;

/** Non-blocking I/O: SATU thread melayani semua koneksi lewat Selector. Pola dasar di balik Netty dan Tomcat NIO. */
public final class ServerNio implements AutoCloseable {

    /** State per koneksi: byte masuk yang belum membentuk bingkai utuh dan balasan yang belum terkirim. */
    private static final class Koneksi {
        final ByteBuffer masuk = ByteBuffer.allocate(2 + Bingkai.MAKS);
        final Deque<ByteBuffer> keluar = new ArrayDeque<>();
    }

    private final Selector selector;
    private final ServerSocketChannel server;
    private final Function<String, String> proses;

    public ServerNio(Function<String, String> proses) throws IOException {
        this.proses = proses;
        this.selector = Selector.open();
        this.server = ServerSocketChannel.open();
        // backlog eksplisit: bind(alamat) saja memakai antrean default OS yang bisa kecil; saat penuh, koneksi baru ditolak
        server.bind(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 128);
        server.configureBlocking(false);
        server.register(selector, SelectionKey.OP_ACCEPT);
        Thread.ofPlatform().name("nio-loop").daemon().start(this::loop);
    }

    public int port() throws IOException {
        return ((InetSocketAddress) server.getLocalAddress()).getPort();
    }

    private void loop() {
        try {
            while (selector.isOpen()) {
                selector.select();                                   // tidur sampai ada channel yang siap
                Iterator<SelectionKey> it = selector.selectedKeys().iterator();
                while (it.hasNext()) {
                    SelectionKey key = it.next();
                    it.remove();                                     // wajib: selector tidak menghapusnya sendiri
                    if (!key.isValid()) continue;
                    if (key.isAcceptable()) terima();
                    else {
                        if (key.isReadable()) baca(key);
                        if (key.isValid() && key.isWritable()) tulis(key);
                    }
                }
            }
        } catch (ClosedSelectorException selesai) {
            // server ditutup
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private void terima() throws IOException {
        SocketChannel klien;
        while ((klien = server.accept()) != null) {                  // kosongkan antrean: satu event bisa = banyak koneksi
            klien.configureBlocking(false);
            klien.register(selector, SelectionKey.OP_READ, new Koneksi());
        }
    }

    private void baca(SelectionKey key) throws IOException {
        SocketChannel klien = (SocketChannel) key.channel();
        Koneksi k = (Koneksi) key.attachment();
        int n;
        try {
            n = klien.read(k.masuk);                                  // bisa 0, sebagian bingkai, atau beberapa bingkai
        } catch (IOException reset) {
            n = -1;
        }
        if (n == -1) {
            key.cancel();
            klien.close();
            return;
        }
        k.masuk.flip();
        while (k.masuk.remaining() >= 2) {
            int panjang = Short.toUnsignedInt(k.masuk.getShort(k.masuk.position()));   // intip header
            if (k.masuk.remaining() < 2 + panjang) break;            // belum utuh: tunggu read berikutnya
            k.masuk.getShort();
            byte[] isi = new byte[panjang];
            k.masuk.get(isi);
            byte[] balasan = proses.apply(new String(isi, StandardCharsets.UTF_8)).getBytes(StandardCharsets.UTF_8);
            k.keluar.add(ByteBuffer.allocate(2 + balasan.length).putShort((short) balasan.length).put(balasan).flip());
        }
        k.masuk.compact();
        if (!k.keluar.isEmpty()) key.interestOps(SelectionKey.OP_READ | SelectionKey.OP_WRITE);
    }

    private void tulis(SelectionKey key) throws IOException {
        SocketChannel klien = (SocketChannel) key.channel();
        Koneksi k = (Koneksi) key.attachment();
        while (!k.keluar.isEmpty()) {
            ByteBuffer kepala = k.keluar.peek();
            klien.write(kepala);
            if (kepala.hasRemaining()) return;                       // buffer socket penuh: lanjut saat OP_WRITE berikutnya
            k.keluar.poll();
        }
        key.interestOps(SelectionKey.OP_READ);                       // jangan minta OP_WRITE terus (CPU 100%)
    }

    @Override
    public void close() throws IOException {
        selector.close();
        server.close();
    }
}
