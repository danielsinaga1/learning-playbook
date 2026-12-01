package id.playbook.roadmap.koleksi;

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
}
