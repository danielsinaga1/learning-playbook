package id.playbook.springai.asisten;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/asisten")
class TanyaController {

    /** Batas panjang menahan biaya: setiap karakter masukan ditagih sebagai token. */
    record Pertanyaan(@NotBlank @Size(max = 1000) String teks) {}

    record Jawaban(String teks) {}

    record Potongan(String teks) {}

    private final ChatClient klien;

    TanyaController(@Qualifier("klienDasar") ChatClient klien) {
        this.klien = klien;
    }

    @PostMapping("/tanya")
    Jawaban tanya(@Valid @RequestBody Pertanyaan p) {
        return new Jawaban(klien.prompt().user(p.teks()).call().content());
    }

    /**
     * Setiap potongan dibungkus JSON, bukan teks polos: spasi di awal potongan hilang di Spring sebelum
     * 7.1, dan baris baru di teks polos pernah bisa merusak aliran (CVE-2026-22735).
     */
    @PostMapping(value = "/alir", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<Potongan> alir(@Valid @RequestBody Pertanyaan p) {
        return klien.prompt().user(p.teks()).stream().content().map(Potongan::new);
    }
}
