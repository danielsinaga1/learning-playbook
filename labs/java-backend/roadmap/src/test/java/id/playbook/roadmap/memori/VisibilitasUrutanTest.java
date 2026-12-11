package id.playbook.roadmap.memori;

import id.playbook.roadmap.UjiThread;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Timeout(120)
class VisibilitasUrutanTest {

    @Test
    void tanpaVolatileLoopTidakPernahMelihatFlagDenganVolatileBerhenti() throws Exception {
        UjiThread.Hasil biasa = UjiThread.jvmAnak(List.of(), Visibilitas.class, "biasa");
        UjiThread.Hasil tampak = UjiThread.jvmAnak(List.of(), Visibilitas.class, "volatile");
        System.out.print("biasa    -> " + biasa.keluaran());
        System.out.print("volatile -> " + tampak.keluaran());
        assertThat(tampak.keluaran()).contains("SELESAI");
        // Perilaku HotSpot JIT (C2), bukan jaminan spesifikasi: dengan -Xint loop ini bisa saja berhenti.
        assertThat(biasa.keluaran()).contains("MACET");
    }

    @Test
    void tulisLaluBacaBolehTertukarKecualiVolatile() throws InterruptedException {
        assumeTrue(Runtime.getRuntime().availableProcessors() >= 4, "tiga thread berputar butuh core sendiri");
        int putaran = 200_000;
        int biasa = UrutanTulisBaca.hitungNolNol(putaran, false);
        int tampak = UrutanTulisBaca.hitungNolNol(putaran, true);
        System.out.printf("r1 = r2 = 0 dari %d putaran: biasa %d, volatile %d%n", putaran, biasa, tampak);
        assertThat(tampak).isZero();                    // dijamin JMM: aksi volatile berurutan total
        assertThat(biasa).isPositive();                 // teramati di x86 dan ARM; frekuensinya tergantung mesin
    }
}
