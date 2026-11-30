package id.playbook.lead.review.awal;

import java.util.List;
import java.util.Map;

import id.playbook.lead.review.FraudClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Kode PR untuk latihan code review. Jangan dipakai di produksi. */
@Service
public class TransferService {

    private static final Logger log = LoggerFactory.getLogger(TransferService.class);
    private static final double TARIF_BIAYA = 0.0029; // 0,29%

    private final JdbcTemplate jdbc;
    private final FraudClient fraud;

    public TransferService(JdbcTemplate jdbc, FraudClient fraud) {
        this.jdbc = jdbc;
        this.fraud = fraud;
    }

    public String transfer(PermintaanTransfer req) {
        log.info("Transfer diminta: {}", req);
        return proses(req);
    }

    @Transactional
    public String proses(PermintaanTransfer req) {
        long saldo = jdbc.queryForObject(
                "SELECT saldo FROM akun WHERE id = ?", Long.class, req.dari());
        if (saldo < req.jumlah()) {
            return "SALDO_TIDAK_CUKUP";
        }
        fraud.periksa(req.dari(), req.jumlah());
        long biaya = (long) (req.jumlah() * TARIF_BIAYA);
        jdbc.update("UPDATE akun SET saldo = ? WHERE id = ?",
                saldo - req.jumlah() - biaya, req.dari());
        jdbc.update("UPDATE akun SET saldo = saldo + ? WHERE id = ?",
                req.jumlah(), req.ke());
        jdbc.update("INSERT INTO mutasi (id_transaksi, akun, jumlah, keterangan)"
                + " VALUES (?, ?, ?, ?)",
                req.idTransaksi(), req.dari(), -req.jumlah(), req.catatan());
        return "SUKSES";
    }

    public List<Map<String, Object>> cariMutasi(String akun, String kata) {
        return jdbc.queryForList("SELECT * FROM mutasi WHERE akun = '" + akun
                + "' AND keterangan LIKE '%" + kata + "%'");
    }
}
