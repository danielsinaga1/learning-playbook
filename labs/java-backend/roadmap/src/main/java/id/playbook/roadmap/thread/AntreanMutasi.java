package id.playbook.roadmap.thread;

/** Antrean terbatas dengan wait/notifyAll: versi manual dari ArrayBlockingQueue, untuk memahami mekanismenya. */
public final class AntreanMutasi<T> {

    private final Object[] isi;
    private int kepala;
    private int ekor;
    private int jumlah;

    public AntreanMutasi(int kapasitas) {
        this.isi = new Object[kapasitas];
    }

    public synchronized void taruh(T item) throws InterruptedException {
        while (jumlah == isi.length) {   // WHILE, bukan if: bangun bisa palsu (spurious) atau kondisinya sudah berubah lagi
            wait();                       // melepas monitor this lalu tidur sampai di-notify
        }
        isi[ekor] = item;
        ekor = (ekor + 1) % isi.length;
        jumlah++;
        notifyAll();                      // notifyAll: produsen dan konsumen menunggu di monitor yang sama
    }

    @SuppressWarnings("unchecked")
    public synchronized T ambil() throws InterruptedException {
        while (jumlah == 0) {
            wait();
        }
        T item = (T) isi[kepala];
        isi[kepala] = null;
        kepala = (kepala + 1) % isi.length;
        jumlah--;
        notifyAll();
        return item;
    }
}
