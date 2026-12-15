package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static id.playbook.es.DataContoh.REKENING_SARI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.es.transaksi.KriteriaPencarian;
import id.playbook.es.transaksi.PencarianTransaksi;
import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.StringQuery;

class PencarianDinamisTest extends UjiDenganElasticsearch {

    /** Input jahat: menutup string, menutup klausa must dan bool, lalu sisanya diabaikan. */
    static final String INJEKSI = "kopi\"}}]}}";

    @Autowired
    PencarianTransaksi pencarian;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void hanyaRekeningBerartiSemuaMutasiRekeningItu() {
        Page<Transaksi> hasil = cari(KriteriaPencarian.untuk(REKENING_ANDI));

        assertThat(hasil.getTotalElements()).isEqualTo(10);
        assertThat(hasil.getContent()).allSatisfy(t -> assertThat(t.rekening()).isEqualTo(REKENING_ANDI));
    }

    @Test
    void klausaDitambahkanHanyaUntukFilterYangDiisi() {
        KriteriaPencarian qris = KriteriaPencarian.untuk(REKENING_ANDI).kanal("QRIS");

        assertThat(id(cari(qris))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07", "TRX-A08");
        assertThat(id(cari(qris.status("BERHASIL")))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A08");
        assertThat(id(cari(qris.status("BERHASIL").kataKunci("kopi")))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02");
        assertThat(id(cari(qris.status("BERHASIL").kataKunci("kopi").nominal(30_000L, null)))).containsExactly("TRX-A02");
    }

    @Test
    void periodeOktoberWibDanBatasAkhirTidakIkut() {
        Instant awalOktoberWib = Instant.parse("2026-09-30T17:00:00Z");
        Instant awalNovemberWib = Instant.parse("2026-10-31T17:00:00Z");
        Instant waktuA10 = Instant.parse("2026-10-31T18:30:00Z");

        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(awalOktoberWib, awalNovemberWib))))
                .hasSize(9).doesNotContain("TRX-A10");
        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(null, waktuA10)))).doesNotContain("TRX-A10");
        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(waktuA10, null)))).containsExactly("TRX-A10");
    }

    @Test
    void kataKunciIkutMemakaiAnalyzerIndonesia() {
        Page<Transaksi> hasil = pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI).kataKunci("bayar listrik"),
                PageRequest.of(0, 10));   // tanpa sort: urut _score

        assertThat(hasil.getContent().getFirst().id()).isEqualTo("TRX-A04");
    }

    @Test
    void queryPosisionalBekerjaKalauSemuaParameterTerisi() {
        // "?3" dan "?4" ditulis dalam tanda kutip; Elasticsearch tetap membacanya sebagai angka.
        assertThat(transaksiRepository.cariLengkap(REKENING_ANDI, "kopi", "QRIS", 20_000L, 30_000L))
                .extracting(Transaksi::id).containsExactlyInAnyOrder("TRX-A01", "TRX-A07");
    }

    @Test
    void parameterNullDiQueryPosisionalMenjadiException() {
        assertThatThrownBy(() -> transaksiRepository.cariLengkap(REKENING_ANDI, "kopi", null, 0L, 100_000L))
                .hasMessageContaining("Parameter value can't be null for placeholder at index '2'");
    }

    @Test
    void placeholderMenjagaInputTetapSebagaiData() {
        // Tanda kutip di-escape menjadi \" sehingga input tetap di dalam string "query".
        List<Transaksi> hasil = transaksiRepository.cariLengkap(REKENING_ANDI, INJEKSI, "QRIS", 0L, 10_000_000L);

        assertThat(hasil).isNotEmpty().allSatisfy(t -> assertThat(t.rekening()).isEqualTo(REKENING_ANDI));
    }

    @Test
    void menyambungStringMembukaDataRekeningLain() {
        // JANGAN ditiru: input pengguna disambung langsung ke JSON.
        String json = """
                {"bool": {
                  "must":   [ {"match": {"keterangan": "%s"}} ],
                  "filter": [ {"term": {"rekening": "%s"}} ]
                }}""".formatted(INJEKSI, REKENING_ANDI);

        List<String> rekening = operations.search(new StringQuery(json), Transaksi.class).getSearchHits().stream()
                .map(SearchHit::getContent).map(Transaksi::rekening).toList();

        assertThat(rekening).contains(REKENING_SARI);   // filter rekening ikut terbuang
    }

    private Page<Transaksi> cari(KriteriaPencarian kriteria) {
        return pencarian.cari(kriteria, PageRequest.of(0, 20, Sort.by("waktu")));
    }

    private static List<String> id(Page<Transaksi> page) {
        return page.getContent().stream().map(Transaksi::id).toList();
    }
}
