package id.playbook.roadmap.jvm;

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
}
