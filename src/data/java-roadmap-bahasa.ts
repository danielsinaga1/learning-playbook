import type { Block, Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';

export const list = (items: string[]): Block => ({ type: 'list', items });

/**
 * Pelengkap roadmap Java Backend (carousel 20 slide, 224 butir): hanya butir yang belum dibahas modul lain.
 * Kode disalin apa adanya dari labs/java-backend/roadmap (JDK 21, 160 test) dan labs/java-backend/jpms (skrip bangun.sh);
 * output yang dikutip berasal dari run nyata dengan OpenJDK 21.0.2 pada 1 Desember 2026.
 */
export const javaRoadmapSource = 'Pelengkap roadmap Java Backend: labs/java-backend/roadmap dan labs/java-backend/jpms, diuji dengan OpenJDK 21.0.2, JUnit 6.0.3 (1 Desember 2026)';

const FUND = 'Java Fundamentals';
const CORE = 'Java Inti: Bahasa & Platform';
const FUNC = 'Java Functional & Lambda';
const src = { source: javaRoadmapSource };

/** Modul baru beserta modul jangkarnya (disisipkan tepat setelahnya, di track yang sama). */
export const javaRoadmapBahasaModules: { after: string; module: Omit<Module, 'code'> }[] = [
  {
    after: 'java-fundamentals',
    module: {
      id: 'jr-tipe-casting-operator',
      title: 'Java Dasar yang Sering Menjebak: Tipe Data, Casting, Operator & Autoboxing',
      summary: 'Rentang dan overflow tipe primitif, promosi dan casting, scope dan final, aturan var, jebakan wrapper dan autoboxing, presedensi operator, serta package dan import, semuanya dibuktikan dengan test.',
      track: FUND, ...src, duration: '2 jam', level: 'Easy',
      blocks: [
        paragraph('Modul [Java Fundamentals](#java.java-fundamentals) memperkenalkan tipe data, operator, dan control flow. Modul ini membahas bagian yang tidak terlihat di contoh sederhana tetapi sering menjadi bug di sistem keuangan: overflow tanpa peringatan, promosi tipe, casting yang memotong, autoboxing yang membandingkan referensi, dan urutan evaluasi operator. Setiap klaim dibuktikan dengan test di `labs/java-backend/roadmap` (paket `dasar`), dijalankan dengan OpenJDK 21.'),
        heading('Delapan tipe primitif'),
        table(['Tipe', 'Ukuran', 'Rentang', 'Default (field)', 'Catatan untuk backend'], [
          ['`byte`', '8 bit', '−128 sampai 127', '`0`', 'Data biner, buffer jaringan'],
          ['`short`', '16 bit', '−32.768 sampai 32.767', '`0`', 'Jarang dipakai; header pesan 2 byte'],
          ['`int`', '32 bit', '±2,1 miliar', '`0`', 'Cukup untuk jumlah transaksi, **tidak** untuk total nominal rupiah'],
          ['`long`', '64 bit', '±9,22 × 10¹⁸', '`0L`', 'Nominal dalam satuan terkecil, ID, timestamp epoch'],
          ['`float`', '32 bit', '±3,4 × 10³⁸, ±7 digit', '`0.0f`', 'Jangan untuk uang'],
          ['`double`', '64 bit', '±1,8 × 10³⁰⁸, ±15 digit', '`0.0`', 'Jangan untuk uang; pakai `BigDecimal`'],
          ['`char`', '16 bit tanpa tanda', '0 sampai 65.535', '`\'\\u0000\'`', 'Satu unit UTF-16, belum tentu satu karakter (emoji = 2 `char`)'],
          ['`boolean`', 'tidak ditentukan', '`true`/`false`', '`false`', 'Bukan angka: tidak bisa dicast ke/dari `int`'],
        ]),
        paragraph('Variabel primitif menyimpan **nilainya sendiri**. Variabel bertipe referensi (`String`, array, semua class) menyimpan **referensi** ke objek di heap, bisa bernilai `null`, dan `==` padanya membandingkan referensi, bukan isi. Literal angka boleh memakai garis bawah (`1_500_000`), akhiran `L` untuk `long`, `f` untuk `float`, awalan `0x` (heksadesimal) dan `0b` (biner).'),
        code('labs/java-backend/roadmap/.../dasar/TipeDataTest.java', `package id.playbook.roadmap.dasar;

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
}`, 'java'),
        table(['Aturan', 'Artinya', 'Contoh jebakan'], [
          ['Widening (otomatis)', '`byte → short → int → long → float → double`, dan `char → int`', '`int`/`long` ke `float` dan `long` ke `double` bisa kehilangan presisi tanpa warning'],
          ['Narrowing (wajib cast)', 'Integer: ambil bit terbawah. Pecahan ke integer: buang pecahan, jenuh di batas, `NaN` jadi 0', '`(byte) 200 == -56`, `(int) 3.99 == 3`'],
          ['Promosi numerik', 'Operand `byte`/`short`/`char` dinaikkan ke `int`; bila ada `long`/`float`/`double`, semuanya ikut tipe terbesar', '`byte c = a + b;` tidak dikompilasi'],
          ['Compound assignment', '`+=`, `-=`, `*=` menyisipkan cast ke tipe variabel kiri', '`d += 1` pada `byte` 127 menjadi −128 tanpa error'],
          ['Pembagian bulat', 'Dibulatkan ke arah nol; `%` mengikuti tanda operand kiri', 'Index bucket dari hash negatif: pakai `Math.floorMod`'],
        ]),
        callout('warn', 'Overflow terjadi sebelum hasil disimpan', '`long total = nominal * jumlah;` dengan dua operand `int` tetap dihitung sebagai `int`, meluap, baru hasil yang sudah salah dilebarkan ke `long`. Jadikan salah satu operand `long` sejak awal, atau pakai `Math.multiplyExact`, `Math.addExact`, dan `Math.toIntExact` yang melempar `ArithmeticException` alih-alih diam-diam memberi angka salah. Untuk uang, pakai `BigDecimal` atau `long` dalam satuan terkecil.'),
        heading('Variabel, scope, final, dan var'),
        paragraph('Field punya nilai default (`0`, `false`, `null`), sedangkan variabel lokal wajib diinisialisasi sebelum dibaca (compiler menolak). Variabel hanya hidup di blok `{ }` tempat ia dideklarasikan. Parameter atau variabel lokal yang namanya sama dengan field **menutupi** (shadowing) field itu, sehingga field harus ditulis `this.nama`. `final` mengunci **referensi**, bukan isi objek: list `final` tetap bisa ditambah elemennya.'),
        code('labs/java-backend/roadmap/.../dasar/VariabelTest.java', `package id.playbook.roadmap.dasar;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static java.math.RoundingMode.HALF_EVEN;            // static import: anggota static tanpa nama class
import static org.assertj.core.api.Assertions.assertThat;

class VariabelTest {

    static class Rekening {
        String nomor;            // field: punya nilai default (null)
        long saldo;              // 0
        boolean diblokir;        // false
        BigDecimal bunga;        // null, bukan 0

        void setor(long saldo) {
            // parameter "saldo" menutupi (shadowing) field "saldo"
            this.saldo += saldo;
        }
    }

    @Test
    void fieldPunyaDefaultVariabelLokalTidak() {
        Rekening r = new Rekening();
        assertThat(r.nomor).isNull();
        assertThat(r.saldo).isZero();
        assertThat(r.diblokir).isFalse();
        assertThat(r.bunga).isNull();
        // long total;
        // System.out.println(total);   // error kompilasi: variable total might not have been initialized
    }

    @Test
    void shadowingDanThis() {
        Rekening r = new Rekening();
        r.setor(50_000);
        r.setor(25_000);
        assertThat(r.saldo).isEqualTo(75_000);
    }

    @Test
    void finalMengunciReferensiBukanIsiObjek() {
        final List<String> antrean = new ArrayList<>();
        antrean.add("TRX-001");                 // boleh: objek yang ditunjuk tetap bisa berubah
        // antrean = new ArrayList<>();         // error kompilasi: cannot assign a value to final variable
        assertThat(antrean).containsExactly("TRX-001");
        final BigDecimal bunga = new BigDecimal("0.0375");
        BigDecimal dibulatkan = bunga.setScale(2, HALF_EVEN);    // BigDecimal immutable: hasil baru
        assertThat(bunga).isEqualByComparingTo("0.0375");
        assertThat(dibulatkan).isEqualByComparingTo("0.04");
    }

    @Test
    void varDisimpulkanDariSisiKanan() {
        var jumlah = 10;                        // int
        var nominal = 10L;                      // long
        var daftar = new ArrayList<>();         // ArrayList<Object>: diamond tanpa petunjuk tipe
        daftar.add("TRX-1");
        daftar.add(42);                         // diterima karena elemennya Object
        var mutasi = new ArrayList<String>();   // tulis tipe di sisi kanan agar tetap ArrayList<String>
        mutasi.add("TRX-1");
        // var kosong = null;                   // error: tipe tidak bisa disimpulkan
        // var f = () -> 1;                     // error: lambda butuh tipe target
        // var a = 1, b = 2;                    // error: var tidak boleh untuk deklarasi ganda
        assertThat(((Object) jumlah)).isInstanceOf(Integer.class);
        assertThat(((Object) nominal)).isInstanceOf(Long.class);
        assertThat(daftar).containsExactly("TRX-1", 42);
        assertThat(mutasi.get(0).toLowerCase()).isEqualTo("trx-1");
    }

    @Test
    void namaClassSamaDariPaketBerbedaHarusDitulisLengkap() {
        java.util.Date sekarang = new java.util.Date(0);
        java.sql.Date tanggalSql = new java.sql.Date(0);
        assertThat(tanggalSql).isInstanceOf(java.util.Date.class);   // java.sql.Date subclass java.util.Date
        assertThat(sekarang.getTime()).isEqualTo(tanggalSql.getTime());
    }
}`, 'java'),
        table(['`var` boleh dipakai untuk', '`var` tidak boleh dipakai untuk'], [
          ['Variabel lokal yang langsung diinisialisasi', 'Field, parameter method, tipe return'],
          ['Variabel loop `for` dan for-each', 'Variabel tanpa inisialisasi atau diinisialisasi `null`'],
          ['Resource di try-with-resources', 'Lambda dan method reference (butuh tipe target)'],
          ['Parameter lambda (Java 11), misalnya agar bisa diberi anotasi', 'Array initializer `{1, 2}` dan deklarasi ganda `var a = 1, b = 2`'],
        ]),
        callout('tip', 'Kapan var membantu', '`var` hanya inferensi saat kompilasi; tipe variabelnya tetap statis. Pakai bila tipe sudah jelas dari sisi kanan (`var rekening = new Rekening(...)`). Hindari dengan diamond kosong: `var daftar = new ArrayList<>()` menghasilkan `ArrayList<Object>`. Hindari juga bila tipe numeriknya penting: `var x = 10` adalah `int`, bukan `long`.'),
        heading('Wrapper dan autoboxing'),
        paragraph('Setiap primitif punya class wrapper (`Integer`, `Long`, `Boolean`, ...) untuk dipakai di koleksi dan generics. Compiler mengonversi otomatis (autoboxing lewat `Integer.valueOf`, unboxing lewat `intValue()`). Konversi otomatis inilah sumber jebakannya.'),
        code('labs/java-backend/roadmap/.../dasar/AutoboxingTest.java', `package id.playbook.roadmap.dasar;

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
}`, 'java'),
        table(['Jebakan', 'Penyebab', 'Pencegahan'], [
          ['`a == b` true untuk 127, false untuk 128', '`Integer.valueOf` men-cache −128..127 (batas atas bisa diubah `-XX:AutoBoxCacheMax`)', 'Bandingkan wrapper dengan `equals`, atau unbox salah satunya'],
          ['`Map<Long, ...>.get(1001)` mengembalikan null', 'Literal `1001` di-box menjadi `Integer`; `Long.equals(Integer)` selalu false', 'Pakai literal `1001L` atau variabel bertipe `long`'],
          ['NPE di baris tanpa titik', 'Unboxing `null`: `int x = map.get(k)`, field `Integer` kosong, ternary campuran', '`getOrDefault`, `Optional`, atau pastikan kedua cabang ternary bertipe wrapper'],
          ['`remove(1)` menghapus elemen yang salah', '`List<Integer>.remove(int index)` dipilih, bukan `remove(Object)`', '`remove(Integer.valueOf(1))`'],
          ['Loop lambat dan GC sibuk', 'Akumulator `Long total` membuat objek baru tiap iterasi', 'Pakai `long` primitif atau `LongStream`'],
        ]),
        heading('Operator dan urutan evaluasi'),
        paragraph('Operand dievaluasi dari kiri ke kanan, lalu operator diterapkan sesuai presedensi. Penggabungan String dengan `+` mengikuti aturan yang sama, sehingga `"Total: " + 1 + 2` menjadi `"Total: 12"`. `&&` dan `||` berhenti lebih awal (short-circuit); `&` dan `|` pada boolean selalu mengevaluasi kedua sisi.'),
        code('labs/java-backend/roadmap/.../dasar/OperatorTest.java', `package id.playbook.roadmap.dasar;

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
}`, 'java'),
        table(['Presedensi (tinggi ke rendah)', 'Operator', 'Asosiatif'], [
          ['Postfix', '`x++` `x--`', 'kiri'],
          ['Unary', '`++x` `--x` `+` `-` `!` `~` `(cast)`', 'kanan'],
          ['Perkalian', '`*` `/` `%`', 'kiri'],
          ['Penjumlahan (termasuk gabung String)', '`+` `-`', 'kiri'],
          ['Geser bit', '`<<` `>>` `>>>`', 'kiri'],
          ['Relasional', '`<` `>` `<=` `>=` `instanceof`', 'kiri'],
          ['Kesamaan', '`==` `!=`', 'kiri'],
          ['Bitwise / logika tanpa short-circuit', '`&`, lalu `^`, lalu `|`', 'kiri'],
          ['Logika short-circuit', '`&&`, lalu `||`', 'kiri'],
          ['Ternary', '`? :`', 'kanan'],
          ['Assignment', '`=` `+=` `-=` `*=` ...', 'kanan'],
        ]),
        callout('tip', 'Jangan menghafal tabel, tulis kurung', 'Kode yang benar tetapi bergantung pada presedensi tidak umum (`a & b == c`, `i++ + ++i`) sulit di-review. Tambahkan kurung dan pisahkan efek samping ke baris sendiri.'),
        heading('Package dan import'),
        paragraph('Nama package memakai domain terbalik (`id.bankfiktif.transfer`). `java.lang` diimpor otomatis. Import satu tipe dan import `*` tidak berbeda performanya (hanya saat kompilasi), tetapi `*` bisa menimbulkan ambiguitas bila dua paket punya nama class sama, misalnya `java.util.Date` dan `java.sql.Date`; tulis nama lengkap untuk salah satunya. `import static` mengimpor anggota static (`RoundingMode.HALF_EVEN`, assertion test). Class tanpa package (default package) tidak bisa diimpor dari package lain, jadi selalu deklarasikan package. Java 25 menambah `import module java.base;` untuk mengimpor semua paket yang di-export sebuah modul ([JEP 511](https://openjdk.org/jeps/511)).'),
        ...quiz([
          ['JR-01', '`long total = nominal * jumlah;` dengan `nominal` dan `jumlah` bertipe `int` (50.000 dan 100.000) menghasilkan 705.032.704, bukan 5 miliar. Mengapa, dan bagaimana memperbaikinya?', 'Kedua operand bertipe `int`, jadi perkalian dihitung sebagai `int` dan meluap. Baru setelah itu hasil yang sudah salah dilebarkan ke `long`. Jadikan salah satu operand `long` sebelum dikalikan (`(long) nominal * jumlah`), atau pakai `Math.multiplyExact` agar overflow melempar `ArithmeticException`.'],
          ['JR-02', 'Mengapa `Integer a = 127, b = 127; a == b` bernilai true, tetapi dengan nilai 128 bernilai false?', 'Autoboxing memakai `Integer.valueOf`, yang mengembalikan objek dari cache untuk −128 sampai 127 dan objek baru di luar rentang itu. `==` pada wrapper membandingkan referensi. Batas cache bahkan bisa diubah dengan opsi JVM, jadi perilakunya tidak boleh diandalkan. Bandingkan dengan `equals` atau dengan nilai primitif.'],
          ['JR-03', '`Integer hasil = premium ? 10 : limitKhusus;` melempar NullPointerException ketika `premium` false dan `limitKhusus` null. Mengapa?', 'Satu cabang bertipe `int` primitif dan cabang lain `Integer`, sehingga tipe ekspresi ternary menjadi `int`. `limitKhusus` di-unbox untuk menghasilkan `int`, dan unboxing `null` melempar NPE. Buat kedua cabang bertipe `Integer` (`Integer.valueOf(10)`).'],
          ['JR-04', 'Apa hasil `int i = 5; int j = i++ + ++i;` dan mengapa kode seperti itu sebaiknya tidak ditulis?', '`j` bernilai 12 dan `i` bernilai 7. Operand kiri `i++` menghasilkan 5 lalu menaikkan `i` menjadi 6; operand kanan `++i` menaikkan `i` menjadi 7 lalu menghasilkan 7. Hasilnya pasti menurut JLS, tetapi dua efek samping dalam satu ekspresi sulit dibaca dan rawan salah saat diubah, jadi pisahkan ke baris sendiri.'],
          ['JR-05', 'Kapan `var` membuat tipe variabel berbeda dari yang dimaksud?', 'Saat sisi kanan tidak memberi informasi tipe yang cukup: `var daftar = new ArrayList<>()` menjadi `ArrayList<Object>`, dan `var x = 10` menjadi `int` walaupun yang dimaksud `long`. Tulis tipe di sisi kanan (`new ArrayList<String>()`, `10L`) atau deklarasikan tipenya secara eksplisit.'],
        ]),
        ...practice('jr-tipe-casting-operator', [
          'Cari perhitungan nominal bertipe `int` di proyekmu dan ganti dengan `long`, `BigDecimal`, atau `Math.*Exact`.',
          'Jalankan `TipeDataTest`, lalu ubah satu operand perkalian menjadi `long` dan amati perubahan hasilnya.',
          'Tulis lima ekspresi campuran tipe, tebak tipe hasilnya, lalu periksa dengan `var` dan `((Object) x).getClass()`.',
          'Audit pemakaian `Map<Long, ...>` di proyekmu: pastikan argumen `get` dan `containsKey` selalu `long`/`Long`.',
        ]),
        references(
          ['JLS §5 Conversions and Contexts', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html'],
          ['JLS §15.7 Evaluation Order', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7'],
          ['Oracle Java Tutorial: Primitive Data Types', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html'],
          ['JEP 286: Local-Variable Type Inference', 'https://openjdk.org/jeps/286'],
        ),
      ],
    },
  },
  {
    after: 'jr-tipe-casting-operator',
    module: {
      id: 'jr-kontrol-method-array',
      title: 'Java Dasar: switch, Label, Overloading, Varargs, Pass-by-Value, Array & Format Angka',
      summary: 'Switch statement vs switch expression, do-while dan break/continue berlabel, cara compiler memilih overload, varargs, mengapa Java selalu pass-by-value, utilitas Arrays, serta format angka dan Rupiah yang benar.',
      track: FUND, ...src, duration: '2 jam', level: 'Easy',
      blocks: [
        paragraph('Sintaks dasar `if`, `for`, `while`, dan switch gaya panah sudah ada di [Java Fundamentals](#java.java-fundamentals). Modul ini membahas perilaku yang sering salah dipahami: kapan switch "jatuh" ke case berikutnya, bagaimana compiler memilih satu dari beberapa method bernama sama, apa yang sebenarnya disalin saat argumen dikirim ke method, dan bagaimana memformat angka untuk tampilan perbankan. Kode ada di paket `alur`.'),
        heading('Switch statement vs switch expression'),
        code('labs/java-backend/roadmap/.../alur/BiayaKanal.java', `package id.playbook.roadmap.alur;

/** Biaya transfer per kanal (angka fiktif untuk latihan). */
public final class BiayaKanal {

    public enum Kanal { ATM, MOBILE, TELLER, INTERNET_BANKING }

    private BiayaKanal() {
    }

    /** Switch statement gaya lama: lupa break membuat eksekusi "jatuh" ke case berikutnya. */
    public static int biayaLama(String kanal) {
        int biaya;
        switch (kanal) {
            case "ATM":
                biaya = 6_500;          // BUG: tanpa break, lanjut ke case "MOBILE"
            case "MOBILE":
                biaya = 2_500;
                break;
            case "TELLER":
                biaya = 10_000;
                break;
            default:
                biaya = 0;
        }
        return biaya;
    }

    /** Switch expression: tidak ada fallthrough, nilai dikembalikan langsung, blok memakai yield. */
    public static int biayaBaru(String kanal) {
        return switch (kanal) {
            case "ATM" -> 6_500;
            case "MOBILE", "INTERNET_BANKING" -> 2_500;
            case "TELLER" -> {
                int dasar = 7_500;
                int materai = 2_500;
                yield dasar + materai;
            }
            default -> 0;
        };
    }

    /** Pada enum, switch expression tanpa default wajib menangani semua konstanta. */
    public static int biaya(Kanal kanal) {
        return switch (kanal) {
            case ATM -> 6_500;
            case MOBILE, INTERNET_BANKING -> 2_500;
            case TELLER -> 10_000;
            // konstanta baru di enum -> error kompilasi di sini, bukan bug diam-diam di produksi
        };
    }
}`, 'java'),
        table(['Aspek', 'Switch statement (`case X:`)', 'Switch expression (`case X ->`)'], [
          ['Fallthrough', 'Ya, sampai bertemu `break`', 'Tidak ada'],
          ['Menghasilkan nilai', 'Tidak; nilai diisi ke variabel di tiap case', 'Ya; blok memakai `yield`'],
          ['Wajib lengkap', 'Tidak', 'Ya: semua konstanta enum/sealed harus ditangani atau ada `default`'],
          ['Label ganda', '`case "A": case "B":`', '`case "A", "B" ->`'],
          ['Nilai `null`', '`NullPointerException`', 'NPE, kecuali pattern switch (Java 21) dengan `case null`'],
        ]),
        paragraph('Pada enum, switch expression tanpa `default` justru lebih aman: menambah konstanta baru membuat kompilasi gagal di setiap switch yang belum menanganinya, sehingga lupa menangani kanal baru ketahuan sebelum rilis.'),
        heading('do-while dan label'),
        paragraph('`do { } while (kondisi)` menjalankan isi loop minimal sekali, cocok untuk percobaan ulang yang pasti dicoba sekali. `break` dan `continue` hanya memengaruhi loop terdalam; untuk keluar dari dua loop sekaligus, beri label pada loop luar. Bila logikanya mulai rumit, memindahkan loop ke method sendiri dan memakai `return` biasanya lebih mudah dibaca.'),
        code('labs/java-backend/roadmap/.../alur/AlurTest.java', `package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AlurTest {

    @Test
    void switchLamaJatuhKeCaseBerikutnya() {
        assertThat(BiayaKanal.biayaLama("ATM")).isEqualTo(2_500);   // seharusnya 6.500
        assertThat(BiayaKanal.biayaBaru("ATM")).isEqualTo(6_500);
        assertThat(BiayaKanal.biayaBaru("TELLER")).isEqualTo(10_000);
        assertThat(BiayaKanal.biaya(BiayaKanal.Kanal.INTERNET_BANKING)).isEqualTo(2_500);
    }

    @Test
    void switchPadaStringNullMelemparNpe() {
        assertThatThrownBy(() -> BiayaKanal.biayaBaru(null)).isInstanceOf(NullPointerException.class);
        Object kanal = null;
        String hasil = switch (kanal) {               // pattern switch (Java 21) boleh menangani null
            case null -> "kanal kosong";
            case String s -> "kanal " + s;
            default -> "tipe lain";
        };
        assertThat(hasil).isEqualTo("kanal kosong");
    }

    @Test
    void doWhileSelaluJalanMinimalSekali() {
        List<Integer> percobaan = new ArrayList<>();
        int ke = 0;
        boolean sukses;
        do {
            ke++;
            percobaan.add(ke);
            sukses = ke == 3;                 // anggap gateway baru membalas di percobaan ketiga
        } while (!sukses && ke < 5);
        assertThat(percobaan).containsExactly(1, 2, 3);
    }

    @Test
    void breakBerlabelKeluarDariDuaLoopSekaligus() {
        long[][] mutasiPerNasabah = {
                {50_000, 75_000},
                {120_000, 9_000_000, 30_000},   // nasabah ke-2 punya transaksi mencurigakan
                {15_000_000},
        };
        int[] posisi = null;
        cari:
        for (int i = 0; i < mutasiPerNasabah.length; i++) {
            for (int j = 0; j < mutasiPerNasabah[i].length; j++) {
                if (mutasiPerNasabah[i][j] > 5_000_000) {
                    posisi = new int[]{i, j};
                    break cari;                     // tanpa label, hanya loop dalam yang berhenti
                }
            }
        }
        assertThat(posisi).containsExactly(1, 1);
    }

    @Test
    void continueBerlabelMelewatiSisaBarisLuar() {
        String[][] rekeningPerCabang = {{"A1", "A2"}, {"B1", "X-BLOKIR", "B3"}, {"C1"}};
        List<String> diproses = new ArrayList<>();
        cabang:
        for (String[] daftar : rekeningPerCabang) {
            for (String rekening : daftar) {
                if (rekening.startsWith("X-")) continue cabang;   // lewati sisa cabang ini
                diproses.add(rekening);
            }
        }
        assertThat(diproses).containsExactly("A1", "A2", "B1", "C1");
    }
}`, 'java'),
        heading('Overloading, varargs, dan pass-by-value'),
        paragraph('Saat beberapa method bernama sama, compiler memilih **saat kompilasi** berdasarkan tipe statis argumen, dalam tiga fase (JLS 15.12.2). Fase berikutnya hanya dicoba bila fase sebelumnya tidak menemukan kandidat. Di dalam satu fase, method yang paling spesifik menang.'),
        table(['Fase', 'Konversi yang diizinkan', 'Contoh untuk argumen `int`'], [
          ['1', 'Identitas dan widening, tanpa boxing dan tanpa varargs', '`pilih(long)` dan `nilai(double)` cocok di sini'],
          ['2', 'Ditambah boxing/unboxing', '`pilih(Integer)` baru dipertimbangkan bila fase 1 kosong'],
          ['3', 'Ditambah varargs', '`pilih(int...)` paling terakhir'],
        ]),
        code('labs/java-backend/roadmap/.../alur/MethodTest.java', `package id.playbook.roadmap.alur;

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
}`, 'java'),
        paragraph('Varargs (`long... nominal`) hanya boleh menjadi parameter terakhir dan di dalam method berupa array biasa; memanggil tanpa argumen menghasilkan array kosong. Karena varargs generik `T...` tidak bisa berisi primitif, `Arrays.asList(new int[]{1, 2, 3})` menghasilkan list berisi **satu** array.'),
        table(['Yang dikirim ke method', 'Yang disalin', 'Efek ke pemanggil'], [
          ['Primitif (`long saldo`)', 'Nilainya', 'Tidak ada; perubahan hanya di salinan'],
          ['Referensi (array, objek)', 'Referensinya (alamat), objeknya tidak', 'Mengubah isi objek terlihat oleh pemanggil'],
          ['Referensi yang diganti di dalam method (`sb = new ...`)', 'Referensinya', 'Tidak ada; pemanggil tetap memegang objek lama'],
          ['Objek immutable (`String`, `BigDecimal`)', 'Referensinya', 'Tidak bisa diubah sama sekali, jadi terlihat seperti dikirim nilainya'],
        ]),
        heading('Array dan class Arrays'),
        code('labs/java-backend/roadmap/.../alur/ArrayTest.java', `package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ArrayTest {

    @Test
    void nilaiDefaultDanPanjangTetap() {
        long[] saldo = new long[3];
        String[] nama = new String[2];
        assertThat(saldo).containsExactly(0, 0, 0);
        assertThat(nama).containsExactly(null, null);
        assertThatThrownBy(() -> saldo[3] = 1).isInstanceOf(ArrayIndexOutOfBoundsException.class);
    }

    @Test
    void arrayBergerigiSetiapBarisPanjangnyaBerbeda() {
        long[][] mutasi = new long[3][];          // hanya dimensi pertama yang ditentukan
        mutasi[0] = new long[]{50_000};
        mutasi[1] = new long[]{10_000, 20_000, 30_000};
        mutasi[2] = new long[0];
        assertThat(mutasi[1]).hasSize(3);
        assertThat(mutasi[2]).isEmpty();
        assertThat(Arrays.toString(mutasi)).startsWith("[[J@");     // hanya alamat objek baris
        assertThat(Arrays.deepToString(mutasi)).isEqualTo("[[50000], [10000, 20000, 30000], []]");
    }

    @Test
    void equalsArrayMembandingkanReferensi() {
        int[] a = {1, 2, 3};
        int[] b = {1, 2, 3};
        assertThat(a.equals(b)).isFalse();
        assertThat(Arrays.equals(a, b)).isTrue();
        int[][] x = {{1}, {2}};
        int[][] y = {{1}, {2}};
        assertThat(Arrays.equals(x, y)).isFalse();      // membandingkan referensi baris
        assertThat(Arrays.deepEquals(x, y)).isTrue();
    }

    @Test
    void binarySearchHanyaUntukArrayTerurut() {
        long[] nominal = {75_000, 10_000, 50_000, 25_000};
        Arrays.sort(nominal);
        assertThat(nominal).containsExactly(10_000, 25_000, 50_000, 75_000);
        assertThat(Arrays.binarySearch(nominal, 50_000)).isEqualTo(2);
        assertThat(Arrays.binarySearch(nominal, 30_000)).isEqualTo(-3);   // -(titik sisip) - 1
    }

    @Test
    void copyOfFillDanArraysAsList() {
        long[] asli = {1, 2, 3};
        long[] lebihPanjang = Arrays.copyOf(asli, 5);
        long[] potongan = Arrays.copyOfRange(asli, 1, 3);
        assertThat(lebihPanjang).containsExactly(1, 2, 3, 0, 0);
        assertThat(potongan).containsExactly(2, 3);

        String[] status = new String[3];
        Arrays.fill(status, "PENDING");
        List<String> tampilan = Arrays.asList(status);   // ukuran tetap, menulis tembus ke array
        tampilan.set(0, "SUKSES");
        assertThat(status[0]).isEqualTo("SUKSES");
        assertThatThrownBy(() -> tampilan.add("BARU")).isInstanceOf(UnsupportedOperationException.class);
    }
}`, 'java'),
        table(['Method', 'Kegunaan', 'Jebakan'], [
          ['`toString` / `deepToString`', 'Mencetak isi array', '`toString` pada array 2D hanya mencetak alamat baris (`[J@...`)'],
          ['`equals` / `deepEquals`', 'Membandingkan isi', '`a.equals(b)` dan `Arrays.equals` pada array 2D membandingkan referensi'],
          ['`sort`', 'Mengurutkan', 'Primitif memakai dual-pivot quicksort; objek memakai TimSort yang stabil'],
          ['`binarySearch`', 'Mencari di array terurut', 'Hasil tidak terdefinisi bila belum diurutkan; negatif berarti `-(titik sisip) - 1`'],
          ['`copyOf` / `copyOfRange` / `fill`', 'Menyalin dan mengisi', 'Hanya salinan dangkal untuk array objek dan array 2D'],
          ['`asList`', 'Tampilan `List` di atas array', 'Ukuran tetap (`add` melempar exception) dan menulis tembus ke array asal'],
        ]),
        heading('Format angka dan Rupiah'),
        code('labs/java-backend/roadmap/.../alur/FormatTest.java', `package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.Locale;

import static org.assertj.core.api.Assertions.assertThat;

class FormatTest {

    private static final Locale INDONESIA = Locale.of("id", "ID");   // Java 19+; sebelumnya new Locale("id", "ID")

    @Test
    void pemisahRibuanMengikutiLocale() {
        assertThat(String.format(Locale.US, "%,d", 1_500_000)).isEqualTo("1,500,000");
        assertThat(String.format(INDONESIA, "%,d", 1_500_000)).isEqualTo("1.500.000");
        assertThat(String.format(INDONESIA, "%,.2f", 1_500_000.5)).isEqualTo("1.500.000,50");
        assertThat("%,d".formatted(1_500_000)).isNotBlank();   // tanpa Locale: memakai locale default JVM
    }

    @Test
    void formatMataUangRupiah() {
        NumberFormat rupiah = NumberFormat.getCurrencyInstance(INDONESIA);
        assertThat(rupiah.format(new BigDecimal("1500000.50"))).isEqualTo("Rp1.500.000,50");
        rupiah.setMaximumFractionDigits(0);
        rupiah.setRoundingMode(RoundingMode.HALF_EVEN);
        assertThat(rupiah.format(new BigDecimal("1500000.50"))).isEqualTo("Rp1.500.000");
        assertThat(rupiah.format(new BigDecimal("1500001.50"))).isEqualTo("Rp1.500.002");
    }

    @Test
    void paddingUntukNomorReferensiDanKolomMutasi() {
        assertThat(String.format("%010d", 12_345)).isEqualTo("0000012345");
        assertThat(String.format("|%-12s|%12s|", "TRF-001", "75.000")).isEqualTo("|TRF-001     |      75.000|");
        assertThat(String.format("%x", 255)).isEqualTo("ff");
    }

    @Test
    void persenFMembulatkanDariRepresentasiDouble() {
        assertThat(String.format("%.2f", 0.125)).isEqualTo("0.13");       // HALF_UP pada nilai desimal
        assertThat(String.format("%.2f", 2.675)).isEqualTo("2.68");
        assertThat(new BigDecimal(2.675).toPlainString()).startsWith("2.67499999");  // nilai biner sebenarnya
        BigDecimal tepat = new BigDecimal("2.675");
        assertThat(tepat.setScale(2, RoundingMode.HALF_EVEN)).isEqualByComparingTo("2.68");
        assertThat(new BigDecimal("2.665").setScale(2, RoundingMode.HALF_EVEN)).isEqualByComparingTo("2.66");
    }
}`, 'java'),
        table(['Format', 'Contoh', 'Hasil'], [
          ['`%,d` dengan Locale Indonesia', '`String.format(INDONESIA, "%,d", 1_500_000)`', '`1.500.000`'],
          ['`%010d`', 'Nomor referensi 10 digit', '`0000012345`'],
          ['`%-12s` / `%12s`', 'Kolom rata kiri / kanan', 'Laporan mutasi berbasis teks'],
          ['`%.2f`', 'Dua desimal, pembulatan HALF_UP', 'Hanya untuk tampilan, bukan perhitungan'],
          ['`%n`', 'Baris baru sesuai sistem operasi', '`\\r\\n` di Windows, `\\n` di Linux'],
          ['`NumberFormat.getCurrencyInstance(Locale.of("id", "ID"))`', 'Format mata uang', '`Rp1.500.000,50` (hasil JDK 21)'],
        ]),
        callout('warn', 'Locale default server tidak bisa dipercaya', 'Tanpa argumen `Locale`, `String.format` dan `NumberFormat` memakai locale default JVM, yang di server sering `en_US`. Satu kode yang sama bisa mencetak `1,500,000.50` di server dan `1.500.000,50` di laptop. Untuk tampilan ke nasabah, beri `Locale.of("id", "ID")` secara eksplisit. Untuk format mesin (file ke bank mitra, log terstruktur), pakai `Locale.ROOT` atau format yang ditetapkan spesifikasi file.'),
        callout('info', 'Kenapa `%.2f` dari 2,675 menghasilkan 2,68', 'Nilai biner `2.675` sebenarnya `2.67499999...`, tetapi Formatter Java membulatkan dari representasi desimal terpendek (`"2.675"`) dengan HALF_UP, sehingga hasilnya `2.68`. Fungsi printf di bahasa lain bisa menghasilkan `2.67` untuk input yang sama. Untuk uang, hitung dengan `BigDecimal` dan `setScale` dengan `RoundingMode` yang ditetapkan aturan bisnis, lalu format hasilnya.'),
        ...quiz([
          ['JR-06', '`switch` lama tanpa `break` di `case "ATM"` membuat biaya ATM menjadi 2.500. Bagaimana switch expression mencegah bug seperti ini?', 'Label panah (`case "ATM" ->`) tidak pernah jatuh ke case berikutnya, dan switch expression wajib menghasilkan nilai di setiap jalur. Pada enum, switch expression tanpa `default` juga wajib menangani semua konstanta, sehingga konstanta baru yang lupa ditangani menjadi error kompilasi.'],
          ['JR-07', 'Ada overload `pilih(long)`, `pilih(Integer)`, dan `pilih(int...)`. Mana yang dipanggil oleh `pilih(5)` dan mengapa?', '`pilih(long)`. Compiler mencoba fase 1 dulu, yang hanya mengizinkan identitas dan widening tanpa boxing dan varargs. Widening `int` ke `long` cocok di fase 1, sehingga `pilih(Integer)` (fase 2, boxing) dan `pilih(int...)` (fase 3, varargs) tidak pernah dipertimbangkan.'],
          ['JR-08', 'Method `ganti(StringBuilder sb) { sb = new StringBuilder("BARU"); }` tidak mengubah objek milik pemanggil, sedangkan `sb.append(...)` mengubahnya. Jelaskan dengan pass-by-value.', 'Yang dikirim adalah salinan referensi. Mengganti referensi lokal `sb` dengan objek baru hanya mengubah salinan itu, sehingga pemanggil tetap memegang objek lama. `append` mengubah isi objek yang ditunjuk kedua referensi, jadi perubahannya terlihat oleh pemanggil.'],
          ['JR-09', 'Mengapa `Arrays.asList(new int[]{1, 2, 3}).size()` bernilai 1?', '`asList` menerima varargs generik `T...`, dan `T` tidak bisa berupa primitif. Satu-satunya tipe yang cocok adalah `T = int[]`, sehingga hasilnya list berisi satu elemen, yaitu array itu sendiri. Pakai `Arrays.stream(array).boxed().toList()` atau array `Integer[]`.'],
          ['JR-10', 'Mengapa kode server sebaiknya selalu memberi `Locale` eksplisit pada `String.format` dan `NumberFormat`?', 'Tanpa `Locale`, keduanya memakai locale default JVM yang bergantung pada sistem operasi dan konfigurasi. Server bisa berjalan dengan `en_US` sehingga pemisah ribuan dan desimal tertukar dibanding laptop developer. Hasilnya tampilan tidak konsisten dan parsing gagal. Beri `Locale.of("id", "ID")` untuk tampilan dan `Locale.ROOT` untuk format mesin.'],
        ]),
        ...practice('jr-kontrol-method-array', [
          'Ubah satu switch statement di proyekmu menjadi switch expression dan pastikan semua konstanta enum tertangani tanpa `default`.',
          'Tulis method dengan overload `int`, `long`, `Integer`, dan varargs, tebak pilihan compiler untuk lima pemanggilan, lalu jalankan.',
          'Buat formatter mutasi rekening (tanggal, keterangan, nominal) dengan `%-Ns` dan `NumberFormat` Rupiah.',
          'Ganti `Arrays.toString` pada array dua dimensi di log dengan `Arrays.deepToString`.',
        ]),
        references(
          ['JLS §15.12.2 Compile-Time Step 2: Determine Method Signature', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2'],
          ['JEP 361: Switch Expressions', 'https://openjdk.org/jeps/361'],
          ['Javadoc java.util.Formatter', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html'],
          ['Javadoc java.util.Arrays', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html'],
        ),
      ],
    },
  },
  {
    after: 'jc-oop-mendalam',
    module: {
      id: 'jr-oop-konstruktor-nested',
      title: 'OOP Lanjutan: Konstruktor & Urutan Inisialisasi, static, Access Modifier, Overriding & Nested Class',
      summary: 'Urutan inisialisasi class dan objek, bahaya memanggil method overridable dari konstruktor, constructor chaining, anggota static, tabel access modifier, aturan overriding dan hal yang diputuskan saat kompilasi, serta static nested, inner, local, dan anonymous class.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Med',
      blocks: [
        paragraph('[OOP Mendalam](#java.jc-oop-mendalam) membahas enkapsulasi, polimorfisme lewat interface, abstract class vs interface, komposisi, dan kontrak `equals`/`hashCode`. Modul ini melengkapinya dengan mekanisme yang bekerja di balik layar: kapan field dan blok static dijalankan, apa yang terjadi di dalam `new`, aturan siapa boleh mengakses apa, dan bagian mana dari pemanggilan method yang diputuskan compiler versus JVM. Kode ada di paket `oop`.'),
        heading('Urutan inisialisasi'),
        code('labs/java-backend/roadmap/.../oop/Inisialisasi.java', `package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;

/** Urutan inisialisasi: bagian static sekali per class, lalu per objek: induk dulu, field & blok instance, body konstruktor. */
public final class Inisialisasi {

    public static final List<String> LOG = new ArrayList<>();

    private Inisialisasi() {
    }

    static String catat(String teks) {
        LOG.add(teks);
        return teks;
    }

    public static class Induk {
        static {
            LOG.add("Induk: blok static");
        }

        private final String kodeInduk = catat("Induk: field instance");

        {
            LOG.add("Induk: blok instance");
        }

        public Induk() {
            LOG.add("Induk: konstruktor");
        }
    }

    public static class Anak extends Induk {
        static {
            LOG.add("Anak: blok static");
        }

        private final String kodeAnak = catat("Anak: field instance");

        {
            LOG.add("Anak: blok instance");
        }

        public Anak() {
            super();                               // ditulis atau tidak, konstruktor induk dipanggil lebih dulu
            LOG.add("Anak: konstruktor");
        }
    }
}`, 'java'),
        table(['Tahap', 'Kapan', 'Isi'], [
          ['1. Inisialisasi class', 'Sekali per class, saat pertama dipakai secara aktif (induk lebih dulu)', 'Field static dan blok `static { }` sesuai urutan tulisan'],
          ['2. Alokasi objek', 'Setiap `new`', 'Semua field diisi nilai default (`0`, `false`, `null`)'],
          ['3. Konstruktor dipanggil', 'Setiap `new`', 'Baris pertama: `this(...)` atau `super(...)` (tersirat bila tidak ditulis)'],
          ['4. Inisialisasi instance', 'Setelah `super(...)` kembali', 'Field initializer dan blok `{ }` instance sesuai urutan tulisan'],
          ['5. Sisa body konstruktor', 'Terakhir', 'Kode setelah `super(...)`'],
        ]),
        paragraph('Test di bawah mencatat urutan untuk `new Anak()` yang pertama: `Induk: blok static`, `Anak: blok static`, `Induk: field instance`, `Induk: blok instance`, `Induk: konstruktor`, `Anak: field instance`, `Anak: blok instance`, `Anak: konstruktor`. Pada `new Anak()` kedua, dua baris static tidak muncul lagi.'),
        heading('Jangan memanggil method overridable dari konstruktor'),
        code('labs/java-backend/roadmap/.../oop/Akun.java', `package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;

/** Memanggil method yang bisa di-override dari konstruktor: subclass berjalan sebelum field-nya diisi. */
public final class Akun {

    private Akun() {
    }

    public static class AkunDasar {
        public final List<String> log = new ArrayList<>();

        public AkunDasar() {
            log.add(label());                      // BERBAHAYA: label() milik subclass ikut terpanggil
        }

        public String label() {
            return "dasar";
        }
    }

    public static class AkunPremium extends AkunDasar {
        private final String tier = "GOLD";                                // konstanta waktu kompilasi: di-inline
        private final List<String> manfaat = new ArrayList<>(List.of("lounge"));

        @Override
        public String label() {
            return tier + " manfaat=" + manfaat;   // dipanggil dari konstruktor induk: manfaat masih null
        }
    }
}`, 'java'),
        paragraph('Konstruktor `AkunDasar` memanggil `label()`. Karena method instance di-dispatch saat runtime, yang berjalan adalah `AkunPremium.label()`, padahal tahap 4 milik `AkunPremium` belum terjadi. Hasilnya `"GOLD manfaat=null"`: `manfaat` masih `null`, sedangkan `tier` sudah terisi karena merupakan konstanta waktu kompilasi yang ditempel langsung oleh compiler. Jadikan method yang dipanggil dari konstruktor `private` atau `final`, atau pindahkan logikanya ke factory method.'),
        heading('Constructor chaining dan anggota static'),
        code('labs/java-backend/roadmap/.../oop/Rekening.java', `package id.playbook.roadmap.oop;

import java.math.BigDecimal;
import java.util.concurrent.atomic.AtomicInteger;

/** Constructor chaining: semua jalur bermuara di satu konstruktor yang memvalidasi. */
public class Rekening {

    private static final AtomicInteger JUMLAH_DIBUAT = new AtomicInteger();   // static: satu untuk semua objek

    private final String nomor;
    private final BigDecimal saldo;
    private final String mataUang;

    public Rekening(String nomor) {
        this(nomor, BigDecimal.ZERO);                     // this(...) harus pernyataan pertama
    }

    public Rekening(String nomor, BigDecimal saldoAwal) {
        this(nomor, saldoAwal, "IDR");
    }

    public Rekening(String nomor, BigDecimal saldoAwal, String mataUang) {
        if (nomor == null || !nomor.matches("\\\\d{10}")) {
            throw new IllegalArgumentException("nomor rekening harus 10 digit: " + nomor);
        }
        if (saldoAwal.signum() < 0) {
            throw new IllegalArgumentException("saldo awal tidak boleh negatif");
        }
        this.nomor = nomor;
        this.saldo = saldoAwal;
        this.mataUang = mataUang;
        JUMLAH_DIBUAT.incrementAndGet();
    }

    /** Method static: milik class, tidak punya this, tidak bisa di-override (hanya bisa disembunyikan). */
    public static int jumlahDibuat() {
        return JUMLAH_DIBUAT.get();
    }

    public String nomor() { return nomor; }
    public BigDecimal saldo() { return saldo; }
    public String mataUang() { return mataUang; }
}`, 'java'),
        list([
          'Bila class tidak mendeklarasikan konstruktor, compiler membuat konstruktor tanpa argumen. Begitu ada satu konstruktor, konstruktor default itu tidak dibuat lagi.',
          'Bila induk tidak punya konstruktor tanpa argumen, setiap konstruktor anak wajib memanggil `super(argumen)` secara eksplisit.',
          'Sampai Java 24, `this(...)`/`super(...)` wajib menjadi pernyataan pertama. Java 25 mengizinkan pernyataan sebelumnya selama tidak memakai `this`, misalnya untuk validasi argumen ([JEP 513](https://openjdk.org/jeps/513)).',
          'Anggota `static` milik class, bukan objek: satu salinan untuk semua objek dan semua thread. Counter static yang diubah banyak thread harus atomik (`AtomicInteger`), dan state static menyulitkan test karena bertahan antar test.',
        ]),
        heading('Access modifier'),
        table(['Modifier', 'Class sendiri', 'Paket yang sama', 'Subclass di paket lain', 'Di mana saja'], [
          ['`private`', 'Ya', 'Tidak', 'Tidak', 'Tidak'],
          ['tanpa modifier (package-private)', 'Ya', 'Ya', 'Tidak', 'Tidak'],
          ['`protected`', 'Ya', 'Ya', 'Ya, lewat referensi bertipe subclass itu', 'Tidak'],
          ['`public`', 'Ya', 'Ya', 'Ya', 'Ya, kecuali paketnya tidak di-export oleh modul'],
        ]),
        code('labs/java-backend/roadmap/.../oop/inti/RekeningInti.java', `package id.playbook.roadmap.oop.inti;

import java.util.ArrayList;
import java.util.List;

public class RekeningInti {

    private final List<String> mutasi = new ArrayList<>();   // private: hanya class ini
    protected long saldo;                                       // protected: paket ini + subclass di paket mana pun
    String kodeCabang = "001";                                  // package-private (tanpa modifier): hanya paket ini

    protected void catatMutasi(String keterangan) {
        mutasi.add(keterangan + " -> saldo " + saldo);
    }

    public List<String> mutasi() {
        return List.copyOf(mutasi);
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../oop/syariah/RekeningSyariah.java', `package id.playbook.roadmap.oop.syariah;

import id.playbook.roadmap.oop.inti.RekeningInti;

public class RekeningSyariah extends RekeningInti {

    public void bagiHasil(long nisbah) {
        saldo += nisbah;                       // boleh: member protected milik objek ini sendiri
        catatMutasi("bagi hasil " + nisbah);
        // kodeCabang = "002";                 // error: package-private tidak terlihat dari paket lain
    }

    public void samakanSaldo(RekeningSyariah lain) {
        saldo = lain.saldo;                    // boleh: referensinya bertipe subclass ini
    }

    // public void samakanSaldo(RekeningInti lain) {
    //     saldo = lain.saldo;                 // error: dari paket lain, protected tidak bisa diakses
    // }                                       //        lewat referensi bertipe class induk
}`, 'java'),
        callout('tip', 'Mulai dari yang paling sempit', 'Jadikan semua member `private`, naikkan ke package-private bila dibutuhkan class lain di paket yang sama, dan pakai `protected`/`public` hanya untuk kontrak yang memang disengaja. Setiap member `public` adalah janji yang sulit ditarik kembali. Di aplikasi bermodul, `public` pun tidak terlihat dari luar bila paketnya tidak di-export (lihat [Java Module System](#java.jr-jpms-serviceloader-jlink)).'),
        heading('Apa yang diputuskan saat kompilasi dan saat runtime'),
        code('labs/java-backend/roadmap/.../oop/Dispatch.java', `package id.playbook.roadmap.oop;

import java.io.FileNotFoundException;
import java.io.IOException;

/** Mana yang diputuskan saat kompilasi (overload, field, static) dan mana saat runtime (override). */
public final class Dispatch {

    private Dispatch() {
    }

    public static class Notifikasi {
        public String kode = "UMUM";

        public static String jenis() { return "notifikasi"; }

        public String kanal() { return "email"; }

        public String kirim(Object isi) { return "objek lewat " + kanal(); }

        public String kirim(String isi) { return "teks lewat " + kanal(); }
    }

    public static class NotifikasiSms extends Notifikasi {
        public String kode = "SMS";                          // field: menyembunyikan, bukan override

        public static String jenis() { return "sms"; }       // static: menyembunyikan, bukan override

        @Override
        public String kanal() { return "sms"; }

        @Override
        public String kirim(Object isi) { return "SMS objek"; }
    }

    public static class Laporan {
        protected Object buat() throws IOException {
            return "laporan";
        }
    }

    public static class LaporanHarian extends Laporan {
        @Override
        public String buat() throws FileNotFoundException {  // return kovarian, akses diperluas, exception lebih sempit
            return "laporan harian";
        }
        // @Override protected Object buat() throws Exception     -> error: checked exception lebih luas
        // @Override Object buat()                                -> error: akses dipersempit
    }
}`, 'java'),
        table(['Elemen', 'Diputuskan', 'Berdasarkan'], [
          ['Pemilihan overload', 'Saat kompilasi', 'Tipe statis argumen'],
          ['Method instance yang di-override', 'Saat runtime (dynamic dispatch)', 'Tipe objek sebenarnya'],
          ['Method static', 'Saat kompilasi (hiding, bukan override)', 'Tipe referensi'],
          ['Field', 'Saat kompilasi (field tidak polimorfik)', 'Tipe referensi'],
          ['Method `private`', 'Saat kompilasi (tidak bisa di-override)', 'Class tempat ia dideklarasikan'],
        ]),
        list([
          'Signature (nama dan tipe parameter) harus sama; tipe return boleh sama atau subtype (**kovarian**).',
          'Akses tidak boleh dipersempit: `protected` boleh menjadi `public`, tidak boleh menjadi package-private.',
          'Checked exception tidak boleh lebih luas atau baru; unchecked bebas. Pemanggil yang memegang tipe induk hanya bersiap untuk exception yang dideklarasikan induk.',
          'Method `final` tidak bisa di-override, method `static` tidak bisa meng-override method instance, dan selalu tulis `@Override` agar salah ketik signature menjadi error kompilasi.',
        ]),
        heading('Nested class'),
        code('labs/java-backend/roadmap/.../oop/Transfer.java', `package id.playbook.roadmap.oop;

/** Static nested class sebagai Builder: tidak membawa referensi ke objek luar. */
public final class Transfer {

    private final String dari;
    private final String ke;
    private final long nominal;
    private final String berita;

    private Transfer(Builder b) {
        this.dari = b.dari;
        this.ke = b.ke;
        this.nominal = b.nominal;
        this.berita = b.berita;
    }

    public static Builder dari(String rekening) {
        return new Builder(rekening);
    }

    public String ringkasan() {
        return dari + " -> " + ke + " : " + nominal + (berita.isEmpty() ? "" : " (" + berita + ")");
    }

    public static final class Builder {
        private final String dari;
        private String ke;
        private long nominal;
        private String berita = "";

        private Builder(String dari) {
            this.dari = dari;
        }

        public Builder ke(String rekening) {
            this.ke = rekening;
            return this;
        }

        public Builder nominal(long nominal) {
            this.nominal = nominal;
            return this;
        }

        public Builder berita(String berita) {
            this.berita = berita;
            return this;
        }

        public Transfer bangun() {
            if (ke == null || ke.equals(dari)) throw new IllegalStateException("rekening tujuan tidak valid");
            if (nominal <= 0) throw new IllegalStateException("nominal harus positif");
            return new Transfer(this);              // akses konstruktor private class luar: boleh
        }
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../oop/RekeningGiro.java', `package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

/** Inner class, local class, dan anonymous class dibandingkan dengan lambda. */
public class RekeningGiro {

    private final String nomor;
    private long saldo;
    private final List<Mutasi> mutasi = new ArrayList<>();

    public RekeningGiro(String nomor) {
        this.nomor = nomor;
    }

    /** Inner class (non-static): setiap Mutasi menyimpan referensi tersembunyi ke RekeningGiro pemiliknya. */
    public class Mutasi {
        private final long nominal;

        Mutasi(long nominal) {
            this.nominal = nominal;
        }

        public String keterangan() {
            return nomor + " +" + nominal + " saldo=" + saldo;   // membaca field objek luar
        }
    }

    public Mutasi setor(long nominal) {
        saldo += nominal;
        Mutasi m = new Mutasi(nominal);       // dari luar class: giro.new Mutasi(nominal)
        mutasi.add(m);
        return m;
    }

    public List<String> tandai(long batasBesar) {
        class Penanda {                        // local class: hanya ada di dalam method ini
            String tandai(Mutasi m) {
                return (m.nominal > batasBesar ? "BESAR " : "BIASA ") + m.nominal;   // batasBesar effectively final
            }
        }
        Penanda penanda = new Penanda();
        List<String> hasil = new ArrayList<>();
        for (Mutasi m : mutasi) hasil.add(penanda.tandai(m));
        return hasil;
    }

    public Supplier<String> lewatAnonim() {
        return new Supplier<>() {
            private int dipanggil;             // anonymous class boleh punya state sendiri

            @Override
            public String get() {
                dipanggil++;
                // this = objek anonim itu sendiri; objek luar harus ditulis RekeningGiro.this
                return "ke-" + dipanggil + " this anonim? " + getClass().isAnonymousClass() + " luar=" + RekeningGiro.this.nomor;
            }
        };
    }

    public Supplier<String> lewatLambda() {
        // lambda tidak membuat scope this baru: this = objek RekeningGiro
        return () -> "this anonim? " + getClass().isAnonymousClass() + " nomor=" + this.nomor;
    }
}`, 'java'),
        table(['Jenis', 'Akses ke objek luar', 'Cocok untuk', 'Catatan'], [
          ['Static nested', 'Tidak (hanya anggota static luar)', 'Builder, tipe bantu yang berkaitan erat', 'Pilihan default'],
          ['Inner (non-static)', 'Ya, lewat referensi tersembunyi `Luar.this`', 'Iterator milik sebuah koleksi', 'Menahan objek luar dari GC; butuh objek luar untuk dibuat'],
          ['Local', 'Ya, ditambah variabel lokal effectively final', 'Logika bantu sekali pakai di satu method', 'Jarang dibutuhkan'],
          ['Anonymous', 'Ya, ditambah variabel lokal effectively final', 'Implementasi sekali pakai yang butuh state sendiri', 'Untuk interface fungsional, lambda lebih ringkas'],
        ]),
        paragraph('Test berikut membuktikan semua klaim di atas, termasuk field sintetis `this$0` yang dimiliki inner class tetapi tidak dimiliki Builder, dan perbedaan arti `this` di anonymous class dan lambda.'),
        code('labs/java-backend/roadmap/.../oop/OopTest.java', `package id.playbook.roadmap.oop;

import id.playbook.roadmap.oop.syariah.RekeningSyariah;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.function.Supplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OopTest {

    @Test
    void urutanInisialisasiIndukDanAnak() {
        Inisialisasi.LOG.clear();
        new Inisialisasi.Anak();
        assertThat(Inisialisasi.LOG).containsExactly(
                "Induk: blok static", "Anak: blok static",
                "Induk: field instance", "Induk: blok instance", "Induk: konstruktor",
                "Anak: field instance", "Anak: blok instance", "Anak: konstruktor");
        Inisialisasi.LOG.clear();
        new Inisialisasi.Anak();                       // bagian static tidak diulang
        assertThat(Inisialisasi.LOG).hasSize(6).doesNotContain("Induk: blok static", "Anak: blok static");
    }

    @Test
    void methodOverrideDariKonstruktorMelihatFieldBelumTerisi() {
        Akun.AkunPremium akun = new Akun.AkunPremium();
        assertThat(akun.log).containsExactly("GOLD manfaat=null");    // tier di-inline, manfaat belum diisi
        assertThat(akun.label()).isEqualTo("GOLD manfaat=[lounge]");
    }

    @Test
    void constructorChainingBermuaraDiSatuValidasi() {
        int sebelum = Rekening.jumlahDibuat();
        Rekening r = new Rekening("1234567890");
        assertThat(r.saldo()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(r.mataUang()).isEqualTo("IDR");
        assertThatThrownBy(() -> new Rekening("12-34")).isInstanceOf(IllegalArgumentException.class);
        assertThat(Rekening.jumlahDibuat()).isEqualTo(sebelum + 1);   // objek gagal tidak terhitung
    }

    @Test
    void overrideDiputuskanSaatRuntimeSisanyaSaatKompilasi() {
        Dispatch.Notifikasi n = new Dispatch.NotifikasiSms();
        Object isi = "halo";
        assertThat(n.kanal()).isEqualTo("sms");                // override: tipe objek sebenarnya
        assertThat(n.kirim(isi)).isEqualTo("SMS objek");       // overload dipilih dari tipe statis (Object), lalu override
        assertThat(n.kirim("halo")).isEqualTo("teks lewat sms");
        assertThat(n.kode).isEqualTo("UMUM");                  // field mengikuti tipe referensi
        assertThat(((Dispatch.NotifikasiSms) n).kode).isEqualTo("SMS");
        assertThat(Dispatch.Notifikasi.jenis()).isEqualTo("notifikasi");
        assertThat(Dispatch.NotifikasiSms.jenis()).isEqualTo("sms");
    }

    @Test
    void returnKovarianDanExceptionLebihSempit() throws Exception {
        Dispatch.Laporan laporan = new Dispatch.LaporanHarian();
        assertThat(laporan.buat()).isEqualTo("laporan harian");
        String teks = new Dispatch.LaporanHarian().buat();         // tanpa cast berkat return kovarian
        assertThat(teks).isEqualTo("laporan harian");
    }

    @Test
    void protectedDariSubclassDiPaketLain() {
        RekeningSyariah r = new RekeningSyariah();
        r.bagiHasil(12_500);
        assertThat(r.mutasi()).containsExactly("bagi hasil 12500 -> saldo 12500");
    }

    @Test
    void builderSebagaiStaticNestedClass() {
        Transfer t = Transfer.dari("1111111111").ke("2222222222").nominal(250_000).berita("SPP").bangun();
        assertThat(t.ringkasan()).isEqualTo("1111111111 -> 2222222222 : 250000 (SPP)");
        assertThatThrownBy(() -> Transfer.dari("1111111111").ke("1111111111").nominal(1).bangun())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void innerClassMenyimpanReferensiKeObjekLuar() {
        RekeningGiro giro = new RekeningGiro("9876543210");
        RekeningGiro.Mutasi m = giro.setor(100_000);
        giro.setor(5_000_000);
        assertThat(m.keterangan()).isEqualTo("9876543210 +100000 saldo=5100000");   // membaca saldo terbaru
        assertThat(giro.tandai(1_000_000)).containsExactly("BIASA 100000", "BESAR 5000000");
        boolean innerPunyaFieldLuar = Arrays.stream(RekeningGiro.Mutasi.class.getDeclaredFields()).anyMatch(Field::isSynthetic);
        boolean builderPunyaFieldLuar = Arrays.stream(Transfer.Builder.class.getDeclaredFields()).anyMatch(Field::isSynthetic);
        assertThat(innerPunyaFieldLuar).isTrue();       // this$0: sebabnya inner class bisa menahan objek luar dari GC
        assertThat(builderPunyaFieldLuar).isFalse();
    }

    @Test
    void thisDiAnonymousClassBerbedaDenganDiLambda() {
        RekeningGiro giro = new RekeningGiro("9876543210");
        Supplier<String> anonim = giro.lewatAnonim();
        Supplier<String> lambda = giro.lewatLambda();
        anonim.get();
        assertThat(anonim.get()).isEqualTo("ke-2 this anonim? true luar=9876543210");   // state tersimpan
        assertThat(lambda.get()).isEqualTo("this anonim? false nomor=9876543210");
    }
}`, 'java'),
        ...quiz([
          ['JR-11', 'Konstruktor `AkunDasar` memanggil `label()` yang di-override `AkunPremium`. Mengapa `manfaat` terbaca null, padahal `tier` sudah "GOLD"?', 'Method instance di-dispatch ke `AkunPremium.label()` saat konstruktor induk masih berjalan, sebelum field initializer `AkunPremium` dijalankan, sehingga `manfaat` masih `null`. `tier` adalah konstanta waktu kompilasi (`final String` berisi literal), jadi compiler menempelkan nilainya langsung dan tidak menunggu inisialisasi field.'],
          ['JR-12', '`Notifikasi n = new NotifikasiSms();` lalu `n.kode` menghasilkan "UMUM", padahal `n.kanal()` menghasilkan "sms". Mengapa berbeda?', 'Field tidak polimorfik: akses field diputuskan saat kompilasi dari tipe referensi (`Notifikasi`), sehingga yang terbaca field milik induk. Method instance yang di-override diputuskan saat runtime dari tipe objek sebenarnya (`NotifikasiSms`).'],
          ['JR-13', 'Subclass di paket lain boleh memakai `saldo` (protected) milik objeknya sendiri, tetapi tidak boleh membaca `lain.saldo` bila `lain` bertipe `RekeningInti`. Mengapa aturannya begitu?', 'Dari paket lain, akses protected hanya diizinkan lewat referensi bertipe subclass itu sendiri (JLS 6.6.2). Aturan ini mencegah sebuah subclass membaca atau mengubah state protected milik objek lain yang kebetulan bertipe induk, misalnya milik subclass lain yang tidak berhubungan.'],
          ['JR-14', 'Kapan memilih static nested class dibanding inner class?', 'Static nested adalah pilihan default karena tidak membawa referensi ke objek luar. Pakai inner class hanya bila ia memang perlu mengakses objek luar tertentu. Inner class menyimpan referensi tersembunyi ke objek luar sehingga bisa menahannya dari garbage collection dan selalu butuh objek luar untuk dibuat.'],
          ['JR-15', 'Method induk dideklarasikan `protected Object buat() throws IOException`. Apakah override `public String buat() throws FileNotFoundException` sah, dan apakah `Object buat() throws Exception` sah?', 'Yang pertama sah: tipe return kovarian (`String` subtype `Object`), akses diperluas dari protected ke public, dan `FileNotFoundException` lebih sempit dari `IOException`. Yang kedua tidak sah karena akses dipersempit menjadi package-private dan checked exception `Exception` lebih luas dari `IOException`.'],
        ]),
        ...practice('jr-oop-konstruktor-nested', [
          'Tambahkan log di blok static, blok instance, dan konstruktor hierarki tiga tingkat; tebak urutannya sebelum menjalankan.',
          'Cari method yang dipanggil dari konstruktor di proyekmu dan jadikan `private`/`final` bila masih bisa di-override.',
          'Ubah satu inner class yang tidak membutuhkan objek luar menjadi static nested class.',
          'Tinjau satu paket di proyekmu: apakah setiap member memakai modifier tersempit yang masih mencukupi?',
        ]),
        references(
          ['JLS §12.5 Creation of New Class Instances', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5'],
          ['JLS §8.4.8 Inheritance, Overriding, and Hiding', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8'],
          ['Oracle Java Tutorial: Nested Classes', 'https://docs.oracle.com/javase/tutorial/java/javaOO/nested.html'],
          ['JEP 513: Flexible Constructor Bodies', 'https://openjdk.org/jeps/513'],
        ),
      ],
    },
  },
  {
    after: 'jr-oop-konstruktor-nested',
    module: {
      id: 'jr-copy-immutable-enum',
      title: 'Desain Objek: Shallow vs Deep Copy, Class Immutable & Enum yang Kaya',
      summary: 'Mengapa clone() hanya menyalin dangkal, cara membuat salinan dalam, aturan class immutable dengan contoh value object Uang, record yang hanya immutable dangkal, serta enum dengan field, method, body per konstanta, EnumMap, EnumSet, dan cara menyimpannya.',
      track: CORE, ...src, duration: '2 jam', level: 'Med',
      blocks: [
        paragraph('Tiga topik ini menentukan apakah objek di sistem keuangan bisa dipercaya: salinan yang ternyata berbagi isi, nilai uang yang berubah di tengah jalan, dan status atau kanal yang disimpan dengan cara rapuh. Record dasar ada di [Records, Sealed Class & Pattern Matching](#java.java-records-sealed-pattern); modul ini fokus pada desainnya. Kode ada di paket `objek`.'),
        heading('Shallow copy vs deep copy'),
        code('labs/java-backend/roadmap/.../objek/Nasabah.java', `package id.playbook.roadmap.objek;

import java.util.ArrayList;
import java.util.List;

/** clone() bawaan menyalin field apa adanya (dangkal); copy constructor bisa menyalin dalam. */
public class Nasabah implements Cloneable {

    public static class Alamat {
        private String kota;

        public Alamat(String kota) { this.kota = kota; }
        public String kota() { return kota; }
        public void pindah(String kotaBaru) { this.kota = kotaBaru; }
    }

    private final String nama;
    private final List<String> rekening;
    private final Alamat alamat;

    public Nasabah(String nama, List<String> rekening, Alamat alamat) {
        this.nama = nama;
        this.rekening = new ArrayList<>(rekening);
        this.alamat = alamat;
    }

    /** Copy constructor: salinan dalam untuk setiap field yang mutable. */
    public Nasabah(Nasabah asal) {
        this.nama = asal.nama;                              // String immutable: aman dibagi
        this.rekening = new ArrayList<>(asal.rekening);    // list baru
        this.alamat = new Alamat(asal.alamat.kota());      // objek alamat baru
    }

    /** Object.clone(): salinan dangkal; list dan alamat dipakai bersama oleh asal dan salinan. */
    @Override
    public Nasabah clone() {
        try {
            return (Nasabah) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("tidak mungkin: class ini Cloneable", e);
        }
    }

    public List<String> rekening() { return rekening; }
    public Alamat alamat() { return alamat; }
    public String nama() { return nama; }
}`, 'java'),
        paragraph('`Object.clone()` membuat objek baru lalu menyalin **nilai setiap field**. Untuk field referensi, yang tersalin adalah referensinya, sehingga asal dan salinan memakai list dan objek alamat yang sama. Itulah salinan dangkal. Salinan dalam harus membuat objek baru untuk setiap bagian yang mutable.'),
        table(['Cara menyalin', 'Dangkal/dalam', 'Catatan'], [
          ['`clone()` + `Cloneable`', 'Dangkal', 'Kontrak janggal: tanpa `Cloneable` melempar exception, field `final` tidak bisa diganti di salinan'],
          ['Copy constructor / static factory `salinDari(x)`', 'Sesuai yang ditulis', 'Paling jelas dan direkomendasikan'],
          ['Serialisasi atau JSON bolak-balik', 'Dalam', 'Lambat; hanya untuk graf objek rumit'],
          ['Objek immutable', 'Tidak perlu disalin', 'Bagian yang tidak bisa berubah aman dipakai bersama'],
          ['`array.clone()`', 'Dangkal', 'Array 2D: baris-barisnya tetap dipakai bersama'],
        ]),
        heading('Class immutable'),
        code('labs/java-backend/roadmap/.../objek/Uang.java', `package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Currency;
import java.util.Objects;

/**
 * Value object immutable: class final, semua field private final, tanpa setter,
 * validasi di konstruktor, operasi mengembalikan objek baru.
 */
public final class Uang implements Comparable<Uang> {

    private final BigDecimal jumlah;
    private final Currency mataUang;

    private Uang(BigDecimal jumlah, Currency mataUang) {
        this.mataUang = Objects.requireNonNull(mataUang, "mataUang");
        // skala dinormalkan ke digit minor mata uang; lebih dari itu ditolak, tidak dibulatkan diam-diam
        this.jumlah = Objects.requireNonNull(jumlah, "jumlah")
                .setScale(mataUang.getDefaultFractionDigits(), RoundingMode.UNNECESSARY);
    }

    public static Uang of(String jumlah, String kodeMataUang) {
        return new Uang(new BigDecimal(jumlah), Currency.getInstance(kodeMataUang));
    }

    public static Uang rupiah(String jumlah) {
        return of(jumlah, "IDR");
    }

    public Uang tambah(Uang lain) {
        samaMataUang(lain);
        return new Uang(jumlah.add(lain.jumlah), mataUang);
    }

    public Uang kurang(Uang lain) {
        samaMataUang(lain);
        return new Uang(jumlah.subtract(lain.jumlah), mataUang);
    }

    public Uang kali(BigDecimal faktor, RoundingMode pembulatan) {
        BigDecimal hasil = jumlah.multiply(faktor).setScale(mataUang.getDefaultFractionDigits(), pembulatan);
        return new Uang(hasil, mataUang);
    }

    public boolean negatif() {
        return jumlah.signum() < 0;
    }

    private void samaMataUang(Uang lain) {
        if (!mataUang.equals(lain.mataUang)) {
            throw new IllegalArgumentException("mata uang berbeda: " + mataUang + " vs " + lain.mataUang);
        }
    }

    @Override
    public int compareTo(Uang lain) {
        samaMataUang(lain);
        return jumlah.compareTo(lain.jumlah);
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Uang u && jumlah.equals(u.jumlah) && mataUang.equals(u.mataUang);  // aman: skala sudah seragam
    }

    @Override
    public int hashCode() {
        return Objects.hash(jumlah, mataUang);
    }

    @Override
    public String toString() {
        return mataUang.getCurrencyCode() + " " + jumlah.toPlainString();
    }
}`, 'java'),
        list([
          'Class `final` (atau konstruktor private + factory), agar subclass tidak bisa menambah state yang berubah.',
          'Semua field `private final`, tanpa setter; operasi mengembalikan objek baru.',
          'Validasi di konstruktor, sehingga objek yang tidak valid tidak pernah ada.',
          'Salinan defensif untuk input mutable (`List.copyOf`, `new Date(d.getTime())`), dan jangan pernah mengembalikan objek internal yang mutable.',
          '`equals`/`hashCode` konsisten. Di `Uang`, skala `BigDecimal` dinormalkan ke digit minor mata uang sehingga `1500000` dan `1500000.00` sama, sedangkan `new BigDecimal("1500000").equals(new BigDecimal("1500000.00"))` bernilai false.',
        ]),
        paragraph('Keuntungannya: aman dibagi antar thread tanpa lock, aman menjadi key `HashMap`, bisa di-cache, dan mudah dipahami karena nilainya tidak berubah setelah dibuat. Biayanya objek baru per operasi, yang biasanya murah karena objek berumur pendek dibersihkan di young generation.'),
        code('labs/java-backend/roadmap/.../objek/Profil.java', `package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

/** final pada field belum cukup: koleksi mutable harus disalin saat masuk dan tidak dibocorkan saat keluar. */
public final class Profil {

    private Profil() {
    }

    public static final class ProfilBocor {
        private final List<String> rekening;

        public ProfilBocor(List<String> rekening) {
            this.rekening = rekening;              // menyimpan list milik pemanggil
        }

        public List<String> rekening() {
            return rekening;                       // mengembalikan objek internal
        }
    }

    public static final class ProfilAman {
        private final List<String> rekening;

        public ProfilAman(List<String> rekening) {
            this.rekening = List.copyOf(rekening); // salinan defensif sekaligus immutable (menolak null)
        }

        public List<String> rekening() {
            return rekening;                       // aman dibagikan: tidak bisa diubah
        }
    }

    /** Record: field final otomatis, tetapi isi List tetap bisa berubah bila tidak disalin. */
    public record MutasiDangkal(String id, List<String> tag) {
    }

    public record Mutasi(String id, BigDecimal nominal, List<String> tag) {
        public Mutasi {                            // compact constructor: validasi + salinan defensif
            Objects.requireNonNull(id, "id");
            if (nominal.signum() <= 0) throw new IllegalArgumentException("nominal harus positif");
            tag = List.copyOf(tag);
        }
    }
}`, 'java'),
        callout('warn', 'final pada field belum berarti immutable', '`ProfilBocor` punya field `private final List<String>`, tetapi pemanggil tetap bisa mengubah isinya lewat list yang ia kirim atau lewat getter. Record juga hanya immutable dangkal: komponen bertipe `List` tetap bisa berubah kecuali disalin di compact constructor.'),
        heading('Enum yang kaya'),
        code('labs/java-backend/roadmap/.../objek/KanalTransfer.java', `package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Enum dengan field, konstruktor, method, dan body per konstanta. Angka biaya, batas, dan jam operasional hanya contoh. */
public enum KanalTransfer {

    BI_FAST("BIFAST", "2500", "250000000") {
        @Override
        public boolean buka(LocalTime jam) {
            return true;                                    // contoh: 24 jam
        }
    },
    SKN("SKN", "2900", "1000000000") {
        @Override
        public boolean buka(LocalTime jam) {
            return jam.isBefore(LocalTime.of(15, 0));      // contoh: cut-off 15.00
        }
    },
    RTGS("RTGS", "25000", null) {
        @Override
        public boolean buka(LocalTime jam) {
            return !jam.isBefore(LocalTime.of(8, 0)) && jam.isBefore(LocalTime.of(16, 30));
        }
    };

    private static final Map<String, KanalTransfer> PER_KODE =
            Arrays.stream(values()).collect(Collectors.toUnmodifiableMap(k -> k.kode, Function.identity()));

    private final String kode;
    private final BigDecimal biaya;
    private final BigDecimal batasMaks;      // null = tanpa batas atas

    KanalTransfer(String kode, String biaya, String batasMaks) {   // konstruktor enum selalu private
        this.kode = kode;
        this.biaya = new BigDecimal(biaya);
        this.batasMaks = batasMaks == null ? null : new BigDecimal(batasMaks);
    }

    public abstract boolean buka(LocalTime jam);

    public boolean bisaKirim(BigDecimal nominal) {
        return batasMaks == null || nominal.compareTo(batasMaks) <= 0;
    }

    public BigDecimal biaya() {
        return biaya;
    }

    /** Kode dari sistem luar: jangan andalkan valueOf (peka huruf besar dan nama konstanta Java). */
    public static KanalTransfer dariKode(String kode) {
        KanalTransfer k = PER_KODE.get(kode);
        if (k == null) throw new IllegalArgumentException("kanal tidak dikenal: " + kode);
        return k;
    }
}`, 'java'),
        list([
          'Enum boleh punya field, konstruktor (selalu private), method, dan implementasi interface, sehingga aturan per kanal tinggal di satu tempat.',
          'Konstanta dengan body sendiri (`SKN { ... }`) sebenarnya subclass anonim. `SKN.getClass()` berbeda dari `KanalTransfer.class`; pakai `getDeclaringClass()` bila butuh class enum-nya.',
          '`valueOf` peka huruf besar dan memakai nama konstanta Java. Untuk kode dari sistem luar, pakai map lookup dengan pesan error yang jelas.',
          '`EnumMap` dan `EnumSet` berbasis array dan bit, sangat cepat, dan iterasinya mengikuti urutan deklarasi.',
          'Enum dengan satu konstanta (`INSTANCE`) adalah cara paling aman membuat singleton: aman terhadap refleksi dan serialisasi.',
        ]),
        table(['Cara menyimpan enum ke database atau pesan', 'Risiko'], [
          ['`ordinal()` (JPA `EnumType.ORDINAL`)', 'Menyisipkan atau menukar urutan konstanta diam-diam mengubah arti data lama'],
          ['`name()` (JPA `EnumType.STRING`)', 'Mengganti nama konstanta merusak data lama'],
          ['Kode eksplisit sebagai field (`"BIFAST"`) + converter', 'Stabil; nama dan urutan konstanta bebas diubah. Rekomendasi untuk data yang keluar dari aplikasi'],
        ]),
        code('labs/java-backend/roadmap/.../objek/ObjekTest.java', `package id.playbook.roadmap.objek;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Currency;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ObjekTest {

    @Test
    void cloneBawaanMembagiObjekDiDalamnya() {
        Nasabah asal = new Nasabah("Siti", List.of("1111111111"), new Nasabah.Alamat("Bandung"));
        Nasabah dangkal = asal.clone();
        Nasabah dalam = new Nasabah(asal);

        dangkal.rekening().add("2222222222");
        dangkal.alamat().pindah("Medan");

        assertThat(asal.rekening()).containsExactly("1111111111", "2222222222");   // ikut berubah
        assertThat(asal.alamat().kota()).isEqualTo("Medan");                       // ikut berubah
        assertThat(dalam.rekening()).containsExactly("1111111111");                // tidak terpengaruh
        assertThat(dalam.alamat().kota()).isEqualTo("Bandung");
    }

    @Test
    void cloneArrayDuaDimensiJugaDangkal() {
        long[][] saldo = {{100, 200}, {300}};
        long[][] salinan = saldo.clone();
        salinan[0][0] = 999;                     // baris dipakai bersama
        salinan[1] = new long[]{0};              // mengganti baris hanya di salinan
        assertThat(saldo[0][0]).isEqualTo(999);
        assertThat(saldo[1]).containsExactly(300);
    }

    @Test
    void uangImmutableDanSkalanyaSeragam() {
        Uang a = Uang.rupiah("1500000");
        Uang b = Uang.rupiah("1500000.00");
        Uang total = a.tambah(Uang.rupiah("2500"));
        assertThat(a).isEqualTo(b).hasSameHashCodeAs(b);       // 1500000 vs 1500000.00 tetap sama
        assertThat(total.toString()).isEqualTo("IDR 1502500.00");
        assertThat(a.toString()).isEqualTo("IDR 1500000.00");  // objek lama tidak berubah
        assertThat(Currency.getInstance("IDR").getDefaultFractionDigits()).isEqualTo(2);   // ISO 4217
        assertThat(Uang.of("1500", "JPY").toString()).isEqualTo("JPY 1500");
    }

    @Test
    void uangMenolakDesimalBerlebihDanCampuranMataUang() {
        assertThatThrownBy(() -> Uang.rupiah("10.005")).isInstanceOf(ArithmeticException.class);
        assertThatThrownBy(() -> Uang.rupiah("1").tambah(Uang.of("1", "USD")))
                .isInstanceOf(IllegalArgumentException.class);
        Uang bunga = Uang.rupiah("1000000").kali(new BigDecimal("0.0375"), RoundingMode.HALF_EVEN);
        assertThat(bunga).isEqualTo(Uang.rupiah("37500"));
        Set<Uang> unik = new HashSet<>(List.of(Uang.rupiah("5"), Uang.rupiah("5.00")));
        assertThat(unik).hasSize(1);             // aman jadi key HashMap/HashSet
    }

    @Test
    void finalSajaTidakMembuatKoleksiImmutable() {
        List<String> milikPemanggil = new ArrayList<>(List.of("1111111111"));
        Profil.ProfilBocor bocor = new Profil.ProfilBocor(milikPemanggil);
        Profil.ProfilAman aman = new Profil.ProfilAman(milikPemanggil);

        milikPemanggil.add("9999999999");                         // pemanggil mengubah list aslinya
        bocor.rekening().clear();                                 // atau mengubah lewat getter

        assertThat(bocor.rekening()).isEmpty();
        assertThat(aman.rekening()).containsExactly("1111111111");
        assertThatThrownBy(() -> aman.rekening().add("x")).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void recordHanyaImmutableDangkal() {
        List<String> tag = new ArrayList<>(List.of("gaji"));
        Profil.MutasiDangkal dangkal = new Profil.MutasiDangkal("TRX-1", tag);
        Profil.Mutasi aman = new Profil.Mutasi("TRX-2", new BigDecimal("50000"), tag);
        tag.add("bonus");
        assertThat(dangkal.tag()).containsExactly("gaji", "bonus");   // ikut berubah
        assertThat(aman.tag()).containsExactly("gaji");
        assertThatThrownBy(() -> new Profil.Mutasi("TRX-3", BigDecimal.ZERO, List.of()))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void enumDenganFieldMethodDanBodyPerKonstanta() {
        assertThat(KanalTransfer.SKN.buka(LocalTime.of(14, 59))).isTrue();
        assertThat(KanalTransfer.SKN.buka(LocalTime.of(15, 0))).isFalse();
        assertThat(KanalTransfer.BI_FAST.bisaKirim(new BigDecimal("250000001"))).isFalse();
        assertThat(KanalTransfer.RTGS.bisaKirim(new BigDecimal("5000000000"))).isTrue();
        assertThat(KanalTransfer.dariKode("BIFAST")).isSameAs(KanalTransfer.BI_FAST);
        assertThatThrownBy(() -> KanalTransfer.valueOf("bi_fast")).isInstanceOf(IllegalArgumentException.class);
        // konstanta dengan body adalah subclass anonim dari enum-nya
        assertThat(KanalTransfer.SKN.getClass()).isNotEqualTo(KanalTransfer.class);
        assertThat(KanalTransfer.SKN.getDeclaringClass()).isEqualTo(KanalTransfer.class);
        assertThat(KanalTransfer.RTGS.ordinal()).isEqualTo(2);       // berubah bila urutan konstanta diubah
    }

    @Test
    void enumMapDanEnumSet() {
        List<KanalTransfer> transaksi = List.of(KanalTransfer.RTGS, KanalTransfer.BI_FAST, KanalTransfer.BI_FAST);
        Map<KanalTransfer, Integer> jumlah = new EnumMap<>(KanalTransfer.class);
        for (KanalTransfer k : transaksi) jumlah.merge(k, 1, Integer::sum);
        assertThat(jumlah.keySet()).containsExactly(KanalTransfer.BI_FAST, KanalTransfer.RTGS);  // urutan deklarasi
        assertThat(jumlah).containsEntry(KanalTransfer.BI_FAST, 2);

        EnumSet<KanalTransfer> realtime = EnumSet.of(KanalTransfer.BI_FAST);
        assertThat(EnumSet.complementOf(realtime)).containsExactly(KanalTransfer.SKN, KanalTransfer.RTGS);
    }
}`, 'java'),
        ...quiz([
          ['JR-16', 'Setelah `Nasabah salinan = asal.clone()`, menambah rekening di `salinan` ikut mengubah `asal`. Mengapa?', '`Object.clone()` menyalin nilai setiap field. Field `rekening` berisi referensi ke list, jadi yang tersalin adalah referensinya dan kedua objek memakai list yang sama (salinan dangkal). Buat salinan dalam lewat copy constructor yang membuat list dan objek alamat baru.'],
          ['JR-17', 'Semua field sebuah class `private final`, tetapi isinya tetap bisa berubah dari luar. Bagaimana mungkin?', '`final` hanya mengunci referensi. Bila field menunjuk objek mutable (`List`, `Date`) yang dikirim pemanggil tanpa disalin, atau dikembalikan lewat getter apa adanya, pihak luar bisa mengubah isinya. Salin saat masuk dan jangan bocorkan objek internal, misalnya dengan `List.copyOf`.'],
          ['JR-18', 'Mengapa `Uang.rupiah("1500000")` dan `Uang.rupiah("1500000.00")` dianggap sama, padahal `BigDecimal.equals` untuk kedua angka itu bernilai false?', '`BigDecimal.equals` ikut membandingkan skala (jumlah digit desimal). Konstruktor `Uang` menormalkan skala ke digit minor mata uang dengan `setScale(..., RoundingMode.UNNECESSARY)`, sehingga keduanya menjadi `1500000.00` dan `equals`/`hashCode` konsisten.'],
          ['JR-19', 'Mengapa menyimpan `ordinal()` enum ke database berbahaya?', 'Ordinal adalah posisi konstanta di deklarasi. Menyisipkan, menghapus, atau menukar urutan konstanta mengubah arti angka yang sudah tersimpan tanpa error apa pun. Simpan kode eksplisit yang stabil atau nama konstanta.'],
        ]),
        ...practice('jr-copy-immutable-enum', [
          'Ubah satu DTO mutable di proyekmu menjadi record dengan compact constructor yang memvalidasi dan menyalin koleksi.',
          'Tulis value object `NomorRekening` yang immutable, memvalidasi format, dan aman dipakai sebagai key map.',
          'Ganti `valueOf` untuk kode dari sistem luar dengan map lookup dan pesan error yang jelas.',
          'Audit entity JPA: pastikan enum disimpan dengan `EnumType.STRING` atau converter kode, bukan ORDINAL.',
        ]),
        references(
          ['Javadoc java.lang.Enum', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html'],
          ['Javadoc java.util.EnumMap', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html'],
          ['Javadoc Object.clone', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#clone()'],
          ['Javadoc java.util.Currency', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html'],
        ),
      ],
    },
  },
  {
    after: 'jc-string-exception',
    module: {
      id: 'jr-exception-lanjutan',
      title: 'Exception Lanjutan: Aturan finally, Multi-catch, Rethrow, Chaining & Membaca Stack Trace',
      summary: 'Perilaku finally yang mengejutkan, multi-catch dan precise rethrow, chaining dengan cause, cara membaca stack trace dari baris pertama sampai Caused by, helpful NullPointerException, dan NPE tanpa stack trace akibat optimasi JVM.',
      track: CORE, ...src, duration: '1,5 jam', level: 'Med',
      blocks: [
        paragraph('[String & Exception Handling](#java.jc-string-exception) sudah membahas hierarki exception, checked vs unchecked, try-with-resources dan suppressed exception, custom exception, serta anti-pattern. Aturan exception pada override ada di [OOP Lanjutan](#java.jr-oop-konstruktor-nested). Modul ini menambahkan aturan `finally`, cara menangkap beberapa tipe sekaligus, dan keterampilan yang paling sering dipakai saat insiden: membaca stack trace. Kode ada di paket `exception`.'),
        heading('Aturan finally'),
        code('labs/java-backend/roadmap/.../exception/AlurFinally.java', `package id.playbook.roadmap.exception;

import java.util.ArrayList;
import java.util.List;

/** Aturan finally yang sering mengejutkan. */
public final class AlurFinally {

    public static final List<String> LOG = new ArrayList<>();

    private AlurFinally() {
    }

    public static int returnDariTry() {
        try {
            return 1;
        } finally {
            LOG.add("finally tetap jalan setelah return");
        }
    }

    public static int nilaiReturnSudahDisalin() {
        int saldo = 1;
        try {
            return saldo;                 // nilai 1 disalin sebelum finally berjalan
        } finally {
            saldo = 99;                   // tidak mengubah nilai yang dikembalikan
        }
    }

    @SuppressWarnings("finally")
    public static int returnDiFinallyMenelanException() {
        try {
            throw new IllegalStateException("saldo tidak konsisten");
        } finally {
            return -1;                    // exception di atas hilang tanpa jejak
        }
    }

    public static void throwDiFinallyMenggantiException() {
        try {
            throw new IllegalStateException("penyebab asli");
        } finally {
            throw new IllegalArgumentException("dari finally");   // yang asli hilang, bukan suppressed
        }
    }
}`, 'java'),
        table(['Situasi', 'Hasil'], [
          ['`return` di try, `finally` tanpa return', '`finally` tetap jalan; nilai return yang sudah dihitung dipakai'],
          ['Variabel diubah di `finally`', 'Nilai return tidak berubah (sudah disalin), tetapi perubahan isi objek mutable tetap terlihat'],
          ['`return` di `finally`', 'Exception yang sedang terjadi hilang dan nilai return diganti; javac memberi warning `finally block does not complete normally`'],
          ['`throw` di `finally`', 'Exception asli hilang, tidak dijadikan suppressed (berbeda dengan try-with-resources)'],
          ['`System.exit`, `Runtime.halt`, JVM crash, atau thread daemon saat JVM keluar', '`finally` tidak dijalankan'],
        ]),
        heading('Multi-catch, precise rethrow, dan chaining'),
        code('labs/java-backend/roadmap/.../exception/LayananTransfer.java', `package id.playbook.roadmap.exception;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

public final class LayananTransfer {

    public static final List<String> LOG = new ArrayList<>();

    /** Exception domain yang membawa penyebab teknisnya (chaining). */
    public static class TransferGagalException extends RuntimeException {
        public TransferGagalException(String pesan, Throwable penyebab) {
            super(pesan, penyebab);
        }
    }

    private LayananTransfer() {
    }

    /** Multi-catch: satu blok untuk beberapa tipe yang tidak saling turunan. */
    public static String validasi(String nominal, String tanggalEfektif) {
        try {
            new BigDecimal(nominal);
            LocalDate.parse(tanggalEfektif);
            return "valid";
        } catch (NumberFormatException | DateTimeParseException e) {
            // e = null;   // error kompilasi: parameter multi-catch implisit final
            return "ditolak: " + e.getClass().getSimpleName();
        }
    }

    /** Precise rethrow: catch Exception lalu throw e, tetapi signature tetap spesifik. */
    public static void impor(boolean gagalBaca) throws IOException, SQLException {
        try {
            if (gagalBaca) throw new IOException("file mutasi tidak terbaca");
            throw new SQLException("koneksi database putus");
        } catch (Exception e) {
            LOG.add("impor gagal: " + e.getMessage());
            throw e;                    // compiler tahu isinya hanya IOException atau SQLException
        }
    }

    public static void transfer(String idTransaksi) {
        try {
            simpanJurnal(idTransaksi);
        } catch (SQLException e) {
            throw new TransferGagalException("transfer " + idTransaksi + " gagal", e);   // sertakan penyebab
        }
    }

    private static void simpanJurnal(String idTransaksi) throws SQLException {
        throw new SQLException("deadlock terdeteksi", "40P01");
    }

    public static int panjangNomor(String nomor) {
        return nomor.length();          // NPE "helpful": pesan menyebut nama variabel yang null
    }
}`, 'java'),
        list([
          'Tipe dalam multi-catch tidak boleh saling turunan: `catch (IOException | FileNotFoundException e)` ditolak compiler karena alternatif kedua sudah tercakup alternatif pertama.',
          'Parameter multi-catch implisit `final`.',
          'Precise rethrow: `catch (Exception e) { ...; throw e; }` tetap boleh dideklarasikan `throws IOException, SQLException` selama `e` tidak diubah, karena compiler tahu hanya tipe itu yang mungkin.',
          'Saat membungkus exception, selalu sertakan penyebabnya (`new XException(pesan, e)`). Membuat exception baru dari `e.getMessage()` saja membuang stack trace aslinya.',
        ]),
        heading('Membaca stack trace'),
        code('labs/java-backend/roadmap/.../exception/BacaStackTrace.java', `package id.playbook.roadmap.exception;

import java.sql.SQLException;

/** Jalankan: java -cp target/classes id.playbook.roadmap.exception.BacaStackTrace */
public class BacaStackTrace {

    static class RepositoriJurnal {
        void simpan(String id) throws SQLException {
            throw new SQLException("duplicate key value violates unique constraint \\"jurnal_pkey\\"", "23505");
        }
    }

    static class LayananPembayaran {
        private final RepositoriJurnal repo = new RepositoriJurnal();

        void bayar(String id) {
            try {
                repo.simpan(id);
            } catch (SQLException e) {
                throw new IllegalStateException("pembayaran " + id + " gagal dicatat", e);
            }
        }
    }

    static class KontrolerPembayaran {
        private final LayananPembayaran layanan = new LayananPembayaran();

        void post(String id) {
            layanan.bayar(id);
        }
    }

    public static void main(String[] args) {
        new KontrolerPembayaran().post("PAY-20261201-0001");
    }
}`, 'java'),
        code('Output asli (OpenJDK 21.0.2)', `Exception in thread "main" java.lang.IllegalStateException: pembayaran PAY-20261201-0001 gagal dicatat
\tat id.playbook.roadmap.exception.BacaStackTrace$LayananPembayaran.bayar(BacaStackTrace.java:21)
\tat id.playbook.roadmap.exception.BacaStackTrace$KontrolerPembayaran.post(BacaStackTrace.java:30)
\tat id.playbook.roadmap.exception.BacaStackTrace.main(BacaStackTrace.java:35)
Caused by: java.sql.SQLException: duplicate key value violates unique constraint "jurnal_pkey"
\tat id.playbook.roadmap.exception.BacaStackTrace$RepositoriJurnal.simpan(BacaStackTrace.java:10)
\tat id.playbook.roadmap.exception.BacaStackTrace$LayananPembayaran.bayar(BacaStackTrace.java:19)
\t... 2 more`, 'text'),
        list([
          '**Baris pertama**: tipe exception dan pesannya, yaitu gejala yang dilihat lapisan teratas.',
          '**Baris `at` pertama**: tempat exception itu dilempar (`bayar`, baris 21). Baris di bawahnya adalah pemanggilnya, terus sampai `main` atau thread pool.',
          '**`Caused by:`**: exception yang dibungkus. Bila ada beberapa, baca yang **terakhir** lebih dulu: biasanya itu akar masalahnya (di sini constraint unik `jurnal_pkey`, berarti ID pembayaran dipakai dua kali).',
          '**`... 2 more`**: dua frame terbawah penyebab sama dengan frame exception luar, jadi tidak dicetak ulang.',
          '**`Suppressed:`**: exception dari `close()` di try-with-resources yang dilampirkan ke exception utama.',
          'Di aplikasi Spring, cari frame pertama dari paket aplikasi sendiri; ratusan frame framework di antaranya jarang menjadi penyebab.',
        ]),
        heading('Helpful NPE dan NPE tanpa stack trace'),
        paragraph('Sejak JDK 15, pesan `NullPointerException` menyebut ekspresi yang bernilai null (JEP 358), misalnya `Cannot invoke "String.length()" because "nomor" is null`. Nama variabel lokal hanya muncul bila class dikompilasi dengan informasi debug (`-g`, default Maven dan Gradle); tanpa itu, yang tampil `"<local1>"`.'),
        paragraph('Ada optimasi yang membuat informasi itu hilang. Bila exception implisit (NPE, `ArithmeticException`, `ArrayIndexOutOfBoundsException`, `ClassCastException`) dilempar ribuan kali dari kode yang sudah dikompilasi C2, JVM menggantinya dengan objek exception siap pakai **tanpa stack trace dan tanpa pesan** (`-XX:+OmitStackTraceInFastThrow`, aktif secara default). Di log produksi hasilnya berupa ribuan baris `java.lang.NullPointerException` tanpa keterangan apa pun.'),
        code('labs/java-backend/roadmap/.../exception/ExceptionLanjutanTest.java', `package id.playbook.roadmap.exception;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.sql.SQLException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ExceptionLanjutanTest {

    @Test
    void aturanFinally() {
        AlurFinally.LOG.clear();
        assertThat(AlurFinally.returnDariTry()).isEqualTo(1);
        assertThat(AlurFinally.LOG).containsExactly("finally tetap jalan setelah return");
        assertThat(AlurFinally.nilaiReturnSudahDisalin()).isEqualTo(1);
        assertThat(AlurFinally.returnDiFinallyMenelanException()).isEqualTo(-1);   // tidak ada exception sama sekali
        assertThatThrownBy(AlurFinally::throwDiFinallyMenggantiException)
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("dari finally")
                .satisfies(e -> assertThat(e.getSuppressed()).isEmpty());          // penyebab asli tidak tercatat
    }

    @Test
    void multiCatch() {
        assertThat(LayananTransfer.validasi("150000", "2026-12-01")).isEqualTo("valid");
        assertThat(LayananTransfer.validasi("15O000", "2026-12-01")).isEqualTo("ditolak: NumberFormatException");
        assertThat(LayananTransfer.validasi("150000", "01-12-2026")).isEqualTo("ditolak: DateTimeParseException");
    }

    @Test
    void preciseRethrowMempertahankanTipeAsli() {
        assertThatThrownBy(() -> LayananTransfer.impor(true)).isExactlyInstanceOf(IOException.class);
        assertThatThrownBy(() -> LayananTransfer.impor(false)).isExactlyInstanceOf(SQLException.class);
    }

    @Test
    void chainingMenyimpanPenyebabDanTampilSebagaiCausedBy() {
        Throwable t = catchThrowable(() -> LayananTransfer.transfer("TRX-9"));
        assertThat(t).isInstanceOf(LayananTransfer.TransferGagalException.class).hasMessage("transfer TRX-9 gagal");
        assertThat(t.getCause()).isInstanceOf(SQLException.class).hasMessage("deadlock terdeteksi");
        assertThat(((SQLException) t.getCause()).getSQLState()).isEqualTo("40P01");

        StringWriter teks = new StringWriter();
        t.printStackTrace(new PrintWriter(teks));
        assertThat(teks.toString())
                .contains("Caused by: java.sql.SQLException: deadlock terdeteksi")
                .containsPattern("\\\\.\\\\.\\\\. \\\\d+ more");            // frame yang sama dengan exception luar diringkas
    }

    @Test
    void helpfulNullPointerExceptionMenyebutNamaVariabel() {
        assertThatThrownBy(() -> LayananTransfer.panjangNomor(null))
                .isInstanceOf(NullPointerException.class)
                .hasMessage("Cannot invoke \\"String.length()\\" because \\"nomor\\" is null");
    }

    @Test
    void jvmBisaMembuangStackTraceExceptionYangSeringTerjadi() {
        // OmitStackTraceInFastThrow (aktif default): setelah ribuan NPE implisit dari kode yang sama dan sudah
        // dikompilasi C2, JVM memakai objek exception siap pakai TANPA stack trace dan tanpa pesan.
        // Method terpisah dipakai karena efeknya menempel di kode terkompilasi: memakai panjangNomor di sini
        // membuat test helpful NPE di atas ikut menerima pesan null.
        int iterasiSampaiKosong = -1;
        for (int i = 0; i < 2_000_000 && iterasiSampaiKosong < 0; i++) {
            try {
                panjangKode(null);
            } catch (NullPointerException e) {
                if (e.getStackTrace().length == 0) {
                    iterasiSampaiKosong = i;
                    assertThat(e.getMessage()).isNull();
                }
            }
        }
        assertThat(iterasiSampaiKosong).isPositive();
    }

    private static int panjangKode(String kode) {
        return kode.length();
    }

    private static Throwable catchThrowable(Runnable r) {
        try {
            r.run();
            return null;
        } catch (Throwable t) {
            return t;
        }
    }
}`, 'java'),
        callout('info', 'Bukti tambahan dari lab', 'Pada versi pertama lab, test fast-throw dan test helpful NPE memakai method yang sama. Setelah test fast-throw membuat method itu dioptimasi, test helpful NPE ikut menerima pesan `null`. Optimasi menempel pada kode terkompilasi, bukan pada satu exception. Saat menemukan NPE tanpa stack trace di produksi, cari kemunculan pertamanya di log (sebelum optimasi aktif) atau jalankan sementara dengan `-XX:-OmitStackTraceInFastThrow`.'),
        ...quiz([
          ['JR-20', 'Method `try { throw new IllegalStateException("saldo tidak konsisten"); } finally { return -1; }` mengembalikan -1 tanpa exception. Mengapa ini berbahaya?', '`return` di `finally` membuang exception yang sedang terjadi dan mengganti hasil method. Bug seperti saldo tidak konsisten jadi tersembunyi tanpa jejak di log. javac hanya memberi warning. Jangan pernah `return` atau `throw` dari blok `finally`.'],
          ['JR-21', 'Apa arti baris `Caused by:` dan `... 2 more` di stack trace?', '`Caused by:` adalah exception yang dibungkus (cause); bila ada beberapa, yang terakhir biasanya akar masalah. `... 2 more` berarti dua frame terbawah exception itu sama dengan frame exception di atasnya, sehingga tidak dicetak ulang.'],
          ['JR-22', 'Log produksi menampilkan ribuan `java.lang.NullPointerException` tanpa pesan dan tanpa stack trace. Apa penyebab paling mungkin?', 'Optimasi `OmitStackTraceInFastThrow`: setelah exception implisit dilempar berulang kali dari kode yang sudah dikompilasi C2, JVM memakai objek exception siap pakai tanpa stack trace dan pesan. Cari kemunculan pertama di log atau jalankan sementara dengan `-XX:-OmitStackTraceInFastThrow`.'],
          ['JR-23', 'Mengapa `catch (IOException | FileNotFoundException e)` tidak bisa dikompilasi?', '`FileNotFoundException` adalah subclass `IOException`, dan alternatif dalam multi-catch tidak boleh saling turunan karena alternatif kedua sudah tercakup. Tangkap `IOException` saja.'],
        ]),
        ...practice('jr-exception-lanjutan', [
          'Jalankan `BacaStackTrace`, tambahkan satu lapisan lagi yang membungkus exception, lalu baca ulang output-nya.',
          'Cari `return` atau `throw` di dalam blok `finally` di proyekmu dan pindahkan keluar.',
          'Cari pembungkusan exception yang membuang cause (`new ...Exception(e.getMessage())`) dan perbaiki.',
          'Periksa apakah layanan dengan NPE berulang perlu `-XX:-OmitStackTraceInFastThrow` sementara selama investigasi.',
        ]),
        references(
          ['JLS §14.20.2 Execution of try-finally', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.2'],
          ['JEP 358: Helpful NullPointerExceptions', 'https://openjdk.org/jeps/358'],
          ['Javadoc Throwable.printStackTrace', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#printStackTrace()'],
          ['Catching Multiple Exception Types and Rethrowing', 'https://docs.oracle.com/javase/8/docs/technotes/guides/language/catch-multiple.html'],
        ),
      ],
    },
  },
  {
    after: 'jc-collections-generics',
    module: {
      id: 'jr-koleksi-iterator-navigable',
      title: 'Collections Lanjutan: Iterator & ListIterator, NavigableMap, Jebakan TreeSet & null',
      summary: 'Menghapus elemen saat iterasi, ListIterator untuk mengubah dan menyisipkan, NavigableMap untuk tarif berjenjang dan rentang waktu, TreeSet yang menganggap dua objek sama karena comparator, serta perlakuan null di tiap koleksi.',
      track: CORE, ...src, duration: '1,5 jam', level: 'Med',
      blocks: [
        paragraph('[Collections Framework & Generics](#java.jc-collections-generics) membahas pilihan koleksi dan kompleksitasnya, Comparable/Comparator, koleksi immutable, Deque, PriorityQueue, LRU, serta generics. Iterator fail-fast vs weakly consistent dibahas di [ConcurrentHashMap Mendalam](#java.jc-concurrenthashmap), dan cara kerja internal HashMap ada di soal interview J-03. Modul ini menambahkan iterasi yang mengubah koleksi, API navigasi `TreeMap`/`TreeSet`, dan perbedaan perlakuan `null`. Kode ada di paket `koleksi`.'),
        heading('Iterator dan ListIterator'),
        paragraph('For-each memakai iterator tersembunyi. `list.remove(x)` di dalam for-each menaikkan penghitung modifikasi list, dan iterator mendeteksinya pada `next()` berikutnya lalu melempar `ConcurrentModificationException`. Ada satu kasus yang lebih buruk: menghapus elemen kedua dari akhir tidak melempar apa pun karena `hasNext()` langsung false, sehingga elemen terakhir diam-diam terlewati.'),
        table(['Cara aman', 'Kapan dipakai'], [
          ['`Iterator.remove()`', 'Loop manual yang juga melakukan hal lain per elemen'],
          ['`removeIf(predikat)`', 'Hanya menghapus berdasarkan kondisi; paling ringkas'],
          ['`ListIterator.set` / `add`', 'Mengganti atau menyisipkan elemen saat iterasi'],
          ['Kumpulkan ke list baru (`stream().filter(...).toList()`)', 'Koleksi asal tidak boleh diubah'],
        ]),
        heading('NavigableMap: tarif berjenjang dan rentang waktu'),
        code('labs/java-backend/roadmap/.../koleksi/TarifBerjenjang.java', `package id.playbook.roadmap.koleksi;

import java.math.BigDecimal;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;

/** Biaya berjenjang berdasarkan nominal (angka contoh): cari ambang terbesar yang <= nominal dengan floorEntry. */
public final class TarifBerjenjang {

    private final NavigableMap<BigDecimal, BigDecimal> biayaPerAmbang = new TreeMap<>();

    public TarifBerjenjang tambahAmbang(String mulaiDari, String biaya) {
        biayaPerAmbang.put(new BigDecimal(mulaiDari), new BigDecimal(biaya));
        return this;
    }

    public BigDecimal biaya(BigDecimal nominal) {
        Map.Entry<BigDecimal, BigDecimal> jenjang = biayaPerAmbang.floorEntry(nominal);   // O(log n)
        if (jenjang == null) throw new IllegalArgumentException("nominal di bawah ambang terendah: " + nominal);
        return jenjang.getValue();
    }

    /** Ambang berikutnya di atas nominal (untuk pesan "transfer di atas X kena biaya Y"). */
    public BigDecimal ambangBerikutnya(BigDecimal nominal) {
        return biayaPerAmbang.higherKey(nominal);     // null bila sudah jenjang tertinggi
    }
}`, 'java'),
        table(['Method', 'Mengembalikan', 'Contoh pemakaian'], [
          ['`floorKey/floorEntry(k)`', 'Key terbesar yang ≤ k', 'Jenjang biaya atau suku bunga untuk nominal k; kurs yang berlaku pada waktu k'],
          ['`ceilingKey/ceilingEntry(k)`', 'Key terkecil yang ≥ k', 'Jadwal settlement berikutnya'],
          ['`lowerKey(k)` / `higherKey(k)`', 'Key < k / key > k', 'Ambang jenjang berikutnya'],
          ['`headMap` / `tailMap` / `subMap`', '**Tampilan hidup** sebagian map', 'Mutasi dalam satu hari; perubahan map asal langsung terlihat'],
          ['`descendingMap`, `firstEntry`, `lastEntry`', 'Urutan terbalik, ujung-ujung', 'Transaksi terbaru'],
          ['`pollFirstEntry` / `pollLastEntry`', 'Ambil sekaligus hapus', 'Antrean berurutan sederhana'],
        ]),
        paragraph('`TreeMap` dan `TreeSet` adalah red-black tree, sehingga semua operasi di atas O(log n). Kunci yang dibandingkan harus konsisten: untuk uang pakai `BigDecimal` dengan perbandingan `compareTo` (dipakai `TreeMap` secara otomatis), bukan `double`.'),
        heading('TreeSet menganggap sama bila comparator mengembalikan 0'),
        paragraph('`HashSet` memakai `equals`/`hashCode`, sedangkan `TreeSet` dan `TreeMap` hanya memakai hasil `compare`. Dua rekening berbeda dengan saldo sama dianggap duplikat oleh `TreeSet` berbasis saldo, sehingga salah satunya hilang tanpa error. Comparator harus konsisten dengan `equals`; tambahkan pembeda seperti `thenComparing(Rekening::nomor)`.'),
        heading('Perlakuan null'),
        table(['Koleksi', 'Key/elemen null', 'Value null', 'Catatan'], [
          ['`HashMap`, `LinkedHashMap`', 'Satu key null', 'Boleh', '`get` mengembalikan null untuk key tidak ada dan untuk value null: pakai `containsKey`'],
          ['`TreeMap` (urutan alami)', '`NullPointerException`', 'Boleh', 'Comparator kustom bisa mengizinkan null'],
          ['`ConcurrentHashMap`', 'Tidak boleh', 'Tidak boleh', 'Agar `get` yang null pasti berarti "tidak ada"'],
          ['`List.of`, `Set.of`, `Map.of`', 'Tidak boleh', 'Tidak boleh', 'Bahkan `contains(null)` melempar NPE; `Map.of` dengan key ganda melempar `IllegalArgumentException`'],
          ['`ArrayList`, `LinkedList`', 'Boleh', '-', '`contains(null)` mengembalikan false bila tidak ada'],
          ['`ArrayDeque`, `PriorityQueue`', 'Tidak boleh', '-', '`null` dipakai sebagai tanda "kosong" oleh `poll()`'],
        ]),
        code('labs/java-backend/roadmap/.../koleksi/KoleksiLanjutanTest.java', `package id.playbook.roadmap.koleksi;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.ConcurrentModificationException;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.ListIterator;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class KoleksiLanjutanTest {

    @Test
    void menghapusSaatIterasiHarusLewatIterator() {
        List<String> status = new ArrayList<>(List.of("SUKSES", "GAGAL", "SUKSES", "GAGAL"));
        assertThatThrownBy(() -> {
            for (String s : status) if (s.equals("GAGAL")) status.remove(s);   // for-each memakai iterator tersembunyi
        }).isInstanceOf(ConcurrentModificationException.class);

        List<String> b = new ArrayList<>(List.of("SUKSES", "GAGAL", "SUKSES", "GAGAL"));
        for (Iterator<String> it = b.iterator(); it.hasNext(); ) {
            if (it.next().equals("GAGAL")) it.remove();     // satu-satunya cara aman saat iterasi manual
        }
        assertThat(b).containsExactly("SUKSES", "SUKSES");

        List<String> c = new ArrayList<>(List.of("SUKSES", "GAGAL"));
        c.removeIf(s -> s.equals("GAGAL"));                // bentuk ringkas sejak Java 8
        assertThat(c).containsExactly("SUKSES");
    }

    @Test
    void listIteratorBisaMengubahDanMenyisipkan() {
        List<String> kartu = new ArrayList<>(List.of("4111111111111111", "5500000000000004"));
        ListIterator<String> it = kartu.listIterator();
        while (it.hasNext()) {
            String nomor = it.next();
            it.set(nomor.substring(0, 6) + "******" + nomor.substring(12));   // ganti elemen terakhir dari next()
            it.add("-- biaya admin 6500");                                     // sisip setelahnya
        }
        assertThat(kartu).containsExactly("411111******1111", "-- biaya admin 6500",
                "550000******0004", "-- biaya admin 6500");
        assertThat(it.hasPrevious()).isTrue();                // bisa mundur
        assertThat(it.previousIndex()).isEqualTo(3);
    }

    @Test
    void tarifBerjenjangDenganFloorEntry() {
        TarifBerjenjang tarif = new TarifBerjenjang()
                .tambahAmbang("1", "0")
                .tambahAmbang("1000000", "2500")
                .tambahAmbang("25000000", "6500");
        assertThat(tarif.biaya(new BigDecimal("999999"))).isEqualByComparingTo("0");
        assertThat(tarif.biaya(new BigDecimal("1000000"))).isEqualByComparingTo("2500");
        assertThat(tarif.biaya(new BigDecimal("30000000"))).isEqualByComparingTo("6500");
        assertThat(tarif.ambangBerikutnya(new BigDecimal("1500000"))).isEqualByComparingTo("25000000");
        assertThatThrownBy(() -> tarif.biaya(BigDecimal.ZERO)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void subMapAdalahTampilanHidupBukanSalinan() {
        NavigableMap<LocalDateTime, String> mutasi = new TreeMap<>();
        mutasi.put(LocalDateTime.parse("2026-12-01T08:15"), "TRX-1");
        mutasi.put(LocalDateTime.parse("2026-12-01T12:40"), "TRX-2");
        mutasi.put(LocalDateTime.parse("2026-12-02T09:00"), "TRX-3");

        NavigableMap<LocalDateTime, String> tanggal1 =
                mutasi.subMap(LocalDateTime.parse("2026-12-01T00:00"), true, LocalDateTime.parse("2026-12-02T00:00"), false);
        assertThat(tanggal1.values()).containsExactly("TRX-1", "TRX-2");

        mutasi.put(LocalDateTime.parse("2026-12-01T23:59"), "TRX-4");   // ditambah ke map asal...
        assertThat(tanggal1.values()).containsExactly("TRX-1", "TRX-2", "TRX-4");   // ...langsung terlihat
        assertThat(mutasi.descendingMap().firstEntry().getValue()).isEqualTo("TRX-3");
        assertThat(mutasi.pollFirstEntry().getValue()).isEqualTo("TRX-1");       // ambil sekaligus hapus
        assertThatThrownBy(() -> tanggal1.put(LocalDateTime.parse("2026-12-05T10:00"), "X"))
                .isInstanceOf(IllegalArgumentException.class);                    // di luar rentang tampilan
    }

    record Rekening(String nomor, long saldo) {
    }

    @Test
    void treeSetMenganggapSamaBilaComparatorMengembalikanNol() {
        Set<Rekening> urutSaldo = new TreeSet<>(Comparator.comparingLong(Rekening::saldo));
        urutSaldo.add(new Rekening("1111111111", 500_000));
        urutSaldo.add(new Rekening("2222222222", 500_000));        // saldo sama -> dianggap duplikat!
        assertThat(urutSaldo).hasSize(1);

        Set<Rekening> benar = new TreeSet<>(Comparator.comparingLong(Rekening::saldo).thenComparing(Rekening::nomor));
        benar.add(new Rekening("1111111111", 500_000));
        benar.add(new Rekening("2222222222", 500_000));
        assertThat(benar).hasSize(2);
    }

    @Test
    void perlakuanNullBerbedaAntarKoleksi() {
        Map<String, Long> hash = new HashMap<>();
        hash.put(null, 1L);                                                         // HashMap: satu key null boleh
        assertThat(hash).containsKey(null);
        assertThatThrownBy(() -> new TreeMap<String, Long>().put(null, 1L)).isInstanceOf(NullPointerException.class);
        assertThatThrownBy(() -> Map.of("a", 1, "a", 2)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> List.of("a", null)).isInstanceOf(NullPointerException.class);
        assertThatThrownBy(() -> List.of("a").contains(null)).isInstanceOf(NullPointerException.class);
        assertThat(new ArrayList<>(List.of("a")).contains(null)).isFalse();
    }
}`, 'java'),
        ...quiz([
          ['JR-24', 'Mengapa `for (String s : list) if (kondisi) list.remove(s);` melempar ConcurrentModificationException, dan apa dua cara yang benar?', 'For-each memakai iterator. `list.remove` mengubah penghitung modifikasi list, dan iterator mendeteksinya di `next()` berikutnya. Hapus lewat `Iterator.remove()` pada loop manual, atau pakai `removeIf(predikat)`.'],
          ['JR-25', 'Tarif biaya berjenjang disimpan di `TreeMap<BigDecimal, BigDecimal>` dengan key ambang bawah tiap jenjang. Method apa yang mencari biaya untuk satu nominal, dan berapa kompleksitasnya?', '`floorEntry(nominal)`: mengembalikan entri dengan key terbesar yang kurang dari atau sama dengan nominal, yaitu jenjang yang berlaku. Kompleksitasnya O(log n) karena `TreeMap` adalah red-black tree.'],
          ['JR-26', '`TreeSet` dengan comparator berdasarkan saldo hanya berisi satu rekening, padahal dua rekening berbeda dimasukkan. Mengapa?', '`TreeSet` menentukan duplikat dari `compare(a, b) == 0`, bukan dari `equals`. Dua rekening dengan saldo sama dianggap sama, sehingga yang kedua tidak dimasukkan. Tambahkan pembeda di comparator, misalnya `thenComparing(Rekening::nomor)`.'],
          ['JR-27', 'Mengapa `List.of("a").contains(null)` melempar NullPointerException, sedangkan `new ArrayList<>(List.of("a")).contains(null)` mengembalikan false?', 'Koleksi immutable dari `List.of` sama sekali tidak mengizinkan null dan menolak null bahkan pada operasi baca seperti `contains`. `ArrayList` mengizinkan null, jadi `contains(null)` sekadar mencari dan tidak menemukan.'],
        ]),
        ...practice('jr-koleksi-iterator-navigable', [
          'Ganti loop yang menghapus elemen di proyekmu dengan `removeIf` atau `Iterator.remove`.',
          'Implementasikan suku bunga deposito berjenjang dengan `NavigableMap` dan uji nilai tepat di setiap batas jenjang.',
          'Simpan riwayat kurs di `TreeMap<Instant, BigDecimal>` dan cari kurs yang berlaku untuk waktu transaksi tertentu.',
          'Periksa setiap `TreeSet`/`TreeMap` dengan comparator kustom di proyekmu: apakah konsisten dengan `equals`?',
        ]),
        references(
          ['Javadoc NavigableMap', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/NavigableMap.html'],
          ['Javadoc ListIterator', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ListIterator.html'],
          ['Javadoc List: Unmodifiable Lists', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable'],
        ),
      ],
    },
  },
  {
    after: 'jc-io-nio-jdbc',
    module: {
      id: 'jr-io-charset-serialisasi',
      title: 'I/O Lanjutan: Byte vs Karakter, Charset, Buffer, NIO Channel & Serialization',
      summary: 'Hierarki stream byte dan karakter, charset dan mojibake, mengapa Files menolak byte rusak sedangkan Reader menggantinya diam-diam, flush dan PrintWriter yang menelan error, ByteBuffer dan FileChannel, serta serialisasi Java beserta risikonya.',
      track: CORE, ...src, duration: '2 jam', level: 'Med',
      blocks: [
        paragraph('[I/O, NIO.2 & JDBC](#java.jc-io-nio-jdbc) membahas `Path` dan `Files` (baca, tulis, telusuri direktori), penulisan atomik, dan JDBC. Modul ini membahas lapisan di bawahnya, yang menentukan apakah file dari bank mitra terbaca benar: perbedaan byte dan karakter, charset, buffering, NIO buffer dan channel, serta serialisasi objek. Kode ada di paket `io`.'),
        heading('Stream byte dan stream karakter'),
        table(['Kelompok', 'Class dasar', 'Untuk', 'Contoh dekorator'], [
          ['Byte', '`InputStream` / `OutputStream`', 'Data biner: file PDF, gambar, socket, data terenkripsi', '`BufferedInputStream`, `DataInputStream`, `ObjectInputStream`'],
          ['Karakter', '`Reader` / `Writer`', 'Teks; selalu melibatkan charset', '`BufferedReader`, `PrintWriter`'],
          ['Jembatan', '`InputStreamReader` / `OutputStreamWriter`', 'Mengubah byte menjadi karakter dan sebaliknya', 'Di sinilah charset harus ditentukan'],
          ['NIO.2', '`Files.newBufferedReader`, `Files.newInputStream`, ...', 'Bentuk ringkas, default UTF-8', 'Lihat modul I/O sebelumnya'],
        ]),
        paragraph('Class-class itu dirangkai dengan pola Decorator: `new BufferedReader(new InputStreamReader(new FileInputStream(f), UTF_8))`. Menutup lapisan terluar menutup semua lapisan di bawahnya.'),
        heading('Charset dan mojibake'),
        code('labs/java-backend/roadmap/.../io/CharsetTest.java', `package id.playbook.roadmap.io;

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
        assertThat(salah).isEqualTo("JosÃ© Ã\\u0091usantara");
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
}`, 'java'),
        list([
          'Satu `char` adalah satu unit UTF-16. Karakter di luar BMP (emoji) memakai dua `char`, dan satu karakter bisa menjadi 1 sampai 4 byte di UTF-8. `length()` menghitung `char`, bukan karakter atau byte.',
          'Sejak JDK 18 charset default adalah UTF-8 di semua sistem operasi (JEP 400). Output ke konsol tetap memakai `stdout.encoding`, yang di Windows bisa berupa code page lama.',
          'Mojibake (`José` menjadi `JosÃ©`) terjadi saat byte UTF-8 dibaca sebagai ISO-8859-1 atau Windows-1252. Sepakati charset di spesifikasi file dengan bank mitra dan sebutkan secara eksplisit di kode.',
          '`Files.readString`/`readAllLines` melempar `MalformedInputException` pada byte yang tidak valid. `InputStreamReader` dan `new String(bytes, charset)` menggantinya dengan U+FFFD tanpa error, sehingga data rusak bisa lolos ke database. Untuk impor data keuangan, gagal dengan keras lebih baik.',
        ]),
        heading('Buffering, flush, dan PrintWriter'),
        code('labs/java-backend/roadmap/.../io/StreamIoTest.java', `package id.playbook.roadmap.io;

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
        w.write("TRX-1;50000\\n");
        assertThat(Files.size(f)).isZero();               // masih di buffer memori (default 8 KB)
        w.flush();
        assertThat(Files.readString(f)).isEqualTo("TRX-1;50000\\n");
        w.write("TRX-2;75000\\n");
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
}`, 'java'),
        callout('warn', 'PrintWriter dan PrintStream tidak pernah melempar IOException', 'Kegagalan tulis (disk penuh, koneksi putus) hanya tercatat di flag internal yang dibaca lewat `checkError()`. Untuk file laporan atau rekonsiliasi, pakai `Files.newBufferedWriter`, yang melempar exception bila gagal, dan selalu tutup dengan try-with-resources supaya isi buffer pasti tertulis.'),
        heading('NIO: ByteBuffer dan FileChannel'),
        code('labs/java-backend/roadmap/.../io/NioBufferTest.java', `package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

import static org.assertj.core.api.Assertions.assertThat;

class NioBufferTest {

    @Test
    void flipMengubahBufferDariModeTulisKeModeBaca() {
        ByteBuffer buf = ByteBuffer.allocate(8);              // position=0, limit=8, capacity=8
        buf.put((byte) 'A').put((byte) 'B').put((byte) 'C');
        assertThat(buf.position()).isEqualTo(3);

        buf.flip();                                           // limit=3 (data yang ada), position=0
        assertThat(buf.limit()).isEqualTo(3);
        assertThat((char) buf.get()).isEqualTo('A');
        assertThat((char) buf.get()).isEqualTo('B');
        assertThat(buf.remaining()).isEqualTo(1);

        buf.compact();                                        // sisa 'C' dipindah ke depan, siap ditulisi lagi
        assertThat(buf.position()).isEqualTo(1);
        assertThat(buf.limit()).isEqualTo(8);
        buf.put((byte) 'D').flip();
        assertThat((char) buf.get()).isEqualTo('C');
        assertThat((char) buf.get()).isEqualTo('D');

        buf.clear();                                          // TIDAK menghapus isi: hanya position=0, limit=capacity
        assertThat(buf.get(0)).isEqualTo((byte) 'C');
    }

    @Test
    void transferToMenyalinFileTanpaMelewatiHeapJava(@TempDir Path dir) throws IOException {
        Path asal = dir.resolve("rekening-koran.csv");
        Files.writeString(asal, "TRX-1;50000\\n".repeat(10_000));
        Path tujuan = dir.resolve("arsip.csv");
        try (FileChannel in = FileChannel.open(asal, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(tujuan, StandardOpenOption.CREATE, StandardOpenOption.WRITE)) {
            long posisi = 0;
            long ukuran = in.size();
            while (posisi < ukuran) {
                posisi += in.transferTo(posisi, ukuran - posisi, out);   // bisa memindahkan sebagian: ulangi
            }
        }
        assertThat(Files.mismatch(asal, tujuan)).isEqualTo(-1L);         // -1 = isi identik
    }
}`, 'java'),
        table(['Operasi', 'position', 'limit', 'Kegunaan'], [
          ['`allocate(n)`', '0', 'n', 'Buffer baru dalam mode tulis'],
          ['`put(...)`', 'maju', 'tetap', 'Menulis ke buffer'],
          ['`flip()`', '0', 'posisi sebelumnya', 'Beralih ke mode baca: hanya data yang sudah ditulis'],
          ['`get(...)`', 'maju', 'tetap', 'Membaca dari buffer'],
          ['`compact()`', 'jumlah sisa', 'capacity', 'Sisa yang belum dibaca dipindah ke depan, kembali ke mode tulis'],
          ['`clear()`', '0', 'capacity', 'Siap ditulis ulang; isi lama tidak dihapus'],
        ]),
        paragraph('`FileChannel.transferTo` menyalin data antar channel dan di sistem operasi yang mendukung bisa melakukannya tanpa melewati heap Java. Buffer direct (`allocateDirect`) berada di luar heap dan cocok untuk I/O jaringan berukuran besar, tetapi mahal dibuat. Pemakaian `ByteBuffer` untuk protokol jaringan dan `Selector` dibahas di [Jaringan di Java](#java.jr-jaringan-socket-nio).'),
        heading('Serialisasi Java'),
        code('labs/java-backend/roadmap/.../io/SesiNasabah.java', `package id.playbook.roadmap.io;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class SesiNasabah implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;   // tetapkan sendiri; nilai otomatis berubah bila class berubah

    public static int jumlahKonstruktor;               // static: bukan bagian dari state objek, tidak diserialisasi

    private final String idNasabah;
    private final transient String pin;                // transient: tidak ikut ditulis ke stream
    private final List<String> rekening;

    public SesiNasabah(String idNasabah, String pin, List<String> rekening) {
        jumlahKonstruktor++;
        this.idNasabah = idNasabah;
        this.pin = pin;
        this.rekening = new ArrayList<>(rekening);
    }

    public String idNasabah() { return idNasabah; }
    public String pin() { return pin; }
    public List<String> rekening() { return rekening; }

    /** Record diserialisasi lewat komponennya dan dibangun ulang lewat konstruktor kanonik (validasi ikut jalan). */
    public record TokenSesi(String id, Instant kedaluwarsa) implements Serializable {
        public static int jumlahKonstruktor;

        public TokenSesi {
            jumlahKonstruktor++;
            Objects.requireNonNull(id, "id");
            Objects.requireNonNull(kedaluwarsa, "kedaluwarsa");
        }
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../io/SerialisasiTest.java', `package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InvalidClassException;
import java.io.ObjectInputFilter;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SerialisasiTest {

    static byte[] tulis(Object o) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(o);
        }
        return bytes.toByteArray();
    }

    static Object baca(byte[] data, ObjectInputFilter filter) throws IOException, ClassNotFoundException {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            if (filter != null) in.setObjectInputFilter(filter);
            return in.readObject();
        }
    }

    @Test
    void fieldTransientHilangDanKonstruktorTidakDipanggil() throws Exception {
        SesiNasabah asal = new SesiNasabah("CIF-001", "123456", List.of("1111111111"));
        int sebelum = SesiNasabah.jumlahKonstruktor;

        SesiNasabah hasil = (SesiNasabah) baca(tulis(asal), null);

        assertThat(hasil.idNasabah()).isEqualTo("CIF-001");
        assertThat(hasil.rekening()).containsExactly("1111111111");
        assertThat(hasil.pin()).isNull();                                 // transient: tidak pernah ditulis
        assertThat(SesiNasabah.jumlahKonstruktor).isEqualTo(sebelum);     // objek dibuat tanpa konstruktor
    }

    @Test
    void recordDibangunUlangLewatKonstruktorKanonik() throws Exception {
        SesiNasabah.TokenSesi token = new SesiNasabah.TokenSesi("TOK-1", Instant.parse("2026-12-01T10:00:00Z"));
        int sebelum = SesiNasabah.TokenSesi.jumlahKonstruktor;

        Object hasil = baca(tulis(token), null);

        assertThat(hasil).isEqualTo(token);
        assertThat(SesiNasabah.TokenSesi.jumlahKonstruktor).isEqualTo(sebelum + 1);   // validasi ikut berjalan
    }

    @Test
    void filterDeserialisasiMenolakClassDiLuarDaftar() throws Exception {
        // izinkan yang disebut, tolak sisanya (!*). java.lang.Object wajib ada: ArrayList.readObject membuat
        // Object[] dan untuk array yang dicocokkan filter adalah tipe elemennya.
        ObjectInputFilter hanyaSesi = ObjectInputFilter.Config.createFilter(
                "id.playbook.roadmap.io.SesiNasabah;java.util.ArrayList;java.lang.Object;!*");

        SesiNasabah sesi = new SesiNasabah("CIF-001", "123456", List.of("1111111111"));
        assertThat(baca(tulis(sesi), hanyaSesi)).isInstanceOf(SesiNasabah.class);

        HashMap<String, String> kiriman = new HashMap<>();                         // anggap datang dari luar
        kiriman.put("x", "y");
        byte[] dariLuar = tulis(kiriman);
        assertThatThrownBy(() -> baca(dariLuar, hanyaSesi))
                .isInstanceOf(InvalidClassException.class)
                .hasMessageContaining("REJECTED");
    }
}`, 'java'),
        list([
          '`Serializable` hanya penanda. Tetapkan `serialVersionUID` sendiri; nilai yang dihitung otomatis berubah setiap kali class berubah dan menyebabkan `InvalidClassException` saat membaca data lama.',
          '`transient` dan field `static` tidak ditulis. `transient` bukan pengaman rahasia; rahasia seperti PIN sebaiknya tidak pernah berada di objek yang diserialisasi.',
          'Objek class biasa dibangun ulang **tanpa** memanggil konstruktornya, sehingga validasi di konstruktor terlewati. Record berbeda: ia dibangun ulang lewat konstruktor kanonik, jadi validasinya tetap berjalan.',
          'Deserialisasi data dari pihak yang tidak tepercaya bisa menjalankan kode di class-class yang kebetulan ada di classpath (gadget chain) dan sudah berkali-kali menjadi celah eksekusi kode jarak jauh. Hindari; pakai JSON atau Protobuf dengan skema eksplisit.',
          'Bila terpaksa, pasang `ObjectInputFilter` berupa daftar izin (allow-list). Daftar itu harus mencakup tipe internal yang dipakai koleksi: lab ini sempat gagal karena `ArrayList` membuat `Object[]`, dan untuk array yang dicocokkan filter adalah tipe elemennya (`java.lang.Object`).',
        ]),
        ...quiz([
          ['JR-28', 'Nama nasabah dari file CSV mitra tersimpan sebagai "JosÃ©". Apa yang terjadi dan bagaimana mencegahnya?', 'Byte UTF-8 dibaca dengan charset lain (ISO-8859-1 atau Windows-1252), sehingga satu karakter dua byte tampil sebagai dua karakter (mojibake). Sepakati charset di spesifikasi file, baca dengan charset yang disebutkan eksplisit, dan pilih API yang menolak byte tidak valid agar kesalahan ketahuan saat impor.'],
          ['JR-29', 'Mengapa `Files.readString` melempar MalformedInputException pada file Latin-1, sedangkan `InputStreamReader` dengan UTF-8 tidak melempar apa pun?', '`Files.readString` memakai decoder yang melaporkan input tidak valid sebagai exception. `InputStreamReader` dan `new String(bytes, charset)` mengganti byte tidak valid dengan karakter U+FFFD tanpa error, sehingga data rusak bisa lolos diam-diam.'],
          ['JR-30', 'Setelah `BufferedWriter.write(...)`, ukuran file masih 0 byte. Mengapa, dan kapan data benar-benar tertulis?', 'Data masih berada di buffer memori (default 8 KB). Data ditulis ke file saat `flush()` dipanggil, saat buffer penuh, atau saat writer ditutup. Selalu tutup writer dengan try-with-resources.'],
          ['JR-31', 'Mengapa deserialisasi Java dari sumber yang tidak tepercaya berbahaya, dan apa mitigasinya?', '`readObject` bisa membuat objek dari class mana pun di classpath dan menjalankan method khusus mereka, sehingga rangkaian class yang ada (gadget chain) bisa dipakai untuk eksekusi kode atau DoS. Konstruktor juga tidak dipanggil sehingga validasi terlewati. Hindari format ini untuk data luar; pakai JSON/Protobuf, atau pasang `ObjectInputFilter` berupa daftar izin.'],
        ]),
        ...practice('jr-io-charset-serialisasi', [
          'Tulis importer CSV mutasi yang gagal dengan jelas bila charset salah dan mencatat nomor baris bermasalah.',
          'Ubah satu penulisan file di proyekmu ke `Files.newBufferedWriter` di dalam try-with-resources.',
          'Cari pemakaian `ObjectInputStream` (termasuk di library cache atau sesi) dan pastikan ada filter atau gantilah formatnya.',
          'Salin file 1 GB dengan `FileChannel.transferTo` dan dengan loop baca/tulis 8 KB, lalu bandingkan waktunya.',
        ]),
        references(
          ['JEP 400: UTF-8 by Default', 'https://openjdk.org/jeps/400'],
          ['JEP 290: Filter Incoming Serialization Data', 'https://openjdk.org/jeps/290'],
          ['Javadoc java.nio.ByteBuffer', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html'],
          ['Java Object Serialization Specification', 'https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/index.html'],
        ),
      ],
    },
  },
  {
    after: 'jr-io-charset-serialisasi',
    module: {
      id: 'jr-regex-java-time',
      title: 'Regex & java.time untuk Perbankan: Validasi, Zona Waktu, Cut-off, Period vs Duration & Format',
      summary: 'Regex yang dikompilasi sekali, matches vs find, named group, jebakan split dan replaceAll, ReDoS; memilih tipe java.time, Clock untuk aturan cut-off, tiga zona Indonesia, plusMonths di akhir bulan, Period vs Duration, serta pola format dan parsing yang aman.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Med',
      blocks: [
        paragraph('[Java Intermediate](#java.java-intermediate-sampai-advanced) memperlihatkan `LocalDate`, `ZonedDateTime`, dan `Instant` sekilas; modul HackerRank DANA memakai `DateTimeFormatter` untuk timestamp SNAP. Modul ini membahas validasi teks dengan regex dan aturan waktu yang umum di perbankan: cut-off transfer, hari kerja, jatuh tempo bulanan, dan zona waktu. Kode ada di paket `waktu`.'),
        heading('Regex: compile sekali, pakai berkali-kali'),
        code('labs/java-backend/roadmap/.../waktu/PolaTransaksi.java', `package id.playbook.roadmap.waktu;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Pattern di-compile sekali (static final) lalu dipakai ulang; objek Pattern thread-safe, Matcher tidak. */
public final class PolaTransaksi {

    private static final Pattern NOMOR_REKENING = Pattern.compile("\\\\d{10}");
    private static final Pattern PONSEL = Pattern.compile("(?:\\\\+62|62|0)8[1-9]\\\\d{6,10}");
    private static final Pattern BERITA_TRANSFER =
            Pattern.compile("TRF (?<nominal>\\\\d{1,12}) KE (?<tujuan>\\\\d{10}) REF:(?<ref>[A-Z0-9]{6,12})");
    private static final Pattern NOMOR_KARTU = Pattern.compile("\\\\b(\\\\d{6})\\\\d{6}(\\\\d{4})\\\\b");

    private PolaTransaksi() {
    }

    public record Instruksi(BigDecimal nominal, String tujuan, String referensi) {
    }

    public static boolean rekeningValid(String nomor) {
        return NOMOR_REKENING.matcher(nomor).matches();          // matches: seluruh string harus cocok
    }

    public static boolean ponselValid(String nomor) {
        return PONSEL.matcher(nomor).matches();
    }

    public static Optional<Instruksi> baca(String berita) {
        Matcher m = BERITA_TRANSFER.matcher(berita);
        if (!m.find()) return Optional.empty();                  // find: cari di bagian mana pun
        return Optional.of(new Instruksi(new BigDecimal(m.group("nominal")), m.group("tujuan"), m.group("ref")));
    }

    public static String samarkanKartu(String teks) {
        return NOMOR_KARTU.matcher(teks).replaceAll("$1******$2");
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../waktu/RegexTest.java', `package id.playbook.roadmap.waktu;

import org.junit.jupiter.api.Test;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;

class RegexTest {

    @Test
    void matchesDanFindBerbeda() {
        assertThat(PolaTransaksi.rekeningValid("1234567890")).isTrue();
        assertThat(PolaTransaksi.rekeningValid("12345678901")).isFalse();      // 11 digit: matches gagal
        assertThat(Pattern.compile("\\\\d{10}").matcher("12345678901").find()).isTrue();   // find tetap ketemu
        assertThat(PolaTransaksi.ponselValid("+6281234567890")).isTrue();
        assertThat(PolaTransaksi.ponselValid("081234567")).isTrue();
        assertThat(PolaTransaksi.ponselValid("0712345678")).isFalse();
    }

    @Test
    void namedGroupUntukMembacaBeritaTransfer() {
        var instruksi = PolaTransaksi.baca("Mohon diproses: TRF 1500000 KE 1234567890 REF:INV2026A1").orElseThrow();
        assertThat(instruksi.nominal()).isEqualByComparingTo("1500000");
        assertThat(instruksi.tujuan()).isEqualTo("1234567890");
        assertThat(instruksi.referensi()).isEqualTo("INV2026A1");
        assertThat(PolaTransaksi.baca("TRF satu juta KE siti")).isEmpty();
    }

    @Test
    void replaceAllDenganBackreference() {
        assertThat(PolaTransaksi.samarkanKartu("kartu 4111111111111111 berhasil"))
                .isEqualTo("kartu 411111******1111 berhasil");
    }

    @Test
    void jebakanSplit() {
        assertThat("1.500.000".split(".")).isEmpty();                 // "." = sembarang karakter
        assertThat("1.500.000".split("\\\\.")).containsExactly("1", "500", "000");
        assertThat("1.500.000".split(Pattern.quote("."))).containsExactly("1", "500", "000");
        assertThat("A;B;;".split(";")).containsExactly("A", "B");      // string kosong di akhir dibuang
        assertThat("A;B;;".split(";", -1)).containsExactly("A", "B", "", "");
    }

    @Test
    void greedyDanReluctant() {
        String html = "<b>Rp</b> <b>50.000</b>";
        Matcher rakus = Pattern.compile("<b>(.*)</b>").matcher(html);
        Matcher hemat = Pattern.compile("<b>(.*?)</b>").matcher(html);
        assertThat(rakus.find()).isTrue();
        assertThat(rakus.group(1)).isEqualTo("Rp</b> <b>50.000");     // .* mengambil sebanyak mungkin
        assertThat(hemat.find()).isTrue();
        assertThat(hemat.group(1)).isEqualTo("Rp");                    // .*? sesedikit mungkin
    }

    @Test
    void replaceAllMenafsirkanDolarDiPengganti() {
        String templat = "Biaya: {biaya}";
        assertThat(templat.replace("{biaya}", "$5")).isEqualTo("Biaya: $5");              // replace: literal
        assertThat(templat.replaceAll("\\\\{biaya}", Matcher.quoteReplacement("$5"))).isEqualTo("Biaya: $5");
        // templat.replaceAll("\\\\{biaya}", "$5") -> IndexOutOfBoundsException: No group 5
    }
}`, 'java'),
        table(['Topik', 'Aturan'], [
          ['`matches` / `find` / `lookingAt`', 'Seluruh string harus cocok / cocok di bagian mana pun / cocok dari awal'],
          ['Group', '`(...)` bernomor mulai 1; `(?<nama>...)` dibaca dengan `group("nama")`; `(?:...)` tidak disimpan'],
          ['Kuantifier', '`*` `+` `?` `{m,n}` rakus (greedy); tambah `?` untuk reluctant (`.*?`); tambah `+` untuk possessive (`.*+`, tanpa backtracking)'],
          ['Biaya', '`String.matches`, `replaceAll`, dan `split` mengompilasi pola setiap kali dipanggil; di jalur panas simpan `Pattern` sebagai `static final`'],
          ['Thread safety', '`Pattern` aman dibagi antar thread; `Matcher` tidak, buat per pemakaian'],
          ['Karakter khusus', '`split` dan `replaceAll` menerima regex: titik ditulis `"\\\\."` atau `Pattern.quote(".")`; `$` dan backslash di string pengganti punya arti khusus, bungkus dengan `Matcher.quoteReplacement`'],
        ]),
        callout('warn', 'ReDoS: satu input bisa membuat CPU 100%', 'Pola dengan kuantifier bersarang seperti `(a+)+$` atau `(\\d+)*x` bisa mencoba jumlah kemungkinan yang tumbuh eksponensial terhadap panjang input yang hampir cocok. Satu request berisi beberapa puluh karakter cukup untuk menahan satu thread selama bermenit-menit. Batasi panjang input sebelum validasi regex, hindari kuantifier bersarang, dan pertimbangkan kuantifier possessive atau grup atomik `(?>...)`.'),
        heading('Memilih tipe java.time'),
        table(['Tipe', 'Isi', 'Pakai untuk'], [
          ['`Instant`', 'Titik waktu UTC', 'Timestamp transaksi, audit log, kolom `TIMESTAMP WITH TIME ZONE`'],
          ['`OffsetDateTime`', 'Tanggal-waktu + offset', 'API eksternal, misalnya timestamp SNAP `2026-12-01T15:00:00+07:00`'],
          ['`ZonedDateTime`', 'Tanggal-waktu + zona (aturan DST)', 'Aturan lokal: cut-off, jam operasional, jadwal di zona tertentu'],
          ['`LocalDate`', 'Tanggal saja', 'Tanggal lahir, tanggal efektif, jatuh tempo'],
          ['`LocalTime`', 'Jam saja', 'Jam cut-off, jam buka layanan'],
          ['`LocalDateTime`', 'Tanggal-waktu tanpa zona', 'Jarang tepat di backend: satu nilai bisa berarti waktu berbeda di server berbeda'],
          ['`Duration`', 'Detik dan nanodetik eksak', 'Timeout, SLA, selisih dua `Instant`'],
          ['`Period`', 'Tahun, bulan, hari kalender', 'Tenor kredit, masa berlaku kartu, jatuh tempo'],
        ]),
        heading('Cut-off transfer dengan Clock'),
        code('labs/java-backend/roadmap/.../waktu/JamOperasional.java', `package id.playbook.roadmap.waktu;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Set;

/**
 * Tanggal efektif transfer: sebelum cut-off di hari kerja berlaku hari ini, selain itu hari kerja berikutnya.
 * Jam cut-off dan daftar libur di sini contoh. Clock disuntikkan supaya bisa diuji dan tidak bergantung zona server.
 */
public final class JamOperasional {

    public static final ZoneId WIB = ZoneId.of("Asia/Jakarta");
    private static final LocalTime CUTOFF = LocalTime.of(15, 0);

    private final Clock clock;
    private final Set<LocalDate> libur;

    public JamOperasional(Clock clock, Set<LocalDate> libur) {
        this.clock = clock;
        this.libur = Set.copyOf(libur);
    }

    public boolean hariKerja(LocalDate tanggal) {
        DayOfWeek hari = tanggal.getDayOfWeek();
        return hari != DayOfWeek.SATURDAY && hari != DayOfWeek.SUNDAY && !libur.contains(tanggal);
    }

    public LocalDate hariKerjaBerikutnya(LocalDate tanggal) {
        LocalDate t = tanggal.plusDays(1);
        while (!hariKerja(t)) t = t.plusDays(1);
        return t;
    }

    public LocalDate tanggalEfektif() {
        ZonedDateTime sekarang = ZonedDateTime.now(clock.withZone(WIB));   // selalu dihitung di WIB
        LocalDate hariIni = sekarang.toLocalDate();
        if (hariKerja(hariIni) && sekarang.toLocalTime().isBefore(CUTOFF)) return hariIni;
        return hariKerjaBerikutnya(hariIni);
    }
}`, 'java'),
        paragraph('Logika bisnis tidak boleh memanggil `LocalDate.now()` tanpa argumen. Nilainya bergantung pada jam dan zona server, sehingga hasilnya berbeda antara laptop (WIB) dan pod Kubernetes (UTC) serta tidak bisa diuji pada jam tertentu. Suntikkan `Clock`; di Spring cukup daftarkan bean `Clock.system(ZoneId.of("Asia/Jakarta"))`, dan di test pakai `Clock.fixed(...)`.'),
        code('labs/java-backend/roadmap/.../waktu/JavaTimeTest.java', `package id.playbook.roadmap.waktu;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JavaTimeTest {

    private static JamOperasional pada(String instantUtc) {
        Clock jamServerUtc = Clock.fixed(Instant.parse(instantUtc), ZoneOffset.UTC);   // server di zona UTC
        return new JamOperasional(jamServerUtc, Set.of(LocalDate.of(2026, 12, 25)));    // libur contoh
    }

    @Test
    void cutOffDihitungDiWibWalauServerUtc() {
        assertThat(pada("2026-12-01T07:59:00Z").tanggalEfektif()).isEqualTo("2026-12-01");   // 14.59 WIB Selasa
        assertThat(pada("2026-12-01T08:00:00Z").tanggalEfektif()).isEqualTo("2026-12-02");   // 15.00 WIB
        assertThat(pada("2026-12-04T09:00:00Z").tanggalEfektif()).isEqualTo("2026-12-07");   // Jumat sore -> Senin
        assertThat(pada("2026-12-24T09:00:00Z").tanggalEfektif()).isEqualTo("2026-12-28");   // 25 libur, lalu akhir pekan
        assertThat(pada("2026-11-30T20:00:00Z").tanggalEfektif()).isEqualTo("2026-12-01");   // 03.00 WIB tgl 1
    }

    @Test
    void satuInstantTigaZonaIndonesia() {
        Instant t = Instant.parse("2026-12-01T08:00:00Z");
        assertThat(t.atZone(ZoneId.of("Asia/Jakarta")).toLocalTime()).hasToString("15:00");    // WIB  +07
        assertThat(t.atZone(ZoneId.of("Asia/Makassar")).toLocalTime()).hasToString("16:00");   // WITA +08
        assertThat(t.atZone(ZoneId.of("Asia/Jayapura")).toLocalTime()).hasToString("17:00");   // WIT  +09
        assertThat(OffsetDateTime.parse("2026-12-01T15:00:00+07:00").toInstant()).isEqualTo(t);
    }

    @Test
    void localDateTimeTidakPunyaZonaSehinggaAmbigu() {
        LocalDateTime tanpaZona = LocalDateTime.parse("2026-12-01T15:00");
        Instant bilaWib = tanpaZona.atZone(ZoneId.of("Asia/Jakarta")).toInstant();
        Instant bilaUtc = tanpaZona.atZone(ZoneOffset.UTC).toInstant();
        assertThat(Duration.between(bilaWib, bilaUtc)).isEqualTo(Duration.ofHours(7));   // beda 7 jam
    }

    @Test
    void plusMonthsMenjepitKeAkhirBulan() {
        LocalDate akad = LocalDate.of(2026, 1, 31);
        assertThat(akad.plusMonths(1)).isEqualTo("2026-02-28");
        assertThat(akad.plusMonths(1).plusMonths(1)).isEqualTo("2026-03-28");   // tanggal 31 hilang
        assertThat(akad.plusMonths(2)).isEqualTo("2026-03-31");                 // hitung dari tanggal akad
        assertThat(Period.between(akad, LocalDate.of(2026, 3, 1))).isEqualTo(Period.of(0, 1, 1));
        assertThat(ChronoUnit.DAYS.between(akad, LocalDate.of(2026, 3, 1))).isEqualTo(29);
    }

    @Test
    void periodKalenderDurationWaktuEksak() {
        ZoneId newYork = ZoneId.of("America/New_York");               // 8 Maret 2026: jam dimajukan (DST)
        ZonedDateTime sabtu = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, newYork);
        ZonedDateTime plusDuration = sabtu.plus(Duration.ofDays(1));   // tepat 24 jam
        ZonedDateTime plusPeriod = sabtu.plus(Period.ofDays(1));       // "besok, jam yang sama"
        assertThat(plusDuration.toLocalDateTime()).isEqualTo("2026-03-08T13:00");
        assertThat(plusPeriod.toLocalDateTime()).isEqualTo("2026-03-08T12:00");
        assertThat(Duration.between(sabtu, plusPeriod)).isEqualTo(Duration.ofHours(23));
        assertThat(Duration.ofMinutes(90)).hasToString("PT1H30M");
    }

    @Test
    void formatTanggalIndonesia() {
        Locale id = Locale.of("id", "ID");
        LocalDate tgl = LocalDate.of(2026, 12, 1);
        assertThat(DateTimeFormatter.ofPattern("EEEE, d MMMM uuuu", id).format(tgl)).isEqualTo("Selasa, 1 Desember 2026");
        assertThat(DateTimeFormatter.ofPattern("dd MMM uuuu", id).format(tgl)).isEqualTo("01 Des 2026");
        assertThat(DateTimeFormatter.ISO_LOCAL_DATE.format(tgl)).isEqualTo("2026-12-01");
    }

    @Test
    void jebakanPolaYyyyDanResolverSmart() {
        LocalDate akhirTahun = LocalDate.of(2026, 12, 28);
        assertThat(DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US).format(akhirTahun)).isEqualTo("2027-12-28");
        assertThat(DateTimeFormatter.ofPattern("uuuu-MM-dd", Locale.US).format(akhirTahun)).isEqualTo("2026-12-28");

        DateTimeFormatter longgar = DateTimeFormatter.ofPattern("dd/MM/uuuu");     // default ResolverStyle.SMART
        assertThat(LocalDate.parse("31/02/2026", longgar)).isEqualTo("2026-02-28"); // diperbaiki diam-diam
        DateTimeFormatter ketat = longgar.withResolverStyle(ResolverStyle.STRICT);
        assertThatThrownBy(() -> LocalDate.parse("31/02/2026", ketat)).isInstanceOf(DateTimeParseException.class);
        DateTimeFormatter ketatYyyy = DateTimeFormatter.ofPattern("dd/MM/yyyy").withResolverStyle(ResolverStyle.STRICT);
        assertThatThrownBy(() -> LocalDate.parse("01/12/2026", ketatYyyy))         // yyyy = year-of-era, butuh era
                .isInstanceOf(DateTimeParseException.class);
    }
}`, 'java'),
        heading('Bulan, Period, dan Duration'),
        list([
          '`plusMonths` menjepit ke akhir bulan: 31 Januari + 1 bulan = 28 Februari. Bila dijalankan berantai bulan demi bulan, tanggal 31 tidak pernah kembali (28 Maret, bukan 31 Maret). Hitung setiap jatuh tempo dari tanggal akad: `akad.plusMonths(n)`.',
          '`Period.between` menghitung tahun-bulan-hari kalender (`P1M1D`), sedangkan `ChronoUnit.DAYS.between` menghitung jumlah hari (29).',
          '`Duration.ofDays(1)` selalu 24 jam; `Period.ofDays(1)` berarti "besok di jam yang sama". Di zona dengan DST keduanya berbeda: hari pergantian jam di New York hanya 23 jam. Indonesia tidak memakai DST, tetapi transaksi lintas negara tetap melewati zona yang memakainya.',
          'Indonesia punya tiga zona: `Asia/Jakarta` (WIB, +07), `Asia/Makassar` (WITA, +08), dan `Asia/Jayapura` (WIT, +09). Simpan `Instant` dan konversi saat ditampilkan.',
        ]),
        heading('Format dan parsing'),
        table(['Huruf pola', 'Arti', 'Jebakan'], [
          ['`uuuu`', 'Tahun', 'Aman untuk parsing STRICT'],
          ['`yyyy`', 'Tahun dalam era', 'Dengan `ResolverStyle.STRICT` butuh era (`G`); tanpa itu parsing gagal'],
          ['`YYYY`', 'Tahun berbasis minggu', '28 Desember 2026 menjadi "2027" pada locale yang minggunya dimulai Minggu'],
          ['`MM` / `mm`', 'Bulan / menit', 'Tertukar menghasilkan tanggal yang tampak benar tetapi salah'],
          ['`HH` / `hh`', 'Jam 0–23 / jam 1–12', '`hh` tanpa penanda AM/PM membuat 15.00 tampil sebagai 03'],
          ['`EEEE`, `MMMM` dengan `Locale.of("id", "ID")`', 'Nama hari dan bulan', '`Selasa, 1 Desember 2026`'],
        ]),
        paragraph('Resolver default `SMART` diam-diam memperbaiki tanggal mustahil: `31/02/2026` menjadi 28 Februari. Untuk input dari luar, pakai `withResolverStyle(ResolverStyle.STRICT)` bersama `uuuu`. `DateTimeFormatter` immutable dan thread-safe, sehingga aman disimpan sebagai konstanta (berbeda dengan `SimpleDateFormat`). Untuk JDBC, pakai `rs.getObject(kolom, OffsetDateTime.class)` (JDBC 4.2); untuk JSON, modul `jackson-datatype-jsr310`.'),
        ...quiz([
          ['JR-32', 'Server berjalan di UTC, tetapi aturan cut-off transfer adalah pukul 15.00 WIB. Bagaimana menulis logikanya agar benar dan bisa diuji?', 'Suntikkan `Clock` ke komponen, ubah waktu sekarang ke `ZonedDateTime` di `Asia/Jakarta`, lalu bandingkan `toLocalTime()` dengan jam cut-off. Test memakai `Clock.fixed(...)` untuk waktu tepat sebelum dan sesudah cut-off, akhir pekan, dan hari libur.'],
          ['JR-33', 'Jatuh tempo cicilan dihitung dengan `tanggal = tanggal.plusMonths(1)` setiap bulan, mulai dari akad 31 Januari. Apa masalahnya?', '`plusMonths` menjepit ke hari terakhir bulan pendek: 31 Januari menjadi 28 Februari, lalu 28 Maret, dan seterusnya, sehingga tanggal 31 tidak pernah kembali. Hitung setiap jatuh tempo dari tanggal akad, `akad.plusMonths(n)`.'],
          ['JR-34', 'Laporan akhir tahun menampilkan tanggal 28 Desember 2026 sebagai 2027-12-28. Apa penyebabnya?', 'Pola format memakai `YYYY` (tahun berbasis minggu), bukan `uuuu`/`yyyy`. Hari-hari terakhir Desember bisa termasuk minggu pertama tahun berikutnya, tergantung aturan minggu locale-nya.'],
          ['JR-35', 'Mengapa `"1.500.000".split(".")` menghasilkan array kosong?', '`split` menerima regex, dan `.` berarti karakter apa saja. Semua karakter menjadi pemisah, sehingga hasilnya string kosong, dan string kosong di akhir dibuang. Pakai `split("\\\\.")` atau `split(Pattern.quote("."))`.'],
        ]),
        ...practice('jr-regex-java-time', [
          'Tulis kalkulator tanggal efektif dengan `Clock` dan daftar libur, lalu uji Jumat sore, hari libur nasional, dan pergantian tahun.',
          'Buat jadwal cicilan 12 bulan dari akad tanggal 31 dan pastikan setiap tanggal mengikuti akad.',
          'Cari pola `YYYY`, `hh`, dan `mm` yang salah tempat di proyekmu.',
          'Batasi panjang input sebelum validasi regex di endpoint publik dan ukur waktu terburuknya.',
        ]),
        references(
          ['Javadoc java.time', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html'],
          ['Javadoc DateTimeFormatter: Patterns for Formatting and Parsing', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/format/DateTimeFormatter.html'],
          ['Javadoc java.util.regex.Pattern', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html'],
          ['OWASP: Regular expression Denial of Service (ReDoS)', 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS'],
        ),
      ],
    },
  },
  {
    after: 'collectors-operasi-stream-lanjutan-36-50',
    module: {
      id: 'jr-lambda-stream-lanjutan',
      title: 'Lambda & Stream Lanjutan: Capture, Method Reference, Urutan Eksekusi, Collector & Parallel Stream',
      summary: 'Aturan effectively final, empat jenis method reference dan kapan penerimanya dievaluasi, aliran elemen di pipeline dan operasi stateful, count() yang melewati peek, collector lanjutan, serta kapan parallel stream membantu atau merusak.',
      track: FUNC, ...src, duration: '2 jam', level: 'Med',
      blocks: [
        paragraph('Track ini sudah berisi 50 contoh lambda, stream, dan collector, serta konsep functional interface. [5 API Backend yang Sering Disalahpakai](#java.java-lima-api-backend) membahas jebakan Stream di produksi: `toList()` yang immutable, stream yang hanya bisa dipakai sekali, sifat malas dan berhenti lebih awal, serta `summingDouble` untuk uang. Modul ini membahas aturan dan perilaku yang tidak terlihat dari contoh-contoh itu. Kode ada di paket `stream`.'),
        heading('Capture dan effectively final'),
        code('labs/java-backend/roadmap/.../stream/LambdaTest.java', `package id.playbook.roadmap.stream;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LambdaTest {

    record Mutasi(String id, BigDecimal nominal) {
        Mutasi(String id) {
            this(id, BigDecimal.ZERO);
        }
    }

    @Test
    void lambdaHanyaBolehMenangkapVariabelEffectivelyFinal() {
        BigDecimal biaya = new BigDecimal("2500");              // tidak pernah diubah: effectively final
        Function<BigDecimal, BigDecimal> denganBiaya = n -> n.add(biaya);
        // biaya = BigDecimal.ONE;    // bila baris ini ada, lambda di atas error: "must be final or effectively final"
        assertThat(denganBiaya.apply(new BigDecimal("50000"))).isEqualByComparingTo("52500");

        List<Supplier<String>> tunda = new ArrayList<>();
        for (String id : List.of("TRX-1", "TRX-2")) {
            tunda.add(() -> id);                                // for-each: variabel baru per iterasi, aman
        }
        for (int i = 0; i < 2; i++) {
            int salinan = i;                                    // for klasik: i berubah, wajib disalin
            tunda.add(() -> "urutan " + salinan);
        }
        assertThat(tunda).extracting(Supplier::get).containsExactly("TRX-1", "TRX-2", "urutan 0", "urutan 1");
    }

    @Test
    void akalAkalanArraySatuElemenBukanSolusi() {
        List<BigDecimal> nominal = List.of(new BigDecimal("100"), new BigDecimal("250"));
        BigDecimal[] total = {BigDecimal.ZERO};                 // lolos compiler, tetapi state bersama: rawan di paralel
        nominal.forEach(n -> total[0] = total[0].add(n));
        BigDecimal benar = nominal.stream().reduce(BigDecimal.ZERO, BigDecimal::add);   // tanpa state luar
        assertThat(total[0]).isEqualByComparingTo(benar).isEqualByComparingTo("350");
    }

    @Test
    void empatJenisMethodReference() {
        Function<String, Integer> statik = Integer::parseInt;              // ClassName::staticMethod
        String awalan = "REK-";
        Function<String, Boolean> terikat = awalan::equals;                // objek::method (penerima tetap)
        UnaryOperator<String> tidakTerikat = String::toUpperCase;          // ClassName::instanceMethod (penerima = argumen pertama)
        BiFunction<String, BigDecimal, Mutasi> konstruktor = Mutasi::new;  // ClassName::new (overload dipilih dari tipe target)
        Function<String, Mutasi> konstruktorLain = Mutasi::new;

        assertThat(statik.apply("150000")).isEqualTo(150_000);
        assertThat(terikat.apply("REK-")).isTrue();
        assertThat(tidakTerikat.apply("trx")).isEqualTo("TRX");
        assertThat(konstruktor.apply("TRX-9", BigDecimal.TEN).nominal()).isEqualByComparingTo("10");
        assertThat(konstruktorLain.apply("TRX-10").nominal()).isEqualByComparingTo("0");
    }

    @Test
    void penerimaMethodReferenceDievaluasiSaatDibuat() {
        String pemformat = null;
        assertThatThrownBy(() -> {
            Supplier<Integer> ref = pemformat::length;          // NPE SAAT DIBUAT, bukan saat dipanggil
        }).isInstanceOf(NullPointerException.class);
        Supplier<Integer> lambda = () -> pemformat.length();    // lambda: NPE baru saat get()
        assertThatThrownBy(lambda::get).isInstanceOf(NullPointerException.class);
    }
}`, 'java'),
        list([
          'Lambda dan anonymous class hanya boleh membaca variabel lokal yang **effectively final**: tidak pernah diubah setelah diinisialisasi, walaupun tidak ditulis `final`. Alasannya, lambda menyimpan **salinan** nilai variabel dan bisa dijalankan di thread lain setelah method selesai.',
          'Field objek (`this.x`) boleh diubah dari lambda karena yang ditangkap adalah `this`. Itu justru lebih berbahaya di kode paralel karena state bersama tidak dilindungi.',
          'Variabel for-each adalah variabel baru per iterasi sehingga aman ditangkap; indeks `for (int i ...)` tidak, jadi salin dulu ke variabel lokal.',
          'Akal-akalan array satu elemen atau `AtomicInteger` sebagai akumulator lolos compiler, tetapi menyembunyikan state bersama. Pakai `reduce`, `sum`, atau collector.',
        ]),
        table(['Jenis method reference', 'Bentuk', 'Lambda setara'], [
          ['Static', '`Integer::parseInt`', '`s -> Integer.parseInt(s)`'],
          ['Instance, penerima terikat', '`awalan::equals`', '`s -> awalan.equals(s)`, tetapi `awalan` dievaluasi saat referensi **dibuat**'],
          ['Instance, penerima tidak terikat', '`String::toUpperCase`', '`s -> s.toUpperCase()`'],
          ['Konstruktor', '`Mutasi::new`, `ArrayList::new`', '`(id, n) -> new Mutasi(id, n)`; overload dipilih dari tipe target'],
        ]),
        heading('Urutan eksekusi di pipeline'),
        code('labs/java-backend/roadmap/.../stream/StreamLanjutanTest.java', `package id.playbook.roadmap.stream;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

class StreamLanjutanTest {

    record Transaksi(String rekening, String kanal, BigDecimal nominal) {
    }

    static final List<Transaksi> DATA = List.of(
            new Transaksi("1111111111", "MOBILE", new BigDecimal("50000")),
            new Transaksi("2222222222", "ATM", new BigDecimal("300000")),
            new Transaksi("1111111111", "ATM", new BigDecimal("100000")),
            new Transaksi("3333333333", "MOBILE", new BigDecimal("2500000")));

    @Test
    void elemenMengalirSatuPerSatuMelewatiSeluruhPipeline() {
        List<String> log = new ArrayList<>();
        List<String> hasil = Stream.of("A", "B", "C")
                .filter(s -> { log.add("filter " + s); return !s.equals("B"); })
                .map(s -> { log.add("map " + s); return s.toLowerCase(); })
                .toList();
        assertThat(hasil).containsExactly("a", "c");
        assertThat(log).containsExactly("filter A", "map A", "filter B", "filter C", "map C");   // vertikal, bukan per tahap
    }

    @Test
    void sortedAdalahPenghalangYangMenampungSemuaElemen() {
        List<String> log = new ArrayList<>();
        Stream.of("C", "A", "B")
                .peek(s -> log.add("masuk " + s))
                .sorted()                                       // stateful: harus melihat semua elemen dulu
                .forEach(s -> log.add("keluar " + s));
        assertThat(log).containsExactly("masuk C", "masuk A", "masuk B", "keluar A", "keluar B", "keluar C");
    }

    @Test
    void countBolehMelewatiPipelineBilaUkuranSumberDiketahui() {
        List<String> log = new ArrayList<>();
        long jumlah = List.of("TRX-1", "TRX-2", "TRX-3").stream().peek(log::add).count();
        assertThat(jumlah).isEqualTo(3);
        assertThat(log).isEmpty();                              // peek tidak pernah dijalankan (sejak Java 9)
        long setelahFilter = List.of("TRX-1", "TRX-2", "TRX-3").stream().peek(log::add).filter(s -> !s.endsWith("2")).count();
        assertThat(setelahFilter).isEqualTo(2);
        assertThat(log).hasSize(3);                             // filter membuat ukuran tidak pasti: elemen ditelusuri
    }

    @Test
    void toMapGagalSaatKeyGanda() {
        assertThatThrownBy(() -> DATA.stream().collect(Collectors.toMap(Transaksi::rekening, Transaksi::nominal)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Duplicate key 1111111111");
        Map<String, BigDecimal> totalPerRekening = DATA.stream()
                .collect(Collectors.toMap(Transaksi::rekening, Transaksi::nominal, BigDecimal::add, TreeMap::new));
        assertThat(totalPerRekening).containsExactly(
                Map.entry("1111111111", new BigDecimal("150000")),
                Map.entry("2222222222", new BigDecimal("300000")),
                Map.entry("3333333333", new BigDecimal("2500000")));
    }

    @Test
    void groupingByDenganDownstreamDanTeeing() {
        Map<String, BigDecimal> totalPerKanal = DATA.stream().collect(Collectors.groupingBy(
                Transaksi::kanal, TreeMap::new,
                Collectors.reducing(BigDecimal.ZERO, Transaksi::nominal, BigDecimal::add)));
        assertThat(totalPerKanal).containsExactly(
                Map.entry("ATM", new BigDecimal("400000")), Map.entry("MOBILE", new BigDecimal("2550000")));

        Map<String, Set<String>> rekeningPerKanal = DATA.stream().collect(Collectors.groupingBy(
                Transaksi::kanal, Collectors.mapping(Transaksi::rekening, Collectors.toSet())));
        assertThat(rekeningPerKanal.get("ATM")).containsExactlyInAnyOrder("1111111111", "2222222222");

        String ringkasan = DATA.stream().map(Transaksi::nominal).collect(Collectors.teeing(   // Java 12
                Collectors.reducing(BigDecimal.ZERO, BigDecimal::add),
                Collectors.counting(),
                (total, jumlah) -> total + " dari " + jumlah + " transaksi"));
        assertThat(ringkasan).isEqualTo("2950000 dari 4 transaksi");

        Map<Boolean, Long> besarKecil = DATA.stream().collect(Collectors.partitioningBy(
                t -> t.nominal().compareTo(new BigDecimal("1000000")) >= 0, Collectors.counting()));
        assertThat(besarKecil).containsEntry(true, 1L).containsEntry(false, 3L);

        List<String> tidakBisaDiubah = DATA.stream().map(Transaksi::kanal).distinct()
                .collect(Collectors.collectingAndThen(Collectors.toList(), Collections::unmodifiableList));
        assertThatThrownBy(() -> tidakBisaDiubah.add("TELLER")).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void parallelBenarUntukOperasiAsosiatifTanpaState() {
        long seri = LongStream.rangeClosed(1, 2_000_000).sum();
        long paralel = LongStream.rangeClosed(1, 2_000_000).parallel().sum();
        assertThat(paralel).isEqualTo(seri);

        Set<String> namaThread = ConcurrentHashMap.newKeySet();
        IntStream.range(0, 50_000).parallel().forEach(i -> namaThread.add(Thread.currentThread().getName()));
        String pemanggil = Thread.currentThread().getName();
        assertThat(namaThread).allMatch(n -> n.equals(pemanggil) || n.startsWith("ForkJoinPool.commonPool-worker-"));
    }

    @Test
    void parallelSalahUntukReduceYangTidakAsosiatifAtauIdentitasPalsu() {
        assumeTrue(ForkJoinPool.getCommonPoolParallelism() > 1, "butuh lebih dari 1 core");
        int seri = IntStream.rangeClosed(1, 1_000).reduce(0, (a, b) -> a - b);
        int paralel = IntStream.rangeClosed(1, 1_000).parallel().reduce(0, (a, b) -> a - b);
        assertThat(seri).isEqualTo(-500_500);
        assertThat(paralel).isNotEqualTo(seri);                 // pengurangan tidak asosiatif

        int identitasSalah = IntStream.rangeClosed(1, 1_000).parallel().reduce(10, Integer::sum);
        assertThat(identitasSalah).isGreaterThan(500_500 + 10);   // 10 ditambahkan sekali per potongan
    }
}`, 'java'),
        list([
          'Elemen mengalir **satu per satu** melewati seluruh pipeline (`filter A, map A, filter B, ...`), bukan tahap demi tahap. Inilah yang memungkinkan `findFirst` dan `limit` berhenti lebih awal.',
          'Operasi stateful (`sorted`, `distinct`) harus menampung semua elemen sebelum meneruskan satu pun; di stream tak hingga, `sorted` tidak pernah selesai.',
          'Sejak Java 9, `count()` boleh menghitung langsung dari ukuran sumber tanpa menjalankan pipeline. Di test, `peek` sama sekali tidak dijalankan sampai ada `filter` yang membuat ukuran tidak pasti. `peek` hanya untuk debugging; jangan taruh logika bisnis di sana.',
        ]),
        heading('Collector lanjutan'),
        table(['Kebutuhan', 'Collector'], [
          ['Map dengan key ganda', '`toMap(key, value, fungsiGabung, TreeMap::new)`; tanpa fungsi gabung, key ganda melempar `IllegalStateException`'],
          ['Total `BigDecimal` per kelompok', '`groupingBy(key, TreeMap::new, reducing(BigDecimal.ZERO, nilai, BigDecimal::add))`'],
          ['Kumpulan nilai unik per kelompok', '`groupingBy(key, mapping(nilai, toSet()))`'],
          ['Dua kelompok berdasarkan kondisi', '`partitioningBy(predikat, downstream)`'],
          ['Dua agregasi sekaligus lalu digabung', '`teeing(collector1, collector2, penggabung)` (Java 12)'],
          ['Ubah hasil akhir', '`collectingAndThen(toList(), Collections::unmodifiableList)`'],
        ]),
        heading('Parallel stream'),
        table(['Cenderung membantu', 'Cenderung merugikan'], [
          ['Data besar (puluhan ribu elemen ke atas) dan kerja CPU per elemen cukup berat', 'Data kecil: biaya membagi dan menggabung lebih besar dari kerjanya'],
          ['Sumber mudah dibagi: `ArrayList`, array, `IntStream.range`', 'Sumber sulit dibagi: `LinkedList`, `Stream.iterate`, I/O'],
          ['Operasi stateless dan asosiatif (`sum`, `max`, `reduce` dengan identitas sejati)', 'Operasi tidak asosiatif atau identitas palsu: hasil berubah (lihat test)'],
          ['Tanpa state bersama yang diubah', 'Menulis ke `ArrayList`/`HashMap` biasa dari `forEach`: data hilang atau exception'],
          ['Urutan tidak penting (`findAny`, `forEach`)', 'Butuh urutan (`forEachOrdered`, `findFirst`, `limit`): paralelisme berkurang'],
        ]),
        callout('warn', 'Parallel stream memakai ForkJoinPool.commonPool', 'Pool itu berukuran sekitar jumlah core dan dipakai bersama oleh semua parallel stream dan `CompletableFuture` tanpa executor di seluruh aplikasi. Panggilan database atau HTTP di dalam `parallelStream()` menahan thread pool itu dan memperlambat bagian aplikasi lain. Untuk I/O, pakai executor virtual thread.'),
        ...quiz([
          ['JR-67', 'Mengapa `int total = 0; list.forEach(x -> total += x);` tidak bisa dikompilasi, dan apa penggantinya yang benar?', 'Lambda hanya boleh menangkap variabel lokal yang effectively final, sedangkan `total` diubah. Pakai operasi stream yang menghasilkan nilai: `list.stream().mapToInt(Integer::intValue).sum()` atau `reduce`. Hindari akumulator array atau `AtomicInteger` yang hanya menyembunyikan state bersama.'],
          ['JR-68', 'Apa beda `pemformat::length` dan `() -> pemformat.length()` ketika `pemformat` bernilai null?', 'Method reference dengan penerima terikat mengevaluasi penerimanya saat referensi dibuat, sehingga NPE terjadi seketika di baris pembuatan. Lambda baru mengevaluasi `pemformat` saat dipanggil, sehingga NPE terjadi di pemanggilan `get()`.'],
          ['JR-69', 'Pipeline `filter` lalu `map` pada tiga elemen mencatat log "filter A, map A, filter B, filter C, map C". Apa yang ditunjukkan urutan itu, dan operasi mana yang mengubahnya?', 'Elemen mengalir satu per satu melewati seluruh pipeline, tidak tahap demi tahap. Operasi stateful seperti `sorted` dan `distinct` menjadi penghalang: semua elemen diproses sampai titik itu sebelum ada yang diteruskan.'],
          ['JR-70', 'Kapan parallel stream cenderung membantu, dan kapan merugikan?', 'Membantu untuk data besar dengan kerja CPU per elemen, sumber yang mudah dibagi, operasi stateless dan asosiatif, tanpa state bersama. Merugikan untuk data kecil, operasi I/O (memakai commonPool bersama), operasi yang butuh urutan, sumber sulit dibagi, dan kode yang mengubah state bersama.'],
          ['JR-71', '`Collectors.toMap(Transaksi::rekening, Transaksi::nominal)` melempar IllegalStateException "Duplicate key". Bagaimana menjumlahkan nominal per rekening dengan key terurut?', 'Beri fungsi gabung dan pabrik map: `toMap(Transaksi::rekening, Transaksi::nominal, BigDecimal::add, TreeMap::new)`. Alternatifnya `groupingBy(Transaksi::rekening, TreeMap::new, reducing(BigDecimal.ZERO, Transaksi::nominal, BigDecimal::add))`.'],
        ]),
        ...practice('jr-lambda-stream-lanjutan', [
          'Ganti satu loop akumulasi `BigDecimal` di proyekmu dengan `groupingBy` + `reducing`.',
          'Tulis test yang membuktikan `count()` tidak menjalankan `peek` pada sumber berukuran pasti, lalu ubah sumbernya.',
          'Ukur `LongStream.rangeClosed(1, N).parallel().sum()` dan versi sekuensialnya untuk N = 1.000, 1.000.000, dan 100.000.000.',
          'Cari `parallelStream()` yang memanggil database atau HTTP di proyekmu dan ganti dengan executor virtual thread.',
        ]),
        references(
          ['Javadoc java.util.stream (Parallelism, Non-interference, Stateless behaviors)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html'],
          ['Javadoc Collectors', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html'],
          ['JLS §15.13 Method Reference Expressions', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13'],
          ['JLS §15.27.2 Lambda Body', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2'],
        ),
      ],
    },
  },
];
