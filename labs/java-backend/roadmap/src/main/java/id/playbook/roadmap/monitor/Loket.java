package id.playbook.roadmap.monitor;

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
}
