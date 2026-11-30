package id.playbook.hackerrank.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

import org.junit.jupiter.api.Test;

class TokenBucketTest {

    private static final long MS = 1_000_000L;
    private final AtomicLong jam = new AtomicLong(1_000 * MS);

    @Test
    void burstSampaiKapasitasLaluDitolak() {
        TokenBucket b = new TokenBucket(5, 5, jam::get);
        for (int i = 0; i < 5; i++) assertThat(b.coba()).isTrue();
        assertThat(b.coba()).isFalse();
    }

    @Test
    void terisiSesuaiLajuDanTidakMelebihiKapasitas() {
        TokenBucket b = new TokenBucket(5, 5, jam::get); // 1 token per 200 ms
        for (int i = 0; i < 5; i++) b.coba();
        jam.addAndGet(199 * MS);
        assertThat(b.coba()).isFalse();
        jam.addAndGet(1 * MS);
        assertThat(b.coba()).isTrue();
        jam.addAndGet(3_600_000 * MS); // diam satu jam
        int lolos = 0;
        while (b.coba()) lolos++;
        assertThat(lolos).isEqualTo(5);
    }

    @Test
    void nilaiRetryAfter() {
        TokenBucket b = new TokenBucket(1, 5, jam::get);
        assertThat(b.msSampaiTokenBerikutnya()).isZero();
        b.coba();
        assertThat(b.msSampaiTokenBerikutnya()).isEqualTo(200);
        jam.addAndGet(50 * MS);
        assertThat(b.msSampaiTokenBerikutnya()).isEqualTo(150);
    }

    @Test
    void amanDipakaiBanyakThreadTanpaKelebihanIzin() throws Exception {
        TokenBucket b = new TokenBucket(100, 1, jam::get); // jam diam: hanya 100 izin
        AtomicInteger lolos = new AtomicInteger();
        CountDownLatch mulai = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int t = 0; t < 8; t++) {
            Thread th = new Thread(() -> {
                try {
                    mulai.await();
                } catch (InterruptedException e) {
                    return;
                }
                for (int i = 0; i < 1_000; i++) if (b.coba()) lolos.incrementAndGet();
            });
            threads.add(th);
            th.start();
        }
        mulai.countDown();
        for (Thread th : threads) th.join();
        assertThat(lolos.get()).isEqualTo(100);
    }

    @Test
    void parameterTidakValidDitolak() {
        assertThatThrownBy(() -> new TokenBucket(0, 5, jam::get)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new TokenBucket(5, 0, jam::get)).isInstanceOf(IllegalArgumentException.class);
    }
}
