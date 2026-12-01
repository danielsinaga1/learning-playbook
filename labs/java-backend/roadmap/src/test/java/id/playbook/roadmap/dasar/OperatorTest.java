package id.playbook.roadmap.dasar;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OperatorTest {

    @Test
    void prefixDanPostfix() {
        int i = 5;
        int j = i++ + ++i;           // 5 (lalu i=6) + 7 (i=7 dulu) = 12
        assertThat(j).isEqualTo(12);
        assertThat(i).isEqualTo(7);
        int k = 10;
        k = k++;                     // nilai lama disimpan, lalu ditimpa kembali: k tetap 10
        assertThat(k).isEqualTo(10);
    }

    @Test
    void urutanEvaluasiKiriKeKananDanPresedensi() {
        assertThat(1 + 2 * 3).isEqualTo(7);
        assertThat("Total: " + 1 + 2).isEqualTo("Total: 12");    // kiri ke kanan: String dulu
        assertThat(1 + 2 + " transaksi").isEqualTo("3 transaksi");
        assertThat("Total: " + (1 + 2)).isEqualTo("Total: 3");
        assertThat(10 - 4 - 3).isEqualTo(3);                      // asosiatif kiri: (10 - 4) - 3
        int a, b;
        a = b = 5;                                                // asosiatif kanan
        assertThat(a + b).isEqualTo(10);
        assertThat(true || false && false).isTrue();              // && lebih kuat dari ||
    }

    @Test
    void shortCircuitHanyaPadaDuaKarakter() {
        List<String> dievaluasi = new ArrayList<>();
        String rekening = null;
        boolean aman = rekening != null && cek(dievaluasi, rekening);
        assertThat(aman).isFalse();
        assertThat(dievaluasi).isEmpty();                         // operand kanan tidak dijalankan
        assertThatThrownBy(() -> {
            boolean tidakAman = rekening != null & rekening.isBlank();   // & selalu evaluasi dua sisi
        }).isInstanceOf(NullPointerException.class);
    }

    @Test
    void geserBitDenganDanTanpaTanda() {
        assertThat(-16 >> 2).isEqualTo(-4);           // aritmetika: bit tanda dipertahankan
        assertThat(-16 >>> 28).isEqualTo(15);         // logika: diisi nol dari kiri
        assertThat(1 << 33).isEqualTo(2);             // jarak geser int dimodulo 32
        assertThat(1L << 33).isEqualTo(8_589_934_592L);
        assertThat(0b1010 ^ 0b0110).isEqualTo(0b1100);
    }

    @Test
    void operatorTernaryDanInstanceof() {
        Object nilai = 2_500_000L;
        String jenis = nilai instanceof Long n && n > 1_000_000 ? "besar" : "kecil";
        assertThat(jenis).isEqualTo("besar");
        assertThat(null instanceof String).isFalse();             // instanceof terhadap null selalu false
    }

    private static boolean cek(List<String> log, String s) {
        log.add(s);
        return !s.isBlank();
    }
}
