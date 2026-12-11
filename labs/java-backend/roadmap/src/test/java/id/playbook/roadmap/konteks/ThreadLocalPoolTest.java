package id.playbook.roadmap.konteks;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class ThreadLocalPoolTest {

    private final ExecutorService pool = Executors.newSingleThreadExecutor();

    @AfterEach
    void tutup() {
        pool.shutdownNow();
        KonteksJejak.hapus();
    }

    @Test
    void threadLocalTanpaHapusBocorKeTugasBerikutnya() throws Exception {
        pool.submit(() -> KonteksJejak.pasang("TRX-001")).get();             // tugas nasabah A lupa hapus()
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isEqualTo("TRX-001");   // tugas nasabah B melihatnya
    }

    @Test
    void inheritableThreadLocalHanyaDisalinSaatThreadDibuat() throws Exception {
        InheritableThreadLocal<String> cabang = new InheritableThreadLocal<>();
        cabang.set("JKT-01");
        try {
            assertThat(pool.submit(cabang::get).get()).isEqualTo("JKT-01");    // thread pool dibuat di sini, menyalin nilai
            cabang.set("SBY-02");
            assertThat(pool.submit(cabang::get).get()).isEqualTo("JKT-01");    // basi: thread pool tidak dibuat ulang
        } finally {
            cabang.remove();
        }
    }

    @Test
    void konteksDibawaEksplisitLaluDibersihkan() throws Exception {
        KonteksJejak.pasang("TRX-777");
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isNull();       // ThreadLocal tidak ikut pindah thread

        AtomicReference<String> terlihat = new AtomicReference<>();
        pool.submit(KonteksJejak.bawa(() -> terlihat.set(KonteksJejak.sekarang()))).get();
        assertThat(terlihat).hasValue("TRX-777");
        assertThat(pool.submit(KonteksJejak::sekarang).get()).isNull();       // dibersihkan setelah tugas

        String dariAsync = CompletableFuture.supplyAsync(KonteksJejak.bawaHasil(KonteksJejak::sekarang), pool).join();
        assertThat(dariAsync).isEqualTo("TRX-777");
    }
}
