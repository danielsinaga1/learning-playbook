package id.playbook.roadmap.konkuren;

import java.util.concurrent.locks.StampedLock;

/** StampedLock: baca optimistis tanpa mengunci, lalu validasi; tidak reentrant dan tidak punya Condition. */
public final class PosisiSaldo {

    private final StampedLock kunci = new StampedLock();
    private long saldo;
    private long ditahan;

    public PosisiSaldo(long saldoAwal) {
        this.saldo = saldoAwal;
    }

    public void tahan(long nominal) {
        long stamp = kunci.writeLock();
        try {
            ditahan += nominal;
        } finally {
            kunci.unlockWrite(stamp);
        }
    }

    public long tersedia() {
        long stamp = kunci.tryOptimisticRead();     // tidak memblok penulis sama sekali
        long s = saldo;
        long d = ditahan;
        if (!kunci.validate(stamp)) {               // ada penulis di antaranya: dua nilai bisa tidak konsisten
            stamp = kunci.readLock();               // ulangi dengan read lock biasa
            try {
                s = saldo;
                d = ditahan;
            } finally {
                kunci.unlockRead(stamp);
            }
        }
        return s - d;
    }

    StampedLock kunci() {
        return kunci;
    }
}
