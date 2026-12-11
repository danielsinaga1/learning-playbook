package id.playbook.roadmap.atomik;

import id.playbook.roadmap.atomik.TumpukanTreiber.Simpul;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicStampedReference;

/** Tumpukan yang sama, tetapi puncaknya membawa stempel versi yang naik di setiap perubahan. */
public final class TumpukanBerstempel {

    private final AtomicStampedReference<Simpul> puncak = new AtomicStampedReference<>(null, 0);

    public void dorong(Simpul simpul) {
        int[] stempel = new int[1];
        while (true) {
            Simpul lama = puncak.get(stempel);
            simpul.berikut = lama;
            if (puncak.compareAndSet(lama, simpul, stempel[0], stempel[0] + 1)) {
                return;
            }
        }
    }

    public Simpul ambil() {
        return ambil(() -> { });
    }

    public Simpul ambil(Runnable jeda) {
        int[] stempel = new int[1];
        while (true) {
            Simpul lama = puncak.get(stempel);
            if (lama == null) {
                return null;
            }
            Simpul baru = lama.berikut;
            jeda.run();
            if (puncak.compareAndSet(lama, baru, stempel[0], stempel[0] + 1)) {   // referensi DAN stempel harus sama
                return lama;
            }
        }
    }

    public int stempel() {
        return puncak.getStamp();
    }

    public List<String> isi() {
        List<String> hasil = new ArrayList<>();
        for (Simpul s = puncak.getReference(); s != null; s = s.berikut) {
            hasil.add(s.nilai);
        }
        return hasil;
    }
}
