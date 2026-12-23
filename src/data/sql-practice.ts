import { callout, code, heading, paragraph, practice, references, table } from './lesson-kit';
import { details, kuis, type ModulSqp, soalHalaman, sqlPracticeSource, TRACK_SQP } from './sql-practice-kit';

/* Track "SQL Master Practice: 180 Soal Teruji", halaman 1-10. Halaman 11-19 di sql-practice-2.ts; peta buku dan Practice 20 di sql-practice-3.ts. */

const base = { track: TRACK_SQP, source: sqlPracticeSource };

const caraPakai = callout('tip', 'Cara memakai modul ini', 'Tulis query-mu sendiri dulu, lalu periksa dari folder `labs/sql-practice`, misalnya `npm run coba -- 1.3 jawaban.sql` untuk soal 1.3. Setiap solusi dijalankan di PostgreSQL 19 (PGlite), dan hasil yang tampil adalah keluaran nyata. Perbedaan dialek MySQL/SQL Server disebut di catatan soal.');

const dasar: ModulSqp = {
  ...base,
  id: 'sp-dasar-agregasi',
  title: 'Practice 1–2: Dasar, Filter & Agregasi (18 Soal)',
  summary: 'SELECT, DISTINCT, WHERE, ORDER BY, LIMIT/OFFSET, BETWEEN, IN, LIKE, NULL, CASE, fungsi agregat, GROUP BY, HAVING, dan agregasi bersyarat, dengan dataset yang sengaja punya nilai seri, NULL, dan data yatim.',
  duration: '90 menit', level: 'Easy',
  blocks: [
    paragraph('Konsepnya sudah dibahas di [SELECT](#sql.select-mengambil-data), [WHERE](#sql.menyaring-data-dengan-where), [Mengurutkan & Membatasi](#sql.mengurutkan-membatasi-hasil), dan [Agregasi: GROUP BY & HAVING](#sql.agregasi-group-by-having). Modul ini berisi latihannya, dengan dataset fiktif. Tempat setiap halaman buku ada di [Peta Buku & Daftar Koreksi](#sql.sp-peta-buku).'),
    caraPakai,
    heading('Dataset latihan'),
    paragraph('Satu dataset kecil dipakai halaman 1–7. Isinya sengaja memuat kasus tepi: dua karyawan bergaji seri (Budi dan Citra, 80.000), karyawan tanpa departemen (Joko), karyawan dengan dept_id yang tidak ada (Sari, 99), departemen tanpa karyawan (Legal), email ganda, dan login ganda di hari yang sama.'),
    details('Skema dan data (labs/sql-practice/data)', [
      code('labs/sql-practice/data/skema.sql', `-- Dataset latihan (fiktif). Dipakai soal halaman 1-7 dan sebagian halaman 8-14.
create table location (
  loc_id int primary key,
  city   text not null
);

create table department (
  dept_id   int primary key,
  dept_name text not null unique,
  loc_id    int references location (loc_id)
);

-- Sengaja tanpa foreign key ke department: tabel hasil impor, ada data "yatim" untuk latihan.
create table employee (
  emp_id       int primary key,
  name         text not null,
  email        text not null,
  dept_id      int,
  manager_id   int references employee (emp_id),
  role         text not null,
  salary       numeric(12, 2) not null,
  age          int not null,
  joining_date date not null,
  phone        text,
  active       boolean not null default true
);

create table emp_it (name text not null);
create table emp_hr (name text not null);

create table customers (
  customer_id int primary key,
  name        text not null,
  city        text not null,
  signup_date date not null
);

create table products (
  product_id   int primary key,
  product_name text not null,
  category     text not null,
  price        numeric(12, 2) not null
);

create table orders (
  order_id    int primary key,
  customer_id int not null references customers (customer_id),
  order_date  date not null,
  status      text not null
);

create table order_items (
  order_id   int references orders (order_id),
  product_id int references products (product_id),
  quantity   int not null,
  primary key (order_id, product_id)
);

create table monthly_sales (month date primary key, sales numeric(12, 2) not null);
create table yearly_sales (year int primary key, sales numeric(12, 2) not null);

create table logins (user_id int not null, login_date date not null);

create table nomor_seri (id int primary key);

-- Hasil impor mutasi: belum ada primary key, jadi duplikat bisa masuk.
create table transactions (
  txn_id   text not null,
  account  text not null,
  amount   numeric(14, 2) not null,
  txn_date date not null
);`, 'sql'),
      code('labs/sql-practice/data/data.sql', `insert into location values (1, 'Jakarta'), (2, 'Bandung'), (3, 'Surabaya');

insert into department values (10, 'IT', 1), (20, 'HR', 1), (30, 'Finance', 2), (40, 'Legal', 3);

insert into employee values
  (1,  'Andi',     'andi@bank.test',  10,   null, 'Lead',    95000, 41, '2019-03-01', '0811-1001', true),
  (2,  'Budi',     'budi@bank.test',  10,   1,    'Dev',     80000, 33, '2021-06-15', '0811-1002', true),
  (3,  'Citra',    'citra@bank.test', 10,   1,    'Dev',     80000, 29, '2023-02-01', '0811-1003', true),
  (4,  'Dewi',     'dewi@bank.test',  10,   2,    'QA',      60000, 27, '2023-08-20', null,        true),
  (5,  'Eko',      'eko@bank.test',   20,   1,    'Manager', 70000, 45, '2018-01-10', '0811-1005', true),
  (6,  'Fajar',    'fajar@bank.test', 20,   5,    'Exec',    45000, 24, '2024-01-05', null,        true),
  (7,  'Gita',     'gita@bank.test',  20,   5,    'Exec',    35000, 26, '2023-11-11', '0811-1007', false),
  (8,  'Hana',     'hana@bank.test',  30,   1,    'Manager', 65000, 31, '2022-04-04', '0811-1008', true),
  (9,  'Indra',    'indra@bank.test', 30,   8,    'Analyst', 72000, 36, '2020-09-09', '0811-1009', true),
  (10, 'Joko',     'joko@bank.test',  null, 2,    'Intern',  30000, 22, '2023-07-01', null,        true),
  (11, 'Sari',     'sari@bank.test',  99,   8,    'Analyst', 58000, 28, '2022-10-10', '0811-1011', true),
  (12, 'Citra W.', 'citra@bank.test', 30,   8,    'Analyst', 55000, 30, '2024-02-02', '0811-1012', true);

insert into emp_it values ('Andi'), ('Budi'), ('Citra'), ('Dewi');
insert into emp_hr values ('Eko'), ('Fajar'), ('Citra');

insert into customers values
  (1, 'Ani',  'Jakarta',  '2023-11-01'),
  (2, 'Bayu', 'Bandung',  '2023-12-15'),
  (3, 'Cici', 'Surabaya', '2024-01-20'),
  (4, 'Dodi', 'Jakarta',  '2024-02-10'),
  (5, 'Euis', 'Bandung',  '2024-03-05');

insert into products values
  (1, 'Kopi Arabika', 'Minuman',      50),
  (2, 'Teh Hijau',    'Minuman',      20),
  (3, 'Susu Oat',     'Minuman',      30),
  (4, 'Roti Gandum',  'Makanan',      15),
  (5, 'Keju',         'Makanan',      40),
  (6, 'Biskuit',      'Makanan',      10),
  (7, 'Sabun',        'Rumah Tangga', 5);

insert into orders values
  (1, 1, '2024-02-05', 'Shipped'),
  (2, 1, '2024-03-02', 'Delivered'),
  (3, 2, '2024-02-20', 'Delivered'),
  (4, 3, '2024-03-15', 'Shipped'),
  (5, 2, '2024-03-28', 'Pending'),
  (6, 4, '2024-01-12', 'Cancelled');

insert into order_items values
  (1, 1, 3), (1, 4, 1),
  (2, 1, 2), (2, 2, 5),
  (3, 3, 4), (3, 5, 2),
  (4, 2, 1), (4, 6, 6),
  (5, 1, 1), (5, 4, 2),
  (6, 7, 2);

insert into monthly_sales values
  ('2024-01-01', 10000), ('2024-02-01', 12000), ('2024-03-01', 15000), ('2024-04-01', 14000);

insert into yearly_sales values (2021, 100000), (2022, 120000), (2023, 150000), (2024, 135000);

insert into logins values
  (101, '2024-01-01'), (101, '2024-01-02'), (101, '2024-01-03'), (101, '2024-01-05'),
  (102, '2024-01-02'), (102, '2024-01-03'), (102, '2024-01-03'), (102, '2024-01-04');

insert into nomor_seri values (1), (2), (3), (5), (6), (8);

insert into transactions values
  ('T-1001', 'ACC-1', 250000, '2024-03-01'),
  ('T-1001', 'ACC-1', 250000, '2024-03-01'),
  ('T-1002', 'ACC-2', 100000, '2024-03-01'),
  ('T-1003', 'ACC-3', 75000,  '2024-03-02'),
  ('T-1003', 'ACC-3', 80000,  '2024-03-02');`, 'sql'),
    ]),
    heading('Ringkasan cepat'),
    table(['Klausa', 'Gunanya', 'Jebakan'], [
      ['`DISTINCT`', 'Hapus baris duplikat dari hasil', 'Berlaku untuk seluruh kolom SELECT, bukan satu kolom'],
      ['`WHERE`', 'Saring baris sebelum dikelompokkan', '`= NULL` tidak pernah benar; pakai `IS NULL`'],
      ['`ORDER BY` + `LIMIT`', 'Ambil N teratas', 'Nilai seri di batas membuat hasil tidak stabil; tambah kolom unik atau `WITH TIES`'],
      ['`BETWEEN a AND b`', 'Rentang inklusif', 'Untuk timestamp, `BETWEEN` sampai tanggal akhir melewatkan jam setelah 00:00; pakai `>= awal AND < akhir`'],
      ['`LIKE`', 'Pola teks (`%`, `_`)', 'Peka huruf di PostgreSQL (`ILIKE` tidak); `%` di depan tidak bisa memakai index B-tree'],
      ['`CASE`', 'Logika bersyarat di SELECT', 'Cabang pertama yang benar dipakai; urutkan dari kondisi paling sempit'],
      ['`GROUP BY` / `HAVING`', 'Agregasi per grup / saring hasil agregasi', 'Filter non-agregat taruh di WHERE agar lebih sedikit baris yang dikelompokkan'],
      ['`COUNT(*) FILTER (WHERE ...)`', 'Agregasi bersyarat (PostgreSQL)', 'Versi portabel: `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`'],
    ]),
    heading('Halaman 1: SQL Fundamentals & Filtering'),
    ...soalHalaman(1),
    heading('Halaman 2: Aggregate Functions & Grouping'),
    ...soalHalaman(2),
    ...kuis(
      ['SQP-01', 'Mengapa `WHERE manager_id = NULL` tidak pernah mengembalikan baris?', 'Perbandingan apa pun dengan NULL menghasilkan UNKNOWN, bukan TRUE, sehingga baris tersaring. Untuk memeriksa nilai kosong pakai `IS NULL` atau `IS NOT NULL`.'],
      ['SQP-02', '`ORDER BY salary DESC LIMIT 5` dipakai saat ada gaji seri di batas. Apa risikonya dan bagaimana mengatasinya?', 'Baris mana yang terpilih di antara yang seri tidak dijamin dan bisa berubah antar-eksekusi. Tambahkan kolom unik di ORDER BY agar stabil, atau pakai `FETCH FIRST 5 ROWS WITH TIES` bila semua yang seri harus ikut.'],
      ['SQP-03', 'Apa beda WHERE dan HAVING?', 'WHERE menyaring baris sebelum GROUP BY; HAVING menyaring grup setelah agregasi dihitung. Kondisi yang tidak memakai agregat sebaiknya di WHERE agar baris yang dikelompokkan lebih sedikit.'],
      ['SQP-04', 'Jumlah karyawan per departemen dihitung dengan INNER JOIN ke department, dan totalnya lebih kecil dari jumlah karyawan. Mengapa?', 'Karyawan tanpa departemen yang valid (dept_id NULL atau menunjuk id yang tidak ada) dibuang INNER JOIN. Pakai LEFT JOIN dan beri label untuk grup tanpa departemen, seperti soal 2.3.'],
    ),
    ...practice('sp-dasar', [
      'Kerjakan 18 soal tanpa membuka solusi, lalu bandingkan hasilnya.',
      'Ubah soal 1.3 agar 3 karyawan teratas tetap stabil walau ada gaji seri.',
      'Jalankan `npm install && npm test` di `labs/sql-practice`.',
    ]),
    references(
      ['PostgreSQL: SELECT', 'https://www.postgresql.org/docs/current/sql-select.html'],
      ['PostgreSQL: Aggregate Functions', 'https://www.postgresql.org/docs/current/functions-aggregate.html'],
    ),
  ],
};

