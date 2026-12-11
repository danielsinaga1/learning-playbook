package id.playbook.roadmap.konteks;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(60)
class ExecutorProduksiTest {

    @Test
    void submitMenyimpanExceptionExecuteMemanggilHandlerDanMenggantiWorker() throws Exception {
        List<String> tertangkap = new CopyOnWriteArrayList<>();
        CountDownLatch handlerDipanggil = new CountDownLatch(1);
        ThreadFactory pabrik = Thread.ofPlatform().name("kerja-", 1)
                .uncaughtExceptionHandler((t, e) -> {
                    tertangkap.add(t.getName() + ": " + e.getMessage());
                    handlerDipanggil.countDown();
                })
                .factory();
        ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.MILLISECONDS, new LinkedBlockingQueue<>(), pabrik);
        try {
            Callable<String> namaThread = () -> Thread.currentThread().getName();
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-1");

            Future<?> viaSubmit = pool.submit(() -> {
                throw new IllegalStateException("kurs tidak tersedia");
            });
            assertThatThrownBy(viaSubmit::get).isInstanceOf(ExecutionException.class)
                    .hasRootCauseMessage("kurs tidak tersedia");
            assertThat(tertangkap).isEmpty();                                   // handler tidak pernah dipanggil
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-1");    // worker yang sama tetap hidup

            pool.execute(() -> {
                throw new IllegalStateException("callback gagal");
            });
            assertThat(handlerDipanggil.await(5, TimeUnit.SECONDS)).isTrue();
            assertThat(tertangkap).containsExactly("kerja-1: callback gagal");
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-2");    // worker lama mati, diganti thread baru
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void invokeAllMenungguSemuaInvokeAnyMengambilYangPertamaBerhasil() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(3);
        try {
            List<Callable<String>> kurs = List.of(
                    () -> {
                        Thread.sleep(50);
                        return "kurs BI";
                    },
                    () -> {
                        throw new IllegalStateException("bank A gangguan");
                    },
                    () -> "kurs bank B");
            List<Future<String>> semua = pool.invokeAll(kurs);
            assertThat(semua).allMatch(Future::isDone);                        // invokeAll kembali setelah semua selesai
            assertThat(semua.get(0).get()).isEqualTo("kurs BI");
            assertThatThrownBy(() -> semua.get(1).get()).isInstanceOf(ExecutionException.class);

            CountDownLatch lambatMulai = new CountDownLatch(1);
            AtomicBoolean lambatDiinterupsi = new AtomicBoolean();
            CountDownLatch lambatBerhenti = new CountDownLatch(1);
            List<Callable<String>> balapan = List.of(
                    () -> {
                        throw new IllegalStateException("bank A gangguan");
                    },
                    () -> {
                        lambatMulai.countDown();
                        try {
                            Thread.sleep(10_000);
                            return "kurs bank C";
                        } catch (InterruptedException e) {
                            lambatDiinterupsi.set(true);
                            throw e;
                        } finally {
                            lambatBerhenti.countDown();
                        }
                    },
                    () -> {
                        lambatMulai.await();
                        return "kurs bank B";
                    });
            assertThat(pool.invokeAny(balapan)).isEqualTo("kurs bank B");     // yang gagal dilewati
            tunggu(lambatBerhenti);
            assertThat(lambatDiinterupsi).isTrue();                            // sisanya dibatalkan dengan interrupt
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void cancelCompletableFutureTidakMenginterupsiTugas() throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            CountDownLatch mulai = new CountDownLatch(1);
            CountDownLatch selesai = new CountDownLatch(1);
            AtomicBoolean diinterupsi = new AtomicBoolean();
            CompletableFuture<String> mutasi = CompletableFuture.supplyAsync(() -> {
                mulai.countDown();
                try {
                    Thread.sleep(300);
                } catch (InterruptedException e) {
                    diinterupsi.set(true);
                }
                selesai.countDown();
                return "mutasi";
            }, pool);
            tunggu(mulai);
            assertThat(mutasi.cancel(true)).isTrue();
            assertThat(mutasi.isCancelled()).isTrue();
            assertThat(mutasi.isCompletedExceptionally()).isTrue();
            tunggu(selesai);                                                    // tugas tetap berjalan sampai habis
            assertThat(diinterupsi).isFalse();                                  // argumen true diabaikan
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void completeOnTimeoutMemberiCadanganTetapiTugasAsliTetapBerjalan() throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            CountDownLatch tugasAsliSelesai = new CountDownLatch(1);
            CompletableFuture<String> skor = CompletableFuture.supplyAsync(() -> {
                try {
                    Thread.sleep(300);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                tugasAsliSelesai.countDown();
                return "skor dari biro kredit";
            }, pool).completeOnTimeout("skor cadangan", 50, TimeUnit.MILLISECONDS);
            assertThat(skor.get()).isEqualTo("skor cadangan");
            assertThat(tugasAsliSelesai.getCount()).isEqualTo(1);              // belum selesai saat cadangan dipakai
            tunggu(tugasAsliSelesai);                                           // tetap menghabiskan thread pool
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void whenCompleteMengamatiHandleMemulihkanAllOfMenunggu() {
        List<String> log = new CopyOnWriteArrayList<>();
        CompletableFuture<Integer> saldo = CompletableFuture.completedFuture(1_000_000);
        CompletableFuture<Integer> poin = CompletableFuture.failedFuture(new IllegalStateException("layanan poin mati"));

        CompletableFuture<Integer> dicatat = poin.whenComplete((nilai, galat) -> log.add("poin gagal: " + galat.getMessage()));
        assertThatThrownBy(dicatat::join).isInstanceOf(CompletionException.class).hasRootCauseMessage("layanan poin mati");
        assertThat(log).containsExactly("poin gagal: layanan poin mati");    // dicatat, tetapi tetap gagal

        CompletableFuture<Integer> poinAman = poin.handle((nilai, galat) -> galat == null ? nilai : 0);
        int total = CompletableFuture.allOf(saldo, poinAman).thenApply(v -> saldo.join() + poinAman.join()).join();
        assertThat(total).isEqualTo(1_000_000);
        assertThatThrownBy(CompletableFuture.allOf(saldo, poin)::join).isInstanceOf(CompletionException.class);
    }

    @Test
    void duaCpuMembuatSupplyAsyncMemakaiThreadBaruPerTugas() throws Exception {
        UjiThread.Hasil duaCpu = UjiThread.jvmAnak(List.of("-XX:ActiveProcessorCount=2"), DemoCommonPool.class);
        UjiThread.Hasil delapanCpu = UjiThread.jvmAnak(List.of("-XX:ActiveProcessorCount=8"), DemoCommonPool.class);
        System.out.print(duaCpu.keluaran());
        System.out.print(delapanCpu.keluaran());
        assertThat(duaCpu.keluaran()).contains("cpu=2 paralelisme=1");
        assertThat(duaCpu.keluaran().lines().filter(b -> b.startsWith("supplyAsync di Thread-") && b.endsWith("daemon=false")))
                .hasSize(3).doesNotHaveDuplicates();                            // tiga thread baru, bukan daemon
        assertThat(delapanCpu.keluaran()).contains("cpu=8 paralelisme=7");
        assertThat(delapanCpu.keluaran()).contains("supplyAsync di ForkJoinPool.commonPool-worker-");
    }
}
