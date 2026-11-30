package id.playbook.hackerrank.bayar;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import id.playbook.hackerrank.bayar.LayananPembayaran.Status;
import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class LayananPembayaranTest {

    private JdbcDataSource ds;
    private LayananPembayaran layanan;

    @BeforeEach
    void siapkan() throws SQLException {
        ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:bayar" + System.nanoTime() + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000");
        layanan = new LayananPembayaran(ds);
        layanan.buatSkema();
        jalankan("INSERT INTO akun VALUES ('ani', 100000), ('budi', 50000), ('cici', 0)");
    }

    @Test
    void berhasilMemindahkanSaldoDanJurnalSeimbang() throws SQLException {
        assertThat(layanan.bayar("M1", "INV-1", "ani", "budi", 30_000)).isEqualTo(Status.BERHASIL);
        assertThat(saldo("ani")).isEqualTo(70_000);
        assertThat(saldo("budi")).isEqualTo(80_000);
        assertThat(angka("SELECT SUM(debit) - SUM(kredit) FROM jurnal")).isZero();
        assertThat(angka("SELECT COUNT(*) FROM jurnal WHERE ref = 'M1:INV-1'")).isEqualTo(2);
    }

    @Test
    void retryDenganKeySamaTidakMemotongDuaKali() throws SQLException {
        for (int i = 0; i < 3; i++) {
            assertThat(layanan.bayar("M1", "INV-1", "ani", "budi", 30_000)).isEqualTo(Status.BERHASIL);
        }
        assertThat(saldo("ani")).isEqualTo(70_000);
        assertThat(angka("SELECT COUNT(*) FROM jurnal")).isEqualTo(2);
    }

    @Test
    void keySamaDetailBerbedaDitolakSebagaiInconsistentRequest() throws SQLException {
        layanan.bayar("M1", "INV-1", "ani", "budi", 30_000);
        assertThat(layanan.bayar("M1", "INV-1", "ani", "budi", 90_000)).isEqualTo(Status.INCONSISTENT_REQUEST);
        assertThat(saldo("ani")).isEqualTo(70_000);
        // partnerRef sama dari merchant LAIN adalah key berbeda (key = merchantId + partnerReferenceNo)
        assertThat(layanan.bayar("M2", "INV-1", "ani", "budi", 90_000)).isEqualTo(Status.SALDO_KURANG);
    }

    @Test
    void hasilGagalJugaDisimpanSehinggaRetryMendapatJawabanSama() throws SQLException {
        assertThat(layanan.bayar("M1", "INV-2", "cici", "ani", 5_000)).isEqualTo(Status.SALDO_KURANG);
        jalankan("UPDATE akun SET saldo = 10000 WHERE id = 'cici'"); // saldo diisi setelah gagal
        assertThat(layanan.bayar("M1", "INV-2", "cici", "ani", 5_000)).isEqualTo(Status.SALDO_KURANG);
        assertThat(layanan.bayar("M1", "INV-3", "cici", "ani", 5_000)).isEqualTo(Status.BERHASIL); // ID baru
        assertThat(saldo("cici")).isEqualTo(5_000);
    }

    @Test
    void validasiTidakMengubahSaldo() throws SQLException {
        assertThat(layanan.bayar("M1", "A", "ani", "zaki", 1_000)).isEqualTo(Status.AKUN_TIDAK_ADA);
        assertThat(layanan.bayar("M1", "B", "ani", "ani", 1_000)).isEqualTo(Status.TIDAK_VALID);
        assertThat(layanan.bayar("M1", "C", "ani", "budi", 0)).isEqualTo(Status.TIDAK_VALID);
        assertThat(saldo("ani")).isEqualTo(100_000);
        assertThat(angka("SELECT COUNT(*) FROM jurnal")).isZero();
    }

    @Test
    void sepuluhRequestKembarBersamaanHanyaSatuYangMemotongSaldo() throws Exception {
        List<Callable<Status>> tugas = new ArrayList<>();
        for (int i = 0; i < 10; i++) tugas.add(() -> layanan.bayar("M1", "INV-9", "ani", "budi", 60_000));
        ExecutorService pool = Executors.newFixedThreadPool(10);
        try {
            for (Future<Status> f : pool.invokeAll(tugas)) assertThat(f.get()).isEqualTo(Status.BERHASIL);
        } finally {
            pool.shutdown();
        }
        assertThat(saldo("ani")).isEqualTo(40_000);
        assertThat(angka("SELECT COUNT(*) FROM jurnal")).isEqualTo(2);
    }

    @Test
    void transferBolakBalikBersamaanTanpaDeadlockDanTotalUangTetap() throws Exception {
        List<Callable<Status>> tugas = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            int n = i;
            tugas.add(() -> layanan.bayar("M1", "AB-" + n, "ani", "budi", 1_000));
            tugas.add(() -> layanan.bayar("M1", "BA-" + n, "budi", "ani", 1_000));
        }
        ExecutorService pool = Executors.newFixedThreadPool(16);
        try {
            for (Future<Status> f : pool.invokeAll(tugas)) assertThat(f.get()).isEqualTo(Status.BERHASIL);
        } finally {
            pool.shutdown();
        }
        assertThat(saldo("ani") + saldo("budi")).isEqualTo(150_000);
        assertThat(angka("SELECT SUM(debit) - SUM(kredit) FROM jurnal")).isZero();
    }

    private long saldo(String akun) throws SQLException {
        return angka("SELECT saldo FROM akun WHERE id = '" + akun + "'");
    }

    private long angka(String sql) throws SQLException {
        try (Connection c = ds.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            rs.next();
            return rs.getLong(1);
        }
    }

    private void jalankan(String sql) throws SQLException {
        try (Connection c = ds.getConnection(); Statement st = c.createStatement()) {
            st.execute(sql);
        }
    }
}
