package id.playbook.hackerrank.ratelimit;

import java.util.function.LongSupplier;

/**
 * Token bucket: kapasitas = burst maksimum, laju isi = rata-rata request per detik.
 * Token disimpan sebagai "kredit" dalam nanodetik (bilangan bulat), jadi tidak ada galat floating point.
 * Jam disuntikkan (System::nanoTime di produksi) supaya bisa diuji tanpa sleep.
 */
public final class TokenBucket {

    private final long kapasitas;
    private final long nanoPerToken;
    private final LongSupplier jamNano;
    private long kredit;   // token tersedia = kredit / nanoPerToken
    private long terakhir;

    public TokenBucket(long kapasitas, long tokenPerDetik, LongSupplier jamNano) {
        if (kapasitas <= 0 || tokenPerDetik <= 0 || tokenPerDetik > 1_000_000_000L) {
            throw new IllegalArgumentException("kapasitas dan laju harus positif");
        }
        this.kapasitas = kapasitas;
        this.nanoPerToken = 1_000_000_000L / tokenPerDetik;
        this.jamNano = jamNano;
        this.kredit = kapasitas * nanoPerToken; // mulai penuh: burst langsung tersedia
        this.terakhir = jamNano.getAsLong();
    }

    /** true = request boleh lewat; false = tolak dengan 429. */
    public synchronized boolean coba() {
        isiUlang();
        if (kredit < nanoPerToken) return false;
        kredit -= nanoPerToken;
        return true;
    }

    /** Nilai untuk header Retry-After: milidetik sampai satu token tersedia (dibulatkan ke atas). */
    public synchronized long msSampaiTokenBerikutnya() {
        isiUlang();
        long kurang = nanoPerToken - kredit;
        return kurang <= 0 ? 0 : (kurang + 999_999) / 1_000_000;
    }

    private void isiUlang() {
        long sekarang = jamNano.getAsLong();
        long selisih = sekarang - terakhir; // nanoTime hanya bermakna sebagai selisih
        terakhir = sekarang;
        kredit = Math.min(kapasitas * nanoPerToken, kredit + selisih);
    }
}
