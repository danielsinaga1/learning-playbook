package id.playbook.roadmap.oop;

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
}
