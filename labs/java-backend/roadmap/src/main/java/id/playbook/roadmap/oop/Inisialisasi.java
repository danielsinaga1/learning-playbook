package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;

/** Urutan inisialisasi: bagian static sekali per class, lalu per objek: induk dulu, field & blok instance, body konstruktor. */
public final class Inisialisasi {

    public static final List<String> LOG = new ArrayList<>();

    private Inisialisasi() {
    }

    static String catat(String teks) {
        LOG.add(teks);
        return teks;
    }

    public static class Induk {
        static {
            LOG.add("Induk: blok static");
        }

        private final String kodeInduk = catat("Induk: field instance");

        {
            LOG.add("Induk: blok instance");
        }

        public Induk() {
            LOG.add("Induk: konstruktor");
        }
    }

    public static class Anak extends Induk {
        static {
            LOG.add("Anak: blok static");
        }

        private final String kodeAnak = catat("Anak: field instance");

        {
            LOG.add("Anak: blok instance");
        }

        public Anak() {
            super();                               // ditulis atau tidak, konstruktor induk dipanggil lebih dulu
            LOG.add("Anak: konstruktor");
        }
    }
}
