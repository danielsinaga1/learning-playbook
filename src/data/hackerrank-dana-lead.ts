import type { Block } from '../types';
import { callout, code, heading, paragraph, table } from './lesson-kit';
import { hrDanaSource, type ModulHR, ol, pendalaman, pg, terverifikasi, TRACK_HR, ul } from './hackerrank-dana-kit';

/*
 * Modul level Lead untuk track tes HackerRank DANA (posisi Software Development Engineer Lead (Backend)).
 * Kode dari labs/hackerrank-dana/spring, diuji dengan Spring Boot 4.1.2 (Spring Framework 7.0.10) + H2:
 * ReviewTransferTest (11), JebakanTransaksiTest (5), RollbackSemuaExceptionTest (1), WalletApiTest (14).
 */

const java = (judul: string, isi: string): Block => code(judul, isi, 'java');
const teks = (judul: string, isi: string): Block => code(judul, isi, 'text');

/* ───────────── Lead 1. Ekspektasi & tipe soal ───────────── */

export const hrLeadModule: ModulHR = {
  id: 'hr-dana-lead',
  title: 'Posisi SDE Lead (Backend): Ekspektasi, Tipe Soal Tambahan & Pembagian Waktu',
  summary: 'Apa yang dicari DANA dari seorang Lead backend, tipe soal HackerRank yang ditujukan untuk kandidat senior (code review, project back-end, subjektif), cara skornya dihitung, dan pembagian waktu bila format tes berbeda dari perkiraan.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '25 menit',
  level: 'Med',
  blocks: [
    paragraph('Posisi yang kamu lamar adalah **Software Development Engineer Lead (Backend)**, dan tahap sekarang adalah tes HackerRank. Materi Section 1–4 dan coding tetap berlaku, ditambah empat modul level Lead: modul ini, [Code Review](#interview.hr-dana-code-review), [Spring & Project API](#interview.hr-dana-spring), dan [Desain Tertulis & Situasional](#interview.hr-dana-desain-tertulis).'),
    heading('Apa yang dicari dari seorang Lead backend di DANA'),
    table(['Tuntutan di lowongan', 'Bentuk ujinya di tes online', 'Modul'], [
      ['Memimpin tim membangun backend dengan Java, Spring, dan Spring Boot', 'Perilaku Spring yang sering jadi bug (`@Transactional`, validasi, error handling), project Spring Boot', '[Spring & Project API](#interview.hr-dana-spring)'],
      ['Menjaga praktik terbaik: code review, unit test, CI', 'Soal code review: komentar inline pada kode orang lain', '[Code Review](#interview.hr-dana-code-review)'],
      ['Mengatasi technical debt, bottleneck performa, dan skalabilitas', 'Phase 2 coding yang menuntut kompleksitas lebih baik; pilihan ganda concurrency', '[Wallet Phase 2](#interview.hr-dana-wallet) · [Section 1](#interview.hr-dana-cs)'],
      ['Prinsip desain, struktur data, algoritma, arsitektur sistem', 'Pilihan ganda + coding; kemungkinan soal desain subjektif', '[Desain Tertulis](#interview.hr-dana-desain-tertulis)'],
      ['Microservices, RESTful API, cloud-native', 'Section API & Network, distributed systems', '[Section 2](#interview.hr-dana-api)'],
      ['Ledger, rekonsiliasi, jurnal (nilai tambah)', 'Soal domain pembayaran dan settlement', '[Domain](#interview.hr-dana-domain) · [Simulasi](#interview.hr-dana-simulasi)'],
    ]),
    heading('Tipe soal HackerRank untuk kandidat senior'),
    table(['Tipe', 'Bentuk', 'Cara dinilai', 'Persiapan'], [
      ['Pilihan ganda', '4 section × 5 soal', 'Otomatis', '[Section 1–4](#interview.hr-dana-cs)'],
      ['Coding', 'Fungsi atau stdin/stdout; bisa bertahap Phase 1 → 2', 'Otomatis per test case', '[Strategi coding](#interview.hr-dana-coding-strategi)'],
      ['Database (SQL)', 'Menulis query yang dijalankan pada data uji', 'Otomatis per test case', '[Section 3](#interview.hr-dana-data)'],
      ['Code Review', 'Kode (ZIP) dibuka di editor; kandidat menulis **komentar inline** di baris kode', 'Manual oleh recruiter, atau otomatis lewat AI Add-on: tiap komentar dibandingkan dengan rubrik pembuat soal dari sisi konteks (bagian kode yang tepat) dan kemiripan makna', '[Code Review](#interview.hr-dana-code-review)'],
      ['Project back-end', 'IDE lengkap di browser: file, terminal, tombol Run; stack mis. Java Spring Boot', 'Unit test: skor proporsional (5 test bernilai 50 poin, 3 lulus = 30 poin)', '[Spring & Project API](#interview.hr-dana-spring)'],
      ['Subjektif / Diagram', 'Jawaban teks bebas; diagram draw.io', 'Dibaca manusia', '[Desain Tertulis](#interview.hr-dana-desain-tertulis)'],
    ]),
    paragraph('Menurut HackerRank, soal Code Review cocok untuk kandidat senior yang berpengalaman di industri, membimbing orang lain, atau rutin melakukan code review. Waktu yang direkomendasikan untuk soal project: Easy 15 menit, Medium 30 menit, Hard 45–60 menit. Tidak ada tipe khusus bernama "system design"; soal desain muncul sebagai soal subjektif atau diagram. Tidak semua tipe ini pasti muncul di tesmu.'),
    heading('Menyesuaikan pembagian waktu'),
    paragraph('Baca halaman ringkasan tes sebelum mulai: jumlah soal per tipe, durasi, dan apakah section terkunci setelah di-submit. Bagi waktu kira-kira sebanding dengan bobot soal, lalu sisakan cadangan. Tabel ini adalah usulan, bukan aturan HackerRank.'),
    table(['Skenario (120 menit)', 'Pembagian usulan'], [
      ['Format dasar: 20 pilihan ganda + 2 coding', '30 pilihan ganda · 35 Phase 1 · 45 Phase 2 · 10 cadangan'],
      ['20 pilihan ganda + 1 coding + 1 code review', '30 pilihan ganda · 45 coding · 30 code review · 15 cadangan'],
      ['20 pilihan ganda + 1 coding + 1 project Spring Boot', '25 pilihan ganda · 35 coding · 50 project · 10 cadangan'],
      ['Ada soal desain subjektif', 'Batasi 20–25 menit dengan kerangka 8 bagian; jangan mengorbankan soal yang dinilai otomatis'],
    ]),
    heading('Standar Lead di soal yang dinilai otomatis'),
    ul(
      'Skor otomatis tidak melihat kerapian, tetapi kode tetap bisa dibaca recruiter atau user saat membuka laporan tes. Pakai nama yang jelas, fungsi kecil, dan tangani edge case.',
      'Tulis satu-dua baris komentar di atas solusi: kompleksitas dan asumsi. Itu memudahkan penilai manual dan menjadi bahan diskusi di user interview.',
      'Di soal pilihan ganda desain, banyak pengecoh benar secara teknis tetapi melewatkan syarat utama di soal (konsistensi uang, idempotency, batas waktu). Baca syaratnya dulu, baru opsinya.',
    ),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-LEAD-01', 'Soal code review dinilai otomatis (AI Add-on). Cara menulis komentar yang paling mungkin dihitung?',
          ['Satu komentar per masalah, di baris yang bermasalah, menyebut masalah, dampak, dan perbaikan', 'Satu komentar panjang di baris pertama yang merangkum semua masalah', 'Komentar sebanyak mungkin termasuk soal spasi dan penamaan', 'Menulis ulang seluruh file dengan versi yang benar'], 'A',
          'Penilaian otomatis membandingkan tiap komentar dengan rubrik dari sisi konteks (bagian kode yang tepat) dan kemiripan makna. Komentar rangkuman di satu baris kehilangan konteks, dan komentar gaya tidak ada di rubrik.'),
        pg('HRD-LEAD-02', 'Soal project punya 10 unit test (masing-masing 10 poin). Sisa 20 menit, 6 test sudah lulus, 1 test sulit. Langkah terbaik?',
          ['Refactor besar supaya kode lebih rapi, karena penilai membaca struktur kode sebelum hasil test', 'Jaga build tetap hijau dan 6 test tetap lulus, lalu kejar test lain satu per satu sambil menjalankan test tiap selesai mengubah', 'Habiskan semua sisa waktu di test yang paling sulit, karena test sulit biasanya menentukan kelulusan', 'Hapus atau nonaktifkan test yang gagal agar laporan build terlihat hijau saat waktu habis'], 'B',
          'Skor proporsional dengan test yang lulus. Build yang rusak membuat semua test gagal, jadi jaga kode selalu bisa dikompilasi dan ambil poin dari test yang paling mudah dulu.'),
        pg('HRD-LEAD-03', 'Ringkasan tes menunjukkan 20 pilihan ganda, 1 coding, dan 1 code review dalam 120 menit. Pembagian yang paling masuk akal?',
          ['60 menit pilihan ganda, sisanya dibagi rata', '±30 menit pilihan ganda, ±45 menit coding, ±30 menit code review, sisanya cadangan', 'Code review dikerjakan terakhir dengan sisa waktu berapa pun', '90 menit coding karena paling sulit'], 'B',
          'Pilihan ganda tetap ±2 menit per soal; coding dan code review mendapat blok waktu sendiri, dan cadangan menjaga dari masalah koneksi.'),
        pg('HRD-LEAD-04', 'Saat code review kamu menemukan 9 masalah, tetapi waktu tinggal 5 menit dan baru 4 yang ditulis. Mana yang ditulis berikutnya?',
          ['Masalah penamaan variabel, karena paling mudah ditulis dan paling cepat terlihat oleh penilai rubrik review', 'Masalah berdampak terbesar pada uang atau keamanan, mis. retry yang mendebit dua kali atau SQL injection', 'Ringkasan umum "kode perlu dirapikan" yang mencakup kelima masalah sisanya sekaligus', 'Saran menambah komentar dokumentasi di setiap method agar maintainer berikutnya paham'], 'B',
          'Rubrik code review memberi bobot pada temuan yang berdampak. Urutan prioritas: uang & data, keamanan, concurrency, kegagalan & performa, lalu keterbacaan.'),
      ],
    },
  ],
};

