package id.playbook.lead.review.baik;

import java.util.List;
import java.util.Map;

import id.playbook.lead.review.FraudClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** Versi setelah review: setiap perubahan dibuktikan oleh ReviewTransferTest. */
@Service
public class TransferService {

    private static final Logger log = LoggerFactory.getLogger(TransferService.class);
    static final String AKUN_BIAYA = "PENDAPATAN-BIAYA";
    private static final long TARIF_BIAYA_BPS = 29; // 0,29% = 29 basis point

    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final FraudClient fraud;

    public TransferService(JdbcTemplate jdbc, PlatformTransactionManager tm, FraudClient fraud) {
        this.jdbc = jdbc;
        this.tx = new TransactionTemplate(tm);
        this.fraud = fraud;
    }

    public String transfer(PermintaanTransfer req) {
        log.info("Transfer diminta: id={} dari={} ke={} jumlah={}",
                req.idTransaksi(), req.dari(), req.ke(), req.jumlah());
        if (req.jumlah() <= 0 || req.dari().equals(req.ke())
                || AKUN_BIAYA.equals(req.dari()) || AKUN_BIAYA.equals(req.ke())) {
            throw new IllegalArgumentException("Jumlah harus > 0 dan kedua akun harus akun nasabah yang berbeda");
        }
        String tersimpan = hasilTersimpan(req.idTransaksi());
        if (tersimpan != null) {
            return tersimpan;                                   // retry: jawaban yang sama
        }
        fraud.periksa(req.dari(), req.jumlah());                // panggilan jaringan di LUAR transaksi
        try {
            return tx.execute(status -> pindahkan(req));        // tanpa self-invocation
        } catch (DuplicateKeyException retryParalel) {
            return hasilTersimpan(req.idTransaksi());
        }
    }

    /** Pembulatan half-up dengan aritmetika bilangan bulat, tanpa double. */
    static long biaya(long jumlah) {
        return Math.addExact(Math.multiplyExact(jumlah, TARIF_BIAYA_BPS), 5_000) / 10_000;
    }

    private String pindahkan(PermintaanTransfer req) {
        // Klaim ID transaksi lebih dulu; retry paralel tertahan PRIMARY KEY.
        jdbc.update("INSERT INTO idempoten (id_transaksi, hasil) VALUES (?, 'DIPROSES')",
                req.idTransaksi());
        // Kunci dua akun dengan urutan ID yang sama di semua transaksi, supaya tidak deadlock.
        boolean dariDulu = req.dari().compareTo(req.ke()) < 0;
        long saldoPertama = kunci(dariDulu ? req.dari() : req.ke());
        long saldoKedua = kunci(dariDulu ? req.ke() : req.dari());
        long saldoDari = dariDulu ? saldoPertama : saldoKedua;

        long biaya = biaya(req.jumlah());
        long totalDebit = Math.addExact(req.jumlah(), biaya);
        String hasil = "SALDO_TIDAK_CUKUP";
        if (saldoDari >= totalDebit) {
            ubahSaldo(req.dari(), -totalDebit);
            ubahSaldo(req.ke(), req.jumlah());
            ubahSaldo(AKUN_BIAYA, biaya);                       // akun biaya selalu dikunci terakhir
            catat(req.idTransaksi(), req.dari(), -totalDebit, req.catatan());
            catat(req.idTransaksi(), req.ke(), req.jumlah(), req.catatan());
            catat(req.idTransaksi(), AKUN_BIAYA, biaya, "Biaya transfer");
            hasil = "SUKSES";
        }
        jdbc.update("UPDATE idempoten SET hasil = ? WHERE id_transaksi = ?",
                hasil, req.idTransaksi());
        return hasil;
    }

    private long kunci(String akun) {
        List<Long> saldo = jdbc.queryForList(
                "SELECT saldo FROM akun WHERE id = ? FOR UPDATE", Long.class, akun);
        if (saldo.isEmpty()) {
            throw new AkunTidakDitemukanException(akun);       // runtime exception -> rollback
        }
        return saldo.get(0);
    }

    private void ubahSaldo(String akun, long delta) {
        int baris = jdbc.update("UPDATE akun SET saldo = saldo + ? WHERE id = ?", delta, akun);
        if (baris != 1) {
            throw new AkunTidakDitemukanException(akun);
        }
    }

    private void catat(String idTransaksi, String akun, long jumlah, String keterangan) {
        jdbc.update("INSERT INTO mutasi (id_transaksi, akun, jumlah, keterangan) VALUES (?, ?, ?, ?)",
                idTransaksi, akun, jumlah, keterangan);
    }

    private String hasilTersimpan(String idTransaksi) {
        List<String> hasil = jdbc.queryForList(
                "SELECT hasil FROM idempoten WHERE id_transaksi = ?", String.class, idTransaksi);
        return hasil.isEmpty() ? null : hasil.get(0);
    }

    public List<Map<String, Object>> cariMutasi(String akun, String kata) {
        String pola = "%" + kata.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
        return jdbc.queryForList(
                "SELECT id_transaksi, jumlah, keterangan FROM mutasi"
                        + " WHERE akun = ? AND keterangan LIKE ? ESCAPE '\\'",
                akun, pola);
    }
}
