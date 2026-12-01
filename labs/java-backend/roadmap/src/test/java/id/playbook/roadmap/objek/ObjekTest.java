package id.playbook.roadmap.objek;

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
}
