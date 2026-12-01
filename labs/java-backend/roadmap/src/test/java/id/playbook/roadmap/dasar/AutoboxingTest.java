package id.playbook.roadmap.dasar;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AutoboxingTest {

    @Test
    void samaDenganPadaWrapperMembandingkanReferensi() {
        Integer a = 127, b = 127;      // Integer.valueOf: -128..127 diambil dari cache
        Integer c = 128, d = 128;      // di luar cache: objek baru
        assertThat(a == b).isTrue();
        assertThat(c == d).isFalse();
        assertThat(c.equals(d)).isTrue();
        assertThat(c.intValue() == d).isTrue();   // satu sisi primitif: unboxing, bandingkan nilai
    }

    @Test
    void equalsAntarTipeWrapperBerbedaSelaluFalse() {
        Long saldo = 100L;
        assertThat(saldo.equals(100)).isFalse();      // 100 di-boxing menjadi Integer
        assertThat(saldo.equals(100L)).isTrue();
        assertThat(saldo == 100).isTrue();            // unboxing lalu perbandingan numerik
        Map<Long, String> pemilik = new HashMap<>();
        pemilik.put(1001L, "Siti");
        assertThat(pemilik.get(1001)).isNull();       // key Integer 1001 tidak sama dengan Long 1001
        assertThat(pemilik.get(1001L)).isEqualTo("Siti");
    }

    @Test
    void unboxingNullMelemparNpe() {
        Map<String, Integer> limitHarian = new HashMap<>();
        assertThatThrownBy(() -> {
            int limit = limitHarian.get("REK-404");   // get mengembalikan null
        }).isInstanceOf(NullPointerException.class);
        int aman = limitHarian.getOrDefault("REK-404", 0);
        assertThat(aman).isZero();
    }

    @Test
    void ternaryCampuranPrimitifDanWrapperBisaNpe() {
        Integer limitKhusus = null;
        boolean premium = false;
        assertThatThrownBy(() -> {
            Integer hasil = premium ? 10 : limitKhusus;   // tipe ekspresi: int -> limitKhusus di-unbox
        }).isInstanceOf(NullPointerException.class);
        Integer aman = premium ? Integer.valueOf(10) : limitKhusus;   // kedua cabang Integer
        assertThat(aman).isNull();
    }

    @Test
    void removePadaListIntegerMemilihOverloadYangBerbeda() {
        List<Integer> nominal = new ArrayList<>(List.of(10, 20, 30));
        nominal.remove(1);                       // remove(int index): menghapus 20
        assertThat(nominal).containsExactly(10, 30);
        nominal.remove(Integer.valueOf(10));     // remove(Object): menghapus nilai 10
        assertThat(nominal).containsExactly(30);
    }

    @Test
    void boxingDiLoopMembuatObjekBaru() {
        Long total = 0L;                          // wrapper sebagai akumulator: anti-pattern
        for (long i = 0; i < 1_000; i++) {
            total += i;                           // unbox, tambah, box ulang -> objek baru tiap iterasi
        }
        long totalPrimitif = 0L;
        for (long i = 0; i < 1_000; i++) totalPrimitif += i;
        assertThat(total).isEqualTo(totalPrimitif).isEqualTo(499_500L);
    }
}
