package id.playbook.roadmap.exception;

import java.sql.SQLException;

/** Jalankan: java -cp target/classes id.playbook.roadmap.exception.BacaStackTrace */
public class BacaStackTrace {

    static class RepositoriJurnal {
        void simpan(String id) throws SQLException {
            throw new SQLException("duplicate key value violates unique constraint \"jurnal_pkey\"", "23505");
        }
    }

    static class LayananPembayaran {
        private final RepositoriJurnal repo = new RepositoriJurnal();

        void bayar(String id) {
            try {
                repo.simpan(id);
            } catch (SQLException e) {
                throw new IllegalStateException("pembayaran " + id + " gagal dicatat", e);
            }
        }
    }

    static class KontrolerPembayaran {
        private final LayananPembayaran layanan = new LayananPembayaran();

        void post(String id) {
            layanan.bayar(id);
        }
    }

    public static void main(String[] args) {
        new KontrolerPembayaran().post("PAY-20261201-0001");
    }
}
