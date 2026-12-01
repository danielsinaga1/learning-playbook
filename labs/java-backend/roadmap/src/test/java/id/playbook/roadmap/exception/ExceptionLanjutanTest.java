package id.playbook.roadmap.exception;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.sql.SQLException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ExceptionLanjutanTest {

    @Test
    void aturanFinally() {
        AlurFinally.LOG.clear();
        assertThat(AlurFinally.returnDariTry()).isEqualTo(1);
        assertThat(AlurFinally.LOG).containsExactly("finally tetap jalan setelah return");
        assertThat(AlurFinally.nilaiReturnSudahDisalin()).isEqualTo(1);
        assertThat(AlurFinally.returnDiFinallyMenelanException()).isEqualTo(-1);   // tidak ada exception sama sekali
        assertThatThrownBy(AlurFinally::throwDiFinallyMenggantiException)
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("dari finally")
                .satisfies(e -> assertThat(e.getSuppressed()).isEmpty());          // penyebab asli tidak tercatat
    }

    @Test
    void multiCatch() {
        assertThat(LayananTransfer.validasi("150000", "2026-12-01")).isEqualTo("valid");
        assertThat(LayananTransfer.validasi("15O000", "2026-12-01")).isEqualTo("ditolak: NumberFormatException");
        assertThat(LayananTransfer.validasi("150000", "01-12-2026")).isEqualTo("ditolak: DateTimeParseException");
    }

    @Test
    void preciseRethrowMempertahankanTipeAsli() {
        assertThatThrownBy(() -> LayananTransfer.impor(true)).isExactlyInstanceOf(IOException.class);
        assertThatThrownBy(() -> LayananTransfer.impor(false)).isExactlyInstanceOf(SQLException.class);
    }

    @Test
    void chainingMenyimpanPenyebabDanTampilSebagaiCausedBy() {
        Throwable t = catchThrowable(() -> LayananTransfer.transfer("TRX-9"));
        assertThat(t).isInstanceOf(LayananTransfer.TransferGagalException.class).hasMessage("transfer TRX-9 gagal");
        assertThat(t.getCause()).isInstanceOf(SQLException.class).hasMessage("deadlock terdeteksi");
        assertThat(((SQLException) t.getCause()).getSQLState()).isEqualTo("40P01");

        StringWriter teks = new StringWriter();
        t.printStackTrace(new PrintWriter(teks));
        assertThat(teks.toString())
                .contains("Caused by: java.sql.SQLException: deadlock terdeteksi")
                .containsPattern("\\.\\.\\. \\d+ more");            // frame yang sama dengan exception luar diringkas
    }

    @Test
    void helpfulNullPointerExceptionMenyebutNamaVariabel() {
        assertThatThrownBy(() -> LayananTransfer.panjangNomor(null))
                .isInstanceOf(NullPointerException.class)
                .hasMessage("Cannot invoke \"String.length()\" because \"nomor\" is null");
    }

    @Test
    void jvmBisaMembuangStackTraceExceptionYangSeringTerjadi() {
        // OmitStackTraceInFastThrow (aktif default): setelah ribuan NPE implisit dari kode yang sama dan sudah
        // dikompilasi C2, JVM memakai objek exception siap pakai TANPA stack trace dan tanpa pesan.
        // Method terpisah dipakai karena efeknya menempel di kode terkompilasi: memakai panjangNomor di sini
        // membuat test helpful NPE di atas ikut menerima pesan null.
        int iterasiSampaiKosong = -1;
        for (int i = 0; i < 2_000_000 && iterasiSampaiKosong < 0; i++) {
            try {
                panjangKode(null);
            } catch (NullPointerException e) {
                if (e.getStackTrace().length == 0) {
                    iterasiSampaiKosong = i;
                    assertThat(e.getMessage()).isNull();
                }
            }
        }
        assertThat(iterasiSampaiKosong).isPositive();
    }

    private static int panjangKode(String kode) {
        return kode.length();
    }

    private static Throwable catchThrowable(Runnable r) {
        try {
            r.run();
            return null;
        } catch (Throwable t) {
            return t;
        }
    }
}
