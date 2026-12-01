package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.BufferedWriter;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

class StreamIoTest {

    @Test
    void bufferedWriterTanpaFlushBelumMenulisApaPun(@TempDir Path dir) throws IOException {
        Path f = dir.resolve("mutasi.txt");
        Writer w = new BufferedWriter(new OutputStreamWriter(new FileOutputStream(f.toFile()), StandardCharsets.UTF_8));
        w.write("TRX-1;50000\n");
        assertThat(Files.size(f)).isZero();               // masih di buffer memori (default 8 KB)
        w.flush();
        assertThat(Files.readString(f)).isEqualTo("TRX-1;50000\n");
        w.write("TRX-2;75000\n");
        w.close();                                        // close() = flush() + tutup stream di bawahnya
        assertThat(Files.readAllLines(f)).containsExactly("TRX-1;50000", "TRX-2;75000");
    }

    @Test
    void rantaiDekoratorDitutupDariLuar(@TempDir Path dir) throws IOException {
        Path f = dir.resolve("rekap.txt");
        // FileOutputStream (byte) -> OutputStreamWriter (byte ke char, charset) -> BufferedWriter (buffer)
        try (BufferedWriter w = Files.newBufferedWriter(f)) {   // bentuk ringkas, UTF-8
            w.write("total;125000");
            w.newLine();
        }                                                        // menutup lapisan terluar menutup semuanya
        assertThat(Files.readAllLines(f)).containsExactly("total;125000");
    }

    @Test
    void printWriterMenelanIOException() {
        OutputStream rusak = new OutputStream() {
            @Override
            public void write(int b) throws IOException {
                throw new IOException("disk penuh");
            }
        };
        PrintWriter out = new PrintWriter(rusak, true);
        out.println("TRX-1;50000");                       // tidak melempar apa pun
        assertThat(out.checkError()).isTrue();            // satu-satunya cara tahu bahwa gagal
    }
}
