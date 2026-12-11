package id.playbook.roadmap;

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
}
