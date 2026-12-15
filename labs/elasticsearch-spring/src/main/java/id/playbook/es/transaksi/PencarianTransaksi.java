package id.playbook.es.transaksi;

import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.stereotype.Service;

/** Pencarian mutasi dengan filter opsional: klausa hanya ditambahkan kalau nilainya ada. */
@Service
public class PencarianTransaksi {

    private final ElasticsearchOperations operations;

    public PencarianTransaksi(ElasticsearchOperations operations) {
        this.operations = operations;
    }

    public Page<Transaksi> cari(KriteriaPencarian k, Pageable pageable) {
        NativeQuery query = NativeQuery.builder()
                .withQuery(q -> q.bool(b -> susun(b, k)))
                .withPageable(pageable)
                .build();
        SearchHits<Transaksi> hasil = operations.search(query, Transaksi.class);
        List<Transaksi> isi = hasil.getSearchHits().stream().map(SearchHit::getContent).toList();
        return new PageImpl<>(isi, pageable, hasil.getTotalHits());
    }

    static BoolQuery.Builder susun(BoolQuery.Builder b, KriteriaPencarian k) {
        // filter = syarat ya/tidak: tidak menambah _score dan bisa di-cache.
        b.filter(f -> f.term(t -> t.field("rekening").value(k.rekening())));
        if (k.kanal() != null) {
            b.filter(f -> f.term(t -> t.field("kanal").value(k.kanal())));
        }
        if (k.status() != null) {
            b.filter(f -> f.term(t -> t.field("status").value(k.status())));
        }
        if (k.nominalMin() != null || k.nominalMax() != null) {
            b.filter(f -> f.range(r -> r.longNumber(n -> {
                n.field("nominal");
                if (k.nominalMin() != null) n.gte(k.nominalMin());   // inklusif
                if (k.nominalMax() != null) n.lte(k.nominalMax());   // inklusif
                return n;
            })));
        }
        if (k.dari() != null || k.sampai() != null) {
            b.filter(f -> f.range(r -> r.date(d -> {
                d.field("waktu");
                if (k.dari() != null) d.gte(k.dari().toString());
                if (k.sampai() != null) d.lt(k.sampai().toString());  // eksklusif
                return d;
            })));
        }
        // must = teks bebas: ikut menentukan _score (relevansi).
        if (k.kataKunci() != null && !k.kataKunci().isBlank()) {
            b.must(m -> m.multiMatch(mm -> mm.query(k.kataKunci())
                    .fields("keterangan", "keterangan.id", "merchant")));
        }
        return b;
    }
}
