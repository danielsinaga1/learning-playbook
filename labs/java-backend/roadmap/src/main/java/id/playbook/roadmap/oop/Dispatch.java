package id.playbook.roadmap.oop;

import java.io.FileNotFoundException;
import java.io.IOException;

/** Mana yang diputuskan saat kompilasi (overload, field, static) dan mana saat runtime (override). */
public final class Dispatch {

    private Dispatch() {
    }

    public static class Notifikasi {
        public String kode = "UMUM";

        public static String jenis() { return "notifikasi"; }

        public String kanal() { return "email"; }

        public String kirim(Object isi) { return "objek lewat " + kanal(); }

        public String kirim(String isi) { return "teks lewat " + kanal(); }
    }

    public static class NotifikasiSms extends Notifikasi {
        public String kode = "SMS";                          // field: menyembunyikan, bukan override

        public static String jenis() { return "sms"; }       // static: menyembunyikan, bukan override

        @Override
        public String kanal() { return "sms"; }

        @Override
        public String kirim(Object isi) { return "SMS objek"; }
    }

    public static class Laporan {
        protected Object buat() throws IOException {
            return "laporan";
        }
    }

    public static class LaporanHarian extends Laporan {
        @Override
        public String buat() throws FileNotFoundException {  // return kovarian, akses diperluas, exception lebih sempit
            return "laporan harian";
        }
        // @Override protected Object buat() throws Exception     -> error: checked exception lebih luas
        // @Override Object buat()                                -> error: akses dipersempit
    }
}
