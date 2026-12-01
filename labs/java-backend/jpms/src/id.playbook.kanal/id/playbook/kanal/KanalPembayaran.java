package id.playbook.kanal;

import java.math.BigDecimal;

/** Service Provider Interface: implementasinya ada di modul lain dan ditemukan lewat ServiceLoader. */
public interface KanalPembayaran {

    String kode();

    BigDecimal biaya(BigDecimal nominal);
}
