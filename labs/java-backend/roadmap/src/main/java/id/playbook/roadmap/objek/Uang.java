package id.playbook.roadmap.objek;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Currency;
import java.util.Objects;

/**
 * Value object immutable: class final, semua field private final, tanpa setter,
 * validasi di konstruktor, operasi mengembalikan objek baru.
 */
public final class Uang implements Comparable<Uang> {

    private final BigDecimal jumlah;
    private final Currency mataUang;

    private Uang(BigDecimal jumlah, Currency mataUang) {
        this.mataUang = Objects.requireNonNull(mataUang, "mataUang");
        // skala dinormalkan ke digit minor mata uang; lebih dari itu ditolak, tidak dibulatkan diam-diam
        this.jumlah = Objects.requireNonNull(jumlah, "jumlah")
                .setScale(mataUang.getDefaultFractionDigits(), RoundingMode.UNNECESSARY);
    }

    public static Uang of(String jumlah, String kodeMataUang) {
        return new Uang(new BigDecimal(jumlah), Currency.getInstance(kodeMataUang));
    }

    public static Uang rupiah(String jumlah) {
        return of(jumlah, "IDR");
    }

    public Uang tambah(Uang lain) {
        samaMataUang(lain);
        return new Uang(jumlah.add(lain.jumlah), mataUang);
    }

    public Uang kurang(Uang lain) {
        samaMataUang(lain);
        return new Uang(jumlah.subtract(lain.jumlah), mataUang);
    }

    public Uang kali(BigDecimal faktor, RoundingMode pembulatan) {
        BigDecimal hasil = jumlah.multiply(faktor).setScale(mataUang.getDefaultFractionDigits(), pembulatan);
        return new Uang(hasil, mataUang);
    }

    public boolean negatif() {
        return jumlah.signum() < 0;
    }

    private void samaMataUang(Uang lain) {
        if (!mataUang.equals(lain.mataUang)) {
            throw new IllegalArgumentException("mata uang berbeda: " + mataUang + " vs " + lain.mataUang);
        }
    }

    @Override
    public int compareTo(Uang lain) {
        samaMataUang(lain);
        return jumlah.compareTo(lain.jumlah);
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Uang u && jumlah.equals(u.jumlah) && mataUang.equals(u.mataUang);  // aman: skala sudah seragam
    }

    @Override
    public int hashCode() {
        return Objects.hash(jumlah, mataUang);
    }

    @Override
    public String toString() {
        return mataUang.getCurrencyCode() + " " + jumlah.toPlainString();
    }
}
