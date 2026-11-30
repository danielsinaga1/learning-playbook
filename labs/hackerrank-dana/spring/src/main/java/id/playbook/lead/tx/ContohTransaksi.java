package id.playbook.lead.tx;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Jebakan @Transactional yang sering muncul di soal dan code review; dibuktikan oleh JebakanTransaksiTest. */
@Service
public class ContohTransaksi {

    private final JdbcTemplate jdbc;
    private final Pencatat pencatat;

    public ContohTransaksi(JdbcTemplate jdbc, Pencatat pencatat) {
        this.jdbc = jdbc;
        this.pencatat = pencatat;
    }

    // 1. Self-invocation: this.dalam() tidak lewat proxy.
    public boolean lewatThis() {
        return dalam();
    }

    @Transactional
    public boolean dalam() {
        return TransactionSynchronizationManager.isActualTransactionActive();
    }

    // 2. Checked exception: default-nya COMMIT, bukan rollback.
    @Transactional
    public void checkedException(String isi) throws Exception {
        jdbc.update("INSERT INTO catatan (isi) VALUES (?)", isi);
        throw new Exception("checked");
    }

    @Transactional(rollbackFor = Exception.class)
    public void checkedDenganRollbackFor(String isi) throws Exception {
        jdbc.update("INSERT INTO catatan (isi) VALUES (?)", isi);
        throw new Exception("checked");
    }

    // 3. Exception dari transaksi dalam (REQUIRED) ditelan: transaksi sudah ditandai rollback-only.
    @Transactional
    public void telanExceptionDalam(String isi) {
        jdbc.update("INSERT INTO catatan (isi) VALUES (?)", isi);
        try {
            pencatat.simpanLaluGagal(isi + "-dalam");
        } catch (IllegalStateException diabaikan) {
            // "aman", lanjut saja ... ternyata tidak
        }
    }

    // 4. REQUIRES_NEW: audit tetap tersimpan walau transaksi luar rollback.
    @Transactional
    public void gagalSetelahAudit(String isi) {
        jdbc.update("INSERT INTO catatan (isi) VALUES (?)", isi);
        pencatat.audit(isi);
        throw new IllegalStateException("gagal di luar");
    }
}
