package id.playbook.roadmap.oop;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

/** Inner class, local class, dan anonymous class dibandingkan dengan lambda. */
public class RekeningGiro {

    private final String nomor;
    private long saldo;
    private final List<Mutasi> mutasi = new ArrayList<>();

    public RekeningGiro(String nomor) {
        this.nomor = nomor;
    }

    /** Inner class (non-static): setiap Mutasi menyimpan referensi tersembunyi ke RekeningGiro pemiliknya. */
    public class Mutasi {
        private final long nominal;

        Mutasi(long nominal) {
            this.nominal = nominal;
        }

        public String keterangan() {
            return nomor + " +" + nominal + " saldo=" + saldo;   // membaca field objek luar
        }
    }

    public Mutasi setor(long nominal) {
        saldo += nominal;
        Mutasi m = new Mutasi(nominal);       // dari luar class: giro.new Mutasi(nominal)
        mutasi.add(m);
        return m;
    }

    public List<String> tandai(long batasBesar) {
        class Penanda {                        // local class: hanya ada di dalam method ini
            String tandai(Mutasi m) {
                return (m.nominal > batasBesar ? "BESAR " : "BIASA ") + m.nominal;   // batasBesar effectively final
            }
        }
        Penanda penanda = new Penanda();
        List<String> hasil = new ArrayList<>();
        for (Mutasi m : mutasi) hasil.add(penanda.tandai(m));
        return hasil;
    }

    public Supplier<String> lewatAnonim() {
        return new Supplier<>() {
            private int dipanggil;             // anonymous class boleh punya state sendiri

            @Override
            public String get() {
                dipanggil++;
                // this = objek anonim itu sendiri; objek luar harus ditulis RekeningGiro.this
                return "ke-" + dipanggil + " this anonim? " + getClass().isAnonymousClass() + " luar=" + RekeningGiro.this.nomor;
            }
        };
    }

    public Supplier<String> lewatLambda() {
        // lambda tidak membuat scope this baru: this = objek RekeningGiro
        return () -> "this anonim? " + getClass().isAnonymousClass() + " nomor=" + this.nomor;
    }
}
