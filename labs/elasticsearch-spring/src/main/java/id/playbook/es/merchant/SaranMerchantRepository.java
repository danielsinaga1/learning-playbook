package id.playbook.es.merchant;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

public interface SaranMerchantRepository extends ElasticsearchRepository<SaranMerchant, String> {

    // Autocomplete: kata-kata awal dicocokkan utuh, kata terakhir sebagai prefix.
    @Query("""
            {"multi_match": {
              "query": "?0",
              "type": "bool_prefix",
              "fields": ["nama", "nama._2gram", "nama._3gram"]
            }}""")
    List<SaranMerchant> saran(String ketikan, Pageable batas);

    // Toleran salah ketik: jarak edit mengikuti panjang kata (AUTO),
    // huruf pertama harus benar (prefix_length 1) agar lebih murah dan tidak ngawur.
    @Query("""
            {"match": {
              "nama": {"query": "?0", "fuzziness": "AUTO", "prefix_length": 1}
            }}""")
    List<SaranMerchant> cariMirip(String nama, Pageable batas);
}
