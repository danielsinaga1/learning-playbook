package id.playbook.springai;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Endpoint bergaya tutorial yang sengaja salah, hanya ada di test, untuk memperlihatkan akibatnya. */
@RestController
@RequestMapping("/bermasalah")
class ContohBermasalah {

    private final ChatClient dasar;
    private final ChatClient obrolan;

    ContohBermasalah(@Qualifier("klienDasar") ChatClient dasar, @Qualifier("klienObrolan") ChatClient obrolan) {
        this.dasar = dasar;
        this.obrolan = obrolan;
    }

    /** Pertanyaan ada di URL dan jawabannya String polos, jadi browser menampilkannya sebagai HTML. */
    @GetMapping("/tanya")
    String tanya(@RequestParam String q) {
        return dasar.prompt().user(q).call().content();
    }

    /** Id percakapan dari parameter: siapa pun yang tahu nilainya bisa membaca riwayat itu. */
    @PostMapping("/obrolan")
    String obrolan(@RequestParam String userId, @RequestBody String teks) {
        return obrolan.prompt().user(teks).advisors(SessionAdvisors.session(userId)).call().content();
    }
}
