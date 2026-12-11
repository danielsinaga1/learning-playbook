package id.playbook.roadmap.kunci;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;

@Timeout(180)
class WaitNotifyTest {

    enum Hasil { SELESAI, MACET }

    /** Dua produsen dan dua konsumen memindahkan 2 x perThread mutasi lewat kotak. */
    static Hasil jalankan(Kotak kotak, int perThread) throws InterruptedException {
        AtomicLong diambil = new AtomicLong();
        List<Thread> semua = new ArrayList<>();
        for (int p = 1; p <= 2; p++) {
            semua.add(Thread.ofPlatform().daemon().name("produsen-" + p).start(() -> {
                try {
                    for (int i = 0; i < perThread; i++) {
                        kotak.taruh(i);
                    }
                } catch (InterruptedException e) {
                    // dibangunkan test untuk membersihkan thread yang macet
                }
            }));
        }
        for (int k = 1; k <= 2; k++) {
            semua.add(Thread.ofPlatform().daemon().name("konsumen-" + k).start(() -> {
                try {
                    for (int i = 0; i < perThread; i++) {
                        kotak.ambil();
                        diambil.incrementAndGet();
                    }
                } catch (InterruptedException e) {
                    // dibangunkan test untuk membersihkan thread yang macet
                }
            }));
        }
        long batas = System.nanoTime() + TimeUnit.SECONDS.toNanos(30);
        int diam = 0;
        long terakhir = -1;
        while (System.nanoTime() < batas) {
            Thread.sleep(20);
            if (semua.stream().allMatch(t -> t.getState() == Thread.State.TERMINATED)) {
                return Hasil.SELESAI;
            }
            boolean semuaMenunggu = semua.stream().allMatch(t -> t.getState() == Thread.State.WAITING);
            long sekarang = diambil.get();
            diam = semuaMenunggu && sekarang == terakhir ? diam + 1 : 0;
            terakhir = sekarang;
            if (diam >= 5) {                    // 100 ms: keempatnya menunggu, tidak ada yang tersisa untuk membangunkan
                System.out.println("macet setelah " + sekarang + " dari " + 2 * perThread + " mutasi");
                semua.forEach(Thread::interrupt);
                for (Thread t : semua) {
                    t.join();
                }
                return Hasil.MACET;
            }
        }
        throw new AssertionError("tidak selesai dan tidak macet dalam 30 detik");
    }

    @Test
    void notifyBisaMembangunkanThreadSejenisSampaiSemuaMenunggu() throws InterruptedException {
        boolean pernahMacet = false;
        for (int putaran = 0; putaran < 10 && !pernahMacet; putaran++) {
            pernahMacet = jalankan(new KotakSatuSlot(false), 2_000) == Hasil.MACET;
        }
        assertThat(pernahMacet).isTrue();      // di mesin uji: macet di setiap putaran, biasanya setelah 2-3 mutasi
    }

    @Test
    void notifyAllSelaluSelesai() throws InterruptedException {
        for (int putaran = 0; putaran < 3; putaran++) {
            assertThat(jalankan(new KotakSatuSlot(true), 2_000)).isEqualTo(Hasil.SELESAI);
        }
    }

    @Test
    void conditionTerpisahCukupDenganSignal() throws InterruptedException {
        for (int putaran = 0; putaran < 3; putaran++) {
            assertThat(jalankan(new KotakCondition(), 2_000)).isEqualTo(Hasil.SELESAI);
        }
    }

    @Test
    void monitorBersarangMenahanPengirimSelamanya() throws InterruptedException {
        MonitorBersarang kanal = new MonitorBersarang();
        AtomicBoolean penerimaDiinterupsi = new AtomicBoolean();
        Thread penerima = Thread.ofPlatform().start(() -> {
            try {
                kanal.ambil();
            } catch (InterruptedException e) {
                penerimaDiinterupsi.set(true);
            }
        });
        tungguStatus(penerima, Thread.State.WAITING);                 // menunggu di 'dalam' sambil memegang 'luar'
        Thread pengirim = Thread.ofPlatform().start(() -> kanal.kirim("TRF-001 berhasil"));
        tungguStatus(pengirim, Thread.State.BLOCKED);                 // tertahan di pintu 'luar'
        Thread.sleep(300);
        assertThat(pengirim.getState()).isEqualTo(Thread.State.BLOCKED);   // sinyal tidak akan pernah terkirim
        assertThat(ManagementFactory.getThreadMXBean().findDeadlockedThreads()).isNull();   // bukan siklus: tidak terdeteksi
        penerima.interrupt();                                         // satu-satunya jalan keluar
        penerima.join();
        pengirim.join();
        assertThat(penerimaDiinterupsi).isTrue();
    }
}
