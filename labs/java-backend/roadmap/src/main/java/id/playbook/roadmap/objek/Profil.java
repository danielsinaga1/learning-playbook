package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

/** final pada field belum cukup: koleksi mutable harus disalin saat masuk dan tidak dibocorkan saat keluar. */
public final class Profil {

    private Profil() {
    }

    public static final class ProfilBocor {
        private final List<String> rekening;

        public ProfilBocor(List<String> rekening) {
            this.rekening = rekening;              // menyimpan list milik pemanggil
        }

        public List<String> rekening() {
            return rekening;                       // mengembalikan objek internal
        }
    }

    public static final class ProfilAman {
        private final List<String> rekening;

        public ProfilAman(List<String> rekening) {
            this.rekening = List.copyOf(rekening); // salinan defensif sekaligus immutable (menolak null)
        }

        public List<String> rekening() {
            return rekening;                       // aman dibagikan: tidak bisa diubah
        }
    }

    /** Record: field final otomatis, tetapi isi List tetap bisa berubah bila tidak disalin. */
    public record MutasiDangkal(String id, List<String> tag) {
    }

    public record Mutasi(String id, BigDecimal nominal, List<String> tag) {
        public Mutasi {                            // compact constructor: validasi + salinan defensif
            Objects.requireNonNull(id, "id");
            if (nominal.signum() <= 0) throw new IllegalArgumentException("nominal harus positif");
            tag = List.copyOf(tag);
        }
    }
}
