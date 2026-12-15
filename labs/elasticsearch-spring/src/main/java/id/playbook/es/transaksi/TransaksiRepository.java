package id.playbook.es.transaksi;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

public interface TransaksiRepository extends ElasticsearchRepository<Transaksi, String> {

    // Derived query: Spring Data menyusun Query DSL dari nama method.
    Page<Transaksi> findByRekeningAndKanal(String rekening, String kanal, Pageable pageable);

    List<Transaksi> findByRekeningAndNominalBetween(String rekening, long min, long max);

    // Gaya @Query di catatan sumber: posisi ?0..?4 diisi argumen secara berurutan.
    // Semua parameter wajib terisi; nilai String di-escape oleh Spring Data.
    @Query("""
            {"bool": {
              "must":   [ {"match": {"keterangan": "?1"}} ],
              "filter": [
                {"term":  {"rekening": "?0"}},
                {"term":  {"kanal": "?2"}},
                {"range": {"nominal": {"gte": "?3", "lte": "?4"}}}
              ]
            }}""")
    List<Transaksi> cariLengkap(String rekening, String kataKunci, String kanal, Long min, Long max);
}
