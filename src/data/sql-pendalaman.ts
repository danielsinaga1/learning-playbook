import { callout, heading, paragraph, table } from './lesson-kit';
import { contoh, kuis, list, sub, type Suntingan } from './sql-pendalaman-kit';

/* Pendalaman modul teori SQL, bagian 1: DDL/DML (koreksi), SELECT sampai set operator. Lanjutannya di sql-pendalaman-2.ts. */

export const pendalamanQuery: Record<string, Suntingan> = {
  'tipe-data-membuat-tabel-ddl': {
    ganti: [[
      "DELETE FROM pesanan WHERE status = 'batal';   -- hapus sebagian, bisa dibatalkan",
      'DELETE FROM produk WHERE stok = 0;            -- hapus sebagian, bisa dibatalkan',
    ]],
  },

  'mengisi-mengubah-data-dml': {
    ganti: [
      [
        "DELETE FROM pesanan WHERE status = 'batal';\n\n-- menghapus berdasarkan kondisi di tabel lain\nDELETE FROM detail_pesanan\nWHERE  pesanan_id IN (SELECT id FROM pesanan WHERE status = 'batal');",
        "-- menghapus berdasarkan kondisi di tabel lain: hapus anaknya dulu\nDELETE FROM detail_pesanan\nWHERE  pesanan_id IN (SELECT id FROM pesanan WHERE status = 'batal');\n\n-- baru induknya; urutan terbalik ditolak foreign key (23503)\nDELETE FROM pesanan WHERE status = 'batal';",
      ],
      [
        "-- MySQL / MariaDB\nINSERT INTO produk (id, nama, harga, stok)\nVALUES (1, 'Kopi Arabika 250g', 88000, 45)\nON DUPLICATE KEY UPDATE\n  harga = VALUES(harga),\n  stok  = VALUES(stok);",
        "-- MySQL 8.0.19+ (VALUES(kolom) usang sejak 8.0.20; MariaDB masih memakainya)\nINSERT INTO produk (id, nama, harga, stok)\nVALUES (1, 'Kopi Arabika 250g', 88000, 45) AS baru\nON DUPLICATE KEY UPDATE\n  harga = baru.harga,\n  stok  = baru.stok;",
      ],
      [
        '-- SQL Server & Oracle (standar SQL)\nMERGE INTO produk AS t\nUSING (SELECT 1 AS id, 88000 AS harga) AS s\n   ON t.id = s.id\nWHEN MATCHED     THEN UPDATE SET t.harga = s.harga\nWHEN NOT MATCHED THEN INSERT (id, harga) VALUES (s.id, s.harga);',
        "-- MERGE (standar SQL): SQL Server, PostgreSQL 15+, dan Oracle (di sana alias tabel ditulis tanpa AS)\nMERGE INTO produk AS t\nUSING (SELECT 1 AS id, 'Kopi Arabika 250g' AS nama, 88000 AS harga) AS s\n   ON t.id = s.id\nWHEN MATCHED     THEN UPDATE SET harga = s.harga\nWHEN NOT MATCHED THEN INSERT (id, nama, harga) VALUES (s.id, s.nama, s.harga);",
      ],
      [
        'Keunggulan utamanya bukan kepraktisan melainkan keamanan konkurensi: operasinya atomik, sehingga dua proses bersamaan tidak menghasilkan data ganda.',
        'Keunggulan utama ON CONFLICT dan ON DUPLICATE KEY adalah keamanan konkurensi: dua proses bersamaan tidak menghasilkan data ganda, dan keduanya berhasil. MERGE tidak menjamin itu: dua proses bisa sama-sama menganggap barisnya belum ada, lalu salah satunya gagal karena kunci kembar. Di SQL Server, tambahkan petunjuk WITH (HOLDLOCK).',
      ],
    ],
  },

  'select-mengambil-data': {
    ringkasan: 'Bentuk dasar SELECT, DISTINCT dan NULL, satu baris terbaru per kelompok (DISTINCT ON dan ROW_NUMBER), serta urutan eksekusi logis yang menentukan kapan alias dan agregat boleh dipakai.',
    durasi: '45 menit', level: 'Easy',
    sisip: {
      DISTINCT: [
        sub('DISTINCT dan NULL'),
        paragraph('`DISTINCT` menganggap semua NULL sama, sehingga banyak NULL menjadi satu baris. `COUNT(DISTINCT kolom)` justru melewati NULL. Karena itu jumlah baris hasil `DISTINCT` bisa berbeda satu dari hasil `COUNT(DISTINCT)`.'),
        ...contoh('select-distinct-null'),
        sub('Satu baris terbaru per kelompok'),
        paragraph('`DISTINCT` tidak bisa memilih baris mana yang dipertahankan. Untuk "pesanan terbaru setiap pelanggan", pakai `DISTINCT ON` di PostgreSQL atau `ROW_NUMBER()` yang jalan di semua database modern.'),
        ...contoh('select-distinct-on'),
        list(
          '`ORDER BY` harus diawali kolom yang sama dengan `DISTINCT ON`. Kolom berikutnya menentukan baris mana yang dipertahankan.',
          'Tambahkan kolom unik (`id`) sebagai pemecah seri. Tanpa itu, dua pesanan di tanggal yang sama membuat hasilnya bisa berubah antar-eksekusi.',
          'Cara kerja `ROW_NUMBER()` dibahas di [Window Function](#sql.window-function).',
        ),
      ],
      'Urutan Eksekusi Logis — Konsep Terpenting di Bab Ini': [
        sub('Bukti dari pesan error'),
        paragraph('Urutan di tabel atas terlihat dari apa yang ditolak database. *Window function* dihitung di tahap SELECT, setelah HAVING dan sebelum DISTINCT, jadi ia juga tidak boleh ditulis di WHERE.'),
        ...contoh('select-urutan-logis'),
        paragraph('PostgreSQL dan MySQL juga menerima alias di `GROUP BY`, dan MySQL menerimanya di `HAVING`. Itu kemudahan dialek, bukan aturan standar, jadi jangan dipakai di query yang harus jalan di beberapa database.'),
        callout('info', 'Urutan logis bukan urutan fisik', 'Tabel di atas menjelaskan hasil yang benar, bukan langkah yang benar-benar dijalankan. Planner boleh menyaring lebih awal, menukar urutan JOIN, atau membaca dari index selama hasilnya sama. Langkah fisiknya dibaca lewat `EXPLAIN`: lihat [EXPLAIN & Biaya Query](#sql.sql-explain-biaya-query).'),
      ],
    },
    tambah: kuis(
      ['SQK-01', 'Kolom `kode` berisi A, NULL, A, NULL. Berapa baris hasil `SELECT DISTINCT kode`, dan berapa nilai `COUNT(DISTINCT kode)`?', '2 baris dan 1. `DISTINCT` menyisakan A dan satu NULL, sedangkan `COUNT(DISTINCT kode)` tidak menghitung NULL.'],
      ['SQK-02', 'Mengapa alias `nilai` bisa dipakai di `ORDER BY` tetapi ditolak di `WHERE`?', 'WHERE diproses sebelum SELECT, jadi alias belum ada (error 42703). ORDER BY diproses setelah SELECT. Solusinya: ulangi ekspresinya di WHERE, atau bungkus query dengan subquery.'],
    ),
  },

  'menyaring-data-dengan-where': {
    ringkasan: 'Operator perbandingan, kurung pada AND/OR, BETWEEN untuk kolom waktu, LIKE dan regex, serta logika tiga nilai: kapan NULL membuat baris hilang tanpa peringatan.',
    durasi: '60 menit', level: 'Easy',
    sisip: {
      'Operator Perbandingan & Logika': [
        sub('Akibat lupa tanda kurung'),
        paragraph('Yang dimaksud: produk kategori 1 atau 3, harganya minimal 50.000, dan stoknya di atas 10. Tanpa kurung, Teh Hijau seharga 45.000 ikut tampil.'),
        ...contoh('where-kurung-and-or'),
        sub('BETWEEN pada kolom waktu'),
        paragraph('`BETWEEN` menyertakan kedua batasnya. Itu aman untuk `DATE`. Pada `TIMESTAMP`, tanggal akhir dibaca sebagai pukul 00:00, sehingga hampir seluruh hari terakhir hilang dari laporan.'),
        ...contoh('where-between-waktu'),
        callout('tip', 'Pakai rentang setengah terbuka', 'Tulis `waktu >= awal AND waktu < awal_periode_berikutnya`. Polanya sama untuk hari, bulan, dan tahun, benar untuk `DATE` maupun `TIMESTAMP`, dan tetap bisa memakai index.'),
      ],
      'LIKE & Wildcard': [
        sub('Garis bawah harfiah dan regex'),
        paragraph('Kode yang memuat `_` mudah salah cocok, karena `_` adalah wildcard. Untuk aturan yang lebih ketat, misalnya format nomor HP, `LIKE` tidak cukup dan perlu regex.'),
        ...contoh('where-like-regex'),
        paragraph('Operator `~` (peka huruf) dan `~*` (tidak peka huruf) hanya ada di PostgreSQL. MySQL dan Oracle memakai `REGEXP_LIKE()`. Aturan format sebaiknya dipasang sebagai `CHECK` di tabel, supaya data yang salah ditolak saat masuk.'),
      ],
      'NULL dan Logika Tiga Nilai': [
        sub('Tabel kebenaran lengkap'),
        paragraph('UNKNOWN ditampilkan database sebagai NULL. Dua hasil yang perlu diingat: `FALSE AND NULL` tetap FALSE, dan `TRUE OR NULL` tetap TRUE. Nilai yang belum diketahui itu tidak bisa lagi mengubah hasilnya.'),
        ...contoh('where-tabel-kebenaran'),
        sub('Baris yang hilang diam-diam'),
        paragraph('`WHERE` hanya meloloskan TRUE. Baris dengan hasil UNKNOWN dibuang seperti FALSE, tanpa peringatan.'),
        ...contoh('where-null-hilang'),
        list(
          "`IS DISTINCT FROM` ada di PostgreSQL, SQL Server 2022, dan SQLite. Di MySQL pakai `<=>`: `NOT (email <=> 'andi@mail.com')`.",
          '`CHECK` bekerja kebalikannya: ia hanya menolak FALSE. `CHECK (harga > 0)` menerima harga NULL, jadi tambahkan `NOT NULL`.',
        ),
      ],
    },
    tambah: kuis(
      ['SQK-03', 'Kondisi `a = 1 OR a = 2 AND b > 10` dibaca database sebagai apa?', '`a = 1 OR (a = 2 AND b > 10)`, karena AND dikerjakan lebih dulu. Semua baris dengan a = 1 lolos tanpa memeriksa b. Tambahkan kurung bila maksudnya berbeda.'],
      ['SQK-04', "Kolom `waktu` bertipe TIMESTAMP. Mengapa `BETWEEN '2025-03-01' AND '2025-03-31'` melewatkan transfer tanggal 31 Maret pukul 09.15?", "Batas akhirnya dibaca sebagai 31 Maret pukul 00.00. Pakai `waktu >= '2025-03-01' AND waktu < '2025-04-01'`."],
    ),
  },

  'mengurutkan-membatasi-hasil': {
    ringkasan: 'ORDER BY dan posisi NULL, rumus halaman LIMIT/OFFSET, WITH TIES untuk nilai seri, serta keyset pagination satu dan dua kolom beserta kesalahan yang membuat baris terlewat.',
    durasi: '45 menit', level: 'Easy',
    sisip: {
      'ORDER BY': [
        sub('NULL di urutan teratas'),
        paragraph('Di PostgreSQL dan Oracle, `ORDER BY ... DESC` menampilkan NULL lebih dulu. Akibatnya query "nilai terbesar" dengan `LIMIT 1` bisa mengembalikan baris yang nilainya kosong.'),
        ...contoh('urut-posisi-null'),
      ],
      'LIMIT, OFFSET, & Paginasi': [
        sub('Rumus halaman'),
        paragraph('Untuk halaman `h` (dimulai dari 1) dengan `n` baris per halaman, tulis `LIMIT n OFFSET (h - 1) * n`. Baris pertama halaman itu adalah baris ke-`(h - 1) * n + 1`.'),
        ...contoh('urut-rumus-offset'),
        sub('Nilai seri di batas: WITH TIES'),
        ...contoh('urut-with-ties'),
        paragraph('`WITH TIES` ada di PostgreSQL 13+ dan Oracle 12c+; SQL Server menulisnya `SELECT TOP (3) WITH TIES ...`. Di MySQL dan SQLite, pakai `RANK()` lalu saring.'),
        sub('Keyset memakai nilai terakhir, bukan jumlah baris'),
        paragraph('`WHERE id > 100000 LIMIT 10` tidak sama dengan `OFFSET 100000`. Yang pertama membandingkan nilai `id`, yang kedua menghitung baris. Hasilnya hanya sama bila `id` dimulai dari 1 dan tidak pernah bolong. Kirim nilai kunci baris terakhir yang tampil ke klien, lalu pakai nilai itu untuk halaman berikutnya.'),
        ...contoh('urut-keyset-bukan-offset'),
        sub('Keyset pada kolom yang tidak unik'),
        paragraph('Bila kolom urutnya punya nilai kembar, sertakan kolom unik di `ORDER BY` **dan** di kondisi `WHERE`.'),
        ...contoh('urut-keyset-dua-kolom'),
        callout('warn', 'Syarat perbandingan pasangan', '`(kota, id) > (x, y)` hanya benar bila semua kolom diurutkan ke arah yang sama dan tidak memuat NULL.\n• Untuk `ORDER BY tanggal DESC, id ASC`, tulis lengkap: `tanggal < x OR (tanggal = x AND id > y)`.\n• SQL Server tidak mendukung perbandingan pasangan, jadi pakai bentuk lengkap di sana.\n• Index pendukungnya memuat kolom yang sama dengan urutan dan arah yang sama.'),
      ],
    },
    tambah: kuis(
      ['SQK-05', 'Aplikasi menampilkan 20 baris per halaman. Berapa OFFSET untuk halaman 5, dan baris ke berapa yang tampil pertama?', '`OFFSET 80`, yaitu (5 - 1) x 20. Yang tampil pertama adalah baris ke-81.'],
      ['SQK-06', 'Keyset pagination diurutkan menurut `tanggal` saja, padahal banyak baris bertanggal sama. Apa akibatnya, dan bagaimana memperbaikinya?', 'Baris yang tanggalnya sama dengan baris terakhir halaman sebelumnya terlewat, karena `tanggal > x` membuang semuanya. Tambahkan kolom unik ke urutan dan ke kondisi: `(tanggal, id) > (x, y)`.'],
    ),
  },

  'fungsi-bawaan': {
    ringkasan: 'Fungsi teks, angka, dan tanggal beserta perbedaannya antar-database (CONCAT, pembagian, LENGTH), persentase yang aman, serta CASE dan dua kesalahan yang tidak memunculkan error.',
    durasi: '60 menit', level: 'Easy',
    ganti: [
      ['Jumlah karakter', 'Jumlah karakter. MySQL menghitung byte, jadi pakai CHAR_LENGTH(x); SQL Server memakai LEN(x)'],
      [
        'Fungsi CONCAT() di MySQL dan SQL Server lebih ramah: ia memperlakukan NULL sebagai teks kosong.',
        'Fungsi CONCAT() di PostgreSQL dan SQL Server memperlakukan NULL sebagai teks kosong. Di MySQL tidak: satu argumen NULL membuat seluruh hasil CONCAT() menjadi NULL.',
      ],
      [
        'Di PostgreSQL, SQL Server, dan Oracle, 10 / 3 dengan dua bilangan bulat menghasilkan 3 — bukan 3,33. Desimalnya dibuang, bukan dibulatkan.',
        'Di PostgreSQL, SQL Server, dan SQLite, 10 / 3 dengan dua bilangan bulat menghasilkan 3 — bukan 3,33. Desimalnya dibuang, bukan dibulatkan. MySQL dan Oracle menghasilkan desimal, jadi rumus yang sama bisa memberi angka berbeda setelah pindah database.',
      ],
    ],
    sisip: {
      'Fungsi Teks': [
        sub('Menggabungkan teks yang mungkin NULL'),
        ...contoh('fungsi-concat-null'),
        paragraph('`CONCAT_WS(pemisah, ...)` melewati NULL sekaligus pemisahnya, sehingga tidak ada koma yang menggantung. Fungsi ini ada di PostgreSQL, MySQL, dan SQL Server 2017+.'),
      ],
      'Fungsi Angka': [
        sub('Persentase yang aman'),
        paragraph('Ada dua hal yang harus dijaga: pembagian bilangan bulat dan pembagi nol. Kalikan `100.0` **sebelum** membagi, dan bungkus pembaginya dengan `NULLIF(..., 0)`.'),
        ...contoh('fungsi-pembagian'),
      ],
      'CASE: Percabangan di Dalam Query': [
        sub('Dua kesalahan yang tidak memunculkan error'),
        ...contoh('fungsi-case-null-dan-urutan'),
        list(
          '`CASE x WHEN NULL` tidak pernah cocok, karena artinya `x = NULL`. Pakai `CASE WHEN x IS NULL`.',
          'Cabang diperiksa dari atas dan yang pertama benar langsung dipakai. Mulai dari batas yang paling ketat.',
          'Tanpa `ELSE`, nilai yang tidak cocok dengan cabang mana pun menjadi NULL.',
        ),
      ],
    },
    tambah: kuis(
      ['SQK-07', 'Dari 7 transfer, 1 gagal. Mengapa `gagal / total * 100` menghasilkan 0 di PostgreSQL, dan bagaimana menulisnya dengan benar?', 'Keduanya bilangan bulat, jadi `1 / 7` sudah menjadi 0 sebelum dikalikan 100. Tulis `100.0 * gagal / NULLIF(total, 0)`.'],
      ['SQK-08', "Apa hasil `CONCAT('Andi', NULL)` di PostgreSQL dan di MySQL?", 'PostgreSQL menghasilkan `Andi`, karena NULL dianggap teks kosong. MySQL menghasilkan NULL. Pakai `CONCAT_WS` atau `COALESCE` agar hasilnya sama di keduanya.'],
    ),
  },

  'agregasi-group-by-having': {
    ringkasan: 'COUNT, SUM, dan AVG beserta perlakuannya terhadap NULL dan himpunan kosong, agregasi bersyarat, median dan persentil, aturan GROUP BY, HAVING vs WHERE, serta subtotal dengan ROLLUP dan GROUPING.',
    durasi: '75 menit', level: 'Med',
    sisip: {
      'Fungsi Agregat': [
        sub('Tiga arti COUNT'),
        paragraph('Ketiganya menjawab pertanyaan yang berbeda: berapa baris, berapa yang terisi, dan berapa nilai yang berlainan.'),
        ...contoh('agregat-tiga-count'),
        sub('Bila tidak ada baris yang cocok'),
        paragraph('`COUNT` mengembalikan 0, tetapi `SUM`, `AVG`, `MIN`, dan `MAX` mengembalikan NULL. Total yang tampil kosong di laporan biasanya berasal dari sini.'),
        ...contoh('agregat-himpunan-kosong'),
        sub('Agregasi bersyarat'),
        paragraph('Beberapa kelompok bisa dihitung dalam satu kali baca tabel. `FILTER` adalah sintaks standar yang didukung PostgreSQL dan SQLite; `CASE` jalan di semua database. Jangan menulis `ELSE 0` di dalam `COUNT` atau `AVG`: 0 bukan NULL, jadi ikut dihitung.'),
        ...contoh('agregat-bersyarat'),
        sub('Median, modus, dan persentil'),
        paragraph('Satu nilai ekstrem cukup untuk membuat rata-rata menyesatkan. Di contoh ini rata-rata gajinya 22,4 juta, padahal empat dari lima orang bergaji 6 juta atau kurang. Karena alasan yang sama, latensi API dilaporkan dengan p95 atau p99, bukan rata-rata.'),
        ...contoh('agregat-median-modus'),
        paragraph('`PERCENTILE_CONT` menghitung nilai antara bila posisinya jatuh di antara dua baris, sedangkan `PERCENTILE_DISC` selalu mengambil nilai yang benar-benar ada. MySQL tidak punya keduanya; pakai `ROW_NUMBER()` dan `COUNT(*) OVER ()`.'),
        sub('Menggabungkan nilai menjadi teks atau array'),
        ...contoh('agregat-teks-dan-array'),
        paragraph("Tulis `ORDER BY` di dalam fungsinya; tanpa itu, urutan isinya tidak dijamin. Di MySQL namanya `GROUP_CONCAT(nama ORDER BY nama SEPARATOR ', ')`, dan hasilnya dipotong pada 1.024 byte kecuali `group_concat_max_len` dinaikkan."),
      ],
      'GROUP BY': [
        sub('Kolom di luar GROUP BY'),
        paragraph('Ada satu pengecualian dari aturan emas: bila `GROUP BY` memuat *primary key*, kolom lain dari tabel itu boleh ditulis langsung. Nilainya pasti tunggal, karena kunci menentukan semua kolom tabelnya (*functional dependency*, lihat [Functional Dependency & Kunci Kandidat](#sql.sql-fd-kunci-kandidat)). PostgreSQL dan MySQL mengenali pengecualian ini; SQL Server dan Oracle tetap meminta semua kolom ditulis.'),
        ...contoh('agregat-kolom-di-luar-group'),
      ],
      'HAVING vs WHERE': [
        sub('Memindahkan syarat bisa mengubah hasil'),
        paragraph('Menyaring di `WHERE` bukan sekadar lebih cepat. Baris yang dibuang tidak ikut dirata-rata, sehingga grup yang lolos `HAVING` bisa berbeda. Di contoh ini kategori 3 hilang begitu `stok > 0` dihapus.'),
        ...contoh('agregat-having'),
      ],
      'ROLLUP & GROUPING SETS': [
        sub('Membedakan baris subtotal dari data NULL'),
        paragraph("`COALESCE(k.nama, 'TOTAL SEMUA')` pada contoh di atas ikut melabeli data yang memang NULL. `GROUPING(kolom)` bernilai 1 hanya untuk baris subtotal."),
        ...contoh('agregat-rollup-grouping'),
        table(['Bentuk', 'Kelompok yang dihasilkan'], [
          ['`ROLLUP (a, b)`', '`(a, b)`, `(a)`, `()`: subtotal bertingkat'],
          ['`CUBE (a, b)`', '`(a, b)`, `(a)`, `(b)`, `()`: semua kombinasi'],
          ['`GROUPING SETS ((a), (b), ())`', 'Persis kelompok yang ditulis'],
        ]),
      ],
    },
    tambah: kuis(
      ['SQK-09', 'Apa hasil `COUNT(*)` dan `SUM(nominal)` bila tidak ada baris yang lolos WHERE?', '`COUNT(*)` menghasilkan 0 dan `SUM(nominal)` menghasilkan NULL. Pakai `COALESCE(SUM(nominal), 0)` bila laporan membutuhkan angka nol.'],
      ['SQK-10', "`COUNT(CASE WHEN status = 'batal' THEN 1 ELSE 0 END)` menghasilkan jumlah semua baris. Mengapa?", 'COUNT menghitung setiap nilai yang bukan NULL, dan 0 bukan NULL. Hapus `ELSE 0`, ganti COUNT dengan SUM, atau pakai `COUNT(*) FILTER (WHERE ...)`.'],
      ['SQK-11', "Pada hasil ROLLUP, mengapa `GROUPING(kota)` lebih aman daripada `COALESCE(kota, 'TOTAL')`?", 'Bila ada data dengan kota NULL, COALESCE ikut melabelinya TOTAL. GROUPING bernilai 1 hanya untuk baris subtotal, jadi keduanya tidak tertukar.'],
    ),
  },

  'join-menggabungkan-tabel': {
    ringkasan: 'Semua jenis JOIN beserta jumlah baris yang dihasilkannya, kondisi ON vs WHERE, baris yang berlipat ganda, anti-join, rekonsiliasi dengan FULL JOIN, serta USING, join rentang, dan LATERAL.',
    durasi: '2 jam', level: 'Med',
    ganti: [[
      '-- MySQL tidak punya FULL OUTER JOIN; tirukan dengan UNION\nSELECT pl.nama, ps.id FROM pelanggan pl LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id\nUNION\nSELECT pl.nama, ps.id FROM pelanggan pl RIGHT JOIN pesanan ps ON ps.pelanggan_id = pl.id;',
      '-- MySQL tidak punya FULL OUTER JOIN; tirukan dengan UNION ALL\n-- (UNION biasa ikut membuang baris kembar yang sah, mis. dua pelanggan bernama sama)\nSELECT pl.nama, ps.id FROM pelanggan pl LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id\nUNION ALL\nSELECT pl.nama, ps.id FROM pelanggan pl RIGHT JOIN pesanan ps ON ps.pelanggan_id = pl.id\nWHERE  pl.id IS NULL;             -- hanya pesanan yang tidak punya pelanggan',
    ]],
    sisip: {
      'Gambaran Umum': [
        sub('Berapa baris yang dihasilkan?'),
        paragraph('Cara paling pasti memahami JOIN adalah menghitung barisnya. Di sini tabel kiri berisi A, A, B dan tabel kanan berisi A, A, A, C.'),
        ...contoh('join-jumlah-baris'),
        list(
          '**INNER 6**: 2 baris A di kiri x 3 baris A di kanan. B dan C tidak punya pasangan.',
          '**LEFT 7**: 6 ditambah B. **RIGHT 7**: 6 ditambah C.',
          '**FULL 8**: 6 ditambah B dan C.',
          '**CROSS 12**: 3 x 4, tanpa syarat.',
        ),
        callout('warn', 'Diagram Venn bisa menyesatkan', 'Buku sumber (halaman 3) menggambarkan INNER sebagai A ∩ B dan FULL sebagai A ∪ B. Gambaran itu hanya tepat bila kuncinya unik di kedua tabel. JOIN membentuk **pasangan** baris, jadi hasilnya bisa lebih banyak daripada tabel mana pun, seperti INNER 6 baris di atas.'),
      ],
      'LEFT JOIN': [
        sub('LEFT JOIN yang dibatalkan JOIN berikutnya'),
        paragraph('Satu `INNER JOIN` setelah `LEFT JOIN` membuang lagi baris tanpa pasangan, karena syarat `ON`-nya membandingkan NULL.'),
        ...contoh('join-left-lalu-inner'),
      ],
      'RIGHT JOIN & FULL OUTER JOIN': [
        sub('FULL JOIN untuk rekonsiliasi'),
        paragraph('Kegunaan utama FULL JOIN adalah membandingkan dua sumber yang seharusnya sama, misalnya mutasi internal dan file dari bank. Setiap referensi masuk ke salah satu dari empat status.'),
        ...contoh('join-rekonsiliasi'),
        paragraph('Versi yang lebih lengkap, termasuk transaksi dobel, ada di soal 20.2 pada [Practice 20: Integrasi Perbankan](#sql.sp-integrasi-bank).'),
      ],
      'Kenapa Hasil JOIN Berlipat Ganda': [
        sub('Dua tabel anak sekaligus'),
        paragraph('Pesanan 103 punya 3 baris barang dan 2 pembayaran. Bila digabung sekaligus, hasilnya 3 x 2 = 6 baris dan kedua totalnya salah: barang dihitung 2 kali, pembayaran 3 kali.'),
        ...contoh('join-fan-out'),
      ],
    },
    tambah: [
      heading('Bentuk JOIN Lainnya'),
      sub('USING dan NATURAL JOIN'),
      ...contoh('join-using-natural'),
      paragraph('Hindari `NATURAL JOIN` di kode aplikasi. Kolom baru yang kebetulan bernama sama, misalnya `created_at`, langsung ikut menjadi syarat penggabungan. Di contoh ini nama produk dibandingkan dengan nama kategori, sehingga hasilnya 0 baris.'),
      sub('JOIN dengan rentang'),
      paragraph('Syarat `ON` tidak harus berupa kesamaan. Pola rentang dipakai untuk tingkat komisi, tarif berjenjang, atau kurs yang berlaku pada tanggal tertentu.'),
      ...contoh('join-rentang'),
      paragraph('Pastikan rentangnya tidak tumpang tindih. Nilai yang masuk ke dua tingkat membuat barisnya dobel. PostgreSQL bisa menegakkannya dengan *exclusion constraint*.'),
      sub('LATERAL: subquery yang melihat baris kiri'),
      paragraph('Subquery biasa di `FROM` tidak bisa memakai kolom dari tabel di sebelah kirinya. `LATERAL` mengizinkannya, sehingga "N teratas per kelompok" bisa ditulis langsung dengan `LIMIT`.'),
      ...contoh('join-lateral'),
      list(
        'Paling cocok saat jumlah kelompoknya sedikit dan ada index pada `(kategori_id, harga DESC)`.',
        'Pakai `LEFT JOIN LATERAL (...) t ON TRUE` bila kategori tanpa produk harus tetap tampil.',
        'SQL Server dan Oracle 12c+ menulisnya `CROSS APPLY` dan `OUTER APPLY`. MySQL mendukung `LATERAL` sejak 8.0.14.',
      ),
      ...kuis(
        ['SQK-12', 'Kunci A muncul 2 kali di tabel kiri dan 3 kali di tabel kanan. Berapa baris INNER JOIN untuk A?', '6, yaitu 2 x 3. JOIN membentuk semua pasangan yang cocok, sehingga hasilnya bisa lebih banyak daripada tabel asalnya.'],
        ['SQK-13', 'Query `pelanggan LEFT JOIN pesanan ... JOIN detail_pesanan ...` kehilangan pelanggan yang belum pernah memesan. Mengapa?', 'Pada baris pelanggan itu `ps.id` bernilai NULL, sehingga syarat INNER JOIN ke detail tidak pernah terpenuhi. Lanjutkan dengan LEFT JOIN, atau kelompokkan INNER JOIN-nya di dalam kurung.'],
        ['SQK-14', 'Total pembayaran membengkak setelah query digabung juga dengan tabel barang. Apa sebabnya, dan bagaimana memperbaikinya?', 'Dua tabel anak saling mengalikan baris. Ringkas masing-masing menjadi satu baris per pesanan di CTE atau subquery, baru gabungkan. DISTINCT tidak memperbaiki totalnya.'],
      ),
    ],
  },

  'set-operator-union-intersect-except': {
    ringkasan: 'UNION, INTERSECT, dan EXCEPT beserta varian ALL, prioritas operator, perlakuan NULL, dan cara membuktikan bahwa dua query menghasilkan data yang sama.',
    durasi: '45 menit', level: 'Med',
    tambah: [
      heading('Varian ALL: Jumlah Kemunculan Ikut Dihitung'),
      paragraph('Nilai 1 muncul 3 kali di a dan 2 kali di b. `INTERSECT ALL` mengambil jumlah yang terkecil (2), sedangkan `EXCEPT ALL` mengurangkannya (3 - 2 = 1).'),
      ...contoh('set-all-multiset'),
      paragraph('`INTERSECT ALL` dan `EXCEPT ALL` ada di PostgreSQL dan MySQL 8.0.31+. SQL Server dan SQLite hanya punya bentuk tanpa ALL.'),
      heading('Prioritas INTERSECT'),
      paragraph('Menurut standar, `INTERSECT` dikerjakan sebelum `UNION` dan `EXCEPT`, seperti perkalian sebelum penjumlahan. Oracle mengerjakannya dari kiri ke kanan. Tulis kurung agar hasilnya sama di mana pun.'),
      ...contoh('set-prioritas'),
      heading('NULL Dianggap Sama'),
      ...contoh('set-null-sama'),
      paragraph('Karena itu `EXCEPT` bisa membandingkan tabel yang memuat NULL, sedangkan JOIN dengan `=` melewatkan baris itu.'),
      heading('Membuktikan Dua Query Setara'),
      paragraph('Saat menulis ulang query agar lebih cepat, pastikan hasilnya tidak berubah: selisih **dua arah** harus 0 baris. Pakai `EXCEPT ALL`, karena `EXCEPT` biasa tidak melihat perbedaan jumlah duplikat.'),
      ...contoh('set-bandingkan-query'),
      ...kuis(
        ['SQK-15', 'Tabel a berisi 1, 1, 1 dan tabel b berisi 1. Apa hasil `a EXCEPT b` dan `a EXCEPT ALL b`?', '`EXCEPT` menghasilkan 0 baris, karena 1 ada di b. `EXCEPT ALL` menghasilkan dua baris berisi 1, karena 3 - 1 = 2.'],
        ['SQK-16', 'Mengapa memeriksa `lama EXCEPT baru` saja belum membuktikan bahwa kedua query sama?', 'Pemeriksaan itu hanya menemukan baris yang hilang. Baris tambahan di hasil baru tidak terlihat. Periksa dua arah, dan pakai ALL agar beda jumlah duplikat ikut terdeteksi.'],
      ),
    ],
  },
};
