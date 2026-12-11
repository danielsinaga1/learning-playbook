import type { Block, Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';

/*
 * Pelengkap buku "Multithreading in Java" (Pranoy Das, edisi pertama 2026, 11 bab; contoh di buku diuji penulisnya di JDK 25).
 * Bab yang sudah dibahas modul lain ditautkan; sisanya dibuktikan paket memori, monitor, kunci, atomik, dan konteks
 * di labs/java-backend/roadmap (51 test, OpenJDK 21.0.2). Teks dan kode ditulis ulang dengan contoh perbankan, bukan disalin.
 */
export const javaMultithreadingSource = 'Multithreading in Java (Pranoy Das, edisi pertama 2026, 11 bab); diuji di labs/java-backend/roadmap paket memori, monitor, kunci, atomik, dan konteks (51 test, OpenJDK 21.0.2), 10 Desember 2026';

const CORE = 'Java Inti: Bahasa & Platform';
const java = (judul: string, isi: string): Block => code(judul, isi, 'java');
const keluaran = (judul: string, isi: string): Block => code(judul, isi, 'text');

const jmm: Omit<Module, 'code'> = {
  id: 'jr-jmm-terukur',
  title: 'Java Memory Model Terukur: Lost Update, Cek-lalu-Bertindak, Visibilitas & Reordering',
  summary: 'Pembuka lima modul pelengkap buku "Multithreading in Java": peta 11 bab ke modul playbook, race condition yang dipaksa terjadi dengan latch (setoran hilang, saldo −100), volatile vs synchronized vs atomic yang diukur, loop yang tidak pernah melihat flag karena JIT, dan uji lakmus reordering (r1 = r2 = 0 muncul puluhan ribu kali, nol dengan volatile).',
  track: CORE, source: javaMultithreadingSource, duration: '2 jam', level: 'Hard',
  blocks: [
    paragraph('Buku "Multithreading in Java" (Pranoy Das, 2026) membahas concurrency dalam 11 bab, dengan contoh yang diuji penulisnya di JDK 25 pada Mac ARM64. Sebagian besar dasarnya sudah ada di playbook, jadi lima modul ini hanya mengisi yang belum ada. Setiap klaim dibuktikan test di JDK 21 (OpenJDK 21.0.2, Windows x64, 12 core). Angka yang bergantung mesin ditulis sebagai hasil pengamatan, bukan janji.'),
    table(['Bab buku', 'Topik', 'Dibahas di'], [
      ['1 (hlm. 1–15)', 'Program, proses, dan thread; context switch; konkurensi vs paralelisme; thread tersembunyi JVM; ukuran pool', '[Thread Dasar](#java.jr-thread-dasar), [Thread Pool](#java.jr-thread-pool-pembayaran); thread sistem JVM di [Executor & Konteks](#java.jr-executor-konteks)'],
      ['2 (hlm. 17–38)', 'Runnable vs Thread, start vs run, enam status, join, builder thread', '[Thread Dasar](#java.jr-thread-dasar); getId vs threadId dan stop() di [Executor & Konteks](#java.jr-executor-konteks)'],
      ['3 (hlm. 39–57)', 'sleep, join, yield, interrupt, daemon, prioritas', '[Thread Dasar](#java.jr-thread-dasar), sleep vs wait di [Thread Pool](#java.jr-thread-pool-pembayaran); interrupt vs monitor di [wait/notify & Lock](#java.jr-wait-notify-lock); daemon dan finally di [Executor & Konteks](#java.jr-executor-konteks)'],
      ['4 (hlm. 59–81)', 'Race condition, visibilitas, reordering, happens-before', 'Modul ini; tabel happens-before di [Concurrency Klasik](#java.jc-concurrency-klasik)'],
      ['5 (hlm. 83–105)', 'Monitor, synchronized, kunci objek vs kelas, biased locking, pinning', '[Monitor & synchronized](#java.jr-monitor-synchronized)'],
      ['6 (hlm. 107–131)', 'wait/notify/notifyAll, guarded block, nested monitor lockout', '[wait/notify & Lock](#java.jr-wait-notify-lock); dasarnya di [Thread Dasar](#java.jr-thread-dasar)'],
      ['7 (hlm. 133–160)', 'Lock, tryLock, fairness, ReadWriteLock, StampedLock, Semaphore, Condition, AQS', '[wait/notify & Lock](#java.jr-wait-notify-lock); dasar ReadWriteLock dan StampedLock di [Concurrency Lanjutan](#java.jr-concurrency-lanjutan)'],
      ['8 (hlm. 161–182)', 'Atomic, CAS, LongAdder, field updater, VarHandle', '[CAS, Atomic & ABA](#java.jr-cas-aba); LongAdder di [ConcurrentHashMap](#java.jc-concurrenthashmap); VarHandle di [Anotasi & Refleksi](#java.jr-anotasi-refleksi-proxy)'],
      ['9 (hlm. 183–203)', 'Loop CAS, ABA, AtomicStampedReference, lock vs lock-free', '[CAS, Atomic & ABA](#java.jr-cas-aba)'],
      ['10 (hlm. 205–229)', 'Executor, ThreadPoolExecutor, penolakan, sizing, scheduler, execute vs submit, invokeAny', '[Thread Pool](#java.jr-thread-pool-pembayaran), [5 API Backend](#java.java-lima-api-backend); execute vs submit dan invokeAny di [Executor & Konteks](#java.jr-executor-konteks)'],
      ['11 (hlm. 231–258)', 'CompletableFuture, Fork/Join, ThreadLocal, virtual thread', '[5 API Backend](#java.java-lima-api-backend), [Concurrency Lanjutan](#java.jr-concurrency-lanjutan), [Virtual Threads](#java.java-virtual-threads); pembatalan, common pool, dan ThreadLocal di [Executor & Konteks](#java.jr-executor-konteks)'],
    ]),
    callout('info', 'Buku memakai JDK 25, lab memakai JDK 21', 'Beberapa hasil berbeda dari buku: ID thread main bernilai 1 (buku: 3), synchronized masih mem-pin virtual thread (JEP 491 baru menghapusnya di JDK 24), dan frekuensi reordering bergantung CPU. Fitur JDK 22–25 hanya disebut sebagai rujukan, tidak diuji.'),
    heading('Dua bug yang selalu kalah balapan'),
    paragraph('Race condition sulit diuji karena jarang muncul. Caranya: sisipkan celah di antara dua langkah, lalu tahan thread di celah itu dengan latch sehingga urutan terburuk pasti terjadi. RekeningRapuh punya dua celah klasik: baca-ubah-tulis di setor dan cek-lalu-bertindak di tarik. RekeningAman isinya sama, hanya ketiga method-nya synchronized.'),
    java('labs/java-backend/roadmap/.../memori/RekeningRapuh.java', `package id.playbook.roadmap.memori;

/**
 * Rekening tanpa kunci dengan dua bug klasik: baca-ubah-tulis (setor) dan cek-lalu-bertindak (tarik).
 * Parameter jeda menandai celah di antara dua langkah; test mengisinya dengan latch agar urutan terburuk pasti terjadi.
 */
public class RekeningRapuh {

    private long saldo;

    public RekeningRapuh(long saldoAwal) {
        this.saldo = saldoAwal;
    }

    /** Baca, tambah, tulis: setoran thread lain yang terjadi di celah akan tertimpa. */
    public void setor(long jumlah, Runnable jeda) {
        long lama = saldo;
        jeda.run();
        saldo = lama + jumlah;
    }

    /** Cek lalu kurangi: hasil cek sudah basi saat pengurangan dilakukan. */
    public boolean tarik(long jumlah, Runnable jeda) {
        if (saldo < jumlah) {
            return false;
        }
        jeda.run();
        saldo -= jumlah;
        return true;
    }

    public long saldo() {
        return saldo;
    }
}`),
    java('labs/java-backend/roadmap/.../memori/Penghitung.java', `package id.playbook.roadmap.memori;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

/** Empat cara menghitung transaksi dari beberapa thread; hanya dua yang tidak kehilangan update. */
public final class Penghitung {

    public enum Cara { BIASA, VOLATILE, SYNCHRONIZED, ATOMIC }

    private long biasa;
    private volatile long tampak;
    private long terkunci;
    private final AtomicLong atomik = new AtomicLong();

    /** Jalankan jumlahThread thread yang masing-masing menambah perThread kali, mulai serentak. */
    public static long hitung(Cara cara, int jumlahThread, int perThread) throws InterruptedException {
        Penghitung p = new Penghitung();
        Runnable tambahSekali = switch (cara) {
            case BIASA -> () -> p.biasa++;                    // baca, tambah, tulis: tiga langkah
            case VOLATILE -> () -> p.tampak++;                // tetap tiga langkah, hanya terlihat lebih cepat
            case SYNCHRONIZED -> p::tambahTerkunci;
            case ATOMIC -> p.atomik::incrementAndGet;         // satu instruksi atomik (lock xadd di x86)
        };
        CountDownLatch mulai = new CountDownLatch(1);
        Thread[] pekerja = new Thread[jumlahThread];
        for (int i = 0; i < pekerja.length; i++) {
            pekerja[i] = Thread.ofPlatform().start(() -> {
                try {
                    mulai.await();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
                for (int n = 0; n < perThread; n++) {
                    tambahSekali.run();
                }
            });
        }
        mulai.countDown();
        for (Thread t : pekerja) {
            t.join();                                          // join: semua tulisan pekerja terlihat di sini
        }
        return switch (cara) {
            case BIASA -> p.biasa;
            case VOLATILE -> p.tampak;
            case SYNCHRONIZED -> p.terkunci;
            case ATOMIC -> p.atomik.get();
        };
    }

    private synchronized void tambahTerkunci() {
        terkunci++;
    }

    private Penghitung() {
    }
}`),
    paragraph('Helper test bersama untuk lima paket ini: menunggu status thread, menunggu latch tanpa checked exception, dan menjalankan JVM anak (untuk flag JVM yang harus diset sebelum start dan untuk program yang sengaja macet).'),
    java('labs/java-backend/roadmap/.../UjiThread.java', `package id.playbook.roadmap;

import java.io.File;
import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

/** Alat bantu test concurrency: menunggu status thread, menunggu latch, dan menjalankan JVM anak. */
public final class UjiThread {

    /** Tunggu sampai thread mencapai status tertentu (maksimal 5 detik), lalu pastikan statusnya. */
    public static void tungguStatus(Thread t, Thread.State harapan) throws InterruptedException {
        long batas = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (t.getState() != harapan && System.nanoTime() < batas) {
            Thread.sleep(5);
        }
        assertThat(t.getState()).as(t.getName()).isEqualTo(harapan);
    }

    /** await tanpa checked exception, untuk dipakai di dalam lambda. */
    public static void tunggu(CountDownLatch latch) {
        try {
            if (!latch.await(10, TimeUnit.SECONDS)) {
                throw new IllegalStateException("latch tidak dibuka dalam 10 detik");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    public record Hasil(int kodeKeluar, String keluaran) { }

    /**
     * Jalankan kelas utama di JVM terpisah (java.home yang sama) dengan opsi JVM tertentu.
     * Dipakai untuk flag yang harus diset sebelum JVM start dan untuk program yang sengaja macet.
     */
    public static Hasil jvmAnak(List<String> opsiJvm, Class<?> kelasUtama, String... argumen)
            throws IOException, InterruptedException {
        List<String> perintah = new ArrayList<>();
        perintah.add(Path.of(System.getProperty("java.home"), "bin", "java").toString());
        perintah.addAll(opsiJvm);
        if (kelasUtama != null) {
            perintah.add("-cp");
            perintah.add(lokasiKelas(kelasUtama));
            perintah.add(kelasUtama.getName());
        }
        perintah.addAll(List.of(argumen));
        Path keluaran = Files.createTempFile("jvm-anak", ".txt");
        try {
            Process proses = new ProcessBuilder(perintah).redirectErrorStream(true)
                    .redirectOutput(keluaran.toFile()).start();
            if (!proses.waitFor(60, TimeUnit.SECONDS)) {
                proses.destroyForcibly();
                throw new IllegalStateException("JVM anak tidak selesai dalam 60 detik: " + perintah);
            }
            return new Hasil(proses.exitValue(), Files.readString(keluaran, StandardCharsets.UTF_8));
        } finally {
            Files.deleteIfExists(keluaran);
        }
    }

    private static String lokasiKelas(Class<?> kelas) {
        try {
            return new File(kelas.getProtectionDomain().getCodeSource().getLocation().toURI()).getPath();
        } catch (URISyntaxException e) {
            throw new IllegalStateException(e);
        }
    }

    private UjiThread() {
    }
}`),
    java('labs/java-backend/roadmap/.../memori/RaceTest.java', `package id.playbook.roadmap.memori;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;

import static id.playbook.roadmap.UjiThread.tunggu;
import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(60)
class RaceTest {

    @Test
    void setoranHilangSaatDuaThreadMembacaSaldoYangSama() throws InterruptedException {
        RekeningRapuh rekening = new RekeningRapuh(0);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        Thread a = Thread.ofPlatform().start(() -> rekening.setor(100, () -> {
            aDiCelah.countDown();                       // A sudah membaca saldo 0
            tunggu(bSelesai);
        }));
        tunggu(aDiCelah);
        Thread b = Thread.ofPlatform().start(() -> rekening.setor(100, () -> { }));
        b.join();
        assertThat(rekening.saldo()).isEqualTo(100);
        bSelesai.countDown();
        a.join();
        assertThat(rekening.saldo()).isEqualTo(100);    // seharusnya 200: setoran B tertimpa tulisan A
    }

    @Test
    void cekLaluBertindakMembuatSaldoNegatif() throws InterruptedException {
        RekeningRapuh rekening = new RekeningRapuh(100);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean aBerhasil = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(rekening.tarik(100, () -> {
            aDiCelah.countDown();                       // A sudah lolos cek saldo >= 100
            tunggu(bSelesai);
        })));
        tunggu(aDiCelah);
        Thread b = Thread.ofPlatform().start(() -> rekening.tarik(100, () -> { }));
        b.join();
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isTrue();
        assertThat(rekening.saldo()).isEqualTo(-100);   // dua penarikan 100 dari saldo 100
    }

    @Test
    void synchronizedMembuatThreadKeduaMenungguDiLuarCelah() throws InterruptedException {
        RekeningAman rekening = new RekeningAman(100);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        Thread[] b = new Thread[1];
        AtomicBoolean aBerhasil = new AtomicBoolean();
        AtomicBoolean bBerhasil = new AtomicBoolean();
        AtomicBoolean bTerlihatBlocked = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(rekening.tarik(100, () -> {
            aDiCelah.countDown();
            try {
                b[0] = Thread.ofPlatform().unstarted(() -> bBerhasil.set(rekening.tarik(100, () -> { })));
                b[0].start();
                tungguStatus(b[0], Thread.State.BLOCKED);    // B tertahan di pintu monitor
                bTerlihatBlocked.set(true);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        })));
        a.join();
        b[0].join();
        assertThat(bTerlihatBlocked).isTrue();
        assertThat(aBerhasil).isTrue();
        assertThat(bBerhasil).isFalse();                 // B masuk setelah A selesai dan melihat saldo 0
        assertThat(rekening.saldo()).isZero();
    }

    @Test
    void synchronizedDanAtomicTidakKehilanganUpdate() throws InterruptedException {
        assertThat(Penghitung.hitung(Penghitung.Cara.SYNCHRONIZED, 4, 250_000)).isEqualTo(1_000_000);
        assertThat(Penghitung.hitung(Penghitung.Cara.ATOMIC, 4, 250_000)).isEqualTo(1_000_000);
    }

    @Test
    void volatileTidakMembuatIncrementAtomik() throws InterruptedException {
        assumeTrue(Runtime.getRuntime().availableProcessors() >= 2, "butuh minimal 2 core agar thread benar-benar paralel");
        long terbaik = Long.MAX_VALUE;
        for (int percobaan = 0; percobaan < 5 && terbaik == Long.MAX_VALUE; percobaan++) {
            long hasil = Penghitung.hitung(Penghitung.Cara.VOLATILE, 2, 1_000_000);
            System.out.printf("volatile percobaan %d: %d dari 2000000%n", percobaan + 1, hasil);
            if (hasil < 2_000_000) {
                terbaik = hasil;
            }
        }
        assertThat(terbaik).isLessThan(2_000_000);       // update hilang: volatile hanya menjamin visibilitas
        long biasa = Penghitung.hitung(Penghitung.Cara.BIASA, 2, 1_000_000);
        System.out.printf("biasa: %d dari 2000000%n", biasa);
        assertThat(biasa).isLessThanOrEqualTo(2_000_000);
    }
}`),
    paragraph('Tiga test pertama deterministik. Setoran B tertimpa tulisan A sehingga saldo 100, padahal seharusnya 200. Dua penarikan 100 dari saldo 100 sama-sama berhasil sehingga saldo −100. Dengan synchronized, B terlihat BLOCKED selama A berada di celah, lalu masuk dan melihat saldo 0. Dua test terakhir mengukur Penghitung.'),
    table(['Cara', 'Hasil di mesin uji', 'Dijamin benar?'], [
      ['Field biasa, 2 thread × 1.000.000', '1.635.013 dan 1.953.647 (dua run)', 'Tidak'],
      ['volatile, 2 thread × 1.000.000', '1.808.240 dan 1.586.162 (dua run)', 'Tidak: `++` tetap baca, tambah, tulis'],
      ['synchronized, 4 thread × 250.000', '1.000.000', 'Ya'],
      ['AtomicLong, 4 thread × 250.000', '1.000.000', 'Ya'],
    ]),
    paragraph('Hasil yang kebetulan benar bukan bukti aman. Dalam eksperimen terpisah dengan loop langsung (tanpa Runnable), field biasa bahkan menghasilkan tepat 2.000.000 di dua dari tiga run, kemungkinan karena loop yang sudah dikompilasi JIT selesai sebelum thread kedua sempat berjalan bersamaan. Buku mencatat angka lain di ARM64 (field biasa sekitar 1,0–1,75 juta, volatile sekitar 1,1–1,2 juta); polanya sama, angkanya bergantung mesin.'),
    heading('Visibilitas: loop yang tidak pernah melihat flag'),
    java('labs/java-backend/roadmap/.../memori/Visibilitas.java', `package id.playbook.roadmap.memori;

/**
 * Dijalankan di JVM terpisah oleh test. Thread pemantau kliring berputar sampai flag tutup berubah.
 * Tanpa volatile, JIT HotSpot boleh membaca flag sekali saja di luar loop, sehingga perubahan tidak pernah terlihat.
 */
public final class Visibilitas {

    static boolean tutupBiasa;
    static volatile boolean tutupVolatile;

    public static void main(String[] args) throws InterruptedException {
        boolean pakaiVolatile = args[0].equals("volatile");
        Thread pemantau = new Thread(() -> {
            long putaran = 0;
            if (pakaiVolatile) {
                while (!tutupVolatile) {
                    putaran++;
                }
            } else {
                while (!tutupBiasa) {
                    putaran++;
                }
            }
            System.out.println("pemantau berhenti setelah " + (putaran > 0 ? "berputar" : "nol putaran"));
        });
        pemantau.setDaemon(true);          // bila pemantau macet, JVM tetap bisa keluar
        pemantau.start();
        Thread.sleep(1_000);               // beri waktu JIT mengompilasi loop
        tutupBiasa = true;
        tutupVolatile = true;
        pemantau.join(2_000);
        System.out.println(pemantau.isAlive() ? "MACET" : "SELESAI");
    }

    private Visibilitas() {
    }
}`),
    paragraph('Tanpa volatile, tidak ada relasi happens-before antara tulisan main dan bacaan pemantau, sehingga JIT boleh membaca tutupBiasa sekali lalu memakai nilai itu selamanya. HotSpot C2 melakukannya setelah loop dikompilasi: pemantau tidak pernah berhenti. Dengan volatile, setiap putaran wajib membaca nilai terbaru. Ini perilaku implementasi yang diizinkan spesifikasi, bukan sesuatu yang dijamin terjadi; di mode interpreter (`-Xint`) loop yang sama bisa saja berhenti.'),
    heading('Reordering: tulis lalu baca boleh tertukar'),
    java('labs/java-backend/roadmap/.../memori/UrutanTulisBaca.java', `package id.playbook.roadmap.memori;

/**
 * Uji lakmus store buffering. Thread A: x = 1 lalu baca y. Thread B: y = 1 lalu baca x.
 * Bila urutan program selalu dihormati, minimal satu thread pasti membaca 1. Hasil r1 = r2 = 0
 * berarti tulis dan baca tertukar (store buffer CPU atau optimasi JIT); JMM mengizinkannya untuk field biasa.
 */
public final class UrutanTulisBaca {

    private int x;
    private int y;
    private int r1;
    private int r2;
    private volatile int vx;
    private volatile int vy;
    private volatile int ronde;
    private volatile int selesaiA;
    private volatile int selesaiB;

    /** Hitung berapa putaran yang berakhir dengan r1 = r2 = 0. */
    public static int hitungNolNol(int putaran, boolean pakaiVolatile) throws InterruptedException {
        UrutanTulisBaca s = new UrutanTulisBaca();
        Thread a = Thread.ofPlatform().start(() -> {
            for (int i = 1; i <= putaran; i++) {
                while (s.ronde < i) {
                    Thread.onSpinWait();
                }
                if (pakaiVolatile) {
                    s.vx = 1;
                    s.r1 = s.vy;
                } else {
                    s.x = 1;
                    s.r1 = s.y;
                }
                s.selesaiA = i;
            }
        });
        Thread b = Thread.ofPlatform().start(() -> {
            for (int i = 1; i <= putaran; i++) {
                while (s.ronde < i) {
                    Thread.onSpinWait();
                }
                if (pakaiVolatile) {
                    s.vy = 1;
                    s.r2 = s.vx;
                } else {
                    s.y = 1;
                    s.r2 = s.x;
                }
                s.selesaiB = i;
            }
        });
        int nolNol = 0;
        for (int i = 1; i <= putaran; i++) {
            s.x = 0;
            s.y = 0;
            s.vx = 0;
            s.vy = 0;
            s.ronde = i;                                  // tulis volatile: reset di atas terlihat oleh A dan B
            while (s.selesaiA < i || s.selesaiB < i) {    // baca volatile: r1 dan r2 terlihat di sini
                Thread.onSpinWait();
            }
            if (s.r1 == 0 && s.r2 == 0) {
                nolNol++;
            }
        }
        a.join();
        b.join();
        return nolNol;
    }

    private UrutanTulisBaca() {
    }
}`),
    java('labs/java-backend/roadmap/.../memori/VisibilitasUrutanTest.java', `package id.playbook.roadmap.memori;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(120)
class VisibilitasUrutanTest {

    @Test
    void tanpaVolatileLoopTidakPernahMelihatFlagDenganVolatileBerhenti() throws Exception {
        UjiThread.Hasil biasa = UjiThread.jvmAnak(List.of(), Visibilitas.class, "biasa");
        UjiThread.Hasil tampak = UjiThread.jvmAnak(List.of(), Visibilitas.class, "volatile");
        System.out.print("biasa    -> " + biasa.keluaran());
        System.out.print("volatile -> " + tampak.keluaran());
        assertThat(tampak.keluaran()).contains("SELESAI");
        // Perilaku HotSpot JIT (C2), bukan jaminan spesifikasi: dengan -Xint loop ini bisa saja berhenti.
        assertThat(biasa.keluaran()).contains("MACET");
    }

    @Test
    void tulisLaluBacaBolehTertukarKecualiVolatile() throws InterruptedException {
        assumeTrue(Runtime.getRuntime().availableProcessors() >= 4, "tiga thread berputar butuh core sendiri");
        int putaran = 200_000;
        int biasa = UrutanTulisBaca.hitungNolNol(putaran, false);
        int tampak = UrutanTulisBaca.hitungNolNol(putaran, true);
        System.out.printf("r1 = r2 = 0 dari %d putaran: biasa %d, volatile %d%n", putaran, biasa, tampak);
        assertThat(tampak).isZero();                    // dijamin JMM: aksi volatile berurutan total
        assertThat(biasa).isPositive();                 // teramati di x86 dan ARM; frekuensinya tergantung mesin
    }
}`),
    keluaran('Output test paket memori (OpenJDK 21.0.2, Windows x64, 12 core; angka berubah setiap run)', `volatile percobaan 1: 1586162 dari 2000000
biasa: 1953647 dari 2000000
biasa    -> MACET
volatile -> pemantau berhenti setelah berputar
SELESAI
r1 = r2 = 0 dari 200000 putaran: biasa 88431, volatile 0`),
    paragraph('Bila urutan program selalu dihormati, minimal satu thread pasti membaca 1. Di mesin uji, hasil r1 = r2 = 0 muncul antara 25.468 dan 88.431 kali per 200.000 putaran, dan tidak pernah muncul dengan volatile. Penyebab utamanya store buffer: CPU x86 menahan tulisan sebentar sementara bacaan berikutnya sudah jalan (JIT juga boleh menukar urutannya). Untuk volatile, JMM mewajibkan semua aksi volatile punya satu urutan total yang sesuai urutan program, jadi 0/0 mustahil.'),
    paragraph('Harness itu sendiri memakai pola piggybacking: reset x dan y oleh main adalah tulisan biasa, tetapi terlihat oleh A dan B karena keduanya membaca ronde (volatile) yang ditulis sesudahnya. Satu tulisan volatile "membonceng" semua tulisan biasa sebelumnya, asalkan pembaca membaca variabel volatile yang sama lebih dulu.'),
    table(['Anggapan', 'Kenyataan', 'Bukti atau rujukan'], [
      ['Cache CPU koheren, jadi semua thread melihat nilai terbaru', 'Koherensi cache tidak mencakup store buffer, register, dan optimasi JIT', 'Visibilitas dan UrutanTulisBaca di atas'],
      ['volatile cukup untuk counter', 'volatile menjamin terlihat dan urutan, bukan atomisitas `++`', 'Penghitung VOLATILE kehilangan update'],
      ['Setelah ditambah println bug hilang, berarti aman', 'println memakai lock dan memperlambat thread, sehingga race tersamar, bukan hilang', '-'],
      ['`new` itu atomik', 'Referensi bisa terlihat sebelum konstruktor selesai bila dipublikasikan tanpa sinkronisasi', '[Double-checked locking](#java.jc-concurrency-klasik)'],
      ['long dan double selalu ditulis utuh', 'JLS 17.7 mengizinkan tulisan 64-bit non-volatile terbelah dua; volatile long dan double dijamin utuh. HotSpot 64-bit praktis menulis utuh, tetapi itu bukan jaminan spesifikasi', 'JLS 17.7'],
      ['synchronized di objek mana saja sama', 'happens-before hanya terbentuk antara unlock dan lock pada monitor yang sama', '[Monitor & synchronized](#java.jr-monitor-synchronized)'],
      ['CAS melindungi beberapa variabel sekaligus', 'Satu CAS untuk satu variabel; invarian beberapa field butuh lock atau objek immutable di AtomicReference', '[CAS, Atomic & ABA](#java.jr-cas-aba)'],
    ]),
    ...quiz([
      ['JR-80', 'Dua thread memanggil setor(100) pada RekeningRapuh bersaldo 0. Bagaimana saldo akhirnya bisa 100?', 'Keduanya membaca saldo 0 sebelum salah satu menulis. Masing-masing lalu menulis 0 + 100, sehingga tulisan kedua menimpa yang pertama (lost update). Perbaikannya: baca-ubah-tulis dalam satu bagian kritis (synchronized atau lock) atau operasi atomik.'],
      ['JR-81', 'Counter `volatile long` ditambah `++` dari dua thread. Mengapa hasilnya kurang?', '`++` tetap tiga langkah: baca, tambah, tulis. volatile hanya menjamin nilai terbaru terlihat dan urutannya tidak diacak; dua thread masih bisa membaca nilai yang sama lalu menulis hasil yang sama. Pakai AtomicLong, LongAdder, atau synchronized.'],
      ['JR-82', 'Loop `while (!tutup) {}` dengan field boolean biasa tidak pernah berhenti walau thread lain sudah menulis true. Mengapa, dan apa perbaikannya?', 'Tanpa happens-before, JIT boleh membaca field sekali lalu memakai nilai itu selamanya; HotSpot C2 melakukannya setelah loop dikompilasi. Jadikan field volatile, baca dan tulis di bawah lock yang sama, atau pakai AtomicBoolean.'],
      ['JR-83', 'Dalam uji store buffering (x = 1; r1 = y dan y = 1; r2 = x), hasil r1 = r2 = 0 muncul. Apa artinya, dan kapan hasil itu mustahil?', 'Tulisan dan bacaan di tiap thread tertukar urutannya (store buffer CPU atau optimasi compiler), sehingga keduanya membaca 0. JMM mengizinkannya untuk field biasa. Bila x dan y volatile, semua aksi volatile punya satu urutan total yang sesuai urutan program, jadi 0/0 mustahil.'],
      ['JR-84', 'Apakah tulisan ke field long non-volatile dijamin atomik?', 'Tidak menurut JLS 17.7: tulisan 64-bit boleh dipecah menjadi dua tulisan 32-bit, sehingga thread lain bisa membaca nilai setengah lama setengah baru. volatile long dan double dijamin atomik. HotSpot 64-bit praktis menulisnya utuh, tetapi kode yang benar tidak boleh bergantung pada itu.'],
    ]),
    ...practice('jr-jmm-terukur', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.memori.*Test\'` di `labs/java-backend/roadmap` (JDK 21): 7 test hijau.',
      'Jalankan Visibilitas dengan `-Xint` (tanpa JIT) lalu bandingkan dengan run biasa.',
      'Ubah UrutanTulisBaca agar hanya x yang volatile. Apakah r1 = r2 = 0 masih muncul? Jelaskan dengan aturan happens-before.',
    ]),
    references(
      ['JLS 17: Threads and Locks (Java SE 21)', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html'],
      ['The JSR-133 Cookbook for Compiler Writers (Doug Lea)', 'https://gee.cs.oswego.edu/dl/jmm/cookbook.html'],
      ['java.util.concurrent.atomic (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html'],
    ),
  ],
};

const monitor: Omit<Module, 'code'> = {
  id: 'jr-monitor-synchronized',
  title: 'Monitor & synchronized dari Dalam: Kunci Objek vs Kelas, Kunci Terbelah, Bytecode, Biased Locking & Pinning',
  summary: 'Pelengkap bab 5: satu objek satu monitor, kunci kelas terpisah dari kunci objek, dua jebakan (kunci baru per panggilan dan kunci terbelah) dibuktikan lewat status BLOCKED, bytecode monitorenter/monitorexit vs ACC_SYNCHRONIZED dari javap, nasib biased locking di JDK 11, 17, dan 21, serta pinning virtual thread di JDK 21 (430 ms vs 104 ms) beserta efek samping flag trace.',
  track: CORE, source: javaMultithreadingSource, duration: '2 jam', level: 'Hard',
  blocks: [
    paragraph('Bab 5 buku membahas monitor: setiap objek Java bisa dipakai sebagai kunci, dan synchronized adalah cara masuk dan keluarnya. Dasar synchronized ada di [Concurrency Klasik](#java.jc-concurrency-klasik). Modul ini membuktikan detail yang sering salah dipahami, semuanya di paket `id.playbook.roadmap.monitor`.'),
    heading('Satu objek, satu monitor'),
    java('labs/java-backend/roadmap/.../monitor/Loket.java', `package id.playbook.roadmap.monitor;

/**
 * Loket teller dengan empat cara mengunci; dua di antaranya salah.
 * Parameter jeda menahan thread di dalam bagian kritis agar test bisa melihat siapa yang tertahan (BLOCKED).
 */
public class Loket {

    private final Object kunciTarik = new Object();
    private long saldo;

    /** Kunci objek: monitor milik instance ini (this). */
    public synchronized void setor(long jumlah, Runnable jeda) {
        jeda.run();
        saldo += jumlah;
    }

    /** Kunci kelas: monitor milik objek Loket.class, terpisah dari monitor setiap instance. */
    public static synchronized void tutupHari(Runnable jeda) {
        jeda.run();
    }

    /** BUG kunci terbelah: saldo yang sama dijaga dua monitor berbeda, jadi setor dan tarik bisa berjalan bersamaan. */
    public void tarikTerbelah(long jumlah, Runnable jeda) {
        synchronized (kunciTarik) {
            jeda.run();
            saldo -= jumlah;
        }
    }

    /** BUG kunci baru: objek baru di setiap panggilan tidak pernah dipegang thread lain, jadi tidak mengecualikan siapa pun. */
    public void setorKunciBaru(long jumlah, Runnable jeda) {
        synchronized (new Object()) {
            jeda.run();
            saldo += jumlah;
        }
    }

    public synchronized long saldo() {
        return saldo;
    }
}`),
    table(['Bentuk', 'Monitor yang dipegang', 'Saling menunggu dengan'], [
      ['`synchronized void setor()`', 'Instance (`this`)', 'Method synchronized lain pada objek yang sama dan `synchronized (this)`'],
      ['`static synchronized void tutupHari()`', '`Loket.class`', 'Method static synchronized lain di kelas itu dan `synchronized (Loket.class)`'],
      ['`synchronized (kunciTarik)`', 'Objek `kunciTarik`', 'Hanya blok yang mengunci objek yang sama'],
      ['`synchronized (new Object())`', 'Objek baru di setiap panggilan', 'Tidak ada; JIT bahkan boleh menghapus kuncinya (lock elision)'],
    ]),
    java('labs/java-backend/roadmap/.../monitor/MonitorTest.java', `package id.playbook.roadmap.monitor;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.io.File;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.spi.ToolProvider;

import static id.playbook.roadmap.UjiThread.tunggu;
import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(120)
class MonitorTest {

    /** Thread yang masuk lewat aksi lalu tertahan di dalam bagian kritis sampai lepas dibuka. */
    private static Thread tahanDiDalam(CountDownLatch masuk, CountDownLatch lepas, java.util.function.Consumer<Runnable> aksi)
            throws InterruptedException {
        Thread t = Thread.ofPlatform().start(() -> aksi.accept(() -> {
            masuk.countDown();
            tunggu(lepas);
        }));
        tunggu(masuk);
        return t;
    }

    @Test
    void satuObjekSatuMonitorObjekLainBebas() throws InterruptedException {
        Loket loket1 = new Loket();
        Loket loket2 = new Loket();
        CountDownLatch lepas = new CountDownLatch(1);
        Thread pemegang = tahanDiDalam(new CountDownLatch(1), lepas, jeda -> loket1.setor(100, jeda));

        Thread lokasiSama = Thread.ofPlatform().start(() -> loket1.setor(50, () -> { }));
        tungguStatus(lokasiSama, Thread.State.BLOCKED);          // monitor loket1 sedang dipegang

        Thread lokasiLain = Thread.ofPlatform().start(() -> loket2.setor(50, () -> { }));
        lokasiLain.join(5_000);
        assertThat(lokasiLain.getState()).isEqualTo(Thread.State.TERMINATED);   // loket2 punya monitor sendiri

        lepas.countDown();
        pemegang.join();
        lokasiSama.join();
        assertThat(loket1.saldo()).isEqualTo(150);
    }

    @Test
    void kunciKelasTerpisahDariKunciObjek() throws InterruptedException {
        Loket loket = new Loket();
        CountDownLatch lepasObjek = new CountDownLatch(1);
        Thread pemegangObjek = tahanDiDalam(new CountDownLatch(1), lepasObjek, jeda -> loket.setor(100, jeda));

        CountDownLatch lepasKelas = new CountDownLatch(1);
        Thread pemegangKelas = tahanDiDalam(new CountDownLatch(1), lepasKelas, Loket::tutupHari);   // tidak tertahan

        Thread penungguKelas = Thread.ofPlatform().start(() -> Loket.tutupHari(() -> { }));
        tungguStatus(penungguKelas, Thread.State.BLOCKED);       // monitor Loket.class sedang dipegang

        lepasKelas.countDown();
        lepasObjek.countDown();
        for (Thread t : List.of(pemegangObjek, pemegangKelas, penungguKelas)) {
            t.join();
        }
    }

    @Test
    void kunciBaruTidakMengecualikanSiapaPun() throws InterruptedException {
        Loket loket = new Loket();
        CountDownLatch keduanyaMasuk = new CountDownLatch(2);
        CountDownLatch lepas = new CountDownLatch(1);
        Runnable tahan = () -> {
            keduanyaMasuk.countDown();
            tunggu(lepas);
        };
        Thread a = Thread.ofPlatform().start(() -> loket.setorKunciBaru(100, tahan));
        Thread b = Thread.ofPlatform().start(() -> loket.setorKunciBaru(100, tahan));
        tunggu(keduanyaMasuk);                                   // dua thread di bagian kritis yang sama sekaligus
        lepas.countDown();
        a.join();
        b.join();
    }

    @Test
    void kunciTerbelahMembiarkanSetorDanTarikBersamaan() throws InterruptedException {
        Loket loket = new Loket();
        CountDownLatch keduanyaMasuk = new CountDownLatch(2);
        CountDownLatch lepas = new CountDownLatch(1);
        Runnable tahan = () -> {
            keduanyaMasuk.countDown();
            tunggu(lepas);
        };
        Thread setor = Thread.ofPlatform().start(() -> loket.setor(100, tahan));
        Thread tarik = Thread.ofPlatform().start(() -> loket.tarikTerbelah(40, tahan));
        tunggu(keduanyaMasuk);                                   // keduanya mengubah saldo tanpa saling menunggu
        lepas.countDown();
        setor.join();
        tarik.join();
    }

    @Test
    void synchronizedReentrantDanHoldsLock() {
        Object rekening = new Object();
        synchronized (rekening) {
            synchronized (rekening) {                            // masuk lagi ke monitor yang sudah dipegang: tidak macet
                assertThat(Thread.holdsLock(rekening)).isTrue();
            }
            assertThat(Thread.holdsLock(rekening)).isTrue();     // masih dipegang: hitungan masuk berkurang satu
        }
        assertThat(Thread.holdsLock(rekening)).isFalse();
    }

    @Test
    void bytecodeBlokSynchronizedDanMethodSynchronized() throws Exception {
        ToolProvider javap = ToolProvider.findFirst("javap").orElseThrow();
        StringWriter keluar = new StringWriter();
        String kelasDir = new File(Loket.class.getProtectionDomain().getCodeSource().getLocation().toURI()).getPath();
        int kode = javap.run(new PrintWriter(keluar), new PrintWriter(keluar), "-c", "-v", "-p", "-cp", kelasDir, Loket.class.getName());
        String bytecode = keluar.toString().replace("\\r\\n", "\\n");
        assertThat(kode).isZero();

        String setorKunciBaru = bagianMethod(bytecode, "void setorKunciBaru(");
        assertThat(hitung(setorKunciBaru, "monitorenter")).isEqualTo(1);
        assertThat(hitung(setorKunciBaru, "monitorexit")).isEqualTo(2);         // jalur normal + jalur exception
        assertThat(setorKunciBaru).contains("Exception table");

        String setor = bagianMethod(bytecode, "void setor(");
        assertThat(setor).contains("ACC_SYNCHRONIZED").doesNotContain("monitorenter");
        assertThat(bagianMethod(bytecode, "void tutupHari(")).contains("ACC_STATIC, ACC_SYNCHRONIZED");
    }

    @Test
    void flagBiasedLockingDitolakJdk21() throws Exception {
        assumeTrue(Runtime.version().feature() >= 19, "flag masih dikenali sampai JDK 18");
        UjiThread.Hasil hasil = UjiThread.jvmAnak(List.of("-XX:+UseBiasedLocking"), null, "-version");
        assertThat(hasil.kodeKeluar()).isNotZero();
        assertThat(hasil.keluaran()).contains("Unrecognized VM option 'UseBiasedLocking'");
    }

    @Test
    void synchronizedMemPinCarrierVirtualThreadDiJdk21() throws Exception {
        assumeTrue(Runtime.version().feature() < 24, "JEP 491 (JDK 24) menghapus pinning karena synchronized");
        UjiThread.Hasil hasil = UjiThread.jvmAnak(List.of("-Djdk.virtualThreadScheduler.parallelism=1"), DemoPinning.class);
        System.out.print(hasil.keluaran());
        long dipin = angka(hasil.keluaran(), "synchronized ms=(\\\\d+)");
        long bebas = angka(hasil.keluaran(), "ReentrantLock ms=(\\\\d+)");
        assertThat(hasil.keluaran()).contains("carrier=1");
        assertThat(dipin).isGreaterThanOrEqualTo(350);                          // 4 x 100 ms bergiliran di satu carrier
        assertThat(bebas).isLessThan(dipin / 2);                                // tidur tanpa memegang carrier: bersamaan
    }

    @Test
    void jejakPinningHanyaMunculUntukSynchronized() throws Exception {
        assumeTrue(Runtime.version().feature() < 24, "properti jdk.tracePinnedThreads dihapus di JDK 24");
        UjiThread.Hasil hasil = UjiThread.jvmAnak(List.of(
                "-Djdk.virtualThreadScheduler.parallelism=1",
                "-Djdk.tracePinnedThreads=short"), DemoPinning.class);
        System.out.print(hasil.keluaran());
        assertThat(hitung(hasil.keluaran(), "monitors:1")).isEqualTo(1);       // jejak yang sama hanya dicetak sekali
        // Baris lambda yang memegang monitor; nama method sintetis lambda tidak stabil, jadi hanya kelas dan file yang dicek.
        assertThat(hasil.keluaran()).containsPattern("DemoPinning\\\\.lambda\\\\S*\\\\(DemoPinning\\\\.java:\\\\d+\\\\) <== monitors:1");
    }

    private static String bagianMethod(String bytecode, String penanda) {
        int awal = bytecode.indexOf(penanda);
        assertThat(awal).as("method " + penanda).isNotNegative();
        int akhir = bytecode.indexOf("\\n\\n", awal);
        return bytecode.substring(awal, akhir < 0 ? bytecode.length() : akhir);
    }

    private static int hitung(String teks, String kata) {
        Matcher m = Pattern.compile("\\\\b" + kata + "\\\\b").matcher(teks);
        int n = 0;
        while (m.find()) {
            n++;
        }
        return n;
    }

    private static long angka(String teks, String pola) {
        Matcher m = Pattern.compile(pola).matcher(teks);
        assertThat(m.find()).as(pola).isTrue();
        return Long.parseLong(m.group(1));
    }
}`),
    paragraph('Empat test pertama membaca status thread. Thread kedua yang memanggil setor pada loket yang sama berstatus BLOCKED, sedangkan loket lain langsung lewat. Method static synchronized tetap bisa masuk walau monitor objek sedang dipegang. Kunci baru dan kunci terbelah membuat dua thread berada di bagian kritis bersamaan. Bug kunci terbelah sering muncul saat refactor: satu method diberi kunci pribadi baru, method lain masih synchronized(this). Aturannya: satu invarian, satu kunci, dan dokumentasikan kunci mana yang menjaga field mana.'),
    heading('Bytecode: dua cara JVM masuk monitor'),
    keluaran('javap -c -v -p Loket (OpenJDK 21.0.2, dipotong)', `  public synchronized void setor(long, java.lang.Runnable);
    descriptor: (JLjava/lang/Runnable;)V
    flags: (0x0021) ACC_PUBLIC, ACC_SYNCHRONIZED
    Code:
      stack=5, locals=4, args_size=3
         0: aload_3
         1: invokeinterface #13,  1           // InterfaceMethod java/lang/Runnable.run:()V
         6: aload_0
         7: dup
         8: getfield      #18                 // Field saldo:J
        11: lload_1
        12: ladd
        13: putfield      #18                 // Field saldo:J
        16: return

  public void setorKunciBaru(long, java.lang.Runnable);
    descriptor: (JLjava/lang/Runnable;)V
    flags: (0x0001) ACC_PUBLIC
    Code:
      stack=5, locals=6, args_size=3
         0: new           #2                  // class java/lang/Object
         3: dup
         4: invokespecial #1                  // Method java/lang/Object."<init>":()V
         7: dup
         8: astore        4
        10: monitorenter
        11: aload_3
        12: invokeinterface #13,  1           // InterfaceMethod java/lang/Runnable.run:()V
        17: aload_0
        18: dup
        19: getfield      #18                 // Field saldo:J
        22: lload_1
        23: ladd
        24: putfield      #18                 // Field saldo:J
        27: aload         4
        29: monitorexit
        30: goto          41
        33: astore        5
        35: aload         4
        37: monitorexit
        38: aload         5
        40: athrow
        41: return
      Exception table:
         from    to  target type
            11    30    33   any
            33    38    33   any`),
    paragraph('Method synchronized tidak punya instruksi monitor: JVM melihat flag ACC_SYNCHRONIZED lalu mengunci this (atau objek Class untuk method static) sebelum masuk. Blok synchronized dikompilasi menjadi satu monitorenter dan dua monitorexit: satu untuk jalur normal, satu lagi di handler exception (offset 33–40) agar monitor tetap dilepas saat blok melempar exception, mirip finally. Test bytecodeBlokSynchronizedDanMethodSynchronized memeriksa ketiganya lewat ToolProvider javap.'),
    heading('Biased locking: sudah tidak ada'),
    table(['JDK di mesin uji', 'Perilaku `-XX:+UseBiasedLocking`'], [
      ['11.0.22 (Corretto)', 'Diterima; `UseBiasedLocking` bernilai true secara bawaan'],
      ['17.0.10 (GraalVM) dan 17.0.11 (Oracle)', 'Diterima dengan peringatan "Option UseBiasedLocking was deprecated in version 15.0 and will likely be removed in a future release"; bawaan false'],
      ['21.0.2 dan 22', "`Unrecognized VM option 'UseBiasedLocking'`; JVM gagal start (dibuktikan test)"],
    ]),
    paragraph('Buku menyebut biased locking dihapus di JDK 18. Yang terbukti di mesin uji: JEP 374 menonaktifkan dan men-deprecate-nya di JDK 15, flag-nya masih diterima di 17, dan sudah ditolak di 21 (JDK 18 tidak tersedia untuk diuji). Tanpa biased locking, HotSpot mengunci dengan CAS ringan selama tidak ada perebutan, lalu mengembangkan (inflate) kunci menjadi ObjectMonitor penuh saat ada thread yang harus menunggu.'),
    heading('Pinning virtual thread di JDK 21'),
    java('labs/java-backend/roadmap/.../monitor/DemoPinning.java', `package id.playbook.roadmap.monitor;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Dijalankan di JVM terpisah dengan satu carrier thread (jdk.virtualThreadScheduler.parallelism=1).
 * Empat virtual thread masing-masing menunggu core banking 100 ms sambil memegang kunci miliknya sendiri.
 * Di JDK 21, menunggu di dalam synchronized mem-pin carrier sehingga keempatnya berjalan bergiliran.
 */
public final class DemoPinning {

    public static void main(String[] args) throws InterruptedException {
        jalankan(false);                                          // pemanasan: scheduler dan kelas dimuat dulu
        System.out.println("synchronized ms=" + jalankan(true));
        System.out.println("ReentrantLock ms=" + jalankan(false));
        long carrier = Thread.getAllStackTraces().keySet().stream()
                .filter(t -> t.getThreadGroup() != null && t.getThreadGroup().getName().equals("CarrierThreads"))
                .count();
        System.out.println("carrier=" + carrier);
    }

    static long jalankan(boolean pakaiSynchronized) throws InterruptedException {
        long mulai = System.nanoTime();
        List<Thread> panggilan = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Object monitor = new Object();
            ReentrantLock lock = new ReentrantLock();
            panggilan.add(Thread.ofVirtual().start(() -> {
                if (pakaiSynchronized) {
                    synchronized (monitor) {
                        tungguCoreBanking();                      // carrier ikut tertahan (pinned)
                    }
                } else {
                    lock.lock();
                    try {
                        tungguCoreBanking();                      // virtual thread lepas dari carrier saat tidur
                    } finally {
                        lock.unlock();
                    }
                }
            }));
        }
        for (Thread t : panggilan) {
            t.join();
        }
        return (System.nanoTime() - mulai) / 1_000_000;
    }

    private static void tungguCoreBanking() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private DemoPinning() {
    }
}`),
    keluaran('Output DemoPinning dengan parallelism=1 (OpenJDK 21.0.2): run pertama tanpa flag trace, run kedua dengan -Djdk.tracePinnedThreads=short', `synchronized ms=430
ReentrantLock ms=104
carrier=1

Thread[#22,ForkJoinPool-1-worker-1,5,CarrierThreads]
    id.playbook.roadmap.monitor.DemoPinning.lambda$1(DemoPinning.java:33) <== monitors:1
synchronized ms=276
ReentrantLock ms=103
carrier=2`),
    paragraph('Di JDK 21, virtual thread yang tidur atau menunggu di dalam synchronized tidak bisa dilepas dari carrier-nya (pinned), sehingga carrier ikut tertahan. Dengan satu carrier, empat panggilan 100 ms menjadi bergiliran (430 ms), sedangkan dengan ReentrantLock virtual thread lepas dari carrier saat tidur sehingga keempatnya selesai sekitar 100 ms. Menurut JEP 444, scheduler tidak menambah carrier untuk menebus pinning; kompensasi hanya dilakukan untuk beberapa operasi seperti Object.wait dan I/O berkas.'),
    callout('warn', 'Flag trace mengubah hasil ukur', 'Dengan -Djdk.tracePinnedThreads, JVM mencetak jejak saat pinning pertama, lalu di mesin uji scheduler menambah carrier kedua (carrier=2). Dugaan kuat: mencetak ke System.out termasuk I/O berkas yang dikompensasi scheduler. Akibatnya waktu tidak lagi mencerminkan pinning (di mesin uji antara 246 dan 508 ms). Pakai flag itu untuk menemukan lokasi pinning, tetapi ukur dampaknya tanpa flag; alternatifnya event JFR jdk.VirtualThreadPinned.'),
    callout('info', 'JDK 24 ke atas (belum diuji di sini)', 'Menurut JEP 491 (JDK 24), virtual thread bisa lepas dari carrier walau berada di dalam synchronized, dan properti jdk.tracePinnedThreads dihapus. Dua test pinning di paket ini memakai assumeTrue sehingga dilewati di JDK 24 ke atas. Di JDK 21, ReentrantLock adalah cara aman menghindari pinning untuk bagian kritis yang menunggu I/O.'),
    ...quiz([
      ['JR-85', 'Thread A sedang di dalam method `synchronized` milik loket1. Thread B memanggil method `static synchronized` di kelas yang sama. Apakah B menunggu?', 'Tidak. Method static synchronized mengunci objek Class (Loket.class), sedangkan method instance mengunci objek loket1. Dua monitor berbeda tidak saling menghalangi. B baru menunggu bila ada thread lain yang memegang Loket.class.'],
      ['JR-86', 'Apa yang salah dengan `synchronized (new Object()) { saldo += jumlah; }`?', 'Setiap panggilan mengunci objek baru yang tidak pernah dipegang thread lain, jadi tidak ada pengecualian sama sekali: dua thread bisa berada di dalam blok bersamaan. Kunci harus objek yang sama untuk semua thread, misalnya field private final.'],
      ['JR-87', 'Method setor memakai `synchronized` (this), sedangkan method tarik memakai `synchronized (kunciTarik)`. Keduanya mengubah saldo. Apa akibatnya?', 'Kunci terbelah: setor dan tarik bisa berjalan bersamaan karena memegang monitor berbeda, sehingga update saldo bisa hilang dan tidak ada happens-before di antara keduanya. Satu invarian harus dijaga oleh satu kunci yang sama.'],
      ['JR-88', 'Mengapa javap menunjukkan dua `monitorexit` untuk satu blok synchronized?', 'Satu untuk jalur normal, satu di handler exception (tipe any) agar monitor tetap dilepas bila blok melempar exception, lalu exception dilempar ulang. Method synchronized tidak punya instruksi ini; JVM memakai flag ACC_SYNCHRONIZED.'],
      ['JR-89', 'Di JDK 21, empat virtual thread masing-masing menjalankan `Thread.sleep(100)` di dalam synchronized dengan satu carrier. Berapa lama totalnya, dan bagaimana menghindarinya?', 'Sekitar 400 ms (430 ms di mesin uji) karena virtual thread yang tidur di dalam synchronized mem-pin carrier sehingga berjalan bergiliran. Dengan ReentrantLock, virtual thread lepas dari carrier saat tidur sehingga selesai sekitar 100 ms. JEP 491 di JDK 24 menghapus pinning karena synchronized.'],
    ]),
    ...practice('jr-monitor-synchronized', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.monitor.*Test\'` (JDK 21): 9 test hijau.',
      'Jalankan `javap -c -p` pada kelasmu sendiri yang memakai synchronized dan tunjukkan pasangan monitorenter/monitorexit-nya.',
      'Cari kode di proyekmu yang menjaga satu field dengan dua kunci berbeda, lalu satukan.',
    ]),
    references(
      ['JLS 17.1: Synchronization (Java SE 21)', 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.1'],
      ['JVMS 2.11.10: Synchronization (Java SE 21)', 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.11.10'],
      ['JEP 374: Deprecate and Disable Biased Locking', 'https://openjdk.org/jeps/374'],
      ['JEP 444: Virtual Threads', 'https://openjdk.org/jeps/444'],
      ['JEP 491: Synchronize Virtual Threads without Pinning', 'https://openjdk.org/jeps/491'],
    ),
  ],
};

const waitLock: Omit<Module, 'code'> = {
  id: 'jr-wait-notify-lock',
  title: 'wait/notify & Lock Eksplisit Mendalam: notify vs notifyAll, Nested Monitor, Interrupt, Upgrade Lock, Batas Read Lock & AQS',
  summary: 'Pelengkap bab 3, 6, dan 7: notify() dengan dua produsen dan dua konsumen macet di 10 dari 10 putaran sedangkan notifyAll dan Condition terpisah selalu selesai, nested monitor lockout yang tidak terdeteksi sebagai deadlock, interrupt yang tidak menembus antrean monitor, lock() vs lockInterruptibly(), upgrade read ke write yang mustahil, batas 65.535 read lock, StampedLock yang tidak reentrant, Semaphore tanpa pemilik, dan gerbang buatan sendiri di atas AQS.',
  track: CORE, source: javaMultithreadingSource, duration: '2–3 jam', level: 'Hard',
  blocks: [
    paragraph('Dasar wait/notify, while untuk spurious wakeup, dan IllegalMonitorStateException sudah ada di [Thread Dasar](#java.jr-thread-dasar); ReadWriteLock dan StampedLock dasar ada di [Concurrency Lanjutan](#java.jr-concurrency-lanjutan). Modul ini menguji kasus tepi dari bab 6 dan 7 buku di paket `id.playbook.roadmap.kunci`.'),
    heading('notify() vs notifyAll(): sinyal yang salah alamat'),
    paragraph('Dua produsen (penerima notifikasi bank) dan dua konsumen (pemroses jurnal) berbagi kotak berkapasitas satu. Kedua implementasi di bawah memenuhi interface Kotak (taruh dan ambil) dan sama-sama memakai while untuk menunggu; bedanya hanya cara membangunkan.'),
    java('labs/java-backend/roadmap/.../kunci/KotakSatuSlot.java', `package id.playbook.roadmap.kunci;

/**
 * Kotak berkapasitas satu yang dijaga monitor objek ini. Produsen dan konsumen menunggu di wait set yang sama,
 * jadi notify() bisa membangunkan thread yang sejenis (produsen membangunkan produsen) dan sinyalnya hilang.
 */
public final class KotakSatuSlot implements Kotak {

    private final boolean bangunkanSemua;
    private Long isi;

    public KotakSatuSlot(boolean bangunkanSemua) {
        this.bangunkanSemua = bangunkanSemua;
    }

    @Override
    public synchronized void taruh(long mutasi) throws InterruptedException {
        while (isi != null) {
            wait();
        }
        isi = mutasi;
        bangunkan();
    }

    @Override
    public synchronized long ambil() throws InterruptedException {
        while (isi == null) {
            wait();
        }
        long mutasi = isi;
        isi = null;
        bangunkan();
        return mutasi;
    }

    private void bangunkan() {
        if (bangunkanSemua) {
            notifyAll();
        } else {
            notify();       // satu thread acak dari wait set: belum tentu yang bisa maju
        }
    }
}`),
    paragraph('Satu urutan yang membuat macet: kedua konsumen menunggu karena kotak kosong. Produsen 1 menaruh mutasi dan notify() membangunkan konsumen 1. Sebelum konsumen 1 sempat masuk, kedua produsen mencoba menaruh lagi, menemukan kotak penuh, lalu menunggu. Konsumen 1 mengambil mutasi, dan notify() membangunkan konsumen 2, yang menemukan kotak kosong lalu menunggu lagi; sinyalnya hilang. Konsumen 1 kembali, kotak kosong, ikut menunggu. Keempatnya kini menunggu dan tidak ada yang tersisa untuk membangunkan.'),
    java('labs/java-backend/roadmap/.../kunci/KotakCondition.java', `package id.playbook.roadmap.kunci;

import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** Kotak yang sama dengan dua antrean tunggu terpisah, sehingga signal() selalu membangunkan jenis yang tepat. */
public final class KotakCondition implements Kotak {

    private final ReentrantLock lock = new ReentrantLock();
    private final Condition adaRuang = lock.newCondition();
    private final Condition adaIsi = lock.newCondition();
    private Long isi;

    @Override
    public void taruh(long mutasi) throws InterruptedException {
        lock.lock();
        try {
            while (isi != null) {
                adaRuang.await();
            }
            isi = mutasi;
            adaIsi.signal();            // yang menunggu di adaIsi pasti konsumen
        } finally {
            lock.unlock();
        }
    }

    @Override
    public long ambil() throws InterruptedException {
        lock.lock();
        try {
            while (isi == null) {
                adaIsi.await();
            }
            long mutasi = isi;
            isi = null;
            adaRuang.signal();          // yang menunggu di adaRuang pasti produsen
            return mutasi;
        } finally {
            lock.unlock();
        }
    }
}`),
    java('labs/java-backend/roadmap/.../kunci/WaitNotifyTest.java', `package id.playbook.roadmap.kunci;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;

@Timeout(180)
class WaitNotifyTest {

    enum Hasil { SELESAI, MACET }

    /** Dua produsen dan dua konsumen memindahkan 2 x perThread mutasi lewat kotak. */
    static Hasil jalankan(Kotak kotak, int perThread) throws InterruptedException {
        AtomicLong diambil = new AtomicLong();
        List<Thread> semua = new ArrayList<>();
        for (int p = 1; p <= 2; p++) {
            semua.add(Thread.ofPlatform().daemon().name("produsen-" + p).start(() -> {
                try {
                    for (int i = 0; i < perThread; i++) {
                        kotak.taruh(i);
                    }
                } catch (InterruptedException e) {
                    // dibangunkan test untuk membersihkan thread yang macet
                }
            }));
        }
        for (int k = 1; k <= 2; k++) {
            semua.add(Thread.ofPlatform().daemon().name("konsumen-" + k).start(() -> {
                try {
                    for (int i = 0; i < perThread; i++) {
                        kotak.ambil();
                        diambil.incrementAndGet();
                    }
                } catch (InterruptedException e) {
                    // dibangunkan test untuk membersihkan thread yang macet
                }
            }));
        }
        long batas = System.nanoTime() + TimeUnit.SECONDS.toNanos(30);
        int diam = 0;
        long terakhir = -1;
        while (System.nanoTime() < batas) {
            Thread.sleep(20);
            if (semua.stream().allMatch(t -> t.getState() == Thread.State.TERMINATED)) {
                return Hasil.SELESAI;
            }
            boolean semuaMenunggu = semua.stream().allMatch(t -> t.getState() == Thread.State.WAITING);
            long sekarang = diambil.get();
            diam = semuaMenunggu && sekarang == terakhir ? diam + 1 : 0;
            terakhir = sekarang;
            if (diam >= 5) {                    // 100 ms: keempatnya menunggu, tidak ada yang tersisa untuk membangunkan
                System.out.println("macet setelah " + sekarang + " dari " + 2 * perThread + " mutasi");
                semua.forEach(Thread::interrupt);
                for (Thread t : semua) {
                    t.join();
                }
                return Hasil.MACET;
            }
        }
        throw new AssertionError("tidak selesai dan tidak macet dalam 30 detik");
    }

    @Test
    void notifyBisaMembangunkanThreadSejenisSampaiSemuaMenunggu() throws InterruptedException {
        boolean pernahMacet = false;
        for (int putaran = 0; putaran < 10 && !pernahMacet; putaran++) {
            pernahMacet = jalankan(new KotakSatuSlot(false), 2_000) == Hasil.MACET;
        }
        assertThat(pernahMacet).isTrue();      // di mesin uji: macet di setiap putaran, biasanya setelah 2-3 mutasi
    }

    @Test
    void notifyAllSelaluSelesai() throws InterruptedException {
        for (int putaran = 0; putaran < 3; putaran++) {
            assertThat(jalankan(new KotakSatuSlot(true), 2_000)).isEqualTo(Hasil.SELESAI);
        }
    }

    @Test
    void conditionTerpisahCukupDenganSignal() throws InterruptedException {
        for (int putaran = 0; putaran < 3; putaran++) {
            assertThat(jalankan(new KotakCondition(), 2_000)).isEqualTo(Hasil.SELESAI);
        }
    }

    @Test
    void monitorBersarangMenahanPengirimSelamanya() throws InterruptedException {
        MonitorBersarang kanal = new MonitorBersarang();
        AtomicBoolean penerimaDiinterupsi = new AtomicBoolean();
        Thread penerima = Thread.ofPlatform().start(() -> {
            try {
                kanal.ambil();
            } catch (InterruptedException e) {
                penerimaDiinterupsi.set(true);
            }
        });
        tungguStatus(penerima, Thread.State.WAITING);                 // menunggu di 'dalam' sambil memegang 'luar'
        Thread pengirim = Thread.ofPlatform().start(() -> kanal.kirim("TRF-001 berhasil"));
        tungguStatus(pengirim, Thread.State.BLOCKED);                 // tertahan di pintu 'luar'
        Thread.sleep(300);
        assertThat(pengirim.getState()).isEqualTo(Thread.State.BLOCKED);   // sinyal tidak akan pernah terkirim
        assertThat(ManagementFactory.getThreadMXBean().findDeadlockedThreads()).isNull();   // bukan siklus: tidak terdeteksi
        penerima.interrupt();                                         // satu-satunya jalan keluar
        penerima.join();
        pengirim.join();
        assertThat(penerimaDiinterupsi).isTrue();
    }
}`),
    paragraph('Di mesin uji, versi notify() macet di 10 dari 10 putaran, biasanya setelah 2–3 mutasi, sedangkan notifyAll memindahkan 4.000 mutasi dalam sekitar 200–400 ms. Buku mencatat hal serupa (macet di 4 dari 4 percobaan). Detektornya sahih: begitu keempat thread berstatus WAITING, tidak ada lagi yang bisa memanggil notify. Condition memberi dua antrean tunggu terpisah (adaRuang untuk produsen, adaIsi untuk konsumen), sehingga signal() yang lebih murah sudah aman.'),
    heading('Nested monitor lockout'),
    java('labs/java-backend/roadmap/.../kunci/MonitorBersarang.java', `package id.playbook.roadmap.kunci;

/**
 * Nested monitor lockout. wait() hanya melepas monitor objek yang di-wait (dalam),
 * sedangkan monitor luar tetap dipegang, sehingga thread yang hendak memberi sinyal tertahan di pintu luar.
 */
public final class MonitorBersarang {

    private final Object luar = new Object();
    private final Object dalam = new Object();
    private String notifikasi;

    public String ambil() throws InterruptedException {
        synchronized (luar) {
            synchronized (dalam) {
                while (notifikasi == null) {
                    dalam.wait();           // melepas 'dalam', tetapi 'luar' tetap dipegang
                }
                String hasil = notifikasi;
                notifikasi = null;
                return hasil;
            }
        }
    }

    public void kirim(String isi) {
        synchronized (luar) {               // tertahan di sini selama penerima menunggu sambil memegang 'luar'
            synchronized (dalam) {
                notifikasi = isi;
                dalam.notifyAll();
            }
        }
    }
}`),
    paragraph('wait() hanya melepas monitor objek yang di-wait. Penerima tetap memegang luar sambil menunggu di dalam, sehingga pengirim tertahan (BLOCKED) di pintu luar dan sinyalnya tidak pernah terkirim. Berbeda dari deadlock klasik, ThreadMXBean.findDeadlockedThreads() mengembalikan null karena tidak ada siklus: penerima menunggu sinyal (WAITING), bukan menunggu monitor. Perbaikannya: jangan memanggil wait sambil memegang kunci lain, atau pakai satu kunci dengan beberapa Condition.'),
    heading('Interrupt, lock(), dan lockInterruptibly()'),
    java('labs/java-backend/roadmap/.../kunci/LockEksplisitTest.java', `package id.playbook.roadmap.kunci;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import java.util.concurrent.locks.StampedLock;

import static id.playbook.roadmap.UjiThread.tunggu;
import static id.playbook.roadmap.UjiThread.tungguStatus;
import static org.assertj.core.api.Assertions.assertThat;

@Timeout(60)
class LockEksplisitTest {

    @Test
    void interruptTidakMengeluarkanThreadDariAntreanMonitor() throws InterruptedException {
        Object monitor = new Object();
        CountDownLatch masuk = new CountDownLatch(1);
        CountDownLatch lepas = new CountDownLatch(1);
        Thread pemegang = Thread.ofPlatform().start(() -> {
            synchronized (monitor) {
                masuk.countDown();
                tunggu(lepas);
            }
        });
        tunggu(masuk);                                                     // monitor sudah dipegang
        AtomicBoolean flagSaatMasuk = new AtomicBoolean();
        Thread penunggu = Thread.ofPlatform().start(() -> {
            synchronized (monitor) {
                flagSaatMasuk.set(Thread.currentThread().isInterrupted());
            }
        });
        tungguStatus(penunggu, Thread.State.BLOCKED);
        penunggu.interrupt();
        Thread.sleep(200);
        assertThat(penunggu.getState()).isEqualTo(Thread.State.BLOCKED);   // interrupt tidak membebaskan dari antrean monitor
        lepas.countDown();
        penunggu.join();
        pemegang.join();
        assertThat(flagSaatMasuk).isTrue();                                // flag tersimpan sampai diperiksa
    }

    @Test
    void penungguReentrantLockWaitingDanHanyaLockInterruptiblyYangBisaDisela() throws InterruptedException {
        ReentrantLock lock = new ReentrantLock();
        AtomicBoolean flagLockBiasa = new AtomicBoolean();
        AtomicBoolean lockInterruptiblyDisela = new AtomicBoolean();
        Thread biasa;
        lock.lock();
        lock.lock();                                                       // reentrant: hitungan pegangan 2
        try {
            assertThat(lock.getHoldCount()).isEqualTo(2);
            biasa = Thread.ofPlatform().start(() -> {
                lock.lock();
                try {
                    flagLockBiasa.set(Thread.currentThread().isInterrupted());
                } finally {
                    lock.unlock();
                }
            });
            Thread bisaDisela = Thread.ofPlatform().start(() -> {
                try {
                    lock.lockInterruptibly();
                    lock.unlock();
                } catch (InterruptedException e) {
                    lockInterruptiblyDisela.set(true);
                }
            });
            tungguStatus(biasa, Thread.State.WAITING);                     // parkir di antrean AQS, bukan BLOCKED
            tungguStatus(bisaDisela, Thread.State.WAITING);
            assertThat(lock.getQueueLength()).isEqualTo(2);
            biasa.interrupt();
            bisaDisela.interrupt();
            bisaDisela.join(5_000);
            assertThat(lockInterruptiblyDisela).isTrue();                  // keluar dari antrean dengan InterruptedException
            Thread.sleep(100);
            assertThat(biasa.getState()).isEqualTo(Thread.State.WAITING);  // lock() tetap mengantre
        } finally {
            lock.unlock();
            lock.unlock();
        }
        biasa.join();
        assertThat(flagLockBiasa).isTrue();                                // flag dipulihkan setelah lock didapat
    }

    @Test
    void upgradeReadKeWriteTidakMungkinDowngradeBoleh() throws InterruptedException {
        ReentrantReadWriteLock kurs = new ReentrantReadWriteLock();
        kurs.readLock().lock();
        try {
            // writeLock().lock() di posisi ini macet selamanya: menunggu read lock milik thread ini sendiri
            assertThat(kurs.writeLock().tryLock(200, TimeUnit.MILLISECONDS)).isFalse();
        } finally {
            kurs.readLock().unlock();
        }
        kurs.writeLock().lock();
        kurs.readLock().lock();                                            // downgrade: ambil read sebelum melepas write
        kurs.writeLock().unlock();
        assertThat(kurs.isWriteLocked()).isFalse();
        assertThat(kurs.getReadHoldCount()).isEqualTo(1);
        kurs.readLock().unlock();
    }

    @Test
    void readLockDibatasi65535Pegangan() {
        ReentrantReadWriteLock kurs = new ReentrantReadWriteLock();
        int dipegang = 0;
        Error galat = null;
        try {
            while (true) {
                kurs.readLock().lock();
                dipegang++;
            }
        } catch (Error e) {
            galat = e;
        }
        assertThat(galat).hasMessage("Maximum lock count exceeded");
        assertThat(dipegang).isEqualTo(65_535);                            // 16 bit atas state AQS: hitungan read
        for (int i = 0; i < dipegang; i++) {
            kurs.readLock().unlock();
        }
        assertThat(kurs.getReadLockCount()).isZero();
    }

    @Test
    void stampedLockTidakReentrant() {
        StampedLock posisi = new StampedLock();
        long tulis = posisi.writeLock();
        assertThat(posisi.tryOptimisticRead()).isZero();                  // sedang ditulis: tidak ada stamp optimis
        assertThat(posisi.validate(0)).isFalse();
        assertThat(posisi.tryWriteLock()).isZero();                       // thread yang sama pun ditolak
        assertThat(posisi.tryReadLock()).isZero();
        posisi.unlockWrite(tulis);
        assertThat(posisi.tryOptimisticRead()).isNotZero();
    }

    @Test
    void semaphoreTidakMencatatPemilikIzin() throws InterruptedException {
        Semaphore koneksiCoreBanking = new Semaphore(2);
        Thread lain = Thread.ofPlatform().start(koneksiCoreBanking::release);   // melepas izin yang tidak pernah diambil
        lain.join();
        assertThat(koneksiCoreBanking.availablePermits()).isEqualTo(3);         // batas 2 diam-diam menjadi 3
    }

    @Test
    void gerbangAqsMenahanSemuaSampaiDibuka() throws InterruptedException {
        GerbangSekaliBuka bukaHari = new GerbangSekaliBuka();
        AtomicInteger lewat = new AtomicInteger();
        List<Thread> worker = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            worker.add(Thread.ofPlatform().start(() -> {
                try {
                    bukaHari.tunggu();
                    lewat.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }));
        }
        for (Thread t : worker) {
            tungguStatus(t, Thread.State.WAITING);
        }
        assertThat(bukaHari.jumlahMenunggu()).isEqualTo(3);
        assertThat(lewat).hasValue(0);
        bukaHari.buka();
        for (Thread t : worker) {
            t.join();
        }
        assertThat(lewat).hasValue(3);
        bukaHari.tunggu();                                                 // sudah terbuka: langsung lewat
    }
}`),
    table(['Kasus', 'Perilaku yang dibuktikan'], [
      ['Thread BLOCKED di pintu synchronized lalu di-interrupt', 'Tetap BLOCKED; flag interrupt baru terlihat setelah ia masuk'],
      ['Thread menunggu `ReentrantLock.lock()`', 'Berstatus WAITING (parkir di antrean AQS), bukan BLOCKED; interrupt diabaikan sampai lock didapat, lalu flag dipulihkan'],
      ['`lockInterruptibly()` lalu di-interrupt', 'Keluar dari antrean dengan InterruptedException'],
      ['Memegang read lock lalu meminta write lock', 'Tidak pernah berhasil: tryLock 200 ms mengembalikan false, lock() macet selamanya'],
      ['Memegang write lock lalu mengambil read lock', 'Boleh (downgrade), lalu write lock dilepas'],
      ['Read lock ke-65.536', '`Error: Maximum lock count exceeded`'],
      ['StampedLock saat ditulis', '`tryOptimisticRead()` = 0, `validate(0)` = false, `tryWriteLock()` oleh thread yang sama = 0'],
      ['`Semaphore.release()` tanpa acquire', 'Izin bertambah melebihi batas awal (2 menjadi 3)'],
    ]),
    paragraph('Implikasi produksi: thread yang menunggu synchronized tidak bisa dihentikan dengan interrupt, sehingga shutdown bisa tergantung. Untuk bagian kritis yang mungkin lama, pakai ReentrantLock dengan tryLock(timeout) atau lockInterruptibly(). Di thread dump, penunggu synchronized tampil BLOCKED dengan baris "waiting to lock", sedangkan penunggu ReentrantLock tampil WAITING dengan baris "parking to wait for" beserta nama synchronizer-nya.'),
    paragraph('ReentrantLock bawaan tidak adil (`isFair()` = false): thread yang baru datang boleh menyalip antrean bila lock kebetulan bebas, demi throughput. `new ReentrantLock(true)` memberi urutan FIFO dengan throughput lebih rendah, sedangkan synchronized tidak punya opsi adil sama sekali.'),
    heading('AQS: satu kerangka untuk banyak synchronizer'),
    table(['Synchronizer', 'Arti state AQS'], [
      ['ReentrantLock', 'Jumlah pegangan oleh pemilik (0 berarti bebas)'],
      ['ReentrantReadWriteLock', '16 bit atas: jumlah read hold; 16 bit bawah: jumlah write hold (karena itu maksimal 65.535)'],
      ['Semaphore', 'Sisa izin'],
      ['CountDownLatch', 'Sisa hitungan'],
      ['GerbangSekaliBuka (lab)', '0 tertutup, 1 terbuka'],
    ]),
    java('labs/java-backend/roadmap/.../kunci/GerbangSekaliBuka.java', `package id.playbook.roadmap.kunci;

import java.util.concurrent.locks.AbstractQueuedSynchronizer;

/**
 * Gerbang buka hari (start of day) di atas AQS: worker settlement menunggu sampai proses pembukaan selesai,
 * lalu semuanya lewat. state 0 = tertutup, 1 = terbuka. Antrean, park/unpark, dan interrupt diurus AQS.
 */
public final class GerbangSekaliBuka {

    private static final class Sinkronisasi extends AbstractQueuedSynchronizer {

        @Override
        protected int tryAcquireShared(int abaikan) {
            return getState() == 1 ? 1 : -1;      // negatif: belum boleh lewat, masuk antrean AQS
        }

        @Override
        protected boolean tryReleaseShared(int abaikan) {
            setState(1);
            return true;                          // true: bangunkan semua yang mengantre
        }
    }

    private final Sinkronisasi sync = new Sinkronisasi();

    public void tunggu() throws InterruptedException {
        sync.acquireSharedInterruptibly(1);
    }

    public void buka() {
        sync.releaseShared(1);
    }

    public int jumlahMenunggu() {
        return sync.getQueueLength();
    }
}`),
    paragraph('Subclass cukup menentukan kapan thread boleh lewat (tryAcquireShared) dan apa yang terjadi saat dilepas (tryReleaseShared). Antrean FIFO, park/unpark, interrupt, dan timeout diurus AQS. Test gerbangAqsMenahanSemuaSampaiDibuka membuktikan tiga worker berstatus WAITING dengan getQueueLength() = 3, lalu semuanya lewat setelah buka().'),
    ...quiz([
      ['JR-90', 'Kotak satu slot dengan dua produsen dan dua konsumen memakai wait() di dalam while dan notify(). Mengapa sistem bisa macet total?', 'notify() membangunkan satu thread sembarang dari wait set yang dipakai bersama. Bila yang terbangun sejenis (konsumen membangunkan konsumen), ia melihat kondisinya belum terpenuhi lalu menunggu lagi, dan sinyal itu hilang. Akhirnya keempat thread menunggu dan tidak ada yang membangunkan. Pakai notifyAll atau dua Condition terpisah.'],
      ['JR-91', 'Apa itu nested monitor lockout?', 'Thread memanggil wait() pada objek dalam sambil masih memegang monitor objek luar. wait() hanya melepas monitor dalam, sehingga thread lain yang harus mengambil monitor luar untuk memberi sinyal tertahan selamanya. ThreadMXBean tidak menganggapnya deadlock karena penunggu berstatus WAITING, bukan menunggu monitor.'],
      ['JR-92', 'Thread sedang BLOCKED menunggu masuk synchronized, lalu di-interrupt. Apa yang terjadi?', 'Tidak ada yang berubah: thread tetap BLOCKED sampai monitor dilepas. Flag interrupt-nya tersetel dan baru bisa diperiksa setelah ia masuk. Bila penantian lock harus bisa dibatalkan, pakai ReentrantLock.lockInterruptibly() atau tryLock(timeout).'],
      ['JR-93', 'Thread memegang read lock ReentrantReadWriteLock lalu memanggil writeLock().lock(). Apa yang terjadi?', 'Macet selamanya: write lock menunggu semua read lock dilepas, termasuk milik thread itu sendiri, karena upgrade tidak didukung. Lepas read lock dulu lalu periksa ulang datanya, atau ambil write lock sejak awal. Arah sebaliknya (downgrade: pegang write, ambil read, lepas write) diizinkan.'],
      ['JR-94', 'Mengapa ReentrantReadWriteLock maksimal 65.535 read hold?', 'State AQS-nya satu int 32 bit yang dibagi dua: 16 bit atas untuk hitungan read, 16 bit bawah untuk hitungan write. Read lock ke-65.536 melempar Error "Maximum lock count exceeded".'],
      ['JR-95', 'Semaphore membatasi koneksi ke core banking. Apa risikonya bila release() dipanggil di jalur yang salah?', 'Semaphore tidak mencatat pemilik izin. release() tanpa acquire yang berhasil (misalnya di finally padahal acquire gagal) menambah izin melebihi batas awal, sehingga batas 2 koneksi diam-diam menjadi 3 atau lebih. Panggil release() hanya bila acquire berhasil.'],
    ]),
    ...practice('jr-wait-notify-lock', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.kunci.*Test\'` (JDK 21): 11 test hijau.',
      'Ubah KotakSatuSlot menjadi satu produsen dan satu konsumen. Apakah notify() masih bisa macet? Jelaskan.',
      'Tulis program kecil yang sengaja masuk nested monitor lockout, ambil thread dump dengan `jcmd <pid> Thread.print`, lalu bedakan baris "waiting to lock" milik pengirim dan "in Object.wait()" milik penerima.',
    ]),
    references(
      ['Object: wait, notify, notifyAll (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html'],
      ['ReentrantReadWriteLock (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html'],
      ['StampedLock (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html'],
      ['AbstractQueuedSynchronizer (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html'],
    ),
  ],
};

const casAba: Omit<Module, 'code'> = {
  id: 'jr-cas-aba',
  title: 'CAS, Atomic & ABA: compareAndSet Memakai ==, Atomic Bukan Berarti Aman, Loop CAS, Field Updater & AtomicStampedReference',
  summary: 'Pelengkap bab 8 dan 9: compareAndSet membandingkan identitas (new String dan Integer 1000 gagal), kuota promo yang terpakai 6 dari 5 walau memakai AtomicInteger, loop CAS yang mengulang lalu berhenti tepat di kuota, fungsi updateAndGet yang dipanggil dua kali, AtomicLongFieldUpdater untuk jutaan objek, ABA pada Treiber stack dengan simpul yang dipakai ulang, dan perbaikannya dengan stempel versi.',
  track: CORE, source: javaMultithreadingSource, duration: '2 jam', level: 'Hard',
  blocks: [
    paragraph('Atomic dasar (AtomicInteger, LongAdder) dan perbandingannya ada di [Concurrency Klasik](#java.jc-concurrency-klasik) dan [ConcurrentHashMap](#java.jc-concurrenthashmap); CAS lewat VarHandle ada di [Anotasi & Refleksi](#java.jr-anotasi-refleksi-proxy). Modul ini membuktikan jebakan CAS dari bab 8 dan 9 buku di paket `id.playbook.roadmap.atomik`.'),
    paragraph('compareAndSet(harapan, baru) menulis nilai baru hanya bila nilai sekarang masih sama dengan harapan, dan mengembalikan false bila thread lain lebih dulu mengubahnya. Di x86, HotSpot menerjemahkannya menjadi satu instruksi LOCK CMPXCHG. Untuk AtomicReference, "sama" berarti == (identitas objek), bukan equals.'),
    heading('Atomic bukan berarti logikanya aman'),
    java('labs/java-backend/roadmap/.../atomik/KuotaPromo.java', `package id.playbook.roadmap.atomik;

import java.util.concurrent.atomic.AtomicInteger;

/** Kuota cashback terbatas. Setiap operasi AtomicInteger atomik, tetapi gabungan cek + tambah belum tentu. */
public final class KuotaPromo {

    private final int kuota;
    private final AtomicInteger terpakai;
    private final AtomicInteger percobaanUlang = new AtomicInteger();

    public KuotaPromo(int kuota, int sudahTerpakai) {
        this.kuota = kuota;
        this.terpakai = new AtomicInteger(sudahTerpakai);
    }

    /** BUG: get() dan incrementAndGet() masing-masing atomik, tetapi thread lain bisa masuk di antara keduanya. */
    public boolean klaimRapuh(Runnable jeda) {
        if (terpakai.get() < kuota) {
            jeda.run();
            terpakai.incrementAndGet();
            return true;
        }
        return false;
    }

    /** Cek dan tambah disatukan dalam compareAndSet; bila nilai berubah di tengah jalan, baca ulang lalu coba lagi. */
    public boolean klaim(Runnable jeda) {
        while (true) {
            int sekarang = terpakai.get();
            if (sekarang >= kuota) {
                return false;
            }
            jeda.run();
            if (terpakai.compareAndSet(sekarang, sekarang + 1)) {
                return true;
            }
            percobaanUlang.incrementAndGet();      // thread lain menang lebih dulu
        }
    }

    /** Versi ringkas dengan loop CAS bawaan: fungsi bisa dipanggil lebih dari sekali, jadi harus bebas efek samping. */
    public boolean klaimRingkas() {
        return terpakai.getAndUpdate(n -> n < kuota ? n + 1 : n) < kuota;
    }

    public int terpakai() {
        return terpakai.get();
    }

    public int percobaanUlang() {
        return percobaanUlang.get();
    }
}`),
    java('labs/java-backend/roadmap/.../atomik/CasTest.java', `package id.playbook.roadmap.atomik;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLongFieldUpdater;
import java.util.concurrent.atomic.AtomicReference;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(60)
class CasTest {

    @Test
    void compareAndSetMembandingkanIdentitasBukanEquals() {
        AtomicReference<String> statusKursi = new AtomicReference<>("KOSONG");
        assertThat(statusKursi.compareAndSet(new String("KOSONG"), "DIPESAN")).isFalse();   // equals, tetapi objek lain
        assertThat(statusKursi.compareAndSet("KOSONG", "DIPESAN")).isTrue();                // literal yang sama (interned)

        assumeTrue(Integer.valueOf(1000) != Integer.valueOf(1000), "cache Integer diperbesar dengan -XX:AutoBoxCacheMax");
        AtomicReference<Integer> kecil = new AtomicReference<>(100);
        AtomicReference<Integer> besar = new AtomicReference<>(1000);
        assertThat(kecil.compareAndSet(100, 101)).isTrue();       // -128..127 dari cache: objek yang sama
        assertThat(besar.compareAndSet(1000, 1001)).isFalse();    // autoboxing 1000 membuat objek baru
    }

    @Test
    void klaimRapuhMelebihiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(5, 4);                  // tersisa satu kuota
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean aBerhasil = new AtomicBoolean();
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(promo.klaimRapuh(() -> {
            aDiCelah.countDown();                                 // A sudah melihat 4 < 5
            tunggu(bSelesai);
        })));
        tunggu(aDiCelah);
        assertThat(promo.klaimRapuh(() -> { })).isTrue();        // B mengambil kuota terakhir
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isTrue();
        assertThat(promo.terpakai()).isEqualTo(6);               // kuota 5, terpakai 6
    }

    @Test
    void klaimDenganCasMengulangDanBerhentiDiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(5, 4);
        CountDownLatch aDiCelah = new CountDownLatch(1);
        CountDownLatch bSelesai = new CountDownLatch(1);
        AtomicBoolean pertama = new AtomicBoolean(true);
        AtomicBoolean aBerhasil = new AtomicBoolean(true);
        Thread a = Thread.ofPlatform().start(() -> aBerhasil.set(promo.klaim(() -> {
            if (pertama.getAndSet(false)) {                       // tahan hanya di percobaan pertama
                aDiCelah.countDown();
                tunggu(bSelesai);
            }
        })));
        tunggu(aDiCelah);
        assertThat(promo.klaim(() -> { })).isTrue();
        bSelesai.countDown();
        a.join();
        assertThat(aBerhasil).isFalse();                          // CAS 4 -> 5 gagal; dibaca ulang: kuota habis
        assertThat(promo.percobaanUlang()).isEqualTo(1);
        assertThat(promo.terpakai()).isEqualTo(5);
    }

    @Test
    void getAndUpdateDariBanyakThreadTepatSampaiKuota() throws InterruptedException {
        KuotaPromo promo = new KuotaPromo(1_000, 0);
        AtomicInteger berhasil = new AtomicInteger();
        List<Thread> nasabah = new ArrayList<>();
        for (int i = 0; i < 16; i++) {
            nasabah.add(Thread.ofPlatform().start(() -> {
                for (int n = 0; n < 200; n++) {
                    if (promo.klaimRingkas()) {
                        berhasil.incrementAndGet();
                    }
                }
            }));
        }
        for (Thread t : nasabah) {
            t.join();
        }
        assertThat(berhasil).hasValue(1_000);                     // 3.200 percobaan, tepat 1.000 berhasil
        assertThat(promo.terpakai()).isEqualTo(1_000);
    }

    @Test
    void updateAndGetBisaMemanggilFungsiLebihDariSekali() throws InterruptedException {
        AtomicInteger antrean = new AtomicInteger(0);
        AtomicInteger panggilan = new AtomicInteger();
        CountDownLatch diFungsi = new CountDownLatch(1);
        CountDownLatch nilaiDiubah = new CountDownLatch(1);
        AtomicInteger hasil = new AtomicInteger();
        Thread a = Thread.ofPlatform().start(() -> hasil.set(antrean.updateAndGet(n -> {
            if (panggilan.incrementAndGet() == 1) {              // panggilan pertama: tunggu nilai diubah thread lain
                diFungsi.countDown();
                tunggu(nilaiDiubah);
            }
            return n + 1;
        })));
        tunggu(diFungsi);
        antrean.set(10);                                          // CAS milik A (0 -> 1) pasti gagal
        nilaiDiubah.countDown();
        a.join();
        assertThat(panggilan).hasValue(2);                        // fungsi dijalankan ulang dengan nilai terbaru
        assertThat(hasil).hasValue(11);
    }

    @Test
    void fieldUpdaterHanyaUntukFieldVolatile() throws InterruptedException {
        assertThatThrownBy(() -> AtomicLongFieldUpdater.newUpdater(SaldoPoin.class, "poinTanpaVolatile"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Must be volatile type");
        SaldoPoin poin = new SaldoPoin();
        List<Thread> transaksi = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            transaksi.add(Thread.ofPlatform().start(() -> {
                for (int n = 0; n < 10_000; n++) {
                    poin.tambah(1);
                }
            }));
        }
        for (Thread t : transaksi) {
            t.join();
        }
        assertThat(poin.poin()).isEqualTo(80_000);
        assertThat(poin.tukar(50_000)).isTrue();
        assertThat(poin.tukar(50_000)).isFalse();                 // sisa 30.000 tidak cukup
        assertThat(poin.poin()).isEqualTo(30_000);
    }
}`),
    paragraph('klaimRapuh memakai dua operasi atomik, tetapi gabungannya tidak atomik: di celah antara get() dan incrementAndGet(), thread lain mengambil kuota terakhir sehingga terpakai 6 dari 5. klaim menyatukan cek dan tambah dalam satu compareAndSet: CAS 4 → 5 milik thread A gagal karena nilainya sudah 5, A membaca ulang, melihat kuota habis, lalu mengembalikan false. getAndUpdate dan updateAndGet menjalankan loop yang sama di dalamnya; karena itu fungsinya bisa dipanggil lebih dari sekali dan harus bebas efek samping.'),
    table(['Hal yang diuji', 'Hasil', 'Pelajaran'], [
      ['`compareAndSet(new String("KOSONG"), ...)`', 'false', 'CAS memakai ==; jangan membandingkan objek yang baru dibentuk'],
      ['`AtomicReference<Integer>` 100 → 101', 'true', 'Integer -128 sampai 127 diambil dari cache'],
      ['`AtomicReference<Integer>` 1000 → 1001', 'false', 'Autoboxing membuat objek baru; pakai AtomicInteger'],
      ['klaimRapuh dengan celah dipaksa', 'Terpakai 6 dari kuota 5', 'Dua operasi atomik bukan satu operasi atomik'],
      ['klaim (loop CAS) dengan celah dipaksa', '1 percobaan ulang, terpakai 5', 'Cek dan ubah dalam satu CAS'],
      ['getAndUpdate dari 16 thread × 200 klaim', 'Tepat 1.000 berhasil dari kuota 1.000', 'Loop CAS bawaan'],
      ['updateAndGet saat nilai diubah di tengah jalan', 'Fungsi dipanggil 2 kali, hasil 11', 'Fungsi harus bebas efek samping'],
      ['Field updater pada field non-volatile', '`IllegalArgumentException: Must be volatile type`', 'Field wajib volatile'],
    ]),
    heading('Field updater: atomic tanpa objek tambahan'),
    java('labs/java-backend/roadmap/.../atomik/SaldoPoin.java', `package id.playbook.roadmap.atomik;

import java.util.concurrent.atomic.AtomicLongFieldUpdater;

/**
 * Poin loyalti untuk jutaan nasabah. Satu updater statis menggantikan satu objek AtomicLong per nasabah,
 * sehingga tiap objek cukup menyimpan field long volatile biasa.
 */
public final class SaldoPoin {

    private static final AtomicLongFieldUpdater<SaldoPoin> POIN =
            AtomicLongFieldUpdater.newUpdater(SaldoPoin.class, "poin");

    private volatile long poin;
    long poinTanpaVolatile;          // sengaja: updater menolak field yang tidak volatile

    public long tambah(long jumlah) {
        return POIN.addAndGet(this, jumlah);
    }

    /** Tukar poin dengan voucher: hanya berhasil bila poin cukup, tanpa lock. */
    public boolean tukar(long harga) {
        while (true) {
            long sekarang = poin;
            if (sekarang < harga) {
                return false;
            }
            if (POIN.compareAndSet(this, sekarang, sekarang - harga)) {
                return true;
            }
        }
    }

    public long poin() {
        return poin;
    }
}`),
    paragraph('Setiap AtomicLong adalah objek tersendiri yang direferensikan objek pemiliknya. Untuk jutaan objek nasabah, satu AtomicLongFieldUpdater statis bekerja langsung pada field volatile long milik tiap objek, sehingga tidak ada objek tambahan per nasabah. Syaratnya: field volatile, bertipe primitif yang sesuai, dan bisa diakses dari kelas yang membuat updater. Alternatif modern dengan kemampuan serupa adalah VarHandle.'),
    heading('ABA: nilainya sama, dunianya sudah berubah'),
    java('labs/java-backend/roadmap/.../atomik/TumpukanTreiber.java', `package id.playbook.roadmap.atomik;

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
}`),
    java('labs/java-backend/roadmap/.../atomik/TumpukanBerstempel.java', `package id.playbook.roadmap.atomik;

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
}`),
    java('labs/java-backend/roadmap/.../atomik/AbaTest.java', `package id.playbook.roadmap.atomik;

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
}`),
    paragraph('Thread lambat membaca puncak A dan berikutnya B, lalu tertahan tepat sebelum CAS. Sementara itu thread lain mengambil A, mengambil B (B kini dipakai untuk pesan lain), lalu mengembalikan A ke pool. Puncak kembali A, sehingga CAS(A → B) milik thread lambat berhasil, padahal B sudah tidak ada di tumpukan. Hasilnya [B, C]: B tercatat bebas sekaligus sedang dipakai. Dengan AtomicStampedReference, setiap perubahan menaikkan stempel (3 menjadi 6), CAS dengan stempel lama gagal, thread lambat membaca ulang, dan hasilnya benar: [C].'),
    callout('info', 'Mengapa ABA jarang terjadi di Java', 'Di C/C++, memori simpul yang dibebaskan bisa dipakai lagi untuk simpul baru di alamat yang sama. Di Java, selama thread lambat masih memegang referensi A, garbage collector tidak akan memakai ulang objek itu. ABA pada referensi hanya muncul bila Anda sendiri memakai ulang objek (pool objek, cache simpul), atau bila CAS dilakukan atas nilai (angka, status) yang bisa kembali ke nilai lama. Untuk data di database, padanannya adalah optimistic locking dengan kolom versi (`@Version` di [JPA Mendalam](#java.jc-jpa-mendalam)).'),
    table(['Kondisi', 'Lock', 'CAS / lock-free'], [
      ['Perebutan rendah', 'Biaya kunci kecil (CAS ringan tanpa inflate)', 'Sangat cepat, tanpa park/unpark'],
      ['Perebutan tinggi pada satu variabel', 'Thread yang kalah parkir dan tidak memakan CPU', 'Banyak CAS gagal dan diulang; pakai LongAdder untuk counter atau beri backoff'],
      ['Invarian beberapa variabel', 'Mudah: satu bagian kritis', 'Sulit: butuh objek immutable di AtomicReference atau algoritme khusus'],
      ['Bagian kritis berisi I/O', 'Lock (atau desain ulang)', 'Tidak cocok'],
    ]),
    paragraph('weakCompareAndSetPlain dan kerabatnya boleh gagal walau nilainya sama (gagal palsu), jadi hanya dipakai di dalam loop; di arsitektur LL/SC seperti ARM varian ini bisa sedikit lebih murah.'),
    ...quiz([
      ['JR-96', '`AtomicReference<String>` berisi "KOSONG". Mengapa `compareAndSet(new String("KOSONG"), "DIPESAN")` mengembalikan false?', 'compareAndSet membandingkan identitas (==), bukan equals. new String membuat objek lain walau isinya sama. Hal serupa terjadi pada AtomicReference<Integer> untuk nilai di luar cache -128 sampai 127 (1000 → 1001 gagal). Pakai AtomicInteger atau AtomicLong untuk angka, dan bandingkan dengan referensi objek yang sama.'],
      ['JR-97', 'Kuota 5 sudah terpakai 4. Kode `if (terpakai.get() < kuota) terpakai.incrementAndGet();` dipakai dua thread. Mengapa bisa terpakai 6?', 'Kedua operasi atomik secara terpisah, tetapi tidak sebagai pasangan: kedua thread bisa lolos cek 4 < 5 sebelum salah satunya menambah, lalu keduanya menambah. Satukan cek dan tambah dalam satu CAS (loop compareAndSet atau getAndUpdate).'],
      ['JR-98', 'Mengapa fungsi di updateAndGet harus bebas efek samping?', 'updateAndGet adalah loop CAS: ia menghitung nilai baru dari nilai yang dibaca, lalu mencoba compareAndSet. Bila thread lain mengubah nilai di tengah jalan, CAS gagal dan fungsi dipanggil lagi dengan nilai terbaru. Efek samping seperti mengirim notifikasi bisa terjadi lebih dari sekali.'],
      ['JR-99', 'Apa itu masalah ABA, dan kapan bisa terjadi di Java?', 'CAS hanya memeriksa bahwa nilainya sama, bukan bahwa tidak ada yang berubah. Bila nilai berubah A → B → A di antara baca dan CAS, CAS tetap berhasil walau struktur di sekitarnya sudah berubah. Di Java, GC tidak memakai ulang objek yang masih direferensikan, jadi ABA muncul bila objek sengaja dipakai ulang (pool) atau CAS atas nilai yang bisa kembali. Atasi dengan AtomicStampedReference atau objek baru di setiap perubahan.'],
      ['JR-100', 'Kapan AtomicLongFieldUpdater lebih tepat daripada field AtomicLong?', 'Saat ada sangat banyak objek (misalnya jutaan saldo poin) dan memori per objek penting: updater statis bekerja pada field volatile long milik objek, tanpa objek AtomicLong tambahan per instance. Syaratnya field volatile dan bisa diakses; bila tidak volatile, newUpdater melempar IllegalArgumentException "Must be volatile type".'],
    ]),
    ...practice('jr-cas-aba', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.atomik.*Test\'` (JDK 21): 9 test hijau.',
      'Tambahkan penghitung percobaan ulang ke TumpukanTreiber, lalu ukur berapa kali CAS gagal saat 8 thread mendorong dan mengambil bersamaan.',
      'Ganti pool di test ABA dengan objek Simpul baru di setiap dorong. Apakah ABA masih terjadi? Jelaskan peran garbage collector.',
    ]),
    references(
      ['java.util.concurrent.atomic (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html'],
      ['AtomicStampedReference (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicStampedReference.html'],
      ['AtomicLongFieldUpdater (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLongFieldUpdater.html'],
    ),
  ],
};

