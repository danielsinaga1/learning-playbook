package id.playbook.roadmap.io;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class SesiNasabah implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;   // tetapkan sendiri; nilai otomatis berubah bila class berubah

    public static int jumlahKonstruktor;               // static: bukan bagian dari state objek, tidak diserialisasi

    private final String idNasabah;
    private final transient String pin;                // transient: tidak ikut ditulis ke stream
    private final List<String> rekening;

    public SesiNasabah(String idNasabah, String pin, List<String> rekening) {
        jumlahKonstruktor++;
        this.idNasabah = idNasabah;
        this.pin = pin;
        this.rekening = new ArrayList<>(rekening);
    }

    public String idNasabah() { return idNasabah; }
    public String pin() { return pin; }
    public List<String> rekening() { return rekening; }

    /** Record diserialisasi lewat komponennya dan dibangun ulang lewat konstruktor kanonik (validasi ikut jalan). */
    public record TokenSesi(String id, Instant kedaluwarsa) implements Serializable {
        public static int jumlahKonstruktor;

        public TokenSesi {
            jumlahKonstruktor++;
            Objects.requireNonNull(id, "id");
            Objects.requireNonNull(kedaluwarsa, "kedaluwarsa");
        }
    }
}
