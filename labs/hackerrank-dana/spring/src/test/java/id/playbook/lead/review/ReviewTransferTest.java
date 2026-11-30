package id.playbook.lead.review;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import id.playbook.lead.review.baik.AkunTidakDitemukanException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Setiap temuan review dibuktikan dua kali: kode PR (awal) menunjukkan bug-nya, versi baik tidak.
 * Data awal: A = 100.000, B = 80.000, C = 0, PENDAPATAN-BIAYA = 0 (total 180.000).
 */
@SpringBootTest(classes = ReviewTransferTest.Konfigurasi.class,
        properties = "spring.sql.init.schema-locations=classpath:review/schema.sql")
class ReviewTransferTest {

    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    @Import({id.playbook.lead.review.awal.TransferService.class,
            id.playbook.lead.review.baik.TransferService.class})
    static class Konfigurasi {

        @Bean
        FraudPalsu fraudPalsu() {
            return new FraudPalsu();
        }
    }

    /** Mencatat apakah dipanggil di dalam transaksi, dan bisa menyisipkan satu aksi (simulasi request lain). */
    static class FraudPalsu implements FraudClient {
        final List<Boolean> dalamTransaksi = new CopyOnWriteArrayList<>();
        volatile Runnable sisipan;

        @Override
        public void periksa(String akun, long jumlah) {
            dalamTransaksi.add(TransactionSynchronizationManager.isActualTransactionActive());
            Runnable aksi = sisipan;
            sisipan = null;
            if (aksi != null) {
                aksi.run();
            }
        }
    }

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    FraudPalsu fraud;

    @Autowired
    id.playbook.lead.review.awal.TransferService awal;

    @Autowired
    id.playbook.lead.review.baik.TransferService baik;

    @BeforeEach
    void dataAwal() {
        jdbc.update("DELETE FROM mutasi");
        jdbc.update("DELETE FROM idempoten");
        jdbc.update("DELETE FROM akun");
        jdbc.update("INSERT INTO akun VALUES ('A', 100000), ('B', 80000), ('C', 0), ('PENDAPATAN-BIAYA', 0)");
        fraud.dalamTransaksi.clear();
        fraud.sisipan = null;
    }

    private static id.playbook.lead.review.awal.PermintaanTransfer reqAwal(String id, String dari, String ke, long jumlah) {
        return new id.playbook.lead.review.awal.PermintaanTransfer(id, dari, ke, jumlah, "Bayar arisan", "123456");
    }

    private static id.playbook.lead.review.baik.PermintaanTransfer reqBaik(String id, String dari, String ke, long jumlah) {
        return new id.playbook.lead.review.baik.PermintaanTransfer(id, dari, ke, jumlah, "Bayar arisan");
    }

    private long saldo(String akun) {
        return jdbc.queryForObject("SELECT saldo FROM akun WHERE id = ?", Long.class, akun);
    }

    private long totalUang() {
        return jdbc.queryForObject("SELECT SUM(saldo) FROM akun", Long.class);
    }

    private long jumlahMutasi(String idTransaksi) {
        return jdbc.queryForObject("SELECT COALESCE(SUM(jumlah), 0) FROM mutasi WHERE id_transaksi = ?",
                Long.class, idTransaksi);
    }

    private static ListAppender<ILoggingEvent> pasangAppender(Class<?> kelas) {
        ListAppender<ILoggingEvent> appender = new ListAppender<>();
        appender.start();
        ((Logger) LoggerFactory.getLogger(kelas)).addAppender(appender);
        return appender;
    }

