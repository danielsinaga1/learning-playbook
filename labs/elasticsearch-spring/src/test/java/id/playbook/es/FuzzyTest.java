package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch._types.query_dsl.MatchQuery;
import id.playbook.es.merchant.SaranMerchant;
import java.util.List;
import java.util.function.UnaryOperator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;

class FuzzyTest extends UjiDenganElasticsearch {

    @BeforeEach
    void siapkan() {
        siapkanSaranMerchant();
    }

    @Test
    void matchBiasaTidakMemperbaikiSalahKetik() {
        assertThat(nama("apotik", m -> m)).isEmpty();
    }

    @Test
    void fuzzinessAutoMenemukanKataYangMirip() {
        assertThat(saranRepository.cariMirip("apotik", PageRequest.of(0, 10)))   // i -> e: 1 edit
                .extracting(SaranMerchant::nama)
                .containsExactlyInAnyOrder("Apotek Sehat Selalu", "Apotek Bunda Sejahtera");
    }

    @Test
    void autoMemberiJatahEditMenurutPanjangKata() {
        // 1-2 huruf: 0 edit. "ba" tidak menemukan "bu" kecuali fuzziness dinaikkan manual.
        assertThat(nama("ba", m -> m.fuzziness("AUTO"))).isEmpty();
        assertThat(nama("ba", m -> m.fuzziness("1"))).containsExactly("Warung Makan Bu Sri");
        // 3-5 huruf: 1 edit. "apatk" berjarak 2 dari "apotek" (o -> a, sisipkan e).
        assertThat(nama("apatk", m -> m.fuzziness("AUTO"))).isEmpty();
        // 6 huruf atau lebih: 2 edit. "apatik" berjarak 2 dari "apotek" (o -> a, i -> e).
        assertThat(nama("apatik", m -> m.fuzziness("AUTO"))).hasSize(2);
    }

    @Test
    void pertukaranDuaHurufBersebelahanDihitungSatuEdit() {
        assertThat(nama("kpoi", m -> m.fuzziness("AUTO"))).hasSize(6);                                // "kopi"
        assertThat(nama("kpoi", m -> m.fuzziness("AUTO").fuzzyTranspositions(false))).isEmpty();    // jadi 2 edit
    }

    @Test
    void prefixLengthMewajibkanHurufAwalBenar() {
        assertThat(nama("opotek", m -> m.fuzziness("AUTO"))).hasSize(2);                // a -> o di huruf pertama
        assertThat(saranRepository.cariMirip("opotek", PageRequest.of(0, 10))).isEmpty();   // prefix_length 1
    }

    private List<String> nama(String teks, UnaryOperator<MatchQuery.Builder> atur) {
        var query = NativeQuery.builder()
                .withQuery(q -> q.match(m -> atur.apply(m.field("nama").query(teks))))
                .withMaxResults(20).build();
        return operations.search(query, SaranMerchant.class).getSearchHits().stream()
                .map(SearchHit::getContent).map(SaranMerchant::nama).toList();
    }
}
