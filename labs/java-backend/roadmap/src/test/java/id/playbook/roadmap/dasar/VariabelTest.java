package id.playbook.roadmap.dasar;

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
}
