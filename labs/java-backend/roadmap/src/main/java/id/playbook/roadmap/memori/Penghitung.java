package id.playbook.roadmap.memori;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

/** Empat cara menghitung transaksi dari beberapa thread; hanya dua yang tidak kehilangan update. */
public final class Penghitung {

    public enum Cara { BIASA, VOLATILE, SYNCHRONIZED, ATOMIC }

    private long biasa;
    private volatile long tampak;
    private long terkunci;
    private final AtomicLong atomik = new AtomicLong();

    /** Jalankan jumlahThread thread yang masing-masing menambah perThread kali, mulai serentak. */
    public static long hitung(Cara cara, int jumlahThread, int perThread) throws InterruptedException {
        Penghitung p = new Penghitung();
        Runnable tambahSekali = switch (cara) {
            case BIASA -> () -> p.biasa++;                    // baca, tambah, tulis: tiga langkah
            case VOLATILE -> () -> p.tampak++;                // tetap tiga langkah, hanya terlihat lebih cepat
            case SYNCHRONIZED -> p::tambahTerkunci;
            case ATOMIC -> p.atomik::incrementAndGet;         // satu instruksi atomik (lock xadd di x86)
        };
        CountDownLatch mulai = new CountDownLatch(1);
        Thread[] pekerja = new Thread[jumlahThread];
        for (int i = 0; i < pekerja.length; i++) {
            pekerja[i] = Thread.ofPlatform().start(() -> {
                try {
                    mulai.await();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
                for (int n = 0; n < perThread; n++) {
                    tambahSekali.run();
                }
            });
        }
        mulai.countDown();
        for (Thread t : pekerja) {
            t.join();                                          // join: semua tulisan pekerja terlihat di sini
        }
        return switch (cara) {
            case BIASA -> p.biasa;
            case VOLATILE -> p.tampak;
            case SYNCHRONIZED -> p.terkunci;
            case ATOMIC -> p.atomik.get();
        };
    }

    private synchronized void tambahTerkunci() {
        terkunci++;
    }

    private Penghitung() {
    }
}
