package id.playbook.es.transaksi;

import java.time.Instant;
import java.util.Objects;

/**
 * Kriteria pencarian mutasi. Semua field opsional kecuali rekening:
 * setiap pencarian selalu dibatasi ke satu rekening (isolasi data nasabah).
 */
public record KriteriaPencarian(String rekening, String kataKunci, String kanal, String status,
                                Long nominalMin, Long nominalMax, Instant dari, Instant sampai) {

    public KriteriaPencarian {
        Objects.requireNonNull(rekening, "rekening wajib diisi");
    }

    public static KriteriaPencarian untuk(String rekening) {
        return new KriteriaPencarian(rekening, null, null, null, null, null, null, null);
    }

    public KriteriaPencarian kataKunci(String nilai) {
        return new KriteriaPencarian(rekening, nilai, kanal, status, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian kanal(String nilai) {
        return new KriteriaPencarian(rekening, kataKunci, nilai, status, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian status(String nilai) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, nilai, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian nominal(Long min, Long max) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, status, min, max, dari, sampai);
    }

    /** Periode setengah terbuka [dari, sampai): batas akhir tidak ikut. */
    public KriteriaPencarian periode(Instant awal, Instant akhir) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, status, nominalMin, nominalMax, awal, akhir);
    }
}
