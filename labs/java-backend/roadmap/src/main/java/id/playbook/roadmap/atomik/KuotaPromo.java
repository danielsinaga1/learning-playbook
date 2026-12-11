package id.playbook.roadmap.atomik;

import java.util.concurrent.atomic.AtomicInteger;

/** Kuota cashback terbatas. Setiap operasi AtomicInteger atomik, tetapi gabungan cek + tambah belum tentu. */
public final class KuotaPromo {

    private final int kuota;
    private final AtomicInteger terpakai;
    private final AtomicInteger percobaanUlang = new AtomicInteger();

    public KuotaPromo(int kuota, int sudahTerpakai) {
        this.kuota = kuota;
        this.terpakai = new AtomicInteger(sudahTerpakai);
    }

    /** BUG: get() dan incrementAndGet() masing-masing atomik, tetapi thread lain bisa masuk di antara keduanya. */
    public boolean klaimRapuh(Runnable jeda) {
        if (terpakai.get() < kuota) {
            jeda.run();
            terpakai.incrementAndGet();
            return true;
        }
        return false;
    }

    /** Cek dan tambah disatukan dalam compareAndSet; bila nilai berubah di tengah jalan, baca ulang lalu coba lagi. */
    public boolean klaim(Runnable jeda) {
        while (true) {
            int sekarang = terpakai.get();
            if (sekarang >= kuota) {
                return false;
            }
            jeda.run();
            if (terpakai.compareAndSet(sekarang, sekarang + 1)) {
                return true;
            }
            percobaanUlang.incrementAndGet();      // thread lain menang lebih dulu
        }
    }

    /** Versi ringkas dengan loop CAS bawaan: fungsi bisa dipanggil lebih dari sekali, jadi harus bebas efek samping. */
    public boolean klaimRingkas() {
        return terpakai.getAndUpdate(n -> n < kuota ? n + 1 : n) < kuota;
    }

    public int terpakai() {
        return terpakai.get();
    }

    public int percobaanUlang() {
        return percobaanUlang.get();
    }
}
