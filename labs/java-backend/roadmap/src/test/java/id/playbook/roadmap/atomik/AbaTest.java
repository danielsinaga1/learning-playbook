package id.playbook.roadmap.atomik;

import id.playbook.roadmap.atomik.TumpukanTreiber.Simpul;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicMarkableReference;
import java.util.concurrent.atomic.AtomicReference;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class AbaTest {

    @Test
    void abaMengembalikanSimpulYangSedangDipakai() throws InterruptedException {
        TumpukanTreiber pool = new TumpukanTreiber();
        Simpul a = new Simpul("A");
        Simpul b = new Simpul("B");
        Simpul c = new Simpul("C");
        pool.dorong(c);
        pool.dorong(b);
        pool.dorong(a);                                            // A -> B -> C
        CountDownLatch diCelah = new CountDownLatch(1);
        CountDownLatch lanjut = new CountDownLatch(1);
        AtomicBoolean pertama = new AtomicBoolean(true);
        AtomicReference<Simpul> diambilLambat = new AtomicReference<>();
        Thread lambat = Thread.ofPlatform().start(() -> diambilLambat.set(pool.ambil(() -> {
            if (pertama.getAndSet(false)) {
                diCelah.countDown();                               // sudah membaca puncak A dan berikutnya B
                tunggu(lanjut);
            }
        })));
        tunggu(diCelah);
        assertThat(pool.ambil()).isSameAs(a);
        assertThat(pool.ambil()).isSameAs(b);                      // B kini dipakai thread lain
        pool.dorong(a);                                            // A dikembalikan ke pool: A -> C
        lanjut.countDown();
        lambat.join();
        assertThat(diambilLambat.get()).isSameAs(a);
        assertThat(pool.isi()).containsExactly("B", "C");          // seharusnya [C]: B muncul lagi padahal sedang dipakai
    }

    @Test
    void stempelMembuatCasGagalLaluMengulangDenganBenar() throws InterruptedException {
        TumpukanBerstempel pool = new TumpukanBerstempel();
        Simpul a = new Simpul("A");
        pool.dorong(new Simpul("C"));
        pool.dorong(new Simpul("B"));
        pool.dorong(a);
        assertThat(pool.stempel()).isEqualTo(3);
        CountDownLatch diCelah = new CountDownLatch(1);
        CountDownLatch lanjut = new CountDownLatch(1);
        AtomicBoolean pertama = new AtomicBoolean(true);
        AtomicReference<Simpul> diambilLambat = new AtomicReference<>();
        Thread lambat = Thread.ofPlatform().start(() -> diambilLambat.set(pool.ambil(() -> {
            if (pertama.getAndSet(false)) {
                diCelah.countDown();                               // membaca A dengan stempel 3
                tunggu(lanjut);
            }
        })));
        tunggu(diCelah);
        pool.ambil();
        pool.ambil();
        pool.dorong(a);
        assertThat(pool.stempel()).isEqualTo(6);                   // puncak tetap A, tetapi stempel sudah berubah
        lanjut.countDown();
        lambat.join();
        assertThat(diambilLambat.get()).isSameAs(a);
        assertThat(pool.isi()).containsExactly("C");               // CAS pertama gagal, percobaan kedua benar
        assertThat(pool.stempel()).isEqualTo(7);
    }

    @Test
    void markableReferenceUntukPenghapusanLogis() {
        String rekening = "REK-0001";
        AtomicMarkableReference<String> slot = new AtomicMarkableReference<>(rekening, false);
        assertThat(slot.attemptMark(rekening, true)).isTrue();                        // tandai ditutup
        assertThat(slot.compareAndSet(rekening, "REK-0002", false, false)).isFalse();  // tanda sudah berubah: CAS gagal
        assertThat(slot.isMarked()).isTrue();
        assertThat(slot.getReference()).isSameAs(rekening);
    }
}
