package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;

/** Memanggil method yang bisa di-override dari konstruktor: subclass berjalan sebelum field-nya diisi. */
public final class Akun {

    private Akun() {
    }

    public static class AkunDasar {
        public final List<String> log = new ArrayList<>();

        public AkunDasar() {
            log.add(label());                      // BERBAHAYA: label() milik subclass ikut terpanggil
        }

        public String label() {
            return "dasar";
        }
    }

    public static class AkunPremium extends AkunDasar {
        private final String tier = "GOLD";                                // konstanta waktu kompilasi: di-inline
        private final List<String> manfaat = new ArrayList<>(List.of("lounge"));

        @Override
        public String label() {
            return tier + " manfaat=" + manfaat;   // dipanggil dari konstruktor induk: manfaat masih null
        }
    }
}
