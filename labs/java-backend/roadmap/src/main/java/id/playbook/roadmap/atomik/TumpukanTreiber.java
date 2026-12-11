package id.playbook.roadmap.atomik;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Tumpukan lock-free (Treiber) untuk pool objek pesan ISO 8583 yang dipakai ulang.
 * Simpul sengaja dipakai ulang: tanpa pemakaian ulang, garbage collector Java mencegah ABA pada referensi.
 */
public final class TumpukanTreiber {

    public static final class Simpul {
        final String nilai;
        Simpul berikut;

        public Simpul(String nilai) {
            this.nilai = nilai;
        }
    }

    private final AtomicReference<Simpul> puncak = new AtomicReference<>();

    public void dorong(Simpul simpul) {
        while (true) {
            Simpul lama = puncak.get();
            simpul.berikut = lama;
            if (puncak.compareAndSet(lama, simpul)) {
                return;
            }
        }
    }

    public Simpul ambil() {
        return ambil(() -> { });
    }

    /** jeda berada tepat sebelum CAS: celah tempat ABA terjadi. */
    public Simpul ambil(Runnable jeda) {
        while (true) {
            Simpul lama = puncak.get();
            if (lama == null) {
                return null;
            }
            Simpul baru = lama.berikut;
            jeda.run();
            if (puncak.compareAndSet(lama, baru)) {      // hanya membandingkan identitas puncak, bukan isi tumpukan
                return lama;
            }
        }
    }

    public List<String> isi() {
        List<String> hasil = new ArrayList<>();
        for (Simpul s = puncak.get(); s != null; s = s.berikut) {
            hasil.add(s.nilai);
        }
        return hasil;
    }
}
