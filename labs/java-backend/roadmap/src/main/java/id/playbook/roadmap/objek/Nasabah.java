package id.playbook.roadmap.objek;

import java.util.ArrayList;
import java.util.List;

/** clone() bawaan menyalin field apa adanya (dangkal); copy constructor bisa menyalin dalam. */
public class Nasabah implements Cloneable {

    public static class Alamat {
        private String kota;

        public Alamat(String kota) { this.kota = kota; }
        public String kota() { return kota; }
        public void pindah(String kotaBaru) { this.kota = kotaBaru; }
    }

    private final String nama;
    private final List<String> rekening;
    private final Alamat alamat;

    public Nasabah(String nama, List<String> rekening, Alamat alamat) {
        this.nama = nama;
        this.rekening = new ArrayList<>(rekening);
        this.alamat = alamat;
    }

    /** Copy constructor: salinan dalam untuk setiap field yang mutable. */
    public Nasabah(Nasabah asal) {
        this.nama = asal.nama;                              // String immutable: aman dibagi
        this.rekening = new ArrayList<>(asal.rekening);    // list baru
        this.alamat = new Alamat(asal.alamat.kota());      // objek alamat baru
    }

    /** Object.clone(): salinan dangkal; list dan alamat dipakai bersama oleh asal dan salinan. */
    @Override
    public Nasabah clone() {
        try {
            return (Nasabah) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("tidak mungkin: class ini Cloneable", e);
        }
    }

    public List<String> rekening() { return rekening; }
    public Alamat alamat() { return alamat; }
    public String nama() { return nama; }
}
