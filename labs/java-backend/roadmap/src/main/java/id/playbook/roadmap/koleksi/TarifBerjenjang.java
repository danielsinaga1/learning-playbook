package id.playbook.roadmap.koleksi;

import java.math.BigDecimal;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;

/** Biaya berjenjang berdasarkan nominal (angka contoh): cari ambang terbesar yang <= nominal dengan floorEntry. */
public final class TarifBerjenjang {

    private final NavigableMap<BigDecimal, BigDecimal> biayaPerAmbang = new TreeMap<>();

    public TarifBerjenjang tambahAmbang(String mulaiDari, String biaya) {
        biayaPerAmbang.put(new BigDecimal(mulaiDari), new BigDecimal(biaya));
        return this;
    }

    public BigDecimal biaya(BigDecimal nominal) {
        Map.Entry<BigDecimal, BigDecimal> jenjang = biayaPerAmbang.floorEntry(nominal);   // O(log n)
        if (jenjang == null) throw new IllegalArgumentException("nominal di bawah ambang terendah: " + nominal);
        return jenjang.getValue();
    }

    /** Ambang berikutnya di atas nominal (untuk pesan "transfer di atas X kena biaya Y"). */
    public BigDecimal ambangBerikutnya(BigDecimal nominal) {
        return biayaPerAmbang.higherKey(nominal);     // null bila sudah jenjang tertinggi
    }
}
