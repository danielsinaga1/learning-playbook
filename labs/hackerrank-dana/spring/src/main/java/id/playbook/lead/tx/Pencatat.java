package id.playbook.lead.tx;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Bean kedua: dipanggil dari ContohTransaksi lewat proxy, jadi anotasinya berlaku. */
@Service
public class Pencatat {

    private final JdbcTemplate jdbc;

    public Pencatat(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public void simpanLaluGagal(String isi) {
        jdbc.update("INSERT INTO catatan (isi) VALUES (?)", isi);
        throw new IllegalStateException("gagal di dalam");
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void audit(String isi) {
        jdbc.update("INSERT INTO audit (isi) VALUES (?)", isi);
    }
}
