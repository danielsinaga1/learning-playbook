package id.playbook.roadmap.pool;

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
}
