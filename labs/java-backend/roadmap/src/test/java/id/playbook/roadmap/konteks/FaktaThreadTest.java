package id.playbook.roadmap.konteks;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Function;
import java.util.stream.Collectors;

import static id.playbook.roadmap.UjiThread.tunggu;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Timeout(60)
class FaktaThreadTest {

    @Test
    void getIdDitinggalkanThreadIdFinal() throws Exception {
        Method getId = Thread.class.getMethod("getId");
        Method threadId = Thread.class.getMethod("threadId");
        assertThat(getId.getAnnotation(Deprecated.class).since()).isEqualTo("19");
        assertThat(Modifier.isFinal(getId.getModifiers())).isFalse();      // subclass bisa menimpanya
        assertThat(Modifier.isFinal(threadId.getModifiers())).isTrue();
        assertThat(new IllegalThreadStateException()).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @SuppressWarnings("removal")
    void stopDanSuspendTidakLagiBerfungsi() {
        Thread t = new Thread(() -> { });
        assertThatThrownBy(t::stop).isInstanceOf(UnsupportedOperationException.class);      // sejak JDK 20
        assertThatThrownBy(t::suspend).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void threadSistemJvmSemuanyaDaemon() {
        Map<String, Thread> semua = Thread.getAllStackTraces().keySet().stream()
                .collect(Collectors.toMap(Thread::getName, Function.identity(), (x, y) -> x));
        List<String> sistem = List.of("Reference Handler", "Finalizer", "Signal Dispatcher", "Common-Cleaner");
        assertThat(semua).containsKeys(sistem.toArray(String[]::new));
        assertThat(sistem).allSatisfy(nama -> assertThat(semua.get(nama).isDaemon()).as(nama).isTrue());
        assertThat(semua.get("Reference Handler").getPriority()).isEqualTo(Thread.MAX_PRIORITY);
    }

    @Test
    void setDaemonHanyaDitolakSelamaThreadHidup() throws InterruptedException {
        CountDownLatch lepas = new CountDownLatch(1);
        Thread hidup = Thread.ofPlatform().start(() -> tunggu(lepas));
        assertThatThrownBy(() -> hidup.setDaemon(true)).isInstanceOf(IllegalThreadStateException.class);
        lepas.countDown();
        hidup.join();
        hidup.setDaemon(true);                     // sudah TERMINATED: tidak ditolak, tetapi juga tidak berarti apa-apa
        assertThat(hidup.isDaemon()).isTrue();
    }

    @Test
    void finallyThreadDaemonTidakDijalankanSaatJvmKeluar() throws Exception {
        UjiThread.Hasil hasil = UjiThread.jvmAnak(List.of(), DemoDaemon.class);
        System.out.print(hasil.keluaran());
        assertThat(hasil.kodeKeluar()).isZero();
        assertThat(hasil.keluaran())
                .contains("daemon: mulai kirim laporan harian", "main: selesai", "hook: tutup koneksi laporan")
                .doesNotContain("daemon: finally dijalankan", "daemon: diinterupsi", "daemon: laporan terkirim");
    }

    @Test
    void virtualThreadSelaluDaemonPrioritasTetapTanpaNama() throws InterruptedException {
        Thread vt = Thread.ofVirtual().unstarted(() -> { });
        assertThat(vt.getName()).isEmpty();
        assertThatThrownBy(() -> vt.setDaemon(false))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not legal for virtual threads");
        vt.setPriority(Thread.MAX_PRIORITY);                                 // diabaikan
        assertThat(vt.getPriority()).isEqualTo(Thread.NORM_PRIORITY);

        AtomicReference<String> diDalam = new AtomicReference<>();
        Thread transfer = Thread.ofVirtual().name("transfer-", 1).start(() -> {
            try {
                Thread.sleep(Duration.ofMillis(10));                         // overload Duration sejak JDK 19
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            diDalam.set(Thread.currentThread().toString());
        });
        transfer.join();
        assertThat(diDalam.get()).contains(",transfer-1]/runnable@ForkJoinPool-");   // terlihat carrier-nya
        assertThat(transfer.toString()).endsWith("/terminated");
    }
}