/* ───────────── Lead 2. Code review ───────────── */

export const hrCodeReviewModule: ModulHR = {
  id: 'hr-dana-code-review',
  title: 'Lead: Soal Code Review — PR Transfer Saldo dengan 11 Masalah',
  summary: 'Cara menulis komentar review yang dinilai, tingkat keparahan, latihan PR transfer saldo (Spring + JdbcTemplate) dengan rubrik 11 temuan yang masing-masing dibuktikan test, versi setelah review, dan diskusi lanjutan untuk interview.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '60 menit',
  level: 'Hard',
  blocks: [
    paragraph('Soal code review menguji kemampuan membaca kode orang lain dan memberi masukan yang tepat, seperti saat me-review PR tim. Kerjakan latihan di modul ini dengan timer **20 menit** sebelum membuka rubrik.'),
    heading('Cara menulis komentar yang dinilai'),
    ol(
      '**Satu masalah, satu komentar,** ditaruh di baris tempat masalah terjadi.',
      '**Format: [tingkat] masalah → dampak → usulan.** Sertakan potongan kode singkat bila perbaikannya tidak jelas.',
      '**Dampak harus konkret:** skenario atau angka ("dua request bersamaan: saldo terdebit sekali, penerima mendapat dua kali"), bukan "kurang bagus".',
      '**Urutan perhatian:** uang & data (saldo, idempotency, transaksi) → keamanan (injection, data sensitif) → concurrency → kegagalan & performa → keterbacaan. Gaya penulisan paling akhir.',
      '**Jangan menulis ulang file.** Yang dinilai adalah komentarnya.',
    ),
    table(['Tingkat', 'Arti', 'Contoh'], [
      ['Blocker', 'Uang salah, data bocor, atau celah keamanan; PR tidak boleh di-merge', 'Retry mendebit dua kali; SQL injection'],
      ['Major', 'Bug pada kondisi tertentu atau risiko operasional', 'Panggilan jaringan di dalam transaksi database'],
      ['Minor', 'Desain kecil atau keterbacaan', 'Status hasil berupa String bebas'],
      ['Nit', 'Gaya', 'Penamaan, urutan import'],
    ]),
    teks('Komentar lemah vs kuat', `LEMAH  : "Ini kurang aman."
KUAT   : [Blocker] cariMutasi menyusun SQL dari input pengguna.
         Dampak: kata = "' OR 1=1 --" menampilkan mutasi akun lain.
         Usulan: pakai parameter (? ) untuk akun dan pola LIKE,
         escape % dan _, dan pilih kolom yang perlu saja.`),
    heading('Soal latihan: PR layanan transfer'),
    paragraph('Konteks: transfer saldo antar akun dompet digital dengan biaya **0,29%** yang dibebankan ke pengirim. `idTransaksi` dibuat klien dan dikirim ulang apa adanya saat klien me-retry karena timeout. Rubrik berisi **11 temuan**. Skema tabel dan kode PR:'),
    code('labs/hackerrank-dana/spring/src/test/resources/review/schema.sql', `CREATE TABLE akun (
    id    VARCHAR(40) PRIMARY KEY,
    saldo BIGINT      NOT NULL
);

CREATE TABLE mutasi (
    id_transaksi VARCHAR(40)  NOT NULL,
    akun         VARCHAR(40)  NOT NULL,
    jumlah       BIGINT       NOT NULL,
    keterangan   VARCHAR(200),
    CONSTRAINT uk_mutasi UNIQUE (id_transaksi, akun)
);

CREATE TABLE idempoten (
    id_transaksi VARCHAR(40) PRIMARY KEY,
    hasil        VARCHAR(30) NOT NULL
);`, 'sql'),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/review/awal/PermintaanTransfer.java', `package id.playbook.lead.review.awal;

public record PermintaanTransfer(
        String idTransaksi,
        String dari,
        String ke,
        long jumlah,
        String catatan,
        String pin) {
}`),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/review/FraudClient.java', `package id.playbook.lead.review;

/** Layanan fraud eksternal: panggilan jaringan, bisa lambat atau gagal. */
public interface FraudClient {

    /** Melempar exception bila transaksi ditolak. */
    void periksa(String akun, long jumlah);
}`),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/review/awal/TransferService.java', `package id.playbook.lead.review.awal;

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
}`),
    callout('tip', 'Kerjakan dulu', 'Pasang timer 20 menit. Tulis komentar di kertas atau editor dengan format `baris → [tingkat] masalah → dampak → usulan`, lalu bandingkan dengan rubrik.'),
    {
      type: 'details',
      summary: 'Rubrik: 11 temuan beserta bukti test',
      blocks: [
        table(['No', 'Temuan (lokasi di kode)', 'Dampak (dibuktikan test)', 'Perbaikan'], [
          ['1', '**Blocker.** PIN ikut tercatat di log: `log.info(..., req)` mencetak `toString()` record', 'Log berisi `pin=123456`', 'PIN diverifikasi di lapisan autentikasi dan tidak dibawa ke layanan ini; log hanya ID dan nominal'],
          ['2', '**Blocker.** Self-invocation di `return proses(req)`: `@Transactional` pada `proses` tidak berlaku', 'Lewat `transfer()` transaksi tidak aktif, lewat proxy aktif; setiap UPDATE commit sendiri-sendiri', '`TransactionTemplate`, atau pindahkan bagian transaksional ke bean lain'],
          ['3', '**Major.** Tidak ada validasi `jumlah > 0` dan `dari ≠ ke` sebelum cek saldo', 'Transfer −50.000: saldo A justru naik menjadi 150.145, B turun menjadi 30.000', 'Validasi di awal, tolak sebelum menyentuh database'],
          ['4', '**Blocker.** Baca-ubah-tulis tanpa kunci: `SELECT saldo` lalu `SET saldo = ?` (lost update)', 'Dua transfer 60.000 dari A (saldo 100.000) sama-sama sukses; A hanya terdebit sekali (39.826) dan total uang naik dari 180.000 menjadi 239.826', '`SELECT ... FOR UPDATE`, atau `SET saldo = saldo - ? WHERE id = ? AND saldo >= ?` lalu cek jumlah baris'],
          ['5', '**Major.** `fraud.periksa(...)` adalah panggilan jaringan di tengah transaksi, di antara baca dan tulis', 'Memperlebar celah race pada temuan 4; di produksi menahan koneksi pool dan lock selama latency layanan fraud', 'Panggil sebelum transaksi dibuka, dengan timeout'],
          ['6', '**Major.** Biaya dihitung dengan `double` lalu dipotong ke `long`', '10.000 × 0,0029 = 28,999999999999996, jadi biaya 28, padahal seharusnya 29', 'Basis point bilangan bulat dengan pembulatan eksplisit: `(jumlah * 29 + 5_000) / 10_000`, atau `BigDecimal` + `RoundingMode`'],
          ['7', '**Major.** Cek saldo `saldo < req.jumlah()` tidak memasukkan biaya', 'Saldo 10.000, transfer 10.000: saldo menjadi −28', 'Bandingkan dengan `jumlah + biaya`'],
          ['8', '**Blocker.** Hasil UPDATE kredit ke penerima tidak dicek', 'Tujuan `TIDAK-ADA`: hasil "SUKSES" dan uang 10.028 hilang', 'Cek hasilnya `== 1`, lempar runtime exception supaya rollback'],
          ['9', '**Major.** Biaya tidak dibukukan; `INSERT INTO mutasi` hanya sisi debit', 'Total uang turun 28 per transfer; jumlah mutasi per transaksi −10.000, bukan 0', 'Double-entry: debit pengirim, kredit penerima, kredit akun pendapatan biaya; total per transaksi = 0'],
          ['10', '**Blocker.** Idempotency hanya bergantung pada UNIQUE di `INSERT INTO mutasi` terakhir, tanpa transaksi', 'Retry `T1` gagal dengan `DuplicateKeyException`, tetapi saldo A sudah terdebit dua kali (79.944)', 'Klaim `idTransaksi` di awal transaksi (tabel idempoten), simpan hasil, kembalikan hasil yang sama saat retry'],
          ['11', '**Blocker.** SQL injection di `cariMutasi`: SQL disusun dari input, plus `SELECT *`', '`kata = "\' OR 1=1 --"` membuat akun A melihat mutasi akun B', 'Parameter `?`, escape `%` dan `_`, pilih kolom yang perlu'],
        ]),
        paragraph('Temuan tambahan yang juga sah walau tidak ada di rubrik: status hasil berupa String bebas (lebih aman enum atau tipe hasil), `queryForObject` melempar exception tak tertangani bila akun pengirim tidak ada, dan pertanyaan untuk penulis PR: di mana pemeriksaan bahwa pemanggil memang pemilik akun `dari`?'),
      ],
    },
    heading('Versi setelah review'),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/review/baik/TransferService.java', `package id.playbook.lead.review.baik;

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
        String pola = "%" + kata.replace("\\\\", "\\\\\\\\").replace("%", "\\\\%").replace("_", "\\\\_") + "%";
        return jdbc.queryForList(
                "SELECT id_transaksi, jumlah, keterangan FROM mutasi"
                        + " WHERE akun = ? AND keterangan LIKE ? ESCAPE '\\\\'",
                akun, pola);
    }
}`),
    ul(
      '**Di luar transaksi:** validasi, jalur cepat idempotency (retry langsung mendapat hasil tersimpan), dan fraud check. Transaksi hanya berisi kerja database.',
      '**Tanpa self-invocation:** `TransactionTemplate` membuka transaksi secara eksplisit di method yang sama.',
      '**Klaim ID dulu:** INSERT ke tabel `idempoten` adalah langkah pertama. Retry paralel tertahan PRIMARY KEY lalu membaca hasil yang tersimpan.',
      '**Kunci berurutan:** dua akun dikunci `FOR UPDATE` dengan urutan ID yang sama di semua transaksi, dan akun biaya selalu terakhir, sehingga tidak ada siklus tunggu (deadlock).',
      '**Double-entry:** debit, kredit, dan biaya dicatat; total per transaksi nol. Hasil gagal (`SALDO_TIDAK_CUKUP`) juga disimpan, jadi retry selalu konsisten.',
    ),
    callout('warn', 'Diskusi lanjutan untuk user interview', 'Akun pendapatan biaya menjadi *hot row*: setiap transfer mengunci baris yang sama, sehingga throughput dibatasi satu baris. Opsi: catat biaya hanya di jurnal lalu agregasi berkala, atau pecah akun biaya menjadi beberapa sub-akun. Lead diharapkan bisa menyebut batas desain sendiri seperti ini.'),
    terverifikasi('11 temuan dibuktikan oleh `ReviewTransferTest` di Spring Boot 4.1.2 (Spring Framework 7.0.10) + H2: kode PR menunjukkan bug-nya, versi baik tidak. Ditambah uji 400 transfer paralel dari 8 thread: tanpa deadlock, total uang tetap 180.000, tidak ada saldo negatif, dan setiap transaksi seimbang.'),
    {
      type: 'details',
      summary: 'Bukti: ReviewTransferTest.java',
      blocks: [
        java('labs/hackerrank-dana/spring/src/test/java/id/playbook/lead/review/ReviewTransferTest.java', `package id.playbook.lead.review;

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
}`),
      ],
    },
    pendalaman(['Idempotency, ledger & konsistensi saldo', '#interview.hr-dana-domain'], ['Design Sistem Pembayaran', '#interview.sd-sistem-pembayaran'], ['Memberi feedback code review (bahasa Inggris)', '#english.english-code-review-feedback']),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-REV-01', 'Dua request transfer dari akun yang sama berjalan bersamaan di dua instance aplikasi. Perbaikan mana yang benar untuk baca-ubah-tulis saldo?',
          ['`synchronized` pada method service agar hanya satu thread yang mengubah saldo', '`UPDATE akun SET saldo = saldo - ? WHERE id = ? AND saldo >= ?` lalu cek jumlah baris yang berubah', 'Menandai field saldo `volatile` agar setiap perubahan langsung terlihat oleh semua instance aplikasi', 'Menaikkan timeout koneksi database agar request kedua menunggu yang pertama selesai'], 'B',
          'Kunci di JVM tidak berlaku lintas instance. Update bersyarat bersifat atomik di database: kalau saldo kurang, tidak ada baris yang berubah dan request ditolak.'),
        pg('HRD-REV-02', 'Berapa hasil `(long) (10_000 * 0.0029)` di Java?',
          ['29', '28', '30', 'Error kompilasi'], 'B',
          '`10_000 * 0.0029` menghasilkan 28,999999999999996 karena 0,0029 tidak bisa direpresentasikan tepat dalam biner, dan cast ke `long` memotong ke 28. Pakai aritmetika bilangan bulat (basis point) atau `BigDecimal`.'),
        pg('HRD-REV-03', 'Mengapa panggilan HTTP ke layanan fraud sebaiknya tidak dilakukan di dalam transaksi database?',
          ['Karena `RestTemplate` dan `WebClient` tidak bisa dipanggil dari dalam method yang memakai `@Transactional`', 'Koneksi pool dan lock database ditahan selama latency jaringan; saat layanan fraud lambat, pool habis dan request lain ikut macet', 'Karena transaksi Spring otomatis di-rollback bila berjalan lebih dari satu detik, termasuk saat menunggu HTTP', 'Karena hasil fraud check tidak bisa disimpan ke tabel yang sedang dikunci oleh transaksi yang sama'], 'B',
          'Transaksi seharusnya pendek dan hanya berisi kerja database. Panggilan jaringan dilakukan sebelum transaksi, dengan timeout.'),
        pg('HRD-REV-04', 'Klien me-retry transfer dengan `idTransaksi` yang sama setelah timeout. Desain mana yang aman?',
          ['Cek tabel mutasi setelah semua `UPDATE` selesai, lalu batalkan bila `idTransaksi` sudah pernah tercatat', 'Klaim `idTransaksi` di awal transaksi yang sama dengan perubahan saldo, simpan hasilnya, dan kembalikan hasil itu saat retry', 'Tolak semua retry dengan HTTP 500 agar klien tahu transaksi pertama mungkin sudah diproses', 'Simpan `idTransaksi` di `ConcurrentHashMap` memori aplikasi dan kembalikan hasil lama bila ada'], 'B',
          'Klaim di awal transaksi membuat retry paralel tertahan constraint unik dan retry berikutnya membaca hasil yang tersimpan. Memori aplikasi hilang saat restart dan tidak berlaku lintas instance.'),
        pg('HRD-REV-05', 'Komentar review mana yang paling berguna?',
          ['"Kode ini kurang rapi dan sulit dibaca; tolong dirapikan dulu sebelum saya lanjut review bagian lainnya."', '"[Blocker] Hasil UPDATE kredit tidak dicek: tujuan yang tidak ada tetap SUKSES dan uang hilang. Cek == 1 lalu lempar exception agar rollback."', '"Sebaiknya seluruh service ini ditulis ulang dengan Kotlin agar lebih ringkas dan modern."', '"Tambahkan komentar di setiap baris supaya reviewer berikutnya paham alur transfer dan rollback-nya."'], 'B',
          'Komentar yang baik menyebut tingkat, masalah, dampak konkret, dan usulan perbaikan di baris yang tepat.'),
        pg('HRD-REV-06', 'Transaksi T1 mengunci akun A lalu B, sementara T2 mengunci B lalu A. Apa risikonya dan perbaikannya?',
          ['Tidak ada risiko, karena database selalu mengunci baris sesuai urutan ID', 'Deadlock; kunci akun dengan urutan yang sama (mis. urut ID) di semua transaksi', 'Lost update; turunkan isolation ke READ UNCOMMITTED agar transaksi tidak saling tunggu', 'Dirty read; tambahkan index pada kolom ID akun agar lock lebih cepat dilepas'], 'B',
          'Urutan kunci yang berlawanan membentuk siklus tunggu. Urutan global (mis. ID terkecil dulu) mencegah siklus; database tetap bisa mendeteksi deadlock, tetapi salah satu transaksi akan dibatalkan.'),
      ],
    },
  ],
};

/* ───────────── Lead 3. Spring & project API ───────────── */

export const hrSpringModule: ModulHR = {
  id: 'hr-dana-spring',
  title: 'Lead: Spring & Spring Boot — Jebakan @Transactional dan Soal Project Wallet API',
  summary: 'Lima perilaku @Transactional yang sering menjadi bug produksi (self-invocation, checked exception, rollback-only, REQUIRES_NEW, rollbackOn global) dibuktikan test, lalu latihan format project back-end HackerRank: Wallet API Spring Boot 4 dengan 14 hidden test.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '90 menit',
  level: 'Hard',
  blocks: [
    paragraph('Stack utama backend DANA adalah Java, Spring, dan Spring Boot. Untuk level Lead, pertanyaan tentang Spring biasanya bukan hafalan anotasi, tetapi perilaku yang menimbulkan bug produksi: kapan transaksi benar-benar berjalan, kapan rollback terjadi, dan bagaimana error API dibentuk.'),
    heading('Lima perilaku @Transactional (terbukti)'),
    table(['Situasi', 'Yang terjadi', 'Perbaikan'], [
      ['Method `@Transactional` dipanggil lewat `this`', 'Tidak ada transaksi: panggilan tidak melewati proxy', 'Panggil lewat bean lain, atau pakai `TransactionTemplate`'],
      ['Checked exception dilempar', '**Commit.** Default rollback hanya untuk `RuntimeException` dan `Error`', '`rollbackFor = Exception.class`, atau aturan global `@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)` (sejak Spring 6.2)'],
      ['Exception dari method `@Transactional` (REQUIRED) di bean lain ditangkap lalu diabaikan', 'Transaksi sudah ditandai rollback-only. Saat commit muncul `UnexpectedRollbackException` dan **semua** perubahan batal', 'Biarkan exception naik, atau jadikan bagian dalam REQUIRES_NEW bila memang boleh gagal sendiri'],
      ['`REQUIRES_NEW` di dalam transaksi yang kemudian gagal', 'Transaksi dalam tetap commit; transaksi luar rollback', 'Cocok untuk audit atau log percobaan; ingat ia memakai koneksi kedua dari pool'],
      ['Aturan global `rollbackOn = ALL_EXCEPTIONS`', 'Checked exception ikut rollback tanpa `rollbackFor` di setiap method', 'Pilih satu konvensi untuk seluruh tim dan tulis di panduan kode'],
    ]),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/tx/ContohTransaksi.java', `package id.playbook.lead.tx;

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
}`),
    java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/tx/Pencatat.java', `package id.playbook.lead.tx;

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
}`),
    {
      type: 'details',
      summary: 'Bukti: JebakanTransaksiTest.java dan RollbackSemuaExceptionTest.java',
      blocks: [
        java('labs/hackerrank-dana/spring/src/test/java/id/playbook/lead/tx/JebakanTransaksiTest.java', `package id.playbook.lead.tx;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.UnexpectedRollbackException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Perilaku default Spring Framework 7 (lewat auto-configuration Spring Boot 4.1). */
