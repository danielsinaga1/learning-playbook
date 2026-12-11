package id.playbook.roadmap.monitor;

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
        String bytecode = keluar.toString().replace("\r\n", "\n");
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
        long dipin = angka(hasil.keluaran(), "synchronized ms=(\\d+)");
        long bebas = angka(hasil.keluaran(), "ReentrantLock ms=(\\d+)");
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
        assertThat(hasil.keluaran()).containsPattern("DemoPinning\\.lambda\\S*\\(DemoPinning\\.java:\\d+\\) <== monitors:1");
    }

    private static String bagianMethod(String bytecode, String penanda) {
        int awal = bytecode.indexOf(penanda);
        assertThat(awal).as("method " + penanda).isNotNegative();
        int akhir = bytecode.indexOf("\n\n", awal);
        return bytecode.substring(awal, akhir < 0 ? bytecode.length() : akhir);
    }

    private static int hitung(String teks, String kata) {
        Matcher m = Pattern.compile("\\b" + kata + "\\b").matcher(teks);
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
}
