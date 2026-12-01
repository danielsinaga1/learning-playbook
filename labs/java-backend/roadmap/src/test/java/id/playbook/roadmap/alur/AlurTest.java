package id.playbook.roadmap.alur;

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
}