const executorKonteks: Omit<Module, 'code'> = {
  id: 'jr-executor-konteks',
  title: 'Thread, Executor & Konteks di Produksi: Fakta JDK 21, execute vs submit, invokeAny, Pembatalan, Common Pool & ThreadLocal',
  summary: 'Pelengkap bab 1–3, 10, dan 11: fakta thread JDK 21 (getId vs threadId, stop() melempar UnsupportedOperationException, thread sistem JVM, finally di thread daemon yang tidak jalan, sifat virtual thread), execute vs submit dan penggantian worker, invokeAll vs invokeAny, CompletableFuture.cancel yang tidak menginterupsi, completeOnTimeout yang tidak menghentikan tugas, whenComplete vs handle vs allOf, common pool di mesin 2 CPU yang membuat thread baru per tugas, serta ThreadLocal, InheritableThreadLocal, dan pembawa konteks ala MDC.',
  track: CORE, source: javaMultithreadingSource, duration: '2–3 jam', level: 'Med',
  blocks: [
    paragraph('Bab 10 dan 11 buku membahas executor, CompletableFuture, Fork/Join, ThreadLocal, dan virtual thread. Alur ThreadPoolExecutor, kebijakan penolakan, dan sizing sudah ada di [Thread Pool](#java.jr-thread-pool-pembayaran); pola CompletableFuture dasar di [5 API Backend](#java.java-lima-api-backend); Fork/Join di [Concurrency Lanjutan](#java.jr-concurrency-lanjutan); virtual thread dan structured concurrency di [Virtual Threads](#java.java-virtual-threads). Modul ini mengisi sisanya, ditambah fakta thread dari bab 1–3, di paket `id.playbook.roadmap.konteks`.'),
    heading('Fakta thread di JDK 21'),
    java('labs/java-backend/roadmap/.../konteks/FaktaThreadTest.java', `package id.playbook.roadmap.konteks;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Function;
import java.util.stream.Collectors;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(60)
class FaktaThreadTest {

    @Test
    void getIdDitinggalkanThreadIdFinal() throws Exception {
        Method getId = Thread.class.getMethod("getId");
        Method threadId = Thread.class.getMethod("threadId");
        assertThat(getId.getAnnotation(Deprecated.class).since()).isEqualTo("19");
        assertThat(Modifier.isFinal(getId.getModifiers())).isFalse();      // subclass bisa menimpanya
        assertThat(Modifier.isFinal(threadId.getModifiers())).isTrue();
        assertThat(new IllegalThreadStateException()).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @SuppressWarnings("removal")
    void stopDanSuspendTidakLagiBerfungsi() {
        Thread t = new Thread(() -> { });
        assertThatThrownBy(t::stop).isInstanceOf(UnsupportedOperationException.class);      // sejak JDK 20
        assertThatThrownBy(t::suspend).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void threadSistemJvmSemuanyaDaemon() {
        Map<String, Thread> semua = Thread.getAllStackTraces().keySet().stream()
                .collect(Collectors.toMap(Thread::getName, Function.identity(), (x, y) -> x));
        List<String> sistem = List.of("Reference Handler", "Finalizer", "Signal Dispatcher", "Common-Cleaner");
        assertThat(semua).containsKeys(sistem.toArray(String[]::new));
        assertThat(sistem).allSatisfy(nama -> assertThat(semua.get(nama).isDaemon()).as(nama).isTrue());
        assertThat(semua.get("Reference Handler").getPriority()).isEqualTo(Thread.MAX_PRIORITY);
    }

    @Test
    void setDaemonHanyaDitolakSelamaThreadHidup() throws InterruptedException {
        CountDownLatch lepas = new CountDownLatch(1);
        Thread hidup = Thread.ofPlatform().start(() -> tunggu(lepas));
        assertThatThrownBy(() -> hidup.setDaemon(true)).isInstanceOf(IllegalThreadStateException.class);
        lepas.countDown();
        hidup.join();
        hidup.setDaemon(true);                     // sudah TERMINATED: tidak ditolak, tetapi juga tidak berarti apa-apa
        assertThat(hidup.isDaemon()).isTrue();
    }

    @Test
    void finallyThreadDaemonTidakDijalankanSaatJvmKeluar() throws Exception {
        UjiThread.Hasil hasil = UjiThread.jvmAnak(List.of(), DemoDaemon.class);
        System.out.print(hasil.keluaran());
        assertThat(hasil.kodeKeluar()).isZero();
        assertThat(hasil.keluaran())
                .contains("daemon: mulai kirim laporan harian", "main: selesai", "hook: tutup koneksi laporan")
                .doesNotContain("daemon: finally dijalankan", "daemon: diinterupsi", "daemon: laporan terkirim");
    }

    @Test
    void virtualThreadSelaluDaemonPrioritasTetapTanpaNama() throws InterruptedException {
        Thread vt = Thread.ofVirtual().unstarted(() -> { });
        assertThat(vt.getName()).isEmpty();
        assertThatThrownBy(() -> vt.setDaemon(false))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not legal for virtual threads");
        vt.setPriority(Thread.MAX_PRIORITY);                                 // diabaikan
        assertThat(vt.getPriority()).isEqualTo(Thread.NORM_PRIORITY);

        AtomicReference<String> diDalam = new AtomicReference<>();
        Thread transfer = Thread.ofVirtual().name("transfer-", 1).start(() -> {
            try {
                Thread.sleep(Duration.ofMillis(10));                         // overload Duration sejak JDK 19
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            diDalam.set(Thread.currentThread().toString());
        });
        transfer.join();
        assertThat(diDalam.get()).contains(",transfer-1]/runnable@ForkJoinPool-");   // terlihat carrier-nya
        assertThat(transfer.toString()).endsWith("/terminated");
    }
}`),
    java('labs/java-backend/roadmap/.../konteks/DemoDaemon.java', `package id.playbook.roadmap.konteks;

/**
 * Dijalankan di JVM terpisah. JVM keluar begitu thread non-daemon terakhir (main) selesai:
 * thread daemon dihentikan di tempat, tanpa interrupt dan tanpa menjalankan blok finally-nya.
 */
public final class DemoDaemon {

    public static void main(String[] args) throws InterruptedException {
        Runtime.getRuntime().addShutdownHook(new Thread(() -> System.out.println("hook: tutup koneksi laporan")));
        Thread pengirimLaporan = new Thread(() -> {
            try {
                System.out.println("daemon: mulai kirim laporan harian");
                Thread.sleep(5_000);
                System.out.println("daemon: laporan terkirim");
            } catch (InterruptedException e) {
                System.out.println("daemon: diinterupsi");
            } finally {
                System.out.println("daemon: finally dijalankan");
            }
        });
        pengirimLaporan.setDaemon(true);
        pengirimLaporan.start();
        Thread.sleep(200);
        System.out.println("main: selesai");
    }

    private DemoDaemon() {
    }
}`),
    table(['Fakta', 'Hasil di OpenJDK 21.0.2', 'Catatan'], [
      ['ID thread main', '1 (diamati)', 'Buku (JDK 25) mencetak 3; jangan menulis kode yang bergantung pada nilai ID'],
      ['`getId()`', 'Deprecated sejak 19, tidak final', 'Subclass bisa menimpanya; pakai `threadId()` yang final'],
      ['`stop()` dan `suspend()`', 'UnsupportedOperationException', 'Sejak JDK 20; hentikan thread dengan interrupt'],
      ['IllegalThreadStateException', 'Turunan IllegalArgumentException', 'Dilempar start() kedua kali dan setDaemon() saat thread hidup'],
      ['setDaemon() setelah thread selesai', 'Tidak ditolak', 'Hanya ditolak selama thread hidup'],
      ['Thread sistem', 'Reference Handler (prioritas 10), Finalizer, Signal Dispatcher, Common-Cleaner; semuanya daemon', 'Thread compiler JIT dan GC tidak muncul di Thread.getAllStackTraces()'],
      ['JVM keluar', 'Saat thread non-daemon terakhir selesai; daemon dihentikan tanpa interrupt dan tanpa finally', 'Shutdown hook tetap jalan; tempat yang tepat untuk menutup sumber daya'],
      ['Virtual thread', 'Selalu daemon (setDaemon(false) ditolak), prioritas tetap 5, nama kosong bila tidak diberi', 'toString saat berjalan menampilkan carrier-nya, misalnya `VirtualThread[#28]/runnable@ForkJoinPool-1-worker-1`'],
      ['`Thread.sleep(Duration)`', 'Tersedia', 'Sejak JDK 19'],
    ]),
    paragraph('Output DemoDaemon di test hanya tiga baris: "daemon: mulai kirim laporan harian", "main: selesai", dan "hook: tutup koneksi laporan". Baris dari finally milik thread daemon tidak pernah muncul. Pekerjaan yang harus tuntas (menulis jurnal, mengirim laporan) jangan diberikan ke thread daemon.'),
    heading('execute vs submit, invokeAll vs invokeAny'),
    java('labs/java-backend/roadmap/.../konteks/ExecutorProduksiTest.java', `package id.playbook.roadmap.konteks;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(60)
class ExecutorProduksiTest {

    @Test
    void submitMenyimpanExceptionExecuteMemanggilHandlerDanMenggantiWorker() throws Exception {
        List<String> tertangkap = new CopyOnWriteArrayList<>();
        CountDownLatch handlerDipanggil = new CountDownLatch(1);
        ThreadFactory pabrik = Thread.ofPlatform().name("kerja-", 1)
                .uncaughtExceptionHandler((t, e) -> {
                    tertangkap.add(t.getName() + ": " + e.getMessage());
                    handlerDipanggil.countDown();
                })
                .factory();
        ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.MILLISECONDS, new LinkedBlockingQueue<>(), pabrik);
        try {
            Callable<String> namaThread = () -> Thread.currentThread().getName();
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-1");

            Future<?> viaSubmit = pool.submit(() -> {
                throw new IllegalStateException("kurs tidak tersedia");
            });
            assertThatThrownBy(viaSubmit::get).isInstanceOf(ExecutionException.class)
                    .hasRootCauseMessage("kurs tidak tersedia");
            assertThat(tertangkap).isEmpty();                                   // handler tidak pernah dipanggil
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-1");    // worker yang sama tetap hidup

            pool.execute(() -> {
                throw new IllegalStateException("callback gagal");
            });
            assertThat(handlerDipanggil.await(5, TimeUnit.SECONDS)).isTrue();
            assertThat(tertangkap).containsExactly("kerja-1: callback gagal");
            assertThat(pool.submit(namaThread).get()).isEqualTo("kerja-2");    // worker lama mati, diganti thread baru
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void invokeAllMenungguSemuaInvokeAnyMengambilYangPertamaBerhasil() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(3);
        try {
            List<Callable<String>> kurs = List.of(
                    () -> {
                        Thread.sleep(50);
                        return "kurs BI";
                    },
                    () -> {
                        throw new IllegalStateException("bank A gangguan");
                    },
                    () -> "kurs bank B");
            List<Future<String>> semua = pool.invokeAll(kurs);
            assertThat(semua).allMatch(Future::isDone);                        // invokeAll kembali setelah semua selesai
            assertThat(semua.get(0).get()).isEqualTo("kurs BI");
            assertThatThrownBy(() -> semua.get(1).get()).isInstanceOf(ExecutionException.class);

            CountDownLatch lambatMulai = new CountDownLatch(1);
            AtomicBoolean lambatDiinterupsi = new AtomicBoolean();
            CountDownLatch lambatBerhenti = new CountDownLatch(1);
            List<Callable<String>> balapan = List.of(
                    () -> {
                        throw new IllegalStateException("bank A gangguan");
                    },
                    () -> {
                        lambatMulai.countDown();
                        try {
                            Thread.sleep(10_000);
                            return "kurs bank C";
                        } catch (InterruptedException e) {
                            lambatDiinterupsi.set(true);
                            throw e;
                        } finally {
                            lambatBerhenti.countDown();
                        }
                    },
                    () -> {
                        lambatMulai.await();
                        return "kurs bank B";
                    });
            assertThat(pool.invokeAny(balapan)).isEqualTo("kurs bank B");     // yang gagal dilewati
            tunggu(lambatBerhenti);
            assertThat(lambatDiinterupsi).isTrue();                            // sisanya dibatalkan dengan interrupt
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void cancelCompletableFutureTidakMenginterupsiTugas() throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            CountDownLatch mulai = new CountDownLatch(1);
            CountDownLatch selesai = new CountDownLatch(1);
            AtomicBoolean diinterupsi = new AtomicBoolean();
            CompletableFuture<String> mutasi = CompletableFuture.supplyAsync(() -> {
                mulai.countDown();
                try {
                    Thread.sleep(300);
                } catch (InterruptedException e) {
                    diinterupsi.set(true);
                }
                selesai.countDown();
                return "mutasi";
            }, pool);
            tunggu(mulai);
            assertThat(mutasi.cancel(true)).isTrue();
            assertThat(mutasi.isCancelled()).isTrue();
            assertThat(mutasi.isCompletedExceptionally()).isTrue();
            tunggu(selesai);                                                    // tugas tetap berjalan sampai habis
            assertThat(diinterupsi).isFalse();                                  // argumen true diabaikan
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void completeOnTimeoutMemberiCadanganTetapiTugasAsliTetapBerjalan() throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            CountDownLatch tugasAsliSelesai = new CountDownLatch(1);
            CompletableFuture<String> skor = CompletableFuture.supplyAsync(() -> {
                try {
                    Thread.sleep(300);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                tugasAsliSelesai.countDown();
                return "skor dari biro kredit";
            }, pool).completeOnTimeout("skor cadangan", 50, TimeUnit.MILLISECONDS);
            assertThat(skor.get()).isEqualTo("skor cadangan");
            assertThat(tugasAsliSelesai.getCount()).isEqualTo(1);              // belum selesai saat cadangan dipakai
            tunggu(tugasAsliSelesai);                                           // tetap menghabiskan thread pool
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void whenCompleteMengamatiHandleMemulihkanAllOfMenunggu() {
        List<String> log = new CopyOnWriteArrayList<>();
        CompletableFuture<Integer> saldo = CompletableFuture.completedFuture(1_000_000);
        CompletableFuture<Integer> poin = CompletableFuture.failedFuture(new IllegalStateException("layanan poin mati"));

        CompletableFuture<Integer> dicatat = poin.whenComplete((nilai, galat) -> log.add("poin gagal: " + galat.getMessage()));
        assertThatThrownBy(dicatat::join).isInstanceOf(CompletionException.class).hasRootCauseMessage("layanan poin mati");
        assertThat(log).containsExactly("poin gagal: layanan poin mati");    // dicatat, tetapi tetap gagal

        CompletableFuture<Integer> poinAman = poin.handle((nilai, galat) -> galat == null ? nilai : 0);
        int total = CompletableFuture.allOf(saldo, poinAman).thenApply(v -> saldo.join() + poinAman.join()).join();
        assertThat(total).isEqualTo(1_000_000);
        assertThatThrownBy(CompletableFuture.allOf(saldo, poin)::join).isInstanceOf(CompletionException.class);
    }

    @Test
    void duaCpuMembuatSupplyAsyncMemakaiThreadBaruPerTugas() throws Exception {
        UjiThread.Hasil duaCpu = UjiThread.jvmAnak(List.of("-XX:ActiveProcessorCount=2"), DemoCommonPool.class);
        UjiThread.Hasil delapanCpu = UjiThread.jvmAnak(List.of("-XX:ActiveProcessorCount=8"), DemoCommonPool.class);
        System.out.print(duaCpu.keluaran());
        System.out.print(delapanCpu.keluaran());
        assertThat(duaCpu.keluaran()).contains("cpu=2 paralelisme=1");
        assertThat(duaCpu.keluaran().lines().filter(b -> b.startsWith("supplyAsync di Thread-") && b.endsWith("daemon=false")))
                .hasSize(3).doesNotHaveDuplicates();                            // tiga thread baru, bukan daemon
        assertThat(delapanCpu.keluaran()).contains("cpu=8 paralelisme=7");
        assertThat(delapanCpu.keluaran()).contains("supplyAsync di ForkJoinPool.commonPool-worker-");
    }
}`),
    table(['API', 'Exception dari tugas', 'Thread pool'], [
      ['`submit()`', 'Disimpan di Future; baru terlihat sebagai ExecutionException saat get()', 'Worker yang sama tetap hidup'],
      ['`execute()`', 'Lolos ke UncaughtExceptionHandler milik thread (di sini dipasang lewat ThreadFactory)', 'Worker mati dan diganti thread baru (kerja-1 menjadi kerja-2)'],
      ['`invokeAll()`', 'Setiap Future menyimpan hasil atau exception-nya', 'Kembali setelah semua tugas selesai'],
      ['`invokeAny()`', 'Tugas yang gagal dilewati; ExecutionException hanya bila semuanya gagal', 'Kembali dengan hasil sukses pertama; sisanya dibatalkan dengan interrupt'],
    ]),
    paragraph('Pelajarannya untuk sistem pembayaran: tugas lewat execute() tanpa handler hanya mencetak stack trace ke stderr, dan tugas lewat submit() yang Future-nya tidak pernah di-get() menelan exception sepenuhnya. Pasang UncaughtExceptionHandler lewat ThreadFactory, atau tangkap dan catat exception di dalam tugas.'),
    heading('CompletableFuture: yang tidak dilakukan cancel dan timeout'),
    paragraph('Setelah cancel(true), CompletableFuture langsung berstatus dibatalkan, tetapi tugasnya tetap tidur 300 ms sampai selesai: argumen mayInterruptIfRunning diabaikan karena CompletableFuture tidak tahu thread mana yang menjalankannya. Bandingkan dengan Future dari ExecutorService yang memang menginterupsi tugasnya (FutureTest di [Thread Pool](#java.jr-thread-pool-pembayaran)). Begitu juga completeOnTimeout dan orTimeout: pemanggil mendapat nilai cadangan atau TimeoutException, tetapi tugas asli tetap memakai thread pool sampai selesai. Pasang juga timeout di klien HTTP atau JDBC-nya.'),
    table(['Method', 'Saat tahap sebelumnya gagal'], [
      ['`whenComplete`', 'Melihat exception (untuk log atau metrik); hasilnya tetap gagal'],
      ['`handle`', 'Melihat hasil atau exception lalu mengembalikan nilai baru (memulihkan)'],
      ['`exceptionally`', 'Dipanggil hanya saat gagal; mengembalikan nilai pengganti'],
      ['`allOf`', 'Selesai setelah semua selesai, gagal bila salah satunya gagal, dan tidak membawa hasil gabungan (ambil dengan join() masing-masing)'],
    ]),
    heading('Common pool di mesin 2 CPU'),
    java('labs/java-backend/roadmap/.../konteks/DemoCommonPool.java', `package id.playbook.roadmap.konteks;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ForkJoinPool;

/**
 * Dijalankan di JVM terpisah dengan -XX:ActiveProcessorCount tertentu.
 * supplyAsync tanpa executor memakai common pool hanya bila paralelismenya lebih dari 1;
 * bila tidak, setiap tugas mendapat thread baru.
 */
public final class DemoCommonPool {

    public static void main(String[] args) {
        System.out.println("cpu=" + Runtime.getRuntime().availableProcessors()
                + " paralelisme=" + ForkJoinPool.getCommonPoolParallelism());
        for (int i = 0; i < 3; i++) {
            Thread pelaksana = CompletableFuture.supplyAsync(Thread::currentThread).join();
            System.out.println("supplyAsync di " + pelaksana.getName() + " daemon=" + pelaksana.isDaemon());
        }
    }

    private DemoCommonPool() {
    }
}`),
    keluaran('Output test duaCpuMembuatSupplyAsyncMemakaiThreadBaruPerTugas (OpenJDK 21.0.2)', `cpu=2 paralelisme=1
supplyAsync di Thread-0 daemon=false
supplyAsync di Thread-1 daemon=false
supplyAsync di Thread-2 daemon=false
cpu=8 paralelisme=7
supplyAsync di ForkJoinPool.commonPool-worker-1 daemon=true
supplyAsync di ForkJoinPool.commonPool-worker-1 daemon=true
supplyAsync di ForkJoinPool.commonPool-worker-1 daemon=true`),
    paragraph('Paralelisme common pool bawaan adalah jumlah CPU dikurangi satu. Bila hasilnya 1, misalnya di container 2 CPU yang umum di Kubernetes, CompletableFuture tidak memakai common pool sama sekali: setiap supplyAsync atau runAsync tanpa executor membuat thread baru yang bukan daemon. Lonjakan permintaan menjadi lonjakan thread. Selalu berikan executor eksplisit yang terbatas untuk pekerjaan I/O.'),
    heading('ThreadLocal, InheritableThreadLocal, dan konteks ala MDC'),
    java('labs/java-backend/roadmap/.../konteks/KonteksJejak.java', `package id.playbook.roadmap.konteks;

import java.util.function.Supplier;

/**
 * Pengganti kecil MDC: ID jejak transaksi disimpan di ThreadLocal milik thread yang sedang melayani.
 * Nilainya tidak ikut pindah ke thread lain, jadi bawa() menyalinnya ke tugas lalu membersihkannya
 * (pola yang sama dengan TaskDecorator di Spring).
 */
public final class KonteksJejak {

    private static final ThreadLocal<String> ID_JEJAK = new ThreadLocal<>();

    public static void pasang(String idJejak) {
        ID_JEJAK.set(idJejak);
    }

    public static String sekarang() {
        return ID_JEJAK.get();
    }

    public static void hapus() {
        ID_JEJAK.remove();
    }

    /** Bungkus tugas agar membawa ID jejak milik thread pengirim (dibaca saat tugas dibuat). */
    public static Runnable bawa(Runnable tugas) {
        String milikPengirim = ID_JEJAK.get();
        return () -> {
            String sebelumnya = ID_JEJAK.get();
            ID_JEJAK.set(milikPengirim);
            try {
                tugas.run();
            } finally {
                pulihkan(sebelumnya);              // thread pool tidak boleh membawa sisa ke tugas berikutnya
            }
        };
    }

    /** Versi untuk CompletableFuture.supplyAsync. */
    public static <T> Supplier<T> bawaHasil(Supplier<T> tugas) {
        String milikPengirim = ID_JEJAK.get();
        return () -> {
            String sebelumnya = ID_JEJAK.get();
            ID_JEJAK.set(milikPengirim);
            try {
                return tugas.get();
            } finally {
                pulihkan(sebelumnya);
            }
        };
    }

    private static void pulihkan(String sebelumnya) {
        if (sebelumnya == null) {
            ID_JEJAK.remove();
        } else {
            ID_JEJAK.set(sebelumnya);
        }
    }

    private KonteksJejak() {
    }
}`),
    java('labs/java-backend/roadmap/.../konteks/ThreadLocalPoolTest.java', `package id.playbook.roadmap.konteks;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class ThreadLocalPoolTest {

    private final ExecutorService pool = Executors.newSingleThreadExecutor();

    @AfterEach
    void tutup() {
        pool.shutdownNow();
        KonteksJejak.hapus();
    }

    @Test
    void threadLocalTanpaHapusBocorKeTugasBerikutnya() throws Exception {
        pool.submit(() -> KonteksJejak.pasang("TRX-001")).get();             // tugas nasabah A lupa hapus()
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isEqualTo("TRX-001");   // tugas nasabah B melihatnya
    }

    @Test
    void inheritableThreadLocalHanyaDisalinSaatThreadDibuat() throws Exception {
        InheritableThreadLocal<String> cabang = new InheritableThreadLocal<>();
        cabang.set("JKT-01");
        try {
            assertThat(pool.submit(cabang::get).get()).isEqualTo("JKT-01");    // thread pool dibuat di sini, menyalin nilai
            cabang.set("SBY-02");
            assertThat(pool.submit(cabang::get).get()).isEqualTo("JKT-01");    // basi: thread pool tidak dibuat ulang
        } finally {
            cabang.remove();
        }
    }

    @Test
    void konteksDibawaEksplisitLaluDibersihkan() throws Exception {
        KonteksJejak.pasang("TRX-777");
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isNull();       // ThreadLocal tidak ikut pindah thread

        AtomicReference<String> terlihat = new AtomicReference<>();
        pool.submit(KonteksJejak.bawa(() -> terlihat.set(KonteksJejak.sekarang()))).get();
        assertThat(terlihat).hasValue("TRX-777");
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isNull();       // dibersihkan setelah tugas

        String dariAsync = CompletableFuture.supplyAsync(KonteksJejak.bawaHasil(KonteksJejak::sekarang), pool).join();
        assertThat(dariAsync).isEqualTo("TRX-777");
    }
}`),
    paragraph('Tiga hal dibuktikan. Pertama, thread pool memakai ulang thread, jadi ThreadLocal yang tidak dihapus bocor ke tugas nasabah lain. Kedua, InheritableThreadLocal hanya disalin saat thread dibuat, sehingga di thread pool nilainya basi. Ketiga, konteks harus dibawa eksplisit: baca di thread pengirim saat tugas dibuat, pasang di thread pelaksana, lalu bersihkan di finally. Di Spring, pola ini dipasang sebagai TaskDecorator yang menyalin MDC (`MDC.getCopyOfContextMap()`) ke executor milik @Async; lihat [Spring Async](#java.spring-async).'),
    callout('warn', 'ThreadLocal dan virtual thread', 'Setiap virtual thread punya salinan ThreadLocal sendiri. Pola "cache objek mahal per thread" (formatter atau buffer di ThreadLocal) masuk akal untuk pool 200 thread, tetapi menjadi jutaan salinan bila setiap tugas mendapat virtual thread. ScopedValue dirancang sebagai pengganti untuk konteks yang hanya dibaca; di JDK 21 masih preview, dan menurut buku sudah final di JDK 25 (belum diuji di sini).'),
    ...quiz([
      ['JR-101', 'Tugas yang dikirim lewat submit() melempar exception dan Future-nya tidak pernah di-get(). Apa yang terlihat di log?', 'Tidak ada apa-apa: exception disimpan di Future dan baru muncul sebagai ExecutionException saat get(). Dengan execute(), exception lolos ke UncaughtExceptionHandler (bawaannya mencetak ke stderr) dan worker diganti thread baru. Catat exception di dalam tugas atau periksa Future-nya.'],
      ['JR-102', 'Apa beda invokeAll dan invokeAny?', 'invokeAll menunggu semua tugas selesai lalu mengembalikan daftar Future yang masing-masing berisi hasil atau exception. invokeAny mengembalikan hasil tugas pertama yang berhasil, melewati yang gagal, lalu membatalkan sisanya dengan interrupt; ia melempar ExecutionException hanya bila semuanya gagal.'],
      ['JR-103', 'Setelah `future.cancel(true)` pada CompletableFuture, apakah panggilan ke biro kredit di dalam supplyAsync berhenti?', 'Tidak. CompletableFuture tidak terikat pada thread pelaksananya, jadi argumen true diabaikan: future langsung berstatus dibatalkan, tetapi tugasnya berjalan sampai selesai. Hal yang sama berlaku untuk orTimeout dan completeOnTimeout. Pasang timeout di klien HTTP atau JDBC-nya sendiri.'],
      ['JR-104', 'Layanan berjalan di container 2 CPU dan memakai supplyAsync tanpa executor. Apa akibatnya?', 'Paralelisme common pool = 2 − 1 = 1, sehingga CompletableFuture tidak memakai common pool dan membuat thread baru (non-daemon) untuk setiap tugas async. Lonjakan permintaan menjadi lonjakan thread. Berikan executor eksplisit yang terbatas.'],
      ['JR-105', 'Mengapa ID jejak (trace ID) di log hilang saat pekerjaan dikirim ke thread pool, dan bagaimana memperbaikinya?', 'ID itu disimpan di ThreadLocal (seperti MDC) milik thread pengirim, sedangkan thread pool punya ThreadLocal sendiri. Salin nilainya saat tugas dibuat, pasang di thread pelaksana sebelum tugas berjalan, lalu hapus di finally (TaskDecorator di Spring). InheritableThreadLocal tidak menolong karena hanya disalin saat thread pool membuat thread.'],
      ['JR-106', 'Thread daemon sedang menulis laporan dan punya blok finally yang menutup koneksi. Apa yang terjadi saat main selesai?', 'JVM keluar karena tidak ada lagi thread non-daemon; thread daemon dihentikan di tempat tanpa interrupt, dan finally-nya tidak dijalankan. Jangan berikan pekerjaan yang harus tuntas ke thread daemon; tutup sumber daya lewat shutdown hook atau shutdown executor yang teratur.'],
    ]),
    ...practice('jr-executor-konteks', [
      'Jalankan `mvn test -Dtest=\'id.playbook.roadmap.konteks.*Test\'` (JDK 21): 15 test hijau.',
      'Periksa jumlah CPU yang dilihat JVM di container produksimu (`Runtime.getRuntime().availableProcessors()`), lalu cari supplyAsync atau runAsync tanpa executor di kode.',
      'Pasang pembawa konteks seperti KonteksJejak ke executor @Async lewat TaskDecorator, lalu buktikan ID jejak muncul di log thread pool.',
    ]),
    references(
      ['ExecutorService (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html'],
      ['CompletableFuture (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html'],
      ['ForkJoinPool dan common pool (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html'],
      ['Thread (Java 21)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html'],
      ['JEP 444: Virtual Threads', 'https://openjdk.org/jeps/444'],
    ),
  ],
};

/** Urutan sesuai bab buku; disisipkan berantai setelah jr-concurrency-lanjutan. */
export const javaMultithreadingModules: Omit<Module, 'code'>[] = [jmm, monitor, waitLock, casAba, executorKonteks];
