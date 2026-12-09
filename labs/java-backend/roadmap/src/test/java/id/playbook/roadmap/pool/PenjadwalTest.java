package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(30)
class PenjadwalTest {

    private static void tidur(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static List<Long> jarakMs(List<Long> waktuMulaiNano) {
        List<Long> jarak = new ArrayList<>();
        for (int i = 1; i < waktuMulaiNano.size(); i++) {
            jarak.add(TimeUnit.NANOSECONDS.toMillis(waktuMulaiNano.get(i) - waktuMulaiNano.get(i - 1)));
        }
        return jarak;
    }

    @Test
    void fixedRateDenganTugasLebihLambatDariPeriodeTidakPernahTumpangTindih() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newScheduledThreadPool(4);
        AtomicInteger sedangJalan = new AtomicInteger();
        AtomicInteger maks = new AtomicInteger();
        List<Long> mulai = Collections.synchronizedList(new ArrayList<>());
        ScheduledFuture<?> rekonsiliasi = penjadwal.scheduleAtFixedRate(() -> {
            maks.accumulateAndGet(sedangJalan.incrementAndGet(), Math::max);
            mulai.add(System.nanoTime());
            tidur(60);                                                   // lebih lama dari periode 20 ms
            sedangJalan.decrementAndGet();
        }, 0, 20, TimeUnit.MILLISECONDS);
        Thread.sleep(400);
        rekonsiliasi.cancel(false);
        penjadwal.shutdown();
        assertThat(penjadwal.awaitTermination(5, TimeUnit.SECONDS)).isTrue();

        assertThat(maks.get()).isEqualTo(1);                             // 4 thread pun, satu tugas periodik tidak paralel
        assertThat(jarakMs(mulai)).allSatisfy(ms -> assertThat(ms).isGreaterThanOrEqualTo(55));   // run berikut menunggu yang lama, bukan 20 ms
    }

    @Test
    void fixedDelayMenungguSetelahRunSebelumnyaSelesai() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newSingleThreadScheduledExecutor();
        List<Long> mulai = Collections.synchronizedList(new ArrayList<>());
        ScheduledFuture<?> retryPayout = penjadwal.scheduleWithFixedDelay(() -> {
            mulai.add(System.nanoTime());
            tidur(30);
        }, 0, 40, TimeUnit.MILLISECONDS);
        Thread.sleep(400);
        retryPayout.cancel(false);
        penjadwal.shutdown();
        assertThat(penjadwal.awaitTermination(5, TimeUnit.SECONDS)).isTrue();

        assertThat(mulai.size()).isGreaterThanOrEqualTo(3);
        assertThat(jarakMs(mulai)).allSatisfy(ms -> assertThat(ms).isGreaterThanOrEqualTo(65));  // sekitar 30 ms kerja + 40 ms jeda
    }

    @Test
    void exceptionMenghentikanTugasPeriodikTanpaLog() throws Exception {
        ScheduledExecutorService penjadwal = Executors.newSingleThreadScheduledExecutor();
        AtomicInteger jalan = new AtomicInteger();
        ScheduledFuture<?> kedaluwarsakanPending = penjadwal.scheduleAtFixedRate(() -> {
            if (jalan.incrementAndGet() == 3) {
                throw new IllegalStateException("gateway timeout");
            }
        }, 0, 10, TimeUnit.MILLISECONDS);
        assertThatThrownBy(() -> kedaluwarsakanPending.get(2, TimeUnit.SECONDS))
                .isInstanceOf(ExecutionException.class)
                .hasCauseInstanceOf(IllegalStateException.class);
        Thread.sleep(100);
        assertThat(jalan.get()).isEqualTo(3);                            // tidak ada run ke-4, dan tidak ada yang mencatat
        penjadwal.shutdown();
    }
}
