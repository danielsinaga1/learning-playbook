package id.playbook.springai.obrolan;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.UUID;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/obrolan/{obrolanId}")
class ObrolanController {

    record Pesan(@NotBlank @Size(max = 1000) String teks) {}

    record Jawaban(String teks) {}

    private final ChatClient klien;
    private final SessionService sesi;

    ObrolanController(@Qualifier("klienObrolan") ChatClient klien, SessionService sesi) {
        this.klien = klien;
        this.sesi = sesi;
    }

    @PostMapping
    Jawaban kirim(@PathVariable UUID obrolanId, @Valid @RequestBody Pesan pesan, Principal login) {
        return new Jawaban(klien.prompt()
                .user(pesan.teks())
                .advisors(SessionAdvisors.session(idSesi(login, obrolanId)))
                .advisors(a -> a.param(AuditAdvisor.PENGGUNA, login.getName()))
                .call()
                .content());
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hapus(@PathVariable UUID obrolanId, Principal login) {
        sesi.delete(idSesi(login, obrolanId));
    }

    /** Pemilik sesi berasal dari login, bukan dari parameter, jadi id obrolan orang lain tidak berguna. */
    private static String idSesi(Principal login, UUID obrolanId) {
        return login.getName() + ":" + obrolanId;
    }
}
