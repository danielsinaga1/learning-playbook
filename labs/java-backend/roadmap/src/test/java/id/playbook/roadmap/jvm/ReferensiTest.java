package id.playbook.roadmap.jvm;

import org.junit.jupiter.api.Test;

import java.lang.ref.PhantomReference;
import java.lang.ref.ReferenceQueue;
import java.lang.ref.WeakReference;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;

import static org.assertj.core.api.Assertions.assertThat;

class ReferensiTest {

    /** System.gc() hanya permintaan; ulangi beberapa kali sampai kondisinya terpenuhi. */
    static boolean setelahGc(BooleanSupplier kondisi) throws InterruptedException {
        for (int i = 0; i < 50; i++) {
            if (kondisi.getAsBoolean()) return true;
            System.gc();
            Thread.sleep(20);
        }
        return kondisi.getAsBoolean();
    }

    @Test
    void weakReferenceDilepasBegituTidakAdaReferensiKuat() throws InterruptedException {
        Object sesi = new Object();
        WeakReference<Object> lemah = new WeakReference<>(sesi);
        assertThat(lemah.get()).isSameAs(sesi);
        sesi = null;                                         // referensi kuat terakhir hilang
        assertThat(setelahGc(() -> lemah.get() == null)).isTrue();
    }

    @Test
    void weakHashMapMembuangEntriYangKeynyaTidakDipakaiLagi() throws InterruptedException {
        Map<Object, String> metadata = new WeakHashMap<>();
        Object kunci = new Object();
        metadata.put(kunci, "sesi nasabah");
        metadata.put("REK-LITERAL", "tidak pernah hilang");   // literal String selalu dijangkau constant pool
        kunci = null;
        assertThat(setelahGc(() -> metadata.size() == 1)).isTrue();
        assertThat(metadata).containsOnlyKeys("REK-LITERAL");
    }

    @Test
    void valueYangMenunjukKeKeyMembuatEntriAbadi() throws InterruptedException {
        Map<Object, List<Object>> bocor = new WeakHashMap<>();
        Object kunci = new Object();
        bocor.put(kunci, List.of(kunci));                    // value menyimpan referensi kuat ke key
        kunci = null;
        assertThat(setelahGc(() -> bocor.isEmpty())).isFalse();
    }

    @Test
    void phantomReferenceTidakPernahMengembalikanObjek() throws InterruptedException {
        ReferenceQueue<Object> antrean = new ReferenceQueue<>();
        Object buffer = new byte[1024];
        PhantomReference<Object> hantu = new PhantomReference<>(buffer, antrean);
        assertThat(hantu.get()).isNull();                    // selalu null, bahkan saat objek masih hidup
        buffer = null;
        assertThat(setelahGc(() -> antrean.poll() != null)).isTrue();   // tanda: objek sudah tidak terjangkau
    }

    @Test
    void cleanerJalanSekaliLewatCloseAtauSetelahGc() throws InterruptedException {
        AtomicInteger ditutup = new AtomicInteger();
        try (SambunganHsm hsm = new SambunganHsm(ditutup)) {
            hsm.close();                                     // close kedua (otomatis) tidak menjalankan ulang
        }
        assertThat(ditutup.get()).isEqualTo(1);

        new SambunganHsm(ditutup);                           // lupa ditutup
        assertThat(setelahGc(() -> ditutup.get() == 2)).isTrue();   // jaring pengaman Cleaner
    }
}
