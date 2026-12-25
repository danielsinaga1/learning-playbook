package id.playbook.springai.obrolan;

import java.time.Instant;
import org.springframework.ai.session.SessionService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Spring AI mencatat masa berlaku sesi, tetapi tidak pernah menghapusnya sendiri. */
@Component
public class PembersihSesi {

    private final SessionService sesi;

    PembersihSesi(SessionService sesi) {
        this.sesi = sesi;
    }

    @Scheduled(cron = "0 15 * * * *") // setiap jam lewat 15 menit
    public int hapusYangKedaluwarsa() {
        return sesi.deleteExpiredSessions(Instant.now());
    }
}