const joinSubquery: ModulSqp = {
  ...base,
  id: 'sp-join-subquery',
  title: 'Practice 3–4: JOIN, Subquery & Set Operation (17 Soal)',
  summary: 'INNER/LEFT/RIGHT/FULL/CROSS/SELF JOIN, data yatim, subquery skalar, banyak baris, terkorelasi, dan bersarang, EXISTS/NOT EXISTS, UNION, INTERSECT, EXCEPT, serta jebakan NOT IN dengan NULL.',
  duration: '90 menit', level: 'Med',
  blocks: [
    paragraph('Konsep dasar ada di [JOIN](#sql.join-menggabungkan-tabel), [Subquery](#sql.subquery), dan [Set Operator](#sql.set-operator-union-intersect-except).'),
    caraPakai,
    table(['Kebutuhan', 'Pola', 'Catatan'], [
      ['Data yang ada di kedua tabel', '`INNER JOIN`', 'Baris tanpa pasangan hilang'],
      ['Semua baris kiri + pasangan bila ada', '`LEFT JOIN`', 'Filter tabel kanan di ON, bukan di WHERE, bila baris kiri harus tetap ada'],
      ['Yang tidak punya pasangan (anti-join)', '`NOT EXISTS` atau `LEFT JOIN ... WHERE kanan.id IS NULL`', 'Hindari `NOT IN` bila subquery bisa memuat NULL'],
      ['Hierarki (pegawai-manajer)', 'Self join dengan alias', 'LEFT agar puncak hierarki tetap tampil'],
      ['Gabung hasil dua query', '`UNION` (hapus duplikat) / `UNION ALL`', 'UNION ALL lebih murah bila duplikat tidak mungkin'],
    ]),
    callout('warn', 'Koreksi terhadap sumber: IN vs EXISTS', 'Sumber menyebut EXISTS lebih cepat untuk tabel besar dan IN "berperilaku beda dengan NULL". Di PostgreSQL modern, IN dan EXISTS menghasilkan rencana yang sama (halaman 11 soal 6). Perbedaan yang benar-benar berbahaya ada di NOT IN: bila subquery memuat NULL, hasilnya selalu kosong (soal 4.6).'),
    heading('Halaman 3: SQL Joins'),
    ...soalHalaman(3),
    heading('Halaman 4: Subqueries & Set Operations'),
    ...soalHalaman(4),
    ...kuis(
      ['SQP-05', '`WHERE dept_id NOT IN (SELECT dept_id FROM employee)` mengembalikan 0 baris padahal ada departemen tanpa karyawan. Mengapa?', 'Subquery memuat NULL (karyawan tanpa departemen). `x NOT IN (..., NULL)` bernilai UNKNOWN untuk setiap x yang tidak cocok, sehingga semua baris tersaring. Pakai NOT EXISTS, atau saring NULL di subquery.'],
      ['SQP-06', 'Bagaimana mencari karyawan yang dept_id-nya tidak ada di tabel department, dan bagaimana mencegahnya?', 'Anti-join dengan `dept_id IS NOT NULL AND NOT EXISTS (...)`. Pencegahannya adalah FOREIGN KEY, sehingga database menolak dept_id yang tidak ada sejak awal.'],
      ['SQP-07', 'Kapan memilih UNION ALL daripada UNION?', 'Saat duplikat tidak mungkin terjadi atau justru dibutuhkan. UNION harus menghapus duplikat (sort atau hash), jadi lebih mahal untuk hasil besar.'],
      ['SQP-08', 'Untuk daftar "karyawan dan manajernya", kapan self join memakai LEFT dan kapan INNER?', 'LEFT JOIN bila semua karyawan harus tampil, termasuk yang tidak punya manajer (puncak hierarki). INNER JOIN bila hanya pasangan karyawan-manajer yang dibutuhkan.'],
    ),
    ...practice('sp-join', [
      'Tulis ulang soal 3.3 dengan RIGHT JOIN lalu bandingkan hasilnya dengan versi LEFT JOIN.',
      'Ubah soal 4.6 agar versi NOT IN memberi hasil benar tanpa mengganti ke NOT EXISTS.',
    ]),
    references(
      ['PostgreSQL: Subquery Expressions', 'https://www.postgresql.org/docs/current/functions-subquery.html'],
      ['PostgreSQL: Combining Queries', 'https://www.postgresql.org/docs/current/queries-union.html'],
    ),
  ],
};

