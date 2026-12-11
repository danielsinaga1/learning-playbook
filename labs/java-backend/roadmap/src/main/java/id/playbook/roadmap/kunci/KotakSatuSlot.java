package id.playbook.roadmap.kunci;

/**
 * Kotak berkapasitas satu yang dijaga monitor objek ini. Produsen dan konsumen menunggu di wait set yang sama,
 * jadi notify() bisa membangunkan thread yang sejenis (produsen membangunkan produsen) dan sinyalnya hilang.
 */
public final class KotakSatuSlot implements Kotak {

    private final boolean bangunkanSemua;
    private Long isi;

    public KotakSatuSlot(boolean bangunkanSemua) {
        this.bangunkanSemua = bangunkanSemua;
    }

    @Override
    public synchronized void taruh(long mutasi) throws InterruptedException {
        while (isi != null) {
            wait();
        }
        isi = mutasi;
        bangunkan();
    }

    @Override
    public synchronized long ambil() throws InterruptedException {
        while (isi == null) {
            wait();
        }
        long mutasi = isi;
        isi = null;
        bangunkan();
        return mutasi;
    }

    private void bangunkan() {
        if (bangunkanSemua) {
            notifyAll();
        } else {
            notify();       // satu thread acak dari wait set: belum tentu yang bisa maju
        }
    }
}
