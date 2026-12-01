import type { Block } from '../types';
import { callout, code, heading, paragraph, table } from './lesson-kit';
import { caraLatihan, hrDanaSource, type ModulHR, pendalaman, pg, terverifikasi, TRACK_HR, ul } from './hackerrank-dana-kit';

/* ───────────── Section 3 — Data ───────────── */

const DATASET = `CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(50));
INSERT INTO users VALUES (1, 'ani'), (2, 'budi'), (3, 'cici'), (4, 'dodi');

CREATE TABLE transactions (id INT PRIMARY KEY, user_id INT, amount BIGINT,
                           status VARCHAR(10), created_at DATE);
CREATE INDEX idx_user_created ON transactions(user_id, created_at);
INSERT INTO transactions VALUES
  (1, 1,    800000,  'SUCCESS', DATE '2026-01-05'),
  (2, 1,    400000,  'SUCCESS', DATE '2026-01-20'),
  (3, 1,    900000,  'FAILED',  DATE '2026-02-01'),
  (4, 2,    300000,  'SUCCESS', DATE '2026-01-07'),
  (5, 2,    300000,  'SUCCESS', DATE '2026-02-10'),
  (6, 2,    500000,  'SUCCESS', DATE '2026-03-01'),
  (7, 3,    2000000, 'FAILED',  DATE '2026-01-15'),
  (8, NULL, 100000,  'SUCCESS', DATE '2026-01-16'),  -- data kotor: tanpa user
  (9, 3,    150000,  NULL,      DATE '2026-02-02');  -- status NULL`;

const sql = (isi: string): Block => code('Query', isi, 'sql');

