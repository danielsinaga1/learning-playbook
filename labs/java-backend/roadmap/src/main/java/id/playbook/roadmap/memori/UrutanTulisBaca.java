package id.playbook.roadmap.memori;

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
}
