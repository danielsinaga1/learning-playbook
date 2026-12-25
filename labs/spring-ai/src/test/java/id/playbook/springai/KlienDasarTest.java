package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.model.openai.autoconfigure.OpenAiChatProperties;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.template.st.StTemplateRenderer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.source.MapConfigurationPropertySource;

class KlienDasarTest extends UjiDenganServerTiruan {

    @Autowired ChatClient.Builder builder;
    @Autowired ChatModel chatModel;

    @Test
    void request_hanya_berisi_yang_kita_atur() {
        MODEL.balas(teks("Buka 08.00 sampai 15.00."));

        var r = kirim("budi", "/asisten/tanya", "{\"teks\":\"Jam buka cabang?\"}");

        assertThat(r.body()).isEqualTo("{\"teks\":\"Buka 08.00 sampai 15.00.\"}");
        var terkirim = MODEL.requestChat(0);
        assertThat(terkirim.at("/messages/0/role").asString()).isEqualTo("system");
        assertThat(terkirim.at("/messages/1/role").asString()).isEqualTo("user");
        assertThat(terkirim.at("/messages/1/content").asString()).isEqualTo("Jam buka cabang?");
        // Tidak ada temperature atau max_tokens diam-diam: nilai bawaan ditentukan provider.
        assertThat(terkirim.propertyNames()).containsExactlyInAnyOrder("messages", "model");
    }

    @Test
    void masukan_kosong_atau_terlalu_panjang_ditolak_sebelum_model_dipanggil() {
        assertThat(kirim("budi", "/asisten/tanya", "{\"teks\":\" \"}").statusCode()).isEqualTo(400);
        assertThat(kirim("budi", "/asisten/tanya", "{\"teks\":\"" + "a".repeat(1001) + "\"}").statusCode())
                .isEqualTo(400);
        assertThat(MODEL.requestChat()).isEmpty();
    }

    @Test
    void options_di_panggilan_menggantikan_defaultOptions_bukan_menambah() {
        var klien = builder.defaultOptions(ChatOptions.builder().temperature(0.2).topP(0.9)).build();
        MODEL.balas(teks("a"), teks("b"));

        klien.prompt("halo").call().content();
        klien.prompt("halo").options(ChatOptions.builder().temperature(0.7)).call().content();

        var bawaan = MODEL.requestChat(0);
        assertThat(bawaan.get("temperature").asDouble()).isEqualTo(0.2);
        assertThat(bawaan.get("top_p").asDouble()).isEqualTo(0.9);
        var diganti = MODEL.requestChat(1);
        assertThat(diganti.get("temperature").asDouble()).isEqualTo(0.7);
        assertThat(diganti.has("top_p")).isFalse(); // ikut hilang bersama defaultOptions
        assertThat(diganti.get("model").asString()).isEqualTo("gpt-5.4-mini"); // dari application.properties, tetap ada
    }

    /** Opsi umum maxTokens menjadi max_tokens. Model OpenAI saat ini meminta max_completion_tokens. */
    @Test
    void maxTokens_umum_dan_maxCompletionTokens_mengirim_field_berbeda() {
        MODEL.balas(teks("a"), teks("b"));

        builder.defaultOptions(ChatOptions.builder().maxTokens(300)).build().prompt("halo").call().content();
        assertThat(MODEL.requestChat(0).get("max_tokens").asInt()).isEqualTo(300);
        assertThat(MODEL.requestChat(0).has("max_completion_tokens")).isFalse();

        builder.defaultOptions(OpenAiChatOptions.builder().maxCompletionTokens(300)).build().prompt("halo").call().content();
        assertThat(MODEL.requestChat(1).get("max_completion_tokens").asInt()).isEqualTo(300);
        assertThat(MODEL.requestChat(1).has("max_tokens")).isFalse();
    }

    /** Nama lama dari 1.x masih dibaca, tetapi berstatus usang. */
    @Test
    void properti_berawalan_options_masih_terbaca() {
        var sumber = new MapConfigurationPropertySource(Map.of("spring.ai.openai.chat.options.model", "model-lama"));
        var properti = new Binder(sumber).bind("spring.ai.openai.chat", OpenAiChatProperties.class).get();
        assertThat(properti.getModel()).isEqualTo("model-lama");
    }

    @Test
    void chatModel_langsung_menolak_ChatOptions_umum() {
        var umum = ChatOptions.builder().temperature(0.4).build();
        assertThatThrownBy(() -> chatModel.call(new Prompt("halo", umum))).isInstanceOf(ClassCastException.class);

        MODEL.balas(teks("a"));
        chatModel.call(new Prompt("halo", OpenAiChatOptions.builder().temperature(0.4).build()));
        assertThat(MODEL.requestChat(0).get("temperature").asDouble()).isEqualTo(0.4);
        assertThat(MODEL.requestChat(0).get("messages")).hasSize(1); // tidak ada system prompt atau advisor
    }

    @Test
    void kurung_kurawal_di_masukan_pengguna() {
        String masukan = "Muncul error {\"kode\": 51}";
        var klien = builder.build();
        MODEL.balas(teks("a"), teks("b"), teks("c"));

        // Tanpa param, teks tidak dirender sama sekali.
        klien.prompt().user(masukan).call().content();
        assertThat(MODEL.requestChat(0).at("/messages/0/content").asString()).isEqualTo(masukan);

        // Begitu ada satu param, SELURUH teks dianggap template, termasuk masukan yang ikut disambung.
        assertThatThrownBy(() -> klien.prompt()
                .user(u -> u.text("Nasabah {nama} menulis: " + masukan).param("nama", "Budi")).call().content())
                .isInstanceOf(IllegalArgumentException.class).hasMessage("The template string is not valid.");

        // Sebagai nilai param, masukan disalin apa adanya dan tidak dirender ulang.
        klien.prompt().user(u -> u.text("Nasabah {nama} menulis: {pesan}")
                .param("nama", "Budi").param("pesan", masukan + " {nama}")).call().content();
        assertThat(MODEL.requestChat(1).at("/messages/0/content").asString())
                .isEqualTo("Nasabah Budi menulis: " + masukan + " {nama}");

        // Kalau templatenya sendiri memuat JSON, ganti tanda pembatasnya.
        klien.prompt()
                .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
                .user(u -> u.text("Balas seperti {\"kode\": <kode>}").param("kode", 51)).call().content();
        assertThat(MODEL.requestChat(2).at("/messages/0/content").asString()).isEqualTo("Balas seperti {\"kode\": 51}");
    }

    @Test
    void setiap_suntikan_builder_adalah_objek_baru(@Autowired ChatClient.Builder lain) {
        assertThat(lain).isNotSameAs(builder);
    }
}
