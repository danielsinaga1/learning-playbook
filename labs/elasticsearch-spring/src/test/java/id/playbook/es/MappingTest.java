package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Refresh;
import co.elastic.clients.elasticsearch.indices.analyze.AnalyzeToken;
import id.playbook.es.transaksi.Transaksi;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.index.AliasAction;
import org.springframework.data.elasticsearch.core.index.AliasActionParameters;
import org.springframework.data.elasticsearch.core.index.AliasActions;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;
import org.springframework.data.elasticsearch.core.reindex.ReindexRequest;

class MappingTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @BeforeEach
    void siapkan() throws IOException {
        siapkanTransaksi();
        for (String nama : List.of("mutasi_lama", "uji_nominal", "uji_dinamis", "uji_setting_path")) {
            operations.indexOps(IndexCoordinates.of(nama)).delete();
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDariAnotasiEntity() {
        Map<String, Object> p = (Map<String, Object>) operations.indexOps(Transaksi.class).getMapping().get("properties");

        assertThat(p.get("rekening")).isEqualTo(Map.of("type", "keyword"));
        assertThat(p.get("nominal")).isEqualTo(Map.of("type", "long"));
        assertThat(p.get("keterangan")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("id", Map.of("type", "text", "analyzer", "indonesian"))));
        assertThat(p.get("merchant")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("kunci", Map.of("type", "keyword", "normalizer", "huruf_kecil"))));
        assertThat(p).containsKey("id").doesNotContainKey("_class");   // writeTypeHint = FALSE
    }

    @Test
    void settingPathMenggantikanShardsDiAnotasi() {
        IndexOperations index = operations.indexOps(UjiSettingPath.class);
        index.createWithMapping();

        // @Setting(shards = 3, replicas = 2) diabaikan: isi file JSON yang dipakai.
        assertThat(index.getSettings().flatten())
                .containsEntry("index.number_of_shards", "1")
                .containsEntry("index.number_of_replicas", "0");
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDinamisMembuatKanalMenjadiText() throws IOException {
        simpanMutasiLama();

        Map<String, Object> p = (Map<String, Object>) operations.indexOps(IndexCoordinates.of("mutasi_lama"))
                .getMapping().get("properties");
        assertThat(p.get("kanal")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("keyword", Map.of("type", "keyword", "ignore_above", 256))));

        // "BI-FAST" dianalisis menjadi token [bi, fast]; term tidak menganalisis input.
        assertThat(jumlahTerm("mutasi_lama", "kanal", "BI-FAST")).isZero();
        assertThat(jumlahTerm("mutasi_lama", "kanal", "bi")).isEqualTo(1);
        assertThat(jumlahTerm("mutasi_lama", "kanal.keyword", "BI-FAST")).isEqualTo(1);
    }

    @Test
    void tipeFieldYangSudahAdaTidakBisaDiubah() throws IOException {
        simpanMutasiLama();
        IndexOperations lama = operations.indexOps(IndexCoordinates.of("mutasi_lama"));

        assertThatThrownBy(() -> lama.putMapping(org.springframework.data.elasticsearch.core.document.Document
                .parse("{\"properties\": {\"kanal\": {\"type\": \"keyword\"}}}")))
                .hasMessageContaining("cannot be changed from type [text] to [keyword]");
    }

    @Test
    void reindexKeIndexBaruLaluPindahkanAlias() throws IOException {
        simpanMutasiLama();
        operations.indexOps(Transaksi.class).delete();
        operations.indexOps(Transaksi.class).createWithMapping();   // mapping benar dulu, baru data

        operations.reindex(ReindexRequest.builder(IndexCoordinates.of("mutasi_lama"),
                IndexCoordinates.of("transaksi_v2")).build());
        operations.indexOps(Transaksi.class).refresh();
        assertThat(jumlahTerm("transaksi_v2", "kanal", "BI-FAST")).isEqualTo(1);

        operations.indexOps(Transaksi.class).alias(new AliasActions(new AliasAction.Add(
                AliasActionParameters.builder().withIndices("transaksi_v2").withAliases("transaksi").build())));
        assertThat(jumlahTerm("transaksi", "kanal", "BI-FAST")).isEqualTo(1);   // aplikasi cukup kenal alias
    }

    @Test
    void floatMembulatkanNominalSedangkanLongTepat() throws IOException {
        client.indices().create(c -> c.index("uji_nominal").mappings(m -> m
                .properties("nominal_float", f -> f.float_(x -> x))
                .properties("nominal_long", f -> f.long_(x -> x))));
        for (long n : new long[] {16_777_216L, 16_777_217L}) {   // 2^24 dan 2^24 + 1 rupiah
            client.index(i -> i.index("uji_nominal").document(Map.of("nominal_float", n, "nominal_long", n)));
        }
        client.indices().refresh(r -> r.index("uji_nominal"));

        assertThat(jumlahTerm("uji_nominal", "nominal_long", 16_777_217L)).isEqualTo(1);
        assertThat(jumlahTerm("uji_nominal", "nominal_float", 16_777_217L)).isEqualTo(2);   // dua-duanya jadi 16777216
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDinamisMenebakTipeDariDokumenPertama() throws IOException {
        client.index(i -> i.index("uji_dinamis").document(Map.of("nominal", 25_000.5, "biaya", 6_500))
                .refresh(Refresh.True));

        Map<String, Object> p = (Map<String, Object>) operations.indexOps(IndexCoordinates.of("uji_dinamis"))
                .getMapping().get("properties");
        assertThat(p.get("nominal")).isEqualTo(Map.of("type", "float"));   // bukan double
        assertThat(p.get("biaya")).isEqualTo(Map.of("type", "long"));
    }

    @Test
    void analyzerIndonesiaMemotongImbuhan() throws IOException {
        assertThat(token("keterangan", "Pembayaran tagihan listrik"))
                .containsExactly("pembayaran", "tagihan", "listrik");
        assertThat(token("keterangan.id", "Pembayaran tagihan listrik di kantor"))
                .containsExactly("bayar", "tagih", "listrik", "kantor");   // "di" = stopword

        assertThat(jumlahMatch("keterangan", "bayar")).isZero();
        assertThat(jumlahMatch("keterangan.id", "bayar")).isEqualTo(7);
    }

    @Test
    void keywordPekaHurufBesarKecilKecualiDiberiNormalizer() {
        assertThat(jumlahTerm("transaksi_v2", "kanal", "QRIS")).isEqualTo(5);
        assertThat(jumlahTerm("transaksi_v2", "kanal", "qris")).isZero();

        // normalizer huruf_kecil dipakai saat index DAN saat query term
        assertThat(jumlahTerm("transaksi_v2", "merchant.kunci", "KOPI KEBUN KITA")).isEqualTo(3);
        assertThat(jumlahTerm("transaksi_v2", "merchant.kunci", "kopi kebun kita")).isEqualTo(3);
    }

    private void simpanMutasiLama() throws IOException {
        // index lama tanpa mapping eksplisit: semua string ditebak sebagai text + subfield keyword
        client.index(i -> i.index("mutasi_lama").id("TRX-L01").refresh(Refresh.True).document(Map.of(
                "rekening", "1234567890", "keterangan", "Transfer BI-FAST ke Sari", "kanal", "BI-FAST",
                "status", "BERHASIL", "nominal", 1_500_000, "waktu", "2026-10-03T03:00:00Z")));
    }

    private List<String> token(String field, String teks) throws IOException {
        return client.indices().analyze(a -> a.index("transaksi_v2").field(field).text(teks))
                .tokens().stream().map(AnalyzeToken::token).toList();
    }

    private long jumlahTerm(String index, String field, Object nilai) {
        var query = NativeQuery.builder().withQuery(q -> q.term(t -> t.field(field).value(v ->
                nilai instanceof Long n ? v.longValue(n) : v.stringValue(nilai.toString())))).build();
        return operations.count(query, IndexCoordinates.of(index));
    }

    private long jumlahMatch(String field, String teks) {
        var query = NativeQuery.builder().withQuery(q -> q.match(m -> m.field(field).query(teks))).build();
        return operations.count(query, IndexCoordinates.of("transaksi_v2"));
    }

    @Document(indexName = "uji_setting_path")
    @Setting(settingPath = "es/transaksi-setting.json", shards = 3, replicas = 2)
    record UjiSettingPath(@Id String id) {
    }
}
