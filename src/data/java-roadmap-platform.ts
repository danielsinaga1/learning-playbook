import type { Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';
import { javaRoadmapSource, list } from './java-roadmap-bahasa';

const CORE = 'Java Inti: Bahasa & Platform';
const src = { source: javaRoadmapSource };

/** Bagian kedua pelengkap roadmap: thread, konkurensi, JVM, refleksi, modul, jaringan, dan kriptografi. */
export const javaRoadmapPlatformModules: { after: string; module: Omit<Module, 'code'> }[] = [
  {
    after: 'jr-regex-java-time',
    module: {
      id: 'jr-thread-dasar',
      title: 'Thread Dasar: Lifecycle, start vs run, Interrupt, Daemon, wait/notify & Deadlock',
      summary: 'Membuat thread dan Callable, enam status thread, protokol interrupt yang benar, thread daemon, wait/notify dan producer-consumer, serta mengenali deadlock, livelock, dan starvation lewat thread dump.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Med',
      blocks: [
        paragraph('[Concurrency Klasik & Java Memory Model](#java.jc-concurrency-klasik) membahas race condition, `synchronized`, `volatile`, happens-before, `ExecutorService`, `CompletableFuture`, dan lock ordering. Perbedaan proses dan thread ada di [Sistem Operasi untuk Developer](#jalur.cs-sistem-operasi). Modul ini menjadi fondasinya: siklus hidup satu thread, cara menghentikannya dengan benar, mekanisme `wait`/`notify` di balik `BlockingQueue`, dan cara membaca thread dump saat aplikasi macet. Kode ada di paket `thread`.'),
        heading('Membuat thread, start vs run, dan Callable'),
        list([
          '`new Thread(runnable).start()` membuat thread baru yang lalu memanggil `run()`. Memanggil `run()` langsung hanyalah pemanggilan method biasa di thread pemanggil. `start()` kedua kali melempar `IllegalThreadStateException`.',
          '`Runnable` tidak mengembalikan nilai dan tidak boleh melempar checked exception. `Callable<T>` mengembalikan nilai lewat `Future<T>`, dan exception-nya dibungkus `ExecutionException` saat `get()`.',
          'Di kode aplikasi, thread jarang dibuat langsung: pakai `ExecutorService`, atau `Executors.newVirtualThreadPerTaskExecutor()` untuk tugas I/O (lihat [Virtual Threads](#java.java-virtual-threads)).',
        ]),
        table(['Status (`Thread.State`)', 'Artinya', 'Contoh'], [
          ['`NEW`', 'Sudah dibuat, belum `start()`', '`new Thread(r)`'],
          ['`RUNNABLE`', 'Berjalan atau siap berjalan, **termasuk** blok di I/O native', 'Menghitung, atau menunggu balasan socket dari core banking'],
          ['`BLOCKED`', 'Menunggu monitor `synchronized` yang dipegang thread lain', 'Dua transfer berebut kunci rekening yang sama'],
          ['`WAITING`', 'Menunggu tanpa batas waktu', '`wait()`, `join()`, `LockSupport.park()`'],
          ['`TIMED_WAITING`', 'Menunggu dengan batas waktu', '`sleep(ms)`, `wait(ms)`, `join(ms)`'],
          ['`TERMINATED`', 'Selesai', 'Setelah `run()` kembali atau melempar exception'],
        ]),
        code('labs/java-backend/roadmap/.../thread/ThreadDasarTest.java', `package id.playbook.roadmap.thread;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ThreadDasarTest {

    static void tunggu(Thread t, Thread.State harapan) throws InterruptedException {
        long batas = System.nanoTime() + 5_000_000_000L;
        while (t.getState() != harapan && System.nanoTime() < batas) Thread.sleep(5);
        assertThat(t.getState()).isEqualTo(harapan);
    }

    @Test
    void runMenjalankanDiThreadPemanggilStartMembuatThreadBaru() throws InterruptedException {
        List<String> nama = new CopyOnWriteArrayList<>();
        Thread t = new Thread(() -> nama.add(Thread.currentThread().getName()), "pekerja-settlement");
        t.run();                       // pemanggilan method biasa: berjalan di thread test
        t.start();                     // thread baru
        t.join();
        assertThat(nama).containsExactly(Thread.currentThread().getName(), "pekerja-settlement");
        assertThatThrownBy(t::start).isInstanceOf(IllegalThreadStateException.class);   // tidak bisa start dua kali
    }

    @Test
    void enamStatusThread() throws InterruptedException {
        Object kunci = new Object();
        Thread blocked = new Thread(() -> { synchronized (kunci) { } });
        Thread waiting = new Thread(() -> {
            synchronized (kunci) {
                try { kunci.wait(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        });
        Thread timed = new Thread(() -> {
            try { Thread.sleep(60_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        assertThat(timed.getState()).isEqualTo(Thread.State.NEW);

        waiting.start();
        tunggu(waiting, Thread.State.WAITING);          // wait() melepas kunci
        timed.start();
        tunggu(timed, Thread.State.TIMED_WAITING);
        synchronized (kunci) {
            blocked.start();
            tunggu(blocked, Thread.State.BLOCKED);     // menunggu monitor yang dipegang thread test
            kunci.notifyAll();
        }
        timed.interrupt();
        for (Thread t : List.of(blocked, waiting, timed)) {
            t.join(5_000);
            assertThat(t.getState()).isEqualTo(Thread.State.TERMINATED);
        }
    }

    @Test
    void menungguSocketTerlihatRunnableBukanWaiting() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 10, InetAddress.getLoopbackAddress());
             Socket klien = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
             Socket sisiServer = server.accept()) {
            Thread pembaca = Thread.ofPlatform().start(() -> {
                try {
                    klien.getInputStream().read();          // blok di kode native menunggu data
                } catch (IOException ditutup) {
                    // socket ditutup di akhir test
                }
            });
            Thread.sleep(300);
            assertThat(pembaca.getState()).isEqualTo(Thread.State.RUNNABLE);   // bukan WAITING/BLOCKED
            klien.close();
            pembaca.join(5_000);
        }
    }

    @Test
    void interruptMembangunkanSleepDanFlagnyaDibersihkan() throws InterruptedException {
        AtomicBoolean flagDiCatch = new AtomicBoolean(true);
        AtomicBoolean flagSetelahDipulihkan = new AtomicBoolean(false);
        Thread t = new Thread(() -> {
            try {
                Thread.sleep(60_000);
            } catch (InterruptedException e) {
                flagDiCatch.set(Thread.currentThread().isInterrupted());    // false: JVM membersihkan flag
                Thread.currentThread().interrupt();                         // pulihkan untuk pemanggil di atas
                flagSetelahDipulihkan.set(Thread.currentThread().isInterrupted());
            }
        });
        t.start();
        tunggu(t, Thread.State.TIMED_WAITING);
        t.interrupt();
        t.join();
        assertThat(flagDiCatch).isFalse();
        assertThat(flagSetelahDipulihkan).isTrue();
    }

    @Test
    void pembatalanKooperatifLewatFlagInterrupt() throws InterruptedException {
        AtomicInteger diproses = new AtomicInteger();
        Thread rekonsiliasi = new Thread(() -> {
            for (int i = 0; i < 1_000_000_000 && !Thread.currentThread().isInterrupted(); i++) {
                diproses.incrementAndGet();             // pekerjaan CPU: tidak ada sleep yang bisa dibangunkan
            }
        });
        rekonsiliasi.start();
        Thread.sleep(50);
        rekonsiliasi.interrupt();                       // hanya menyetel flag; thread yang memutuskan berhenti
        rekonsiliasi.join(5_000);
        assertThat(rekonsiliasi.isAlive()).isFalse();
        assertThat(diproses.get()).isPositive().isLessThan(1_000_000_000);
    }

    @Test
    void interruptedStaticMembersihkanFlag() {
        Thread.currentThread().interrupt();
        assertThat(Thread.interrupted()).isTrue();      // membaca DAN membersihkan
        assertThat(Thread.interrupted()).isFalse();
    }

    @Test
    void daemonDitentukanSebelumStart() throws InterruptedException {
        AtomicBoolean lepas = new AtomicBoolean();
        Thread t = new Thread(() -> {
            while (!lepas.get()) Thread.onSpinWait();       // tetap hidup sampai pemeriksaan di bawah selesai
        });
        assertThat(t.isDaemon()).isEqualTo(Thread.currentThread().isDaemon());   // diwarisi dari pembuatnya
        t.setDaemon(true);
        t.start();
        assertThatThrownBy(() -> t.setDaemon(false)).isInstanceOf(IllegalThreadStateException.class);   // hanya selama hidup
        lepas.set(true);
        t.join();
        assertThat(Thread.ofVirtual().unstarted(() -> { }).isDaemon()).isTrue();   // virtual thread selalu daemon
    }

    @Test
    void callableMengembalikanNilaiDanExceptionDibungkus() throws Exception {
        Callable<Long> hitungSaldo = () -> 1_500_000L;
        Callable<Long> gagal = () -> { throw new IllegalStateException("rekening dibekukan"); };
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<Long> ok = pool.submit(hitungSaldo);
            Future<Long> rusak = pool.submit(gagal);
            assertThat(ok.get()).isEqualTo(1_500_000L);
            assertThatThrownBy(rusak::get)
                    .isInstanceOf(ExecutionException.class)
                    .hasCauseInstanceOf(IllegalStateException.class);
        }
    }
}`, 'java'),
        heading('Protokol interrupt'),
        list([
          '`t.interrupt()` hanya menyetel flag. Thread yang dituju yang memutuskan kapan dan bagaimana berhenti (pembatalan kooperatif).',
          'Method yang memblok (`sleep`, `wait`, `join`, `BlockingQueue.take`) bereaksi dengan melempar `InterruptedException` **dan membersihkan flag**.',
          'Jangan pernah menelan `InterruptedException`. Lempar ulang (deklarasikan `throws`), atau pulihkan flag dengan `Thread.currentThread().interrupt()` agar lapisan di atas tahu ada permintaan berhenti.',
          'Loop kerja CPU yang panjang harus memeriksa `Thread.currentThread().isInterrupted()` secara berkala. `Thread.interrupted()` (static) membaca sekaligus membersihkan flag.',
          '`ExecutorService.shutdownNow()` dan `Future.cancel(true)` bekerja dengan mengirim interrupt. Tugas yang mengabaikan interrupt membuat aplikasi tidak bisa berhenti dengan rapi.',
        ]),
        callout('info', 'Thread daemon', 'JVM keluar saat hanya tersisa thread daemon, tanpa menunggu mereka selesai dan tanpa menjalankan blok `finally` mereka. Status daemon diwarisi dari thread pembuat dan harus disetel sebelum `start()`. Virtual thread selalu daemon. Jangan jadikan daemon thread yang menulis jurnal atau mengirim pesan yang wajib terkirim.'),
        heading('wait, notify, dan producer-consumer'),
        code('labs/java-backend/roadmap/.../thread/AntreanMutasi.java', `package id.playbook.roadmap.thread;

/** Antrean terbatas dengan wait/notifyAll: versi manual dari ArrayBlockingQueue, untuk memahami mekanismenya. */
public final class AntreanMutasi<T> {

    private final Object[] isi;
    private int kepala;
    private int ekor;
    private int jumlah;

    public AntreanMutasi(int kapasitas) {
        this.isi = new Object[kapasitas];
    }

    public synchronized void taruh(T item) throws InterruptedException {
        while (jumlah == isi.length) {   // WHILE, bukan if: bangun bisa palsu (spurious) atau kondisinya sudah berubah lagi
            wait();                       // melepas monitor this lalu tidur sampai di-notify
        }
        isi[ekor] = item;
        ekor = (ekor + 1) % isi.length;
        jumlah++;
        notifyAll();                      // notifyAll: produsen dan konsumen menunggu di monitor yang sama
    }

    @SuppressWarnings("unchecked")
    public synchronized T ambil() throws InterruptedException {
        while (jumlah == 0) {
            wait();
        }
        T item = (T) isi[kepala];
        isi[kepala] = null;
        kepala = (kepala + 1) % isi.length;
        jumlah--;
        notifyAll();
        return item;
    }
}`, 'java'),
        list([
          '`wait()` dan `notify()` hanya boleh dipanggil oleh thread yang memegang monitor objek itu; bila tidak, `IllegalMonitorStateException`.',
          '`wait()` melepas monitor lalu tidur. Setelah dibangunkan, thread harus merebut monitor lagi, jadi kondisi bisa sudah berubah. Bangun palsu (spurious wakeup) juga mungkin terjadi. Karena itu kondisi selalu diperiksa dalam `while`.',
          'Bila produsen dan konsumen menunggu di monitor yang sama, `notify()` bisa membangunkan pihak yang salah (produsen membangunkan produsen) dan semua thread akhirnya menunggu. `notifyAll()` lebih aman.',
          'Di kode produksi, pakai `BlockingQueue`, `Condition`, atau semaphore dari `java.util.concurrent`. `AntreanMutasi` di sini untuk memahami cara kerjanya.',
        ]),
        code('labs/java-backend/roadmap/.../thread/ProdusenKonsumenTest.java', `package id.playbook.roadmap.thread;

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
}`, 'java'),
        heading('Deadlock, livelock, dan starvation'),
        table(['Masalah', 'Gejala', 'Contoh perbankan', 'Pencegahan'], [
          ['Deadlock', 'Thread `BLOCKED` selamanya, CPU rendah', 'Transfer A→B mengunci A lalu B, transfer B→A mengunci B lalu A', 'Urutan kunci tetap (misalnya nomor rekening terkecil dulu), atau `tryLock` dengan batas waktu'],
          ['Livelock', 'Thread sibuk, CPU tinggi, tidak ada kemajuan', 'Dua thread `tryLock`, gagal, mundur, lalu mencoba lagi dengan ritme yang sama terus-menerus', 'Jeda acak (jitter) sebelum mencoba lagi'],
          ['Starvation', 'Sebagian request selalu kalah dan timeout', 'Job laporan memegang kunci lama sehingga transaksi kecil terus menunggu', 'Perpendek bagian kritis; kunci fair (`new ReentrantLock(true)`) bila memang perlu, dengan biaya throughput'],
        ]),
        code('labs/java-backend/roadmap/.../thread/DemoDeadlock.java', `package id.playbook.roadmap.thread;

import java.util.concurrent.CountDownLatch;

/**
 * Jalankan: java -cp target/classes id.playbook.roadmap.thread.DemoDeadlock
 * lalu di terminal lain: jstack <pid>   (atau jcmd <pid> Thread.print). Program tidak pernah selesai: hentikan dengan Ctrl+C.
 */
public class DemoDeadlock {

    static final Object REKENING_A = new Object();
    static final Object REKENING_B = new Object();

    public static void main(String[] args) {
        CountDownLatch keduanyaSiap = new CountDownLatch(2);
        new Thread(() -> transfer(REKENING_A, REKENING_B, keduanyaSiap), "transfer-A-ke-B").start();
        new Thread(() -> transfer(REKENING_B, REKENING_A, keduanyaSiap), "transfer-B-ke-A").start();
        System.out.println("pid=" + ProcessHandle.current().pid());
    }

    static void transfer(Object dari, Object ke, CountDownLatch siap) {
        synchronized (dari) {
            siap.countDown();
            try {
                siap.await();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
            synchronized (ke) {
                System.out.println("tidak pernah tercetak");
            }
        }
    }
}`, 'java'),
        code('Output jstack <pid> (OpenJDK 21.0.2, dipotong)', `Found one Java-level deadlock:
=============================
"transfer-A-ke-B":
  waiting to lock monitor 0x000001b8ad9b8730 (object 0x00000007145eb680, a java.lang.Object),
  which is held by "transfer-B-ke-A"

"transfer-B-ke-A":
  waiting to lock monitor 0x000001b8ad9b8650 (object 0x00000007145eb670, a java.lang.Object),
  which is held by "transfer-A-ke-B"

Java stack information for the threads listed above:
===================================================
"transfer-A-ke-B":
\tat id.playbook.roadmap.thread.DemoDeadlock.transfer(DemoDeadlock.java:31)
\t- waiting to lock <0x00000007145eb680> (a java.lang.Object)
\t- locked <0x00000007145eb670> (a java.lang.Object)
\tat id.playbook.roadmap.thread.DemoDeadlock.lambda$main$0(DemoDeadlock.java:16)
"transfer-B-ke-A":
\tat id.playbook.roadmap.thread.DemoDeadlock.transfer(DemoDeadlock.java:31)
\t- waiting to lock <0x00000007145eb670> (a java.lang.Object)
\t- locked <0x00000007145eb680> (a java.lang.Object)
\tat id.playbook.roadmap.thread.DemoDeadlock.lambda$main$1(DemoDeadlock.java:17)

Found 1 deadlock.`, 'text'),
        paragraph('JVM mendeteksi deadlock antar monitor dan `java.util.concurrent` lock dengan sendirinya: `jstack <pid>`, `jcmd <pid> Thread.print`, atau dari kode lewat `ThreadMXBean.findDeadlockedThreads()` seperti di test. Beri nama setiap thread pool (`transfer-A-ke-B` jauh lebih mudah dibaca daripada `pool-3-thread-7`). Ingat juga bahwa thread yang menunggu socket tercatat `RUNNABLE`: ratusan thread `RUNNABLE` dengan stack di `socketRead` berarti aplikasi menunggu sistem lain, bukan sibuk menghitung.'),
        ...quiz([
          ['JR-36', 'Apa beda `t.run()` dan `t.start()`?', '`run()` hanyalah pemanggilan method biasa yang berjalan di thread pemanggil. `start()` membuat thread baru yang kemudian menjalankan `run()`. Satu objek `Thread` hanya bisa di-`start()` sekali; yang kedua melempar `IllegalThreadStateException`.'],
          ['JR-37', 'Di dalam `catch (InterruptedException e)`, `Thread.currentThread().isInterrupted()` bernilai false. Mengapa, dan apa yang harus dilakukan?', 'Method yang memblok membersihkan flag interrupt saat melempar `InterruptedException`. Bila exception tidak dilempar ulang, pulihkan flag dengan `Thread.currentThread().interrupt()` agar kode di atasnya (misalnya executor yang sedang shutdown) tetap tahu ada permintaan berhenti.'],
          ['JR-38', 'Mengapa `wait()` harus dipanggil di dalam loop `while`, bukan `if`?', 'Setelah dibangunkan, thread harus merebut monitor lagi dan kondisinya bisa sudah diubah thread lain. Bangun palsu (spurious wakeup) juga bisa terjadi tanpa `notify`. Loop `while` memeriksa ulang kondisi setiap kali bangun.'],
          ['JR-39', 'Thread dump menunjukkan `transfer-A-ke-B` menunggu monitor yang dipegang `transfer-B-ke-A`, dan sebaliknya. Apa perbaikan paling sederhana?', 'Itu deadlock akibat urutan penguncian yang berlawanan. Kunci kedua rekening dengan urutan yang sama di semua transaksi, misalnya nomor rekening terkecil dulu, atau pakai `tryLock` dengan batas waktu lalu ulangi.'],
          ['JR-40', 'Di thread dump, thread yang sedang menunggu balasan socket dari core banking berstatus RUNNABLE, bukan WAITING. Mengapa ini penting saat diagnosis?', 'Blok di I/O native dilaporkan sebagai `RUNNABLE`. Banyak thread `RUNNABLE` dengan stack di pembacaan socket berarti aplikasi menunggu sistem lain, bukan kehabisan CPU. Periksa batas waktu koneksi dan baca, serta kesehatan sistem yang dipanggil.'],
        ]),
        ...practice('jr-thread-dasar', [
          'Tulis worker settlement yang berhenti rapi saat di-interrupt, lalu uji dengan `ExecutorService.shutdownNow()`.',
          'Ganti satu implementasi `wait`/`notify` di kode lama dengan `BlockingQueue`.',
          'Jalankan `DemoDeadlock`, ambil thread dump dengan `jcmd <pid> Thread.print`, lalu perbaiki dengan urutan kunci tetap.',
          'Cari `catch (InterruptedException e) {}` yang kosong di proyekmu dan pulihkan flag-nya.',
        ]),
        references(
          ['Javadoc Thread.State', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.State.html'],
          ['Oracle Java Tutorial: Guarded Blocks', 'https://docs.oracle.com/javase/tutorial/essential/concurrency/guardmeth.html'],
          ['Oracle Java Tutorial: Liveness (deadlock, starvation, livelock)', 'https://docs.oracle.com/javase/tutorial/essential/concurrency/liveness.html'],
          ['Javadoc ThreadMXBean.findDeadlockedThreads', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.management/java/lang/management/ThreadMXBean.html#findDeadlockedThreads()'],
        ),
      ],
    },
  },
  {
    after: 'jc-concurrenthashmap',
    module: {
      id: 'jr-concurrency-lanjutan',
      title: 'Concurrency Lanjutan: ReadWriteLock, StampedLock, Fork/Join, CyclicBarrier, Phaser & Semaphore',
      summary: 'Lock baca-tulis dan larangan upgrade, baca optimistis StampedLock, divide and conquer di ForkJoinPool, synchronizer untuk kerja bertahap, Semaphore sebagai bulkhead untuk virtual thread, dan tabel memilih alat yang tepat.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Hard',
      blocks: [
        paragraph('Sudah dibahas di modul lain: Java Memory Model, `ReentrantLock` dan lock ordering, atomic dan `LongAdder`, `ExecutorService`, `CompletableFuture`, `CountDownLatch` ([Concurrency Klasik](#java.jc-concurrency-klasik)); `ConcurrentHashMap` ([modulnya sendiri](#java.jc-concurrenthashmap)); virtual thread dan structured concurrency ([Virtual Threads](#java.java-virtual-threads)); serta kebocoran `ThreadLocal` ([JVM & GC](#java.jc-jvm-gc)). Modul ini membahas alat sisanya di `java.util.concurrent`. Kode ada di paket `konkuren`.'),
        heading('ReadWriteLock'),
        code('labs/java-backend/roadmap/.../konkuren/KursCache.java', `package id.playbook.roadmap.konkuren;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** Banyak pembaca boleh bersamaan, penulis eksklusif: cocok untuk data yang sering dibaca dan jarang diubah. */
public final class KursCache {

    private final Map<String, BigDecimal> kurs = new HashMap<>();
    private final ReentrantReadWriteLock kunci = new ReentrantReadWriteLock();

    public BigDecimal baca(String pasangan) {
        kunci.readLock().lock();
        try {
            return kurs.get(pasangan);
        } finally {
            kunci.readLock().unlock();
        }
    }

    public void gantiSemua(Map<String, BigDecimal> kursBaru) {
        kunci.writeLock().lock();             // menunggu semua pembaca selesai, lalu memblok pembaca baru
        try {
            kurs.clear();
            kurs.putAll(kursBaru);
        } finally {
            kunci.writeLock().unlock();
        }
    }
}`, 'java'),
        list([
          'Banyak thread boleh memegang read lock bersamaan; write lock eksklusif dan menunggu semua pembaca selesai.',
          '**Upgrade tidak didukung**: thread yang memegang read lock lalu memanggil `writeLock().lock()` menunggu dirinya sendiri selamanya (deadlock). Downgrade (write lalu read, lalu lepas write) diizinkan.',
          'Lock baca-tulis punya overhead. Bila bagian kritisnya singkat, `ConcurrentHashMap` atau snapshot immutable yang diganti utuh lewat `AtomicReference<Map<...>>` sering lebih sederhana dan lebih cepat. Untuk cache kurs yang diperbarui per menit, snapshot immutable biasanya pilihan terbaik.',
        ]),
        heading('StampedLock dan baca optimistis'),
        code('labs/java-backend/roadmap/.../konkuren/PosisiSaldo.java', `package id.playbook.roadmap.konkuren;

import java.util.concurrent.locks.StampedLock;

/** StampedLock: baca optimistis tanpa mengunci, lalu validasi; tidak reentrant dan tidak punya Condition. */
public final class PosisiSaldo {

    private final StampedLock kunci = new StampedLock();
    private long saldo;
    private long ditahan;

    public PosisiSaldo(long saldoAwal) {
        this.saldo = saldoAwal;
    }

    public void tahan(long nominal) {
        long stamp = kunci.writeLock();
        try {
            ditahan += nominal;
        } finally {
            kunci.unlockWrite(stamp);
        }
    }

    public long tersedia() {
        long stamp = kunci.tryOptimisticRead();     // tidak memblok penulis sama sekali
        long s = saldo;
        long d = ditahan;
        if (!kunci.validate(stamp)) {               // ada penulis di antaranya: dua nilai bisa tidak konsisten
            stamp = kunci.readLock();               // ulangi dengan read lock biasa
            try {
                s = saldo;
                d = ditahan;
            } finally {
                kunci.unlockRead(stamp);
            }
        }
        return s - d;
    }

    StampedLock kunci() {
        return kunci;
    }
}`, 'java'),
        paragraph('`tryOptimisticRead()` tidak mengunci apa pun, sehingga penulis tidak pernah tertahan oleh pembaca. Nilai yang dibaca baru boleh dipakai bila `validate(stamp)` masih true; bila ada penulis di tengah jalan, ulangi dengan read lock biasa. `StampedLock` tidak reentrant (mengunci dua kali di thread yang sama = deadlock) dan tidak punya `Condition`, jadi pakai hanya untuk bacaan sangat sering yang singkat.'),
        heading('Fork/Join'),
        code('labs/java-backend/roadmap/.../konkuren/JumlahMutasi.java', `package id.playbook.roadmap.konkuren;

import java.util.concurrent.RecursiveTask;

/** Divide and conquer di ForkJoinPool: pecah sampai di bawah ambang, kerjakan berurutan, lalu gabungkan. */
public class JumlahMutasi extends RecursiveTask<Long> {

    static final int AMBANG = 10_000;

    private final long[] nominal;
    private final int dari;
    private final int sampai;

    public JumlahMutasi(long[] nominal) {
        this(nominal, 0, nominal.length);
    }

    private JumlahMutasi(long[] nominal, int dari, int sampai) {
        this.nominal = nominal;
        this.dari = dari;
        this.sampai = sampai;
    }

    @Override
    protected Long compute() {
        if (sampai - dari <= AMBANG) {
            long total = 0;
            for (int i = dari; i < sampai; i++) total += nominal[i];
            return total;
        }
        int tengah = (dari + sampai) >>> 1;
        JumlahMutasi kiri = new JumlahMutasi(nominal, dari, tengah);
        JumlahMutasi kanan = new JumlahMutasi(nominal, tengah, sampai);
        kiri.fork();                         // masuk antrean thread ini; thread lain yang menganggur bisa mencurinya
        long hasilKanan = kanan.compute();   // kerjakan separuh lain sendiri, jangan fork keduanya lalu menunggu
        return hasilKanan + kiri.join();
    }
}`, 'java'),
        list([
          'Setiap thread pekerja di `ForkJoinPool` punya antrean sendiri. Pekerja yang menganggur **mencuri** tugas dari ujung antrean pekerja lain (work stealing), sehingga pembagian beban seimbang tanpa koordinasi pusat.',
          'Pola baku: `fork()` satu bagian, kerjakan bagian lain sendiri dengan `compute()`, lalu `join()`. Mem-`fork` keduanya lalu menunggu membuat thread saat ini hanya menganggur.',
          'Ambang yang terlalu kecil membuat biaya membuat tugas lebih besar dari kerjanya; ambang yang terlalu besar mengurangi paralelisme.',
          '`ForkJoinPool.commonPool()` dipakai bersama oleh parallel stream dan `CompletableFuture` tanpa executor. Untuk pekerjaan besar, buat pool sendiri; sejak Java 19 pool bisa ditutup dengan try-with-resources. Jangan jalankan I/O blocking di Fork/Join.',
        ]),
        heading('CyclicBarrier, Phaser, dan Semaphore'),
        code('labs/java-backend/roadmap/.../konkuren/KonkurensiLanjutanTest.java', `package id.playbook.roadmap.konkuren;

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
}`, 'java'),
        table(['Kebutuhan', 'Alat', 'Catatan'], [
          ['Banyak pembaca, penulis jarang, data besar', '`ReentrantReadWriteLock`', 'Tanpa upgrade; pertimbangkan snapshot immutable + `AtomicReference`'],
          ['Bacaan sangat sering dan singkat', '`StampedLock` (baca optimistis)', 'Tidak reentrant; `validate` wajib'],
          ['Pekerjaan CPU yang bisa dibelah rekursif', '`ForkJoinPool` + `RecursiveTask`', 'Bukan untuk I/O blocking'],
          ['Beberapa pekerja saling menunggu di akhir tiap putaran', '`CyclicBarrier`', 'Bisa dipakai ulang; aksi barrier jalan sekali per putaran'],
          ['Jumlah peserta berubah antar fase', '`Phaser`', 'Fleksibel: `register`, `arriveAndDeregister`'],
          ['Menunggu N kejadian, sekali saja', '`CountDownLatch`', 'Tidak bisa di-reset'],
          ['Membatasi panggilan serentak ke sumber daya', '`Semaphore`', 'Bulkhead; `release` di `finally`; `tryAcquire` dengan batas waktu agar gagal cepat'],
        ]),
        callout('tip', 'Virtual thread + Semaphore, bukan pool kecil', 'Dengan virtual thread, setiap request punya thread sendiri yang murah. Untuk membatasi beban ke sistem yang lambat (core banking, layanan kurs), jangan membuat pool virtual thread berukuran kecil; pakai `Semaphore` dengan jumlah izin sesuai kapasitas sistem tujuan, seperti test di atas. JEP 444 menganjurkan hal yang sama: virtual thread tidak perlu di-pool.'),
        ...quiz([
          ['JR-41', 'Thread yang sedang memegang read lock `ReentrantReadWriteLock` memanggil `writeLock().lock()`. Apa yang terjadi?', 'Deadlock: write lock menunggu semua pemegang read lock melepasnya, termasuk thread itu sendiri. `ReentrantReadWriteLock` tidak mendukung upgrade; lepaskan read lock dulu lalu periksa ulang kondisinya setelah mendapat write lock.'],
          ['JR-42', 'Pada StampedLock, mengapa hasil `tryOptimisticRead()` wajib diperiksa dengan `validate(stamp)` sebelum dipakai?', 'Baca optimistis tidak mengunci, jadi penulis bisa mengubah field di antara pembacaan dan nilai-nilai yang terbaca bisa tidak konsisten satu sama lain. `validate` bernilai false bila ada penulisan sejak stamp diambil; ulangi dengan read lock biasa.'],
          ['JR-43', 'Dalam RecursiveTask, mengapa pola `kiri.fork(); kanan.compute(); kiri.join()` lebih baik daripada mem-`fork` keduanya lalu `join` keduanya?', 'Thread saat ini langsung mengerjakan separuh pekerjaan alih-alih hanya menunggu, jumlah tugas di antrean lebih sedikit, dan separuh yang di-fork bisa dicuri pekerja lain yang menganggur. Mem-fork keduanya membuat thread saat ini menganggur sambil menunggu.'],
          ['JR-44', 'Bagaimana membatasi maksimal 3 panggilan serentak ke core banking bila request ditangani virtual thread?', 'Pakai `Semaphore` dengan 3 izin: `tryAcquire` dengan batas waktu sebelum memanggil, lalu `release` di `finally`. Bila izin tidak didapat dalam batas waktu, gagal cepat (misalnya HTTP 503). Tidak perlu membuat pool virtual thread berukuran 3.'],
        ]),
        ...practice('jr-concurrency-lanjutan', [
          'Ganti cache kurs berbasis `synchronized` dengan `ReadWriteLock`, lalu dengan `AtomicReference` ke map immutable, dan bandingkan kesederhanaannya.',
          'Tulis `RecursiveTask` untuk mencari transaksi terbesar di 10 juta data dan ukur pengaruh nilai ambang.',
          'Lindungi klien HTTP ke layanan lambat dengan `Semaphore` dan `tryAcquire(timeout)`, lalu kembalikan 503 saat penuh.',
          'Simulasikan settlement tiga cabang dengan `CyclicBarrier` yang menghitung total setiap putaran.',
        ]),
        references(
          ['Javadoc java.util.concurrent', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html'],
          ['Javadoc StampedLock', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html'],
          ['Javadoc ForkJoinPool', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html'],
          ['JEP 444: Virtual Threads', 'https://openjdk.org/jeps/444'],
        ),
      ],
    },
  },
  {
    after: 'jc-jvm-gc',
    module: {
      id: 'jr-jvm-classloading-referensi',
      title: 'JVM Lanjutan: Class Loading, Parent Delegation, Stack, JIT & Reference Types',
      summary: 'Tahap load-link-initialize dan kapan class diinisialisasi, error akibat inisialisasi gagal, hierarki dan isolasi class loader, area per thread dan StackOverflowError, membaca output PrintCompilation dan deoptimization, serta strong, soft, weak, phantom reference dan Cleaner.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Hard',
      blocks: [
        paragraph('[JVM Internals, GC & Diagnosis Memory](#java.jc-jvm-gc) membahas area memori, pemilihan GC (G1, ZGC, Parallel), flag JVM di container, `jcmd`/JFR, dan pola memory leak. Dasar JDK, JRE, JVM, dan JIT ada di [modul Day 2](#java.jdk-jre-jvm-jit-60-days-of-java-day-2). Modul ini melengkapinya dengan hal yang sering muncul saat debugging produksi: kapan class benar-benar diinisialisasi, mengapa "X cannot be cast to X" bisa terjadi, dan apa yang dilakukan JIT terhadap kode panas. Kode ada di paket `jvm`.'),
        heading('Siklus hidup class'),
        table(['Tahap', 'Isi', 'Kapan'], [
          ['Loading', 'Class loader membaca byte `.class` dan membuat objek `Class`', 'Saat class pertama kali dirujuk'],
          ['Linking: verification', 'Bytecode diperiksa keabsahannya', 'Sebelum inisialisasi'],
          ['Linking: preparation', 'Field static dialokasikan dengan nilai default', 'Sebelum inisialisasi'],
          ['Linking: resolution', 'Referensi simbolik diubah menjadi referensi langsung', 'Malas, saat pertama dipakai'],
          ['Initialization', '`<clinit>`: field static dan blok static, sekali, thread-safe', 'Pemakaian aktif pertama: `new`, method static, field static bukan konstanta, `Class.forName(nama)`, subclass diinisialisasi'],
          ['Unloading', 'Class dibuang bersama class loader-nya', 'Saat class loader tidak terjangkau lagi'],
        ]),
        code('labs/java-backend/roadmap/.../jvm/KelasContoh.java', `package id.playbook.roadmap.jvm;

import java.util.ArrayList;
import java.util.List;

/** Class-class kecil untuk mengamati kapan JVM memuat dan menginisialisasi class. */
public final class KelasContoh {

    /** Dipisah agar membaca LOG tidak ikut memicu inisialisasi class yang diamati. */
    public static final List<String> LOG = new ArrayList<>();

    private KelasContoh() {
    }

    public static class Konfigurasi {
        public static final String NAMA_BANK = "Bank Fiktif";        // konstanta waktu kompilasi: di-inline pemakai
        public static final String VERSI = String.valueOf(2);        // bukan konstanta: akses memicu inisialisasi

        static {
            LOG.add("Konfigurasi diinisialisasi");
        }
    }

    public static class Dimuat {
        static {
            LOG.add("Dimuat diinisialisasi");
        }
    }

    public static class RusakSaatInit {
        static final int BATAS = bacaBatasDariEnv();

        static int bacaBatasDariEnv() {
            throw new IllegalStateException("variabel BATAS_TRANSFER tidak ada");
        }
    }

    public static class Plugin {
        public String nama() {
            return "plugin kurs";
        }
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../jvm/ClassLoadingTest.java', `package id.playbook.roadmap.jvm;

import id.playbook.roadmap.jvm.KelasContoh.Plugin;
import org.junit.jupiter.api.Test;

import java.net.URL;
import java.net.URLClassLoader;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ClassLoadingTest {

    @Test
    void konstantaWaktuKompilasiTidakMemicuInisialisasi() {
        KelasContoh.LOG.clear();
        assertThat(KelasContoh.Konfigurasi.NAMA_BANK).isEqualTo("Bank Fiktif");
        assertThat(KelasContoh.LOG).isEmpty();                        // nilainya sudah ditempel di class ini
        assertThat(KelasContoh.Konfigurasi.VERSI).isEqualTo("2");
        assertThat(KelasContoh.LOG).containsExactly("Konfigurasi diinisialisasi");
    }

    @Test
    void forNameBisaMemuatTanpaMenginisialisasi() throws Exception {
        KelasContoh.LOG.clear();
        String nama = "id.playbook.roadmap.jvm.KelasContoh$Dimuat";
        Class<?> c = Class.forName(nama, false, getClass().getClassLoader());   // load + link, tanpa <clinit>
        assertThat(c.getSimpleName()).isEqualTo("Dimuat");
        assertThat(KelasContoh.LOG).isEmpty();
        Class.forName(nama);                                                     // versi satu argumen: inisialisasi
        assertThat(KelasContoh.LOG).containsExactly("Dimuat diinisialisasi");
    }

    @Test
    void initGagalSekaliMakaClassRusakSelamanya() {
        assertThatThrownBy(() -> System.out.println(KelasContoh.RusakSaatInit.BATAS))
                .isInstanceOf(ExceptionInInitializerError.class)
                .hasCauseInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> System.out.println(KelasContoh.RusakSaatInit.BATAS))   // percobaan kedua
                .isInstanceOf(NoClassDefFoundError.class)
                .hasMessageContaining("Could not initialize class");
        assertThatThrownBy(() -> Class.forName("id.playbook.roadmap.jvm.TidakAda"))
                .isInstanceOf(ClassNotFoundException.class);
    }

    @Test
    void hierarkiClassLoader() {
        assertThat(String.class.getClassLoader()).isNull();                                    // bootstrap
        assertThat(java.sql.Connection.class.getClassLoader().getName()).isEqualTo("platform");
        ClassLoader app = Plugin.class.getClassLoader();
        assertThat(app.getName()).isEqualTo("app");
        assertThat(app.getParent()).isSameAs(ClassLoader.getPlatformClassLoader());
        assertThat(app.getParent().getParent()).isNull();
    }

    @Test
    void parentDelegationDanIsolasiClassLoader() throws Exception {
        URL kelasKita = Plugin.class.getProtectionDomain().getCodeSource().getLocation();   // target/classes/
        String nama = Plugin.class.getName();

        try (URLClassLoader patuh = new URLClassLoader(new URL[]{kelasKita}, Plugin.class.getClassLoader())) {
            assertThat(patuh.loadClass(nama)).isSameAs(Plugin.class);       // parent menemukan duluan: class yang sama
        }
        try (URLClassLoader a = new URLClassLoader(new URL[]{kelasKita}, null);   // parent = bootstrap
             URLClassLoader b = new URLClassLoader(new URL[]{kelasKita}, null)) {
            Class<?> versiA = a.loadClass(nama);
            Class<?> versiB = b.loadClass(nama);
            assertThat(versiA.getName()).isEqualTo(versiB.getName());
            assertThat(versiA).isNotSameAs(versiB).isNotSameAs(Plugin.class);   // nama sama, class berbeda
            Object objekB = versiB.getDeclaredConstructor().newInstance();
            assertThatThrownBy(() -> {
                Plugin p = (Plugin) objekB;            // Plugin di sini = versi milik loader "app"
            })
                    .isInstanceOf(ClassCastException.class)
                    .hasMessageContaining("cannot be cast to class " + nama)
                    .hasMessageContaining("loader 'app'");
        }
    }

    @Test
    void ukuranStackMenentukanKedalamanRekursi() throws InterruptedException {
        int kecil = kedalamanMaksimum(256 * 1024);
        int besar = kedalamanMaksimum(8 * 1024 * 1024);
        assertThat(besar).isGreaterThan(kecil * 4);
    }

    private static int kedalamanMaksimum(long ukuranStack) throws InterruptedException {
        int[] hasil = new int[1];
        Runnable uji = () -> {
            int[] dalam = {0};
            try {
                turun(dalam);
            } catch (StackOverflowError e) {
                hasil[0] = dalam[0];
            }
        };
        Thread t = new Thread(null, uji, "uji-stack", ukuranStack);   // -Xss untuk satu thread
        t.start();
        t.join();
        return hasil[0];
    }

    private static void turun(int[] kedalaman) {
        kedalaman[0]++;
        turun(kedalaman);
    }
}`, 'java'),
        table(['Error', 'Arti', 'Yang dicari'], [
          ['`ClassNotFoundException`', 'Class dicari lewat nama (`Class.forName`, class loader) dan tidak ditemukan', 'Dependency tidak ada di classpath, salah nama'],
          ['`ExceptionInInitializerError`', 'Inisialisasi static gagal untuk pertama kali', '`getCause()`: konfigurasi hilang, parsing gagal'],
          ['`NoClassDefFoundError: Could not initialize class X`', 'Inisialisasi X pernah gagal; class ditandai rusak selamanya di JVM itu', 'Error **pertama** di log, bukan yang berulang'],
          ['`NoClassDefFoundError` (tanpa pesan itu)', 'Class ada saat kompilasi tetapi tidak ada saat runtime', 'Versi dependency berbeda antara build dan deploy'],
        ]),
        callout('tip', 'Holder idiom: singleton malas tanpa lock', 'Karena inisialisasi class dijamin sekali dan thread-safe, `private static class Holder { static final Layanan INSTANCE = new Layanan(); }` membuat objek hanya saat `Holder.INSTANCE` pertama kali diakses, tanpa `synchronized` dan tanpa double-checked locking.'),
        heading('Class loader dan parent delegation'),
        list([
          '**Bootstrap** memuat modul inti seperti `java.base` (`getClassLoader()` bernilai `null`), **platform** memuat modul seperti `java.sql`, dan **app** memuat class aplikasi dari classpath/module path.',
          'Sebelum mencari sendiri, setiap class loader bertanya ke induknya dulu. Akibatnya `java.lang.String` palsu di classpath tidak pernah terpakai, dan class inti hanya punya satu definisi.',
          'Identitas class adalah **nama + class loader**. Class bernama sama dari dua loader berbeda adalah dua tipe berbeda. Kasus nyata: sistem plugin, server aplikasi, dan restart class loader Spring Boot DevTools.',
          'Framework dan SPI sering memakai thread context class loader (`Thread.currentThread().getContextClassLoader()`) untuk memuat class milik aplikasi dari dalam library.',
        ]),
        code('labs/java-backend/roadmap/.../jvm/DemoDuaLoader.java', `package id.playbook.roadmap.jvm;

import java.net.URL;
import java.net.URLClassLoader;

/** Jalankan: java -cp target/classes id.playbook.roadmap.jvm.DemoDuaLoader */
public class DemoDuaLoader {

    public static void main(String[] args) throws Exception {
        URL lokasi = KelasContoh.Plugin.class.getProtectionDomain().getCodeSource().getLocation();
        try (URLClassLoader terpisah = new URLClassLoader(new URL[]{lokasi}, null)) {
            Object plugin = terpisah.loadClass(KelasContoh.Plugin.class.getName()).getDeclaredConstructor().newInstance();
            KelasContoh.Plugin p = (KelasContoh.Plugin) plugin;     // nama class sama, loader berbeda
            System.out.println(p.nama());
        }
    }
}`, 'java'),
        code('Output asli', `Exception in thread "main" java.lang.ClassCastException: class id.playbook.roadmap.jvm.KelasContoh$Plugin cannot be cast to class id.playbook.roadmap.jvm.KelasContoh$Plugin (id.playbook.roadmap.jvm.KelasContoh$Plugin is in unnamed module of loader java.net.URLClassLoader @1f32e575; id.playbook.roadmap.jvm.KelasContoh$Plugin is in unnamed module of loader 'app')
\tat id.playbook.roadmap.jvm.DemoDuaLoader.main(DemoDuaLoader.java:13)`, 'text'),
        heading('Area per thread'),
        table(['Area', 'Isi', 'Bila habis'], [
          ['PC register', 'Alamat instruksi bytecode yang sedang dijalankan thread itu', '-'],
          ['JVM stack', 'Satu frame per pemanggilan method: variabel lokal, operand stack, referensi ke constant pool', '`StackOverflowError`; ukuran diatur `-Xss` atau parameter `stackSize` pada konstruktor `Thread`'],
          ['Native method stack', 'Frame untuk kode native (JNI)', '`StackOverflowError` atau crash native'],
        ]),
        paragraph('Test `ukuranStackMenentukanKedalamanRekursi` memperlihatkan kedalaman rekursi maksimum jauh lebih besar di thread dengan stack 8 MB dibanding 256 KB. Platform thread memesan stack tetap; stack virtual thread disimpan di heap dan tumbuh sesuai kebutuhan, sehingga jutaan virtual thread tetap murah.'),
        heading('JIT: tier kompilasi dan deoptimization'),
        code('labs/java-backend/roadmap/.../jvm/PanasJit.java', `package id.playbook.roadmap.jvm;

/**
 * Amati JIT: java -XX:+PrintCompilation -cp target/classes id.playbook.roadmap.jvm.PanasJit | findstr PanasJit
 * (Linux/macOS: | grep PanasJit). Tambahkan -XX:+PrintCodeCache untuk ringkasan code cache saat JVM berhenti.
 */
public class PanasJit {

    static long biayaAdmin(long nominal) {
        return nominal < 1_000_000 ? 0 : nominal / 1_000 + 2_500;    // method kecil yang sangat sering dipanggil
    }

    public static void main(String[] args) {
        long total = 0;
        for (long i = 0; i < 50_000_000L; i++) {
            total += biayaAdmin(i % 5_000_000);
        }
        System.out.println("total biaya=" + total);
    }
}`, 'java'),
        code('java -XX:+PrintCompilation -XX:+PrintCodeCache ... (OpenJDK 21.0.2, hanya baris PanasJit, dipotong)', `    441   82       3       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)
    442   83       4       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)
    444   82       3       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)   made not entrant
    453   84 %     3       id.playbook.roadmap.jvm.PanasJit::main @ 4 (43 bytes)
    456   86 %     4       id.playbook.roadmap.jvm.PanasJit::main @ 4 (43 bytes)
    469   83       4       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)   made not entrant
    470   87       3       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)
    472   89       4       id.playbook.roadmap.jvm.PanasJit::biayaAdmin (22 bytes)
   1044   90 %     4       id.playbook.roadmap.jvm.PanasJit::main @ 4 (43 bytes)   made not entrant
total biaya=219980000000
CodeHeap 'non-profiled nmethods': size=120000Kb used=49Kb max_used=49Kb free=119950Kb
CodeHeap 'profiled nmethods': size=120000Kb used=165Kb max_used=165Kb free=119834Kb
CodeHeap 'non-nmethods': size=5760Kb used=1259Kb max_used=1272Kb free=4501Kb`, 'text'),
        table(['Kolom/tanda', 'Arti'], [
          ['Kolom 1 dan 2', 'Milidetik sejak JVM mulai, nomor kompilasi'],
          ['Tier `3`', 'C1 dengan profiling penuh: kode cepat dikompilasi sambil mengumpulkan statistik cabang dan tipe'],
          ['Tier `4`', 'C2: kode dioptimasi agresif berdasarkan profil dari tier 3'],
          ['`%` dan `@ 4`', 'On-stack replacement (OSR): loop yang sedang berjalan diganti versi terkompilasi di bytecode index 4'],
          ['`made not entrant`', 'Versi terkompilasi itu tidak dipakai lagi oleh pemanggilan baru: diganti tier yang lebih tinggi atau dibatalkan (deoptimization)'],
        ]),
        paragraph('Perhatikan nomor 83: `biayaAdmin` versi C2 dibuang pada milidetik 469. Selama satu juta iterasi pertama, nominal selalu di bawah satu juta, jadi C2 mengompilasi seolah-olah cabang kedua tidak pernah dipakai. Begitu nominal besar muncul, asumsi itu salah, kode dideoptimasi, lalu dikompilasi ulang (nomor 87 dan 89). Menjalankan ulang dengan `-Xlog:deoptimization=debug` memastikan alasannya: `biayaAdmin ... trap_bci=5 ... unstable_if`, yaitu cabang `if` yang profilnya berubah. Di produksi, pola ini terlihat sebagai lonjakan latensi sesaat setelah pola trafik berubah. Bila code cache penuh, JVM mencetak `CodeCache is full. Compiler has been disabled.` dan aplikasi berjalan jauh lebih lambat; ukurannya diatur `-XX:ReservedCodeCacheSize` dan pemakaiannya dicek dengan `jcmd <pid> Compiler.codecache`.'),
        heading('Strong, soft, weak, dan phantom reference'),
        table(['Jenis', 'Dibersihkan GC', 'Dipakai untuk'], [
          ['Strong (biasa)', 'Tidak, selama masih terjangkau', 'Semua referensi sehari-hari'],
          ['`SoftReference`', 'Sebelum `OutOfMemoryError`, saat memori menipis', 'Cache sensitif memori; perilakunya sulit ditebak, lebih baik pakai Caffeine dengan batas ukuran'],
          ['`WeakReference`', 'Pada GC berikutnya bila hanya dijangkau referensi lemah', '`WeakHashMap`, metadata yang menempel pada objek lain, listener'],
          ['`PhantomReference`', 'Setelah objek tidak terjangkau; `get()` selalu null', 'Membersihkan sumber daya di luar heap; dasar dari `Cleaner`'],
        ]),
        code('labs/java-backend/roadmap/.../jvm/SambunganHsm.java', `package id.playbook.roadmap.jvm;

import java.lang.ref.Cleaner;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Sumber daya di luar heap (mis. sesi ke HSM fiktif). Pola resmi pengganti finalize():
 * close() eksplisit lewat try-with-resources, Cleaner hanya jaring pengaman bila lupa ditutup.
 */
public final class SambunganHsm implements AutoCloseable {

    private static final Cleaner CLEANER = Cleaner.create();

    /** Aksi pembersihan TIDAK boleh mereferensikan SambunganHsm; bila iya, objeknya tidak pernah bisa di-GC. */
    private static final class Pembersih implements Runnable {
        private final AtomicInteger jumlahDitutup;

        Pembersih(AtomicInteger jumlahDitutup) {
            this.jumlahDitutup = jumlahDitutup;
        }

        @Override
        public void run() {
            jumlahDitutup.incrementAndGet();    // di sini: lepaskan handle native, tutup sesi, dst.
        }
    }

    private final Cleaner.Cleanable cleanable;

    public SambunganHsm(AtomicInteger jumlahDitutup) {
        this.cleanable = CLEANER.register(this, new Pembersih(jumlahDitutup));
    }

    @Override
    public void close() {
        cleanable.clean();                      // aksi dijalankan paling banyak sekali
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../jvm/ReferensiTest.java', `package id.playbook.roadmap.jvm;

import org.junit.jupiter.api.Test;

import java.lang.ref.PhantomReference;
import java.lang.ref.ReferenceQueue;
import java.lang.ref.WeakReference;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;

import static org.assertj.core.api.Assertions.assertThat;

class ReferensiTest {

    /** System.gc() hanya permintaan; ulangi beberapa kali sampai kondisinya terpenuhi. */
    static boolean setelahGc(BooleanSupplier kondisi) throws InterruptedException {
        for (int i = 0; i < 50; i++) {
            if (kondisi.getAsBoolean()) return true;
            System.gc();
            Thread.sleep(20);
        }
        return kondisi.getAsBoolean();
    }

    @Test
    void weakReferenceDilepasBegituTidakAdaReferensiKuat() throws InterruptedException {
        Object sesi = new Object();
        WeakReference<Object> lemah = new WeakReference<>(sesi);
        assertThat(lemah.get()).isSameAs(sesi);
        sesi = null;                                         // referensi kuat terakhir hilang
        assertThat(setelahGc(() -> lemah.get() == null)).isTrue();
    }

    @Test
    void weakHashMapMembuangEntriYangKeynyaTidakDipakaiLagi() throws InterruptedException {
        Map<Object, String> metadata = new WeakHashMap<>();
        Object kunci = new Object();
        metadata.put(kunci, "sesi nasabah");
        metadata.put("REK-LITERAL", "tidak pernah hilang");   // literal String selalu dijangkau constant pool
        kunci = null;
        assertThat(setelahGc(() -> metadata.size() == 1)).isTrue();
        assertThat(metadata).containsOnlyKeys("REK-LITERAL");
    }

    @Test
    void valueYangMenunjukKeKeyMembuatEntriAbadi() throws InterruptedException {
        Map<Object, List<Object>> bocor = new WeakHashMap<>();
        Object kunci = new Object();
        bocor.put(kunci, List.of(kunci));                    // value menyimpan referensi kuat ke key
        kunci = null;
        assertThat(setelahGc(() -> bocor.isEmpty())).isFalse();
    }

    @Test
    void phantomReferenceTidakPernahMengembalikanObjek() throws InterruptedException {
        ReferenceQueue<Object> antrean = new ReferenceQueue<>();
        Object buffer = new byte[1024];
        PhantomReference<Object> hantu = new PhantomReference<>(buffer, antrean);
        assertThat(hantu.get()).isNull();                    // selalu null, bahkan saat objek masih hidup
        buffer = null;
        assertThat(setelahGc(() -> antrean.poll() != null)).isTrue();   // tanda: objek sudah tidak terjangkau
    }

    @Test
    void cleanerJalanSekaliLewatCloseAtauSetelahGc() throws InterruptedException {
        AtomicInteger ditutup = new AtomicInteger();
        try (SambunganHsm hsm = new SambunganHsm(ditutup)) {
            hsm.close();                                     // close kedua (otomatis) tidak menjalankan ulang
        }
        assertThat(ditutup.get()).isEqualTo(1);

        new SambunganHsm(ditutup);                           // lupa ditutup
        assertThat(setelahGc(() -> ditutup.get() == 2)).isTrue();   // jaring pengaman Cleaner
    }
}`, 'java'),
        callout('warn', 'finalize() sudah ditandai untuk dihapus', 'Sejak JDK 18, `Object.finalize()` deprecated for removal (JEP 421): waktunya tidak pasti, memperlambat GC, dan bisa "menghidupkan kembali" objek. Penggantinya: `AutoCloseable` + try-with-resources sebagai jalur utama, dan `Cleaner` hanya sebagai jaring pengaman. Aksi `Cleaner` tidak boleh mereferensikan objek yang diawasinya; bila iya, objek itu tidak pernah bisa dibersihkan.'),
        ...quiz([
          ['JR-45', 'Request pertama gagal dengan ExceptionInInitializerError, lalu request berikutnya gagal dengan "NoClassDefFoundError: Could not initialize class X". Apa hubungannya dan di mana mencari akar masalahnya?', 'Inisialisasi static X gagal sekali, sehingga JVM menandai X rusak dan setiap pemakaian berikutnya melempar `NoClassDefFoundError`. Akar masalahnya ada di cause error pertama (misalnya konfigurasi yang hilang). Cari kemunculan pertama di log, bukan error yang berulang.'],
          ['JR-46', 'Mengapa mengakses `static final String NAMA_BANK = "Bank Fiktif"` tidak menjalankan blok static class pemiliknya?', 'Itu konstanta waktu kompilasi: compiler menempelkan nilainya langsung ke class pemakai, sehingga saat runtime tidak ada rujukan ke class pemilik dan class itu tidak perlu diinisialisasi. Field static yang nilainya dihitung saat runtime memicu inisialisasi.'],
          ['JR-47', 'Muncul error "class X cannot be cast to class X (X is in unnamed module of loader \'app\'; X is in ... URLClassLoader)". Apa artinya?', 'Ada dua class bernama X yang dimuat oleh dua class loader berbeda, dan bagi JVM keduanya tipe yang berbeda. Biasanya terjadi di sistem plugin atau restart loader seperti DevTools. Pastikan tipe yang dipakai bersama dimuat oleh class loader induk yang sama.'],
          ['JR-48', 'Pada output `-XX:+PrintCompilation`, apa arti tanda `%` dan tulisan "made not entrant"?', '`%` menandai kompilasi on-stack replacement: loop yang sedang berjalan diganti versi terkompilasi tanpa menunggu method dipanggil ulang. "made not entrant" berarti versi terkompilasi itu tidak dipakai lagi oleh pemanggilan baru, karena diganti tier yang lebih tinggi atau dideoptimasi setelah asumsinya ternyata salah.'],
          ['JR-49', 'Mengapa `WeakHashMap` yang key-nya literal String tidak pernah mengecil?', 'Literal String disimpan di string pool dan tetap dirujuk kuat selama class yang memakainya dimuat, sehingga key itu tidak pernah hanya dijangkau referensi lemah. Hal yang sama terjadi bila value merujuk balik ke key-nya.'],
        ]),
        ...practice('jr-jvm-classloading-referensi', [
          'Jalankan `PanasJit` dengan `-XX:+PrintCompilation`, lalu ubah rentang nominal agar kedua cabang terpakai sejak awal dan bandingkan jumlah "made not entrant".',
          'Buat class dengan blok static yang gagal dan amati dua error berbeda pada dua akses pertama.',
          'Ganti satu pemakaian `finalize()` atau "ditutup oleh GC" di kode lama dengan `AutoCloseable` + `Cleaner`.',
          'Ambil `jcmd <pid> VM.classloaders` dari layananmu dan identifikasi class loader yang dipakai framework-nya.',
        ]),
        references(
          ['JVMS Chapter 5: Loading, Linking, and Initializing', 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html'],
          ['Javadoc java.lang.ref', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ref/package-summary.html'],
          ['Javadoc ClassLoader', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html'],
          ['JEP 421: Deprecate Finalization for Removal', 'https://openjdk.org/jeps/421'],
        ),
      ],
    },
  },
  {
    after: 'jr-jvm-classloading-referensi',
    module: {
      id: 'jr-anotasi-refleksi-proxy',
      title: 'Anotasi, Refleksi, Dynamic Proxy & MethodHandle: Mesin di Balik Framework',
      summary: 'Anotasi bawaan dan meta-anotasi, retensi yang menentukan apa yang terlihat saat runtime, Reflection API dan enkapsulasi kuat JDK, pembungkusan exception oleh Method.invoke, dynamic proxy untuk audit, MethodHandle dan VarHandle, serta annotation processor yang berjalan di dalam javac.',
      track: CORE, ...src, duration: '3 jam', level: 'Hard',
      blocks: [
        paragraph('[Java Intermediate](#java.java-intermediate-sampai-advanced) memperlihatkan anotasi kustom yang dibaca dengan refleksi; jebakan self-invocation pada proxy Spring ada di [JPA Mendalam](#java.jc-jpa-mendalam); kebutuhan reflection hint untuk native image ada di [GraalVM Native Image](#java.jc-graalvm-native-aot). Modul ini membuka mesinnya: cara anotasi disimpan dan dibaca, cara framework memanggil method yang tidak ia kenal, dan cara membuat proxy seperti yang dipakai `@Transactional`. Kode ada di paket `refleksi`.'),
        heading('Anotasi bawaan dan meta-anotasi'),
        table(['Anotasi', 'Retensi', 'Fungsi'], [
          ['`@Override`', 'SOURCE', 'Compiler memastikan method benar-benar meng-override'],
          ['`@Deprecated(since, forRemoval)`', 'RUNTIME', 'Peringatan saat dipakai; `forRemoval = true` memberi peringatan lebih keras'],
          ['`@SuppressWarnings("...")`', 'SOURCE', 'Mematikan warning tertentu; persempit cakupannya'],
          ['`@FunctionalInterface`', 'RUNTIME', 'Compiler memastikan tepat satu method abstrak'],
          ['`@SafeVarargs`', 'RUNTIME', 'Menyatakan varargs generik aman (method final/static/private)'],
        ]),
        table(['Meta-anotasi', 'Arti'], [
          ['`@Retention`', '`SOURCE` (dibuang compiler), `CLASS` (default; ada di `.class`, tidak terlihat refleksi), `RUNTIME` (bisa dibaca refleksi)'],
          ['`@Target`', 'Tempat yang boleh diberi anotasi: `TYPE`, `FIELD`, `METHOD`, `PARAMETER`, `TYPE_USE`, ...'],
          ['`@Inherited`', 'Anotasi pada class induk ikut terbaca di subclass; hanya untuk anotasi class, tidak dari interface'],
          ['`@Repeatable`', 'Anotasi yang sama boleh ditulis berkali-kali; dibaca dengan `getAnnotationsByType`'],
          ['`@Documented`', 'Ikut tampil di Javadoc'],
        ]),
        code('labs/java-backend/roadmap/.../refleksi/Anotasi.java', `package id.playbook.roadmap.refleksi;

import java.lang.annotation.ElementType;
import java.lang.annotation.Inherited;
import java.lang.annotation.Repeatable;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Kumpulan anotasi buatan sendiri untuk lab; masing-masing menunjukkan satu meta-anotasi. */
public final class Anotasi {

    private Anotasi() {
    }

    /** Disimpan sampai runtime dan hanya boleh di field. */
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.FIELD)
    public @interface Sensitif {
        int tampil() default 4;          // elemen anotasi: primitif, String, Class, enum, anotasi, atau array-nya
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface Audit {
        String aksi();
    }

    /** Retensi CLASS (default): ada di file .class, tetapi tidak terlihat lewat refleksi. */
    @Retention(RetentionPolicy.CLASS)
    @Target(ElementType.TYPE)
    public @interface JejakBuild {
    }

    /** @Inherited: anotasi di class induk ikut terbaca di subclass (hanya untuk anotasi class, bukan interface). */
    @Inherited
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.TYPE)
    public @interface Domain {
        String value();
    }

    @Repeatable(DaftarJadwal.class)
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface Jadwal {
        String value();
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface DaftarJadwal {
        Jadwal[] value();
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../refleksi/Domain.java', `package id.playbook.roadmap.refleksi;

import java.math.BigDecimal;

/** Class domain untuk lab refleksi (data fiktif). */
public final class Domain {

    private Domain() {
    }

    @Anotasi.Domain("nasabah")
    @Anotasi.JejakBuild
    public static class DataNasabah {
        private static final String SUMBER = "core";       // static: dilewati penyamar
        private final String nama;
        @Anotasi.Sensitif
        private final String nik;
        @Anotasi.Sensitif(tampil = 2)
        private final String noPonsel;

        public DataNasabah(String nama, String nik, String noPonsel) {
            this.nama = nama;
            this.nik = nik;
            this.noPonsel = noPonsel;
        }
    }

    public static class NasabahPrioritas extends DataNasabah {   // mewarisi @Domain karena @Inherited
        public NasabahPrioritas(String nama, String nik, String noPonsel) {
            super(nama, nik, noPonsel);
        }
    }

    public interface LayananTransfer {
        String transfer(String dari, String ke, BigDecimal nominal);

        BigDecimal saldo(String rekening) throws java.io.IOException;
    }

    public static class LayananTransferBank implements LayananTransfer {
        @Override
        @Anotasi.Audit(aksi = "TRANSFER")
        public String transfer(String dari, String ke, BigDecimal nominal) {
            if (nominal.signum() <= 0) throw new IllegalArgumentException("nominal harus positif");
            return "TRX-" + dari.substring(6) + "-" + ke.substring(6);
        }

        @Override
        @Anotasi.Jadwal("08:00")
        @Anotasi.Jadwal("16:00")
        public BigDecimal saldo(String rekening) throws java.io.IOException {
            if (rekening.startsWith("0")) throw new java.io.IOException("core banking tidak merespons");
            return new BigDecimal("1500000");
        }

        @Deprecated(since = "2.0", forRemoval = true)
        public String transferLama(String dari, String ke) {
            return "pakai transfer(dari, ke, nominal)";
        }
    }
}`, 'java'),
        heading('Reflection API'),
        code('labs/java-backend/roadmap/.../refleksi/Penyamar.java', `package id.playbook.roadmap.refleksi;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.StringJoiner;

/** Membuat ringkasan objek untuk log: field bertanda @Sensitif disamarkan. Cara kerjanya mirip library logging/serializer. */
public final class Penyamar {

    private Penyamar() {
    }

    public static String ringkas(Object objek) {
        Class<?> tipe = objek.getClass();
        StringJoiner hasil = new StringJoiner(", ", tipe.getSimpleName() + "[", "]");
        for (Field f : tipe.getDeclaredFields()) {                 // semua field yang dideklarasikan, termasuk private
            if (Modifier.isStatic(f.getModifiers())) continue;
            f.setAccessible(true);                                  // boleh: class ini ada di modul (unnamed) yang sama
            Object nilai = baca(f, objek);
            Anotasi.Sensitif sensitif = f.getAnnotation(Anotasi.Sensitif.class);
            hasil.add(f.getName() + "=" + (sensitif == null ? nilai : samarkan(String.valueOf(nilai), sensitif.tampil())));
        }
        return hasil.toString();
    }

    private static Object baca(Field f, Object objek) {
        try {
            return f.get(objek);
        } catch (IllegalAccessException e) {
            throw new IllegalStateException(e);
        }
    }

    static String samarkan(String teks, int tampil) {
        if (teks.length() <= tampil) return "*".repeat(teks.length());
        return "*".repeat(teks.length() - tampil) + teks.substring(teks.length() - tampil);
    }
}`, 'java'),
        table(['API', 'Mengembalikan'], [
          ['`getDeclaredFields()` / `getDeclaredMethods()`', 'Semua yang dideklarasikan class itu, termasuk private; tanpa warisan'],
          ['`getFields()` / `getMethods()`', 'Hanya public, termasuk warisan'],
          ['`getDeclaredConstructor(...).newInstance(...)`', 'Objek baru (pengganti `Class.newInstance` yang deprecated)'],
          ['`Field.get/set`, `Method.invoke`', 'Membaca/menulis field dan memanggil method; butuh `setAccessible(true)` untuk yang private'],
          ['`getRecordComponents()`', 'Komponen record beserta accessor-nya'],
        ]),
        list([
          '`setAccessible(true)` hanya berhasil bila paket target terbuka untuk modul pemanggil. Sejak JDK 17 (JEP 403) internal JDK tertutup rapat; satu-satunya jalan adalah opsi peluncuran eksplisit `--add-opens`, misalnya `--add-opens java.base/java.lang=ALL-UNNAMED`.',
          '`Method.invoke` membungkus exception dari method target dalam `InvocationTargetException`; penyebab aslinya ada di `getCause()`.',
          'Refleksi melewati pemeriksaan compiler, lebih lambat, dan rusak diam-diam saat nama field atau method diubah. Native image butuh metadata refleksi tambahan.',
        ]),
        code('labs/java-backend/roadmap/.../refleksi/RefleksiTest.java', `package id.playbook.roadmap.refleksi;

import id.playbook.roadmap.refleksi.Domain.DataNasabah;
import id.playbook.roadmap.refleksi.Domain.LayananTransfer;
import id.playbook.roadmap.refleksi.Domain.LayananTransferBank;
import id.playbook.roadmap.refleksi.Domain.NasabahPrioritas;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.lang.reflect.InaccessibleObjectException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.lang.reflect.UndeclaredThrowableException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RefleksiTest {

    @Test
    void anotasiDibacaSaatRuntimeUntukMenyamarkanLog() {
        DataNasabah n = new DataNasabah("Siti Rahma", "3273014501900001", "081234567890");
        assertThat(Penyamar.ringkas(n)).isEqualTo("DataNasabah[nama=Siti Rahma, nik=************0001, noPonsel=**********90]");
    }

    @Test
    void retensiMenentukanApaYangTerlihatLewatRefleksi() throws Exception {
        Class<DataNasabah> c = DataNasabah.class;
        assertThat(c.getAnnotation(Anotasi.Domain.class).value()).isEqualTo("nasabah");
        assertThat(c.getAnnotation(Anotasi.JejakBuild.class)).isNull();                   // RetentionPolicy.CLASS
        assertThat(NasabahPrioritas.class.getAnnotation(Anotasi.Domain.class)).isNotNull();   // @Inherited

        Method lama = LayananTransferBank.class.getMethod("transferLama", String.class, String.class);
        Deprecated d = lama.getAnnotation(Deprecated.class);
        assertThat(d.since()).isEqualTo("2.0");
        assertThat(d.forRemoval()).isTrue();
        Method saldo = LayananTransferBank.class.getMethod("saldo", String.class);
        assertThat(saldo.getAnnotationsByType(Anotasi.Jadwal.class))                    // @Repeatable
                .extracting(Anotasi.Jadwal::value).containsExactly("08:00", "16:00");
        assertThat(saldo.getAnnotation(Override.class)).isNull();                         // @Override retensi SOURCE
    }

    @Test
    void declaredFieldsTermasukPrivateFieldsHanyaPublic() {
        assertThat(Arrays.stream(DataNasabah.class.getDeclaredFields()).map(f -> f.getName()))
                .containsExactlyInAnyOrder("SUMBER", "nama", "nik", "noPonsel");
        assertThat(DataNasabah.class.getFields()).isEmpty();                              // tidak ada field public
    }

    @Test
    void enkapsulasiKuatJdkMenolakSetAccessible() throws Exception {
        var value = String.class.getDeclaredField("value");
        assertThatThrownBy(() -> value.setAccessible(true))
                .isInstanceOf(InaccessibleObjectException.class)
                .hasMessageContaining("module java.base does not \\"opens java.lang\\" to unnamed module");
    }

    @Test
    void methodInvokeMembungkusExceptionTarget() throws Exception {
        Method transfer = LayananTransfer.class.getMethod("transfer", String.class, String.class, BigDecimal.class);
        Object hasil = transfer.invoke(new LayananTransferBank(), "1111112222", "3333334444", new BigDecimal("50000"));
        assertThat(hasil).isEqualTo("TRX-2222-4444");
        assertThatThrownBy(() -> transfer.invoke(new LayananTransferBank(), "1111112222", "3333334444", BigDecimal.ZERO))
                .isInstanceOf(InvocationTargetException.class)
                .hasCauseInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void dynamicProxyMencatatSetiapPanggilan() throws Exception {
        List<String> log = new ArrayList<>();
        LayananTransfer layanan = ProxyAudit.bungkus(LayananTransfer.class, new LayananTransferBank(), log);

        assertThat(Proxy.isProxyClass(layanan.getClass())).isTrue();
        assertThat(layanan).isNotInstanceOf(LayananTransferBank.class);        // proxy hanya mengimplementasikan interface
        assertThat(layanan.transfer("1111112222", "3333334444", new BigDecimal("50000"))).isEqualTo("TRX-2222-4444");
        assertThatThrownBy(() -> layanan.saldo("0000000001")).isInstanceOf(IOException.class);   // exception asli
        assertThat(log).containsExactly(
                "mulai TRANSFER [1111112222, 3333334444, 50000]", "selesai TRANSFER",
                "mulai saldo [0000000001]", "gagal saldo: core banking tidak merespons");
    }

    @Test
    void handlerYangTidakMembukaInvocationTargetException() {
        LayananTransfer salah = ProxyAudit.bungkusSalah(LayananTransfer.class, new LayananTransferBank());
        assertThatThrownBy(() -> salah.saldo("0000000001"))
                .isInstanceOf(UndeclaredThrowableException.class)                   // pemanggil tidak mengira ini
                .hasCauseInstanceOf(InvocationTargetException.class);
    }
}`, 'java'),
        heading('Dynamic proxy'),
        code('labs/java-backend/roadmap/.../refleksi/ProxyAudit.java', `package id.playbook.roadmap.refleksi;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.Arrays;
import java.util.List;

/** Dynamic proxy JDK: membuat objek yang mengimplementasikan interface saat runtime. Inilah inti AOP berbasis proxy. */
public final class ProxyAudit {

    private ProxyAudit() {
    }

    @SuppressWarnings("unchecked")
    public static <T> T bungkus(Class<T> antarmuka, T target, List<String> log) {
        InvocationHandler handler = (proxy, method, args) -> {
            Method asli = target.getClass().getMethod(method.getName(), method.getParameterTypes());
            Anotasi.Audit audit = asli.getAnnotation(Anotasi.Audit.class);   // anotasi ada di implementasi
            String label = audit == null ? method.getName() : audit.aksi();
            log.add("mulai " + label + " " + Arrays.toString(args));
            try {
                Object hasil = method.invoke(target, args);
                log.add("selesai " + label);
                return hasil;
            } catch (InvocationTargetException e) {
                log.add("gagal " + label + ": " + e.getCause().getMessage());
                throw e.getCause();          // lempar exception ASLI, bukan pembungkus dari refleksi
            }
        };
        return (T) Proxy.newProxyInstance(antarmuka.getClassLoader(), new Class<?>[]{antarmuka}, handler);
    }

    /** Versi salah: membiarkan InvocationTargetException keluar dari handler. */
    @SuppressWarnings("unchecked")
    public static <T> T bungkusSalah(Class<T> antarmuka, T target) {
        InvocationHandler handler = (proxy, method, args) -> method.invoke(target, args);
        return (T) Proxy.newProxyInstance(antarmuka.getClassLoader(), new Class<?>[]{antarmuka}, handler);
    }
}`, 'java'),
        list([
          '`Proxy.newProxyInstance` membuat class baru saat runtime yang mengimplementasikan interface yang diminta. Setiap pemanggilan method diteruskan ke `InvocationHandler`, tempat logika tambahan (audit, transaksi, metrik) dijalankan sebelum dan sesudah target.',
          'Proxy JDK hanya bisa untuk interface, dan objek proxy bukan instance class implementasinya. Spring Framework memakai proxy JDK bila bean punya interface, tetapi Spring Boot secara default memakai subclass yang dibuat saat runtime (CGLIB) untuk semua bean (`spring.aop.proxy-target-class=true`). Karena itu class atau method `final` tidak bisa di-proxy.',
          'Proxy hanya mencegat panggilan yang **melewati proxy**. Panggilan `this.method()` dari dalam target langsung menuju target, sehingga `@Transactional` pada method yang dipanggil dengan cara itu tidak berlaku.',
          'Handler harus membuka `InvocationTargetException` dan melempar `getCause()`. Bila tidak, checked exception yang tidak dideklarasikan interface sampai ke pemanggil sebagai `UndeclaredThrowableException`.',
        ]),
        heading('MethodHandle dan VarHandle'),
        code('labs/java-backend/roadmap/.../refleksi/Handle.java', `package id.playbook.roadmap.refleksi;

import java.lang.invoke.MethodHandles;
import java.lang.invoke.VarHandle;
import java.math.BigDecimal;

public final class Handle {

    private Handle() {
    }

    public static class KonversiKurs {
        private BigDecimal kursTerakhir = new BigDecimal("16350");    // private: dibaca lewat privateLookupIn

        public BigDecimal keRupiah(BigDecimal usd) {
            return usd.multiply(kursTerakhir);
        }

        public static String kodeMataUang() {
            return "IDR";
        }
    }

    /** VarHandle: operasi atomik pada field biasa. Begini AtomicLong dan kawan-kawan bekerja di dalam. */
    public static class RekeningAtomik {
        private static final VarHandle SALDO;

        static {
            try {
                SALDO = MethodHandles.lookup().findVarHandle(RekeningAtomik.class, "saldo", long.class);
            } catch (ReflectiveOperationException e) {
                throw new ExceptionInInitializerError(e);
            }
        }

        private volatile long saldo;

        public RekeningAtomik(long saldoAwal) {
            this.saldo = saldoAwal;
        }

        public boolean debit(long nominal) {
            long lama;
            do {
                lama = (long) SALDO.getVolatile(this);
                if (lama < nominal) return false;                        // saldo tidak cukup
            } while (!SALDO.compareAndSet(this, lama, lama - nominal));  // CAS gagal = ada yang mendahului: ulangi
            return true;
        }

        public long saldo() {
            return saldo;
        }
    }
}`, 'java'),
        table(['Aspek', 'Refleksi (`Method.invoke`)', '`MethodHandle`'], [
          ['Pemeriksaan akses', 'Setiap pemanggilan', 'Sekali saat lookup'],
          ['Exception dari target', 'Dibungkus `InvocationTargetException`', 'Dilempar apa adanya'],
          ['Tipe', 'Argumen `Object...`, dicek saat runtime', '`invokeExact` menuntut tipe persis; `invoke` menyesuaikan'],
          ['Performa', 'Lambat untuk pemanggilan berulang', 'Bisa di-inline JIT bila handle disimpan sebagai `static final`'],
          ['Dipakai oleh', 'Framework DI, serializer', 'Lambda (`invokedynamic`), penggabungan String, `toString`/`equals` record'],
        ]),
        paragraph('`VarHandle` memberi operasi atomik dan pengaturan memory ordering pada field biasa (`compareAndSet`, `getVolatile`, `getAndAdd`). Begitulah `AtomicLong` dan banyak class `java.util.concurrent` bekerja di dalamnya; `RekeningAtomik` di atas memakai pola CAS yang sama untuk debit tanpa lock.'),
        heading('Annotation processor: bekerja saat kompilasi'),
        code('labs/java-backend/roadmap/.../refleksi/PemeriksaSensitifProcessor.java', `package id.playbook.roadmap.refleksi;

import javax.annotation.processing.AbstractProcessor;
import javax.annotation.processing.RoundEnvironment;
import javax.annotation.processing.SupportedAnnotationTypes;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.Element;
import javax.lang.model.element.TypeElement;
import javax.tools.Diagnostic;
import java.util.Set;

/**
 * Annotation processor: berjalan DI DALAM javac, saat kompilasi, tanpa refleksi runtime.
 * Lombok, MapStruct, dan Dagger memakai mekanisme yang sama (Lombok juga memakai API internal javac).
 */
@SupportedAnnotationTypes("id.playbook.roadmap.refleksi.Anotasi.Sensitif")
public class PemeriksaSensitifProcessor extends AbstractProcessor {

    @Override
    public SourceVersion getSupportedSourceVersion() {
        return SourceVersion.latestSupported();
    }

    @Override
    public boolean process(Set<? extends TypeElement> anotasi, RoundEnvironment ronde) {
        for (Element e : ronde.getElementsAnnotatedWith(Anotasi.Sensitif.class)) {
            String tipe = e.asType().toString();
            if (!tipe.equals("java.lang.String")) {
                processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR,
                        "@Sensitif hanya untuk field String, bukan " + tipe, e);   // kompilasi gagal di baris ini
            }
        }
        return false;   // jangan "klaim" anotasinya; processor lain tetap boleh memprosesnya
    }
}`, 'java'),
        code('labs/java-backend/roadmap/.../refleksi/HandleDanProcessorTest.java', `package id.playbook.roadmap.refleksi;

import id.playbook.roadmap.refleksi.Domain.LayananTransferBank;
import id.playbook.roadmap.refleksi.Handle.KonversiKurs;
import id.playbook.roadmap.refleksi.Handle.RekeningAtomik;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.WrongMethodTypeException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static java.lang.invoke.MethodType.methodType;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class HandleDanProcessorTest {

    @Test
    void methodHandleDanInvokeExact() throws Throwable {
        MethodHandles.Lookup lookup = MethodHandles.lookup();
        MethodHandle keRupiah = lookup.findVirtual(KonversiKurs.class, "keRupiah",
                methodType(BigDecimal.class, BigDecimal.class));
        KonversiKurs kurs = new KonversiKurs();

        BigDecimal hasil = (BigDecimal) keRupiah.invokeExact(kurs, new BigDecimal("2"));   // tipe harus persis
        assertThat(hasil).isEqualByComparingTo("32700");
        assertThatThrownBy(() -> {
            Object salahTipe = keRupiah.invokeExact(kurs, new BigDecimal("2"));          // dipanggil sebagai (..)Object
        }).isInstanceOf(WrongMethodTypeException.class);
        assertThat((Object) keRupiah.invoke(kurs, new BigDecimal("2"))).isEqualTo(new BigDecimal("32700"));   // invoke menyesuaikan

        MethodHandle kode = lookup.findStatic(KonversiKurs.class, "kodeMataUang", methodType(String.class));
        assertThat((String) kode.invokeExact()).isEqualTo("IDR");

        MethodHandle bacaKurs = MethodHandles.privateLookupIn(KonversiKurs.class, lookup)
                .findGetter(KonversiKurs.class, "kursTerakhir", BigDecimal.class);
        assertThat((BigDecimal) bacaKurs.invokeExact(kurs)).isEqualByComparingTo("16350");
    }

    @Test
    void methodHandleMelemparExceptionAsliTanpaPembungkus() throws Throwable {
        MethodHandle transfer = MethodHandles.publicLookup().findVirtual(LayananTransferBank.class, "transfer",
                methodType(String.class, String.class, String.class, BigDecimal.class));
        assertThatThrownBy(() -> {
            String id = (String) transfer.invokeExact(new LayananTransferBank(), "1111112222", "3333334444", BigDecimal.ZERO);
        }).isInstanceOf(IllegalArgumentException.class);          // bukan InvocationTargetException
    }

    @Test
    void varHandleCasMencegahSaldoMinus() throws InterruptedException {
        RekeningAtomik rekening = new RekeningAtomik(1_000_000);
        AtomicInteger berhasil = new AtomicInteger();
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 1_000; i++) {
                pool.submit(() -> { if (rekening.debit(5_000)) berhasil.incrementAndGet(); });
            }
        }
        assertThat(berhasil.get()).isEqualTo(200);                  // 1.000.000 / 5.000
        assertThat(rekening.saldo()).isZero();
    }

    @Test
    void annotationProcessorMenggagalkanKompilasi(@TempDir Path dir) throws Exception {
        Path sumber = dir.resolve("Rekening.java");
        Files.writeString(sumber, """
                package uji;
                import id.playbook.roadmap.refleksi.Anotasi.Sensitif;
                public class Rekening {
                    @Sensitif String nik;
                    @Sensitif long saldo;
                }
                """);
        String kelasLab = Path.of(PemeriksaSensitifProcessor.class.getProtectionDomain().getCodeSource().getLocation().toURI()).toString();
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        DiagnosticCollector<JavaFileObject> diagnostik = new DiagnosticCollector<>();
        try (StandardJavaFileManager berkas = javac.getStandardFileManager(diagnostik, null, StandardCharsets.UTF_8)) {
            List<String> opsi = List.of("-d", dir.toString(), "-classpath", kelasLab,
                    "-processorpath", kelasLab, "-processor", PemeriksaSensitifProcessor.class.getName());
            boolean sukses = javac.getTask(null, berkas, diagnostik, opsi, null, berkas.getJavaFileObjects(sumber)).call();
            assertThat(sukses).isFalse();
        }
        assertThat(diagnostik.getDiagnostics())
                .filteredOn(d -> d.getKind() == Diagnostic.Kind.ERROR)
                .extracting(d -> d.getMessage(null) + " @baris " + d.getLineNumber())
                .containsExactly("@Sensitif hanya untuk field String, bukan long @baris 5");
    }
}`, 'java'),
        callout('warn', 'Sejak JDK 23, annotation processor tidak otomatis jalan', 'Dulu javac menjalankan setiap processor yang ditemukan di classpath. Sejak JDK 23, processor hanya jalan bila dikonfigurasi eksplisit: opsi `-processor`/`--processor-path`, `-proc:full`, atau `annotationProcessorPaths` di `maven-compiler-plugin`. Proyek Lombok atau MapStruct yang tiba-tiba gagal dikompilasi setelah naik versi JDK biasanya terkena perubahan ini.'),
        ...quiz([
          ['JR-50', 'Mengapa `getAnnotation(Override.class)` pada method yang jelas ditandai `@Override` mengembalikan null?', '`@Override` beretensi `SOURCE`: hanya dipakai compiler lalu dibuang dan tidak ada di file `.class`. Refleksi hanya bisa membaca anotasi beretensi `RUNTIME`.'],
          ['JR-51', 'Proxy audit buatan sendiri membuat `IOException` dari target sampai ke pemanggil sebagai `UndeclaredThrowableException`. Apa kesalahannya?', 'Handler membiarkan `InvocationTargetException` dari `Method.invoke` keluar. Exception itu tidak dideklarasikan interface, sehingga proxy membungkusnya lagi. Tangkap `InvocationTargetException` dan lempar `getCause()`.'],
          ['JR-52', 'Sejak JDK 17, `String.class.getDeclaredField("value").setAccessible(true)` melempar InaccessibleObjectException. Mengapa, dan apa jalan yang sah bila library benar-benar membutuhkannya?', 'Internal JDK dienkapsulasi kuat (JEP 403): modul `java.base` tidak membuka paket `java.lang` untuk refleksi dari luar. Gunakan API publik. Bila tidak ada pilihan lain, buka secara eksplisit dengan opsi peluncuran `--add-opens java.base/java.lang=ALL-UNNAMED`.'],
          ['JR-53', 'Apa beda annotation processor seperti MapStruct dengan refleksi runtime seperti `Penyamar`?', 'Processor berjalan di dalam javac saat kompilasi: bisa membuat kode atau menggagalkan build tanpa biaya runtime dan cocok untuk native image. Refleksi berjalan setiap kali kode dieksekusi, lebih lambat, dan kesalahannya baru ketahuan saat runtime.'],
          ['JR-54', 'Mengapa `invokeExact` melempar WrongMethodTypeException ketika hasilnya ditampung ke variabel `Object`, padahal `invoke` berhasil?', '`invokeExact` menuntut tipe di tempat pemanggilan sama persis dengan tipe handle, termasuk tipe return (`BigDecimal`, bukan `Object`). `invoke` menyesuaikan tipe dengan konversi yang diizinkan.'],
        ]),
        ...practice('jr-anotasi-refleksi-proxy', [
          'Pasang `@Sensitif` pada DTO yang dicatat ke log di proyekmu dan pastikan NIK serta nomor kartu tidak pernah tercetak utuh.',
          'Bungkus satu interface layanan dengan proxy pengukur waktu, lalu bandingkan dengan `@Aspect` di Spring.',
          'Tulis annotation processor yang mewajibkan setiap class `@Entity` punya field `@Version`.',
          'Ganti satu akses refleksi berulang dengan `MethodHandle` `static final` dan ukur dengan JMH.',
        ]),
        references(
          ['Oracle Java Tutorial: Annotations', 'https://docs.oracle.com/javase/tutorial/java/annotations/'],
          ['Javadoc java.lang.reflect.Proxy', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html'],
          ['Javadoc MethodHandles.Lookup', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.Lookup.html'],
          ['JEP 403: Strongly Encapsulate JDK Internals', 'https://openjdk.org/jeps/403'],
        ),
      ],
    },
  },
  {
    after: 'jr-anotasi-refleksi-proxy',
    module: {
      id: 'jr-jpms-serviceloader-jlink',
      title: 'Java Module System: module-info, exports vs opens, ServiceLoader & jlink',
      summary: 'Untuk apa modul, isi module-info, perbedaan exports dan opens, ServiceLoader sebagai mekanisme plugin, classpath vs module path, serta jdeps dan jlink untuk runtime 29 MB, dengan lab empat modul yang dijalankan nyata.',
      track: CORE, ...src, duration: '2 jam', level: 'Med',
      blocks: [
        paragraph('Modul Java (JPMS, sejak Java 9) baru disebut sekilas di [Jalur Sertifikasi Oracle](#java.jalur-sertifikasi-oracle) dan di bagian Docker. Modul ini membahasnya dengan lab nyata: empat modul kanal pembayaran yang dikompilasi, dijalankan, dan dikemas menjadi runtime khusus dengan `jlink`. Kode ada di `labs/java-backend/jpms` dan dijalankan dengan `JAVA_HOME=/path/ke/jdk21 ./bangun.sh`.'),
        heading('Untuk apa modul'),
        list([
          '**Konfigurasi yang andal**: modul yang dibutuhkan tetapi tidak ada ketahuan saat start, bukan saat class pertama kali dipakai di tengah transaksi.',
          '**Enkapsulasi kuat**: `public` hanya terlihat di luar modul bila paketnya di-export. Paket internal benar-benar tertutup, juga dari refleksi.',
          '**Platform yang bisa dipangkas**: JDK sendiri terbagi menjadi sekitar 70 modul, sehingga `jlink` bisa membuat runtime yang hanya berisi modul yang dipakai.',
        ]),
        table(['Direktif di module-info.java', 'Arti'], [
          ['`requires m`', 'Butuh modul m saat kompilasi dan runtime'],
          ['`requires transitive m`', 'Pemakai modul ini otomatis ikut membaca m (untuk tipe m yang muncul di API kita)'],
          ['`requires static m`', 'Hanya saat kompilasi; opsional saat runtime'],
          ['`exports p` / `exports p to m`', 'Tipe public di paket p bisa dipakai (semua modul / hanya m)'],
          ['`opens p` / `opens p to m` / `open module`', 'Paket p boleh direfleksi dalam (termasuk private) saat runtime'],
          ['`uses S`', 'Modul ini mencari implementasi S lewat `ServiceLoader`'],
          ['`provides S with I`', 'Modul ini menyediakan implementasi I untuk S'],
        ]),
        heading('Lab: kanal pembayaran'),
        code('labs/java-backend/jpms/src/id.playbook.kanal/module-info.java', `/** API kanal pembayaran. Hanya paket yang di-export yang bisa dipakai modul lain saat kompilasi. */
module id.playbook.kanal {
    exports id.playbook.kanal;           // API publik: interface KanalPembayaran
    opens id.playbook.kanal.dto;         // tidak di-export, tetapi boleh direfleksi (mis. oleh JSON mapper)
    // id.playbook.kanal.internal: tidak di-export dan tidak di-opens -> benar-benar tersembunyi
}`, 'java'),
        code('labs/java-backend/jpms/src/id.playbook.kanal/.../KanalPembayaran.java', `package id.playbook.kanal;

import java.math.BigDecimal;

/** Service Provider Interface: implementasinya ada di modul lain dan ditemukan lewat ServiceLoader. */
public interface KanalPembayaran {

    String kode();

    BigDecimal biaya(BigDecimal nominal);
}`, 'java'),
        code('labs/java-backend/jpms/src/id.playbook.kanal.qris/module-info.java', `module id.playbook.kanal.qris {
    requires id.playbook.kanal;
    provides id.playbook.kanal.KanalPembayaran with id.playbook.kanal.qris.KanalQris;
}`, 'java'),
        code('labs/java-backend/jpms/src/id.playbook.kanal.qris/.../KanalQris.java', `package id.playbook.kanal.qris;

import id.playbook.kanal.KanalPembayaran;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Biaya persentase dari nominal (angka contoh). Paket ini tidak di-export: hanya bisa dipakai lewat interface. */
public class KanalQris implements KanalPembayaran {

    @Override
    public String kode() {
        return "QRIS";
    }

    @Override
    public BigDecimal biaya(BigDecimal nominal) {
        return nominal.multiply(new BigDecimal("0.003")).setScale(2, RoundingMode.HALF_EVEN);
    }
}`, 'java'),
        code('labs/java-backend/jpms/src/id.playbook.aplikasi/module-info.java', `module id.playbook.aplikasi {
    requires id.playbook.kanal;                          // hanya API; tidak tahu modul QRIS atau VA sama sekali
    uses id.playbook.kanal.KanalPembayaran;              // wajib untuk ServiceLoader.load(KanalPembayaran.class)
}`, 'java'),
        code('labs/java-backend/jpms/src/id.playbook.aplikasi/.../Utama.java', `package id.playbook.aplikasi;

import id.playbook.kanal.KanalPembayaran;

import java.lang.reflect.Field;
import java.lang.reflect.InaccessibleObjectException;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.ServiceLoader;

public class Utama {

    public static void main(String[] args) throws Exception {
        BigDecimal nominal = new BigDecimal("150000");
        List<KanalPembayaran> kanal = ServiceLoader.load(KanalPembayaran.class).stream()
                .map(ServiceLoader.Provider::get)
                .sorted(Comparator.comparing(KanalPembayaran::kode))     // urutan provider tidak dijamin
                .toList();
        System.out.println("Kanal ditemukan lewat ServiceLoader: " + kanal.size());
        for (KanalPembayaran k : kanal) {
            System.out.printf("  %-5s biaya untuk %s = %s (modul %s)%n",
                    k.kode(), nominal, k.biaya(nominal), k.getClass().getModule().getName());
        }

        // Paket dto: tidak di-export (tidak bisa di-import), tetapi di-opens -> refleksi dalam boleh
        Object permintaan = Class.forName("id.playbook.kanal.dto.Permintaan")
                .getConstructor(BigDecimal.class).newInstance(nominal);
        Field f = permintaan.getClass().getDeclaredField("nominal");
        f.setAccessible(true);
        System.out.println("Refleksi ke paket yang di-opens: nominal=" + f.get(permintaan));

        // Paket internal: tidak di-export dan tidak di-opens -> ditolak saat runtime
        try {
            Field pola = Class.forName("id.playbook.kanal.internal.Validasi").getDeclaredField("POLA_REKENING");
            pola.setAccessible(true);
        } catch (InaccessibleObjectException e) {
            System.out.println("Refleksi ke paket internal ditolak: " + e.getMessage());
        }
    }
}`, 'java'),
        code('labs/java-backend/jpms/salah/id.playbook.penyusup/.../Coba.java', `package id.playbook.penyusup;

import id.playbook.kanal.internal.Validasi;     // error kompilasi: paket tidak di-export

public class Coba {

    public static void main(String[] args) {
        System.out.println(Validasi.rekening("1234567890"));
    }
}`, 'java'),
        code('labs/java-backend/jpms/bangun.sh', `#!/usr/bin/env bash
# Membangun, menjalankan, dan membuat runtime khusus (jlink) untuk contoh JPMS.
# Butuh JDK 21+ (javac, java, jdeps, jlink).  Pemakaian:  JAVA_HOME=/path/ke/jdk ./bangun.sh
set -euo pipefail
cd "$(dirname "$0")"
: "\${JAVA_HOME:?Setel JAVA_HOME ke JDK 21 atau lebih baru}"

BIN="$JAVA_HOME/bin"
SEP=":"
JMODS="$JAVA_HOME/jmods"
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) SEP=";"; JMODS="$(cygpath -w "$JMODS")" ;;   # Git Bash di Windows
esac

rm -rf out out-salah runtime

echo "== 1. Kompilasi empat modul sekaligus"
"$BIN/javac" -d out --module-source-path src $(find src -name '*.java')

echo "== 2. Isi deklarasi modul API"
"$BIN/java" --module-path out --describe-module id.playbook.kanal

echo "== 3. Jalankan dari module path"
"$BIN/java" --module-path out -m id.playbook.aplikasi/id.playbook.aplikasi.Utama

echo "== 4. Modul yang mengimpor paket tidak di-export harus gagal dikompilasi"
if "$BIN/javac" -d out-salah --module-path out --module-source-path salah $(find salah -name '*.java') 2> kompilasi-salah.log; then
  echo "TIDAK DIHARAPKAN: kompilasi berhasil"; exit 1
fi
grep "error" kompilasi-salah.log
rm -f kompilasi-salah.log

echo "== 5. Ketergantungan modul (jdeps)"
"$BIN/jdeps" --module-path out -s -m id.playbook.aplikasi

echo "== 6. Runtime khusus dengan jlink"
"$BIN/jlink" --module-path "\${JMODS}\${SEP}out" \\
  --add-modules id.playbook.aplikasi,id.playbook.kanal.qris,id.playbook.kanal.va \\
  --strip-debug --no-header-files --no-man-pages --compress zip-6 \\
  --launcher bayar=id.playbook.aplikasi/id.playbook.aplikasi.Utama \\
  --output runtime
runtime/bin/java --list-modules
echo "Ukuran runtime: $(du -sh runtime | cut -f1)   JDK lengkap: $(du -sh "$JAVA_HOME" | cut -f1)"
runtime/bin/java -m id.playbook.aplikasi/id.playbook.aplikasi.Utama`, 'bash'),
        code('Output ./bangun.sh (OpenJDK 21.0.2; path dipersingkat, run ulang dari runtime jlink tidak ditampilkan)', `== 1. Kompilasi empat modul sekaligus
== 2. Isi deklarasi modul API
id.playbook.kanal file:///.../jpms/out/id.playbook.kanal/
exports id.playbook.kanal
requires java.base mandated
opens id.playbook.kanal.dto
contains id.playbook.kanal.internal
== 3. Jalankan dari module path
Kanal ditemukan lewat ServiceLoader: 2
  QRIS  biaya untuk 150000 = 450.00 (modul id.playbook.kanal.qris)
  VA    biaya untuk 150000 = 4000 (modul id.playbook.kanal.va)
Refleksi ke paket yang di-opens: nominal=150000
Refleksi ke paket internal ditolak: Unable to make field private static final java.lang.String id.playbook.kanal.internal.Validasi.POLA_REKENING accessible: module id.playbook.kanal does not "opens id.playbook.kanal.internal" to module id.playbook.aplikasi
== 4. Modul yang mengimpor paket tidak di-export harus gagal dikompilasi
salah\\id.playbook.penyusup\\id\\playbook\\penyusup\\Coba.java:3: error: package id.playbook.kanal.internal is not visible
import id.playbook.kanal.internal.Validasi;     // error kompilasi: paket tidak di-export
1 error
== 5. Ketergantungan modul (jdeps)
id.playbook.aplikasi -> id.playbook.kanal
id.playbook.aplikasi -> java.base
== 6. Runtime khusus dengan jlink
id.playbook.aplikasi
id.playbook.kanal
id.playbook.kanal.qris
id.playbook.kanal.va
java.base@21.0.2
Ukuran runtime: 29M   JDK lengkap: 323M`, 'text'),
        heading('exports vs opens'),
        table(['', 'Kompilasi terhadap tipe public', 'Refleksi dalam saat runtime (private)'], [
          ['`exports p`', 'Boleh', 'Tidak (hanya anggota public)'],
          ['`opens p`', 'Tidak', 'Boleh'],
          ['`exports p` + `opens p`', 'Boleh', 'Boleh'],
          ['Tidak keduanya', 'Tidak (error "package is not visible")', 'Tidak (`InaccessibleObjectException`)'],
        ]),
        paragraph('Framework yang membaca field private lewat refleksi (Jackson, Hibernate, Spring DI berbasis field) butuh `opens` pada paket DTO dan entity bila aplikasinya berupa modul bernama, idealnya hanya ke modul framework itu (`opens p to com.fasterxml.jackson.databind`). Paket `dto` di lab ini sengaja hanya di-opens: tidak bisa diimpor, tetapi bisa direfleksi.'),
        heading('ServiceLoader'),
        paragraph('Modul aplikasi hanya membutuhkan modul API dan sama sekali tidak tahu modul QRIS atau VA. `ServiceLoader.load(KanalPembayaran.class)` menemukan setiap modul yang menyatakan `provides`, sehingga kanal baru cukup ditambahkan sebagai modul baru di module path. Di classpath, mekanisme yang sama memakai file `META-INF/services/<nama interface>`. Driver JDBC, SLF4J 2, dan provider JSON memakai cara ini. Urutan provider tidak dijamin, jadi urutkan sendiri bila penting.'),
        heading('Classpath, module path, dan aplikasi Spring Boot'),
        table(['Jenis', 'Asal', 'Perilaku'], [
          ['Unnamed module', 'Semua JAR di classpath', 'Membaca semua modul dan meng-export semua paketnya; cara kebanyakan aplikasi Spring Boot berjalan'],
          ['Automatic module', 'JAR tanpa `module-info` di module path', 'Nama dari `Automatic-Module-Name` di manifest atau dari nama file; membaca semua modul'],
          ['Named module', 'JAR dengan `module-info.class` di module path', 'Aturan requires/exports/opens berlaku penuh; paket yang sama di dua modul (split package) dilarang'],
        ]),
        paragraph('Aplikasi yang tetap di classpath pun mendapat manfaat dari `jlink`: jalankan `jdeps --print-module-deps --ignore-missing-deps` terhadap JAR aplikasi dan dependensinya untuk mendapat daftar modul JDK yang dipakai, lalu buat runtime dengan `jlink --add-modules <daftar>` di tahap build Dockerfile. Hasilnya image lebih kecil dan permukaan serangan lebih sempit. Selalu jalankan test di runtime hasil jlink, karena modul yang hanya dipakai lewat refleksi atau `ServiceLoader` (misalnya `jdk.crypto.ec` atau `java.naming`) bisa tidak terdeteksi jdeps.'),
        ...quiz([
          ['JR-55', 'Sebuah modul mengimpor class dari paket `id.playbook.kanal.internal` milik modul lain dan kompilasi gagal dengan "package ... is not visible". Apa artinya?', 'Paket itu tidak di-export oleh modul pemiliknya, sehingga tipe di dalamnya tidak bisa dipakai modul lain walaupun `public`. Pakai API dari paket yang di-export, atau pemilik modul menambahkan `exports ... to <modul>` bila memang perlu dibuka secara terbatas.'],
          ['JR-56', 'Apa beda `exports` dan `opens`, dan kapan DTO untuk Jackson atau entity JPA membutuhkan `opens`?', '`exports` mengizinkan modul lain memakai tipe public di paket itu saat kompilasi dan runtime. `opens` mengizinkan refleksi dalam saat runtime, termasuk ke anggota private. Framework yang membaca atau mengisi field private lewat refleksi membutuhkan `opens` pada paket DTO/entity, idealnya hanya ke modul framework itu.'],
          ['JR-57', 'Modul aplikasi tidak mengenal modul QRIS maupun VA, tetapi bisa memakai keduanya. Mekanisme apa yang membuatnya mungkin?', '`ServiceLoader`. Modul aplikasi menyatakan `uses KanalPembayaran`, modul QRIS dan VA menyatakan `provides KanalPembayaran with ...`, dan saat runtime `ServiceLoader.load` menemukan semua penyedia yang ada di module path.'],
          ['JR-58', 'Bagaimana `jlink` bisa memperkecil runtime dari 323 MB menjadi 29 MB?', '`jlink` hanya memasukkan modul yang dibutuhkan aplikasi (di lab ini `java.base` dan empat modul aplikasi), bukan sekitar 70 modul JDK, lalu membuang informasi debug, header, dan halaman manual, serta mengompresi isinya.'],
        ]),
        ...practice('jr-jpms-serviceloader-jlink', [
          'Jalankan `bangun.sh`, lalu tambahkan modul kanal ketiga (misalnya kartu debit) tanpa mengubah modul aplikasi.',
          'Tambahkan `exports id.playbook.kanal.internal to id.playbook.penyusup` dan amati perubahan pada langkah 4.',
          'Jalankan `jdeps --print-module-deps` pada JAR layananmu dan buat runtime jlink untuk image Docker-nya.',
          'Bandingkan ukuran image dan waktu start layananmu antara JRE lengkap dan runtime jlink.',
        ]),
        references(
          ['JEP 261: Module System', 'https://openjdk.org/jeps/261'],
          ['Javadoc ServiceLoader', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ServiceLoader.html'],
          ['The jlink Command', 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/jlink.html'],
          ['The jdeps Command', 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html'],
        ),
      ],
    },
  },
  {
    after: 'jr-jpms-serviceloader-jlink',
    module: {
      id: 'jr-jaringan-socket-nio',
      title: 'Jaringan di Java: Framing TCP, Timeout, Virtual Thread per Koneksi & NIO Selector',
      summary: 'Membingkai pesan di atas aliran TCP, kode balasan ISO 8583, timeout connect dan read, server blocking dengan virtual thread, server non-blocking satu thread dengan Selector, backlog, dan cache DNS di JVM.',
      track: CORE, ...src, duration: '2–3 jam', level: 'Hard',
      blocks: [
        paragraph('[Jaringan untuk Developer](#jalur.cs-jaringan-developer) membahas TCP/UDP, port, status socket, DNS, TLS, dan echo server dasar dengan `ServerSocket`; HTTP ada di track Fondasi Web; `HttpClient` ada di [5 API Backend](#java.java-lima-api-backend). Modul ini membahas apa yang dibutuhkan saat membuat atau memanggil protokol TCP sendiri, seperti yang umum di integrasi switching dan core banking. Contohnya server otorisasi kartu fiktif. Kode ada di paket `jaringan`.'),
        heading('Framing: TCP tidak mengenal batas pesan'),
        code('labs/java-backend/roadmap/.../jaringan/Bingkai.java', `package id.playbook.roadmap.jaringan;

import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * TCP adalah aliran byte tanpa batas pesan. Bingkai = 2 byte panjang (big-endian) + isi pesan,
 * pola yang umum dipakai protokol pembayaran di atas TCP (mis. pesan ISO 8583 dengan header panjang).
 */
public final class Bingkai {

    public static final int MAKS = 0xFFFF;

    private Bingkai() {
    }

    public static void tulis(DataOutputStream out, String pesan) throws IOException {
        byte[] isi = pesan.getBytes(StandardCharsets.UTF_8);
        if (isi.length > MAKS) throw new IllegalArgumentException("pesan terlalu panjang: " + isi.length);
        out.writeShort(isi.length);
        out.write(isi);
        out.flush();                               // tanpa flush, data bisa tertahan di BufferedOutputStream
    }

    public static String baca(DataInputStream in) throws IOException {
        int panjang = in.readUnsignedShort();      // EOFException bila koneksi ditutup sebelum header lengkap
        byte[] isi = new byte[panjang];
        in.readFully(isi);                         // ulangi read() sampai SEMUA byte tiba
        return new String(isi, StandardCharsets.UTF_8);
    }
}`, 'java'),
        table(['Cara membingkai', 'Contoh protokol', 'Catatan'], [
          ['Panjang di depan (length prefix)', 'Pesan ISO 8583 dengan header panjang, protokol Kafka, PostgreSQL', 'Validasi panjang maksimum agar klien jahat tidak memaksa alokasi buffer raksasa'],
          ['Pemisah (delimiter)', 'Baris teks: SMTP, perintah Redis', 'Isi tidak boleh mengandung pemisah, atau harus di-escape'],
          ['Panjang tetap', 'File batch fixed-width antarbank', 'Sederhana, tetapi boros dan kaku'],
        ]),
        code('labs/java-backend/roadmap/.../jaringan/Otorisasi.java', `package id.playbook.roadmap.jaringan;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Logika otorisasi kartu (data fiktif). Kode balasan mengikuti field 39 ISO 8583. */
public final class Otorisasi {

    private final Map<String, AtomicLong> saldoPerKartu = new ConcurrentHashMap<>();

    public Otorisasi isi(String kartu, long saldo) {
        saldoPerKartu.put(kartu, new AtomicLong(saldo));
        return this;
    }

    /** Permintaan "AUTH|nomorKartu|nominal". Balasan: 00 disetujui, 14 kartu tidak valid, 30 format salah, 51 saldo kurang. */
    public String proses(String permintaan) {
        String[] bagian = permintaan.split("\\\\|");
        if (bagian.length != 3 || !bagian[0].equals("AUTH") || !bagian[2].matches("\\\\d{1,12}")) return "30";
        AtomicLong saldo = saldoPerKartu.get(bagian[1]);
        if (saldo == null) return "14";
        long nominal = Long.parseLong(bagian[2]);
        long sebelum = saldo.getAndUpdate(s -> s >= nominal ? s - nominal : s);   // atomik, tanpa lock
        return sebelum >= nominal ? "00" : "51";
    }

    public long saldo(String kartu) {
        return saldoPerKartu.get(kartu).get();
    }
}`, 'java'),
        table(['Kode balasan ISO 8583 (field 39)', 'Arti'], [
          ['`00`', 'Disetujui'],
          ['`05`', 'Ditolak (do not honor)'],
          ['`14`', 'Nomor kartu tidak valid'],
          ['`30`', 'Format pesan salah'],
          ['`51`', 'Dana tidak cukup'],
          ['`91`', 'Penerbit atau switch tidak tersedia'],
        ]),
        heading('Timeout'),
        list([
          'Tanpa pengaturan, `connect` bisa menunggu sampai batas sistem operasi dan `read` menunggu **selamanya**. Satu sistem tujuan yang diam cukup untuk menghabiskan semua thread layanan.',
          'Batas waktu connect: `socket.connect(alamat, 2_000)`. Batas waktu baca: `socket.setSoTimeout(5_000)`, yang berlaku untuk setiap pemanggilan `read` dan melempar `SocketTimeoutException`.',
          'API socket blocking tidak punya batas waktu tulis. Untuk itu dan untuk batas waktu total satu permintaan, pakai deadline di tingkat aplikasi atau NIO.',
          'Di sisi server, putuskan koneksi yang diam terlalu lama agar sumber daya tidak tertahan oleh klien yang hilang tanpa menutup koneksi.',
        ]),
        heading('Server blocking: satu virtual thread per koneksi'),
        code('labs/java-backend/roadmap/.../jaringan/ServerBlocking.java', `package id.playbook.roadmap.jaringan;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketException;
import java.net.SocketTimeoutException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Function;

/** Blocking I/O, satu virtual thread per koneksi: kode tetap lurus, ribuan koneksi tetap murah. */
public final class ServerBlocking implements AutoCloseable {

    private final ServerSocket server;
    private final ExecutorService pekerja = Executors.newVirtualThreadPerTaskExecutor();
    private final Function<String, String> proses;

    public ServerBlocking(Function<String, String> proses) throws IOException {
        this.proses = proses;
        this.server = new ServerSocket(0, 100, InetAddress.getLoopbackAddress());   // port 0 = port bebas apa saja
        Thread.ofPlatform().name("penerima-koneksi").daemon().start(this::terimaTerus);
    }

    public int port() {
        return server.getLocalPort();
    }

    private void terimaTerus() {
        while (!server.isClosed()) {
            try {
                Socket koneksi = server.accept();
                pekerja.submit(() -> layani(koneksi));
            } catch (IOException e) {
                if (!server.isClosed()) e.printStackTrace();
            }
        }
    }

    private void layani(Socket koneksi) {
        try (koneksi;
             var in = new DataInputStream(new BufferedInputStream(koneksi.getInputStream()));
             var out = new DataOutputStream(new BufferedOutputStream(koneksi.getOutputStream()))) {
            koneksi.setSoTimeout(30_000);                 // koneksi diam 30 detik diputus
            while (true) {
                Bingkai.tulis(out, proses.apply(Bingkai.baca(in)));
            }
        } catch (EOFException | SocketTimeoutException selesai) {
            // klien menutup koneksi atau diam terlalu lama: normal
        } catch (SocketException putus) {
            // reset oleh klien
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @Override
    public void close() throws IOException {
        server.close();
        pekerja.close();
    }
}`, 'java'),
        paragraph('Kodenya lurus: baca bingkai, proses, tulis balasan, ulangi. Dulu pola thread per koneksi menjadi mahal untuk ribuan koneksi karena setiap platform thread memesan stack besar dan dijadwalkan oleh sistem operasi. Dengan virtual thread, thread yang menunggu socket dilepas dari carrier-nya, sehingga ribuan koneksi tetap murah.'),
        heading('Server non-blocking: satu thread, banyak koneksi'),
        code('labs/java-backend/roadmap/.../jaringan/ServerNio.java', `package id.playbook.roadmap.jaringan;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.ClosedSelectorException;
import java.nio.channels.SelectionKey;
import java.nio.channels.Selector;
import java.nio.channels.ServerSocketChannel;
import java.nio.channels.SocketChannel;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.function.Function;

/** Non-blocking I/O: SATU thread melayani semua koneksi lewat Selector. Pola dasar di balik Netty dan Tomcat NIO. */
public final class ServerNio implements AutoCloseable {

    /** State per koneksi: byte masuk yang belum membentuk bingkai utuh dan balasan yang belum terkirim. */
    private static final class Koneksi {
        final ByteBuffer masuk = ByteBuffer.allocate(2 + Bingkai.MAKS);
        final Deque<ByteBuffer> keluar = new ArrayDeque<>();
    }

    private final Selector selector;
    private final ServerSocketChannel server;
    private final Function<String, String> proses;

    public ServerNio(Function<String, String> proses) throws IOException {
        this.proses = proses;
        this.selector = Selector.open();
        this.server = ServerSocketChannel.open();
        // backlog eksplisit: bind(alamat) saja memakai antrean default OS yang bisa kecil; saat penuh, koneksi baru ditolak
        server.bind(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 128);
        server.configureBlocking(false);
        server.register(selector, SelectionKey.OP_ACCEPT);
        Thread.ofPlatform().name("nio-loop").daemon().start(this::loop);
    }

    public int port() throws IOException {
        return ((InetSocketAddress) server.getLocalAddress()).getPort();
    }

    private void loop() {
        try {
            while (selector.isOpen()) {
                selector.select();                                   // tidur sampai ada channel yang siap
                Iterator<SelectionKey> it = selector.selectedKeys().iterator();
                while (it.hasNext()) {
                    SelectionKey key = it.next();
                    it.remove();                                     // wajib: selector tidak menghapusnya sendiri
                    if (!key.isValid()) continue;
                    if (key.isAcceptable()) terima();
                    else {
                        if (key.isReadable()) baca(key);
                        if (key.isValid() && key.isWritable()) tulis(key);
                    }
                }
            }
        } catch (ClosedSelectorException selesai) {
            // server ditutup
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private void terima() throws IOException {
        SocketChannel klien;
        while ((klien = server.accept()) != null) {                  // kosongkan antrean: satu event bisa = banyak koneksi
            klien.configureBlocking(false);
            klien.register(selector, SelectionKey.OP_READ, new Koneksi());
        }
    }

    private void baca(SelectionKey key) throws IOException {
        SocketChannel klien = (SocketChannel) key.channel();
        Koneksi k = (Koneksi) key.attachment();
        int n;
        try {
            n = klien.read(k.masuk);                                  // bisa 0, sebagian bingkai, atau beberapa bingkai
        } catch (IOException reset) {
            n = -1;
        }
        if (n == -1) {
            key.cancel();
            klien.close();
            return;
        }
        k.masuk.flip();
        while (k.masuk.remaining() >= 2) {
            int panjang = Short.toUnsignedInt(k.masuk.getShort(k.masuk.position()));   // intip header
            if (k.masuk.remaining() < 2 + panjang) break;            // belum utuh: tunggu read berikutnya
            k.masuk.getShort();
            byte[] isi = new byte[panjang];
            k.masuk.get(isi);
            byte[] balasan = proses.apply(new String(isi, StandardCharsets.UTF_8)).getBytes(StandardCharsets.UTF_8);
            k.keluar.add(ByteBuffer.allocate(2 + balasan.length).putShort((short) balasan.length).put(balasan).flip());
        }
        k.masuk.compact();
        if (!k.keluar.isEmpty()) key.interestOps(SelectionKey.OP_READ | SelectionKey.OP_WRITE);
    }

    private void tulis(SelectionKey key) throws IOException {
        SocketChannel klien = (SocketChannel) key.channel();
        Koneksi k = (Koneksi) key.attachment();
        while (!k.keluar.isEmpty()) {
            ByteBuffer kepala = k.keluar.peek();
            klien.write(kepala);
            if (kepala.hasRemaining()) return;                       // buffer socket penuh: lanjut saat OP_WRITE berikutnya
            k.keluar.poll();
        }
        key.interestOps(SelectionKey.OP_READ);                       // jangan minta OP_WRITE terus (CPU 100%)
    }

    @Override
    public void close() throws IOException {
        selector.close();
        server.close();
    }
}`, 'java'),
        list([
          'Semua channel didaftarkan ke satu `Selector`. `select()` tidur sampai ada channel yang siap: koneksi baru (`OP_ACCEPT`), data masuk (`OP_READ`), atau buffer kirim kosong (`OP_WRITE`).',
          'Kunci yang sudah diproses wajib dihapus dari `selectedKeys()`; selector tidak menghapusnya sendiri.',
          'Satu `read` bisa berisi setengah bingkai atau beberapa bingkai, jadi setiap koneksi menyimpan buffer sendiri. Pola `flip()` lalu `compact()` dari [I/O Lanjutan](#java.jr-io-charset-serialisasi) dipakai di sini.',
          'Daftarkan `OP_WRITE` hanya bila ada data yang belum terkirim dan hapus setelah antrean kosong. Socket hampir selalu bisa ditulisi, sehingga `OP_WRITE` yang terus terdaftar membuat `select()` langsung kembali dan CPU 100%.',
        ]),
        code('labs/java-backend/roadmap/.../jaringan/JaringanTest.java', `package id.playbook.roadmap.jaringan;

import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.security.Security;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JaringanTest {

    /** Meniru TCP yang memotong data: setiap read() paling banyak mengembalikan 3 byte. */
    static class AliranTerpotong extends FilterInputStream {
        AliranTerpotong(InputStream in) {
            super(in);
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            return super.read(b, off, Math.min(len, 3));
        }
    }

    @Test
    void satuReadBelumTentuSatuPesan() throws IOException {
        ByteArrayOutputStream kabel = new ByteArrayOutputStream();
        DataOutputStream out = new DataOutputStream(kabel);
        Bingkai.tulis(out, "AUTH|4111111111111111|150000");
        Bingkai.tulis(out, "AUTH|4111111111111111|75000");

        InputStream naif = new AliranTerpotong(new ByteArrayInputStream(kabel.toByteArray()));
        byte[] buf = new byte[1024];
        assertThat(naif.read(buf)).isEqualTo(3);                 // bukan 31 byte yang dikirim

        DataInputStream in = new DataInputStream(new AliranTerpotong(new ByteArrayInputStream(kabel.toByteArray())));
        assertThat(Bingkai.baca(in)).isEqualTo("AUTH|4111111111111111|150000");   // readFully menyusun ulang
        assertThat(Bingkai.baca(in)).isEqualTo("AUTH|4111111111111111|75000");
    }

    @Test
    void logikaOtorisasi() {
        Otorisasi o = new Otorisasi().isi("4111111111111111", 200_000);
        assertThat(o.proses("AUTH|4111111111111111|150000")).isEqualTo("00");
        assertThat(o.proses("AUTH|4111111111111111|75000")).isEqualTo("51");     // sisa 50.000
        assertThat(o.proses("AUTH|5500000000000004|1000")).isEqualTo("14");
        assertThat(o.proses("CEK SALDO")).isEqualTo("30");
        assertThat(o.saldo("4111111111111111")).isEqualTo(50_000);
    }

    static List<String> kirimSemua(int port, List<String> permintaan) throws IOException {
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 2_000);   // batas waktu connect
            s.setSoTimeout(5_000);                                                          // batas waktu tiap read
            DataOutputStream out = new DataOutputStream(s.getOutputStream());
            DataInputStream in = new DataInputStream(s.getInputStream());
            List<String> balasan = new ArrayList<>();
            for (String p : permintaan) {
                Bingkai.tulis(out, p);
                balasan.add(Bingkai.baca(in));
            }
            return balasan;
        }
    }

    private static void ujiSeratusKlien(int port, Otorisasi o) throws Exception {
        List<Future<List<String>>> hasil = new ArrayList<>();
        try (ExecutorService klien = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 100; i++) {
                String kartu = "41111111111%05d".formatted(i);
                hasil.add(klien.submit(() -> kirimSemua(port, List.of(
                        "AUTH|" + kartu + "|60000", "AUTH|" + kartu + "|60000", "AUTH|" + kartu + "|60000"))));
            }
        }
        for (Future<List<String>> f : hasil) assertThat(f.get()).containsExactly("00", "00", "51");   // saldo 150.000
        assertThat(o.saldo("4111111111100042")).isEqualTo(30_000);
    }

    private static Otorisasi seratusKartu() {
        Otorisasi o = new Otorisasi();
        for (int i = 0; i < 100; i++) o.isi("41111111111%05d".formatted(i), 150_000);
        return o;
    }

    @Test
    void serverBlockingVirtualThreadPerKoneksi() throws Exception {
        Otorisasi o = seratusKartu();
        try (ServerBlocking server = new ServerBlocking(o::proses)) {
            ujiSeratusKlien(server.port(), o);
        }
    }

    @Test
    void serverNioSatuThreadUntukSemuaKoneksi() throws Exception {
        Otorisasi o = seratusKartu();
        try (ServerNio server = new ServerNio(o::proses)) {
            ujiSeratusKlien(server.port(), o);
            long threadNio = Thread.getAllStackTraces().keySet().stream()
                    .filter(t -> t.getName().equals("nio-loop")).count();
            assertThat(threadNio).isEqualTo(1);
        }
    }

    @Test
    void tanpaSoTimeoutReadBisaMenungguSelamanya() throws IOException {
        try (ServerSocket bisu = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());   // tidak pernah membalas
             Socket s = new Socket(InetAddress.getLoopbackAddress(), bisu.getLocalPort())) {
            s.setSoTimeout(200);
            long mulai = System.nanoTime();
            assertThatThrownBy(() -> s.getInputStream().read()).isInstanceOf(SocketTimeoutException.class);
            assertThat((System.nanoTime() - mulai) / 1_000_000).isGreaterThanOrEqualTo(150);
        }
    }

    @Test
    void cacheDnsJvm() {
        assertThat(Security.getProperty("networkaddress.cache.ttl")).isNull();          // tidak diset: 30 detik (tanpa SecurityManager)
        assertThat(Security.getProperty("networkaddress.cache.negative.ttl")).isEqualTo("10");   // gagal resolve diingat 10 detik
    }
}`, 'java'),
        callout('warn', 'Ditemukan saat lab: koneksi ditolak padahal server hidup', 'Versi pertama `ServerNio` memanggil `bind(alamat)` tanpa backlog dan hanya menerima satu koneksi per event. Saat 100 klien terhubung serentak di Windows, sebagian mendapat `ConnectException: Connection refused` karena antrean koneksi yang menunggu `accept` penuh. Perbaikannya: backlog eksplisit (`bind(alamat, 128)`) dan `accept()` dalam loop sampai null. Di Tomcat, antrean ini diatur `server.tomcat.accept-count`.'),
        table(['', 'Blocking + virtual thread', 'NIO Selector'], [
          ['Gaya kode', 'Lurus, mudah dibaca dan di-debug', 'Berbasis event; state per koneksi dikelola manual'],
          ['Thread', 'Satu virtual thread per koneksi', 'Satu (atau sedikit) thread untuk semua koneksi'],
          ['Cocok untuk', 'Kebanyakan layanan backend dan klien protokol', 'Proxy, gateway, dan library jaringan seperti Netty'],
          ['Di ekosistem', 'Spring MVC dengan virtual thread', 'Netty, Tomcat NIO connector, Vert.x'],
        ]),
        heading('Cache DNS di JVM'),
        table(['Properti keamanan', 'Default JDK 21', 'Arti'], [
          ['`networkaddress.cache.ttl`', 'Tidak diset: 30 detik tanpa SecurityManager', 'Lama hasil resolve yang berhasil disimpan; `-1` berarti selamanya'],
          ['`networkaddress.cache.negative.ttl`', '`10`', 'Lama kegagalan resolve diingat'],
          ['`networkaddress.cache.stale.ttl`', '`0`', 'Lama alamat kedaluwarsa boleh dipakai bila server DNS tidak bisa dihubungi'],
        ]),
        paragraph('Properti ini diatur di `$JAVA_HOME/conf/security/java.security` atau lewat `java.security.Security.setProperty(...)` di awal aplikasi, sebelum lookup pertama. Nilainya menentukan berapa lama layanan tetap memanggil IP lama setelah failover berbasis DNS.'),
        ...quiz([
          ['JR-59', 'Klien mengirim satu pesan 31 byte, tetapi `in.read(buf)` di server hanya mengembalikan 3 byte. Apakah ini bug jaringan?', 'Bukan. TCP adalah aliran byte tanpa batas pesan, dan satu `read` boleh mengembalikan sebagian data. Protokol harus membingkai pesan (misalnya panjang di depan) dan pembaca harus mengulang sampai seluruh bingkai diterima, misalnya dengan `DataInputStream.readFully`.'],
          ['JR-60', 'Mengapa thread layanan bisa macet selamanya saat core banking tidak membalas, dan dua pengaturan apa yang mencegahnya?', 'Secara default socket tidak punya batas waktu baca, jadi `read` menunggu tanpa akhir. Pasang batas waktu connect (`connect(alamat, ms)`) dan batas waktu baca (`setSoTimeout`), ditambah deadline total di tingkat aplikasi.'],
          ['JR-61', 'Dalam loop Selector, mengapa `OP_WRITE` hanya didaftarkan ketika ada data yang belum terkirim?', 'Socket hampir selalu siap ditulisi, sehingga `OP_WRITE` yang terus terdaftar membuat `select()` langsung kembali di setiap iterasi dan CPU terpakai 100% tanpa kerja. Daftarkan saat ada antrean balasan dan hapus setelah antrean kosong.'],
          ['JR-62', 'Saat 100 klien terhubung serentak, sebagian mendapat "Connection refused" padahal server hidup. Apa yang perlu diperiksa?', 'Antrean koneksi yang menunggu `accept` (backlog) penuh. Backlog default bisa kecil, dan server yang menerima satu koneksi per event tidak mengosongkannya cukup cepat. Setel backlog secara eksplisit dan panggil `accept` dalam loop sampai null; di Tomcat setel `accept-count`.'],
        ]),
        ...practice('jr-jaringan-socket-nio', [
          'Tambahkan batas panjang pesan di `Bingkai.baca` dan tolak bingkai di atas 4 KB.',
          'Kembalikan kode `91` bila logika otorisasi melempar exception, lalu uji dari klien.',
          'Ukur jumlah thread dan pemakaian memori saat 10.000 koneksi idle ke `ServerBlocking` dibanding `ServerNio`.',
          'Periksa nilai `networkaddress.cache.ttl` di image JVM produksimu dan sesuaikan dengan strategi failover DNS.',
        ]),
        references(
          ['Javadoc java.nio.channels.Selector', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html'],
          ['Javadoc Socket.setSoTimeout', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/Socket.html#setSoTimeout(int)'],
          ['Java Networking Properties', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/doc-files/net-properties.html'],
          ['JEP 444: Virtual Threads', 'https://openjdk.org/jeps/444'],
        ),
      ],
    },
  },
  {
    after: 'jr-jaringan-socket-nio',
    module: {
      id: 'jr-enkripsi-aes-gcm',
      title: 'Enkripsi Data di Java: AES-GCM, IV, SecureRandom & Kesalahan Umum',
      summary: 'Memilih antara hash, HMAC, hashing password, enkripsi, tanda tangan, dan tokenisasi; enkripsi data sensitif dengan AES-GCM dan AAD; bukti bahaya IV dipakai ulang, mode ECB, dan java.util.Random; serta manajemen kunci.',
      track: CORE, ...src, duration: '1,5–2 jam', level: 'Med',
      blocks: [
        paragraph('Hashing password dengan Argon2id/BCrypt di Java ada di [Autentikasi](#web.sec-autentikasi); tanda tangan SHA256withRSA, HMAC, dan hash body untuk SNAP ada di modul HackerRank DANA; gambaran kegagalan kriptografi ada di [OWASP Top 10](#web.sec-owasp-top-10). Modul ini mengisi bagian yang belum ada: mengenkripsi data sensitif (NIK, nomor kartu, nomor rekening) di aplikasi Java dengan benar. Kode ada di paket `kripto`.'),
        heading('Memilih alat'),
        table(['Kebutuhan', 'Alat', 'Contoh'], [
          ['Integritas (mendeteksi perubahan)', 'Hash (SHA-256)', 'Sidik jari file rekonsiliasi'],
          ['Integritas + keaslian dengan kunci bersama', 'HMAC', 'Webhook, signature transaksi SNAP'],
          ['Menyimpan password', 'Argon2id / BCrypt', 'Login nasabah (lihat modul Autentikasi)'],
          ['Kerahasiaan + integritas, bisa dibaca kembali', 'Enkripsi simetris AES-GCM', 'NIK dan nomor kartu di database'],
          ['Bukti dari pihak tertentu (non-repudiation)', 'Tanda tangan asimetris RSA/ECDSA', 'Request antarbank'],
          ['Mengeluarkan data dari cakupan audit', 'Tokenisasi', 'Nomor kartu diganti token; data asli di vault'],
          ['Tampilan', 'Masking', '`411111******1111` di layar CS'],
        ]),
        heading('AES-GCM dengan benar'),
        code('labs/java-backend/roadmap/.../kripto/PenyandiData.java', `package id.playbook.roadmap.kripto;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Enkripsi data sensitif (NIK, nomor kartu) dengan AES-GCM: kerahasiaan + integritas sekaligus.
 * Format keluaran: Base64( IV 12 byte || ciphertext || tag 16 byte ).
 */
public final class PenyandiData {

    private static final int PANJANG_IV = 12;            // 96 bit: ukuran yang direkomendasikan untuk GCM
    private static final int PANJANG_TAG_BIT = 128;
    private static final SecureRandom ACAK = new SecureRandom();

    private final SecretKey kunci;                        // dari KMS/HSM/secret manager, bukan dari kode sumber

    public PenyandiData(SecretKey kunci) {
        this.kunci = kunci;
    }

    /** konteks (AAD) tidak dienkripsi tetapi diikat: data milik rekening A tidak bisa ditempel ke rekening B. */
    public String enkripsi(String data, String konteks) throws GeneralSecurityException {
        byte[] iv = new byte[PANJANG_IV];
        ACAK.nextBytes(iv);                               // IV baru untuk SETIAP enkripsi
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");   // objek Cipher tidak thread-safe: buat per operasi
        cipher.init(Cipher.ENCRYPT_MODE, kunci, new GCMParameterSpec(PANJANG_TAG_BIT, iv));
        cipher.updateAAD(konteks.getBytes(StandardCharsets.UTF_8));
        byte[] sandi = cipher.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(ByteBuffer.allocate(iv.length + sandi.length).put(iv).put(sandi).array());
    }

    public String dekripsi(String teksSandi, String konteks) throws GeneralSecurityException {
        ByteBuffer isi = ByteBuffer.wrap(Base64.getDecoder().decode(teksSandi));
        byte[] iv = new byte[PANJANG_IV];
        isi.get(iv);
        byte[] sandi = new byte[isi.remaining()];
        isi.get(sandi);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, kunci, new GCMParameterSpec(PANJANG_TAG_BIT, iv));
        cipher.updateAAD(konteks.getBytes(StandardCharsets.UTF_8));
        return new String(cipher.doFinal(sandi), StandardCharsets.UTF_8);   // AEADBadTagException bila diubah
    }
}`, 'java'),
        list([
          '**Kunci** 256 bit dari KMS, HSM, atau secret manager. Tidak pernah di kode sumber, file properti di repo, atau log.',
          '**IV** 96 bit, unik untuk setiap enkripsi dengan kunci yang sama; acak dari `SecureRandom` sudah cukup. IV tidak rahasia dan disimpan di depan ciphertext.',
          '**Tag** 128 bit menjamin integritas: satu bit yang berubah membuat dekripsi gagal dengan `AEADBadTagException`, bukan menghasilkan data acak.',
          '**AAD** (data tambahan terautentikasi) seperti ID rekening tidak dienkripsi, tetapi diikat ke ciphertext, sehingga ciphertext milik satu rekening tidak bisa dipindahkan ke baris rekening lain.',
          'Objek `Cipher` tidak thread-safe; buat per operasi atau per thread.',
        ]),
        code('labs/java-backend/roadmap/.../kripto/KriptoTest.java', `package id.playbook.roadmap.kripto;

import org.junit.jupiter.api.Test;

import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import java.util.Random;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class KriptoTest {

    static SecretKey kunciBaru() throws Exception {
        KeyGenerator gen = KeyGenerator.getInstance("AES");
        gen.init(256);
        return gen.generateKey();
    }

    @Test
    void enkripsiAesGcmBolakBalik() throws Exception {
        PenyandiData penyandi = new PenyandiData(kunciBaru());
        String a = penyandi.enkripsi("3273014501900001", "rekening:1111111111");
        String b = penyandi.enkripsi("3273014501900001", "rekening:1111111111");
        assertThat(a).isNotEqualTo(b);                             // IV acak: input sama, hasil beda
        assertThat(penyandi.dekripsi(a, "rekening:1111111111")).isEqualTo("3273014501900001");
        assertThat(Base64.getDecoder().decode(a)).hasSize(12 + 16 + 16);   // IV + data 16 byte + tag
    }

    @Test
    void perubahanSatuBitAtauKonteksLainDitolak() throws Exception {
        PenyandiData penyandi = new PenyandiData(kunciBaru());
        String sandi = penyandi.enkripsi("4111111111111111", "rekening:1111111111");
        byte[] rusak = Base64.getDecoder().decode(sandi);
        rusak[15] ^= 1;                                            // ubah satu bit ciphertext
        String dirusak = Base64.getEncoder().encodeToString(rusak);
        assertThatThrownBy(() -> penyandi.dekripsi(dirusak, "rekening:1111111111")).isInstanceOf(AEADBadTagException.class);
        assertThatThrownBy(() -> penyandi.dekripsi(sandi, "rekening:2222222222")).isInstanceOf(AEADBadTagException.class);
    }

    @Test
    void ivDipakaiUlangMembocorkanXorDuaPlaintext() throws Exception {
        SecretKey kunci = kunciBaru();
        byte[] ivTetap = new byte[12];                             // BUG: IV konstan
        byte[] p1 = "PIN=123456;TRF=1".getBytes(StandardCharsets.US_ASCII);
        byte[] p2 = "PIN=999999;TRF=2".getBytes(StandardCharsets.US_ASCII);
        byte[] c1 = enkripsiGcm(kunci, ivTetap, p1);
        byte[] c2 = enkripsiGcm(kunci, ivTetap, p2);
        for (int i = 0; i < p1.length; i++) {
            assertThat((byte) (c1[i] ^ c2[i])).isEqualTo((byte) (p1[i] ^ p2[i]));   // keystream sama: kunci tidak dibutuhkan
        }
    }

    @Test
    void objekCipherYangSamaMenolakIvYangSama() throws Exception {
        SecretKey kunci = kunciBaru();
        GCMParameterSpec spec = new GCMParameterSpec(128, new byte[12]);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, kunci, spec);
        cipher.doFinal("a".getBytes(StandardCharsets.UTF_8));
        assertThatThrownBy(() -> cipher.init(Cipher.ENCRYPT_MODE, kunci, spec))
                .isInstanceOf(InvalidAlgorithmParameterException.class);   // tetapi objek Cipher BARU tidak tahu apa-apa
    }

    @Test
    void namaPendekAesBerartiEcbYangMembocorkanPola() throws Exception {
        Cipher aes = Cipher.getInstance("AES");                    // tanpa mode: default provider SunJCE = ECB/PKCS5Padding
        aes.init(Cipher.ENCRYPT_MODE, kunciBaru());
        byte[] dua = "SALDO=1000000000SALDO=1000000000".getBytes(StandardCharsets.US_ASCII);   // dua blok 16 byte identik
        byte[] hasil = aes.doFinal(dua);
        assertThat(Arrays.copyOfRange(hasil, 0, 16)).isEqualTo(Arrays.copyOfRange(hasil, 16, 32));   // pola terlihat
        assertThat(aes.getIV()).isNull();                          // ECB tidak memakai IV sama sekali
    }

    @Test
    void randomBiasaBisaDitebak() {
        Random a = new Random(20261201L);
        Random b = new Random(20261201L);
        int otpA = 100_000 + a.nextInt(900_000);
        int otpB = 100_000 + b.nextInt(900_000);
        assertThat(otpA).isEqualTo(otpB);                          // seed sama = deret sama: jangan untuk OTP/token
    }

    @Test
    void bandingkanMacDenganWaktuKonstan() {
        byte[] dariHeader = "a1b2c3d4".getBytes(StandardCharsets.US_ASCII);
        byte[] hitungSendiri = "a1b2c3d4".getBytes(StandardCharsets.US_ASCII);
        assertThat(MessageDigest.isEqual(dariHeader, hitungSendiri)).isTrue();   // waktu tidak bergantung posisi beda
        assertThat(MessageDigest.isEqual(dariHeader, "a1b2c3d5".getBytes(StandardCharsets.US_ASCII))).isFalse();
    }

    private static byte[] enkripsiGcm(SecretKey kunci, byte[] iv, byte[] data) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");        // objek baru: pemeriksaan IV ulang tidak berlaku
        c.init(Cipher.ENCRYPT_MODE, kunci, new GCMParameterSpec(128, iv));
        return c.doFinal(data);
    }
}`, 'java'),
        table(['Kesalahan', 'Akibat (dibuktikan di test)', 'Benar'], [
          ['`Cipher.getInstance("AES")`', 'Provider default memakai ECB: blok plaintext sama menghasilkan blok ciphertext sama, tanpa IV dan tanpa integritas', '`AES/GCM/NoPadding`'],
          ['IV konstan atau berulang di GCM/CTR', 'XOR dua ciphertext = XOR dua plaintext, tanpa perlu kunci; di GCM penyerang juga bisa memalsukan tag', 'IV unik per enkripsi; rotasi kunci sebelum batas pemakaian'],
          ['`java.util.Random` untuk OTP atau token', 'Seed sama menghasilkan deret sama; deret bisa ditebak dari beberapa keluaran', '`SecureRandom`'],
          ['Membandingkan MAC dengan `equals`/`Arrays.equals`', 'Waktu perbandingan bocorkan posisi byte pertama yang berbeda', '`MessageDigest.isEqual`'],
          ['Kunci di kode atau konfigurasi repo', 'Siapa pun yang membaca repo bisa membuka semua data', 'KMS / secret manager; kunci dirotasi'],
        ]),
        heading('Manajemen kunci'),
        list([
          '**Envelope encryption**: setiap data atau tabel dienkripsi dengan data key (DEK), dan DEK disimpan dalam bentuk terenkripsi oleh master key (KEK) yang tidak pernah keluar dari KMS/HSM. Aplikasi meminta KMS membuka DEK saat dibutuhkan.',
          'Simpan ID kunci di depan ciphertext agar rotasi bisa bertahap: data baru memakai kunci baru, data lama tetap bisa dibaca dengan kunci lama sampai dienkripsi ulang.',
          'Dengan IV acak 96 bit, satu kunci GCM sebaiknya tidak dipakai lebih dari sekitar 2³² enkripsi (NIST SP 800-38D); rotasi kunci jauh sebelum itu.',
          'Untuk kebutuhan yang lebih luas, library tingkat tinggi seperti Google Tink menyembunyikan pilihan berbahaya (mode, IV, format). JDK 25 juga menambah API untuk fungsi turunan kunci seperti HKDF (JEP 510).',
        ]),
        ...quiz([
          ['JR-63', 'Mengapa `Cipher.getInstance("AES")` berbahaya untuk mengenkripsi data rekening?', 'Tanpa mode dan padding, provider bawaan memakai `AES/ECB/PKCS5Padding`. ECB mengenkripsi setiap blok 16 byte secara terpisah tanpa IV, sehingga blok yang sama menghasilkan ciphertext yang sama (pola data terlihat) dan tidak ada pemeriksaan integritas. Tulis transformasi lengkap `AES/GCM/NoPadding`.'],
          ['JR-64', 'Apa akibatnya bila dua data dienkripsi AES-GCM dengan kunci dan IV yang sama?', 'Keduanya memakai keystream yang sama, sehingga XOR dua ciphertext sama dengan XOR dua plaintext dan isinya bisa ditebak tanpa kunci. Kunci autentikasi GCM juga bisa diturunkan sehingga tag palsu bisa dibuat. IV wajib unik untuk setiap enkripsi dengan kunci yang sama.'],
          ['JR-65', 'Apa fungsi AAD (`updateAAD`) pada AES-GCM di modul ini?', 'AAD adalah data yang tidak dienkripsi tetapi ikut diautentikasi, di sini ID rekening. Dekripsi dengan AAD berbeda gagal, sehingga ciphertext milik satu rekening tidak bisa disalin ke baris rekening lain tanpa ketahuan.'],
          ['JR-66', 'Mengapa OTP tidak boleh dibuat dengan `java.util.Random`?', '`Random` adalah generator deterministik: seed yang sama menghasilkan deret yang sama, dan seed bisa ditebak dari beberapa keluaran, sehingga OTP berikutnya bisa diprediksi. Pakai `SecureRandom`.'],
        ]),
        ...practice('jr-enkripsi-aes-gcm', [
          'Enkripsi kolom NIK di tabel nasabah dengan `PenyandiData`, lalu uji bahwa dekripsi dengan ID rekening yang salah gagal.',
          'Tambahkan ID kunci di depan ciphertext dan tulis prosedur rotasi kunci bertahap.',
          'Cari `Cipher.getInstance("AES")`, `new Random()` untuk token, dan perbandingan MAC dengan `equals` di proyekmu.',
          'Pelajari envelope encryption di KMS cloud yang dipakai timmu dan gambarkan alur enkripsi DEK-nya.',
        ]),
        references(
          ['NIST SP 800-38D: GCM and GMAC', 'https://csrc.nist.gov/pubs/sp/800/38/d/final'],
          ['Java Security Standard Algorithm Names', 'https://docs.oracle.com/en/java/javase/21/docs/specs/security/standard-names.html'],
          ['OWASP Cryptographic Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html'],
          ['Javadoc javax.crypto.Cipher', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/javax/crypto/Cipher.html'],
        ),
      ],
    },
  },
];