const window: ModulSqp = {
  ...base,
  id: 'sp-window-analitik',
  title: 'Practice 5–6: Window Function & SQL Analitik (16 Soal)',
  summary: 'ROW_NUMBER, RANK, DENSE_RANK, NTILE, PERCENT_RANK, top-N per grup, duplikat, LAG/LEAD, FIRST_VALUE/LAST_VALUE beserta jebakan frame, total berjalan, rata-rata bergerak, pertumbuhan MoM/YoY, dan rentang login berturut-turut.',
  duration: '2 jam', level: 'Med',
  blocks: [
    paragraph('Konsepnya ada di [Window Function](#sql.window-function), termasuk NTILE, PERCENT_RANK, dan jebakan frame pada LAST_VALUE. Modul ini melatihnya lewat pola analitik yang sering keluar di tes.'),
    caraPakai,
    table(['Fungsi', 'Nilai 100, 100, 90, 80', 'Dipakai untuk'], [
      ['`ROW_NUMBER()`', '1, 2, 3, 4', 'Nomor unik; ambil tepat N per grup; hapus duplikat'],
      ['`RANK()`', '1, 1, 3, 4', 'Peringkat dengan lompatan setelah seri'],
      ['`DENSE_RANK()`', '1, 1, 2, 3', 'Nilai tertinggi ke-N yang berbeda'],
      ['`NTILE(2)`', '1, 1, 2, 2', 'Bagi baris ke N kelompok; ukurannya berselisih paling banyak 1'],
      ['`LAG()` / `LEAD()`', 'nilai baris sebelum / sesudah', 'Perbandingan periode, deteksi celah'],
      ['`SUM() OVER (ORDER BY ...)`', 'akumulasi', 'Total berjalan, saldo berjalan'],
    ]),
    callout('warn', 'Frame bawaan', 'Begitu ada ORDER BY di OVER, frame bawaannya RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Akibatnya LAST_VALUE mengembalikan nilai baris itu sendiri (soal 6.2) dan SUM berjalan menjumlah baris seri sekaligus. Tulis frame eksplisit: ROWS BETWEEN ...'),
    heading('Halaman 5: Window Functions & Ranking'),
    ...soalHalaman(5),
    heading('Halaman 6: Advanced Analytical SQL'),
    ...soalHalaman(6),
    ...kuis(
      ['SQP-09', 'Untuk nilai 100, 100, 90, apa hasil ROW_NUMBER, RANK, dan DENSE_RANK (urut menurun)?', 'ROW_NUMBER: 1, 2, 3. RANK: 1, 1, 3. DENSE_RANK: 1, 1, 2.'],
      ['SQP-10', 'Mengapa `LAST_VALUE(salary) OVER (PARTITION BY dept ORDER BY salary DESC)` tidak memberi gaji terendah?', 'Frame bawaan berhenti di baris saat ini (beserta baris seri), sehingga nilai terakhir di frame adalah gaji baris itu sendiri. Tambahkan `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, atau pakai MIN().'],
      ['SQP-11', 'Bagaimana trik "tanggal dikurangi ROW_NUMBER" menemukan rentang login berturut-turut, dan apa syarat datanya?', 'Untuk hari yang berurutan, tanggal dan nomor urut naik bersama, sehingga selisihnya sama dan bisa dijadikan kunci grup. Syaratnya satu baris per hari: login ganda di hari yang sama harus di-DISTINCT dulu.'],
      ['SQP-12', 'Mengapa window function tidak boleh dipakai langsung di WHERE, dan bagaimana menyaringnya?', 'Window function dihitung setelah WHERE, GROUP BY, dan HAVING. Hitung di subquery atau CTE, lalu saring di query luar (beberapa database punya klausa QUALIFY).'],
    ),
    ...practice('sp-window', [
      'Ubah soal 5.4 agar mengambil 2 nilai gaji teratas yang berbeda per departemen.',
      'Tambahkan baris login 2024-01-04 untuk user 101 dan perkirakan dulu hasil soal 6.8 sebelum menjalankannya.',
    ]),
    references(
      ['PostgreSQL: Window Functions', 'https://www.postgresql.org/docs/current/functions-window.html'],
      ['PostgreSQL: Window Function Calls (frame)', 'https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS'],
    ),
  ],
};

