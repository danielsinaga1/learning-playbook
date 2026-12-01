package id.playbook.roadmap.dasar;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TipeDataTest {

    @Test
    void intMeluapTanpaPeringatan() {
        int saldoMaks = Integer.MAX_VALUE;                        // 2.147.483.647
        assertThat(saldoMaks + 1).isEqualTo(Integer.MIN_VALUE);  // berputar ke -2.147.483.648
        assertThatThrownBy(() -> Math.addExact(saldoMaks, 1))    // versi yang berteriak
                .isInstanceOf(ArithmeticException.class);
    }

    @Test
    void perkalianIntMeluapSebelumDisimpanKeLong() {
        int nominal = 50_000;
        int jumlahTransaksi = 100_000;
        long salah = nominal * jumlahTransaksi;          // dihitung sebagai int, baru dilebarkan
        long benar = (long) nominal * jumlahTransaksi;   // salah satu operand long sejak awal
        assertThat(salah).isEqualTo(705_032_704L);
        assertThat(benar).isEqualTo(5_000_000_000L);
    }

    @Test
    void ekspresiByteDanShortSelaluDipromosikanKeInt() {
        byte a = 10, b = 20;
        // byte c = a + b;              // error kompilasi: a + b bertipe int
        byte c = (byte) (a + b);
        byte d = 127;
        d += 1;                         // compound assignment menyisipkan cast (byte) diam-diam
        char huruf = 'A';
        assertThat(c).isEqualTo((byte) 30);
        assertThat(d).isEqualTo((byte) -128);
        assertThat(huruf + 1).isEqualTo(66);            // char + int = int
        assertThat((char) (huruf + 1)).isEqualTo('B');
    }

    @Test
    void pembagianBulatDanSisaBagiNegatif() {
        assertThat(7 / 2).isEqualTo(3);
        assertThat(-7 / 2).isEqualTo(-3);               // dibulatkan ke arah nol, bukan ke bawah
        assertThat(7 / 2.0).isEqualTo(3.5);             // salah satu operand double
        assertThat(-7 % 3).isEqualTo(-1);               // tanda mengikuti operand kiri
        assertThat(Math.floorMod(-7, 3)).isEqualTo(2);  // selalu 0..n-1, aman untuk index bucket
        assertThat(Math.floorDiv(-7, 2)).isEqualTo(-4);
    }

    @Test
    void castingMenyempitMemotongBukanMembulatkan() {
        assertThat((int) 3.99).isEqualTo(3);
        assertThat((int) -3.99).isEqualTo(-3);
        assertThat((int) 1e10).isEqualTo(Integer.MAX_VALUE);   // double -> int: jenuh di batas
        assertThat((int) Double.NaN).isEqualTo(0);
        assertThat((byte) 200).isEqualTo((byte) -56);          // int -> byte: ambil 8 bit terbawah
        assertThat((int) 3_000_000_000L).isEqualTo(-1_294_967_296); // long -> int: ambil 32 bit
        assertThat(Math.round(2.5)).isEqualTo(3L);
        assertThat(Math.round(-2.5)).isEqualTo(-2L);           // round = floor(x + 0.5)
    }

    @Test
    void pelebaranKeFloatBisaKehilanganPresisi() {
        int besar = 16_777_217;                  // 2^24 + 1
        float f = besar;                         // widening, tanpa cast, tanpa warning
        assertThat((int) f).isEqualTo(16_777_216);
        long saldo = 123_456_789_123L;
        double d = saldo;                        // double punya 53 bit mantisa: masih tepat
        float g = saldo;                         // float hanya 24 bit: sudah meleset
        assertThat((long) d).isEqualTo(saldo);
        assertThat((long) g).isNotEqualTo(saldo);
    }

    @Test
    void absDariMinValueTetapNegatif() {
        assertThat(Math.abs(Integer.MIN_VALUE)).isNegative();
        assertThat(-Integer.MIN_VALUE).isEqualTo(Integer.MIN_VALUE);
        int hash = "kunci-yang-hashnya-negatif".hashCode();
        int bucket = Math.floorMod(hash, 16);    // jangan Math.abs(hash) % 16
        assertThat(bucket).isBetween(0, 15);
    }

    @Test
    void doubleTidakCocokUntukUang() {
        assertThat(0.1 + 0.2).isNotEqualTo(0.3);
        assertThat(0.1 + 0.2).isEqualTo(0.30000000000000004);
        assertThat(Double.NaN == Double.NaN).isFalse();
        assertThat(Double.isNaN(0.0 / 0.0)).isTrue();
        assertThat(1.0 / 0).isEqualTo(Double.POSITIVE_INFINITY); // bukan exception
        assertThatThrownBy(() -> System.out.println(1 / 0)).isInstanceOf(ArithmeticException.class);
    }
}
