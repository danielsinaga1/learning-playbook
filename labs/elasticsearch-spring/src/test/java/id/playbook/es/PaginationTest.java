package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.es.transaksi.KriteriaPencarian;
import id.playbook.es.transaksi.PencarianTransaksi;
import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.TotalHitsRelation;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class PaginationTest extends UjiDenganElasticsearch {

    static final IndexCoordinates BESAR = IndexCoordinates.of("transaksi_besar");
    static final int JUMLAH_BESAR = 10_050;

    @Autowired
    PencarianTransaksi pencarian;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void nomorHalamanDimulaiDariNol() {
        Sort urut = Sort.by("waktu");
        Page<Transaksi> pertama = transaksiRepository.findByRekeningAndKanal(REKENING_ANDI, "QRIS", PageRequest.of(0, 3, urut));
        Page<Transaksi> kedua = transaksiRepository.findByRekeningAndKanal(REKENING_ANDI, "QRIS", PageRequest.of(1, 3, urut));

        assertThat(pertama.getContent()).extracting(Transaksi::id).containsExactly("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(pertama.getTotalElements()).isEqualTo(4);
        assertThat(pertama.getTotalPages()).isEqualTo(2);
        assertThat(pertama.isFirst()).isTrue();
        assertThat(pertama.hasNext()).isTrue();
        assertThat(kedua.getContent()).extracting(Transaksi::id).containsExactly("TRX-A08");
        assertThat(kedua.getNumberOfElements()).isEqualTo(1);   // berbeda dari ukuran halaman (3)
        assertThat(kedua.isLast()).isTrue();
    }

    @Test
    void nilaiUrutKembarDiurutkanLagiOlehTiebreaker() {
        // A01 dan A07 sama-sama Rp28.000; id membuat urutannya pasti di setiap halaman
        Page<Transaksi> termurah = pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI),
                PageRequest.of(0, 2, Sort.by("nominal").and(Sort.by("id"))));

        assertThat(termurah.getContent()).extracting(Transaksi::id).containsExactly("TRX-A01", "TRX-A07");
    }

    @Test
    void mengurutkanFieldTextDitolakElasticsearch() {
        assertThatThrownBy(() -> pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI),
                PageRequest.of(0, 5, Sort.by("keterangan"))))
                .hasMessageContaining("Fielddata is disabled on [keterangan]");
    }

    @Test
    void lebihDariSepuluhRibuHasil() {
        isiIndexBesar();
        NativeQuery semua = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(0, 10)).build();

        // 1. Jumlah total bawaan berhenti di 10.000 ("paling sedikit 10.000")
        SearchHits<Transaksi> bawaan = operations.search(semua, Transaksi.class, BESAR);
        assertThat(bawaan.getTotalHits()).isEqualTo(10_000);
        assertThat(bawaan.getTotalHitsRelation()).isEqualTo(TotalHitsRelation.GREATER_THAN_OR_EQUAL_TO);

        // 2. track_total_hits=true menghitung tepat, dengan biaya lebih besar
        NativeQuery tepat = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(0, 10)).withTrackTotalHits(true).build();
        assertThat(operations.search(tepat, Transaksi.class, BESAR).getTotalHits()).isEqualTo(JUMLAH_BESAR);

        // 3. from + size melewati index.max_result_window (10.000) ditolak
        NativeQuery terlaluDalam = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(1_000, 10)).build();
        assertThatThrownBy(() -> operations.search(terlaluDalam, Transaksi.class, BESAR))
                .hasMessageContaining("Result window is too large");
    }

    @Test
    void searchAfterMenelusuriSemuaDokumenTanpaBatasJendela() {
        isiIndexBesar();
        Sort urut = Sort.by("waktu").and(Sort.by("id"));   // id unik = tiebreaker
        Set<String> terlihat = new HashSet<>();
        List<Object> setelah = null;
        int permintaan = 0;

        while (true) {
            var builder = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                    .withPageable(PageRequest.of(0, 1_000, urut));
            if (setelah != null) {
                builder.withSearchAfter(setelah);
            }
            SearchHits<Transaksi> halaman = operations.search(builder.build(), Transaksi.class, BESAR);
            permintaan++;
            if (!halaman.hasSearchHits()) {
                break;
            }
            halaman.getSearchHits().forEach(h -> terlihat.add(h.getId()));
            SearchHit<Transaksi> terakhir = halaman.getSearchHit(halaman.getSearchHits().size() - 1);
            setelah = terakhir.getSortValues();
        }

        assertThat(terlihat).hasSize(JUMLAH_BESAR);   // tanpa duplikat, tanpa yang terlewat
        assertThat(permintaan).isEqualTo(12);         // 11 halaman berisi + 1 halaman kosong
    }

    private void isiIndexBesar() {
        IndexOperations index = operations.indexOps(BESAR);
        if (index.exists()) {
            return;
        }
        index.create(index.createSettings(Transaksi.class), index.createMapping(Transaksi.class));
        Instant awal = Instant.parse("2026-01-01T00:00:00Z");
        List<Transaksi> data = IntStream.range(0, JUMLAH_BESAR)
                .mapToObj(i -> new Transaksi("TRX-%05d".formatted(i), REKENING_ANDI, "Pembayaran QRIS",
                        "Kopi Kebun Kita", "QRIS", "BERHASIL", 10_000 + i, awal.plusSeconds(60L * (i / 2))))
                .toList();   // setiap dua transaksi berbagi waktu yang sama
        operations.save(data, BESAR);
        index.refresh();
    }
}