export const hrDataModule: ModulHR = {
  id: 'hr-dana-data',
  title: 'Section 3 · Data: SQL, Index, Transaksi, Cache & Queue (23 Soal)',
  summary: 'Urutan eksekusi SQL, JOIN dan NULL, window function, index, isolation level, locking, tipe data uang, replika & sharding, NoSQL, cache, dan Kafka. Setiap jawaban SQL dibuktikan di database sungguhan (H2) lewat lab.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '110 menit',
  level: 'Hard',
  blocks: [
    paragraph('Section ini hampir pasti berisi SQL, index, dan transaksi. Target di tes: **5 soal dalam ±8 menit**. Kuasai urutan eksekusi query, aturan index komposit, isolation level, locking, serta pola cache dan message queue.'),
    terverifikasi('Jawaban soal SQL, isolation level, dan locking di modul ini dijalankan di H2 2.4 oleh `SqlSemantikTest` dan `TransaksiIsolasiTest` di `labs/hackerrank-dana/java` (12 + 6 test lulus). Perilaku MySQL/PostgreSQL yang berbeda disebut eksplisit.'),
    heading('Urutan eksekusi logis SQL'),
    paragraph('`FROM`/`JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` (termasuk window function) → `DISTINCT` → `ORDER BY` → `LIMIT`. Akibatnya: filter hasil agregat ditaruh di `HAVING`, bukan `WHERE`; alias dari `SELECT` tidak dikenal di `WHERE` (ditolak MySQL, PostgreSQL, dan H2), tetapi boleh di `ORDER BY`.'),
    heading('JOIN dan NULL'),
    table(['Aturan', 'Akibat yang sering jadi soal'], [
      ['`LEFT JOIN` mempertahankan semua baris kiri', 'Filter tabel kanan di `WHERE` membuang baris tanpa pasangan, jadi LEFT JOIN berubah menjadi INNER JOIN. Taruh filter itu di `ON`'],
      ['Anti-join', '`LEFT JOIN … WHERE b.id IS NULL` atau `NOT EXISTS`'],
      ['`NOT IN` + subquery berisi NULL', 'Tidak mengembalikan baris apa pun: `x NOT IN (1, NULL)` bernilai UNKNOWN'],
      ['`COUNT(*)` vs `COUNT(kolom)`', '`COUNT(*)` menghitung semua baris; `COUNT(kolom)` melewati NULL; `SUM`/`AVG` juga mengabaikan NULL'],
      ['Perbandingan dengan NULL', '`status <> \'SUCCESS\'` tidak mengembalikan baris berstatus NULL. Pakai `IS NULL` atau `IS DISTINCT FROM`'],
    ]),
    heading('Window function'),
    table(['Fungsi', 'Perilaku saat nilai seri'], [
      ['`ROW_NUMBER()`', 'Selalu unik: 1, 2, 3, 4, 5 (urutan di antara yang seri tidak dijamin, tambahkan kolom pemecah seri)'],
      ['`RANK()`', 'Seri dapat nomor sama, nomor berikutnya melompat: 1, 2, 3, 4, 4, 6'],
      ['`DENSE_RANK()`', 'Seri dapat nomor sama, tanpa lompatan: 1, 2, 3, 4, 4, 5'],
      ['`SUM() OVER (PARTITION BY … ORDER BY …)`', 'Running total. Frame default dengan `ORDER BY` adalah `RANGE … CURRENT ROW`: baris yang seri mendapat total yang sama; pakai `ROWS` untuk total per baris'],
      ['`LAG` / `LEAD`', 'Membandingkan dengan baris sebelum/sesudah, mis. selisih nominal dengan transaksi sebelumnya'],
      ['Top-N per grup', '`ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY amount DESC)` di subquery, lalu `WHERE rn <= N`'],
    ]),
    heading('Index'),
    ul(
      'B-tree. Index komposit `(a, b, c)` dipakai untuk filter `a`, `a + b`, `a + b + c` (**leftmost prefix**), tidak untuk `b` saja.',
      'Nuansa terbaru: MySQL 8.0.13+ dan PostgreSQL 18 punya *skip scan* yang kadang tetap bisa memakai index tanpa kolom pertama (bila kolom pertama punya sedikit nilai berbeda). Untuk soal pilihan ganda, jawaban leftmost prefix tetap yang dicari.',
      'Index tidak terpakai bila kolom dibungkus fungsi/ekspresi (`DATE(created_at) = …`, `user_id + 0 = 1`), `LIKE \'%x\'`, atau tipe data tidak cocok (mis. kolom VARCHAR dibandingkan dengan angka di MySQL).',
      '*Covering index* memuat semua kolom yang dibutuhkan query, jadi tabel tidak perlu dibaca.',
      'Index mempercepat baca tetapi memperlambat write dan memakan ruang. Kolom dengan sedikit nilai berbeda (mis. `status`) sering tidak dipilih optimizer.',
    ),
    heading('Transaksi, isolation level, dan locking'),
    table(['Level', 'Dirty read', 'Non-repeatable read', 'Phantom', 'Catatan'], [
      ['Read Uncommitted', 'Bisa', 'Bisa', 'Bisa', 'Hampir tidak pernah dipakai'],
      ['Read Committed', 'Tidak', 'Bisa', 'Bisa', 'Default PostgreSQL, Oracle, SQL Server'],
      ['Repeatable Read', 'Tidak', 'Tidak', 'Bisa (ANSI)', 'Default MySQL InnoDB. Di InnoDB dan PostgreSQL dibaca dari snapshot, jadi phantom pada baca biasa juga tercegah; PostgreSQL bisa menolak transaksi dengan serialization failure yang harus di-retry'],
      ['Serializable', 'Tidak', 'Tidak', 'Tidak', 'Paling ketat; siap-siap retry'],
    ]),
    ul(
      '**Lost update**: dua transaksi membaca nilai yang sama lalu menulis hasil hitungannya masing-masing; tulisan kedua menimpa yang pertama. Cegah dengan salah satu dari tiga cara berikut.',
      'Pessimistic: `SELECT … FOR UPDATE` (transaksi lain menunggu sampai commit).',
      'Optimistic: kolom `version`, `UPDATE … WHERE id = ? AND version = ?`; 0 baris = konflik.',
      'Update atomik bersyarat: `UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?`; 0 baris = saldo kurang.',
      'Cegah deadlock dengan urutan lock yang konsisten. Untuk antrean job: `FOR UPDATE SKIP LOCKED` (PostgreSQL, MySQL 8).',
      '**Uang**: `DECIMAL(19,2)` atau `BIGINT` dalam satuan terkecil, jangan `FLOAT`/`DOUBLE`.',
    ),
    heading('Desain, skala, NoSQL, cache, dan queue'),
    table(['Topik', 'Yang wajib hafal'], [
      ['Normalisasi', '1NF–3NF untuk integritas; denormalisasi untuk performa baca, dengan konsekuensi sinkronisasi data'],
      ['Read replica', 'Waspadai replication lag: setelah write, baca dari primary untuk user itu (read-your-writes)'],
      ['Sharding', 'Pilih shard key yang merata dan sering dipakai sebagai filter; hindari hot spot (mis. shard per tanggal hari ini)'],
      ['NoSQL', 'Key-value (Redis: cache, counter, rate limit), document (MongoDB), wide-column (Cassandra: write besar, time series), graph (Neo4j: relasi, jaringan fraud)'],
      ['Cache-aside', 'Baca: cache → miss → DB → isi cache. Update: tulis DB lalu **hapus** key cache (bukan meng-update cache)'],
      ['Masalah cache', 'Penetration (key yang tidak pernah ada) → cache nilai kosong singkat atau bloom filter. Stampede (hot key expire) → mutex/single-flight atau refresh lebih awal. Avalanche (banyak key expire bersamaan) → TTL acak'],
      ['Redis', '`INCR` atomik; lock sederhana `SET key <token> NX EX 30` dan lepas hanya bila nilainya masih token kita (skrip Lua); sorted set untuk ranking'],
      ['Kafka', 'Urutan hanya dijamin di dalam satu partisi, jadi pakai key (mis. `user_id`). Di consumer group klasik, satu partisi dibaca maksimal satu consumer. Sejak Kafka 4.2, *share group* (queue) boleh membagi satu partisi ke banyak consumer tanpa jaminan urutan'],
      ['Delivery', 'At-least-once → consumer wajib idempotent (simpan ID event yang sudah diproses). Exactly-once Kafka hanya mencakup tulis + commit offset di dalam Kafka. Dead letter queue untuk pesan yang terus gagal'],
    ]),
    heading('Dataset yang dipakai soal SQL'),
    code('dataset.sql (sama dengan SqlSemantikTest)', DATASET, 'sql'),
    heading('Bank soal'),
    caraLatihan,
    {
      type: 'qa',
      items: [
        pg('HRD-DATA-01', 'Query yang benar untuk mencari user dengan total transaksi SUCCESS di atas 1.000.000 (tabel `transactions(id, user_id, amount, status, created_at)`):',
          ['`… WHERE SUM(amount) > 1000000 GROUP BY user_id`', '`… WHERE status = \'SUCCESS\' GROUP BY user_id HAVING SUM(amount) > 1000000`', '`… GROUP BY user_id WHERE SUM(amount) > 1000000`', '`… HAVING status = \'SUCCESS\'` tanpa `GROUP BY`'], 'B',
          '`WHERE` menyaring baris sebelum dikelompokkan; `HAVING` menyaring hasil agregat.',
          [paragraph('Di dataset lab, query B mengembalikan user 1 dan 2. Tanpa `WHERE status = \'SUCCESS\'`, transaksi FAILED ikut terhitung dan user 3 ikut lolos; agregat di `WHERE` langsung error.'),
            pendalaman(['Agregasi: GROUP BY & HAVING', '#sql.agregasi-group-by-having'])]),
        pg('HRD-DATA-02', 'Ada index komposit `(user_id, created_at)`. Query mana yang **paling tidak** bisa memakai index ini?',
          ['`WHERE user_id = 10`', '`WHERE user_id = 10 AND created_at > \'2026-01-01\'`', '`WHERE created_at > \'2026-01-01\'`', '`WHERE user_id = 10 ORDER BY created_at`'], 'C',
          'Kolom pertama (`user_id`) tidak dipakai, jadi aturan leftmost prefix tidak terpenuhi.',
          [paragraph('`EXPLAIN` di H2: A dan B memakai `IDX_USER_CREATED`, C memakai `tableScan`. MySQL 8.0.13+ dan PostgreSQL 18 kadang bisa memakai *skip scan* untuk C, karena itu soalnya berbunyi "paling tidak bisa".'),
            pendalaman(['Index & Optimasi Query', '#sql.index-optimasi-query'])]),
        pg('HRD-DATA-03', 'Dua request transfer sama-sama membaca saldo 100, masing-masing mengurangi 70, lalu menulis hasilnya. Masalah dan solusinya:',
          ['Dirty read; perpanjang TTL cache saldo agar nilainya stabil', 'Lost update; `SELECT … FOR UPDATE`, optimistic locking, atau update atomik bersyarat', 'Phantom read; tambah index pada kolom saldo agar lebih cepat', 'Deadlock; hapus transaksi agar tidak ada lock yang saling tunggu'], 'B',
          'Tanpa lock, tulisan kedua menimpa yang pertama dan transfer kedua lolos padahal saldo tidak cukup.',
          [paragraph('`TransaksiIsolasiTest` memperagakan keempatnya dengan dua koneksi: versi naif berakhir saldo 30 setelah dua kali tarik 70; update bersyarat mengembalikan 0 baris untuk penarikan kedua; versi optimistic mendeteksi konflik; `FOR UPDATE` membuat transaksi kedua menunggu lalu membaca nilai terbaru.')]),
        pg('HRD-DATA-04', 'Isolation level default MySQL InnoDB adalah:',
          ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], 'C',
          'Default InnoDB adalah Repeatable Read.',
          [paragraph('Default PostgreSQL adalah Read Committed; perbedaan ini sering ditanyakan.')]),
        pg('HRD-DATA-05', 'Event transaksi tiap user harus diproses berurutan di Kafka, tetapi sistem tetap harus scalable. Caranya:',
          ['Satu partisi untuk semua event', 'Pakai `user_id` sebagai message key', 'Tambah consumer sebanyak mungkin', 'Kirim ke partisi acak'], 'B',
          'Key yang sama selalu masuk partisi yang sama, jadi urutan per user terjaga dan partisi lain tetap berjalan paralel.',
          [paragraph('Catatan Kafka 4.2: *share group* membagi satu partisi ke banyak consumer tanpa jaminan urutan; untuk urutan per user tetap pakai consumer group biasa.'),
            pendalaman(['Kafka: Producer, Consumer & Consumer Group', '#interview.kafka-producer-consumer-consumer-group'])]),
        pg('HRD-DATA-06', 'Dengan dataset di atas (ada transaksi dengan `user_id` NULL), berapa baris yang dikembalikan query ini?',
          ['1 baris (dodi)', 'Tidak ada baris', '4 baris', 'Error'], 'B',
          '`id NOT IN (1, 2, 3, NULL)` bernilai UNKNOWN untuk setiap user, jadi tidak ada baris yang lolos.',
          [paragraph('`NOT EXISTS` atau `LEFT JOIN … WHERE t.id IS NULL` mengembalikan dodi dengan benar (diuji di lab).')],
          sql('SELECT id FROM users\nWHERE id NOT IN (SELECT user_id FROM transactions);')),
        pg('HRD-DATA-07', 'Dengan dataset di atas, user mana yang muncul?',
          ['ani, budi, cici, dodi', 'ani, budi', 'cici, dodi', 'Error'], 'B',
          'Filter `t.status` di `WHERE` membuang baris yang tidak punya pasangan, jadi LEFT JOIN berubah menjadi INNER JOIN.',
          [paragraph('Pindahkan filter ke `ON` (`ON t.user_id = u.id AND t.status = \'SUCCESS\'`) untuk mendapat ani:2, budi:3, cici:0, dodi:0.')],
          sql('SELECT u.name, COUNT(t.id)\nFROM users u\nLEFT JOIN transactions t ON t.user_id = u.id\nWHERE t.status = \'SUCCESS\'\nGROUP BY u.name;')),
        pg('HRD-DATA-08', 'Dengan dataset di atas (9 transaksi, satu `user_id` NULL), hasil query ini?',
          ['9, 9, 3', '9, 8, 3', '8, 8, 3', '9, 8, 4'], 'B',
          '`COUNT(*)` menghitung semua baris; `COUNT(kolom)` melewati NULL; `DISTINCT` menghitung nilai unik selain NULL (1, 2, 3).',
          [],
          sql('SELECT COUNT(*), COUNT(user_id), COUNT(DISTINCT user_id)\nFROM transactions;')),
        pg('HRD-DATA-09', 'Status di dataset adalah SUCCESS, FAILED, dan satu NULL. Baris mana yang dikembalikan?',
          ['FAILED dan NULL', 'Hanya FAILED (id 3 dan 7)', 'Hanya NULL', 'Semua baris'], 'B',
          '`NULL <> \'SUCCESS\'` bernilai UNKNOWN, bukan TRUE.',
          [paragraph('Untuk ikut menyertakan NULL: `WHERE status IS DISTINCT FROM \'SUCCESS\'` atau `WHERE status <> \'SUCCESS\' OR status IS NULL`.')],
          sql('SELECT id FROM transactions WHERE status <> \'SUCCESS\';')),
        pg('HRD-DATA-10', 'Nominal SUCCESS diurutkan menurun: 800000, 500000, 400000, 300000, 300000, 100000. Peringkat 100000 menurut `RANK()` dan `DENSE_RANK()`?',
          ['6 dan 6', '5 dan 5', '6 dan 5', '5 dan 6'], 'C',
          '`RANK` melompati nomor setelah seri (…, 4, 4, 6); `DENSE_RANK` tidak (…, 4, 4, 5).',
          [paragraph('`ROW_NUMBER` memberi 1–6 tanpa seri. Nilai persis ini dicek di `SqlSemantikTest`.'),
            pendalaman(['Window Function', '#sql.window-function'])]),
        pg('HRD-DATA-11', 'Cara paling tepat mengambil **baris** transaksi terbesar per user (bukan hanya nilainya):',
          ['`GROUP BY user_id` + `MAX(amount)`, lalu ambil kolom lain', '`ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY amount DESC)` di subquery, lalu `rn = 1`', '`ORDER BY amount DESC LIMIT 1`', '`SELECT DISTINCT user_id`'], 'B',
          '`MAX` hanya memberi nilainya; kolom lain dari baris yang sama tidak ikut terambil.',
          [paragraph('`LIMIT 1` hanya memberi satu baris untuk seluruh tabel. Di dataset lab, hasil B adalah transaksi id 1 dan 6.')]),
        pg('HRD-DATA-12', 'Kolom `created_at` (DATETIME) punya index. Mana yang benar tentang `WHERE DATE(created_at) = \'2026-11-27\'`?',
          ['Index dipakai seperti biasa, karena `DATE()` hanya mengubah format tampilan kolom', 'Index tidak bisa dipakai langsung; ubah ke rentang `created_at >= \'2026-11-27\' AND created_at < \'2026-11-28\'`', 'Query error, karena fungsi tidak boleh dipakai pada kolom yang punya index', 'Index hanya dipakai di PostgreSQL, karena MySQL tidak mendukung index pada kolom bertipe DATETIME'], 'B',
          'Fungsi pada kolom membuat optimizer tidak bisa mencari di B-tree berdasarkan nilai asli kolom.',
          [paragraph('Alternatif: expression/functional index (PostgreSQL, MySQL 8.0.13+). Di lab, `WHERE user_id + 0 = 1` juga berubah menjadi `tableScan`.')]),
        pg('HRD-DATA-13', 'Query `SELECT status FROM transactions WHERE user_id = ?` sangat sering dijalankan. Index mana yang membuat database tidak perlu membaca tabel sama sekali?',
          ['`(status)`', '`(user_id)`', '`(user_id, status)`', '`(status, user_id)`'], 'C',
          'Covering index: filter memakai kolom pertama, dan `status` sudah ada di index.',
          [paragraph('Index `(status, user_id)` memang memuat kedua kolom, tetapi tidak bisa mencari langsung berdasarkan `user_id` karena bukan kolom pertama.')]),
        pg('HRD-DATA-14', 'Dalam satu transaksi Read Committed kamu membaca saldo 100. Transaksi lain mengubahnya menjadi 30 dan commit. Kamu membaca lagi dalam transaksi yang sama. Hasilnya?',
          ['100', '30', 'Error', 'Menunggu transaksi lain'], 'B',
          'Itu non-repeatable read: setiap statement melihat data yang sudah commit saat itu.',
          [paragraph('Di Repeatable Read (snapshot), bacaan kedua tetap 100 sampai transaksi selesai. Keduanya dibuktikan di `TransaksiIsolasiTest`.')]),
        pg('HRD-DATA-15', '`UPDATE akun SET saldo = 30, versi = versi + 1 WHERE id = \'ani\' AND versi = 0` mengembalikan 0 baris. Artinya?',
          ['Saldo tidak cukup, karena update bersyarat selalu memeriksa saldo sebelum mengubah baris', 'Baris sudah diubah transaksi lain sejak dibaca (konflik optimistic): baca ulang lalu coba lagi, atau laporkan', 'Deadlock: dua transaksi saling menunggu, sehingga database membatalkan update ini', 'Baris sedang dikunci transaksi lain, sehingga database melewati update ini tanpa menunggu lock'], 'B',
          'Versi sudah naik, jadi kondisi `versi = 0` tidak lagi cocok.'),
        pg('HRD-DATA-16', 'Tipe kolom yang tepat untuk nominal transaksi rupiah:',
          ['`FLOAT`, karena hemat ruang untuk nominal besar', '`DOUBLE`, karena presisinya 15 digit desimal', '`DECIMAL(19,2)` atau `BIGINT` dalam satuan terkecil', '`VARCHAR` agar format titik ribuan rupiah tetap terjaga'], 'C',
          'Floating point biner tidak bisa menyimpan 0,1 dengan tepat.',
          [paragraph('Lihat juga soal `BigDecimal` dan `Decimal` di [Section 4](#interview.hr-dana-programming).')]),
        pg('HRD-DATA-17', 'User transfer lalu langsung membuka riwayat yang dibaca dari read replica; transaksi barunya belum muncul. Penyebab dan solusi?',
          ['Bug index di tabel riwayat; rebuild index agar transaksi baru bisa terbaca', 'Replication lag; baca dari primary untuk user itu sesaat setelah write (read-your-writes)', 'Deadlock antara transaksi transfer dan query riwayat; retry query riwayat beberapa kali lagi', 'Cache penetration; pasang bloom filter di depan query riwayat'], 'B',
          'Replica menyusul primary secara asinkron.'),
        pg('HRD-DATA-18', 'Pada pola cache-aside, langkah yang direkomendasikan saat saldo berubah?',
          ['Update cache dulu, lalu DB', 'Update DB, lalu **hapus** key cache', 'Update DB, lalu update cache', 'Hanya update cache'], 'B',
          'Menghapus (bukan mengisi) mengurangi risiko dua penulis bersamaan meninggalkan nilai lama di cache; pembaca berikutnya mengisi ulang dari DB.',
          [pendalaman(['Baca Cepat: Index, Cache & Read Replica', '#distributed.sdp-baca-cepat'])]),
        pg('HRD-DATA-19', 'Ribuan request mencari `user:999999` yang memang tidak ada; semuanya lolos ke database. Nama masalahnya?',
          ['Cache stampede', 'Cache penetration', 'Cache avalanche', 'Replication lag'], 'B',
          'Key yang tidak pernah ada tidak pernah masuk cache.',
          [paragraph('Solusi: cache nilai kosong dengan TTL singkat, atau bloom filter. Stampede = satu hot key expire; avalanche = banyak key expire bersamaan.')]),
        pg('HRD-DATA-20', 'Lock sederhana dengan Redis yang benar:',
          ['`SETNX key 1` lalu `EXPIRE key 30` sebagai perintah terpisah', '`SET key <token-unik> NX EX 30`; lepas hanya bila nilainya masih token kita (skrip Lua)', '`GET key` lalu `SET key 1`', '`INCR key`'], 'B',
          'Satu perintah atomik dengan TTL, plus token agar tidak melepas lock milik proses lain.',
          [paragraph('`SETNX` lalu `EXPIRE` sebagai dua perintah tidak atomik: crash di antaranya membuat lock abadi. Untuk kebenaran tinggi, tetap andalkan constraint database (mis. unique key idempotensi).')]),
        pg('HRD-DATA-21', 'Topic punya 6 partisi, dibaca 10 consumer dalam satu consumer group klasik. Apa yang terjadi?',
          ['10 consumer aktif', '6 aktif, 4 menganggur', '5 aktif', 'Error'], 'B',
          'Satu partisi maksimal dibaca satu consumer dalam group, jadi paralelisme ≤ jumlah partisi.'),
        pg('HRD-DATA-22', 'Consumer memproses event `PAYMENT_SUCCESS`, lalu crash sebelum commit offset. Apa yang terjadi dan apa yang harus disiapkan?',
          ['Event hilang, karena consumer sudah membacanya sebelum crash sehingga broker menganggapnya selesai', 'Event dikirim ulang; pemrosesan harus idempotent (simpan ID event yang sudah diproses dalam transaksi yang sama)', 'Kafka menghapus event itu karena consumer tidak mengonfirmasi dalam batas waktu', 'Offset maju otomatis saat consumer restart, sehingga event dilewati tanpa diproses'], 'B',
          'Itu semantik at-least-once.',
          [pendalaman(['Messaging Andal: Idempotent Consumer, Retry & DLT', '#java.jc-spring-messaging-reliability'])]),
        pg('HRD-DATA-23', 'Apa yang terjadi pada `SELECT amount * 2 AS dobel FROM transactions WHERE dobel > 100` di MySQL atau PostgreSQL?',
          ['Berjalan normal karena alias bisa dipakai di semua klausa', 'Error: `WHERE` dievaluasi sebelum `SELECT`, jadi alias belum ada', 'Mengembalikan semua baris karena kondisi alias diabaikan', 'Hanya error di PostgreSQL; MySQL mengizinkan alias dipakai di WHERE'], 'B',
          'Urutan logis: `FROM` → `WHERE` → … → `SELECT`.',
          [paragraph('Ulangi ekspresinya di `WHERE`, atau bungkus dengan subquery/CTE. H2 juga menolaknya (diuji di lab).')]),
      ],
    },
    callout('info', 'Kalau sering salah di section ini', 'Pendalaman: [JOIN](#sql.join-menggabungkan-tabel), [Subquery](#sql.subquery), [Transaksi & Konkurensi](#sql.transaksi-konkurensi), [JPA Mendalam: Transaksi & Locking](#java.jc-jpa-mendalam), dan [Spring Data Redis](#java.spring-data-redis).'),
  ],
};

