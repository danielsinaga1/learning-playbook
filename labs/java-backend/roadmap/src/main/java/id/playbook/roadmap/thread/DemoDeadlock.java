package id.playbook.roadmap.thread;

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
}
