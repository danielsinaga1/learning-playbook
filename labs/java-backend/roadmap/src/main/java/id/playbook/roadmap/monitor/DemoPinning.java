package id.playbook.roadmap.monitor;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Dijalankan di JVM terpisah dengan satu carrier thread (jdk.virtualThreadScheduler.parallelism=1).
 * Empat virtual thread masing-masing menunggu core banking 100 ms sambil memegang kunci miliknya sendiri.
 * Di JDK 21, menunggu di dalam synchronized mem-pin carrier sehingga keempatnya berjalan bergiliran.
 */
public final class DemoPinning {

    public static void main(String[] args) throws InterruptedException {
        jalankan(false);                                          // pemanasan: scheduler dan kelas dimuat dulu
        System.out.println("synchronized ms=" + jalankan(true));
        System.out.println("ReentrantLock ms=" + jalankan(false));
        long carrier = Thread.getAllStackTraces().keySet().stream()
                .filter(t -> t.getThreadGroup() != null && t.getThreadGroup().getName().equals("CarrierThreads"))
                .count();
        System.out.println("carrier=" + carrier);
    }

    static long jalankan(boolean pakaiSynchronized) throws InterruptedException {
        long mulai = System.nanoTime();
        List<Thread> panggilan = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Object monitor = new Object();
            ReentrantLock lock = new ReentrantLock();
            panggilan.add(Thread.ofVirtual().start(() -> {
                if (pakaiSynchronized) {
                    synchronized (monitor) {
                        tungguCoreBanking();                      // carrier ikut tertahan (pinned)
                    }
                } else {
                    lock.lock();
                    try {
                        tungguCoreBanking();                      // virtual thread lepas dari carrier saat tidur
                    } finally {
                        lock.unlock();
                    }
                }
            }));
        }
        for (Thread t : panggilan) {
            t.join();
        }
        return (System.nanoTime() - mulai) / 1_000_000;
    }

    private static void tungguCoreBanking() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private DemoPinning() {
    }
}
