package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Conflicts;
import co.elastic.clients.elasticsearch._types.query_dsl.Operator;
import co.elastic.clients.elasticsearch._types.query_dsl.TextQueryType;
import co.elastic.clients.elasticsearch.indices.analyze.AnalyzeToken;
import id.playbook.es.merchant.MerchantBerubah;
import id.playbook.es.merchant.SaranMerchant;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class AutocompleteTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Autowired
    ApplicationEventPublisher events;

    @BeforeEach
    void siapkan() {
        siapkanSaranMerchant();
        siapkanTransaksi();
    }

    @Test
    void searchAsYouTypeMembuatSubfieldShingleSendiri() throws IOException {
        assertThat(token("nama", "Kopi Kebun Kita")).containsExactly("kopi", "kebun", "kita");
        assertThat(token("nama._2gram", "Kopi Kebun Kita")).containsExactly("kopi kebun", "kebun kita");
        assertThat(token("nama._3gram", "Kopi Kebun Kita")).containsExactly("kopi kebun kita");
        // di mapping hanya tertulis satu field; subfield tidak didefinisikan manual
        assertThat(operations.indexOps(SaranMerchant.class).getMapping().get("properties"))
                .isEqualTo(Map.of("id", Map.of("type", "keyword"), "kategori", Map.of("type", "keyword"),
                        "kota", Map.of("type", "keyword"),
                        "nama", Map.of("type", "search_as_you_type", "max_shingle_size", 3)));   // bawaan: 3
    }

    @Test
    void kataTerakhirMenjadiPrefixDanHasilDibatasiLima() {
        assertThat(saranRepository.saran("kop", PageRequest.of(0, 20))).hasSize(7);   // kopi x6 + kopitiam
        assertThat(saranRepository.saran("kop", PageRequest.of(0, 5))).hasSize(5);
    }

    @Test
    void boolPrefixMemakaiOrSehinggaMerchantLainIkutMuncul() {
        List<String> atau = saranRepository.saran("kopi ke", PageRequest.of(0, 20)).stream()
                .map(SaranMerchant::nama).toList();

        assertThat(atau.subList(0, 2)).containsExactlyInAnyOrder("Kopi Kebun Kita", "Kopi Kelana");
        assertThat(atau).contains("Kebun Buah Segar", "Kopi Pagi Cerah");   // cocok sebagian saja
        assertThat(saranDan("kopi ke")).containsExactlyInAnyOrder("Kopi Kebun Kita", "Kopi Kelana");
    }

    @Test
    void eventMenjagaIndexSaranTetapSinkron() {
        MerchantBerubah ganti = MerchantBerubah.disimpan("M02", "Kopi Fajar Cerah", "Kafe", "Jakarta");
        events.publishEvent(ganti);
        events.publishEvent(ganti);   // event terkirim dua kali: tetap satu dokumen

        assertThat(saranRepository.count()).isEqualTo(14);
        assertThat(saranDan("kopi faj")).containsExactly("Kopi Fajar Cerah");
        assertThat(saranDan("kopi pag")).isEmpty();

        events.publishEvent(MerchantBerubah.dihapus("M02"));
        assertThat(saranRepository.existsById("M02")).isFalse();
    }

    @Test
    void alternatifTanpaIndexKedua_tambahSubfieldLaluUpdateByQuery() throws IOException {
        // Menambah subfield baru ke field yang sudah ada diperbolehkan (mengubah tipe tidak).
        operations.indexOps(IndexCoordinates.of("transaksi_v2")).putMapping(
                org.springframework.data.elasticsearch.core.document.Document.parse("""
                        {"properties": {"merchant": {"type": "text",
                          "fields": {"saran": {"type": "search_as_you_type"}}}}}"""));
        assertThat(jumlahSaranTransaksi("kopi ke")).isZero();   // dokumen lama belum masuk subfield baru

        client.updateByQuery(u -> u.index("transaksi_v2").conflicts(Conflicts.Proceed).refresh(true));

        assertThat(jumlahSaranTransaksi("kopi ke")).isEqualTo(3);   // A01, A07, B02: Kopi Kebun Kita
        assertThat(token("merchant.kunci", "Kopi Kebun Kita", "transaksi_v2"))
                .containsExactly("kopi kebun kita");   // subfield lama tetap ada
    }

    private List<String> saranDan(String ketikan) {
        var query = NativeQuery.builder().withQuery(q -> q.multiMatch(m -> m.query(ketikan)
                        .type(TextQueryType.BoolPrefix).operator(Operator.And)
                        .fields("nama", "nama._2gram", "nama._3gram")))
                .withMaxResults(5).build();
        return operations.search(query, SaranMerchant.class).getSearchHits().stream()
                .map(h -> h.getContent().nama()).toList();
    }

    private long jumlahSaranTransaksi(String ketikan) {
        var query = NativeQuery.builder().withQuery(q -> q.multiMatch(m -> m.query(ketikan)
                .type(TextQueryType.BoolPrefix).operator(Operator.And)
                .fields("merchant.saran", "merchant.saran._2gram", "merchant.saran._3gram"))).build();
        return operations.count(query, IndexCoordinates.of("transaksi_v2"));
    }

    private List<String> token(String field, String teks) throws IOException {
        return token(field, teks, "saran_merchant");
    }

    private List<String> token(String field, String teks, String index) throws IOException {
        return client.indices().analyze(a -> a.index(index).field(field).text(teks))
                .tokens().stream().map(AnalyzeToken::token).toList();
    }
}
