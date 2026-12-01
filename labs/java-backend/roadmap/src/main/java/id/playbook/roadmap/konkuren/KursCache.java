package id.playbook.roadmap.konkuren;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** Banyak pembaca boleh bersamaan, penulis eksklusif: cocok untuk data yang sering dibaca dan jarang diubah. */
public final class KursCache {

    private final Map<String, BigDecimal> kurs = new HashMap<>();
    private final ReentrantReadWriteLock kunci = new ReentrantReadWriteLock();

    public BigDecimal baca(String pasangan) {
        kunci.readLock().lock();
        try {
            return kurs.get(pasangan);
        } finally {
            kunci.readLock().unlock();
        }
    }

    public void gantiSemua(Map<String, BigDecimal> kursBaru) {
        kunci.writeLock().lock();             // menunggu semua pembaca selesai, lalu memblok pembaca baru
        try {
            kurs.clear();
            kurs.putAll(kursBaru);
        } finally {
            kunci.writeLock().unlock();
        }
    }
}