const interview: ModulSqp = {
  ...base,
  id: 'sp-soal-interview',
  title: 'Practice 7: 9 Soal Interview SQL Dunia Nyata',
  summary: 'Gaji tertinggi kedua dan ketiga, karyawan yang gajinya melebihi manajer, pelanggan tanpa pesanan, gaps & islands, transaksi duplikat, retensi pelanggan, dan produk terlaris per kategori.',
  duration: '60 menit', level: 'Med',
  blocks: [
    paragraph('Sembilan pola yang paling sering keluar di tes SQL. Dua di antaranya sama dengan soal halaman 5–6 (gaji tertinggi ketiga dan login berturut-turut), jadi di sini diselesaikan dengan teknik kedua agar kamu punya dua cara.'),
    caraPakai,
    table(['Pola soal', 'Teknik kunci'], [
      ['Nilai tertinggi ke-N', '`DENSE_RANK()` lalu saring, atau `DISTINCT ... LIMIT 1 OFFSET N-1`'],
      ['Tidak punya pasangan', '`LEFT JOIN ... IS NULL` atau `NOT EXISTS`'],
      ['Bandingkan dengan baris lain di tabel yang sama', 'Self join'],
      ['Rentang berurutan', '`nilai - ROW_NUMBER()` sebagai kunci grup, atau `LAG` + jumlah berjalan'],
      ['Duplikat', '`GROUP BY ... HAVING COUNT(*) > 1` atau `ROW_NUMBER() > 1`'],
      ['Top-N per grup', '`RANK()`/`ROW_NUMBER()` dengan `PARTITION BY` lalu saring'],
    ]),
    heading('Halaman 7: Real-World SQL Interview Challenges'),
    ...soalHalaman(7),
    ...kuis(
      ['SQP-13', 'Gaji tertinggi kedua dicari dengan `MAX(salary) WHERE salary < (SELECT MAX(salary) ...)` dan dengan `DISTINCT ... LIMIT 1 OFFSET 1`. Apa beda perilakunya bila semua gaji sama?', 'Versi MAX mengembalikan satu baris berisi NULL, sedangkan versi OFFSET mengembalikan nol baris. Banyak soal tes meminta NULL, jadi bacalah spesifikasinya.'],
      ['SQP-14', 'Bagaimana menulis query retensi (pesan bulan ini dan bulan lalu) agar tetap bisa memakai index tanggal?', 'Pakai rentang setengah terbuka pada kolom apa adanya, misalnya `order_date >= DATE \'2024-03-01\' AND order_date < DATE \'2024-04-01\'`, bukan DATE_TRUNC pada kolom.'],
      ['SQP-15', 'Untuk top-2 produk per kategori, apa beda ROW_NUMBER dan RANK?', 'ROW_NUMBER selalu mengembalikan tepat 2 baris per kategori (memilih salah satu dari yang seri). RANK menyertakan semua yang seri, sehingga bisa lebih dari 2 baris.'],
      ['SQP-16', 'Mengapa T-1003 (txn_id sama, nominal berbeda) tidak dihitung duplikat, dan bagaimana mencegah duplikat sungguhan?', 'Definisi duplikat di soal memakai txn_id, nominal, dan tanggal; nominal berbeda berarti anomali yang perlu diselidiki, bukan duplikat. Duplikat sungguhan dicegah dengan unique constraint atau idempotency key saat menyimpan.'],
    ),
    ...practice('sp-interview', [
      'Kerjakan 9 soal dalam 30 menit tanpa membuka solusi.',
      'Untuk soal 7.6, tulis versi celah tanpa generate_series (pakai LEAD).',
    ]),
  ],
};

