package id.playbook.roadmap.konkuren;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.Phaser;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import java.util.stream.LongStream;

import static org.assertj.core.api.Assertions.assertThat;

class KonkurensiLanjutanTest {

    private static boolean diThreadLain(java.util.function.BooleanSupplier aksi) throws Exception {
        try (ExecutorService satu = Executors.newSingleThreadExecutor()) {
            return satu.submit(aksi::getAsBoolean).get();
        }
    }

    @Test
    void readWriteLockBanyakPembacaSatuPenulis() throws Exception {
        ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
        rw.readLock().lock();                                   // thread test sedang membaca
        try {
            assertThat(diThreadLain(() -> {
                boolean dapat = rw.readLock().tryLock();         // pembaca lain tetap boleh masuk
                if (dapat) rw.readLock().unlock();
                return dapat;
            })).isTrue();
            assertThat(diThreadLain(() -> rw.writeLock().tryLock())).isFalse();   // penulis harus menunggu
            assertThat(rw.writeLock().tryLock()).isFalse();      // upgrade read -> write tidak didukung (lock() = deadlock)
        } finally {
            rw.readLock().unlock();
        }

        rw.writeLock().lock();
        rw.readLock().lock();                                   // downgrade write -> read: boleh
        rw.writeLock().unlock();
        assertThat(rw.getReadHoldCount()).isEqualTo(1);
        rw.readLock().unlock();

        KursCache cache = new KursCache();
        cache.gantiSemua(Map.of("USD/IDR", new BigDecimal("16350.00")));
        assertThat(cache.baca("USD/IDR")).isEqualByComparingTo("16350");
    }

    @Test
    void stampedLockOptimisticReadDivalidasi() {
        PosisiSaldo posisi = new PosisiSaldo(1_000_000);
        long stamp = posisi.kunci().tryOptimisticRead();
        assertThat(posisi.kunci().validate(stamp)).isTrue();    // belum ada penulis
        posisi.tahan(250_000);                                  // ada penulis setelah stamp diambil
        assertThat(posisi.kunci().validate(stamp)).isFalse();   // pembacaan optimistis tadi harus diulang
        assertThat(posisi.tersedia()).isEqualTo(750_000);
    }

    @Test
    void forkJoinMenjumlahkanSejutaMutasi() {
        long[] nominal = LongStream.rangeClosed(1, 1_000_000).toArray();
        try (ForkJoinPool pool = new ForkJoinPool(4)) {          // AutoCloseable sejak Java 19
            long total = pool.invoke(new JumlahMutasi(nominal));
            assertThat(total).isEqualTo(500_000_500_000L);
        }
    }

    @Test
    void cyclicBarrierBisaDipakaiBerulangPerPutaran() throws Exception {
        List<Long> totalPerPutaran = new CopyOnWriteArrayList<>();
        AtomicLong subtotal = new AtomicLong();
        CyclicBarrier barrier = new CyclicBarrier(3, () -> {     // aksi barrier: dijalankan sekali per putaran
            totalPerPutaran.add(subtotal.getAndSet(0));
        });
        long[][] mutasiPerCabang = {{100, 200}, {300}, {400, 500}};
        try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
            for (long[] mutasi : mutasiPerCabang) {
                pool.submit(() -> {
                    for (int putaran = 1; putaran <= 2; putaran++) {
                        for (long n : mutasi) subtotal.addAndGet(n * putaran);
                        barrier.await();                         // tunggu dua cabang lain
                    }
                    return null;
                });
            }
        }
        assertThat(totalPerPutaran).containsExactly(1_500L, 3_000L);
    }

    @Test
    void phaserJumlahPesertaBisaBerubah() throws InterruptedException {
        Phaser fase = new Phaser(1);                             // thread test ikut terdaftar
        List<String> catatan = new CopyOnWriteArrayList<>();
        for (String batch : List.of("batch-A", "batch-B")) {
            fase.register();
            Thread.ofPlatform().start(() -> {
                catatan.add(batch + " validasi");
                fase.arriveAndAwaitAdvance();                    // fase 0 selesai
                if (batch.equals("batch-B")) {
                    fase.arriveAndDeregister();                 // B berhenti setelah validasi
                    return;
                }
                catatan.add(batch + " posting");
                fase.arriveAndDeregister();
            });
        }
        assertThat(fase.getRegisteredParties()).isEqualTo(3);
        fase.arriveAndAwaitAdvance();                            // fase 0 -> 1
        fase.arriveAndAwaitAdvance();                            // fase 1 -> 2
        assertThat(fase.getPhase()).isEqualTo(2);
        assertThat(catatan).contains("batch-A validasi", "batch-B validasi", "batch-A posting")
                .doesNotContain("batch-B posting");
        fase.arriveAndDeregister();
    }

    @Test
    void semaphoreMembatasiPanggilanSerentakKeCoreBanking() throws InterruptedException {
        Semaphore izin = new Semaphore(3);                      // bulkhead: maksimal 3 panggilan bersamaan
        AtomicInteger sedangJalan = new AtomicInteger();
        AtomicInteger puncak = new AtomicInteger();
        AtomicInteger ditolak = new AtomicInteger();
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 20; i++) {
                pool.submit(() -> {
                    if (!izin.tryAcquire(2, TimeUnit.SECONDS)) {   // gagal cepat, jangan menunggu selamanya
                        ditolak.incrementAndGet();
                        return null;
                    }
                    try {
                        puncak.accumulateAndGet(sedangJalan.incrementAndGet(), Math::max);
                        Thread.sleep(20);                        // anggap panggilan ke core banking
                    } finally {
                        sedangJalan.decrementAndGet();
                        izin.release();                          // selalu di finally
                    }
                    return null;
                });
            }
        }
        assertThat(puncak.get()).isLessThanOrEqualTo(3);
        assertThat(ditolak.get()).isZero();
    }
}
