import { callout, heading, paragraph, practice, references, table } from './lesson-kit';
import { berkasLab, list, sub, urut } from './sql-pendalaman-kit';
import { details, kuis, type ModulSqp, soalHalaman, sqlPracticeSource, TRACK_SQP } from './sql-practice-kit';

/* Pembuka track latihan (peta buku dan daftar koreksi) dan penutupnya (Practice 20, buatan playbook). */

const base = { track: TRACK_SQP, source: sqlPracticeSource };

const teori = {
  select: '[SELECT](#sql.select-mengambil-data)',
  where: '[WHERE](#sql.menyaring-data-dengan-where)',
  urutkan: '[Mengurutkan & Membatasi](#sql.mengurutkan-membatasi-hasil)',
  fungsi: '[Fungsi Bawaan](#sql.fungsi-bawaan)',
  agregasi: '[Agregasi](#sql.agregasi-group-by-having)',
  join: '[JOIN](#sql.join-menggabungkan-tabel)',
  subquery: '[Subquery](#sql.subquery)',
  set: '[Set Operator](#sql.set-operator-union-intersect-except)',
  cte: '[CTE](#sql.cte-with-recursive-cte)',
  window: '[Window Function](#sql.window-function)',
  view: '[View](#sql.view-tabel-sementara)',
  desain: '[Desain & Normalisasi](#sql.desain-database-normalisasi)',
  fd: '[FD & Kunci Kandidat](#sql.sql-fd-kunci-kandidat)',
  bcnf: '[BCNF, 4NF & 5NF](#sql.sql-bcnf-4nf-5nf)',
  index: '[Index](#sql.index-optimasi-query)',
  explain: '[EXPLAIN & Biaya](#sql.sql-explain-biaya-query)',
  optimasi: '[Optimasi JOIN & Query](#sql.sql-optimasi-join-query)',
  transaksi: '[Transaksi & Konkurensi](#sql.transaksi-konkurensi)',
  besar: '[Database Besar](#sql.sql-database-besar)',
  produksi: '[Performa di Produksi](#sql.sql-performa-produksi)',
};

/** Modul latihan untuk setiap halaman buku. */
const latihan: [sampai: number, label: string, id: string][] = [
  [2, 'Practice 1–2', 'sp-dasar-agregasi'], [4, 'Practice 3–4', 'sp-join-subquery'], [6, 'Practice 5–6', 'sp-window-analitik'],
  [7, 'Practice 7', 'sp-soal-interview'], [10, 'Practice 8–10', 'sp-performa-index-plan'], [12, 'Practice 11–12', 'sp-optimasi-query'],
  [14, 'Practice 13–14', 'sp-database-besar-produksi'], [15, 'Practice 15', 'sp-desain-fd'], [17, 'Practice 16–17', 'sp-kunci-1nf-3nf'],
  [19, 'Practice 18–19', 'sp-bcnf-4nf-5nf'],
];
const untukHalaman = (halaman: number) => latihan.find(([sampai]) => halaman <= sampai)!;
const soal = (nomor: string) => `[soal ${nomor}](#sql.${untukHalaman(parseInt(nomor, 10))[2]})`;

const isiBuku: [isi: string, ...teori: string[]][] = [
  ['Dasar SELECT dan filter', teori.select, teori.where, teori.urutkan, teori.fungsi],
  ['Fungsi agregat dan GROUP BY', teori.agregasi],
  ['JOIN', teori.join],
  ['Subquery dan operasi himpunan', teori.subquery, teori.set],
  ['Window function dan peringkat', teori.window],
  ['SQL analitik', teori.window],
  ['Soal interview dunia nyata', teori.window, teori.join, teori.cte],
  ['Dasar performa', teori.explain, teori.urutkan],
  ['Index', teori.index],
  ['Rencana eksekusi', teori.explain],
  ['Optimasi JOIN dan subquery', teori.optimasi, teori.subquery],
  ['Optimasi filter, sort, dan agregasi', teori.optimasi, teori.index],
  ['Database besar', teori.besar, teori.view, teori.urutkan],
  ['Optimasi di produksi', teori.transaksi, teori.produksi],
  ['Desain database dan functional dependency', teori.desain, teori.fd],
  ['Kunci kandidat dan 1NF', teori.fd, teori.desain],
  ['2NF dan 3NF', teori.desain],
  ['BCNF dan dekomposisi', teori.bcnf],
  ['4NF dan 5NF', teori.bcnf],
];

const koreksi = (...baris: [halaman: string, diBuku: string, seharusnya: string, bukti: string][]) =>
  table(['Hal.', 'Di buku', 'Seharusnya', 'Bukti'], baris);

