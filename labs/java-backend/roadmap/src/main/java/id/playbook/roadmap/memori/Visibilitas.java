package id.playbook.roadmap.memori;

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
}
