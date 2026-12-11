package id.playbook.roadmap.thread;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ThreadDasarTest {

    static void tunggu(Thread t, Thread.State harapan) throws InterruptedException {
        long batas = System.nanoTime() + 5_000_000_000L;
        while (t.getState() != harapan && System.nanoTime() < batas) Thread.sleep(5);
        assertThat(t.getState()).isEqualTo(harapan);
    }

    @Test
    void runMenjalankanDiThreadPemanggilStartMembuatThreadBaru() throws InterruptedException {
        List<String> nama = new CopyOnWriteArrayList<>();
        Thread t = new Thread(() -> nama.add(Thread.currentThread().getName()), "pekerja-settlement");
        t.run();                       // pemanggilan method biasa: berjalan di thread test
        t.start();                     // thread baru
        t.join();
        assertThat(nama).containsExactly(Thread.currentThread().getName(), "pekerja-settlement");
        assertThatThrownBy(t::start).isInstanceOf(IllegalThreadStateException.class);   // tidak bisa start dua kali
    }

    @Test
    void enamStatusThread() throws InterruptedException {
        Object kunci = new Object();
        Thread blocked = new Thread(() -> { synchronized (kunci) { } });
        Thread waiting = new Thread(() -> {
            synchronized (kunci) {
                try { kunci.wait(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        });
        Thread timed = new Thread(() -> {
            try { Thread.sleep(60_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        assertThat(timed.getState()).isEqualTo(Thread.State.NEW);

        waiting.start();
        tunggu(waiting, Thread.State.WAITING);          // wait() melepas kunci
        timed.start();
        tunggu(timed, Thread.State.TIMED_WAITING);
        synchronized (kunci) {
            blocked.start();
            tunggu(blocked, Thread.State.BLOCKED);     // menunggu monitor yang dipegang thread test
            kunci.notifyAll();
        }
        timed.interrupt();
        for (Thread t : List.of(blocked, waiting, timed)) {
            t.join(5_000);
            assertThat(t.getState()).isEqualTo(Thread.State.TERMINATED);
        }
    }

    @Test
    void menungguSocketTerlihatRunnableBukanWaiting() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 10, InetAddress.getLoopbackAddress());
             Socket klien = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
             Socket sisiServer = server.accept()) {
            Thread pembaca = Thread.ofPlatform().start(() -> {
                try {
                    klien.getInputStream().read();          // blok di kode native menunggu data
                } catch (IOException ditutup) {
                    // socket ditutup di akhir test
                }
            });
            Thread.sleep(300);
            assertThat(pembaca.getState()).isEqualTo(Thread.State.RUNNABLE);   // bukan WAITING/BLOCKED
            klien.close();
            pembaca.join(5_000);
        }
    }

    @Test
    void interruptMembangunkanSleepDanFlagnyaDibersihkan() throws InterruptedException {
        AtomicBoolean flagDiCatch = new AtomicBoolean(true);
        AtomicBoolean flagSetelahDipulihkan = new AtomicBoolean(false);
        Thread t = new Thread(() -> {
            try {
                Thread.sleep(60_000);
            } catch (InterruptedException e) {
                flagDiCatch.set(Thread.currentThread().isInterrupted());    // false: JVM membersihkan flag
                Thread.currentThread().interrupt();                         // pulihkan untuk pemanggil di atas
                flagSetelahDipulihkan.set(Thread.currentThread().isInterrupted());
            }
        });
        t.start();
        tunggu(t, Thread.State.TIMED_WAITING);
        t.interrupt();
        t.join();
        assertThat(flagDiCatch).isFalse();
        assertThat(flagSetelahDipulihkan).isTrue();
    }

    @Test
    void pembatalanKooperatifLewatFlagInterrupt() throws InterruptedException {
        AtomicInteger diproses = new AtomicInteger();
        Thread rekonsiliasi = new Thread(() -> {
            for (int i = 0; i < 1_000_000_000 && !Thread.currentThread().isInterrupted(); i++) {
                diproses.incrementAndGet();             // pekerjaan CPU: tidak ada sleep yang bisa dibangunkan
            }
        });
        rekonsiliasi.start();
        Thread.sleep(50);
        rekonsiliasi.interrupt();                       // hanya menyetel flag; thread yang memutuskan berhenti
        rekonsiliasi.join(5_000);
        assertThat(rekonsiliasi.isAlive()).isFalse();
        assertThat(diproses.get()).isPositive().isLessThan(1_000_000_000);
    }

    @Test
    void interruptedStaticMembersihkanFlag() {
        Thread.currentThread().interrupt();
        assertThat(Thread.interrupted()).isTrue();      // membaca DAN membersihkan
        assertThat(Thread.interrupted()).isFalse();
    }

    @Test
    void daemonDitentukanSebelumStart() throws InterruptedException {
        AtomicBoolean lepas = new AtomicBoolean();
        Thread t = new Thread(() -> {
            while (!lepas.get()) Thread.onSpinWait();       // tetap hidup sampai pemeriksaan di bawah selesai
        });
        assertThat(t.isDaemon()).isEqualTo(Thread.currentThread().isDaemon());   // diwarisi dari pembuatnya
        t.setDaemon(true);
        t.start();
        assertThatThrownBy(() -> t.setDaemon(false)).isInstanceOf(IllegalThreadStateException.class);   // hanya selama hidup
        lepas.set(true);
        t.join();
        assertThat(Thread.ofVirtual().unstarted(() -> { }).isDaemon()).isTrue();   // virtual thread selalu daemon
    }

    @Test
    void callableMengembalikanNilaiDanExceptionDibungkus() throws Exception {
        Callable<Long> hitungSaldo = () -> 1_500_000L;
        Callable<Long> gagal = () -> { throw new IllegalStateException("rekening dibekukan"); };
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<Long> ok = pool.submit(hitungSaldo);
            Future<Long> rusak = pool.submit(gagal);
            assertThat(ok.get()).isEqualTo(1_500_000L);
            assertThatThrownBy(rusak::get)
                    .isInstanceOf(ExecutionException.class)
                    .hasCauseInstanceOf(IllegalStateException.class);
        }
    }
}
