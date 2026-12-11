package id.playbook.roadmap.kunci;

import java.util.concurrent.locks.AbstractQueuedSynchronizer;

/**
 * Gerbang buka hari (start of day) di atas AQS: worker settlement menunggu sampai proses pembukaan selesai,
 * lalu semuanya lewat. state 0 = tertutup, 1 = terbuka. Antrean, park/unpark, dan interrupt diurus AQS.
 */
public final class GerbangSekaliBuka {

    private static final class Sinkronisasi extends AbstractQueuedSynchronizer {

        @Override
        protected int tryAcquireShared(int abaikan) {
            return getState() == 1 ? 1 : -1;      // negatif: belum boleh lewat, masuk antrean AQS
        }

        @Override
        protected boolean tryReleaseShared(int abaikan) {
            setState(1);
            return true;                          // true: bangunkan semua yang mengantre
        }
    }

    private final Sinkronisasi sync = new Sinkronisasi();

    public void tunggu() throws InterruptedException {
        sync.acquireSharedInterruptibly(1);
    }

    public void buka() {
        sync.releaseShared(1);
    }

    public int jumlahMenunggu() {
        return sync.getQueueLength();
    }
}
