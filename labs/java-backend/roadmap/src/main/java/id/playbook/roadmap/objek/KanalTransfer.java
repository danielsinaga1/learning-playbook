package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Enum dengan field, konstruktor, method, dan body per konstanta. Angka biaya, batas, dan jam operasional hanya contoh. */
public enum KanalTransfer {

    BI_FAST("BIFAST", "2500", "250000000") {
        @Override
        public boolean buka(LocalTime jam) {
            return true;                                    // contoh: 24 jam
        }
    },
    SKN("SKN", "2900", "1000000000") {
        @Override
        public boolean buka(LocalTime jam) {
            return jam.isBefore(LocalTime.of(15, 0));      // contoh: cut-off 15.00
        }
    },
    RTGS("RTGS", "25000", null) {
        @Override
        public boolean buka(LocalTime jam) {
            return !jam.isBefore(LocalTime.of(8, 0)) && jam.isBefore(LocalTime.of(16, 30));
        }
    };

    private static final Map<String, KanalTransfer> PER_KODE =
            Arrays.stream(values()).collect(Collectors.toUnmodifiableMap(k -> k.kode, Function.identity()));

    private final String kode;
    private final BigDecimal biaya;
    private final BigDecimal batasMaks;      // null = tanpa batas atas

    KanalTransfer(String kode, String biaya, String batasMaks) {   // konstruktor enum selalu private
        this.kode = kode;
        this.biaya = new BigDecimal(biaya);
        this.batasMaks = batasMaks == null ? null : new BigDecimal(batasMaks);
    }

    public abstract boolean buka(LocalTime jam);

    public boolean bisaKirim(BigDecimal nominal) {
        return batasMaks == null || nominal.compareTo(batasMaks) <= 0;
    }

    public BigDecimal biaya() {
        return biaya;
    }

    /** Kode dari sistem luar: jangan andalkan valueOf (peka huruf besar dan nama konstanta Java). */
    public static KanalTransfer dariKode(String kode) {
        KanalTransfer k = PER_KODE.get(kode);
        if (k == null) throw new IllegalArgumentException("kanal tidak dikenal: " + kode);
        return k;
    }
}
