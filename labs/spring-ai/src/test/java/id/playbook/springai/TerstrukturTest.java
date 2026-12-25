package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.springai.keluhan.Keluhan;
import id.playbook.springai.keluhan.PemilahKeluhan;
import jakarta.validation.ConstraintViolationException;
import java.util.List;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import tools.jackson.core.JacksonException;

class TerstrukturTest extends UjiDenganServerTiruan {

    private static final String BENAR = """
            {"kategori":"TRANSFER","nominal":250000,"ringkasan":"Transfer belum masuk."}""";

    @Autowired ChatClient.Builder builder;
    @Autowired PemilahKeluhan pemilah;

    @Test
    void entity_bawaan_menitipkan_skema_di_teks_prompt() {
        MODEL.balas(teks(BENAR));

        Keluhan hasil = builder.build().prompt("Transfer 250 ribu belum masuk").call().entity(Keluhan.class);

        assertThat(hasil).isEqualTo(new Keluhan(Keluhan.Kategori.TRANSFER, 250_000L, "Transfer belum masuk."));
        assertThat(isiUser(0)).startsWith("Transfer 250 ribu belum masuk")
                .contains("Your response should be in JSON format.", "$schema", "Nominal dalam rupiah penuh");
        assertThat(MODEL.requestChat(0).has("response_format")).isFalse();
    }

    @Test
    void keluaran_native_mengirim_skema_sebagai_field_api() {
        MODEL.balas(teks(BENAR));

        pemilah.pilah("Transfer gagal, muncul {\"kode\": 51}");

        var format = MODEL.requestChat(0).get("response_format");
        assertThat(format.get("type").asString()).isEqualTo("json_schema");
        assertThat(format.at("/json_schema/strict").asBoolean()).isTrue(); // bawaan Spring AI
        assertThat(format.at("/json_schema/schema/required").toString())
                .isEqualTo("[\"kategori\",\"nominal\",\"ringkasan\"]");
        assertThat(format.at("/json_schema/schema/properties/nominal/type").toString())
                .isEqualTo("[\"integer\",\"null\"]");
        assertThat(isiUser(0)).contains("<email>\nTransfer gagal, muncul {\"kode\": 51}\n</email>")
                .doesNotContain("$schema");
    }

    record KeluhanLonggar(String ringkasan, @Nullable Long nominal) {}

    /** OpenAI membalas 400 untuk skema seperti ini. Server tiruan mengikuti aturan di dokumentasinya. */
    @Test
    void nullable_saja_membuat_field_opsional_dan_ditolak_mode_strict() {
        assertThatThrownBy(() -> builder.build().prompt("x").call()
                .entity(KeluhanLonggar.class, s -> s.useProviderStructuredOutput()))
                .hasMessageContaining("'required' must include every key in properties. Missing 'nominal'");
    }

    @Test
    void nominal_boleh_null_kalau_email_tidak_menyebut_angka() {
        MODEL.balas(teks("{\"kategori\":\"APLIKASI\",\"nominal\":null,\"ringkasan\":\"Aplikasi tidak bisa dibuka.\"}"));
        assertThat(pemilah.pilah("Aplikasi tidak bisa dibuka").nominal()).isNull();
        assertThat(MODEL.requestChat()).hasSize(1);
    }

    @Test
    void validateSchema_mengulang_dengan_menyebut_kesalahannya() {
        MODEL.balas(teks("{\"kategori\":\"ATM\",\"nominal\":null,\"ringkasan\":\"x\"}"), teks(BENAR));

        assertThat(pemilah.pilah("Transfer belum masuk").kategori()).isEqualTo(Keluhan.Kategori.TRANSFER);

        assertThat(MODEL.requestChat()).hasSize(2);
        assertThat(isiUser(1)).startsWith(isiUser(0)).contains("Output JSON validation failed because of: "
                + "does not have a value in the enumeration [\"KARTU\", \"TRANSFER\", \"APLIKASI\", \"LAINNYA\"]");
    }

    @Test
    void validateSchema_menyerah_setelah_empat_panggilan() {
        MODEL.balasSelalu(teks("Maaf, saya tidak bisa."));
        assertThatThrownBy(() -> pemilah.pilah("halo")).isInstanceOf(JacksonException.class);
        assertThat(MODEL.requestChat()).hasSize(4); // empat kali bayar
    }

    /** entity() membuang pagar ```json, tetapi validateSchema() memeriksa teks aslinya dulu. */
    @Test
    void json_berpagar_markdown_membuat_validateSchema_boros() {
        String berpagar = "```json\n" + BENAR + "\n```";
        MODEL.balasSelalu(teks(berpagar));

        assertThat(builder.build().prompt("x").call().entity(Keluhan.class).nominal()).isEqualTo(250_000L);
        assertThat(MODEL.requestChat()).hasSize(1);

        MODEL.bersihkan();
        MODEL.balasSelalu(teks(berpagar));
        assertThat(builder.build().prompt("x").call().entity(Keluhan.class, s -> s.validateSchema()).nominal())
                .isEqualTo(250_000L);
        assertThat(MODEL.requestChat()).hasSize(4); // hasilnya sama, biayanya empat kali
    }

    @Test
    void lolos_skema_belum_tentu_masuk_akal() {
        MODEL.balas(teks("{\"kategori\":\"TRANSFER\",\"nominal\":-5,\"ringkasan\":\"Transfer gagal\"}"));

        assertThatThrownBy(() -> pemilah.pilah("Transfer gagal"))
                .isInstanceOf(ConstraintViolationException.class).hasMessageContaining("nominal");
        assertThat(MODEL.requestChat()).hasSize(1); // validasi skema menganggapnya benar
    }

    @Test
    void daftar_objek_lewat_ParameterizedTypeReference() {
        MODEL.balas(teks("[" + BENAR + "," + BENAR + "]"));
        List<Keluhan> daftar = builder.build().prompt("x").call().entity(new ParameterizedTypeReference<>() {});
        assertThat(daftar).hasSize(2).allMatch(k -> k.kategori() == Keluhan.Kategori.TRANSFER);
    }

    /** Pesan user di request ke-n. Mesin template menulis akhir baris milik sistem operasi, jadi disamakan. */
    private static String isiUser(int request) {
        for (var pesan : MODEL.requestChat(request).get("messages")) {
            if ("user".equals(pesan.get("role").asString())) {
                return pesan.get("content").asString().replace("\r\n", "\n");
            }
        }
        throw new AssertionError("tidak ada pesan user");
    }
}
