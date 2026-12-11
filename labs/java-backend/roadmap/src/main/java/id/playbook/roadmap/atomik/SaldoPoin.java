package id.playbook.roadmap.atomik;

import java.util.concurrent.atomic.AtomicLongFieldUpdater;

/**
 * Poin loyalti untuk jutaan nasabah. Satu updater statis menggantikan satu objek AtomicLong per nasabah,
 * sehingga tiap objek cukup menyimpan field long volatile biasa.
 */
public final class SaldoPoin {

    private static final AtomicLongFieldUpdater<SaldoPoin> POIN =
            AtomicLongFieldUpdater.newUpdater(SaldoPoin.class, "poin");

    private volatile long poin;
    long poinTanpaVolatile;          // sengaja: updater menolak field yang tidak volatile

    public long tambah(long jumlah) {
        return POIN.addAndGet(this, jumlah);
    }

    /** Tukar poin dengan voucher: hanya berhasil bila poin cukup, tanpa lock. */
    public boolean tukar(long harga) {
        while (true) {
            long sekarang = poin;
            if (sekarang < harga) {
                return false;
            }
            if (POIN.compareAndSet(this, sekarang, sekarang - harga)) {
                return true;
            }
        }
    }

    public long poin() {
        return poin;
    }
}
