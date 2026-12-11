package id.playbook.roadmap.atomik;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLongFieldUpdater;
import java.util.concurrent.atomic.AtomicReference;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(60)
class CasTest {

    @Test
    void compareAndSetMembandingkanIdentitasBukanEquals() {
        AtomicReference<String> statusKursi = new AtomicReference<>("KOSONG");
        assertThat(statusKursi.compareAndSet(new String("KOSONG"), "DIPESAN")).isFalse();   // equals, tetapi objek lain
        assertThat(statusKursi.compareAndSet("KOSONG", "DIPESAN")).isTrue();                // literal yang sama (interned)

        assumeTrue(Integer.valueOf(1000) != Integer.valueOf(1000), "cache Integer diperbesar dengan -XX:AutoBoxCacheMax");
        AtomicReference<Integer> kecil = new AtomicReference<>(100);
        AtomicReference<Integer> besar = new AtomicReference<>(1000);
        assertThat(kecil.compareAndSet(100, 101)).isTrue();       // -128..127 dari cache: objek yang sama
        assertThat(besar.compareAndSet(1000, 1001)).isFalse();    // autoboxing 1000 membuat objek baru
    }

    @Test
    void klaimRapuhMelebihiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(5, 4);                  // tersisa satu kuota
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean aBerhasil = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(promo.klaimRapuh(() -> {
            aDiCelah.countDown();                                 // A sudah melihat 4 < 5
            tunggu(bSelesai);
        })));
        tunggu(aDiCelah);
        assertThat(promo.klaimRapuh(() -> { })).isTrue();        // B mengambil kuota terakhir
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isTrue();
        assertThat(promo.terpakai()).isEqualTo(6);               // kuota 5, terpakai 6
    }

    @Test
    void klaimDenganCasMengulangDanBerhentiDiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(5, 4);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean pertama = new AtomicBoolean(true);
        AtomicBoolean aBerhasil = new AtomicBoolean(true);
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(promo.klaim(() -> {
            if (pertama.getAndSet(false)) {                       // tahan hanya di percobaan pertama
                aDiCelah.countDown();
                tunggu(bSelesai);
            }
        })));
        tunggu(aDiCelah);
        assertThat(promo.klaim(() -> { })).isTrue();
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isFalse();                          // CAS 4 -> 5 gagal; dibaca ulang: kuota habis
        assertThat(promo.percobaanUlang()).isEqualTo(1);
        assertThat(promo.terpakai()).isEqualTo(5);
    }

    @Test
    void getAndUpdateDariBanyakThreadTepatSampaiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(1_000, 0);
        AtomicInteger berhasil = new AtomicInteger();
        List<Thread> nasabah = new ArrayList<>();
        for (int i = 0; i < 16; i++) {
            nasabah.add(Thread.ofPlatform().start(() -> {
                for (int n = 0; n < 200; n++) {
                    if (promo.klaimRingkas()) {
                        berhasil.incrementAndGet();
                    }
                }
            }));
        }
        for (Thread t : nasabah) {
            t.join();
        }
        assertThat(berhasil).hasValue(1_000);                     // 3.200 percobaan, tepat 1.000 berhasil
        assertThat(promo.terpakai()).isEqualTo(1_000);
    }

    @Test
    void updateAndGetBisaMemanggilFungsiLebihDariSekali() throws InterruptedException {
        AtomicInteger antrean = new AtomicInteger(0);
        AtomicInteger panggilan = new AtomicInteger();
        CountDownLatch diFungsi = new CountDownLatch(1);
        CountDownLatch nilaiDiubah = new CountDownLatch(1);
        AtomicInteger hasil = new AtomicInteger();
        Thread a = Thread.ofPlatform().start(() -> hasil.set(antrean.updateAndGet(n -> {
            if (panggilan.incrementAndGet() == 1) {              // panggilan pertama: tunggu nilai diubah thread lain
                diFungsi.countDown();
                tunggu(nilaiDiubah);
            }
            return n + 1;
        })));
        tunggu(diFungsi);
        antrean.set(10);                                          // CAS milik A (0 -> 1) pasti gagal
        nilaiDiubah.countDown();
        a.join();
        assertThat(panggilan).hasValue(2);                        // fungsi dijalankan ulang dengan nilai terbaru
        assertThat(hasil).hasValue(11);
    }

    @Test
    void fieldUpdaterHanyaUntukFieldVolatile() throws InterruptedException {
        assertThatThrownBy(() -> AtomicLongFieldUpdater.newUpdater(SaldoPoin.class, "poinTanpaVolatile"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Must be volatile type");
        SaldoPoin poin = new SaldoPoin();
        List<Thread> transaksi = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            transaksi.add(Thread.ofPlatform().start(() -> {
                for (int n = 0; n < 10_000; n++) {
                    poin.tambah(1);
                }
            }));
        }
        for (Thread t : transaksi) {
            t.join();
        }
        assertThat(poin.poin()).isEqualTo(80_000);
        assertThat(poin.tukar(50_000)).isTrue();
        assertThat(poin.tukar(50_000)).isFalse();                 // sisa 30.000 tidak cukup
        assertThat(poin.poin()).isEqualTo(30_000);
    }
}
