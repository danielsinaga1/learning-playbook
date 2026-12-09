package id.playbook.roadmap.pool;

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
}
