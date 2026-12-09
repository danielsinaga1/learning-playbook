package id.playbook.roadmap.pool;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import static org.assertj.core.api.Assertions.assertThat;

@Timeout(30)
class UkuranPoolTest {

    @Test
    void batasCpuUntukTugasYangBanyakMenunggu() {
        // 64 core, menunggu bank 50 ms, menghitung 100 ms
        assertThat(UkuranPool.batasCpu(64, 1.0, 50, 100)).isEqualTo(96);
        // tugas murni CPU: tidak ada waktu tunggu, thread = jumlah core
        assertThat(UkuranPool.batasCpu(8, 1.0, 0, 100)).isEqualTo(8);
        // banyak menunggu I/O: 8 core, tunggu 900 ms, hitung 100 ms
        assertThat(UkuranPool.batasCpu(8, 1.0, 900, 100)).isEqualTo(80);
    }

    @Test
    void batasMemoriDanRekomendasiMengambilYangTerkecil() {
        int stack = UkuranPool.batasMemori(500, 5, 0.4);       // sisa 500 MB native, 5 MB per thread, cadangan 40%
        int heap = UkuranPool.batasMemori(1024, 10, 0.4);      // heap 1 GB, 10 MB objek kerja per thread
        assertThat(stack).isEqualTo(60);
        assertThat(heap).isEqualTo(61);
        assertThat(UkuranPool.rekomendasi(UkuranPool.batasCpu(64, 1.0, 50, 100), stack, heap)).isEqualTo(60);
    }
}
