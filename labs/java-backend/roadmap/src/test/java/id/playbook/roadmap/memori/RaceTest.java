package id.playbook.roadmap.memori;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;

import static id.playbook.roadmap.UjiThread.tunggu;
import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(60)
class RaceTest {

    @Test
    void setoranHilangSaatDuaThreadMembacaSaldoYangSama() throws InterruptedException {
        RekeningRapuh rekening = new RekeningRapuh(0);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        Thread a = Thread.ofPlatform().start(() -> rekening.setor(100, () -> {
            aDiCelah.countDown();                       // A sudah membaca saldo 0
            tunggu(bSelesai);
        }));
        tunggu(aDiCelah);
        Thread b = Thread.ofPlatform().start(() -> rekening.setor(100, () -> { }));
        b.join();
        assertThat(rekening.saldo()).isEqualTo(100);
        bSelesai.countDown();
        a.join();
        assertThat(rekening.saldo()).isEqualTo(100);    // seharusnya 200: setoran B tertimpa tulisan A
    }

    @Test
    void cekLaluBertindakMembuatSaldoNegatif() throws InterruptedException {
        RekeningRapuh rekening = new RekeningRapuh(100);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean aBerhasil = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(rekening.tarik(100, () -> {
            aDiCelah.countDown();                       // A sudah lolos cek saldo >= 100
            tunggu(bSelesai);
        })));
        tunggu(aDiCelah);
        Thread b = Thread.ofPlatform().start(() -> rekening.tarik(100, () -> { }));
        b.join();
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isTrue();
        assertThat(rekening.saldo()).isEqualTo(-100);   // dua penarikan 100 dari saldo 100
    }

    @Test
    void synchronizedMembuatThreadKeduaMenungguDiLuarCelah() throws InterruptedException {
        RekeningAman rekening = new RekeningAman(100);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        Thread[] b = new Thread[1];
        AtomicBoolean aBerhasil = new AtomicBoolean();
        AtomicBoolean bBerhasil = new AtomicBoolean();
        AtomicBoolean bTerlihatBlocked = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(rekening.tarik(100, () -> {
            aDiCelah.countDown();
            try {
                b[0] = Thread.ofPlatform().unstarted(() -> bBerhasil.set(rekening.tarik(100, () -> { })));
                b[0].start();
                tungguStatus(b[0], Thread.State.BLOCKED);    // B tertahan di pintu monitor
                bTerlihatBlocked.set(true);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        })));
        a.join();
        b[0].join();
        assertThat(bTerlihatBlocked).isTrue();
        assertThat(aBerhasil).isTrue();
        assertThat(bBerhasil).isFalse();                 // B masuk setelah A selesai dan melihat saldo 0
        assertThat(rekening.saldo()).isZero();
    }

    @Test
    void synchronizedDanAtomicTidakKehilanganUpdate() throws InterruptedException {
        assertThat(Penghitung.hitung(Penghitung.Cara.SYNCHRONIZED, 4, 250_000)).isEqualTo(1_000_000);
        assertThat(Penghitung.hitung(Penghitung.Cara.ATOMIC, 4, 250_000)).isEqualTo(1_000_000);
    }

    @Test
    void volatileTidakMembuatIncrementAtomik() throws InterruptedException {
        assumeTrue(Runtime.getRuntime().availableProcessors() >= 2, "butuh minimal 2 core agar thread benar-benar paralel");
        long terbaik = Long.MAX_VALUE;
        for (int percobaan = 0; percobaan < 5 && terbaik == Long.MAX_VALUE; percobaan++) {
            long hasil = Penghitung.hitung(Penghitung.Cara.VOLATILE, 2, 1_000_000);
            System.out.printf("volatile percobaan %d: %d dari 2000000%n", percobaan + 1, hasil);
            if (hasil < 2_000_000) {
                terbaik = hasil;
            }
        }
        assertThat(terbaik).isLessThan(2_000_000);       // update hilang: volatile hanya menjamin visibilitas
        long biasa = Penghitung.hitung(Penghitung.Cara.BIASA, 2, 1_000_000);
        System.out.printf("biasa: %d dari 2000000%n", biasa);
        assertThat(biasa).isLessThanOrEqualTo(2_000_000);
    }
}
