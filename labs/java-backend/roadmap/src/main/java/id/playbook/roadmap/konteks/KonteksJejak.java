package id.playbook.roadmap.konteks;

import java.util.function.Supplier;

/**
 * Pengganti kecil MDC: ID jejak transaksi disimpan di ThreadLocal milik thread yang sedang melayani.
 * Nilainya tidak ikut pindah ke thread lain, jadi bawa() menyalinnya ke tugas lalu membersihkannya
 * (pola yang sama dengan TaskDecorator di Spring).
 */
public final class KonteksJejak {

    private static final ThreadLocal<String> ID_JEJAK = new ThreadLocal<>();

    public static void pasang(String idJejak) {
        ID_JEJAK.set(idJejak);
    }

    public static String sekarang() {
        return ID_JEJAK.get();
    }

    public static void hapus() {
        ID_JEJAK.remove();
    }

    /** Bungkus tugas agar membawa ID jejak milik thread pengirim (dibaca saat tugas dibuat). */
    public static Runnable bawa(Runnable tugas) {
        String milikPengirim = ID_JEJAK.get();
        return () -> {
            String sebelumnya = ID_JEJAK.get();
            ID_JEJAK.set(milikPengirim);
            try {
                tugas.run();
            } finally {
                pulihkan(sebelumnya);              // thread pool tidak boleh membawa sisa ke tugas berikutnya
            }
        };
    }

    /** Versi untuk CompletableFuture.supplyAsync. */
    public static <T> Supplier<T> bawaHasil(Supplier<T> tugas) {
        String milikPengirim = ID_JEJAK.get();
        return () -> {
            String sebelumnya = ID_JEJAK.get();
            ID_JEJAK.set(milikPengirim);
            try {
                return tugas.get();
            } finally {
                pulihkan(sebelumnya);
            }
        };
    }

    private static void pulihkan(String sebelumnya) {
        if (sebelumnya == null) {
            ID_JEJAK.remove();
        } else {
            ID_JEJAK.set(sebelumnya);
        }
    }

    private KonteksJejak() {
    }
}
