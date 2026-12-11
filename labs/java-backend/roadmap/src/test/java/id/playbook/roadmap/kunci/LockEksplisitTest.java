package id.playbook.roadmap.kunci;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import java.util.concurrent.locks.StampedLock;

import static id.playbook.roadmap.UjiThread.tunggu;
import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;

@Timeout(60)
class LockEksplisitTest {

    @Test
    void interruptTidakMengeluarkanThreadDariAntreanMonitor() throws InterruptedException {
        Object monitor = new Object();
        CountDownLatch masuk = new CountDownLatch(1);
        CountDownLatch lepas = new CountDownLatch(1);
        Thread pemegang = Thread.ofPlatform().start(() -> {
            synchronized (monitor) {
                masuk.countDown();
                tunggu(lepas);
            }
        });
        tunggu(masuk);                                                     // monitor sudah dipegang
        AtomicBoolean flagSaatMasuk = new AtomicBoolean();
        Thread penunggu = Thread.ofPlatform().start(() -> {
            synchronized (monitor) {
                flagSaatMasuk.set(Thread.currentThread().isInterrupted());
            }
        });
        tungguStatus(penunggu, Thread.State.BLOCKED);
        penunggu.interrupt();
        Thread.sleep(200);
        assertThat(penunggu.getState()).isEqualTo(Thread.State.BLOCKED);   // interrupt tidak membebaskan dari antrean monitor
        lepas.countDown();
        penunggu.join();
        pemegang.join();
        assertThat(flagSaatMasuk).isTrue();                                // flag tersimpan sampai diperiksa
    }

    @Test
    void penungguReentrantLockWaitingDanHanyaLockInterruptiblyYangBisaDisela() throws InterruptedException {
        ReentrantLock lock = new ReentrantLock();
        AtomicBoolean flagLockBiasa = new AtomicBoolean();
        AtomicBoolean lockInterruptiblyDisela = new AtomicBoolean();
        Thread biasa;
        lock.lock();
        lock.lock();                                                       // reentrant: hitungan pegangan 2
        try {
            assertThat(lock.getHoldCount()).isEqualTo(2);
            biasa = Thread.ofPlatform().start(() -> {
                lock.lock();
                try {
                    flagLockBiasa.set(Thread.currentThread().isInterrupted());
                } finally {
                    lock.unlock();
                }
            });
            Thread bisaDisela = Thread.ofPlatform().start(() -> {
                try {
                    lock.lockInterruptibly();
                    lock.unlock();
                } catch (InterruptedException e) {
                    lockInterruptiblyDisela.set(true);
                }
            });
            tungguStatus(biasa, Thread.State.WAITING);                     // parkir di antrean AQS, bukan BLOCKED
            tungguStatus(bisaDisela, Thread.State.WAITING);
            assertThat(lock.getQueueLength()).isEqualTo(2);
            biasa.interrupt();
            bisaDisela.interrupt();
            bisaDisela.join(5_000);
            assertThat(lockInterruptiblyDisela).isTrue();                  // keluar dari antrean dengan InterruptedException
            Thread.sleep(100);
            assertThat(biasa.getState()).isEqualTo(Thread.State.WAITING);  // lock() tetap mengantre
        } finally {
            lock.unlock();
            lock.unlock();
        }
        biasa.join();
        assertThat(flagLockBiasa).isTrue();                                // flag dipulihkan setelah lock didapat
    }

    @Test
    void upgradeReadKeWriteTidakMungkinDowngradeBoleh() throws InterruptedException {
        ReentrantReadWriteLock kurs = new ReentrantReadWriteLock();
        kurs.readLock().lock();
        try {
            // writeLock().lock() di posisi ini macet selamanya: menunggu read lock milik thread ini sendiri
            assertThat(kurs.writeLock().tryLock(200, TimeUnit.MILLISECONDS)).isFalse();
        } finally {
            kurs.readLock().unlock();
        }
        kurs.writeLock().lock();
        kurs.readLock().lock();                                            // downgrade: ambil read sebelum melepas write
        kurs.writeLock().unlock();
        assertThat(kurs.isWriteLocked()).isFalse();
        assertThat(kurs.getReadHoldCount()).isEqualTo(1);
        kurs.readLock().unlock();
    }

    @Test
    void readLockDibatasi65535Pegangan() {
        ReentrantReadWriteLock kurs = new ReentrantReadWriteLock();
        int dipegang = 0;
        Error galat = null;
        try {
            while (true) {
                kurs.readLock().lock();
                dipegang++;
            }
        } catch (Error e) {
            galat = e;
        }
        assertThat(galat).hasMessage("Maximum lock count exceeded");
        assertThat(dipegang).isEqualTo(65_535);                            // 16 bit atas state AQS: hitungan read
        for (int i = 0; i < dipegang; i++) {
            kurs.readLock().unlock();
        }
        assertThat(kurs.getReadLockCount()).isZero();
    }

    @Test
    void stampedLockTidakReentrant() {
        StampedLock posisi = new StampedLock();
        long tulis = posisi.writeLock();
        assertThat(posisi.tryOptimisticRead()).isZero();                  // sedang ditulis: tidak ada stamp optimis
        assertThat(posisi.validate(0)).isFalse();
        assertThat(posisi.tryWriteLock()).isZero();                       // thread yang sama pun ditolak
        assertThat(posisi.tryReadLock()).isZero();
        posisi.unlockWrite(tulis);
        assertThat(posisi.tryOptimisticRead()).isNotZero();
    }

    @Test
    void semaphoreTidakMencatatPemilikIzin() throws InterruptedException {
        Semaphore koneksiCoreBanking = new Semaphore(2);
        Thread lain = Thread.ofPlatform().start(koneksiCoreBanking::release);   // melepas izin yang tidak pernah diambil
        lain.join();
        assertThat(koneksiCoreBanking.availablePermits()).isEqualTo(3);         // batas 2 diam-diam menjadi 3
    }

    @Test
    void gerbangAqsMenahanSemuaSampaiDibuka() throws InterruptedException {
        GerbangSekaliBuka bukaHari = new GerbangSekaliBuka();
        AtomicInteger lewat = new AtomicInteger();
        List<Thread> worker = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            worker.add(Thread.ofPlatform().start(() -> {
                try {
                    bukaHari.tunggu();
                    lewat.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }));
        }
        for (Thread t : worker) {
            tungguStatus(t, Thread.State.WAITING);
        }
        assertThat(bukaHari.jumlahMenunggu()).isEqualTo(3);
        assertThat(lewat).hasValue(0);
        bukaHari.buka();
        for (Thread t : worker) {
            t.join();
        }
        assertThat(lewat).hasValue(3);
        bukaHari.tunggu();                                                 // sudah terbuka: langsung lewat
    }
}
