package id.playbook.roadmap.kunci;

/** Kotak serah-terima mutasi antara produsen (penerima notifikasi bank) dan konsumen (pemroses jurnal). */
public interface Kotak {

    void taruh(long mutasi) throws InterruptedException;

    long ambil() throws InterruptedException;
}
