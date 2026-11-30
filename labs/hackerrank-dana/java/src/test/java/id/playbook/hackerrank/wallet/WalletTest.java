package id.playbook.hackerrank.wallet;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.TreeSet;
import java.util.stream.Stream;

import id.playbook.hackerrank.Golden;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/** Versi PDF (wallet.Solution) dan versi cepat (wallet.cepat.Solution) harus memberi output identik. */
class WalletTest {

    static Stream<Arguments> kasus() throws Exception {
        List<Arguments> semua = new ArrayList<>();
        for (Arguments a : Golden.kasus("wallet").toList()) {
            Object[] x = a.get();
            semua.add(Arguments.of("pdf/" + x[0], (Golden.Main) Solution::main, x[1], x[2]));
            semua.add(Arguments.of("cepat/" + x[0], (Golden.Main) id.playbook.hackerrank.wallet.cepat.Solution::main, x[1], x[2]));
        }
        return semua.stream();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("kasus")
    void kasusUjiStdinStdout(String nama, Golden.Main main, String input, String harapan) throws Exception {
        assertThat(Golden.jalankan(main, input).replace("\r\n", "\n")).isEqualTo(harapan);
    }

    @Test
    void retryTidakMemprosesUlangDanTotalKeluarHanyaDihitungSekali() {
        Solution.Wallet w = new Solution.Wallet();
        w.create("a");
        w.create("b");
        w.topUp("a", 1_000);
        assertThat(w.transfer("t1", "a", "b", 400)).isEqualTo("OK");
        assertThat(w.transfer("t1", "a", "b", 400)).isEqualTo("OK");
        assertThat(w.balance("a")).isEqualTo("600");
        assertThat(w.top(1)).isEqualTo("a(400)");
    }

    @Test
    void versiCepatSamaPersisPadaDataAcakDenganBanyakSeri() throws Exception {
        String input = inputAcak(42, 30, 20_000, 7);
        assertThat(Golden.jalankan(id.playbook.hackerrank.wallet.cepat.Solution::main, input))
                .isEqualTo(Golden.jalankan(Solution::main, input));
    }

    @Test
    void banyakPerintahTopMembuatVersiSortUlangJauhLebihLambat() throws Exception {
        String input = inputAcak(7, 1_000, 16_000, 2); // separuh baris adalah TOP, 1000 user
        long pdf = waktu(Solution::main, input);
        long cepat = waktu(id.playbook.hackerrank.wallet.cepat.Solution::main, input);
        System.out.printf("TOP berat: versi PDF %d ms, versi cepat %d ms%n", pdf, cepat);
        assertThat(cepat * 3).as("pdf=%d ms, cepat=%d ms", pdf, cepat).isLessThan(pdf);
    }

    @Test
    void duaRatusRibuPerintahCampuran() throws Exception {
        StringBuilder in = new StringBuilder();
        int users = 1_000;
        for (int i = 0; i < users; i++) in.append("CREATE u").append(i).append('\n');
        for (int i = 0; i < users; i++) in.append("TOPUP u").append(i).append(" 1000000\n");
        int baris = 2 * users;
        for (int i = 0; baris < 200_000; i++, baris++) {
            int dari = i % users;
            int ke = (i * 7 + 1) % users;
            if (i % 50 == 0) in.append("TOP 3\n");
            else if (i % 10 == 0) in.append("BALANCE u").append(dari).append('\n');
            else in.append("TRANSFER tx").append(i / 2).append(" u").append(dari).append(" u").append(ke).append(" 10\n");
        }
        long pdf = waktu(Solution::main, in.toString());
        long cepat = waktu(id.playbook.hackerrank.wallet.cepat.Solution::main, in.toString());
        System.out.printf("200 ribu perintah: versi PDF %d ms, versi cepat %d ms%n", pdf, cepat);
        assertThat(cepat).isLessThan(20_000); // pengaman regresi; angka absolut bergantung mesin
    }

    @Test
    void jebakanNilaiDiubahSebelumDihapusDariTreeSetMembuatDataKembar() {
        Map<String, Long> total = new HashMap<>();
        TreeSet<String> urut = new TreeSet<>((a, b) -> {
            int c = Long.compare(total.get(b), total.get(a));
            return c != 0 ? c : a.compareTo(b);
        });
        total.put("budi", 20L);
        urut.add("budi");           // root
        total.put("ani", 10L);
        urut.add("ani");            // di kanan budi (nilai lebih kecil)

        total.put("ani", 30L);      // SALAH: nilai berubah dulu ...
        boolean terhapus = urut.remove("ani"); // ... sehingga TreeSet mencari di posisi yang salah
        urut.add("ani");

        assertThat(terhapus).isFalse();
        assertThat(urut).hasSize(3);             // "ani" tercatat dua kali
        assertThat(urut.stream().filter("ani"::equals).count()).isEqualTo(2);
    }

    /** Input acak: transfer nominal kecil (banyak seri) diselingi TOP setiap `topTiap` baris. */
    private static String inputAcak(long seed, int users, int baris, int topTiap) {
        Random acak = new Random(seed);
        StringBuilder in = new StringBuilder();
        for (int i = 0; i < users; i++) in.append("CREATE u").append(i).append('\n');
        for (int i = 0; i < users; i++) in.append("TOPUP u").append(i).append(" 1000000000\n");
        for (int i = 0; i < baris; i++) {
            if (i % topTiap == 0) {
                in.append("TOP ").append(acak.nextInt(8)).append('\n');
            } else {
                in.append("TRANSFER t").append(i).append(" u").append(acak.nextInt(users)).append(" u")
                        .append(acak.nextInt(users)).append(' ').append(1 + acak.nextInt(5)).append('\n');
            }
        }
        return in.toString();
    }

    private static long waktu(Golden.Main main, String input) throws Exception {
        long mulai = System.nanoTime();
        Golden.jalankan(main, input);
        return (System.nanoTime() - mulai) / 1_000_000;
    }
}
