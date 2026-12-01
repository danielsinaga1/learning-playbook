package id.playbook.kanal.internal;

/** public di dalam modul, tetapi tidak terlihat dari luar karena paketnya tidak di-export. */
public final class Validasi {

    private static final String POLA_REKENING = "\\d{10}";

    private Validasi() {
    }

    public static boolean rekening(String nomor) {
        return nomor.matches(POLA_REKENING);
    }
}
