package id.playbook.es.merchant;

import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.annotations.WriteTypeHint;

/**
 * Index khusus saran merchant (autocomplete). search_as_you_type membuat subfield
 * nama._2gram, nama._3gram, dan nama._index_prefix secara otomatis.
 */
@Document(indexName = "saran_merchant", writeTypeHint = WriteTypeHint.FALSE)
@Setting(shards = 1, replicas = 0)
public record SaranMerchant(
        @Id @Field(type = FieldType.Keyword) String id,
        @Field(type = FieldType.Search_As_You_Type) String nama,
        @Field(type = FieldType.Keyword) String kategori,
        @Field(type = FieldType.Keyword) String kota) {
}