    /** Menjalankan request lain di thread terpisah dan menunggunya selesai (exception diteruskan). */
    private static void requestLain(Runnable aksi) {
        try {
            CompletableFuture.runAsync(aksi).get(10, TimeUnit.SECONDS);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    @Test
    void temuan01_pinIkutTercatatDiLog() {
        ListAppender<ILoggingEvent> logAwal = pasangAppender(id.playbook.lead.review.awal.TransferService.class);
        awal.transfer(reqAwal("T1", "A", "B", 10_000));
        assertThat(logAwal.list).extracting(ILoggingEvent::getFormattedMessage)
                .anyMatch(pesan -> pesan.contains("pin=123456"));

        ListAppender<ILoggingEvent> logBaik = pasangAppender(id.playbook.lead.review.baik.TransferService.class);
        baik.transfer(reqBaik("T2", "A", "B", 10_000));
        assertThat(logBaik.list).extracting(ILoggingEvent::getFormattedMessage)
                .anyMatch(pesan -> pesan.contains("id=T2"))
                .noneMatch(pesan -> pesan.contains("123456"));
    }

    @Test
    void temuan02_selfInvocationMembuatTransactionalDiabaikan() {
        awal.transfer(reqAwal("T1", "A", "B", 10_000));    // transfer() -> this.proses(): tanpa proxy
        awal.proses(reqAwal("T2", "A", "B", 10_000));      // dipanggil dari luar: lewat proxy
        assertThat(fraud.dalamTransaksi).containsExactly(false, true);
    }

    @Test
    void temuan03_jumlahNegatifMembalikArahTransfer() {
        awal.transfer(reqAwal("T1", "A", "B", -50_000));
        assertThat(saldo("A")).isEqualTo(150_145);         // A justru bertambah 50.000 + "biaya" 145
        assertThat(saldo("B")).isEqualTo(30_000);

        dataAwal();
        assertThatThrownBy(() -> baik.transfer(reqBaik("T2", "A", "B", -50_000)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(saldo("A")).isEqualTo(100_000);
    }

    @Test
    void temuan04_05_bacaUbahTulisDanPanggilanJaringanMembukaCelahRace() {
        // Saat transfer T1 menunggu fraud check, transfer T2 dari akun yang sama berjalan di thread lain.
        fraud.sisipan = () -> requestLain(() -> awal.transfer(reqAwal("T2", "A", "C", 60_000)));
        assertThat(awal.transfer(reqAwal("T1", "A", "B", 60_000))).isEqualTo("SUKSES");
        assertThat(saldo("B")).isEqualTo(140_000);
        assertThat(saldo("C")).isEqualTo(60_000);          // dua transfer 60.000 sama-sama masuk ...
        assertThat(saldo("A")).isEqualTo(39_826);          // ... tetapi A hanya terdebit sekali (lost update)
        assertThat(totalUang()).isEqualTo(239_826);        // uang tercipta 59.826

        dataAwal();
        fraud.sisipan = () -> requestLain(() -> baik.transfer(reqBaik("T4", "A", "C", 60_000)));
        assertThat(baik.transfer(reqBaik("T3", "A", "B", 60_000))).isEqualTo("SALDO_TIDAK_CUKUP");
        assertThat(saldo("A")).isEqualTo(39_826);
        assertThat(totalUang()).isEqualTo(180_000);
        assertThat(fraud.dalamTransaksi).containsOnly(false); // fraud check di luar transaksi
    }

    @Test
    void temuan06_doubleDanPemotonganMembuatBiayaKurang() {
        assertThat(10_000 * 0.0029).isEqualTo(28.999999999999996);
        awal.transfer(reqAwal("T1", "A", "B", 10_000));
        assertThat(100_000 - 10_000 - saldo("A")).isEqualTo(28);   // seharusnya 29

        dataAwal();
        baik.transfer(reqBaik("T2", "A", "B", 10_000));
        assertThat(100_000 - 10_000 - saldo("A")).isEqualTo(29);
        baik.transfer(reqBaik("T3", "B", "C", 12_345));            // 35,8005 -> 36 (half-up)
        assertThat(90_000 - 12_345 - saldo("B")).isEqualTo(36);
    }

    @Test
    void temuan07_cekSaldoTidakMemperhitungkanBiaya() {
        jdbc.update("UPDATE akun SET saldo = 10000 WHERE id = 'A'");
        assertThat(awal.transfer(reqAwal("T1", "A", "B", 10_000))).isEqualTo("SUKSES");
        assertThat(saldo("A")).isEqualTo(-28);

        dataAwal();
        jdbc.update("UPDATE akun SET saldo = 10000 WHERE id = 'A'");
        assertThat(baik.transfer(reqBaik("T2", "A", "B", 10_000))).isEqualTo("SALDO_TIDAK_CUKUP");
        assertThat(saldo("A")).isEqualTo(10_000);
    }

    @Test
    void temuan08_akunTujuanTidakAdaTetapDilaporkanSukses() {
        assertThat(awal.transfer(reqAwal("T1", "A", "TIDAK-ADA", 10_000))).isEqualTo("SUKSES");
        assertThat(totalUang()).isEqualTo(180_000 - 10_028);         // uang hilang

        dataAwal();
        assertThatThrownBy(() -> baik.transfer(reqBaik("T2", "A", "TIDAK-ADA", 10_000)))
                .isInstanceOf(AkunTidakDitemukanException.class);
        assertThat(saldo("A")).isEqualTo(100_000);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM idempoten", Integer.class)).isZero();
    }

    @Test
    void temuan09_biayaTidakDibukukanDanMutasiHanyaSatuSisi() {
        awal.transfer(reqAwal("T1", "A", "B", 10_000));
        assertThat(totalUang()).isEqualTo(180_000 - 28);
        assertThat(jumlahMutasi("T1")).isEqualTo(-10_000);

        dataAwal();
        baik.transfer(reqBaik("T2", "A", "B", 10_000));
        assertThat(totalUang()).isEqualTo(180_000);
        assertThat(saldo("PENDAPATAN-BIAYA")).isEqualTo(29);
        assertThat(jumlahMutasi("T2")).isZero();                    // debit + kredit + biaya = 0
    }

    @Test
    void temuan10_retryMemindahkanUangDuaKali() {
        awal.transfer(reqAwal("T1", "A", "B", 10_000));
        assertThatThrownBy(() -> awal.transfer(reqAwal("T1", "A", "B", 10_000)))
                .isInstanceOf(DuplicateKeyException.class);
        assertThat(saldo("A")).isEqualTo(100_000 - 2 * 10_028);       // gagal, tetapi uang sudah pindah lagi
        assertThat(saldo("B")).isEqualTo(100_000);

        dataAwal();
        assertThat(baik.transfer(reqBaik("T2", "A", "B", 10_000))).isEqualTo("SUKSES");
        assertThat(baik.transfer(reqBaik("T2", "A", "B", 10_000))).isEqualTo("SUKSES");
        assertThat(saldo("A")).isEqualTo(100_000 - 10_029);
        assertThat(fraud.dalamTransaksi).hasSize(1);                   // retry tidak memanggil fraud lagi
    }

    @Test
    void temuan11_sqlInjectionMembukaMutasiAkunLain() {
        awal.transfer(reqAwal("T1", "B", "C", 5_000));               // mutasi milik B
        String serangan = "' OR 1=1 --";
        assertThat(awal.cariMutasi("A", serangan)).isNotEmpty();      // A bisa melihat mutasi B

        assertThat(baik.cariMutasi("A", serangan)).isEmpty();
        assertThat(baik.cariMutasi("B", "arisan")).hasSize(1);
        assertThat(baik.cariMutasi("B", "%")).isEmpty();               // wildcard ikut di-escape
    }

    @Test
    void versiBaikAmanSaatBanyakTransferBersamaan() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<Future<String>> hasil = new ArrayList<>();
        for (int i = 0; i < 400; i++) {
            String dari = i % 2 == 0 ? "A" : "B";
            String ke = i % 3 == 0 ? "C" : (dari.equals("A") ? "B" : "A");
            long jumlah = 1_000 + i;
            String id = "R" + i;
            hasil.add(pool.submit(() -> baik.transfer(reqBaik(id, dari, ke, jumlah))));
        }
        int sukses = 0;
        for (Future<String> f : hasil) {
            String h = f.get(30, TimeUnit.SECONDS);                    // deadlock/timeout -> exception
            assertThat(h).isIn("SUKSES", "SALDO_TIDAK_CUKUP");
            if (h.equals("SUKSES")) {
                sukses++;
            }
        }
        pool.shutdown();
        assertThat(sukses).isPositive();
        assertThat(totalUang()).isEqualTo(180_000);
        assertThat(jdbc.queryForObject("SELECT MIN(saldo) FROM akun", Long.class)).isNotNegative();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM (SELECT id_transaksi FROM mutasi"
                + " GROUP BY id_transaksi HAVING SUM(jumlah) <> 0)", Integer.class)).isZero();
    }
}
