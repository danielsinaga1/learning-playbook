package id.playbook.roadmap.pool;

/** Perkiraan awal ukuran pool: batas CPU dan batas memori, ambil yang lebih kecil, lalu ukur di beban nyata. */
public final class UkuranPool {

    /** Rumus Goetz: thread = core × target utilisasi × (1 + waktu tunggu / waktu hitung). */
    public static int batasCpu(int core, double targetUtilisasi, double tungguMs, double hitungMs) {
        return (int) Math.floor(core * targetUtilisasi * (1 + tungguMs / hitungMs));
    }

    /** Thread yang muat di memori yang tersisa, setelah menyisakan cadangan (0,4 = 40%). */
    public static int batasMemori(long sisaMemoriMb, long memoriPerThreadMb, double cadangan) {
        return (int) Math.floor(sisaMemoriMb * (1 - cadangan) / memoriPerThreadMb);
    }

    public static int rekomendasi(int... batas) {
        int min = Integer.MAX_VALUE;
        for (int b : batas) {
            min = Math.min(min, b);
        }
        return min;
    }

    private UkuranPool() {
    }
}