@SpringBootTest(classes = JebakanTransaksiTest.Konfigurasi.class,
        properties = "spring.sql.init.schema-locations=classpath:tx/schema.sql")
class JebakanTransaksiTest {

    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    @Import({ContohTransaksi.class, Pencatat.class})
    static class Konfigurasi {
    }

    @Autowired
    ContohTransaksi contoh;

    @Autowired
    JdbcTemplate jdbc;

    @BeforeEach
    void kosongkan() {
        jdbc.update("DELETE FROM catatan");
        jdbc.update("DELETE FROM audit");
    }

    private List<String> isi(String tabel) {
        return jdbc.queryForList("SELECT isi FROM " + tabel, String.class);
    }

    @Test
    void selfInvocationTidakMembukaTransaksi() {
        assertThat(contoh.dalam()).isTrue();        // dipanggil dari luar: lewat proxy
        assertThat(contoh.lewatThis()).isFalse();   // this.dalam(): proxy dilewati
    }

    @Test
    void checkedExceptionTetapCommitSecaraDefault() {
        assertThatThrownBy(() -> contoh.checkedException("checked")).hasMessage("checked");
        assertThat(isi("catatan")).containsExactly("checked");
    }

    @Test
    void rollbackForMembuatCheckedExceptionRollback() {
        assertThatThrownBy(() -> contoh.checkedDenganRollbackFor("rollback-for")).hasMessage("checked");
        assertThat(isi("catatan")).isEmpty();
    }

