package id.playbook.roadmap.pool;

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
}