const performa: ModulSqp = {
  ...base,
  id: 'sp-performa-index-plan',
  title: 'Practice 8–10: Fundamental Performa, Index & Execution Plan (25 Soal)',
  summary: 'Membaca EXPLAIN dan EXPLAIN ANALYZE, full scan vs index scan, covering index, index gabungan dan skip scan PostgreSQL 18+, unique dan partial index, selectivity, index tak terpakai, estimasi kardinalitas, dan biaya query, semuanya dibuktikan dengan rencana nyata di data 570 ribu baris.',
  duration: '3 jam', level: 'Hard',
  blocks: [
    paragraph('Teorinya ada di [Index & Optimasi Query](#sql.index-optimasi-query) dan [EXPLAIN & Biaya Query](#sql.sql-explain-biaya-query). Soal performa dijalankan di salinan data besar (100 ribu pegawai, 200 ribu pesanan, 200 ribu item, 50 ribu produk, 20 ribu nasabah). Setiap soal berjalan di dalam transaksi yang di-rollback, jadi index yang dibuat satu soal tidak memengaruhi soal lain.'),
    callout('info', 'Cara membaca output', 'EXPLAIN (COSTS OFF) menampilkan bentuk rencana. EXPLAIN (ANALYZE, ...) menjalankan query dan menambahkan baris aktual. TIMING, SUMMARY, dan BUFFERS dimatikan agar output stabil di setiap run; di server sendiri, nyalakan BUFFERS untuk melihat baca disk vs cache.'),
    details('Pembuat data besar (labs/sql-practice/src/data-besar.ts)', [
      code('labs/sql-practice/src/data-besar.ts', `import { PGlite } from '@electric-sql/pglite';

/**
 * Data besar (fiktif, deterministik) untuk soal performa halaman 8-14.
 * Dibuat sekali per proses, disimpan sebagai salinan data directory, lalu disalin untuk setiap halaman.
 * Statistik dikumpulkan dari seluruh baris (default_statistics_target 1000) supaya rencana EXPLAIN stabil.
 */
export const SKEMA_BESAR = \`
create table department_besar (
  dept_id   int primary key,
  dept_name text not null,
  location  text not null
);
insert into department_besar
select d, 'Divisi ' || d, (array['Jakarta','Bandung','Surabaya','Medan','Makassar'])[1 + d % 5]
from generate_series(1, 50) d;

create table employee_besar (
  emp_id       int primary key,
  name         text not null,
  email        text not null,
  dept_id      int not null,
  salary       numeric(12, 2) not null,
  status       text not null,
  joining_date date not null
);
insert into employee_besar
select i, 'Pegawai ' || i, 'pegawai' || i || '@bank.test',
       1 + (i * 17) % 50,
       30000 + (i * 7919) % 120000,
       case when i % 10 = 0 then 'INACTIVE' else 'ACTIVE' end,
       date '2015-01-01' + (i * 13) % 3650
from generate_series(1, 100000) i;

create table customers_besar (
  customer_id int primary key,
  name        text not null,
  city        text not null,
  segment     text not null
);
insert into customers_besar
select i, 'Nasabah ' || i,
       (array['Jakarta','Bandung','Surabaya','Medan','Makassar'])[1 + i % 5],
       (array['retail','prioritas','korporat'])[1 + (i % 10 = 0)::int + (i % 50 = 0)::int]
from generate_series(1, 20000) i;

create table products_besar (
  product_id   int primary key,
  product_name text not null,
  category     text not null,
  price        numeric(12, 2) not null
);
insert into products_besar
select i, 'Produk ' || i, 'Kategori ' || (1 + i % 20), 5 + (i * 37) % 995
from generate_series(1, 50000) i;

create table orders_besar (
  order_id    bigint primary key,
  customer_id int not null,
  order_date  date not null,
  status      text not null,
  amount      numeric(12, 2) not null,
  note        text not null
);
insert into orders_besar
select i,
       1 + (i * 7919) % 20000,
       date '2023-01-01' + (i * 37) % 731,
       case when i % 50 = 0 then 'Cancelled' when i % 10 = 0 then 'Pending'
            when i % 3 = 0 then 'Shipped' else 'Delivered' end,
       ((i * 7907) % 100000) / 10.0 + 1,
       repeat('x', 60)
from generate_series(1, 200000) i;

create table order_items_besar (
  order_id   bigint not null,
  product_id int not null,
  quantity   int not null
);
insert into order_items_besar
select i, 1 + (i * 31) % 50000, 1 + i % 5
from generate_series(1, 200000) i;
\`;

let salinan: Blob | File | null = null;

export async function buatDbBesar(_jenis: string): Promise<PGlite> {
  if (!salinan) {
    const db = new PGlite();
    await db.exec(SKEMA_BESAR);
    await db.exec('alter role current_user set default_statistics_target = 1000');   // berlaku juga untuk ANALYZE di setiap soal
    await db.exec('set default_statistics_target = 1000');
    await db.exec('vacuum analyze');               // VACUUM tidak boleh di dalam transaksi atau kiriman multi-statement
    salinan = await db.dumpDataDir('none');
    await db.close();
  }
  return new PGlite({ loadDataDir: salinan });
}`, 'ts'),
    ]),
    table(['Node di rencana', 'Artinya', 'Pertanda'], [
      ['Seq Scan', 'Membaca seluruh tabel', 'Wajar untuk tabel kecil atau sebagian besar baris; curigai bila "Rows Removed by Filter" besar'],
      ['Index Scan', 'Telusuri index lalu ambil baris di tabel', 'Baik untuk sedikit baris atau butuh urutan index'],
      ['Index Only Scan', 'Jawaban seluruhnya dari index', '"Heap Fetches: 0" berarti tabel tidak disentuh'],
      ['Bitmap Index/Heap Scan', 'Kumpulkan lokasi dulu, baca halaman berurutan', 'Ratusan sampai ribuan baris tersebar'],
      ['Nested Loop / Hash Join / Merge Join', 'Algoritma join', 'Lihat halaman 11'],
      ['Sort, HashAggregate, GroupAggregate', 'Urut dan agregasi', 'Sort hilang bila index memberi urutan yang sama'],
    ]),
    callout('warn', 'Koreksi dan beda dialek', 'Kolom EXPLAIN di gambar sumber (`type`, `select_type`, `possible_keys`, tingkat `ALL`/`range`/`ref`/`const`) adalah format MySQL. `CREATE CLUSTERED INDEX` dan `sys.dm_db_index_usage_stats` adalah SQL Server, dan operator "Index Seek" adalah istilah SQL Server. Padanannya di PostgreSQL ada di soal 9.1 dan 9.8. Aturan prefix kiri untuk index gabungan juga tidak lagi mutlak sejak skip scan PostgreSQL 18 (soal 9.3).'),
    heading('Halaman 8: SQL Performance Fundamentals'),
    ...soalHalaman(8),
    heading('Halaman 9: Indexing & Index Optimization'),
    ...soalHalaman(9),
    heading('Halaman 10: Execution Plans & Query Analysis'),
    ...soalHalaman(10),
    ...kuis(
      ['SQP-17', 'Rencana menunjukkan Seq Scan dengan "Rows Removed by Filter: 199782" untuk hasil 218 baris. Apa artinya?', 'Database membaca seluruh tabel dan membuang hampir semua baris. Kolom filter adalah kandidat kuat untuk index, karena hasilnya sangat selektif (sekitar 0,1%).'],
      ['SQP-18', 'Kapan PostgreSQL bisa melakukan Index Only Scan, dan apa arti "Heap Fetches"?', 'Saat semua kolom yang dibutuhkan ada di index (kunci atau INCLUDE) dan visibility map sudah diperbarui VACUUM. Heap Fetches adalah jumlah baris yang tetap harus dicek ke tabel karena halamannya belum ditandai all-visible.'],
      ['SQP-19', 'Ada index (dept_id, salary). Bisakah query `WHERE salary > 149900` memakainya di PostgreSQL 19?', 'Bisa, lewat skip scan (sejak PostgreSQL 18): index ditelusuri sekali per nilai dept_id ("Index Searches: 51"). Ini efisien bila kolom depan punya sedikit nilai berbeda. PostgreSQL 17 ke bawah membaca seluruh index atau tabel. MySQL 8.0.13+ juga punya skip scan, tetapi syaratnya lebih ketat.'],
      ['SQP-20', 'Untuk `WHERE amount * 2 > 19980`, planner memperkirakan 66.667 baris padahal aktualnya 218. Mengapa, dan apa perbaikannya?', 'Planner tidak punya statistik untuk ekspresi itu dan memakai selektivitas bawaan (sepertiga baris). Tulis ulang menjadi `amount > 9990` agar statistik kolom terpakai, atau buat index ekspresi lalu ANALYZE.'],
    ),
    ...practice('sp-performa', [
      'Jalankan soal 8.1 dengan `BUFFERS ON` di PostgreSQL sungguhan dan bandingkan shared hit vs read.',
      'Buat index untuk soal 10.8 tanpa melihat solusi, lalu cocokkan rencananya.',
    ]),
    references(
      ['PostgreSQL: Using EXPLAIN', 'https://www.postgresql.org/docs/current/using-explain.html'],
      ['PostgreSQL: Index-Only Scans and Covering Indexes', 'https://www.postgresql.org/docs/current/indexes-index-only-scans.html'],
      ['PostgreSQL: Multicolumn Indexes', 'https://www.postgresql.org/docs/current/indexes-multicolumn.html'],
      ['PostgreSQL: Partial Indexes', 'https://www.postgresql.org/docs/current/indexes-partial.html'],
    ),
  ],
};

export const sqlPracticeModulesA: ModulSqp[] = [dasar, joinSubquery, window, interview, performa];