    @Test
    void exceptionDalamYangDitelanTetapMembatalkanSemuanya() {
        assertThatThrownBy(() -> contoh.telanExceptionDalam("telan"))
                .isInstanceOf(UnexpectedRollbackException.class);
        assertThat(isi("catatan")).isEmpty();       // baris "telan" milik transaksi luar juga hilang
    }

    @Test
    void requiresNewTetapTersimpanWalauLuarRollback() {
        assertThatThrownBy(() -> contoh.gagalSetelahAudit("audit-1"))
                .isInstanceOf(IllegalStateException.class);
        assertThat(isi("catatan")).isEmpty();
        assertThat(isi("audit")).containsExactly("audit-1");
    }
}`),
        java('labs/hackerrank-dana/spring/src/test/java/id/playbook/lead/tx/RollbackSemuaExceptionTest.java', `package id.playbook.lead.tx;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.RollbackOn;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Sejak Spring Framework 6.2: aturan rollback global untuk semua exception, termasuk checked. */
@SpringBootTest(classes = RollbackSemuaExceptionTest.Konfigurasi.class,
        properties = "spring.sql.init.schema-locations=classpath:tx/schema.sql")
class RollbackSemuaExceptionTest {

    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    @EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)
    @Import({ContohTransaksi.class, Pencatat.class})
    static class Konfigurasi {
    }

    @Autowired
    ContohTransaksi contoh;

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void checkedExceptionIkutRollback() {
        assertThatThrownBy(() -> contoh.checkedException("global")).hasMessage("checked");
        assertThat(jdbc.queryForList("SELECT isi FROM catatan", String.class)).isEmpty();
    }
}`),
      ],
    },
    terverifikasi('Kelima perilaku dijalankan di Spring Boot 4.1.2 (Spring Framework 7.0.10) dengan H2 oleh `JebakanTransaksiTest` (5 test) dan `RollbackSemuaExceptionTest` (1 test).'),
    pendalaman(['JPA Mendalam: transaksi & locking', '#java.jc-jpa-mendalam'], ['Anotasi Spring Boot 4', '#java.spring-anotasi-boot4']),
    heading('Soal project back-end: Wallet API'),
    paragraph('Soal project HackerRank memberi IDE lengkap di browser (file, terminal, tombol Run), dan skor dihitung dari unit test yang lulus. Latihan ini meniru formatnya: baca README soal, kerjakan, lalu jalankan *hidden test*. Kerjakan dengan timer **50 menit** sebelum melihat solusi.'),
    teks('labs/hackerrank-dana/spring/SOAL-PROYEK.md', `# Wallet API (latihan format project back-end)

Lengkapi REST API dompet digital dengan Spring Boot. Nilai dihitung dari hidden test;
setiap test yang lulus menambah skor. Nominal dalam rupiah (bilangan bulat).
Semua error dikembalikan sebagai JSON {"error": "<KODE>"}.

POST /api/wallets                    body {"owner": "Sari"}
  201 + header Location, body {"id": 1, "owner": "Sari", "balance": 0}
  400 VALIDATION_FAILED bila owner kosong

GET /api/wallets/{id}
  200 {"id", "owner", "balance"}  |  404 WALLET_NOT_FOUND

POST /api/wallets/{id}/topup         body {"amount": 50000}
  200 wallet terbaru
  400 VALIDATION_FAILED bila amount kosong, <= 0, bukan angka, atau JSON rusak
  404 WALLET_NOT_FOUND

POST /api/transfers                  header Idempotency-Key (wajib)
                                     body {"fromId": 1, "toId": 2, "amount": 10000}
  201 {"transferId": "TRF-000001", "fromId", "toId", "amount", "status": "SUCCESS"}
  400 IDEMPOTENCY_KEY_REQUIRED bila header tidak ada
  400 VALIDATION_FAILED bila body tidak valid atau fromId == toId
  404 WALLET_NOT_FOUND
  422 INSUFFICIENT_BALANCE (saldo tidak berubah; key boleh dipakai lagi)
  Key yang sama + body yang sama: kembalikan respons pertama apa adanya
    (status 201, header Idempotent-Replayed: true), tanpa debit ulang.
  Key yang sama + body berbeda: 409 IDEMPOTENCY_KEY_REUSED

GET /api/wallets/{id}/transactions?page=0&size=20
  200 {"page", "size", "total", "data": [{"type", "amount", "balanceAfter"}]}
  type: TOPUP | TRANSFER_OUT | TRANSFER_IN, urut terbaru lebih dulu
  400 VALIDATION_FAILED bila page < 0 atau size di luar 1..100

