package id.playbook.roadmap.alur;

/** Biaya transfer per kanal (angka fiktif untuk latihan). */
public final class BiayaKanal {

    public enum Kanal { ATM, MOBILE, TELLER, INTERNET_BANKING }

    private BiayaKanal() {
    }

    /** Switch statement gaya lama: lupa break membuat eksekusi "jatuh" ke case berikutnya. */
    public static int biayaLama(String kanal) {
        int biaya;
        switch (kanal) {
            case "ATM":
                biaya = 6_500;          // BUG: tanpa break, lanjut ke case "MOBILE"
            case "MOBILE":
                biaya = 2_500;
                break;
            case "TELLER":
                biaya = 10_000;
                break;
            default:
                biaya = 0;
        }
        return biaya;
    }

    /** Switch expression: tidak ada fallthrough, nilai dikembalikan langsung, blok memakai yield. */
    public static int biayaBaru(String kanal) {
        return switch (kanal) {
            case "ATM" -> 6_500;
            case "MOBILE", "INTERNET_BANKING" -> 2_500;
            case "TELLER" -> {
                int dasar = 7_500;
                int materai = 2_500;
                yield dasar + materai;
            }
            default -> 0;
        };
    }

    /** Pada enum, switch expression tanpa default wajib menangani semua konstanta. */
    public static int biaya(Kanal kanal) {
        return switch (kanal) {
            case ATM -> 6_500;
            case MOBILE, INTERNET_BANKING -> 2_500;
            case TELLER -> 10_000;
            // konstanta baru di enum -> error kompilasi di sini, bukan bug diam-diam di produksi
        };
    }
}
