package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.alir;
import static id.playbook.springai.ServerTiruan.teks;
import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class AlirTest extends UjiDenganServerTiruan {

    private static final String[] POTONGAN = {"Saldo", " minimum", " Rp50.000", ".\n\n- Reguler"};

    @Test
    void potongan_pertama_sampai_sebelum_jawaban_selesai() throws Exception {
        MODEL.balas(alir(300, POTONGAN));
        var request = permintaan("budi", "/asisten/alir")
                .POST(HttpRequest.BodyPublishers.ofString("{\"teks\":\"Saldo minimum?\"}")).build();

        var waktu = new ArrayList<Long>();
        var r = HTTP.send(request, HttpResponse.BodyHandlers.ofLines());
        r.body().filter(b -> b.startsWith("data:")).forEach(b -> waktu.add(System.nanoTime() / 1_000_000));

        assertThat(r.headers().firstValue("content-type").orElseThrow()).startsWith("text/event-stream");
        assertThat(waktu).hasSize(POTONGAN.length);
        assertThat(waktu.getLast() - waktu.getFirst()).isGreaterThan(600); // tiga jeda 300 ms
        assertThat(MODEL.requestChat(0).get("stream").asBoolean()).isTrue();
    }

    @Test
    void spasi_dan_baris_baru_selamat_karena_dibungkus_json() {
        MODEL.balas(alir(0, POTONGAN));

        String isi = kirim("budi", "/asisten/alir", "{\"teks\":\"Saldo minimum?\"}").body();

        assertThat(isi).contains("{\"teks\":\" minimum\"}", "{\"teks\":\".\\n\\n- Reguler\"}");
        String utuh = isi.lines().filter(b -> b.startsWith("data:"))
                .map(b -> JsonMapper.shared().readTree(b.substring(5)).get("teks").asString())
                .collect(Collectors.joining());
        assertThat(utuh).isEqualTo(String.join("", POTONGAN));
    }

    /** Contoh "Hello AI" di banyak tutorial: GET, pertanyaan di URL, dan mengembalikan String. */
    @Test
    void string_polos_ditampilkan_browser_sebagai_html() {
        String jahat = "<img src=x onerror=alert(1)>";
        MODEL.balas(teks(jahat), teks(jahat));

        var polos = jalankan(permintaan("budi", "/bermasalah/tanya?q=ulangi").header("Accept", "text/html").GET().build());
        assertThat(polos.headers().firstValue("content-type").orElseThrow()).startsWith("text/html");
        assertThat(polos.body()).isEqualTo(jahat); // kalau dibuka di browser, skripnya berjalan

        var json = jalankan(permintaan("budi", "/asisten/tanya").header("Accept", "text/html, */*")
                .POST(HttpRequest.BodyPublishers.ofString("{\"teks\":\"ulangi\"}")).build());
        assertThat(json.headers().firstValue("content-type").orElseThrow()).startsWith("application/json");
    }
}
