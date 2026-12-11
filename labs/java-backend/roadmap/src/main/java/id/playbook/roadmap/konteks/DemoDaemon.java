package id.playbook.roadmap.konteks;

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
}
