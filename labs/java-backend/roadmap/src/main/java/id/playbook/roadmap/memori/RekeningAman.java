package id.playbook.roadmap.memori;

/** Versi aman: cek dan ubah berada dalam satu bagian kritis yang dijaga monitor yang sama. */
public class RekeningAman {

    private long saldo;

    public RekeningAman(long saldoAwal) {
        this.saldo = saldoAwal;
    }

    public synchronized void setor(long jumlah, Runnable jeda) {
        long lama = saldo;
        jeda.run();
        saldo = lama + jumlah;
    }

    public synchronized boolean tarik(long jumlah, Runnable jeda) {
        if (saldo < jumlah) {
            return false;
        }
        jeda.run();
        saldo -= jumlah;
        return true;
    }

    public synchronized long saldo() {
        return saldo;
    }
}
