package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

import static org.assertj.core.api.Assertions.assertThat;

class NioBufferTest {

    @Test
    void flipMengubahBufferDariModeTulisKeModeBaca() {
        ByteBuffer buf = ByteBuffer.allocate(8);              // position=0, limit=8, capacity=8
        buf.put((byte) 'A').put((byte) 'B').put((byte) 'C');
        assertThat(buf.position()).isEqualTo(3);

        buf.flip();                                           // limit=3 (data yang ada), position=0
        assertThat(buf.limit()).isEqualTo(3);
        assertThat((char) buf.get()).isEqualTo('A');
        assertThat((char) buf.get()).isEqualTo('B');
        assertThat(buf.remaining()).isEqualTo(1);

        buf.compact();                                        // sisa 'C' dipindah ke depan, siap ditulisi lagi
        assertThat(buf.position()).isEqualTo(1);
        assertThat(buf.limit()).isEqualTo(8);
        buf.put((byte) 'D').flip();
        assertThat((char) buf.get()).isEqualTo('C');
        assertThat((char) buf.get()).isEqualTo('D');

        buf.clear();                                          // TIDAK menghapus isi: hanya position=0, limit=capacity
        assertThat(buf.get(0)).isEqualTo((byte) 'C');
    }

    @Test
    void transferToMenyalinFileTanpaMelewatiHeapJava(@TempDir Path dir) throws IOException {
        Path asal = dir.resolve("rekening-koran.csv");
        Files.writeString(asal, "TRX-1;50000\n".repeat(10_000));
        Path tujuan = dir.resolve("arsip.csv");
        try (FileChannel in = FileChannel.open(asal, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(tujuan, StandardOpenOption.CREATE, StandardOpenOption.WRITE)) {
            long posisi = 0;
            long ukuran = in.size();
            while (posisi < ukuran) {
                posisi += in.transferTo(posisi, ukuran - posisi, out);   // bisa memindahkan sebagian: ulangi
            }
        }
        assertThat(Files.mismatch(asal, tujuan)).isEqualTo(-1L);         // -1 = isi identik
    }
}