export const sqlPracticePeta: ModulSqp = {
  ...base,
  id: 'sp-peta-buku',
  title: 'Peta Buku & Daftar Koreksi',
  summary: 'Tempat setiap halaman buku di playbook ini, cara memeriksa jawaban sendiri, dan daftar contoh di buku yang keliru atau hanya berlaku di satu database.',
  duration: '20 menit', level: 'Easy',
  blocks: [
    paragraph('Buku sumbernya, "180 SQL Problems + Solutions", memuat bagian konsep dan bagian latihan di setiap halaman. Konsepnya sudah digabung ke modul teori. Latihannya menjadi track ini.'),
    callout('info', 'Halaman 20/20 tidak tersedia', 'Sampulnya menyebut 180 soal dan halamannya bernomor sampai 20, tetapi gambar yang tersedia berhenti di halaman 19, dengan 170 soal. [Practice 20](#sql.sp-integrasi-bank) adalah 10 soal buatan playbook ini, bukan isi halaman yang hilang itu.'),
    heading('Dari Halaman Buku ke Modul'),
    table(['Halaman', 'Isi di buku', 'Baca dulu', 'Lalu kerjakan'], isiBuku.map(([isi, ...modul], i) => {
      const [, label, id] = untukHalaman(i + 1);
      return [String(i + 1), isi, modul.join(', '), `[${label}](#sql.${id})`];
    })),
    heading('Cara Belajar'),
    urut(
      'Baca modul di kolom "Baca dulu", lalu jawab kuisnya.',
      'Tulis jawabanmu untuk satu soal di sebuah berkas, misalnya `jawaban.sql`.',
      'Dari folder `labs/sql-practice`, jalankan `npm run coba -- 7.2 jawaban.sql`. Datasetnya dipilih otomatis sesuai nomor soal, lalu hasilmu dibandingkan dengan solusi.',
      'Baru buka solusinya. Catat soal yang salah, dan ulangi beberapa hari kemudian.',
    ),
    paragraph('Bila waktu persiapan interview terbatas, mulai dari halaman 3–7 (menulis query), lalu 9–10 (index dan EXPLAIN), lalu 14 (masalah produksi).'),
    heading('Koreksi terhadap Buku'),
    paragraph('Contoh-contoh berikut sudah diperbaiki di playbook. Kolom terakhir menunjukkan tempat buktinya.'),
    sub('Hasilnya keliru atau ikut berubah'),
    koreksi(
      ['3', 'INNER JOIN digambarkan sebagai A ∩ B, FULL JOIN sebagai A ∪ B', 'JOIN membentuk pasangan baris. Satu kunci yang cocok tiga kali menghasilkan tiga baris', teori.join],
      ['6', '`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` disebut rata-rata 3 hari', 'Itu 3 **baris**. Bila ada hari yang kosong, pakai `RANGE` dengan `INTERVAL`', teori.window],
      ['6', 'Pertumbuhan dibagi langsung dengan nilai sebelumnya', 'Error bila nilainya 0, dan pembagian dua bilangan bulat membuang pecahannya. Pakai `100.0` dan `NULLIF`', soal('6.6')],
      ['7', 'Gaji tertinggi ketiga dengan `WHERE rnk = 3`', 'Gaji yang seri muncul berulang. Tambahkan `DISTINCT`', soal('5.7')],
      ['7', 'Contoh produk terlaris memakai `rnk <= 3`, soalnya meminta 2 teratas', '`rnk <= 2`', soal('7.9')],
      ['8, 12', "`UPPER(name) = 'AMIT'` diganti `name = 'Amit'`", 'Baris AMIT dan amit hilang dari hasil. Buat index ekspresi bila pencariannya memang tidak peka huruf besar/kecil', teori.optimasi],
      ['11', 'JOIN yang kolomnya tidak dipakai langsung dibuang', 'INNER JOIN ikut menyaring baris. Hanya boleh dibuang bila setiap baris pasti punya tepat satu pasangan', teori.optimasi],
      ['12', '`salary * 1.1 > 60000` menjadi `salary > 54545`', 'Pembulatannya meloloskan gaji 54.545,45. Tulis `salary > 60000 / 1.1`', teori.optimasi],
      ['12', 'Agregasi "optimized" menambahkan `active = 1`', 'Query awalnya error karena tanpa `GROUP BY`, dan filter barunya mengubah jawabannya', teori.optimasi],
      ['13', '`OFFSET 100000` diganti `WHERE id > 100000` tanpa ORDER BY', 'Keyset memakai ID terakhir dari halaman sebelumnya, bukan jumlah baris yang dilewati, dan tetap butuh `ORDER BY`', teori.urutkan],
      ['14', 'Contoh transaksi hanya mengurangi saldo satu rekening', 'Transfer berisi dua perubahan yang harus berhasil atau gagal bersama', teori.transaksi],
      ['14', 'N+1 diperbaiki dengan `SELECT u.*, o.*`', 'Data pengguna berulang untuk setiap pesanannya, dan `LIMIT` menghitung pesanan', teori.produksi],
    ),
    sub('Saran performa yang tidak selalu benar'),
    koreksi(
      ['4, 8, 11', 'EXISTS lebih cepat daripada IN untuk data besar', 'Rencananya sama. Yang perlu dihindari adalah `NOT IN` bila subquery-nya bisa memuat NULL', `${teori.subquery}, ${soal('11.6')}`],
      ['7', "`DATE_TRUNC('month', order_date) = ...` di WHERE", 'Index pada kolomnya tidak terpakai. Pakai rentang tanggal', `${soal('7.8')}, ${soal('12.1')}`],
      ['8', 'Menyarankan keyset, tetapi contohnya `LIMIT 20 OFFSET 40`', '`WHERE id > id_terakhir ORDER BY id LIMIT 20`', soal('13.3')],
      ['9', '`salary > ?` saja tidak bisa memakai index `(dept_id, salary)`', 'PostgreSQL 18+ bisa melompat per nilai `dept_id` (*skip scan*) bila nilainya sedikit', soal('9.3')],
      ['9', 'Hindari index pada kolom yang nilainya sedikit, seperti status', 'Lihat sebarannya. Nilai yang jarang tetap selektif, dan cocok untuk partial index', `${teori.index}, ${soal('9.7')}`],
      ['10', 'Index scan hanya membaca baris yang cocok', 'Hanya bila ada `Index Cond` yang selektif', teori.explain],
      ['8, 10', 'Biaya query mencakup memori', 'PostgreSQL menghitung I/O dan CPU. Memori berpengaruh lewat berkas sementara', teori.explain],
      ['11', 'JOIN 3 tabel ke atas cepat melambat', 'Yang menentukan jumlah baris antara, bukan jumlah tabel', teori.optimasi],
      ['12', '`OR` pada satu kolom lebih lambat daripada `IN`', 'Rencananya sama sejak PostgreSQL 18', soal('12.2')],
      ['12', 'Index mempercepat `ORDER BY` tanpa `LIMIT`', 'Belum tentu. Membaca seluruh tabel lalu mengurutkannya bisa lebih murah', teori.optimasi],
      ['12', 'DISTINCT lebih cepat daripada GROUP BY', 'Rencananya sama untuk mengambil nilai unik', soal('12.5')],
      ['13', 'Shard dibagi per rentang ID pengguna', 'Semua pengguna baru masuk ke satu shard', teori.besar],
      ['13', 'Matikan constraint saat impor besar', 'Data yang salah bisa lolos. Muat ke tabel staging, validasi, baru pindahkan', soal('13.9')],
    ),
    sub('Hanya berlaku di satu database'),
    koreksi(
      ['6, 7', '`login_date - INTERVAL ROW_NUMBER() OVER (...) DAY`', 'Sintaks MySQL. Di PostgreSQL: `login_date - (ROW_NUMBER() OVER (...))::int`', soal('6.8')],
      ['9', '`CREATE CLUSTERED INDEX`', 'Sintaks SQL Server. PostgreSQL hanya punya perintah `CLUSTER` yang dijalankan sekali', teori.index],
      ['9', '`SELECT name, ... FROM sys.dm_db_index_usage_stats`', 'Khusus SQL Server, dan view itu tidak punya kolom `name`. Gabungkan dengan `sys.indexes`', teori.index],
      ['10', '`type = ALL` dan `filesort`', 'Istilah EXPLAIN milik MySQL', teori.explain],
      ['13', '`PARTITION BY RANGE (YEAR(...))` dengan `VALUES LESS THAN`', 'Sintaks MySQL. PostgreSQL memakai `FOR VALUES FROM (...) TO (...)`', soal('13.1')],
      ['13', '`REFRESH VIEW`', 'Perintahnya `REFRESH MATERIALIZED VIEW`', teori.view],
      ['13', 'Cache hasil query di MySQL', 'Dihapus sejak MySQL 8.0', teori.besar],
      ['13', '`LOAD DATA INFILE`', 'Khusus MySQL. PostgreSQL memakai `COPY`', soal('13.9')],
      ['14', '`SHOW ENGINE INNODB STATUS`', 'Khusus MySQL dan MariaDB. Di PostgreSQL, lihat log server', teori.transaksi],
    ),
    sub('Normalisasi'),
    koreksi(
      ['16', '`R(A, C, D)` dengan kunci `{A, B}` dan `{B, C}`', 'Relasinya harus memuat B: `R(A, B, C, D)`', soal('16.3')],
      ['16', '`{A, C}` kunci minimal untuk A → B, B → C, dan AC → D', 'Kuncinya cukup `{A}`', teori.fd],
      ['16', 'Satu baris untuk setiap kombinasi kursus dan telepon', 'Sudah 1NF, tetapi melanggar 4NF. Pisahkan menjadi dua tabel', `${teori.bcnf}, ${soal('16.10')}`],
      ['17', '3NF diuji dengan mencari rantai X → Y → Z', 'Periksa setiap FD: sisi kirinya superkey, atau sisi kanannya bagian dari kunci', teori.desain],
      ['17', 'FD untuk Student dan Sales tidak lengkap', 'Tambahkan StudID → StudName dan SaleID → ProductID, Qty. Tanpa keduanya, kuncinya berbeda', `${soal('17.8')}, ${soal('17.9')}`],
      ['18', 'Dekomposisi lossy menghasilkan "missing data"', 'Baris aslinya tidak pernah hilang. Yang muncul adalah baris palsu', teori.bcnf],
      ['19', '5NF dicontohkan dengan memecah menjadi dua tabel', 'Pecahan dua tabel adalah kasus 4NF. 5NF butuh tiga tabel atau lebih', teori.bcnf],
      ['19', '5NF berarti tidak ada join dependency non-trivial', 'Join dependency yang tersirat dari kunci kandidat tetap boleh', teori.bcnf],
    ),
    heading('Yang Ditambahkan di Luar Buku'),
    list(
      `**Query:** baris terbaru per kelompok, LATERAL, JOIN rentang, CTE rekursif, sesi aktivitas, dan membuktikan dua query setara (${teori.join}, ${teori.cte}, ${teori.set}).`,
      `**Transaksi:** rekaman dua sesi untuk lost update, write skew, deadlock, antrean kerja, dan idempotency (${teori.transaksi}).`,
      `**Performa:** cara menghitung biaya, statistik basi, sort yang tumpah ke disk, BRIN, dan biaya tulis index (${teori.explain}, ${teori.index}).`,
      `**Produksi:** ukuran connection pool, batas waktu, migrasi skema tanpa menahan aplikasi, dan replika baca (${teori.produksi}).`,
      `**Normalisasi:** closure, minimal cover, uji chase, dan satu kasus bank dari UNF sampai 5NF (${teori.fd}, ${teori.bcnf}).`,
    ),
  ],
};