/* ───────────── Section 4 — Programming ───────────── */

const java = (nama: string, isi: string): Block => code(nama, isi, 'java');
const go = (nama: string, isi: string): Block => code(nama, isi, 'go');
const py = (nama: string, isi: string): Block => code(nama, isi, 'python');
const js = (nama: string, isi: string): Block => code(nama, isi, 'js');

export const hrProgrammingModule: ModulHR = {
  id: 'hr-dana-programming',
  title: 'Section 4 · Programming: OOP, Design Pattern & Tebak Output 4 Bahasa (45 Soal)',
  summary: 'OOP, SOLID, design pattern, testing, lalu jebakan Java, Go, Python, dan Node.js. Semua soal tebak output dijalankan sungguhan; jawabannya diambil dari output nyata, bukan tebakan.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '120 menit',
  level: 'Hard',
  blocks: [
    paragraph('Soal Programming biasanya berupa potongan kode yang harus ditebak output-nya atau dicari bug-nya, ditambah konsep OOP dan design pattern. Target di tes: **5 soal dalam ±8 menit**. Kuasai jebakan di bahasa utamamu, tetapi kenali juga bahasa lain karena soal bisa memakai bahasa apa pun.'),
    terverifikasi('Semua snippet di modul ini dan di simulasi (50 file) dijalankan oleh `node jalankan.mjs` di `labs/hackerrank-dana/tebak-output` (OpenJDK 21, Go 1.21 + `GOEXPERIMENT=loopvar` untuk semantik Go 1.22+, Python 3.14, Node.js 25): 49 cocok dengan kunci, 1 snippet race condition sengaja hanya dicetak karena hasilnya berubah tiap run. Dua prediksi awal penulis ternyata salah dan sudah dikoreksi oleh hasil run.'),
    heading('OOP, SOLID, dan design pattern'),
    table(['Konsep', 'Inti yang ditanyakan'], [
      ['OOP', 'Encapsulation, inheritance, polymorphism (overloading = compile time, overriding = runtime), abstraction. Composition lebih fleksibel daripada inheritance'],
      ['S — Single Responsibility', 'Satu alasan untuk berubah (hitung, format, dan kirim adalah tiga alasan)'],
      ['O — Open/Closed', 'Tambah perilaku tanpa mengubah kode lama (mis. metode bayar baru = kelas baru)'],
      ['L — Liskov Substitution', 'Subclass harus bisa menggantikan parent tanpa merusak pemanggil'],
      ['I — Interface Segregation', 'Interface kecil dan spesifik'],
      ['D — Dependency Inversion', 'Bergantung pada abstraksi, bukan implementasi (inject `PaymentGateway`, bukan `BcaClient`)'],
    ]),
    table(['Pattern', 'Kapan', 'Contoh di domain pembayaran'], [
      ['Strategy', 'Algoritma bisa diganti', 'Biaya per metode bayar (saldo, kartu, paylater)'],
      ['Factory', 'Pembuatan objek bergantung input', 'Membuat handler sesuai tipe transaksi'],
      ['Builder', 'Banyak parameter opsional', 'Request pembayaran dengan field opsional'],
      ['Observer', 'Banyak pihak bereaksi pada satu event', 'Notifikasi, poin, dan audit saat transaksi sukses'],
      ['Decorator', 'Membungkus perilaku tanpa mengubah kelas', 'Logging, metrik, retry di sekeliling klien API bank'],
      ['Adapter', 'Menyesuaikan antarmuka pihak ketiga', 'SDK bank partner → interface `PaymentGateway`'],
      ['Chain of Responsibility', 'Rantai pemeriksa yang bisa berhenti', 'Validasi saldo → limit → fraud; middleware'],
      ['Singleton', 'Satu instance', 'Thread-safe: `enum` atau holder idiom; di Spring cukup bean'],
      ['State', 'Perilaku bergantung status', 'Siklus status transaksi: INIT → PENDING → SUCCESS/FAILED'],
    ]),
    ul(
      'Testing: unit vs integration vs end-to-end; test pyramid (banyak unit, sedikit e2e).',
      'Stub memberi jawaban tetap; mock juga memverifikasi interaksi (dipanggil berapa kali, dengan argumen apa); fake adalah implementasi ringan yang berfungsi (mis. DB in-memory).',
    ),
    pendalaman(['SOLID & Prinsip Desain', '#jalur.cs-solid-prinsip-desain'], ['Behavioral Patterns', '#java.behavioral-patterns'], ['Strategy Pattern di Produksi', '#java.strategy-pattern-produksi']),
    heading('Ringkasan jebakan per bahasa'),
    table(['Bahasa', 'Jebakan yang sering keluar'], [
      ['Java', '`==` membandingkan referensi, `equals` isi. Cache `Integer` −128 s.d. 127. Selalu pass-by-value (referensi objek ikut disalin). Override `equals` wajib override `hashCode`. `finally` tetap jalan walau ada `return` (dan `return` di `finally` menelan exception). Hapus elemen saat for-each → `ConcurrentModificationException` (kecuali kasus khusus). Overflow `int` di atas 2.147.483.647 → pakai `long`; overflow terjadi **sebelum** diperlebar ke `long`. `5 / 2` = 2. `BigDecimal.equals` membandingkan skala'],
      ['Java concurrency', '`volatile` hanya visibility, `count++` tetap tidak atomik. `AtomicInteger`/`LongAdder`/`synchronized`. `ConcurrentHashMap` menolak key/value null. Thread pool lewat `ExecutorService`; `CompletableFuture`'],
      ['Go', '`defer` LIFO, argumennya dievaluasi saat `defer` dipanggil; `defer` bisa mengubah named result. Map tidak aman untuk write paralel (fatal error) → `sync.Mutex`. Kirim ke channel tertutup → panic; baca dari channel tertutup → zero value. Unbuffered channel memblok sampai ada penerima. Interface berisi pointer nil tidak sama dengan nil. Slice berbagi array dasar. Sejak Go 1.22 variabel loop dibuat baru tiap iterasi'],
      ['Python', 'Default argument mutable (`def f(x=[])`) dipakai bersama antar-panggilan. Closure di loop menangkap variabel, bukan nilainya. `round()` memakai pembulatan bankir. `//` membulatkan ke bawah (−7 // 2 = −4). `[[0] * n] * m` berbagi baris yang sama. GIL: thread tidak paralel untuk tugas CPU pada build default (Python 3.14 punya build *free-threaded* yang opsional) → multiprocessing. `is` vs `==`'],
      ['Node.js', 'Urutan di skrip CommonJS: kode sinkron → `process.nextTick` → Promise (microtask) → timer/`setImmediate`; di ES module, Promise mendahului `nextTick`. `await` di dalam `forEach` tidak ditunggu. `sort()` tanpa comparator mengurutkan sebagai string. Angka di atas 2^53 − 1 kehilangan presisi'],
    ]),
    heading('Bank soal: konsep dan desain'),
    caraLatihan,
    {
      type: 'qa',
      items: [
        pg('HRD-PRG-01', 'Biaya transaksi berbeda untuk saldo, kartu, dan paylater, dan metode baru sering ditambah. Pattern paling tepat?',
          ['Singleton', 'Strategy', 'Observer', 'Adapter'], 'B',
          'Tiap metode punya kelas strategi sendiri, jadi metode baru cukup menambah kelas tanpa mengubah kode lama (Open/Closed Principle).',
          [pendalaman(['Strategy Pattern di Produksi', '#java.strategy-pattern-produksi'])]),
        pg('HRD-PRG-02', 'Mana yang ditentukan saat **compile time**?',
          ['Overriding', 'Overloading', 'Keduanya saat runtime', 'Keduanya saat compile time'], 'B',
          'Compiler memilih versi overload dari tipe argumen yang terlihat saat kompilasi; overriding dipilih saat runtime dari tipe objek sebenarnya.',
          [paragraph('Lihat soal HRD-PRG-19 dan HRD-PRG-20: field dan method static juga dipilih dari tipe referensi.')]),
        pg('HRD-PRG-03', 'Kelas `LaporanTransaksi` menghitung total, memformat PDF, dan mengirim email. Prinsip SOLID yang dilanggar?',
          ['Liskov Substitution', 'Single Responsibility', 'Interface Segregation', 'Dependency Inversion'], 'B',
          'Ada tiga alasan berbeda untuk mengubah kelas ini.'),
        pg('HRD-PRG-04', '`DepositoBerjangka extends Rekening` melempar `UnsupportedOperationException` di `tarik()`, sehingga kode yang memakai `Rekening` rusak. Prinsip yang dilanggar?',
          ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'Interface Segregation'], 'C',
          'Subclass tidak bisa menggantikan parent tanpa merusak pemanggil.',
          [paragraph('Perbaikan umum: pisahkan kemampuan (`BisaDitarik`) menjadi interface sendiri, yang sekaligus memenuhi Interface Segregation.')]),
        pg('HRD-PRG-05', 'Kamu ingin menambah logging, metrik, dan retry di sekeliling klien API bank tanpa mengubah kelasnya, dan lapisannya bisa ditumpuk. Pattern yang tepat?',
          ['Adapter', 'Decorator', 'Singleton', 'Builder'], 'B',
          'Decorator membungkus objek dengan antarmuka yang sama dan bisa ditumpuk.'),
        pg('HRD-PRG-06', 'SDK bank partner menyediakan `doTrx(Map)`, sedangkan aplikasi membutuhkan antarmuka `PaymentGateway.charge(Order)`. Pattern yang tepat?',
          ['Adapter', 'Observer', 'Strategy', 'Template Method'], 'A',
          'Adapter menerjemahkan antarmuka pihak ketiga ke antarmuka yang dibutuhkan aplikasi.'),
        pg('HRD-PRG-07', 'Validasi transaksi: cek saldo → cek limit harian → cek skor fraud; setiap aturan bisa menghentikan proses. Pattern yang tepat?',
          ['Singleton', 'Chain of Responsibility', 'Builder', 'Factory'], 'B',
          'Setiap mata rantai memeriksa lalu meneruskan atau menghentikan.'),
        pg('HRD-PRG-08', 'Cara paling sederhana membuat singleton yang thread-safe di Java?',
          ['Lazy initialization tanpa `synchronized`', '`enum` dengan satu elemen, atau holder idiom', 'Field `public static` yang bisa di-set ulang', 'Double-checked locking tanpa `volatile`'], 'B',
          'Class loading JVM menjamin inisialisasi enum dan holder class hanya sekali dan aman antar-thread.',
          [paragraph('Double-checked locking hanya benar bila field-nya `volatile`. Di aplikasi Spring, bean default sudah singleton.')]),
        pg('HRD-PRG-09', 'Test harus memastikan `kirimNotifikasi()` dipanggil tepat satu kali setelah transfer sukses. Yang dibutuhkan?',
          ['Stub', 'Mock (verifikasi interaksi)', 'Fake database', 'Tidak bisa dites'], 'B',
          'Mock bisa memverifikasi interaksi, mis. `verify(notifikasi, times(1)).kirimNotifikasi(any())` di Mockito.',
          [paragraph('Stub hanya memberi jawaban tetap tanpa memeriksa pemanggilan.'),
            pendalaman(['Build & Testing (JUnit 5, Mockito, AssertJ)', '#java.jc-build-test'])]),
      ],
    },
    heading('Bank soal: Java'),
    {
      type: 'qa',
      items: [
        pg('HRD-PRG-10', 'Apa output-nya?', ['`true true`', '`true false`', '`false false`', '`false true`'], 'B',
          'Nilai −128 s.d. 127 diambil dari cache `Integer`, jadi referensinya sama; 128 membuat objek baru.',
          [paragraph('Bandingkan objek wrapper dengan `equals`, atau unbox dulu ke `int`.')],
          java('J01.java', `public class J01 {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println((a == b) + " " + (c == d));
    }
}`)),
        pg('HRD-PRG-11', 'Apa output dari program ini?', ['`1`', '`F 1`', '`1 F`', 'Compile error'], 'B',
          '`finally` jalan sebelum method benar-benar kembali, lalu `println` mencetak 1.', [],
          java('J02.java', `public class J02 {
    static int f() {
        try {
            return 1;
        } finally {
            System.out.print("F ");
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}`)),
        pg('HRD-PRG-12', 'Apa output-nya?', ['Program berhenti dengan `IllegalStateException`', '`2`', '`1`', 'Compile error'], 'B',
          '`return` di dalam `finally` menimpa hasil blok `try` dan **menelan** exception-nya.',
          [paragraph('Karena itu jangan pernah `return` dari `finally`: kegagalan hilang tanpa jejak.')],
          java('J03.java', `public class J03 {
    static int f() {
        try {
            throw new IllegalStateException("gagal");
        } finally {
            return 2;
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}`)),
        pg('HRD-PRG-13', 'Apa output-nya?', ['`A`', '`AB`', '`CD`', '`ABCD`'], 'B',
          'Java selalu pass-by-value: yang disalin adalah referensinya. `append("B")` mengubah objek yang sama; `sb = new …` hanya mengganti salinan lokal.', [],
          java('J04.java', `public class J04 {
    static void ubah(StringBuilder sb) {
        sb.append("B");
        sb = new StringBuilder("C");
        sb.append("D");
    }

    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("A");
        ubah(sb);
        System.out.println(sb);
    }
}`)),
        pg('HRD-PRG-14', 'Apa output-nya?', ['`1 true`', '`2 false`', '`1 false`', '`2 true`'], 'B',
          'Tanpa `hashCode`, dua objek yang `equals` hampir pasti jatuh ke bucket berbeda, jadi `HashSet` menganggapnya berbeda.',
          [paragraph('Kontrak: objek yang `equals` wajib punya `hashCode` sama. Lihat [OOP Mendalam & equals/hashCode](#java.jc-oop-mendalam).')],
          java('J05.java', `import java.util.HashSet;
import java.util.Set;

public class J05 {
    static class Rekening {
        final String nomor;

        Rekening(String nomor) {
            this.nomor = nomor;
        }

        @Override
        public boolean equals(Object o) {
            return o instanceof Rekening
                    && ((Rekening) o).nomor.equals(nomor);
        }
        // hashCode tidak di-override
    }

    public static void main(String[] args) {
        Set<Rekening> set = new HashSet<>();
        set.add(new Rekening("001"));
        set.add(new Rekening("001"));
        boolean ada = set.contains(new Rekening("001"));
        System.out.println(set.size() + " " + ada);
    }
}`)),
        pg('HRD-PRG-15', 'Apa output-nya?', ['`ConcurrentModificationException`', '`[a, c]`', '`[a, b, c]`', '`[a]`'], 'B',
          'Kasus khusus: menghapus elemen **kedua dari akhir** membuat `hasNext()` langsung `false` (kursor sama dengan size baru), jadi loop berhenti sebelum pengecekan modifikasi.',
          [paragraph('Dengan list empat elemen `[a, b, c, d]`, kode yang sama melempar `ConcurrentModificationException`. Jangan mengandalkan kebetulan ini: pakai `list.removeIf(…)` atau `Iterator.remove()`.')],
          java('J06.java', `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class J06 {
    public static void main(String[] args) {
        List<String> list = new ArrayList<>();
        Collections.addAll(list, "a", "b", "c");
        for (String s : list) {
            if (s.equals("b")) {
                list.remove(s);
            }
        }
        System.out.println(list);
    }
}`)),
        pg('HRD-PRG-16', 'Apa output-nya?', ['`2147483648 2147483648`', '`-2147483648 2147483648`', '`-2147483648 -2147483648`', 'Compile error'], 'B',
          '`saldo + 1` dihitung sebagai `int` dan overflow **sebelum** hasilnya diperlebar ke `long`.',
          [paragraph('`saldo + 1L` memaksa perhitungan dalam `long`. Untuk uang, `Math.addExact` melempar exception alih-alih diam-diam overflow.')],
          java('J07.java', `public class J07 {
    public static void main(String[] args) {
        int saldo = Integer.MAX_VALUE;
        long total = saldo + 1;
        long aman = saldo + 1L;
        System.out.println(total + " " + aman);
    }
}`)),
        pg('HRD-PRG-17', 'Apa output-nya (tiga baris)?',
          ['`true true` / `0.1000000000000000055511151231257827021181583404541015625` / `0.1`', '`false true` / `0.1000000000000000055511151231257827021181583404541015625` / `0.1`', '`false false` / `0.1` / `0.1000000000000000055511151231257827021181583404541015625`', '`false true` / `0.1` / `0.1`'], 'B',
          '`BigDecimal.equals` juga membandingkan skala (2.0 ≠ 2.00); `compareTo` hanya nilai. `new BigDecimal(0.1)` menyalin nilai biner double apa adanya.',
          [paragraph('Untuk uang: buat dari String atau `BigDecimal.valueOf(double)`, bandingkan dengan `compareTo`, dan tetapkan pembulatan di satu tempat.')],
          java('J09.java', `import java.math.BigDecimal;

public class J09 {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("2.0");
        BigDecimal b = new BigDecimal("2.00");
        boolean samaNilai = a.compareTo(b) == 0;
        System.out.println(a.equals(b) + " " + samaNilai);
        System.out.println(new BigDecimal(0.1));
        System.out.println(BigDecimal.valueOf(0.1));
    }
}`)),
        pg('HRD-PRG-18', 'Apa yang terjadi?', ['Mencetak `0`', 'Mencetak `null`', '`NullPointerException`', 'Compile error'], 'C',
          'Satu cabang ternary bertipe `int`, jadi seluruh ekspresi bertipe `int` dan `diskon` di-unbox, padahal nilainya null.',
          [paragraph('Pesan JDK 21: *Cannot invoke "java.lang.Integer.intValue()"…*. Cegah dengan `Objects.requireNonNullElse(diskon, 0)` atau memastikan kedua cabang bertipe `Integer`.')],
          java('J10.java', `public class J10 {
    public static void main(String[] args) {
        Integer diskon = null;
        boolean promo = true;
        int nilai = promo ? diskon : 0;
        System.out.println(nilai);
    }
}`)),
        pg('HRD-PRG-19', 'Apa output-nya?', ['`anak static-anak sapa-anak`', '`induk static-induk sapa-anak`', '`induk static-induk sapa-induk`', '`anak static-induk sapa-anak`'], 'B',
          'Field dan method static dipilih dari tipe **referensi** (`Induk`); hanya method instance yang di-override yang dipilih dari objek sebenarnya.', [],
          java('J12.java', `public class J12 {
    static class Induk {
        String nama = "induk";

        static String jenis() {
            return "static-induk";
        }

        String sapa() {
            return "sapa-induk";
        }
    }

    static class Anak extends Induk {
        String nama = "anak";

        static String jenis() {
            return "static-anak";
        }

        @Override
        String sapa() {
            return "sapa-anak";
        }
    }

    public static void main(String[] args) {
        Induk x = new Anak();
        System.out.print(x.nama + " " + x.jenis() + " ");
        System.out.println(x.sapa());
    }
}`)),
        pg('HRD-PRG-20', 'Apa output-nya?', ['`Object`', '`String`', 'Compile error karena ambigu', '`NullPointerException`'], 'B',
          'Compiler memilih overload yang paling spesifik: `String` adalah subtipe `Object`.',
          [paragraph('Kalau ada dua overload yang sama-sama spesifik tetapi tidak berhubungan (mis. `String` dan `Integer`), `cetak(null)` menjadi compile error karena ambigu.')],
          java('J13.java', `public class J13 {
    static void cetak(Object o) {
        System.out.println("Object");
    }

    static void cetak(String s) {
        System.out.println("String");
    }

    public static void main(String[] args) {
        cetak(null);
    }
}`)),
        pg('HRD-PRG-21', 'Apa output-nya (dua baris)?', ['`true true` / `true true`', '`true false` / `true true`', '`false false` / `true false`', '`true false` / `false true`'], 'B',
          '`"ba" + "nk"` adalah konstanta compile-time, jadi diambil dari string pool yang sama. `awal + "nk"` dibuat saat runtime (objek baru); `intern()` mengembalikan salinan dari pool.', [],
          java('J14.java', `public class J14 {
    public static void main(String[] args) {
        String a = "bank";
        String b = "ba" + "nk";
        String awal = "ba";
        String c = awal + "nk";
        String d = c.intern();
        System.out.println((a == b) + " " + (a == c));
        System.out.println(a.equals(c) + " " + (a == d));
    }
}`)),
        pg('HRD-PRG-22', 'Apa yang terjadi?', ['Mencetak `[9, 2, 3]` lalu `[9, 2, 3, 4]`', 'Mencetak `[9, 2, 3]` lalu `UnsupportedOperationException`', '`UnsupportedOperationException` di `set`', 'Mencetak `[1, 2, 3, 4]`'], 'B',
          '`Arrays.asList` berukuran tetap: `set` boleh, `add`/`remove` tidak.',
          [paragraph('`List.of(…)` lebih ketat lagi: `set` pun dilarang. Butuh list yang bisa diubah? `new ArrayList<>(Arrays.asList(…))`.')],
          java('J15.java', `import java.util.Arrays;
import java.util.List;

public class J15 {
    public static void main(String[] args) {
        List<Integer> a = Arrays.asList(1, 2, 3);
        a.set(0, 9);
        System.out.println(a);
        a.add(4);
        System.out.println(a);
    }
}`)),
        pg('HRD-PRG-23', 'Apa output-nya?', ['`map1 map2 map3 | cek1 cek2 cek3 2`', '`| cek1 cek2 2`', '`map1 map2 map3 | cek1 cek2 2`', '`| cek1 cek2 cek3 2`'], 'B',
          'Stream lazy: tanpa terminal operation, `map` tidak pernah dijalankan. `findFirst` berhenti di elemen pertama yang lolos filter (short-circuit).', [],
          java('J16.java', `import java.util.stream.Stream;

public class J16 {
    public static void main(String[] args) {
        Stream.of(1, 2, 3).map(x -> {
            System.out.print("map" + x + " ");
            return x * 10;
        });
        System.out.print("| ");
        Stream.of(1, 2, 3)
            .peek(x -> System.out.print("cek" + x + " "))
            .filter(x -> x >= 2)
            .findFirst()
            .ifPresent(System.out::println);
    }
}`)),
        pg('HRD-PRG-24', 'Apa yang terjadi?', ['Mencetak `true` lalu `selesai`', 'Mencetak `true` lalu `NullPointerException`', 'Mencetak `false` lalu `selesai`', '`NullPointerException` di `HashMap`'], 'B',
          '`HashMap` menerima value null; `ConcurrentHashMap` menolak key maupun value null.',
          [paragraph('Alasannya: di map konkuren, `get` yang mengembalikan null harus berarti "tidak ada", tanpa ambiguitas. Lihat [ConcurrentHashMap Mendalam](#java.jc-concurrenthashmap).')],
          java('J17.java', `import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class J17 {
    public static void main(String[] args) {
        Map<String, String> biasa = new HashMap<>();
        biasa.put("k", null);
        System.out.println(biasa.containsKey("k"));
        Map<String, String> chm = new ConcurrentHashMap<>();
        chm.put("k", null);
        System.out.println("selesai");
    }
}`)),
        pg('HRD-PRG-25', 'Apa output-nya?', ['`DIPROSES`', '`DIPROSES SELESAI LOG`', '`BARU DIPROSES SELESAI LOG`', '`DIPROSES LOG`'], 'B',
          'Tanpa `break`, eksekusi jatuh ke semua case berikutnya (fallthrough).',
          [paragraph('Switch dengan panah (`case 2 -> …`, Java 14+) tidak punya fallthrough.')],
          java('J18.java', `public class J18 {
    public static void main(String[] args) {
        int status = 2;
        switch (status) {
            case 1:
                System.out.print("BARU ");
            case 2:
                System.out.print("DIPROSES ");
            case 3:
                System.out.print("SELESAI ");
            default:
                System.out.print("LOG");
        }
        System.out.println();
    }
}`)),
        pg('HRD-PRG-26', 'Apa output-nya (dua baris)?', ['`2147483648` / `true true`', '`-2147483648` / `false true`', '`-2147483648` / `true true`', '`2147483647` / `false false`'], 'B',
          '−2.147.483.648 tidak punya pasangan positif di `int`, jadi `Math.abs` mengembalikan nilai negatif yang sama. `Long.equals(Integer)` selalu false karena tipenya berbeda; `id == 127` meng-unbox `id`.',
          [paragraph('Jebakan nyata: `Map<Long, …>.get(intKey)` selalu null karena key-nya di-box menjadi `Integer`.')],
          java('J19.java', `public class J19 {
    public static void main(String[] args) {
        System.out.println(Math.abs(Integer.MIN_VALUE));
        Long id = 127L;
        Integer idLain = 127;
        boolean sama = id.equals(idLain);
        System.out.println(sama + " " + (id == 127));
    }
}`)),
        pg('HRD-PRG-27', '10 thread masing-masing menjalankan `counter++` 100.000 kali pada `volatile int counter`, dimulai serentak. Hasil akhirnya?',
          ['Selalu 1.000.000', 'Bisa kurang dari 1.000.000', 'Selalu 0', 'Compile error'], 'B',
          '`counter++` terdiri dari baca, tambah, tulis. `volatile` tidak membuatnya atomik; pakai `AtomicInteger`, `LongAdder`, atau `synchronized`.',
          [paragraph('Hasil 5 run di lab: 605.344, 620.358, 366.100, 415.744, 587.188. Namun versi tanpa start serentak pernah menghasilkan tepat 1.000.000 karena thread berjalan bergiliran, dan sesekali versi dengan start serentak pun begitu. Pelajarannya: satu kali run yang benar tidak membuktikan kode thread-safe.')],
          java('J21.java', `import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

public class J21 {
    static volatile int counter = 0;

    public static void main(String[] args) throws Exception {
        CountDownLatch mulai = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int t = 0; t < 10; t++) {
            Thread th = new Thread(() -> {
                try {
                    mulai.await();
                } catch (InterruptedException e) {
                    return;
                }
                for (int i = 0; i < 100_000; i++) {
                    counter++;
                }
            });
            threads.add(th);
            th.start();
        }
        mulai.countDown();
        for (Thread th : threads) {
            th.join();
        }
        System.out.println(counter);
    }
}`)),
      ],
    },
    heading('Bank soal: Go'),
    {
      type: 'qa',
      items: [
        pg('HRD-PRG-28', 'Apa output-nya?', ['`0 1 2`', '`2 1 0`', '`3 3 3`', '`0 0 0`'], 'B',
          '`defer` dieksekusi LIFO, dan nilai `i` disalin saat `defer` dipanggil.', [],
          go('g01_defer_loop.go', `package main

import "fmt"

func main() {
	for i := 0; i < 3; i++ {
		defer fmt.Print(i, " ")
	}
}`)),
        pg('HRD-PRG-29', 'Apa output-nya?', ['`2 1 0` di Go 1.22 ke atas, `3 3 3` di Go 1.21 ke bawah', '`0 1 2` di Go 1.22 ke atas, `3 3 3` di Go 1.21 ke bawah', '`3 3 3` di Go 1.22 ke atas, `2 1 0` di Go 1.21 ke bawah', '`2 1 0` di semua versi, karena `defer` menyalin nilai `i`'], 'A',
          'Closure membaca variabel `i`, bukan menyalin nilainya. Sejak Go 1.22 setiap iterasi punya `i` baru; sebelumnya semua closure berbagi satu `i` yang berakhir di 3.',
          [paragraph('Lingkungan HackerRank memakai Go 1.26, jadi jawabannya `2 1 0`. Kedua perilaku dibuktikan di lab (Go 1.21 biasa dan dengan `GOEXPERIMENT=loopvar`).')],
          go('g02_defer_closure.go', `package main

import "fmt"

func main() {
	for i := 0; i < 3; i++ {
		defer func() { fmt.Print(i, " ") }()
	}
}`)),
        pg('HRD-PRG-30', 'Apa output-nya?', ['`3`', '`4`', '`6`', '`8`'], 'D',
          '`return hasil + 1` menyetel `hasil = 4` dulu, lalu `defer` berjalan dan mengalikannya menjadi 8.',
          [paragraph('Pola ini dipakai untuk membungkus error di `defer`; berbahaya bila tidak disadari.')],
          go('g03_named_result.go', `package main

import "fmt"

func hitung() (hasil int) {
	defer func() { hasil *= 2 }()
	hasil = 3
	return hasil + 1
}

func main() {
	fmt.Println(hitung())
}`)),
        pg('HRD-PRG-31', 'Apa output-nya?', ['`[10 20 30 40] [10 20 99] 3 3`', '`[10 20 99 40] [10 20 99] 3 4`', '`[10 20 30 40] [10 20 99] 3 4`', 'panic'], 'B',
          '`awal` berbagi array dasar dengan `saldo` dan kapasitasnya masih 4, jadi `append` menulis ke array yang sama.',
          [paragraph('Supaya terpisah: salin dulu (`append([]int(nil), saldo[:2]...)`) atau batasi kapasitas dengan full slice expression `saldo[:2:2]`.')],
          go('g04_slice_append.go', `package main

import "fmt"

func main() {
	saldo := []int{10, 20, 30, 40}
	awal := saldo[:2]
	awal = append(awal, 99)
	fmt.Println(saldo, awal, len(awal), cap(awal))
}`)),
        pg('HRD-PRG-32', 'Apa output-nya?', ['`true`', '`false`', 'panic', 'Compile error'], 'B',
          'Interface berisi pasangan (tipe, nilai). `err` berisi tipe `*GagalBayar` dengan nilai nil, jadi interface-nya sendiri bukan nil.',
          [paragraph('Fungsi yang mengembalikan `error` harus mengembalikan `nil` literal untuk sukses, bukan pointer bertipe yang kebetulan nil.')],
          go('g05_nil_interface.go', `package main

import "fmt"

type GagalBayar struct{}

func (*GagalBayar) Error() string { return "gagal bayar" }

func proses() error {
	var g *GagalBayar
	return g
}

func main() {
	err := proses()
	fmt.Println(err == nil)
}`)),
        pg('HRD-PRG-33', 'Apa output-nya?', ['`7 true 0 true`', '`7 true 0 false`', 'panic saat membaca', '`7 false 0 false`'], 'B',
          'Data yang masih ada di buffer tetap terbaca setelah `close`; setelah kosong, baca mengembalikan zero value dengan `ok == false`.',
          [paragraph('Sebaliknya, **mengirim** ke channel tertutup menyebabkan panic (`send on closed channel`), dan unbuffered channel tanpa penerima membuat program deadlock. Keduanya diuji di lab.'),
            pendalaman(['Jebakan Concurrency Go', '#go.jebakan-concurrency'])],
          go('g06_closed_channel.go', `package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 7
	close(ch)
	a, ok1 := <-ch
	b, ok2 := <-ch
	fmt.Println(a, ok1, b, ok2)
}`)),
        pg('HRD-PRG-34', 'Apa yang terjadi?', ['Mencetak `0 0` lalu `tersimpan`, karena map nil dibuat otomatis', 'Mencetak `0 0` lalu panic `assignment to entry in nil map`', 'Panic `nil map` di baris pertama, saat map nil dibaca', 'Compile error karena map tidak diinisialisasi dengan `make`'], 'B',
          'Membaca dari map nil aman (zero value), menulis ke map nil panic.',
          [paragraph('Inisialisasi dengan `make(map[string]int)` atau literal `map[string]int{}`.')],
          go('g08_nil_map.go', `package main

import "fmt"

func main() {
	var limit map[string]int
	fmt.Println(limit["harian"], len(limit))
	limit["harian"] = 5000000
	fmt.Println("tersimpan")
}`)),
      ],
    },
    heading('Bank soal: Python'),
    {
      type: 'qa',
      items: [
        pg('HRD-PRG-35', 'Apa output-nya?', ['`[1] [2]`', '`[1] [1, 2]`', '`[1, 2] [1, 2]`', 'Error'], 'C',
          'List default dibuat sekali saat fungsi didefinisikan dan dipakai bersama. Kedua panggilan mengembalikan list yang sama, yang sudah berisi `[1, 2]` saat `print` mencetak.',
          [paragraph('Pola yang benar: `def tambah(x, items=None)` lalu `items = [] if items is None else items`.')],
          py('p01_mutable_default.py', `def tambah(x, items=[]):
    items.append(x)
    return items


print(tambah(1), tambah(2))`)),
        pg('HRD-PRG-36', 'Apa output-nya?', ['`[0, 10, 20]`', '`[20, 20, 20]`', '`[0, 0, 0]`', 'Error'], 'B',
          'Ketiga lambda membaca variabel `i` yang sama saat dipanggil, dan nilainya sudah 2.',
          [paragraph('Kunci nilainya saat lambda dibuat: `lambda x, i=i: x * i`.')],
          py('p02_late_binding.py', `pengali = [lambda x: x * i for i in range(3)]
print([f(10) for f in pengali])`)),
        pg('HRD-PRG-37', 'Apa output-nya (dua baris)?', ['`3 4 -1` / `2.68`', '`2 4 0` / `2.67`', '`3 4 0` / `2.68`', '`2 4 -1` / `2.68`'], 'B',
          '`round` memakai pembulatan bankir (ke genap terdekat): 2,5 → 2, 3,5 → 4, −0,5 → 0. Nilai biner 2,675 sedikit di bawah 2,675, jadi menjadi 2,67.',
          [paragraph('Untuk uang: `Decimal("2.675").quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` menghasilkan 2.68 (diuji di lab).')],
          py('p03_round.py', `print(round(2.5), round(3.5), round(-0.5))
print(round(2.675, 2))`)),
        pg('HRD-PRG-38', 'Apa output-nya?', ['`[[1, 0, 0], [0, 0, 0]]`', '`[[1, 0, 0], [1, 0, 0]]`', '`[[1, 1, 1], [0, 0, 0]]`', 'Error'], 'B',
          '`[[0] * 3] * 2` membuat dua referensi ke list baris yang **sama**.',
          [paragraph('Buat baris terpisah: `[[0] * 3 for _ in range(2)]`.')],
          py('p05_list_multiply.py', `grid = [[0] * 3] * 2
grid[0][0] = 1
print(grid)`)),
        pg('HRD-PRG-39', 'Apa output-nya?', ['`([1],)`', '`TypeError` lalu `([1, 2],)`', '`([1, 2],)` tanpa error', '`TypeError` lalu `([1],)`'], 'B',
          '`t[0] += [2]` memperluas list di tempat (berhasil), lalu mencoba menetapkan ulang `t[0]` ke tuple (gagal). Error terjadi, tetapi list-nya sudah berubah.', [],
          py('p07_tuple_trap.py', `t = ([1],)
try:
    t[0] += [2]
except TypeError:
    print("TypeError")
print(t)`)),
        pg('HRD-PRG-40', 'Apa output-nya?', ['`-3 1 -3`', '`-4 1 -3`', '`-4 -1 -4`', '`-3 -1 -3`'], 'B',
          '`//` membulatkan ke bawah (ke −∞), dan `%` mengikuti tanda pembagi. `int(-3.5)` memotong ke arah nol.',
          [paragraph('Java berbeda: `-7 / 2` = −3 dan `-7 % 2` = −1; padanan `%` Python di Java adalah `Math.floorMod`.')],
          py('p04_floor_div.py', `print(-7 // 2, -7 % 2, int(-7 / 2))`)),
      ],
    },
    heading('Bank soal: Node.js'),
    {
      type: 'qa',
      items: [
        pg('HRD-PRG-41', 'Urutan output skrip CommonJS ini (satu huruf per baris)?', ['`A B C D E`', '`A E D C B`', '`A E C D B`', '`A D C E B`'], 'B',
          'Kode sinkron dulu (A, E), lalu antrean `nextTick` (D), microtask Promise (C), terakhir timer (B).',
          [paragraph('Kode yang sama sebagai ES module (`.mjs` atau `"type": "module"`) mencetak `A E C D B`, karena modul dievaluasi di dalam microtask sehingga Promise didahulukan. Keduanya dibuktikan di lab.'),
            pendalaman(['Node.js: Event Loop, Promise & Async Mendalam', '#js.node-event-loop'])],
          js('n01_urutan.cjs', `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
process.nextTick(() => console.log('D'));
console.log('E');`)),
        pg('HRD-PRG-42', 'Apa output-nya?', ['`A [ 30, 10, 20 ]` / `B [ 30, 10, 20 ]`', '`A []` / `B [ 10, 20, 30 ]`', '`A []` / `B []`', '`A [ 10, 20, 30 ]` / `B [ 10, 20, 30 ]`'], 'B',
          '`forEach` tidak menunggu callback async; setiap callback selesai sesuai durasinya (10, 20, 30 ms).',
          [paragraph('Berurutan: `for (const ms of daftar) await tunda(ms)`. Paralel: `await Promise.all(daftar.map(tunda))`.')],
          js('n03_foreach_await.cjs', `const tunda = (ms) =>
  new Promise((r) => setTimeout(() => r(ms), ms));

async function main() {
  const selesai = [];
  [30, 10, 20].forEach(async (ms) => {
    selesai.push(await tunda(ms));
  });
  console.log('A', selesai);
  await tunda(50);
  console.log('B', selesai);
}

main();`)),
        pg('HRD-PRG-43', 'Apa output-nya (dua baris)?', ['`[ 5, 25, 100, 1000 ]` / `[ 5, 25, 100, 1000 ]`', '`[ 100, 1000, 25, 5 ]` / `[ 5, 25, 100, 1000 ]`', '`[ 1000, 100, 25, 5 ]` / `[ 5, 25, 100, 1000 ]`', 'Error'], 'B',
          '`sort()` tanpa comparator membandingkan sebagai string: "100" < "1000" < "25" < "5".', [],
          js('n04_sort.cjs', `const nominal = [100, 25, 1000, 5];
console.log(nominal.sort());
console.log(nominal.sort((a, b) => a - b));`)),
        pg('HRD-PRG-44', 'Apa output-nya (dua baris)?', ['`9007199254740993 0.3` / `true`', '`9007199254740992 0.30000000000000004` / `false`', '`9007199254740993 0.30000000000000004` / `false`', 'Error saat parse'], 'B',
          'Angka JavaScript adalah double: bilangan bulat di atas 2^53 − 1 kehilangan presisi, dan 0,1 + 0,2 tidak tepat 0,3.',
          [paragraph('Untuk API pembayaran: kirim ID besar sebagai string, dan nominal dalam satuan terkecil atau sebagai string desimal.')],
          js('n05_angka_besar.cjs', `const body = '{"txId": 9007199254740993, "amount": 0.1}';
const data = JSON.parse(body);
console.log(data.txId, data.amount + 0.2);
console.log(Number.isSafeInteger(9007199254740993));`)),
        pg('HRD-PRG-45', 'Urutan dua baris output-nya?', ['`all gagal: timeout` lalu `fulfilled,rejected`', '`fulfilled,rejected` lalu `all gagal: timeout`', '`all [ \'saldo\', … ]` lalu `fulfilled,rejected`', 'Program crash: unhandled rejection'], 'B',
          '`Promise.all` gagal bila satu promise gagal; `allSettled` selalu memberi status setiap promise. Baris `allSettled` tercetak lebih dulu karena rantai `.then().catch()` milik `Promise.all` butuh satu langkah microtask tambahan sebelum `catch` berjalan.',
          [paragraph('Penulis materi awalnya menebak urutan sebaliknya; hasil run membuktikan urutan di atas. Bagian pentingnya adalah semantiknya: `all` gagal cepat, `allSettled` menunggu semua.')],
          js('n06_promise_all.cjs', `const ok = Promise.resolve('saldo');
const gagal = Promise.reject(new Error('timeout'));

Promise.all([ok, gagal])
  .then((v) => console.log('all', v))
  .catch((e) => console.log('all gagal:', e.message));

Promise.allSettled([ok, gagal]).then((hasil) =>
  console.log(hasil.map((h) => h.status).join(',')));`)),
      ],
    },
    {
      type: 'details',
      summary: 'Snippet tambahan yang sudah diuji (kode + output nyata)',
      blocks: [
        paragraph('Dipakai juga di simulasi. Output di bawah setiap kode adalah hasil run, bukan tebakan.'),
        java('J08.java', `public class J08 {
    public static void main(String[] args) {
        System.out.println(7 / 2 + " " + (-7 / 2));
        int floor = Math.floorMod(-7, 2);
        System.out.println(-7 % 2 + " " + floor);
    }
}`),
        paragraph('Output: `3 -3` lalu `-1 1`. Pembagian `int` memotong ke arah nol; `%` mengikuti tanda pembilang; `Math.floorMod` mengikuti tanda pembagi.'),
        go('g07_send_closed.go', `package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	close(ch)
	fmt.Println("menutup")
	ch <- 1
	fmt.Println("terkirim")
}`),
        paragraph('Output: `menutup`, lalu panic `send on closed channel`. Aturan: hanya pengirim yang menutup channel.'),
        go('g10_string_len.go', `package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "€5"
	fmt.Println(len(s), utf8.RuneCountInString(s), s[0])
}`),
        paragraph('Output: `4 2 226`. `len` menghitung byte (€ = 3 byte UTF-8), bukan karakter; indeks string memberi byte.'),
        go('g11_unbuffered.go', `package main

import "fmt"

func main() {
	ch := make(chan string)
	ch <- "bayar"
	fmt.Println(<-ch)
}`),
        paragraph('Output: `fatal error: all goroutines are asleep - deadlock!`. Kirim ke unbuffered channel memblok sampai ada penerima, padahal penerimanya baris berikutnya di goroutine yang sama.'),
        py('p08_decimal.py', `from decimal import ROUND_HALF_UP, Decimal

d = Decimal
print(0.1 + 0.2 == 0.3, d("0.1") + d("0.2") == d("0.3"))
print(d(0.1) == d("0.1"))
print(d("2.675").quantize(d("0.01"), rounding=ROUND_HALF_UP))`),
        paragraph('Output: `False True`, `False`, `2.68`. `Decimal(0.1)` menyalin galat biner; buat `Decimal` dari string.'),
        py('p09_generator.py', `nominal = (x * 1000 for x in [1, 2, 3])
print(sum(nominal), sum(nominal))`),
        paragraph('Output: `6000 0`. Generator hanya bisa diiterasi sekali.'),
        py('p10_is_vs_eq.py', `a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b, a is c)`),
        paragraph('Output: `True False True`. `==` membandingkan isi, `is` identitas objek.'),
        py('p11_dict_iter.py', `saldo = {"a": 1, "b": 0}
try:
    for k in saldo:
        if saldo[k] == 0:
            del saldo[k]
except RuntimeError:
    print("RuntimeError")
print(saldo)`),
        paragraph('Output: `RuntimeError`, `{\'a\': 1}`. Mengubah ukuran dict saat diiterasi dilarang; iterasi salinan kunci: `for k in list(saldo):`.'),
        js('n02_urutan.mjs', `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
process.nextTick(() => console.log('D'));
console.log('E');`),
        paragraph('Output sebagai ES module: `A E C D B` (bandingkan dengan HRD-PRG-41).'),
      ],
    },
    callout('info', 'Kalau sering salah di section ini', 'Pendalaman per bahasa: [Interview Go](#interview.iv-go), [Interview Python](#interview.iv-python-ai), [Interview TypeScript & Node.js](#interview.iv-typescript-node), [Java Inti: String & Exception](#java.jc-string-exception), dan [Collections & Generics](#java.jc-collections-generics).'),
  ],
};
