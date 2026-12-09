package id.playbook.roadmap.pool;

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
}
