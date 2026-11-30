package id.playbook.hackerrank.bayar;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;
import java.sql.Statement;
import javax.sql.DataSource;

/**
 * Pembayaran yang aman di-retry. Dalam SATU transaksi database:
 * klaim idempotency key -> kunci dua akun dengan urutan tetap -> potong saldo bersyarat
 * -> jurnal double-entry -> simpan hasil. Retry dengan key sama membaca hasil lama.
 */
public final class LayananPembayaran {

    public enum Status { BERHASIL, SALDO_KURANG, AKUN_TIDAK_ADA, TIDAK_VALID, INCONSISTENT_REQUEST }

    public static final String SKEMA = """
            CREATE TABLE akun (
              id    VARCHAR(32) PRIMARY KEY,
              saldo BIGINT NOT NULL CHECK (saldo >= 0)
            );
            CREATE TABLE idempotensi (
              merchant_id VARCHAR(32)  NOT NULL,
              partner_ref VARCHAR(64)  NOT NULL,
              sidik       VARCHAR(200) NOT NULL,
              hasil       VARCHAR(30)  NOT NULL,
              PRIMARY KEY (merchant_id, partner_ref)
            );
            CREATE TABLE jurnal (
              id     BIGINT AUTO_INCREMENT PRIMARY KEY,
              ref    VARCHAR(100) NOT NULL,
              akun   VARCHAR(32)  NOT NULL,
              debit  BIGINT NOT NULL,
              kredit BIGINT NOT NULL
            )
            """;

    private final DataSource ds;

    public LayananPembayaran(DataSource ds) {
        this.ds = ds;
    }

    public void buatSkema() throws SQLException {
        try (Connection c = ds.getConnection(); Statement st = c.createStatement()) {
            for (String perintah : SKEMA.split(";")) st.execute(perintah);
        }
    }

    public Status bayar(String merchantId, String partnerRef, String dari, String ke, long nominal)
            throws SQLException {
        String sidik = dari + "|" + ke + "|" + nominal;
        try (Connection c = ds.getConnection()) {
            c.setAutoCommit(false);
            try {
                Status lama = hasilTersimpan(c, merchantId, partnerRef, sidik);
                if (lama != null) { // retry: kembalikan hasil pertama tanpa memproses ulang
                    c.commit();
                    return lama;
                }
                klaim(c, merchantId, partnerRef, sidik); // request kembar yang bersamaan tertahan di sini
                Status s = proses(c, merchantId + ":" + partnerRef, dari, ke, nominal);
                simpanHasil(c, merchantId, partnerRef, s);
                c.commit();
                return s;
            } catch (SQLIntegrityConstraintViolationException kembar) {
                c.rollback(); // kalah balapan: baca hasil milik request pemenang
                Status lama = hasilTersimpan(c, merchantId, partnerRef, sidik);
                c.commit();
                if (lama == null) throw kembar;
                return lama;
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            }
        }
    }

    private Status proses(Connection c, String ref, String dari, String ke, long nominal) throws SQLException {
        if (nominal <= 0 || dari.equals(ke)) return Status.TIDAK_VALID;
        // Kunci kedua akun dengan urutan tetap (ID terkecil dulu): transfer A->B dan B->A tidak saling tunggu
        String pertama = dari.compareTo(ke) < 0 ? dari : ke;
        String kedua = pertama.equals(dari) ? ke : dari;
        if (!kunci(c, pertama) || !kunci(c, kedua)) return Status.AKUN_TIDAK_ADA;
        // Potong saldo bersyarat: saldo tidak pernah negatif
        try (PreparedStatement ps = c.prepareStatement(
                "UPDATE akun SET saldo = saldo - ? WHERE id = ? AND saldo >= ?")) {
            ps.setLong(1, nominal);
            ps.setString(2, dari);
            ps.setLong(3, nominal);
            if (ps.executeUpdate() == 0) return Status.SALDO_KURANG;
        }
        try (PreparedStatement ps = c.prepareStatement("UPDATE akun SET saldo = saldo + ? WHERE id = ?")) {
            ps.setLong(1, nominal);
            ps.setString(2, ke);
            ps.executeUpdate();
        }
        // Jurnal double-entry: untuk setiap ref, total debit = total kredit
        try (PreparedStatement ps = c.prepareStatement(
                "INSERT INTO jurnal (ref, akun, debit, kredit) VALUES (?, ?, ?, ?)")) {
            entri(ps, ref, dari, nominal, 0);
            entri(ps, ref, ke, 0, nominal);
            ps.executeBatch();
        }
        return Status.BERHASIL;
    }

    private static void entri(PreparedStatement ps, String ref, String akun, long debit, long kredit)
            throws SQLException {
        ps.setString(1, ref);
        ps.setString(2, akun);
        ps.setLong(3, debit);
        ps.setLong(4, kredit);
        ps.addBatch();
    }

    private static boolean kunci(Connection c, String akun) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement("SELECT saldo FROM akun WHERE id = ? FOR UPDATE")) {
            ps.setString(1, akun);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    private static Status hasilTersimpan(Connection c, String merchantId, String partnerRef, String sidik)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "SELECT sidik, hasil FROM idempotensi WHERE merchant_id = ? AND partner_ref = ?")) {
            ps.setString(1, merchantId);
            ps.setString(2, partnerRef);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                if (!rs.getString("sidik").equals(sidik)) return Status.INCONSISTENT_REQUEST;
                return Status.valueOf(rs.getString("hasil"));
            }
        }
    }

    private static void klaim(Connection c, String merchantId, String partnerRef, String sidik)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "INSERT INTO idempotensi (merchant_id, partner_ref, sidik, hasil) VALUES (?, ?, ?, 'DIPROSES')")) {
            ps.setString(1, merchantId);
            ps.setString(2, partnerRef);
            ps.setString(3, sidik);
            ps.executeUpdate();
        }
    }

    private static void simpanHasil(Connection c, String merchantId, String partnerRef, Status s)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "UPDATE idempotensi SET hasil = ? WHERE merchant_id = ? AND partner_ref = ?")) {
            ps.setString(1, s.name());
            ps.setString(2, merchantId);
            ps.setString(3, partnerRef);
            ps.executeUpdate();
        }
    }
}
