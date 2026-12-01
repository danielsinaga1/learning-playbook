package id.playbook.roadmap.jvm;

import java.util.ArrayList;
import java.util.List;

/** Class-class kecil untuk mengamati kapan JVM memuat dan menginisialisasi class. */
public final class KelasContoh {

    /** Dipisah agar membaca LOG tidak ikut memicu inisialisasi class yang diamati. */
    public static final List<String> LOG = new ArrayList<>();

    private KelasContoh() {
    }

    public static class Konfigurasi {
        public static final String NAMA_BANK = "Bank Fiktif";        // konstanta waktu kompilasi: di-inline pemakai
        public static final String VERSI = String.valueOf(2);        // bukan konstanta: akses memicu inisialisasi

        static {
            LOG.add("Konfigurasi diinisialisasi");
        }
    }

    public static class Dimuat {
        static {
            LOG.add("Dimuat diinisialisasi");
        }
    }

    public static class RusakSaatInit {
        static final int BATAS = bacaBatasDariEnv();

        static int bacaBatasDariEnv() {
            throw new IllegalStateException("variabel BATAS_TRANSFER tidak ada");
        }
    }

    public static class Plugin {
        public String nama() {
            return "plugin kurs";
        }
    }
}
