package id.playbook.roadmap.kunci;

import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** Kotak yang sama dengan dua antrean tunggu terpisah, sehingga signal() selalu membangunkan jenis yang tepat. */
public final class KotakCondition implements Kotak {

    private final ReentrantLock lock = new ReentrantLock();
    private final Condition adaRuang = lock.newCondition();
    private final Condition adaIsi = lock.newCondition();
    private Long isi;

    @Override
    public void taruh(long mutasi) throws InterruptedException {
        lock.lock();
        try {
            while (isi != null) {
                adaRuang.await();
            }
            isi = mutasi;
            adaIsi.signal();            // yang menunggu di adaIsi pasti konsumen
        } finally {
            lock.unlock();
        }
    }

    @Override
    public long ambil() throws InterruptedException {
        lock.lock();
        try {
            while (isi == null) {
                adaIsi.await();
            }
            long mutasi = isi;
            isi = null;
            adaRuang.signal();          // yang menunggu di adaRuang pasti produsen
            return mutasi;
        } finally {
            lock.unlock();
        }
    }
}
