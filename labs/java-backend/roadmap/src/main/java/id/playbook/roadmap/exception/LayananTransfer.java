package id.playbook.roadmap.exception;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

public final class LayananTransfer {

    public static final List<String> LOG = new ArrayList<>();

    /** Exception domain yang membawa penyebab teknisnya (chaining). */
    public static class TransferGagalException extends RuntimeException {
        public TransferGagalException(String pesan, Throwable penyebab) {
            super(pesan, penyebab);
        }
    }

    private LayananTransfer() {
    }

    /** Multi-catch: satu blok untuk beberapa tipe yang tidak saling turunan. */
    public static String validasi(String nominal, String tanggalEfektif) {
        try {
            new BigDecimal(nominal);
            LocalDate.parse(tanggalEfektif);
            return "valid";
        } catch (NumberFormatException | DateTimeParseException e) {
            // e = null;   // error kompilasi: parameter multi-catch implisit final
            return "ditolak: " + e.getClass().getSimpleName();
        }
    }

    /** Precise rethrow: catch Exception lalu throw e, tetapi signature tetap spesifik. */
    public static void impor(boolean gagalBaca) throws IOException, SQLException {
        try {
            if (gagalBaca) throw new IOException("file mutasi tidak terbaca");
            throw new SQLException("koneksi database putus");
        } catch (Exception e) {
            LOG.add("impor gagal: " + e.getMessage());
            throw e;                    // compiler tahu isinya hanya IOException atau SQLException
        }
    }

    public static void transfer(String idTransaksi) {
        try {
            simpanJurnal(idTransaksi);
        } catch (SQLException e) {
            throw new TransferGagalException("transfer " + idTransaksi + " gagal", e);   // sertakan penyebab
        }
    }

    private static void simpanJurnal(String idTransaksi) throws SQLException {
        throw new SQLException("deadlock terdeteksi", "40P01");
    }

    public static int panjangNomor(String nomor) {
        return nomor.length();          // NPE "helpful": pesan menyebut nama variabel yang null
    }
}
