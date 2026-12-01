package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class MethodTest {

    static String pilih(long x) { return "long"; }
    static String pilih(Integer x) { return "Integer"; }
    static String pilih(int... x) { return "varargs"; }

    static String nilai(double x) { return "double"; }
    static String nilai(Long x) { return "Long"; }

    static String cetak(Object o) { return "Object"; }
    static String cetak(String s) { return "String"; }

    static long total(long... nominal) {           // di dalam method, nominal adalah long[]
        long jumlah = 0;
        for (long n : nominal) jumlah += n;
        return jumlah;
    }

    @Test
    void overloadingMemilihWideningLaluBoxingLaluVarargs() {
        assertThat(pilih(5)).isEqualTo("long");        // fase 1: widening int -> long menang
        assertThat(pilih(Integer.valueOf(5))).isEqualTo("Integer");
        assertThat(nilai(5)).isEqualTo("double");      // int tidak pernah di-box menjadi Long
        assertThat(nilai(5L)).isEqualTo("double");     // long -> double (widening) mengalahkan boxing ke Long
    }

    @Test
    void overloadingDiputuskanSaatKompilasiDariTipeStatis() {
        Object pesan = "halo";
        assertThat(cetak(pesan)).isEqualTo("Object");   // tipe objek sebenarnya String, tidak berpengaruh
        assertThat(cetak("halo")).isEqualTo("String");
        assertThat(cetak(null)).isEqualTo("String");    // overload paling spesifik
    }

    @Test
    void varargsAdalahArray() {
        assertThat(total()).isZero();                      // array kosong, bukan null
        assertThat(total(50_000, 25_000)).isEqualTo(75_000);
        assertThat(total(new long[]{1, 2, 3})).isEqualTo(6);
        int[] angka = {1, 2, 3};
        List<int[]> jebakan = Arrays.asList(angka);        // T... dengan T = int[]: satu elemen!
        assertThat(jebakan).hasSize(1);
        List<Integer> benar = Arrays.stream(angka).boxed().toList();
        assertThat(benar).containsExactly(1, 2, 3);
    }

    static void tambahBonus(long saldo) { saldo += 100; }
    static void tambahBonus(long[] saldo) { saldo[0] += 100; }
    static void ganti(StringBuilder sb) { sb = new StringBuilder("BARU"); }
    static void ubah(StringBuilder sb) { sb.append("-DIUBAH"); }

    @Test
    void javaSelaluPassByValue() {
        long saldo = 1_000;
        tambahBonus(saldo);                       // salinan nilai: tidak berpengaruh
        assertThat(saldo).isEqualTo(1_000);

        long[] saldoArray = {1_000};
        tambahBonus(saldoArray);                  // salinan REFERENSI ke array yang sama
        assertThat(saldoArray[0]).isEqualTo(1_100);

        StringBuilder rekening = new StringBuilder("REK-1");
        ganti(rekening);                          // mengganti referensi lokal saja
        assertThat(rekening.toString()).isEqualTo("REK-1");
        ubah(rekening);                           // mengubah objek yang sama
        assertThat(rekening.toString()).isEqualTo("REK-1-DIUBAH");
    }
}
