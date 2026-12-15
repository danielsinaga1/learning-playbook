package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;

import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.document.Document;
import org.springframework.data.elasticsearch.core.index.Settings;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.core.query.UpdateQuery;

class PenyimpananTest extends UjiDenganElasticsearch {

    static final IndexCoordinates TANPA_REFRESH = IndexCoordinates.of("uji_tanpa_refresh");

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
        operations.indexOps(TANPA_REFRESH).delete();
    }

    @Test
    void saveLewatRepositoryLangsungBisaDicari() {
        transaksiRepository.save(baru("TRX-A11"));

        // SimpleElasticsearchRepository memanggil refresh setelah save bila RefreshPolicy tidak diatur
        assertThat(operations.count(milikAndi(), Transaksi.class)).isEqualTo(11);
    }

    @Test
    void saveLewatOperationsBelumTerlihatOlehSearchSampaiRefresh() {
        IndexOperations index = operations.indexOps(TANPA_REFRESH);
        Settings settings = index.createSettings(Transaksi.class).flatten();   // termasuk normalizer
        settings.put("index.refresh_interval", "-1");                           // refresh otomatis mati
        index.create(settings, index.createMapping(Transaksi.class));

        operations.save(baru("TRX-A11"), TANPA_REFRESH);

        assertThat(operations.count(milikAndi(), TANPA_REFRESH)).isZero();                       // search: near-real-time
        assertThat(operations.get("TRX-A11", Transaksi.class, TANPA_REFRESH)).isNotNull();       // GET by id: real-time
        index.refresh();
        assertThat(operations.count(milikAndi(), TANPA_REFRESH)).isEqualTo(1);
    }

    @Test
    void saveDenganIdYangSamaMenggantiSeluruhDokumen() {
        Transaksi lama = transaksiRepository.findById("TRX-A09").orElseThrow();

        transaksiRepository.save(new Transaksi(lama.id(), lama.rekening(), null, null, lama.kanal(),
                "BERHASIL", lama.nominal(), lama.waktu()));

        Transaksi sekarang = transaksiRepository.findById("TRX-A09").orElseThrow();
        assertThat(sekarang.status()).isEqualTo("BERHASIL");
        assertThat(sekarang.keterangan()).isNull();   // field yang tidak dikirim ikut hilang
        assertThat(transaksiRepository.count()).isEqualTo(14);   // bukan dokumen baru
    }

    @Test
    void updateParsialHanyaMengubahFieldYangDikirim() {
        tandaiBerhasil("TRX-A09");

        Transaksi sekarang = transaksiRepository.findById("TRX-A09").orElseThrow();
        assertThat(sekarang.status()).isEqualTo("BERHASIL");
        assertThat(sekarang.keterangan()).isEqualTo("Top up dompet digital");
    }

    @Test
    void loaderNaifMenimpaPerubahanManualSetiapStart() {
        tandaiBerhasil("TRX-A09");

        transaksiRepository.saveAll(DataContoh.transaksi());   // seperti CommandLineRunner di catatan sumber

        assertThat(transaksiRepository.findById("TRX-A09").orElseThrow().status()).isEqualTo("PENDING");
    }

    @Test
    void loaderYangMemeriksaIsiIndexTidakMenimpa() {
        tandaiBerhasil("TRX-A09");

        new MuatDataContoh(transaksiRepository, saranRepository).run(null);

        assertThat(transaksiRepository.findById("TRX-A09").orElseThrow().status()).isEqualTo("BERHASIL");
    }

    private void tandaiBerhasil(String id) {
        operations.update(UpdateQuery.builder(id)
                .withDocument(Document.create().append("status", "BERHASIL")).build(),
                IndexCoordinates.of("transaksi_v2"));
    }

    private static Query milikAndi() {
        return NativeQuery.builder().withQuery(q -> q.term(t -> t.field("rekening").value(REKENING_ANDI))).build();
    }

    private static Transaksi baru(String id) {
        return new Transaksi(id, REKENING_ANDI, "Pembayaran QRIS Kopi Kelana", "Kopi Kelana", "QRIS",
                "BERHASIL", 25_000, Instant.parse("2026-11-02T01:00:00Z"));
    }
}
