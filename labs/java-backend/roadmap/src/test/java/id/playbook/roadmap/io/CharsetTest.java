package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.nio.charset.MalformedInputException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static java.nio.charset.StandardCharsets.ISO_8859_1;
import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CharsetTest {

    @Test
    void satuKarakterBisaBeberapaByte() {
        assertThat("A".getBytes(UTF_8)).hasSize(1);
        assertThat("é".getBytes(UTF_8)).hasSize(2);
        assertThat("€".getBytes(UTF_8)).hasSize(3);
        String kartu = "💳";                                  // di luar BMP: satu code point, dua char
        assertThat(kartu.length()).isEqualTo(2);
        assertThat(kartu.codePointCount(0, kartu.length())).isEqualTo(1);
        assertThat(kartu.getBytes(UTF_8)).hasSize(4);
        assertThat("José".getBytes(ISO_8859_1)).hasSize(4);
    }

    @Test
    void mojibakeKarenaSalahMemilihCharsetSaatDecode() {
        byte[] dariSistemLain = "José Ñusantara".getBytes(UTF_8);
        String salah = new String(dariSistemLain, ISO_8859_1);
        assertThat(salah).isEqualTo("JosÃ© Ã\u0091usantara");
        assertThat(new String(dariSistemLain, UTF_8)).isEqualTo("José Ñusantara");
    }

    @Test
    void sejakJdk18CharsetDefaultAdalahUtf8() {
        assertThat(Charset.defaultCharset()).isEqualTo(StandardCharsets.UTF_8);   // JEP 400
    }

    @Test
    void filesMenolakByteRusakReaderBiasaMenggantinya(@TempDir Path dir) throws Exception {
        Path f = dir.resolve("nasabah-latin1.csv");
        Files.write(f, "José;1500000".getBytes(ISO_8859_1));          // é = 0xE9, bukan UTF-8 valid

        assertThatThrownBy(() -> Files.readString(f)).isInstanceOf(MalformedInputException.class);
        assertThatThrownBy(() -> Files.readAllLines(f)).isInstanceOf(MalformedInputException.class);

        try (BufferedReader r = new BufferedReader(new InputStreamReader(
                new ByteArrayInputStream(Files.readAllBytes(f)), UTF_8))) {
            assertThat(r.readLine()).isEqualTo("Jos�;1500000");    // diganti diam-diam dengan U+FFFD
        }
        assertThat(Files.readString(f, ISO_8859_1)).isEqualTo("José;1500000");   // charset yang benar
    }
}
