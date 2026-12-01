package id.playbook.roadmap.konkuren;

import java.util.concurrent.RecursiveTask;

/** Divide and conquer di ForkJoinPool: pecah sampai di bawah ambang, kerjakan berurutan, lalu gabungkan. */
public class JumlahMutasi extends RecursiveTask<Long> {

    static final int AMBANG = 10_000;

    private final long[] nominal;
    private final int dari;
    private final int sampai;

    public JumlahMutasi(long[] nominal) {
        this(nominal, 0, nominal.length);
    }

    private JumlahMutasi(long[] nominal, int dari, int sampai) {
        this.nominal = nominal;
        this.dari = dari;
        this.sampai = sampai;
    }

    @Override
    protected Long compute() {
        if (sampai - dari <= AMBANG) {
            long total = 0;
            for (int i = dari; i < sampai; i++) total += nominal[i];
            return total;
        }
        int tengah = (dari + sampai) >>> 1;
        JumlahMutasi kiri = new JumlahMutasi(nominal, dari, tengah);
        JumlahMutasi kanan = new JumlahMutasi(nominal, tengah, sampai);
        kiri.fork();                         // masuk antrean thread ini; thread lain yang menganggur bisa mencurinya
        long hasilKanan = kanan.compute();   // kerjakan separuh lain sendiri, jangan fork keduanya lalu menunggu
        return hasilKanan + kiri.join();
    }
}