Request bisa datang bersamaan dari banyak thread: total saldo semua wallet
tidak boleh berubah karena transfer.`),
    heading('Langkah 50 menit'),
    {
      type: 'steps',
      items: [
        { title: 'Menit 0–5: baca dan jalankan', text: 'Baca README dan test yang terlihat. Cek versi Spring Boot di `pom.xml` (Boot 3+ memakai `jakarta.*`, Boot 2 masih `javax.*`). Jalankan test sekali untuk memastikan proyek bisa dibangun dan melihat apa yang gagal.' },
        { title: 'Menit 5–15: kontrak dulu', text: 'Record request/response, endpoint dan status code, satu format error lewat `@RestControllerAdvice`.' },
        { title: 'Menit 15–35: logika service', text: 'Wallet, top up, transfer, idempotency, riwayat. Ingat bean Spring adalah singleton yang diakses banyak thread request sekaligus.' },
        { title: 'Menit 35–45: edge case', text: 'Validasi 400, 404, 422, 409, header hilang, JSON rusak. Jalankan semua test setelah tiap perubahan.' },
        { title: 'Menit 45–50: cadangan', text: 'Jangan refactor besar di menit akhir; build yang rusak berarti nol.' },
      ],
    },
    table(['Kondisi', 'Status', 'Kode error', 'Ditangkap dari'], [
      ['Wallet dibuat', '201 + `Location`', '–', '`ResponseEntity.created(uri)`'],
      ['`@NotBlank` / `@Positive` gagal', '400', 'VALIDATION_FAILED', '`MethodArgumentNotValidException`'],
      ['JSON rusak atau `"abc"` untuk angka', '400', 'VALIDATION_FAILED', '`HttpMessageNotReadableException`'],
      ['Path atau parameter salah tipe', '400', 'VALIDATION_FAILED', '`MethodArgumentTypeMismatchException`'],
      ['Header `Idempotency-Key` tidak ada', '400', 'IDEMPOTENCY_KEY_REQUIRED', '`MissingRequestHeaderException`'],
      ['Wallet tidak ada', '404', 'WALLET_NOT_FOUND', 'exception bisnis'],
      ['Saldo kurang', '422', 'INSUFFICIENT_BALANCE', '`HttpStatus.UNPROCESSABLE_CONTENT` (Spring 7); di Spring 6 namanya `UNPROCESSABLE_ENTITY`'],
      ['Key sama, body berbeda', '409', 'IDEMPOTENCY_KEY_REUSED', 'exception bisnis'],
    ]),
    callout('tip', 'Versi Spring di proyek soal', 'Proyek soal bisa memakai versi Spring Boot apa saja. Di Spring Framework 7, `HttpStatus.UNPROCESSABLE_ENTITY` sudah deprecated dan diganti `UNPROCESSABLE_CONTENT` (nama dari RFC 9110), sedangkan Spring 6.x hanya punya `UNPROCESSABLE_ENTITY`. Di Spring Boot 4, `@MockBean` sudah dihapus (gantinya `@MockitoBean`) dan anotasi test slice pindah paket, misalnya `org.springframework.boot.webmvc.test.autoconfigure`.'),
    {
      type: 'details',
      summary: 'Solusi: Api, WalletException, WalletService, WalletController, ApiErrorHandler',
      blocks: [
        java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/proyek/Api.java', `package id.playbook.lead.proyek;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Kontrak JSON sesuai README soal. Nominal dalam rupiah (bilangan bulat). */
public final class Api {

    private Api() {
    }

    public record CreateWalletRequest(@NotBlank String owner) {
    }

    public record TopUpRequest(@NotNull @Positive Long amount) {
    }

    public record TransferRequest(@NotNull Long fromId, @NotNull Long toId, @NotNull @Positive Long amount) {
    }

    public record WalletResponse(long id, String owner, long balance) {
    }

    public record TransferResponse(String transferId, long fromId, long toId, long amount, String status) {
    }

    public record TransactionItem(String type, long amount, long balanceAfter) {
    }

    public record Page<T>(int page, int size, int total, List<T> data) {
    }

    public record ApiError(String error) {
    }
}`),
        java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/proyek/WalletException.java', `package id.playbook.lead.proyek;

import org.springframework.http.HttpStatus;

/** Satu exception bisnis dengan status HTTP dan kode error yang dijanjikan README. */
public class WalletException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public WalletException(HttpStatus status, String code) {
        super(code);
        this.status = status;
        this.code = code;
    }

    public HttpStatus status() {
        return status;
    }

    public String code() {
        return code;
    }

    static WalletException notFound() {
        return new WalletException(HttpStatus.NOT_FOUND, "WALLET_NOT_FOUND");
    }

    static WalletException invalid() {
        return new WalletException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED");
    }

    static WalletException insufficientBalance() {
        return new WalletException(HttpStatus.UNPROCESSABLE_CONTENT, "INSUFFICIENT_BALANCE");
    }

    static WalletException keyReused() {
        return new WalletException(HttpStatus.CONFLICT, "IDEMPOTENCY_KEY_REUSED");
    }
}`),
        java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/proyek/WalletService.java', `package id.playbook.lead.proyek;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import id.playbook.lead.proyek.Api.Page;
import id.playbook.lead.proyek.Api.TransactionItem;
import id.playbook.lead.proyek.Api.TransferRequest;
import id.playbook.lead.proyek.Api.TransferResponse;
import id.playbook.lead.proyek.Api.WalletResponse;
import org.springframework.stereotype.Service;

/**
 * Penyimpanan in-memory seperti di banyak soal project. Satu kunci (synchronized) untuk semua operasi:
 * sederhana dan benar; versi database memakai row lock per akun.
 */
@Service
public class WalletService {

    private static final class Wallet {
        final long id;
        final String owner;
        long balance;
        final List<TransactionItem> history = new ArrayList<>();

        Wallet(long id, String owner) {
            this.id = id;
            this.owner = owner;
        }

        void apply(String type, long delta) {
            balance = Math.addExact(balance, delta);
            history.add(new TransactionItem(type, Math.abs(delta), balance));
        }

        WalletResponse view() {
            return new WalletResponse(id, owner, balance);
        }
    }

    public record TransferResult(TransferResponse response, boolean replayed) {
    }

    private record Stored(TransferRequest request, TransferResponse response) {
    }

    private final Map<Long, Wallet> wallets = new HashMap<>();
    private final Map<String, Stored> byKey = new HashMap<>();
    private long nextWalletId = 1;
    private long nextTransferId = 1;

    public synchronized WalletResponse create(String owner) {
        Wallet w = new Wallet(nextWalletId++, owner.strip());
        wallets.put(w.id, w);
        return w.view();
    }

    public synchronized WalletResponse get(long id) {
        return find(id).view();
    }

    public synchronized WalletResponse topUp(long id, long amount) {
        Wallet w = find(id);
        w.apply("TOPUP", amount);
        return w.view();
    }

    public synchronized TransferResult transfer(String key, TransferRequest req) {
        Stored stored = byKey.get(key);
        if (stored != null) {
            if (!stored.request().equals(req)) {
                throw WalletException.keyReused();
            }
            return new TransferResult(stored.response(), true);
        }
        if (req.fromId().equals(req.toId())) {
            throw WalletException.invalid();
        }
        Wallet from = find(req.fromId());
        Wallet to = find(req.toId());
        if (from.balance < req.amount()) {
            throw WalletException.insufficientBalance();        // kunci tidak dipakai: boleh dicoba lagi
        }
        from.apply("TRANSFER_OUT", -req.amount());
        to.apply("TRANSFER_IN", req.amount());
        TransferResponse res = new TransferResponse(
                "TRF-%06d".formatted(nextTransferId++), from.id, to.id, req.amount(), "SUCCESS");
        byKey.put(key, new Stored(req, res));
        return new TransferResult(res, false);
    }

    public synchronized Page<TransactionItem> history(long id, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw WalletException.invalid();
        }
        List<TransactionItem> all = find(id).history;
        List<TransactionItem> newestFirst = new ArrayList<>(all.reversed());
        int from = (int) Math.min((long) page * size, newestFirst.size());
        int to = Math.min(from + size, newestFirst.size());
        return new Page<>(page, size, newestFirst.size(), List.copyOf(newestFirst.subList(from, to)));
    }

    public synchronized long totalBalance() {
        return wallets.values().stream().mapToLong(w -> w.balance).sum();
    }

    private Wallet find(long id) {
        Wallet w = wallets.get(id);
        if (w == null) {
            throw WalletException.notFound();
        }
        return w;
    }
}`),
        java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/proyek/WalletController.java', `package id.playbook.lead.proyek;

import java.net.URI;

