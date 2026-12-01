package id.playbook.kanal.va;

import id.playbook.kanal.KanalPembayaran;

import java.math.BigDecimal;

/** Biaya tetap per transaksi (angka contoh). */
public class KanalVirtualAccount implements KanalPembayaran {

    @Override
    public String kode() {
        return "VA";
    }

    @Override
    public BigDecimal biaya(BigDecimal nominal) {
        return new BigDecimal("4000");
    }
}
