package id.playbook.kanal.qris;

import id.playbook.kanal.KanalPembayaran;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Biaya persentase dari nominal (angka contoh). Paket ini tidak di-export: hanya bisa dipakai lewat interface. */
public class KanalQris implements KanalPembayaran {

    @Override
    public String kode() {
        return "QRIS";
    }

    @Override
    public BigDecimal biaya(BigDecimal nominal) {
        return nominal.multiply(new BigDecimal("0.003")).setScale(2, RoundingMode.HALF_EVEN);
    }
}
