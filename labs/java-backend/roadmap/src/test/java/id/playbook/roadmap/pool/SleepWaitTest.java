package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class SleepWaitTest {

    private static Thread.State tungguStatus(Thread t, Thread.State harapan) throws InterruptedException {
        long batas = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (t.getState() != harapan && System.nanoTime() < batas) {
            Thread.sleep(5);
        }
        return t.getState();
    }

    @Test
    void sleepTetapMemegangMonitorSehinggaThreadLainBlocked() throws Exception {
        Object dompet = new Object();
        CountDownLatch masuk = new CountDownLatch(1);
        Thread debit = Thread.ofPlatform().start(() -> {
            synchronized (dompet) {
                masuk.countDown();
                try {
                    Thread.sleep(500);                                    // menunggu, tetapi lock tidak dilepas
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        });
        masuk.await();
        Thread debitKedua = Thread.ofPlatform().start(() -> {
            synchronized (dompet) {
                // baru bisa masuk setelah thread pertama keluar
            }
        });
        assertThat(tungguStatus(debit, Thread.State.TIMED_WAITING)).isEqualTo(Thread.State.TIMED_WAITING);
        assertThat(tungguStatus(debitKedua, Thread.State.BLOCKED)).isEqualTo(Thread.State.BLOCKED);
        debit.join();
        debitKedua.join();
    }

    @Test
    void waitMelepasMonitorSehinggaThreadLainBisaMasuk() throws Exception {
        Object antrean = new Object();
        boolean[] adaData = {false};
        CountDownLatch menunggu = new CountDownLatch(1);
        Thread konsumen = Thread.ofPlatform().start(() -> {
            synchronized (antrean) {
                menunggu.countDown();
                while (!adaData[0]) {
                    try {
                        antrean.wait();                                    // melepas lock selama menunggu
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        return;
                    }
                }
            }
        });
        menunggu.await();
        assertThat(tungguStatus(konsumen, Thread.State.WAITING)).isEqualTo(Thread.State.WAITING);
        synchronized (antrean) {                                           // berhasil masuk: lock sudah dilepas
            adaData[0] = true;
            antrean.notifyAll();
        }
        konsumen.join(2000);
        assertThat(konsumen.isAlive()).isFalse();
    }

    @Test
    void joinMembuatPemanggilMenungguThreadLainSelesai() throws Exception {
        AtomicReference<String> laporan = new AtomicReference<>();
        Thread settlement = Thread.ofPlatform().start(() -> {
            try {
                Thread.sleep(50);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            laporan.set("settlement selesai");
        });
        settlement.join();                                                 // tanpa join, laporan bisa masih null
        assertThat(laporan.get()).isEqualTo("settlement selesai");
        assertThat(settlement.getState()).isEqualTo(Thread.State.TERMINATED);
    }
}
