package id.playbook.roadmap.oop;

import java.math.BigDecimal;
import java.util.concurrent.atomic.AtomicInteger;

/** Constructor chaining: semua jalur bermuara di satu konstruktor yang memvalidasi. */
public class Rekening {

    private static final AtomicInteger JUMLAH_DIBUAT = new AtomicInteger();   // static: satu untuk semua objek

    private final String nomor;
    private final BigDecimal saldo;
    private final String mataUang;

    public Rekening(String nomor) {
        this(nomor, BigDecimal.ZERO);                     // this(...) harus pernyataan pertama
    }

    public Rekening(String nomor, BigDecimal saldoAwal) {
        this(nomor, saldoAwal, "IDR");
    }

    public Rekening(String nomor, BigDecimal saldoAwal, String mataUang) {
        if (nomor == null || !nomor.matches("\\d{10}")) {
            throw new IllegalArgumentException("nomor rekening harus 10 digit: " + nomor);
        }
        if (saldoAwal.signum() < 0) {
            throw new IllegalArgumentException("saldo awal tidak boleh negatif");
        }
        this.nomor = nomor;
        this.saldo = saldoAwal;
        this.mataUang = mataUang;
        JUMLAH_DIBUAT.incrementAndGet();
    }

    /** Method static: milik class, tidak punya this, tidak bisa di-override (hanya bisa disembunyikan). */
    public static int jumlahDibuat() {
        return JUMLAH_DIBUAT.get();
    }

    public String nomor() { return nomor; }
    public BigDecimal saldo() { return saldo; }
    public String mataUang() { return mataUang; }
}
