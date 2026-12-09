import type { Block, Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';

/*
 * Pelengkap carousel "Java Threads: Fintech Edition" (18 slide). Slide yang sudah dibahas modul lain ditautkan;
 * sisanya (alur ThreadPoolExecutor, kebijakan penolakan, sizing, Executors bawaan, Future, scheduler, sleep vs wait)
 * dibuktikan oleh paket id.playbook.roadmap.pool di labs/java-backend/roadmap (23 test, OpenJDK 21.0.2).
 */
export const javaThreadPoolSource = 'Java Threads: Fintech Edition (Pawan, 18 slide); diuji di labs/java-backend/roadmap paket pool (23 test, OpenJDK 21.0.2), 9 Desember 2026';

const list = (items: string[]): Block => ({ type: 'list', items });
const java = (judul: string, isi: string): Block => code(judul, isi, 'java');

export const javaThreadPoolModule: Omit<Module, 'code'> = {
  id: 'jr-thread-pool-pembayaran',
  title: 'Thread Pool di Sistem Pembayaran: ThreadPoolExecutor, Kebijakan Penolakan, Sizing, Future & Scheduler',
  summary: 'Tujuh parameter ThreadPoolExecutor dan alur tugas core → antrean → max → tolak (8 callback dibuktikan test), empat kebijakan penolakan, jebakan Executors bawaan, rumus ukuran pool beserta batas memori, Future dan CompletableFuture (thread mana yang menjalankan), ScheduledExecutorService, serta sleep vs wait.',
  track: 'Java Inti: Bahasa & Platform', source: javaThreadPoolSource, duration: '2 jam', level: 'Med',
  blocks: [
    paragraph('Materi carousel "Java Threads: Fintech Edition" sebagian besar sudah ada di playbook. Modul ini hanya mengisi yang belum ada, dan setiap klaimnya dibuktikan test di paket `id.playbook.roadmap.pool`.'),
    table(['Slide', 'Topik', 'Sudah dibahas di'], [
      ['1–3', 'Process vs thread (heap, kode, dan data statis dipakai bersama; stack, register, dan PC milik tiap thread), dari javac sampai JIT dan context switch', '[Thread Dasar](#java.jr-thread-dasar), [JVM Lanjutan](#java.jr-jvm-classloading-referensi)'],
      ['4–5', 'Runnable vs extends Thread, start() vs run(), enam status Thread.State', '[Thread Dasar](#java.jr-thread-dasar)'],
      ['6–7', 'synchronized untuk saldo dompet, wait/notify producer-consumer dengan while', '[Concurrency Klasik](#java.jc-concurrency-klasik), [Thread Dasar](#java.jr-thread-dasar)'],
      ['8', 'join, daemon, priority, sleep vs wait', 'Daemon di Thread Dasar; sleep vs wait dan join di modul ini'],
      ['9–12, 15–16', 'Thread pool, 7 parameter, alur beban, sizing, Executors bawaan, scheduler', 'Modul ini'],
      ['13–14', 'Future dan CompletableFuture', '[5 API Backend](#java.java-lima-api-backend) + detail thread di modul ini'],
      ['17', 'Fork/Join dan work stealing', '[Concurrency Lanjutan](#java.jr-concurrency-lanjutan)'],
    ]),
    heading('Tujuh parameter ThreadPoolExecutor'),
    java('labs/java-backend/roadmap/.../pool/PoolCallback.java', `package id.playbook.roadmap.pool;

import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.RejectedExecutionHandler;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Pool untuk callback pembayaran, dengan tujuh parameter ThreadPoolExecutor ditulis eksplisit. */
public final class PoolCallback {

    public static ThreadPoolExecutor buat(int core, int max, int kapasitasAntrean, long keepAliveMs,
                                          RejectedExecutionHandler kebijakan) {
        return new ThreadPoolExecutor(
                core,                                         // corePoolSize: tetap hidup walau menganggur
                max,                                          // maximumPoolSize: dipakai hanya saat antrean penuh
                keepAliveMs, TimeUnit.MILLISECONDS,           // thread di atas core mati setelah menganggur selama ini
                new ArrayBlockingQueue<>(kapasitasAntrean),   // antrean terbatas
                Thread.ofPlatform().name("callback-", 1).factory(),   // nama jelas di thread dump
                kebijakan);                                   // apa yang terjadi saat antrean dan thread penuh
    }

    private PoolCallback() {
    }
}`),
    table(['Parameter', 'Arti', 'Catatan'], [
      ['corePoolSize', 'Thread yang tetap hidup walau menganggur', 'Dibuat satu per tugas sampai jumlahnya tercapai'],
      ['maximumPoolSize', 'Batas atas thread', 'Thread di atas core hanya dibuat saat antrean penuh'],
      ['keepAliveTime + unit', 'Lama thread di atas core menganggur sebelum mati', '`allowCoreThreadTimeOut(true)` membuat core ikut mati'],
      ['workQueue', 'Antrean tugas', 'Terbatas (ArrayBlockingQueue) agar lonjakan tidak menghabiskan memori'],
      ['threadFactory', 'Pembuat thread: nama, daemon, prioritas', 'Nama jelas memudahkan membaca thread dump'],
      ['handler', 'Kebijakan saat thread dan antrean penuh', 'Lihat tabel kebijakan di bawah'],
    ]),
    heading('Delapan callback ke pool core 3, antrean 2, max 5'),
    list([
      'Tugas 1–3: thread core baru (callback-1 sampai callback-3).',
      'Tugas 4–5: masuk antrean, yang kini penuh.',
      'Tugas 6–7: antrean penuh, jadi pool membuat thread baru sampai max (callback-4, callback-5).',
      'Tugas 8: tidak ada thread maupun ruang antrean, jadi kebijakan penolakan berlaku (AbortPolicy melempar RejectedExecutionException).',
      'Begitu sebuah thread selesai, ia mengambil tugas berikutnya dari antrean.',
    ]),
    callout('warn', 'max tidak dipakai sebelum antrean penuh', 'Pool tidak menambah thread hingga max lebih dulu, baru mengantre. Urutannya: core → antrean → max. Akibatnya, dengan antrean tanpa batas (newFixedThreadPool), maximumPoolSize tidak pernah tercapai dan tugas menumpuk di memori.'),
    java('labs/java-backend/roadmap/.../pool/AlurPoolTest.java', `package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(30)
class AlurPoolTest {

    /** Callback yang menahan thread-nya sampai dilepas, dan mencatat thread mana yang menjalankannya. */
    record Callback(int nomor, CountDownLatch mulai, CountDownLatch lepas, Map<Integer, String> pelaksana) implements Runnable {
        @Override
        public void run() {
            pelaksana.put(nomor, Thread.currentThread().getName());
            mulai.countDown();
            try {
                lepas.await();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    @Test
    void delapanCallbackDenganCore3Antrean2Max5() throws Exception {
        CountDownLatch mulai = new CountDownLatch(5);
        CountDownLatch lepas = new CountDownLatch(1);
        Map<Integer, String> pelaksana = new ConcurrentHashMap<>();
        ThreadPoolExecutor pool = PoolCallback.buat(3, 5, 2, 60_000, new ThreadPoolExecutor.AbortPolicy());
        try {
            for (int i = 1; i <= 7; i++) {
                pool.execute(new Callback(i, mulai, lepas, pelaksana));
            }
            assertThatThrownBy(() -> pool.execute(new Callback(8, mulai, lepas, pelaksana)))
                    .isInstanceOf(RejectedExecutionException.class);              // 8: tidak ada thread dan antrean penuh

            assertThat(mulai.await(5, TimeUnit.SECONDS)).isTrue();
            assertThat(pelaksana).isEqualTo(Map.of(
                    1, "callback-1", 2, "callback-2", 3, "callback-3",           // 1-3: thread core
                    6, "callback-4", 7, "callback-5"));                           // 6-7: pool tumbuh sampai max
            assertThat(pool.getQueue()).hasSize(2);                               // 4-5: menunggu di antrean
            assertThat(pool.getPoolSize()).isEqualTo(5);

            lepas.countDown();                                                     // thread selesai, ambil dari antrean
            pool.shutdown();
            assertThat(pool.awaitTermination(5, TimeUnit.SECONDS)).isTrue();
            assertThat(pelaksana.keySet()).isEqualTo(Set.of(1, 2, 3, 4, 5, 6, 7));
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void callerRunsMenjalankanTugasDiThreadPengirim() throws Exception {
        CountDownLatch lepas = new CountDownLatch(1);
        Map<Integer, String> pelaksana = new ConcurrentHashMap<>();
        ThreadPoolExecutor pool = PoolCallback.buat(1, 1, 1, 0, new ThreadPoolExecutor.CallerRunsPolicy());
        try {
            pool.execute(new Callback(1, new CountDownLatch(1), lepas, pelaksana));   // memakai satu-satunya thread
            pool.execute(new Callback(2, new CountDownLatch(1), lepas, pelaksana));   // mengisi antrean
            pool.execute(() -> pelaksana.put(3, Thread.currentThread().getName()));    // penuh: dijalankan pengirim
            assertThat(pelaksana.get(3)).isEqualTo(Thread.currentThread().getName()); // pengirim ikut "melambat"
        } finally {
            lepas.countDown();
            pool.shutdown();
        }
    }

    @Test
    void discardMembuangDiamDiamDiscardOldestMembuangYangPalingLamaMenunggu() throws Exception {
        assertThat(jalankanTigaTugas(new ThreadPoolExecutor.DiscardPolicy())).isEqualTo(List.of(1, 2));
        assertThat(jalankanTigaTugas(new ThreadPoolExecutor.DiscardOldestPolicy())).isEqualTo(List.of(1, 3));
    }

    private static List<Integer> jalankanTigaTugas(java.util.concurrent.RejectedExecutionHandler kebijakan) throws Exception {
        CountDownLatch lepas = new CountDownLatch(1);
        List<Integer> selesai = java.util.Collections.synchronizedList(new java.util.ArrayList<>());
        ThreadPoolExecutor pool = PoolCallback.buat(1, 1, 1, 0, kebijakan);
        CountDownLatch mulai = new CountDownLatch(1);
        pool.execute(() -> {
            mulai.countDown();
            try {
                lepas.await();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            selesai.add(1);
        });
        mulai.await();
        pool.execute(() -> selesai.add(2));          // masuk antrean
        pool.execute(() -> selesai.add(3));          // ditolak: tanpa exception
        lepas.countDown();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        return List.copyOf(selesai);
    }

    @Test
    void threadDiAtasCoreMatiSetelahKeepAlive() throws Exception {
        CountDownLatch mulai = new CountDownLatch(3);
        CountDownLatch lepas = new CountDownLatch(1);
        Map<Integer, String> pelaksana = new ConcurrentHashMap<>();
        ThreadPoolExecutor pool = PoolCallback.buat(1, 3, 1, 100, new ThreadPoolExecutor.AbortPolicy());
        try {
            for (int i = 1; i <= 4; i++) {
                pool.execute(new Callback(i, mulai, lepas, pelaksana));
            }
            assertThat(mulai.await(5, TimeUnit.SECONDS)).isTrue();
            assertThat(pool.getPoolSize()).isEqualTo(3);
            lepas.countDown();
            long batas = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (pool.getPoolSize() > 1 && System.nanoTime() < batas) {
                Thread.sleep(20);
            }
            assertThat(pool.getPoolSize()).isEqualTo(1);           // kembali ke core
            assertThat(pool.getLargestPoolSize()).isEqualTo(3);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void shutdownMenuntaskanAntreanShutdownNowMengembalikannya() throws Exception {
        CountDownLatch mulai = new CountDownLatch(1);
        CountDownLatch lepas = new CountDownLatch(1);
        Map<Integer, String> pelaksana = new ConcurrentHashMap<>();
        ThreadPoolExecutor pool = PoolCallback.buat(1, 1, 5, 0, new ThreadPoolExecutor.AbortPolicy());
        pool.execute(new Callback(1, mulai, lepas, pelaksana));
        mulai.await();
        for (int i = 2; i <= 4; i++) {
            pool.execute(new Callback(i, new CountDownLatch(1), lepas, pelaksana));
        }
        List<Runnable> belumJalan = pool.shutdownNow();               // interrupt yang berjalan, kembalikan antrean
        assertThat(belumJalan).hasSize(3);
        assertThat(pool.awaitTermination(5, TimeUnit.SECONDS)).isTrue();
        assertThat(pelaksana.keySet()).containsExactly(1);
        assertThatThrownBy(() -> pool.execute(() -> { })).isInstanceOf(RejectedExecutionException.class);
    }
}`),
    table(['Kebijakan', 'Saat penuh', 'Kapan dipakai'], [
      ['AbortPolicy (bawaan)', 'Lempar RejectedExecutionException', 'Pemanggil bisa menolak permintaan dengan jelas (HTTP 503)'],
      ['CallerRunsPolicy', 'Thread pengirim menjalankan tugas sendiri', 'Back-pressure alami: pengirim melambat, tugas tidak hilang'],
      ['DiscardPolicy', 'Buang tugas baru tanpa jejak', 'Hampir tidak pernah untuk pembayaran'],
      ['DiscardOldestPolicy', 'Buang tugas tertua di antrean, masukkan yang baru', 'Data yang hanya penting versi terbarunya (misalnya kurs)'],
    ]),
    heading('Executors bawaan dan jebakannya'),
    java('labs/java-backend/roadmap/.../pool/ExecutorsBawaanTest.java', `package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class ExecutorsBawaanTest {

    @Test
    void fixedThreadPoolMemakaiAntreanTanpaBatas() {
        ThreadPoolExecutor pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(10);
        try {
            assertThat(pool.getCorePoolSize()).isEqualTo(10);
            assertThat(pool.getMaximumPoolSize()).isEqualTo(10);
            assertThat(pool.getQueue()).isInstanceOf(LinkedBlockingQueue.class);
            assertThat(pool.getQueue().remainingCapacity()).isEqualTo(Integer.MAX_VALUE);   // lonjakan menumpuk di heap
        } finally {
            pool.shutdown();
        }
    }

    @Test
    void cachedThreadPoolTanpaBatasJumlahThread() {
        ThreadPoolExecutor pool = (ThreadPoolExecutor) Executors.newCachedThreadPool();
        try {
            assertThat(pool.getCorePoolSize()).isZero();
            assertThat(pool.getMaximumPoolSize()).isEqualTo(Integer.MAX_VALUE);           // lonjakan = thread baru
            assertThat(pool.getKeepAliveTime(TimeUnit.SECONDS)).isEqualTo(60);
            assertThat(pool.getQueue()).isInstanceOf(SynchronousQueue.class);             // tanpa kapasitas
        } finally {
            pool.shutdown();
        }
    }

    @Test
    void singleThreadExecutorMenjagaUrutanDanTidakBisaDiubahUkurannya() {
        List<Integer> urutan = Collections.synchronizedList(new ArrayList<>());
        Set<String> thread = ConcurrentHashMap.newKeySet();
        ExecutorService satu = Executors.newSingleThreadExecutor();
        assertThat(satu).isNotInstanceOf(ThreadPoolExecutor.class);                      // dibungkus: tidak bisa di-cast
        try (satu) {
            for (int i = 1; i <= 100; i++) {
                int n = i;
                satu.execute(() -> {
                    urutan.add(n);
                    thread.add(Thread.currentThread().getName());
                });
            }
        }
        assertThat(urutan).isEqualTo(IntStream.rangeClosed(1, 100).boxed().toList());
        assertThat(thread).hasSize(1);
    }
}`),
    table(['Factory', 'Isinya', 'Risiko saat lonjakan'], [
      ['newFixedThreadPool(n)', 'n thread, LinkedBlockingQueue tanpa batas', 'Antrean tumbuh di heap sampai OutOfMemoryError'],
      ['newCachedThreadPool()', 'core 0, max Integer.MAX_VALUE, SynchronousQueue, keepAlive 60 detik', 'Satu thread baru per tugas: ribuan thread, memori dan context switch habis'],
      ['newSingleThreadExecutor()', '1 thread, urutan tugas terjaga, dibungkus agar tidak bisa diubah ukurannya', 'Antrean tanpa batas'],
    ]),
    paragraph('Untuk produksi, bangun ThreadPoolExecutor sendiri dengan antrean terbatas dan kebijakan penolakan eksplisit. Contoh lain ada di [5 API Backend](#java.java-lima-api-backend); untuk tugas I/O di Java 21+, virtual thread + Semaphore sering lebih sederhana ([Virtual Threads](#java.java-virtual-threads)).'),
    heading('Berapa thread? Batas CPU dan batas memori'),
    java('labs/java-backend/roadmap/.../pool/UkuranPool.java', `package id.playbook.roadmap.pool;

/** Perkiraan awal ukuran pool: batas CPU dan batas memori, ambil yang lebih kecil, lalu ukur di beban nyata. */
public final class UkuranPool {

    /** Rumus Goetz: thread = core × target utilisasi × (1 + waktu tunggu / waktu hitung). */
    public static int batasCpu(int core, double targetUtilisasi, double tungguMs, double hitungMs) {
        return (int) Math.floor(core * targetUtilisasi * (1 + tungguMs / hitungMs));
    }

    /** Thread yang muat di memori yang tersisa, setelah menyisakan cadangan (0,4 = 40%). */
    public static int batasMemori(long sisaMemoriMb, long memoriPerThreadMb, double cadangan) {
        return (int) Math.floor(sisaMemoriMb * (1 - cadangan) / memoriPerThreadMb);
    }

    public static int rekomendasi(int... batas) {
        int min = Integer.MAX_VALUE;
        for (int b : batas) {
            min = Math.min(min, b);
        }
        return min;
    }

    private UkuranPool() {
    }
}`),
    java('labs/java-backend/roadmap/.../pool/UkuranPoolTest.java', `package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class UkuranPoolTest {

    @Test
    void batasCpuUntukTugasYangBanyakMenunggu() {
        // 64 core, menunggu bank 50 ms, menghitung 100 ms
        assertThat(UkuranPool.batasCpu(64, 1.0, 50, 100)).isEqualTo(96);
        // tugas murni CPU: tidak ada waktu tunggu, thread = jumlah core
        assertThat(UkuranPool.batasCpu(8, 1.0, 0, 100)).isEqualTo(8);
        // banyak menunggu I/O: 8 core, tunggu 900 ms, hitung 100 ms
        assertThat(UkuranPool.batasCpu(8, 1.0, 900, 100)).isEqualTo(80);
    }

    @Test
    void batasMemoriDanRekomendasiMengambilYangTerkecil() {
        int stack = UkuranPool.batasMemori(500, 5, 0.4);       // sisa 500 MB native, 5 MB per thread, cadangan 40%
        int heap = UkuranPool.batasMemori(1024, 10, 0.4);      // heap 1 GB, 10 MB objek kerja per thread
        assertThat(stack).isEqualTo(60);
        assertThat(heap).isEqualTo(61);
        assertThat(UkuranPool.rekomendasi(UkuranPool.batasCpu(64, 1.0, 50, 100), stack, heap)).isEqualTo(60);
    }
}`),
    list([
      'Batas CPU: thread = core × utilisasi × (1 + tunggu/hitung). 64 core, menunggu bank 50 ms, menghitung 100 ms: 96 thread.',
      'Batas memori: sisa memori × (1 − cadangan) ÷ memori per thread. Dengan asumsi slide (sisa 500 MB, 5 MB per thread, cadangan 40%): 60 thread.',
      'Ambil yang terkecil (60), lalu ukur dengan beban nyata (VisualVM, JFR, metrik antrean pool).',
    ]),
    callout('info', 'Tentang "5 MB stack per thread"', 'Angka itu asumsi slide. Ukuran stack thread platform diatur `-Xss`; menurut dokumentasi perintah java, nilai bawaannya 1 MB di Linux x64 dan macOS, sedangkan di Windows mengikuti setelan memori virtual (flag ThreadStackSize bernilai 0 di mesin uji Windows). Ukur kebutuhan aplikasimu sendiri, terutama bila ada rekursi dalam.'),
    heading('Future dan CompletableFuture'),
    java('labs/java-backend/roadmap/.../pool/FutureTest.java', `package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.Callable;
import java.util.concurrent.CancellationException;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(30)
class FutureTest {

    @Test
    void tigaVarianSubmit() throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<?> runnable = pool.submit(() -> { });
            Future<String> denganHasil = pool.submit(() -> { }, "OK");
            Future<Integer> callable = pool.submit(() -> 42);
            assertThat(runnable.get()).isNull();
            assertThat(denganHasil.get()).isEqualTo("OK");
            assertThat(callable.get()).isEqualTo(42);
        }
    }

    @Test
    void getDenganTimeoutLaluCancelMenginterupsiTugas() throws Exception {
        CountDownLatch tahan = new CountDownLatch(1);
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            Future<Boolean> panggilBank = pool.submit(() -> tahan.await(10, TimeUnit.SECONDS));
            assertThatThrownBy(() -> panggilBank.get(100, TimeUnit.MILLISECONDS)).isInstanceOf(TimeoutException.class);
            assertThat(panggilBank.isDone()).isFalse();

            assertThat(panggilBank.cancel(true)).isTrue();                  // true = interrupt thread yang menjalankan
            assertThat(panggilBank.isCancelled()).isTrue();
            assertThat(panggilBank.isDone()).isTrue();                       // dibatalkan juga dihitung "done"
            assertThatThrownBy(panggilBank::get).isInstanceOf(CancellationException.class);
        } finally {
            tahan.countDown();
            pool.shutdownNow();
        }
    }

    @Test
    void cancelSetelahSelesaiMengembalikanFalse() throws Exception {
        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            Future<Integer> f = pool.submit(() -> 1);
            f.get();
            assertThat(f.cancel(true)).isFalse();
            assertThat(f.isCancelled()).isFalse();
        }
    }

    @Test
    void tugasGagalTetapIsDoneDanExceptionMenungguDiGet() {
        Callable<String> gagal = () -> {
            throw new IllegalStateException("bank timeout");
        };
        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            Future<String> f = pool.submit(gagal);
            assertThatThrownBy(f::get).isInstanceOf(ExecutionException.class)
                    .hasCauseInstanceOf(IllegalStateException.class);
            assertThat(f.isDone()).isTrue();
            assertThat(f.isCancelled()).isFalse();
        }
    }

    @Test
    void thenApplyPadaFutureYangSudahSelesaiBerjalanDiThreadPemanggil() {
        String pemanggil = Thread.currentThread().getName();
        String pelaksana = CompletableFuture.completedFuture("u-7")
                .thenApply(id -> Thread.currentThread().getName())
                .join();
        assertThat(pelaksana).isEqualTo(pemanggil);
    }

    @Test
    void thenApplyAsyncPindahKeExecutorYangDiberikanAtauCommonPool() {
        ExecutorService bankIo = Executors.newFixedThreadPool(1, Thread.ofPlatform().name("bank-io-", 1).factory());
        try {
            String pelaksana = CompletableFuture.completedFuture("u-7")
                    .thenApplyAsync(id -> Thread.currentThread().getName(), bankIo)
                    .join();
            assertThat(pelaksana).isEqualTo("bank-io-1");

            assumeTrue(ForkJoinPool.getCommonPoolParallelism() > 1);       // 1 core: CompletableFuture memakai thread baru per tugas
            String bawaan = CompletableFuture.completedFuture("u-7")
                    .thenApplyAsync(id -> Thread.currentThread().getName())
                    .join();
            assertThat(bawaan).startsWith("ForkJoinPool.commonPool-worker-");
        } finally {
            bankIo.shutdown();
        }
    }

    @Test
    void thenComposeMeratakanThenCombineMenggabungkanDuaHasil() {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            CompletableFuture<String> idNasabah = CompletableFuture.supplyAsync(() -> "u-7", pool);
            CompletableFuture<Long> saldo = idNasabah
                    .thenCompose(id -> CompletableFuture.supplyAsync(() -> 500_000L, pool));   // bukan CF<CF<Long>>
            CompletableFuture<Long> limitHarian = CompletableFuture.supplyAsync(() -> 300_000L, pool);
            long bisaDidebit = saldo.thenCombine(limitHarian, Math::min).join();
            assertThat(bisaDidebit).isEqualTo(300_000L);
        }
    }
}`),
    table(['API', 'Perilaku yang dibuktikan'], [
      ['`submit(Runnable)` / `submit(Runnable, T)` / `submit(Callable)`', '`get()` mengembalikan null / T / nilai Callable'],
      ['`get(timeout)`', 'TimeoutException bila belum selesai; tugas tetap berjalan sampai dibatalkan'],
      ['`cancel(true)`', 'Menginterupsi thread pelaksana; isCancelled dan isDone bernilai true'],
      ['`cancel` setelah selesai', 'Mengembalikan false'],
      ['Tugas melempar exception', 'isDone true; exception baru muncul saat get() sebagai ExecutionException'],
      ['`thenApply`', 'Dijalankan thread yang menyelesaikan tahap sebelumnya, atau thread pemanggil bila tahap itu sudah selesai'],
      ['`thenApplyAsync`', 'Dijalankan executor yang diberikan, atau ForkJoinPool.commonPool bila tidak diberikan'],
      ['`thenCompose` / `thenCombine`', 'Meratakan future bersarang / menggabungkan dua hasil yang berjalan paralel'],
    ]),
    callout('warn', 'Koreksi kecil terhadap slide', 'Slide 14 menulis thenApply berjalan "di thread yang sama". Yang dijamin hanya ini: tahap non-async dijalankan oleh thread yang menyelesaikan tahap sebelumnya atau oleh pemanggil metode itu. Bila hasilnya harus berjalan di pool tertentu (misalnya pool I/O bank), pakai varian ...Async dengan executor eksplisit.'),
    heading('ScheduledExecutorService'),
    java('labs/java-backend/roadmap/.../pool/PenjadwalTest.java', `package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(30)
class PenjadwalTest {

    private static void tidur(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static List<Long> jarakMs(List<Long> waktuMulaiNano) {
        List<Long> jarak = new ArrayList<>();
        for (int i = 1; i < waktuMulaiNano.size(); i++) {
            jarak.add(TimeUnit.NANOSECONDS.toMillis(waktuMulaiNano.get(i) - waktuMulaiNano.get(i - 1)));
        }
        return jarak;
    }

    @Test
    void fixedRateDenganTugasLebihLambatDariPeriodeTidakPernahTumpangTindih() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newScheduledThreadPool(4);
        AtomicInteger sedangJalan = new AtomicInteger();
        AtomicInteger maks = new AtomicInteger();
        List<Long> mulai = Collections.synchronizedList(new ArrayList<>());
        ScheduledFuture<?> rekonsiliasi = penjadwal.scheduleAtFixedRate(() -> {
            maks.accumulateAndGet(sedangJalan.incrementAndGet(), Math::max);
            mulai.add(System.nanoTime());
            tidur(60);                                                   // lebih lama dari periode 20 ms
            sedangJalan.decrementAndGet();
        }, 0, 20, TimeUnit.MILLISECONDS);
        Thread.sleep(400);
        rekonsiliasi.cancel(false);
        penjadwal.shutdown();
        assertThat(penjadwal.awaitTermination(5, TimeUnit.SECONDS)).isTrue();

        assertThat(maks.get()).isEqualTo(1);                             // 4 thread pun, satu tugas periodik tidak paralel
        assertThat(jarakMs(mulai)).allSatisfy(ms -> assertThat(ms).isGreaterThanOrEqualTo(55));   // run berikut menunggu yang lama, bukan 20 ms
    }

    @Test
    void fixedDelayMenungguSetelahRunSebelumnyaSelesai() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newSingleThreadScheduledExecutor();
        List<Long> mulai = Collections.synchronizedList(new ArrayList<>());
        ScheduledFuture<?> retryPayout = penjadwal.scheduleWithFixedDelay(() -> {
            mulai.add(System.nanoTime());
            tidur(30);
        }, 0, 40, TimeUnit.MILLISECONDS);
        Thread.sleep(400);
        retryPayout.cancel(false);
        penjadwal.shutdown();
        assertThat(penjadwal.awaitTermination(5, TimeUnit.SECONDS)).isTrue();

        assertThat(mulai.size()).isGreaterThanOrEqualTo(3);
        assertThat(jarakMs(mulai)).allSatisfy(ms -> assertThat(ms).isGreaterThanOrEqualTo(65));  // sekitar 30 ms kerja + 40 ms jeda
    }

    @Test
    void exceptionMenghentikanTugasPeriodikTanpaLog() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newSingleThreadScheduledExecutor();
        AtomicInteger jalan = new AtomicInteger();
        ScheduledFuture<?> kedaluwarsakanPending = penjadwal.scheduleAtFixedRate(() -> {
            if (jalan.incrementAndGet() == 3) {
                throw new IllegalStateException("gateway timeout");
            }
        }, 0, 10, TimeUnit.MILLISECONDS);
        assertThatThrownBy(() -> kedaluwarsakanPending.get(2, TimeUnit.SECONDS))
                .isInstanceOf(ExecutionException.class)
                .hasCauseInstanceOf(IllegalStateException.class);
        Thread.sleep(100);
        assertThat(jalan.get()).isEqualTo(3);                            // tidak ada run ke-4, dan tidak ada yang mencatat
        penjadwal.shutdown();
    }
}`),
    list([
      '`scheduleAtFixedRate`: jadwal dihitung dari waktu mulai. Bila satu run lebih lama dari periode, run berikutnya langsung mulai setelah run itu selesai; tugas yang sama tidak pernah berjalan paralel, walau pool punya banyak thread.',
      '`scheduleWithFixedDelay`: jeda dihitung setelah run sebelumnya selesai (kerja 30 ms + jeda 40 ms = sekitar 70 ms antar mulai).',
      'Bila sebuah run melempar exception, semua run berikutnya dibatalkan tanpa log apa pun. Tangkap dan catat exception di dalam tugas (misalnya job rekonsiliasi malam).',
    ]),
    heading('sleep vs wait, dan join'),
    java('labs/java-backend/roadmap/.../pool/SleepWaitTest.java', `package id.playbook.roadmap.pool;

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
}`),
    paragraph('`Thread.sleep` di dalam synchronized tetap memegang monitor, sehingga thread lain berstatus BLOCKED. `Object.wait` melepas monitor selama menunggu (harus dipanggil di dalam synchronized dan di dalam loop kondisi). `join` membuat pemanggil menunggu thread lain selesai. Prioritas thread hanya petunjuk untuk scheduler OS, bukan jaminan urutan.'),
    callout('tip', 'Aturan emas pembayaran, versi produksi', 'Slide 18 menyarankan saldo bersama selalu dijaga synchronized, pool dibatasi, dan setiap panggilan eksternal diberi timeout. Ada satu nuansa senior: synchronized hanya berlaku di dalam satu JVM. Begitu aplikasi berjalan di beberapa instance, konsistensi saldo dijaga oleh database (transaksi, row lock dengan urutan konsisten, idempotency key), seperti di [Konteks DANA](#interview.hr-dana-domain) dan [soal deadlock SQL](#sql.sp-database-besar-produksi).'),
    ...quiz([
      ['JR-72', 'Pool core 3, antrean 2, max 5 menerima 8 tugas yang semuanya lama. Kapan thread ke-4 dibuat dan tugas mana yang ditolak?', 'Tugas 1–3 dijalankan thread core, tugas 4–5 masuk antrean. Thread ke-4 dan ke-5 baru dibuat saat antrean penuh (tugas 6–7). Tugas 8 ditolak karena thread sudah 5 dan antrean penuh.'],
      ['JR-73', 'Mengapa Executors.newFixedThreadPool berbahaya saat lonjakan callback?', 'Antreannya LinkedBlockingQueue tanpa batas. Saat tugas datang lebih cepat daripada diproses, antrean tumbuh di heap: latensi naik terus, lalu OutOfMemoryError. Pakai ThreadPoolExecutor dengan antrean terbatas dan kebijakan penolakan yang eksplisit.'],
      ['JR-74', 'Apa efek CallerRunsPolicy pada sistem?', 'Tugas yang ditolak dijalankan oleh thread pengirim, sehingga pengirim melambat dan berhenti menerima pekerjaan baru sementara (back-pressure alami). Tidak ada tugas yang hilang diam-diam.'],
      ['JR-75', 'scheduleAtFixedRate dengan periode 20 ms menjalankan tugas yang butuh 60 ms. Apa yang terjadi?', 'Run tidak pernah tumpang tindih. Run berikutnya langsung mulai setelah run sebelumnya selesai, jadi jarak antar mulai sekitar 60 ms, bukan 20 ms.'],
      ['JR-76', 'Tugas periodik di ScheduledExecutorService melempar exception pada run ketiga. Apa yang terjadi?', 'Run berikutnya dibatalkan tanpa log apa pun. ScheduledFuture selesai dengan ExecutionException yang hanya terlihat bila seseorang memanggil get(). Tangkap dan catat exception di dalam tugas.'],
      ['JR-77', 'Apa beda Thread.sleep dan Object.wait terkait lock?', 'sleep tetap memegang monitor yang sedang dikunci, sehingga thread lain yang butuh monitor itu BLOCKED. wait melepas monitor selama menunggu, dan wajib dipanggil di dalam synchronized serta di dalam loop kondisi.'],
      ['JR-78', 'Thread mana yang menjalankan fungsi di thenApply dan di thenApplyAsync?', 'thenApply: thread yang menyelesaikan tahap sebelumnya, atau thread pemanggil bila tahap itu sudah selesai. thenApplyAsync: executor yang diberikan, atau ForkJoinPool.commonPool bila tidak ada executor.'],
      ['JR-79', 'Tugas memanggil API bank (tunggu 50 ms, hitung 100 ms) di mesin 64 core, tetapi memori hanya cukup untuk sekitar 60 thread. Berapa ukuran pool awal?', 'Batas CPU = 64 × (1 + 50/100) = 96 thread, batas memori sekitar 60. Ambil yang lebih kecil (60), lalu ukur dengan beban nyata dan sesuaikan.'],
    ]),
    ...practice('jr-thread-pool', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.pool.*Test\'` di `labs/java-backend/roadmap` (JDK 21): 23 test hijau.',
      'Ubah AlurPoolTest agar memakai CallerRunsPolicy dan buktikan tugas 8 dijalankan thread test.',
      'Ukur ulang soal sizing dengan angka layananmu sendiri (waktu tunggu dan hitung dari metrik).',
    ]),
    references(
      ['ThreadPoolExecutor (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html'],
      ['Executors (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html'],
      ['ScheduledExecutorService (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html'],
      ['CompletableFuture (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html'],
      ['Perintah java: opsi -Xss', 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html'],
    ),
  ],
};