import id.playbook.lead.proyek.Api.CreateWalletRequest;
import id.playbook.lead.proyek.Api.Page;
import id.playbook.lead.proyek.Api.TopUpRequest;
import id.playbook.lead.proyek.Api.TransactionItem;
import id.playbook.lead.proyek.Api.TransferRequest;
import id.playbook.lead.proyek.Api.TransferResponse;
import id.playbook.lead.proyek.Api.WalletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class WalletController {

    private final WalletService service;

    public WalletController(WalletService service) {
        this.service = service;
    }

    @PostMapping("/wallets")
    public ResponseEntity<WalletResponse> create(@Valid @RequestBody CreateWalletRequest req) {
        WalletResponse w = service.create(req.owner());
        return ResponseEntity.created(URI.create("/api/wallets/" + w.id())).body(w);
    }

    @GetMapping("/wallets/{id}")
    public WalletResponse get(@PathVariable long id) {
        return service.get(id);
    }

    @PostMapping("/wallets/{id}/topup")
    public WalletResponse topUp(@PathVariable long id, @Valid @RequestBody TopUpRequest req) {
        return service.topUp(id, req.amount());
    }

    @PostMapping("/transfers")
    public ResponseEntity<TransferResponse> transfer(
            @RequestHeader("Idempotency-Key") String key,
            @Valid @RequestBody TransferRequest req) {
        if (key.isBlank()) {
            throw WalletException.invalid();
        }
        WalletService.TransferResult r = service.transfer(key, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("Idempotent-Replayed", String.valueOf(r.replayed()))
                .body(r.response());
    }

    @GetMapping("/wallets/{id}/transactions")
    public Page<TransactionItem> history(
            @PathVariable long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.history(id, page, size);
    }
}`),
        java('labs/hackerrank-dana/spring/src/main/java/id/playbook/lead/proyek/ApiErrorHandler.java', `package id.playbook.lead.proyek;

import id.playbook.lead.proyek.Api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/** Semua error keluar dengan bentuk yang sama: {"error": "KODE"}. */
@RestControllerAdvice
public class ApiErrorHandler {

    @ExceptionHandler(WalletException.class)
    ResponseEntity<ApiError> bisnis(WalletException e) {
        return ResponseEntity.status(e.status()).body(new ApiError(e.code()));
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    ResponseEntity<ApiError> tanpaHeader(MissingRequestHeaderException e) {
        return ResponseEntity.badRequest().body(new ApiError("IDEMPOTENCY_KEY_REQUIRED"));
    }

    @ExceptionHandler({
        MethodArgumentNotValidException.class,      // @Valid gagal (@NotBlank, @Positive, ...)
        HttpMessageNotReadableException.class,      // JSON rusak atau tipe salah ("abc" untuk Long)
        MethodArgumentTypeMismatchException.class,  // /wallets/abc atau ?page=x
    })
    ResponseEntity<ApiError> tidakValid(Exception e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiError("VALIDATION_FAILED"));
    }
}`),
      ],
    },
    {
      type: 'details',
      summary: 'Hidden test: WalletApiTest.java (14 test)',
      blocks: [
        java('labs/hackerrank-dana/spring/src/test/java/id/playbook/lead/proyek/WalletApiTest.java', `package id.playbook.lead.proyek;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import com.jayway.jsonpath.JsonPath;
import id.playbook.lead.proyek.Api.TransferRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MockMvcTester.MockMvcRequestBuilder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import static org.assertj.core.api.Assertions.assertThat;

/** Gaya "hidden test" soal project HackerRank: skor = jumlah test yang lulus. */
@SpringBootTest
@AutoConfigureMockMvc
class WalletApiTest {

    @Autowired
    MockMvcTester mvc;

    @Autowired
    WalletService service;

    private MockMvcRequestBuilder postJson(String uri, String body) {
        return mvc.post().uri(uri).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockMvcRequestBuilder transfer(String key, long from, long to, long amount) {
        return postJson("/api/transfers", """
                {"fromId": %d, "toId": %d, "amount": %d}""".formatted(from, to, amount))
                .header("Idempotency-Key", key);
    }

    private long wallet(String owner, long saldoAwal) throws Exception {
        String body = postJson("/api/wallets", "{\\"owner\\": \\"" + owner + "\\"}")
                .exchange().getResponse().getContentAsString();
        long id = ((Number) JsonPath.read(body, "$.id")).longValue();
        if (saldoAwal > 0) {
            postJson("/api/wallets/" + id + "/topup", "{\\"amount\\": " + saldoAwal + "}").exchange();
        }
        return id;
    }

    @Test
    void buatWallet201SaldoNolDenganLocation() {
        assertThat(postJson("/api/wallets", "{\\"owner\\": \\"Sari\\"}"))
                .hasStatus(HttpStatus.CREATED)
                .headers().containsHeader("Location");
        assertThat(postJson("/api/wallets", "{\\"owner\\": \\"Sari\\"}"))
                .bodyJson().extractingPath("$.balance").isEqualTo(0);
    }

    @Test
    void ownerKosong400() {
        assertThat(postJson("/api/wallets", "{\\"owner\\": \\"  \\"}"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.error").isEqualTo("VALIDATION_FAILED");
    }

    @Test
    void walletTidakAda404() {
        assertThat(mvc.get().uri("/api/wallets/999999"))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson().extractingPath("$.error").isEqualTo("WALLET_NOT_FOUND");
    }

    @Test
    void topUpMenambahSaldo() throws Exception {
        long id = wallet("Budi", 50_000);
        assertThat(postJson("/api/wallets/" + id + "/topup", "{\\"amount\\": 25000}"))
                .hasStatusOk()
                .bodyJson().extractingPath("$.balance").isEqualTo(75_000);
    }

    @Test
    void topUpNolNegatifKosongAtauBukanAngka400() throws Exception {
        long id = wallet("Citra", 0);
        for (String body : List.of("{\\"amount\\": 0}", "{\\"amount\\": -5}", "{}", "{\\"amount\\": \\"abc\\"}", "{")) {
            assertThat(postJson("/api/wallets/" + id + "/topup", body))
                    .as(body).hasStatus(HttpStatus.BAD_REQUEST)
                    .bodyJson().extractingPath("$.error").isEqualTo("VALIDATION_FAILED");
        }
    }

    @Test
    void exceptionSpringYangDitangkapSesuaiTabelMateri() throws Exception {
        long a = wallet("Umar", 10_000);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{\\"amount\\": -5}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MethodArgumentNotValidException.class);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{\\"amount\\": \\"abc\\"}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(HttpMessageNotReadableException.class);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(HttpMessageNotReadableException.class);
        assertThat(mvc.get().uri("/api/wallets/abc").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MethodArgumentTypeMismatchException.class);
        assertThat(postJson("/api/transfers", "{\\"fromId\\": 1, \\"toId\\": 2, \\"amount\\": 1}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MissingRequestHeaderException.class);
    }

    @Test
    void transferBerhasil201() throws Exception {
        long a = wallet("Dewi", 100_000);
        long b = wallet("Eko", 0);
        assertThat(transfer("k-sukses", a, b, 40_000))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson().extractingPath("$.status").isEqualTo("SUCCESS");
        assertThat(service.get(a).balance()).isEqualTo(60_000);
        assertThat(service.get(b).balance()).isEqualTo(40_000);
    }

    @Test
    void saldoKurang422TanpaPerubahan() throws Exception {
        long a = wallet("Fajar", 10_000);
        long b = wallet("Gita", 0);
        assertThat(transfer("k-kurang", a, b, 10_001))
                .hasStatus(HttpStatus.UNPROCESSABLE_CONTENT)
                .bodyJson().extractingPath("$.error").isEqualTo("INSUFFICIENT_BALANCE");
        assertThat(service.get(a).balance()).isEqualTo(10_000);
    }

    @Test
    void tanpaIdempotencyKey400() throws Exception {
        long a = wallet("Hana", 10_000);
        long b = wallet("Indra", 0);
        assertThat(postJson("/api/transfers", """
                {"fromId": %d, "toId": %d, "amount": 1000}""".formatted(a, b)))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.error").isEqualTo("IDEMPOTENCY_KEY_REQUIRED");
    }

    @Test
    void keySamaBodySamaDiulangTanpaDebitGanda() throws Exception {
        long a = wallet("Joko", 100_000);
        long b = wallet("Kiki", 0);
        String pertama = transfer("k-ulang", a, b, 30_000).exchange().getResponse().getContentAsString();
        assertThat(transfer("k-ulang", a, b, 30_000))
                .hasStatus(HttpStatus.CREATED)
                .hasHeader("Idempotent-Replayed", "true")
                .hasBodyTextEqualTo(pertama);
        assertThat(service.get(a).balance()).isEqualTo(70_000);
    }

    @Test
    void keySamaBodyBeda409() throws Exception {
        long a = wallet("Lina", 100_000);
        long b = wallet("Mira", 0);
        transfer("k-beda", a, b, 30_000).exchange();
        assertThat(transfer("k-beda", a, b, 31_000))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson().extractingPath("$.error").isEqualTo("IDEMPOTENCY_KEY_REUSED");
        assertThat(service.get(a).balance()).isEqualTo(70_000);
    }

    @Test
    void transferKeDiriSendiri400DanWalletTidakAda404() throws Exception {
        long a = wallet("Nina", 100_000);
        assertThat(transfer("k-diri", a, a, 1_000)).hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(transfer("k-hilang", a, 999_999, 1_000)).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(service.get(a).balance()).isEqualTo(100_000);
    }

    @Test
    void riwayatTerbaruDuluDanBerhalaman() throws Exception {
        long a = wallet("Oki", 50_000);                   // TOPUP 50.000
        long b = wallet("Putri", 0);
        transfer("k-r1", a, b, 10_000).exchange();        // TRANSFER_OUT 10.000
        postJson("/api/wallets/" + a + "/topup", "{\\"amount\\": 5000}").exchange();
        String uri = "/api/wallets/" + a + "/transactions?page=0&size=2";
        assertThat(mvc.get().uri(uri)).hasStatusOk().bodyJson()
                .isLenientlyEqualTo("""
                        {"page": 0, "size": 2, "total": 3, "data": [
                          {"type": "TOPUP", "amount": 5000, "balanceAfter": 45000},
                          {"type": "TRANSFER_OUT", "amount": 10000, "balanceAfter": 40000}]}""");
        assertThat(mvc.get().uri("/api/wallets/" + a + "/transactions?page=1&size=2")).bodyJson()
                .extractingPath("$.data[0].type").isEqualTo("TOPUP");
        assertThat(mvc.get().uri("/api/wallets/" + a + "/transactions?size=0")).hasStatus(HttpStatus.BAD_REQUEST);
    }

    @Test
    void transferParalelTidakMengubahTotalSaldo() throws Exception {
        long a = wallet("Rani", 1_000_000);
        long b = wallet("Sinta", 1_000_000);
        long sebelum = service.totalBalance();
        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<Future<?>> hasil = new ArrayList<>();
        for (int i = 0; i < 2_000; i++) {
            int n = i;
            hasil.add(pool.submit(() -> service.transfer("p-" + n,
                    new TransferRequest(n % 2 == 0 ? a : b, n % 2 == 0 ? b : a, 1L + n % 7))));
        }
        for (Future<?> f : hasil) {
            f.get(30, TimeUnit.SECONDS);
        }
        pool.shutdown();
        assertThat(service.totalBalance()).isEqualTo(sebelum);
        assertThat(service.get(a).balance() + service.get(b).balance()).isEqualTo(2_000_000);
    }
}`),
      ],
    },
    terverifikasi('`WalletApiTest` (14 test, termasuk 2.000 transfer paralel dari 8 thread dengan total saldo tetap) lulus di Spring Boot 4.1.2. Jalankan sendiri: `mvn test` di `labs/hackerrank-dana/spring` dengan JDK 21.'),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-SPR-01', 'Method ini dipanggil dari controller lalu melempar exception. Apakah baris yang di-INSERT tersimpan?',
          ['Tidak, karena semua exception memicu rollback di `@Transactional`', 'Ya, karena default rollback hanya untuk RuntimeException dan Error', 'Tergantung isolation level transaksi yang dipakai oleh method itu', 'Tidak, karena INSERT belum di-flush ke database saat exception dilempar'], 'B',
          '`Exception` adalah checked exception, dan aturan default Spring tidak me-rollback checked exception. Pakai `rollbackFor = Exception.class` atau aturan global `rollbackOn`.', [],
          java('Potongan kode', `@Transactional
public void simpan(String isi) throws Exception {
    jdbc.update("INSERT INTO catatan VALUES (?)", isi);
    throw new Exception("gagal");
}`)),
        pg('HRD-SPR-02', 'Apa yang terjadi saat `bayar()` selesai?',
          ['Baris "luar" tersimpan, baris "dalam" tidak', '`UnexpectedRollbackException`; tidak ada baris yang tersimpan', 'Kedua baris tersimpan', 'Deadlock'], 'B',
          'Exception dari `pencatat.simpan` (REQUIRED, ikut transaksi luar) menandai transaksi rollback-only. Menangkap exception tidak menghapus tanda itu, jadi commit di akhir gagal dan semua perubahan batal.', [],
          java('Potongan kode', `@Transactional
public void bayar() {
    jdbc.update("INSERT ... ('luar')");
    try {
        pencatat.simpan("dalam"); // @Transactional,
                                  // lempar RuntimeException
    } catch (RuntimeException e) { }
}`)),
        pg('HRD-SPR-03', '`audit()` memakai `Propagation.REQUIRES_NEW` dan dipanggil dari transaksi yang kemudian melempar RuntimeException. Hasilnya?',
          ['Audit dan perubahan luar sama-sama rollback', 'Audit tersimpan, perubahan transaksi luar rollback', 'Audit rollback, perubahan luar tersimpan', 'Spring menolak propagation bersarang'], 'B',
          'REQUIRES_NEW menangguhkan transaksi luar dan commit transaksinya sendiri; kegagalan transaksi luar sesudahnya tidak membatalkan audit.'),
        pg('HRD-SPR-04', 'Mengapa `dalam()` tidak berjalan di dalam transaksi?',
          ['Karena method `dalam()` bersifat public, bukan protected atau package-private', 'Karena dipanggil lewat `this`, sehingga proxy transaksi dilewati', 'Karena class-nya tidak diberi `@Service`, hanya `@Component`', 'Karena return type `boolean` tidak didukung oleh proxy transaksi'], 'B',
          'Spring menerapkan `@Transactional` lewat proxy. Panggilan internal `this.dalam()` tidak melewati proxy.', [],
          java('Potongan kode', `public boolean luar() {
    return dalam();
}

@Transactional
public boolean dalam() { ... }`)),
        pg('HRD-SPR-05', 'Request body melanggar `@Positive` pada parameter `@Valid @RequestBody`. Exception yang dilempar Spring MVC?',
          ['`MethodArgumentNotValidException` (400)', '`IllegalArgumentException` (500)', '`HttpMessageNotReadableException` (400)', '`ConstraintViolationException` (500)'], 'A',
          '`@Valid` pada `@RequestBody` menghasilkan `MethodArgumentNotValidException`, yang secara default dipetakan ke 400. `HttpMessageNotReadableException` muncul bila JSON tidak bisa dibaca sama sekali.'),
        pg('HRD-SPR-06', 'Service in-memory memakai `HashMap` untuk saldo wallet. Mengapa perlu sinkronisasi?',
          ['Tidak perlu, karena Spring membuat satu bean baru untuk setiap request', 'Bean Spring default-nya singleton, jadi satu objek diakses banyak thread request bersamaan', 'Karena `HashMap` tidak bisa menyimpan nilai `Long` tanpa sinkronisasi', 'Hanya perlu bila aplikasi memakai WebFlux, karena Spring MVC memproses request satu per satu'], 'B',
          'Scope default adalah singleton. Tanpa sinkronisasi, dua transfer paralel bisa saling menimpa saldo.'),
        pg('HRD-SPR-07', 'Di Spring Boot 4, anotasi pengganti `@MockBean` untuk mengganti bean dengan mock di test adalah:',
          ['`@MockitoBean`', '`@SpyBean`', '`@TestBean`', '`@Mock`'], 'A',
          '`@MockBean` sudah dihapus di Spring Boot 4; gantinya `@MockitoBean` dari Spring Framework (sejak 6.2).'),
      ],
    },
  ],
};

/* ───────────── Lead 4. Desain tertulis & situasional ───────────── */

export const hrDesainModule: ModulHR = {
  id: 'hr-dana-desain-tertulis',
  title: 'Lead: Jawaban Desain Tertulis & Soal Situasional',
  summary: 'Kerangka 8 bagian untuk soal desain subjektif atau diagram dalam 20–25 menit, contoh jawaban lengkap layanan transfer P2P (estimasi, model data, alur, transfer lintas shard, rekonsiliasi), dan pola jawaban soal situasional kepemimpinan.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '45 menit',
  level: 'Hard',
  blocks: [
    paragraph('Kalau tes memuat soal subjektif atau diagram, jawabannya dibaca manusia. Penilai mencari struktur, asumsi yang eksplisit, angka, dan trade-off, bukan daftar teknologi. Batasi **20–25 menit** supaya soal yang dinilai otomatis tidak terkorbankan.'),
    heading('Kerangka 8 bagian'),
    table(['Bagian', 'Isi', 'Menit'], [
      ['1. Lingkup & asumsi', 'Fitur inti dan yang sengaja di luar lingkup', '2'],
      ['2. Kebutuhan non-fungsional', 'Konsistensi saldo, idempotency, latency p99, ketersediaan, audit', '2'],
      ['3. Estimasi', 'Pengguna aktif, TPS rata-rata dan puncak, pertumbuhan data', '3'],
      ['4. API', 'Endpoint utama dan header idempotency', '2'],
      ['5. Model data', 'Akun, jurnal double-entry, idempoten, outbox', '3'],
      ['6. Arsitektur & alur', 'Diagram komponen dan alur satu transaksi', '4'],
      ['7. Kegagalan & konsistensi', 'Timeout, retry, outbox, transaksi lintas shard, rekonsiliasi', '3'],
      ['8. Skala, operasi, trade-off', 'Sharding, hot account, observabilitas, risiko yang diterima', '2'],
    ]),
    heading('Contoh jawaban: layanan transfer P2P'),
    paragraph('Soal latihan (fiktif): *Rancang layanan transfer saldo antar pengguna dompet digital untuk 50 juta pengguna aktif bulanan. Uang tidak boleh tergandakan atau hilang, dan klien bisa me-retry saat timeout.*'),
    teks('Jawaban tertulis (±1 halaman)', `1. LINGKUP
   Transfer saldo antar pengguna, riwayat, notifikasi. Di luar lingkup:
   top up dari bank, KYC, promo.

2. NON-FUNGSIONAL
   Saldo konsisten kuat per akun; idempoten per (pengguna, Idempotency-Key);
   p99 < 500 ms; ketersediaan 99,95%; jejak audit tidak bisa diubah.

3. ESTIMASI (asumsi dituliskan)
   50 jt MAU, 10 jt aktif harian, 2 transfer per pengguna aktif per hari
   = 20 jt transfer/hari = 20.000.000 / 86.400 = ±231 TPS rata-rata.
   Puncak 10x (gajian, promo) = ±2.300 TPS.
   Jurnal: 3 baris x ±200 byte = 600 B per transfer
   = 12 GB/hari = ±4,4 TB/tahun (belum termasuk index dan replika).

4. API
   POST /transfers  (header Idempotency-Key)
        {fromAccount, toAccount, amount, note} -> 201 {transferId, status}
   GET  /accounts/{id}/transactions?cursor=...

5. MODEL DATA (MySQL, shard berdasarkan account_id)
   account(id, balance, version)
   journal(id, transfer_id, account_id, amount, created_at)   -- append-only
   idempotency(user_id, key, request_hash, response, status)
   outbox(id, aggregate_id, event_type, payload, published_at)

6. ARSITEKTUR & ALUR
   Klien -> API Gateway (auth, rate limit) -> Transfer Service -> MySQL
                                   |-> Fraud/Limit Service (sinkron, timeout 300 ms)
                                   '-> Outbox Relay -> Kafka -> Notifikasi, Riwayat,
                                                               Rekonsiliasi
   a) Cek Idempotency-Key; key ada + body sama -> kembalikan respons lama.
   b) Fraud & limit check di luar transaksi DB, dengan timeout.
   c) Satu transaksi DB: klaim key, kunci akun urut ID, cek saldo,
      update saldo, tulis jurnal (debit + kredit + biaya), tulis outbox,
      simpan respons.
   d) Commit -> 201. Relay menerbitkan event dari outbox (at-least-once);
      consumer idempoten berdasarkan transfer_id.

7. KEGAGALAN & KONSISTENSI
   - Timeout ke klien setelah commit: retry mendapat respons tersimpan.
   - Akun di shard berbeda: debit pengirim + kredit akun transit
     (satu transaksi lokal + outbox), lalu kredit penerima di shard
     tujuan secara idempoten; bila gagal permanen, kompensasi ke
     pengirim. Penerima melihat dana dalam hitungan detik (eventual).
   - Rekonsiliasi harian: total jurnal per transfer = 0, jumlah jurnal
     per akun = saldo, saldo akun transit kembali ke 0.

8. SKALA, OPERASI, TRADE-OFF
   - Hot account (merchant besar, akun biaya): pecah jadi sub-akun
     atau posting berkala dari jurnal.
   - Observabilitas: TPS, p99, rasio error per kode, lag outbox,
     selisih rekonsiliasi (alert bila tidak nol).
   - Trade-off: konsistensi kuat di satu shard; lintas shard eventual
     demi menghindari 2PC yang menahan lock lintas database.`),
    callout('tip', 'Bila soalnya meminta diagram', 'Gambar komponen yang sama dengan bagian 6: kotak untuk layanan, silinder untuk database, panah berlabel sinkron/asinkron. Tulis alur bernomor di samping diagram; diagram tanpa alur sulit dinilai.'),
    pendalaman(['System Design: Kerangka 45 Menit', '#interview.sd-kerangka-estimasi'], ['Design Sistem Pembayaran', '#interview.sd-sistem-pembayaran'], ['Distributed Data Management', '#distributed.distributed-data-management']),
    heading('Soal situasional untuk Lead'),
    paragraph('Soal teks bebas seperti "apa yang kamu lakukan bila…" dinilai dari prioritas dan komunikasi. Pola jawaban: **hentikan dampak ke pengguna → ukur cakupan → komunikasi → akar masalah → pencegahan**, dengan keputusan yang tercatat.'),
    table(['Situasi', 'Jawaban yang kuat menyebut'], [
      ['Sebagian pengguna terdebit dua kali setelah rilis', 'Matikan fitur lewat feature flag atau rollback; hitung pengguna terdampak dari jurnal; koreksi dana lewat transaksi koreksi yang tercatat (bukan UPDATE manual); kabari CS dan stakeholder; postmortem tanpa menyalahkan; test regresi untuk idempotency'],
      ['Engineer senior ingin merge PR besar tanpa test menjelang rilis', 'Timbang risiko vs tenggat; minimal test untuk jalur uang; pecah PR; rilis di balik feature flag; catat keputusannya'],
      ['Tim terus menunda technical debt', 'Ukur dampaknya (insiden, waktu rilis); sisihkan kapasitas tetap per sprint; kaitkan dengan target bisnis'],
      ['Beda pendapat desain dengan architect', 'Bawa data atau prototipe; tulis design doc dengan alternatif dan kriteria; sepakati keputusan lalu jalankan bersama (*disagree and commit*)'],
    ]),
    pendalaman(['Strategi & Behavioral', '#interview.iv-strategi-behavioral']),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-DES-01', '20 juta transfer per hari setara dengan berapa TPS rata-rata?',
          ['±23', '±231', '±2.315', '±23.148'], 'B',
          '20.000.000 / 86.400 detik ≈ 231 TPS. Untuk puncak, kalikan dengan faktor yang kamu tulis sebagai asumsi (mis. 10x).'),
        pg('HRD-DES-02', 'Akun pengirim dan penerima berada di shard database yang berbeda. Pendekatan yang menjaga uang tetap konsisten?',
          ['Dua `UPDATE` terpisah di masing-masing shard tanpa koordinasi, lalu retry `UPDATE` kedua bila gagal', 'Debit pengirim dan kredit akun transit dalam satu transaksi lokal + outbox, lalu kredit penerima secara idempoten; kompensasi bila gagal', 'Kunci global seluruh database selama transfer agar kedua shard berubah bersamaan secara atomik', 'Simpan saldo di cache terdistribusi lalu sinkronkan ke kedua shard secara berkala di belakang'], 'B',
          'Pola saga dengan akun transit menjaga setiap langkah atomik di shardnya sendiri, dan jurnal akun transit membuat dana "dalam perjalanan" terlihat saat rekonsiliasi.'),
        pg('HRD-DES-03', 'Setelah rilis, sebagian pengguna terdebit dua kali. Langkah pertama yang tepat?',
          ['Mencari engineer yang menulis bug', 'Menghentikan dampak (feature flag atau rollback) dan mengabari stakeholder', 'Langsung UPDATE saldo pengguna di database produksi', 'Menunggu laporan lengkap dari CS'], 'B',
          'Prioritas pertama adalah menghentikan kerugian dan komunikasi. Koreksi dana dilakukan lewat transaksi koreksi yang tercatat setelah cakupan diketahui.'),
        pg('HRD-DES-04', 'Semua transfer mengkredit satu baris akun biaya, dan throughput mentok. Mitigasi yang tepat?',
          ['Menaikkan isolation level ke SERIALIZABLE agar update ke baris akun biaya tidak saling bertabrakan', 'Memecah akun biaya menjadi beberapa sub-akun, atau mencatat biaya di jurnal lalu posting berkala', 'Menambah index pada kolom saldo agar baris akun biaya lebih cepat ditemukan', 'Menghapus akun biaya dan menghitung biaya dari selisih saldo di akhir bulan'], 'B',
          'Masalahnya contention pada satu baris (hot row). Sub-akun membagi kunci; posting berkala memindahkan update dari jalur kritis.'),
        pg('HRD-DES-05', 'Invarian rekonsiliasi mana yang benar untuk ledger double-entry?',
          ['Jumlah semua saldo selalu bertambah, karena setiap transfer menambah entri jurnal baru di ledger perusahaan', 'Untuk setiap transfer, jumlah entri jurnalnya nol, dan jumlah jurnal per akun sama dengan saldonya', 'Setiap akun punya tepat satu entri jurnal per hari yang merangkum semua transaksinya', 'Saldo boleh negatif asal setiap transfer punya entri jurnal debit yang lengkap'], 'B',
          'Double-entry berarti setiap debit punya pasangan kredit. Kedua invarian ini yang dicek job rekonsiliasi.'),
      ],
    },
  ],
};
