package id.playbook.hackerrank;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

import org.junit.jupiter.params.provider.Arguments;

/** Menjalankan main() gaya HackerRank (stdin -> stdout) dan membaca kasus uji bersama di ../kasus. */
public final class Golden {

    public interface Main {
        void run(String[] args) throws Exception;
    }

    private Golden() {
    }

    public static synchronized String jalankan(Main main, String input) throws Exception {
        InputStream inAsli = System.in;
        PrintStream outAsli = System.out;
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        try {
            System.setIn(new ByteArrayInputStream(input.getBytes(StandardCharsets.UTF_8)));
            System.setOut(new PrintStream(buf, true, StandardCharsets.UTF_8));
            main.run(new String[0]);
        } finally {
            System.setIn(inAsli);
            System.setOut(outAsli);
        }
        return buf.toString(StandardCharsets.UTF_8);
    }

    /** Pasangan (nama, input, output harapan) dari ../kasus/<folder>/*.in dan *.out. */
    public static Stream<Arguments> kasus(String folder) throws IOException {
        Path dir = Path.of("..", "kasus", folder);
        try (Stream<Path> files = Files.list(dir)) {
            return files.filter(p -> p.toString().endsWith(".in")).sorted().map(in -> {
                Path out = Path.of(in.toString().replaceAll("\\.in$", ".out"));
                try {
                    return Arguments.of(in.getFileName().toString(), baca(in), baca(out));
                } catch (IOException e) {
                    throw new IllegalStateException(e);
                }
            }).toList().stream();
        }
    }

    public static String baca(Path p) throws IOException {
        return Files.readString(p, StandardCharsets.UTF_8).replace("\r\n", "\n");
    }
}
