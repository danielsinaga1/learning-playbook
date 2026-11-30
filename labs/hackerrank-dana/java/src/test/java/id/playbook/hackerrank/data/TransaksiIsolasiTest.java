package id.playbook.hackerrank.data;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Dua koneksi yang diselang-seling langkah demi langkah: lost update, tiga cara mencegahnya, dan isolation level. */
class TransaksiIsolasiTest {

    private JdbcDataSource ds;
    private Connection c1;
    private Connection c2;

    @BeforeEach
    void siapkan() throws SQLException {
        ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:isolasi" + System.nanoTime() + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000");
        try (Connection c = ds.getConnection(); Statement st = c.createStatement()) {
            st.execute("CREATE TABLE akun (id VARCHAR(10) PRIMARY KEY, saldo BIGINT NOT NULL, versi BIGINT NOT NULL)");
            st.execute("INSERT INTO akun VALUES ('ani', 100, 0)");
        }
        c1 = ds.getConnection();
        c2 = ds.getConnection();
        c1.setAutoCommit(false);
        c2.setAutoCommit(false);
    }

    @AfterEach
    void tutup() throws SQLException {
        c1.close();
        c2.close();
    }

    @Test
    void lostUpdateBacaHitungTulisTanpaKunci() throws SQLException {
        long baca1 = saldo(c1); // 100
        long baca2 = saldo(c2); // 100
        ubah(c1, "UPDATE akun SET saldo = " + (baca1 - 70) + " WHERE id = 'ani'");
        c1.commit();
        ubah(c2, "UPDATE akun SET saldo = " + (baca2 - 70) + " WHERE id = 'ani'"); // menimpa hasil c1
        c2.commit();
        assertThat(saldo(c1)).isEqualTo(30); // dua kali tarik 70 dari saldo 100, keduanya "berhasil"
    }

    @Test
    void updateAtomikBersyaratMenolakPenarikanKedua() throws SQLException {
        String sql = "UPDATE akun SET saldo = saldo - 70 WHERE id = 'ani' AND saldo >= 70";
        assertThat(ubah(c1, sql)).isEqualTo(1);
        c1.commit();
        assertThat(ubah(c2, sql)).isZero(); // 0 baris: saldo tidak cukup, aplikasi membalas gagal
        c2.commit();
        assertThat(saldo(c1)).isEqualTo(30);
    }

    @Test
    void optimisticLockingDenganKolomVersi() throws SQLException {
        long versi1 = angka(c1, "SELECT versi FROM akun WHERE id = 'ani'");
        long versi2 = angka(c2, "SELECT versi FROM akun WHERE id = 'ani'");
        assertThat(ubah(c1, "UPDATE akun SET saldo = 30, versi = versi + 1 WHERE id = 'ani' AND versi = " + versi1)).isEqualTo(1);
        c1.commit();
        assertThat(ubah(c2, "UPDATE akun SET saldo = 30, versi = versi + 1 WHERE id = 'ani' AND versi = " + versi2)).isZero();
        c2.rollback(); // konflik: baca ulang lalu coba lagi, atau laporkan ke client
    }

    @Test
    void selectForUpdateMenahanTransaksiLainSampaiCommit() throws Exception {
        angka(c1, "SELECT saldo FROM akun WHERE id = 'ani' FOR UPDATE");
        CompletableFuture<Long> kedua = CompletableFuture.supplyAsync(() -> {
            try {
                return angka(c2, "SELECT saldo FROM akun WHERE id = 'ani' FOR UPDATE");
            } catch (SQLException e) {
                throw new IllegalStateException(e);
            }
        });
        Thread.sleep(300);
        assertThat(kedua).isNotDone(); // c2 menunggu kunci baris milik c1
        ubah(c1, "UPDATE akun SET saldo = saldo - 70 WHERE id = 'ani'");
        c1.commit();
        assertThat(kedua.get(5, TimeUnit.SECONDS)).isEqualTo(30); // c2 membaca nilai terbaru
        c2.commit();
    }

    @Test
    void readCommittedMengizinkanNonRepeatableRead() throws SQLException {
        c1.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
        assertThat(saldo(c1)).isEqualTo(100);
        ubah(c2, "UPDATE akun SET saldo = 30 WHERE id = 'ani'");
        c2.commit();
        assertThat(saldo(c1)).isEqualTo(30); // baca ulang dalam transaksi yang sama, hasil berubah
        c1.commit();
    }

    @Test
    void repeatableReadMembacaSnapshotYangSama() throws SQLException {
        c1.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);
        assertThat(saldo(c1)).isEqualTo(100);
        ubah(c2, "UPDATE akun SET saldo = 30 WHERE id = 'ani'");
        c2.commit();
        assertThat(saldo(c1)).isEqualTo(100); // tetap 100 sampai transaksi c1 selesai
        c1.commit();
        assertThat(saldo(c1)).isEqualTo(30);
    }

    private static long saldo(Connection c) throws SQLException {
        return angka(c, "SELECT saldo FROM akun WHERE id = 'ani'");
    }

    private static long angka(Connection c, String sql) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            rs.next();
            return rs.getLong(1);
        }
    }

    private static int ubah(Connection c, String sql) throws SQLException {
        try (Statement st = c.createStatement()) {
            return st.executeUpdate(sql);
        }
    }
}
