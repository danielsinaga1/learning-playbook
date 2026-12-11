package id.playbook.roadmap.memori;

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
}
