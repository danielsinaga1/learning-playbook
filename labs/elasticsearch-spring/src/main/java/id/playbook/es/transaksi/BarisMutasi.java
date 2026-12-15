package id.playbook.es.transaksi;

import java.time.Instant;

/** DTO respons API: kontrak API tidak ikut berubah kalau struktur dokumen index berubah. */
public record BarisMutasi(String id, String keterangan, String merchant, String kanal,
                          String status, long nominal, Instant waktu) {

    static BarisMutasi dari(Transaksi t) {
        return new BarisMutasi(t.id(), t.keterangan(), t.merchant(), t.kanal(),
                t.status(), t.nominal(), t.waktu());
    }
}
