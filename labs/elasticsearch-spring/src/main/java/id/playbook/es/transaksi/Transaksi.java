package id.playbook.es.transaksi;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.InnerField;
import org.springframework.data.elasticsearch.annotations.MultiField;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.annotations.WriteTypeHint;

/**
 * Satu baris mutasi rekening (data fiktif Bank Nusantara).
 * Nominal disimpan sebagai rupiah utuh bertipe long: tidak ada pembulatan float/double.
 */
@Document(indexName = "transaksi_v2", writeTypeHint = WriteTypeHint.FALSE)
@Setting(settingPath = "es/transaksi-setting.json")
public record Transaksi(
        @Id @Field(type = FieldType.Keyword) String id,

        // keyword: dipakai untuk filter persis (term), tidak dianalisis
        @Field(type = FieldType.Keyword) String rekening,

        // text dianalisis analyzer standard; subfield "id" memakai analyzer bahasa Indonesia
        @MultiField(mainField = @Field(type = FieldType.Text),
                otherFields = @InnerField(suffix = "id", type = FieldType.Text, analyzer = "indonesian"))
        String keterangan,

        // text untuk pencarian bebas + keyword ternormalisasi (huruf kecil) untuk filter/agregasi
        @MultiField(mainField = @Field(type = FieldType.Text),
                otherFields = @InnerField(suffix = "kunci", type = FieldType.Keyword, normalizer = "huruf_kecil"))
        String merchant,

        @Field(type = FieldType.Keyword) String kanal,     // QRIS, BI-FAST, VA, ATM, KARTU
        @Field(type = FieldType.Keyword) String status,    // BERHASIL, GAGAL, PENDING
        @Field(type = FieldType.Long) long nominal,
        @Field(type = FieldType.Date) Instant waktu) {
}