export const sqlPracticeIntegrasi: ModulSqp = {
  ...base,
  source: 'Soal dan data fiktif buatan playbook; diuji di labs/sql-practice dengan PGlite 0.6.1 (PostgreSQL 19.0), 23 Desember 2026',
  id: 'sp-integrasi-bank',
  title: 'Practice 20: Integrasi Perbankan (10 Soal Buatan Playbook)',
  summary: 'Rekening koran, rekonsiliasi file switching, jadwal anuitas, transaksi beruntun, rekening dormant, kurs pada tanggal transaksi, saldo rata-rata harian, retensi kohort, transfer yang aman diulang, dan laporan bulanan dengan subtotal.',
  duration: '3 jam', level: 'Hard',
  blocks: [
    paragraph('Sepuluh soal ini buatan playbook, bukan dari buku. Setiap soal menggabungkan beberapa topik, seperti di pekerjaan backend perbankan. Semua nama, rekening, dan transaksinya fiktif.'),
    callout('tip', 'Periksa jawabanmu', 'Simpan query-mu di sebuah berkas, lalu jalankan `npm run coba -- 20.1 jawaban.sql` dari folder `labs/sql-practice`. Buka solusinya setelah hasilmu cocok, atau setelah benar-benar buntu.'),
    heading('Dataset'),
    paragraph('Enam nasabah, enam rekening, 23 mutasi dari Januari sampai Juni 2026, satu file harian dari jaringan switching, tabel kurs, dan satu pinjaman. Datanya sengaja tidak rapi: ada referensi ganda, rekening tanpa mutasi, dan kurs yang belum tersedia.'),
    details('data/bank.sql: skema dan data', [berkasLab('data/bank.sql')]),
    details('Petunjuk: teknik untuk setiap soal', [
      table(['Soal', 'Teknik', 'Teorinya'], [
        ['20.1 Rekening koran', 'Total berjalan, lalu saring periodenya di luar', teori.window],
        ['20.2 Rekonsiliasi', 'Agregasi per referensi, lalu FULL JOIN', teori.join],
        ['20.3 Jadwal anuitas', 'CTE rekursif', teori.cte],
        ['20.4 Transaksi beruntun', 'Frame `RANGE` dengan `INTERVAL`', teori.window],
        ['20.5 Rekening dormant', 'LEFT JOIN dengan syarat di ON, lalu HAVING', `${teori.join}, ${teori.agregasi}`],
        ['20.6 Kurs pada tanggal transaksi', 'LATERAL dengan `ORDER BY ... LIMIT 1`', teori.join],
        ['20.7 Saldo rata-rata harian', 'Kalender dari `generate_series`', `${teori.join}, ${teori.agregasi}`],
        ['20.8 Retensi kohort', 'Selisih bulan dan agregasi `FILTER`', teori.agregasi],
        ['20.9 Transfer yang aman diulang', '`ON CONFLICT` di dalam CTE yang mengubah data', `${teori.cte}, ${teori.transaksi}`],
        ['20.10 Laporan bulanan', '`GROUPING SETS` dan `LAG`', `${teori.agregasi}, ${teori.window}`],
      ]),
    ]),
    heading('Soal dan Solusi'),
    ...soalHalaman(20),
    ...kuis(
      ['SQP-41', 'Rekening koran Maret menampilkan saldo berjalan. Mengapa syarat bulan tidak boleh ditaruh di `WHERE` query yang sama dengan window function-nya?', '`WHERE` berjalan sebelum window function, jadi mutasi sebelum Maret tidak ikut dijumlahkan dan saldonya mulai dari nol. Hitung saldo di CTE, lalu saring periodenya di luar.'],
      ['SQP-42', 'File switching mencatat satu referensi dua kali. Mengapa file itu harus diagregasi per referensi sebelum FULL JOIN?', 'Tanpa agregasi, satu baris core cocok dengan dua baris switching, sehingga nominalnya terhitung dua kali. Agregasi juga memberi jumlah kemunculannya, jadi yang dobel bisa dilaporkan.'],
      ['SQP-43', 'Mengapa deteksi "3 debit dalam 10 menit" memakai `RANGE` dengan `INTERVAL`, bukan `ROWS 2 PRECEDING`?', '`RANGE` mengukur jarak waktu dari baris sekarang. `ROWS` hanya menghitung baris, jadi transaksi kemarin pun ikut terhitung.'],
      ['SQP-44', 'Permintaan transfer yang sama dikirim dua kali dengan kunci yang sama. Apa yang mencegah uang berpindah dua kali di soal 20.9?', 'Primary key pada kuncinya. `INSERT ... ON CONFLICT DO NOTHING` yang kedua tidak mengembalikan baris, sehingga UPDATE yang membacanya tidak punya baris untuk diproses.'],
      ['SQP-45', 'Pinjaman cair 31 Januari. Jatuh temponya dihitung dengan menambah 1 bulan dari jatuh tempo sebelumnya. Apa yang salah?', 'Setelah 28 Februari, jatuh tempo berikutnya menjadi 28 Maret, padahal seharusnya 31 Maret. Hitung semuanya dari tanggal cair: `cair + n * INTERVAL \'1 month\'`.'],
      ['SQP-46', 'Query rekening dormant memakai LEFT JOIN ke mutasi. Mengapa syarat `kanal <> \'SISTEM\'` ditaruh di ON, bukan di WHERE?', 'Rekening tanpa mutasi nasabah punya `kanal` NULL di hasil JOIN, jadi syarat di WHERE akan membuangnya. Padahal rekening itu yang paling mungkin dormant.'],
    ),
    ...practice('sp-integrasi', [
      'Ubah soal 20.1 menjadi rekening koran R-003 untuk Februari sampai Juni. Saldo terakhirnya harus 32.000.000.',
      'Di soal 20.2, tambahkan total selisih nominal per status.',
      'Di soal 20.4, ganti aturannya menjadi total 15 juta dalam 1 jam, lalu periksa apakah TRF-07 ikut tertangkap.',
      'Di soal 20.9, kirim kunci yang sama dengan nominal berbeda, dan buat query-mu melaporkannya sebagai kesalahan.',
    ]),
    references(
      ['PostgreSQL: Window Functions', 'https://www.postgresql.org/docs/current/functions-window.html'],
      ['PostgreSQL: INSERT ... ON CONFLICT', 'https://www.postgresql.org/docs/current/sql-insert.html'],
      ['PostgreSQL: Date/Time Functions', 'https://www.postgresql.org/docs/current/functions-datetime.html'],
    ),
  ],
};
