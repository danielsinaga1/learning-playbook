package id.playbook.roadmap.thread;

import org.junit.jupiter.api.Test;

import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProdusenKonsumenTest {

    @Test
    void waitTanpaMemegangMonitorDitolak() {
        Object kunci = new Object();
        assertThatThrownBy(kunci::wait).isInstanceOf(IllegalMonitorStateException.class);
        assertThatThrownBy(kunci::notify).isInstanceOf(IllegalMonitorStateException.class);
    }

    @Test
    void antreanManualDenganWaitNotify() throws InterruptedException {
        AntreanMutasi<Long> antrean = new AntreanMutasi<>(4);     // kecil: produsen sering harus menunggu
        AtomicLong total = new AtomicLong();
        List<Thread> threads = new ArrayList<>();
        for (int p = 0; p < 3; p++) {
            threads.add(Thread.ofPlatform().start(() -> {
                try {
                    for (long i = 1; i <= 1_000; i++) antrean.taruh(i);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }));
        }
        Thread konsumen = Thread.ofPlatform().start(() -> {
            try {
                for (int i = 0; i < 3_000; i++) total.addAndGet(antrean.ambil());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        for (Thread t : threads) t.join();
        konsumen.join(10_000);
        assertThat(total.get()).isEqualTo(3 * 500_500L);          // 3 x (1 + 2 + ... + 1000)
    }

    private static final Long POISON_PILL = -1L;

    @Test
    void blockingQueueDenganPoisonPill() throws InterruptedException {
        BlockingQueue<Long> antrean = new ArrayBlockingQueue<>(100);
        AtomicLong total = new AtomicLong();
        int jumlahKonsumen = 2;
        CountDownLatch selesai = new CountDownLatch(jumlahKonsumen);
        for (int k = 0; k < jumlahKonsumen; k++) {
            Thread.ofPlatform().start(() -> {
                try {
                    while (true) {
                        Long nominal = antrean.take();                 // blok sampai ada item
                        if (nominal.equals(POISON_PILL)) break;       // sinyal berhenti
                        total.addAndGet(nominal);
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    selesai.countDown();
                }
            });
        }
        for (long i = 1; i <= 10_000; i++) antrean.put(i);             // blok bila antrean penuh (backpressure)
        for (int k = 0; k < jumlahKonsumen; k++) antrean.put(POISON_PILL);   // satu pil per konsumen
        selesai.await();
        assertThat(total.get()).isEqualTo(50_005_000L);
    }

    @Test
    void deadlockTerdeteksiLewatThreadMXBean() throws InterruptedException {
        Object rekeningA = new Object();
        Object rekeningB = new Object();
        CountDownLatch keduanyaPegangSatu = new CountDownLatch(2);
        Runnable aKeB = () -> {
            synchronized (rekeningA) {
                keduanyaPegangSatu.countDown();
                await(keduanyaPegangSatu);
                synchronized (rekeningB) { }
            }
        };
        Runnable bKeA = () -> {
            synchronized (rekeningB) {
                keduanyaPegangSatu.countDown();
                await(keduanyaPegangSatu);
                synchronized (rekeningA) { }
            }
        };
        Thread t1 = Thread.ofPlatform().daemon().name("transfer-A-ke-B").start(aKeB);   // daemon: JVM test tetap bisa selesai
        Thread t2 = Thread.ofPlatform().daemon().name("transfer-B-ke-A").start(bKeA);

        long[] terkunci = null;
        for (int i = 0; i < 100 && terkunci == null; i++) {
            Thread.sleep(50);
            terkunci = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
        }
        assertThat(terkunci).containsExactlyInAnyOrder(t1.threadId(), t2.threadId());
        assertThat(t1.getState()).isEqualTo(Thread.State.BLOCKED);
    }

    private static void await(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
