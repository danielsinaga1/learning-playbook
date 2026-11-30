package id.playbook.hackerrank.settlement;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.stream.Stream;

import id.playbook.hackerrank.Golden;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class SettlementTest {

    static Stream<Arguments> kasus() throws Exception {
        return Golden.kasus("settlement");
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("kasus")
    void kasusUjiStdinStdout(String nama, String input, String harapan) throws Exception {
        assertThat(Golden.jalankan(Solution::main, input).replace("\r\n", "\n")).isEqualTo(harapan);
    }

    @Test
    void refundIdempotentTidakMengembalikanDanaDuaKali() {
        Solution.Gateway g = new Solution.Gateway();
        g.user("u", 10_000);
        g.merchant("m", 0);
        assertThat(g.pay("p", "u", "m", 8_000)).isEqualTo("OK 0");
        assertThat(g.refund("r", "p", 3_000)).isEqualTo("OK 5000");
        assertThat(g.refund("r", "p", 3_000)).isEqualTo("OK 5000");
        assertThat(g.balance("u")).isEqualTo("5000");
        assertThat(g.settle("m")).isEqualTo("5000");
    }

    @Test
    void duaRatusRibuPerintahCampuran() throws Exception {
        StringBuilder in = new StringBuilder();
        for (int i = 0; i < 500; i++) in.append("USER u").append(i).append(" 1000000000\n");
        for (int i = 0; i < 50; i++) in.append("MERCHANT m").append(i).append(' ').append(i * 7).append('\n');
        int baris = 550;
        for (int i = 0; baris < 200_000; i++, baris++) {
            if (i % 40 == 0) in.append("SETTLE m").append(i % 50).append('\n');
            else if (i % 5 == 0) in.append("REFUND r").append(i).append(" p").append(i - 1).append(" 10\n");
            else in.append("PAY p").append(i).append(" u").append(i % 500).append(" m").append(i % 50).append(" 15000\n");
        }
        long mulai = System.nanoTime();
        String out = Golden.jalankan(Solution::main, in.toString());
        long ms = (System.nanoTime() - mulai) / 1_000_000;
        System.out.printf("settlement 200 ribu perintah: %d ms%n", ms);
        assertThat(out.lines().count()).isEqualTo(200_000);
        assertThat(out).doesNotContain("ERROR invalid input");
        assertThat(ms).as("waktu %d ms", ms).isLessThan(20_000); // pengaman regresi; angka absolut bergantung mesin
    }
}
