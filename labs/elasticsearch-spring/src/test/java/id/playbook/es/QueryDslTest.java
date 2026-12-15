package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Refresh;
import co.elastic.clients.elasticsearch._types.query_dsl.Operator;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import id.playbook.es.transaksi.Transaksi;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class QueryDslTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void matchMemakaiOrKecualiOperatorAnd() {
        Query atau = Query.of(q -> q.match(m -> m.field("keterangan").query("kopi kebun")));
        Query dan = Query.of(q -> q.match(m -> m.field("keterangan").query("kebun kopi").operator(Operator.And)));

        assertThat(id(cari(atau))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07", "TRX-B02");
        assertThat(id(cari(dan))).containsExactlyInAnyOrder("TRX-A01", "TRX-A07", "TRX-B02");   // urutan kata bebas
    }

    @Test
    void filterTidakMenambahSkorTetapiHasilnyaSama() {
        Query sebagaiFilter = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.term(t -> t.field("kanal").value("QRIS")))));
        Query sebagaiMust = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.term(t -> t.field("kanal").value("QRIS")))));

        SearchHits<Transaksi> filter = cari(sebagaiFilter);
        SearchHits<Transaksi> must = cari(sebagaiMust);
        assertThat(id(filter)).containsExactlyInAnyOrderElementsOf(id(must));
        assertThat(filter.getSearchHits()).allSatisfy(h -> assertThat(h.getScore()).isZero());
        assertThat(must.getSearchHits()).allSatisfy(h -> assertThat(h.getScore()).isPositive());
    }

    @Test
    void shouldHanyaMenaikkanPeringkatKalauAdaFilter() {
        Query dorong = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .should(s -> s.match(m -> m.field("merchant").query("kopi")))));
        Query wajibSatu = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .should(s -> s.match(m -> m.field("merchant").query("kopi")))
                .minimumShouldMatch("1")));

        List<String> semua = id(cari(dorong));
        assertThat(semua).hasSize(10);                                  // tidak menyaring apa pun
        assertThat(semua.subList(0, 3)).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(id(cari(wajibSatu))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
    }

    @Test
    void mustNotMembuangDokumenTanpaMengubahSkorYangLain() {
        Query tanpaMustNot = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.match(x -> x.field("keterangan").query("kopi")))));
        Query denganMustNot = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.match(x -> x.field("keterangan").query("kopi")))
                .mustNot(n -> n.term(t -> t.field("status").value("GAGAL")))));

        assertThat(id(cari(tanpaMustNot))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(id(cari(denganMustNot))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02");
        assertThat(skor(cari(denganMustNot), "TRX-A01")).isEqualTo(skor(cari(tanpaMustNot), "TRX-A01"));
    }

    @Test
    void rangeGteLteInklusifSedangkanLtEksklusif() {
        assertThat(transaksiRepository.findByRekeningAndNominalBetween(REKENING_ANDI, 28_000, 150_000))
                .extracting(Transaksi::id)
                .containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A05", "TRX-A07", "TRX-A08", "TRX-A09");

        Query lt = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.range(r -> r.longNumber(n -> n.field("nominal").gte(28_000L).lt(150_000L))))));
        assertThat(id(cari(lt))).doesNotContain("TRX-A08").hasSize(5);
    }

    @Test
    void bulanOktoberMenurutWibBerbedaDenganUtc() {
        Query utc = oktober("UTC");
        Query wib = oktober("Asia/Jakarta");

        assertThat(id(cari(utc))).hasSize(10).contains("TRX-A10");
        assertThat(id(cari(wib))).hasSize(9).doesNotContain("TRX-A10");   // 1 Nov 01.30 WIB
    }

    @Test
    void skorBm25SamaDenganRumusYangTerlihatDiExplain() throws IOException {
        IndexCoordinates bm25 = IndexCoordinates.of("uji_bm25");
        operations.indexOps(bm25).delete();
        client.indices().create(c -> c.index("uji_bm25")
                .settings(s -> s.numberOfShards("1").numberOfReplicas("0"))
                .mappings(m -> m.properties("teks", p -> p.text(t -> t))));
        List<String> dokumen = List.of("biaya admin transfer", "biaya admin bulanan biaya kartu", "transfer antar bank");
        for (int i = 0; i < dokumen.size(); i++) {
            String teks = dokumen.get(i);
            String id = "D" + (i + 1);
            client.index(x -> x.index("uji_bm25").id(id).document(Map.of("teks", teks)));
        }
        client.indices().refresh(r -> r.index("uji_bm25"));

        SearchHits<Teks> hasil = operations.search(NativeQuery.builder()
                .withQuery(q -> q.match(m -> m.field("teks").query("biaya")))
                .withExplain(true).build(), Teks.class, bm25);

        double n = 2, total = 3, avgdl = 11.0 / 3;                    // 2 dari 3 dokumen memuat "biaya"
        double idf = Math.log(1 + (total - n + 0.5) / (n + 0.5));
        assertThat(skorDokumen(hasil, "D1")).isCloseTo(bm25(idf, 1, 3, avgdl), within(1e-5));
        assertThat(skorDokumen(hasil, "D2")).isCloseTo(bm25(idf, 2, 5, avgdl), within(1e-5));
        assertThat(hasil.getSearchHit(0).getId()).isEqualTo("D2");   // muncul 2 kali menang walau dokumennya lebih panjang
        assertThat(hasil.getSearchHit(0).getExplanation().toString()).contains("computed as boost * idf * tf");
    }

    /** Rumus yang dipakai Elasticsearch: boost x idf x tf, dengan boost = k1 + 1 = 2.2 (query boost 1). */
    private static double bm25(double idf, double freq, double dl, double avgdl) {
        double k1 = 1.2, b = 0.75;
        double tf = freq / (freq + k1 * (1 - b + b * dl / avgdl));
        return (k1 + 1) * idf * tf;
    }

    private Query oktober(String zona) {
        return Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.range(r -> r.date(d -> d.field("waktu")
                        .gte("2026-10-01").lt("2026-11-01").timeZone(zona))))));
    }

    private SearchHits<Transaksi> cari(Query query) {
        return operations.search(NativeQuery.builder().withQuery(query).withMaxResults(20).build(), Transaksi.class);
    }

    private static List<String> id(SearchHits<Transaksi> hits) {
        return hits.getSearchHits().stream().map(SearchHit::getId).toList();
    }

    private static float skor(SearchHits<Transaksi> hits, String id) {
        return hits.getSearchHits().stream().filter(h -> h.getId().equals(id)).findFirst().orElseThrow().getScore();
    }

    private static double skorDokumen(SearchHits<Teks> hits, String id) {
        return hits.getSearchHits().stream().filter(h -> h.getId().equals(id)).findFirst().orElseThrow().getScore();
    }

    record Teks(@Id String id, String teks) {
    }
}
