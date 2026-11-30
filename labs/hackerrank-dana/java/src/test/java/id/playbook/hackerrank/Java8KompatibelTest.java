package id.playbook.hackerrank;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import javax.tools.JavaCompiler;
import javax.tools.ToolProvider;

import org.junit.jupiter.api.Test;

/** Kode yang ditempel ke editor HackerRank harus jalan di versi Java mana pun yang dipilih, termasuk Java 8. */
class Java8KompatibelTest {

    @Test
    void solusiUntukEditorHackerRankLolosKompilasiJava8() throws Exception {
        String src = "src/main/java/id/playbook/hackerrank/";
        String[] file = {
            "wallet/Solution.java", "wallet/cepat/Solution.java", "settlement/Solution.java",
            "rest/Result.java", "rest/MutasiNasabah.java", "pola/Pola.java", "pola/UnionFind.java",
            "pola/LruCache.java", "pola/LruCacheRingkas.java", "ratelimit/TokenBucket.java",
        };
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        Path keluar = Files.createTempDirectory("java8");
        List<String> args = new ArrayList<>(List.of("--release", "8", "-Xlint:-options", "-d", keluar.toString(),
                "-cp", System.getProperty("java.class.path")));
        for (String f : file) args.add(src + f);
        ByteArrayOutputStream err = new ByteArrayOutputStream();
        int hasil = javac.run(null, null, err, args.toArray(new String[0]));
        assertThat(hasil).as(err.toString(StandardCharsets.UTF_8)).isZero();
    }
}
