package id.playbook.roadmap.jvm;

/**
 * Amati JIT: java -XX:+PrintCompilation -cp target/classes id.playbook.roadmap.jvm.PanasJit | findstr PanasJit
 * (Linux/macOS: | grep PanasJit). Tambahkan -XX:+PrintCodeCache untuk ringkasan code cache saat JVM berhenti.
 */
public class PanasJit {

    static long biayaAdmin(long nominal) {
        return nominal < 1_000_000 ? 0 : nominal / 1_000 + 2_500;    // method kecil yang sangat sering dipanggil
    }

    public static void main(String[] args) {
        long total = 0;
        for (long i = 0; i < 50_000_000L; i++) {
            total += biayaAdmin(i % 5_000_000);
        }
        System.out.println("total biaya=" + total);
    }
}
