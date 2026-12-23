import { callout, heading, paragraph, table } from './lesson-kit';
import { contoh, contohLipat, duaSesi, jejak, kuis, list, siapkanSesi, sub, type Suntingan, versiDuaSesi } from './sql-pendalaman-kit';

/* Pendalaman modul teori SQL, bagian 2: subquery sampai transaksi, peta belajar, dan lampiran. */

export const pendalamanLanjut: Record<string, Suntingan> = {
  subquery: {
    ringkasan: 'Subquery skalar, daftar, terkorelasi, dan derived table; perilaku saat hasilnya kosong atau lebih dari satu baris; ANY/ALL; UPDATE dari tabel lain; serta fakta tentang IN, EXISTS, dan NOT IN dengan NULL.',
    durasi: '60 menit', level: 'Med',
    ganti: [
      ['sehingga ia dievaluasi ulang untuk setiap baris.', 'sehingga secara logis ia dihitung ulang untuk setiap baris.'],
      ['EXISTS — berhenti di kecocokan pertama', 'IN atau EXISTS — keduanya berhenti di kecocokan pertama (semi join)'],
    ],
    sisip: {
      'Subquery Skalar (menghasilkan satu nilai)': [
        sub('Nol baris dan lebih dari satu baris'),
        paragraph('Subquery skalar yang kosong menjadi NULL. Yang mengembalikan lebih dari satu baris memicu error, dan error itu baru muncul saat datanya bertambah, jadi mudah lolos dari pengujian.'),
        ...contoh('subquery-skalar'),
        paragraph('Jangan menambalnya dengan `LIMIT 1` tanpa `ORDER BY`. Error-nya hilang, tetapi nilai yang terpilih sembarang.'),
      ],
      'Subquery Daftar (IN)': [
        sub('ANY dan ALL'),
        paragraph('`= ANY (...)` sama dengan `IN`, dan `<> ALL (...)` sama dengan `NOT IN`. Dengan `>`, `ANY` berarti lebih besar dari nilai terkecil, sedangkan `ALL` berarti lebih besar dari semua nilai.'),
        ...contoh('subquery-any-all'),
        paragraph('Bila subquery-nya kosong, `> ALL` meloloskan semua baris. Bila itu tidak diinginkan, bandingkan dengan `(SELECT MAX(...))`: hasilnya NULL saat kosong, sehingga tidak ada baris yang lolos.'),
      ],
      'Subquery Terkorelasi': [
        sub('UPDATE dari tabel lain'),
        paragraph('Tanpa syarat `EXISTS`, baris yang tidak punya pasangan ikut diisi NULL. Di contoh ini constraint `NOT NULL` menyelamatkan datanya. Pada kolom yang boleh NULL, nilai lama hilang tanpa error.'),
        ...contoh('subquery-update-terkorelasi'),
        paragraph('`UPDATE ... FROM` di PostgreSQL dan SQL Server, serta `UPDATE ... JOIN` di MySQL, hanya menyentuh baris yang punya pasangan.'),
      ],
      'EXISTS vs IN': [
        callout('warn', 'Koreksi: EXISTS tidak otomatis lebih cepat daripada IN', 'Buku sumber (halaman 4, 8, dan 11) menyarankan EXISTS untuk data besar karena "berhenti di kecocokan pertama". Di PostgreSQL dan MySQL 8.0, keduanya diubah menjadi *semi join*, jadi sama-sama berhenti di kecocokan pertama. Rencana eksekusinya ada di soal 11.6 pada [Practice 11–12](#sql.sp-optimasi-query). Pilih yang paling mudah dibaca.'),
        sub('NOT IN dan NULL'),
        paragraph('Yang benar-benar berbeda adalah bentuk negatifnya. Tabel impor di bawah memuat pelanggan 1, 2, dan satu NULL, jadi pelanggan yang belum diimpor seharusnya 4 orang.'),
        ...contoh('subquery-not-in-null'),
      ],
    },
    tambah: kuis(
      ['SQK-17', '`harga > ALL (SELECT ...)` meloloskan semua produk, padahal subquery-nya tidak mengembalikan baris. Mengapa?', 'Tidak ada satu nilai pun yang dilanggar, sehingga ALL pada himpunan kosong bernilai TRUE. ANY pada himpunan kosong bernilai FALSE.'],
      ['SQK-18', 'Kapan memilih IN, EXISTS, dan NOT EXISTS?', 'IN dan EXISTS setara di PostgreSQL dan MySQL 8.0, jadi pilih yang lebih terbaca. Untuk "yang tidak punya pasangan", pakai NOT EXISTS, karena NOT IN mengembalikan 0 baris bila subquery memuat NULL.'],
    ),
  },

  'cte-with-recursive-cte': {
    ringkasan: 'CTE untuk memecah query menjadi langkah bernama, CTE yang mengubah data, MATERIALIZED, lalu recursive CTE untuk deret tanggal, hierarki, jumlah bawahan, dan deteksi lingkaran.',
    durasi: '75 menit', level: 'Med',
    ganti: [
      [
        "    SELECT tgl + INTERVAL '1 day' FROM deret WHERE tgl < DATE '2025-12-31'",
        "    SELECT (tgl + INTERVAL '1 day')::date FROM deret WHERE tgl < DATE '2025-12-31'",
      ],
      [
        'pertimbangkan menyimpan jalur yang sudah dilalui untuk mendeteksi lingkaran.',
        'simpan jalur yang sudah dilalui untuk mendeteksi lingkaran. PostgreSQL 14+ dan Oracle punya klausa CYCLE untuk itu.',
      ],
    ],
    sisip: {
      'CTE Dasar': [
        sub('CTE yang mengubah data'),
        paragraph('Di PostgreSQL, `INSERT`, `UPDATE`, dan `DELETE` boleh ditulis di dalam CTE, lalu hasil `RETURNING`-nya dipakai bagian berikutnya. Ini cocok untuk memindahkan baris ke arsip dalam satu perintah.'),
        ...contoh('cte-pindah-arsip'),
        callout('info', 'Semua bagian membaca data yang sama', 'Bagian-bagian di dalam satu `WITH` berjalan terhadap keadaan data yang sama dan tidak melihat perubahan satu sama lain. Data hanya berpindah antar-bagian lewat `RETURNING`. Bila satu bagian gagal, semuanya batal.'),
        sub('Digabung atau dihitung terpisah'),
        paragraph('Sejak PostgreSQL 12, CTE yang dirujuk satu kali digabung ke query luar, sehingga filter luar bisa mencapai index. CTE yang dirujuk lebih dari sekali dihitung sekali lalu disimpan. `MATERIALIZED` dan `NOT MATERIALIZED` mengubah pilihan itu.'),
        ...contoh('cte-materialized'),
      ],
      'Recursive CTE': [
        sub('Tipe kolom harus sama'),
        ...contoh('cte-deret-tanggal'),
        paragraph('PostgreSQL menentukan tipe kolom dari bagian awal, sedangkan `DATE + INTERVAL` menghasilkan `TIMESTAMP`. Untuk deret sederhana, `generate_series()` lebih singkat.'),
        sub('Pohon yang rapi dan jumlah bawahan'),
        paragraph('`ORDER BY level` mencampur bawahan dari atasan yang berbeda. Simpan jalurnya, lalu urutkan menurut jalur itu.'),
        ...contoh('cte-hierarki-jalur'),
        sub('Mendeteksi lingkaran'),
        ...contoh('cte-siklus'),
        paragraph('Baris dengan `berputar = true` menunjukkan titik data yang salah. MySQL dan SQL Server tidak punya `CYCLE`; simpan jalurnya sendiri, lalu tolak `id` yang sudah ada di dalamnya.'),
      ],
    },
    tambah: kuis(
      ['SQK-19', "Di recursive CTE, bagian awal berisi `DATE '2025-01-01'` dan bagian rekursif berisi `tgl + INTERVAL '1 day'`. Mengapa PostgreSQL menolaknya?", "Bagian awal bertipe DATE, sedangkan DATE + INTERVAL bertipe TIMESTAMP. Tipe kolom kedua bagian harus sama, jadi tulis `(tgl + INTERVAL '1 day')::date`."],
      ['SQK-20', 'Satu bagian `WITH` menghapus baris, bagian lain membaca tabel yang sama. Apakah bagian kedua masih melihat baris itu?', 'Ya. Semua bagian membaca keadaan data yang sama, sebelum perubahan. Untuk memakai baris yang dihapus di bagian lain, teruskan lewat RETURNING.'],
    ),
  },

  'window-function': {
    ringkasan: 'OVER, PARTITION BY, fungsi peringkat, top-N per kelompok, penghapusan duplikat, LAG/LEAD, periode yang bolong, serta frame ROWS, RANGE, dan GROUPS untuk saldo berjalan dan rata-rata bergerak.',
    durasi: '2,5 jam', level: 'Med',
    ganti: [[
      'Membagi baris ke dalam n kelompok berukuran sama',
      'Membagi baris ke dalam n kelompok yang ukurannya berselisih paling banyak 1; sisanya masuk ke kelompok awal',
    ]],
    sisip: {
      'Bentuk Dasar & OVER': [
        sub('Yang ditolak database'),
        ...contoh('window-ditolak'),
        paragraph('Window function dihitung di tahap SELECT, jadi bungkus dulu dengan CTE atau subquery sebelum menyaringnya. Snowflake, BigQuery, Databricks, dan DuckDB punya klausa `QUALIFY` untuk itu; PostgreSQL, MySQL, dan SQL Server tidak.'),
      ],
      'Fungsi Peringkat': [
        sub('Posisi relatif: NTILE, PERCENT_RANK, CUME_DIST'),
        ...contoh('window-ntile-persentil'),
        list(
          '`NTILE(3)` membagi 8 baris menjadi 3, 3, dan 2.',
          '`PERCENT_RANK` = (peringkat - 1) / (jumlah baris - 1), jadi selalu mulai dari 0.',
          '`CUME_DIST` = bagian baris yang posisinya sama atau lebih awal, jadi selalu berakhir di 1.',
        ),
        sub('Menghapus duplikat'),
        paragraph('Beri nomor pada setiap kelompok baris kembar, lalu sisakan nomor 1.'),
        ...contoh('window-hapus-duplikat'),
        paragraph('`ctid` berubah setiap kali baris diperbarui, jadi jangan menyimpannya. Setelah datanya bersih, pasang constraint `UNIQUE` agar duplikat tidak masuk lagi.'),
      ],
      'LAG & LEAD: Membandingkan dengan Baris Lain': [
        sub('Jarak dan nilai bawaan'),
        paragraph('`LAG(nilai, 4)` mundur empat baris. Pada data kuartalan, itu berarti kuartal yang sama tahun lalu. Argumen ketiga mengisi baris yang tidak punya pendahulu.'),
        ...contoh('window-lag-offset'),
        sub('Bulan yang bolong'),
        paragraph('`LAG` mundur satu **baris**, bukan satu bulan. Bila ada bulan tanpa transaksi, pertumbuhannya dihitung terhadap bulan yang salah.'),
        ...contoh('window-bulan-bolong'),
        contohLipat('Pola: melanjutkan nilai terakhir yang diketahui (kurs di hari libur)', 'window-isi-nilai-kosong'),
        contohLipat('Pola: membagi aktivitas menjadi sesi (jeda lebih dari 30 menit)', 'window-sesi', 'Caranya: tandai awal setiap sesi dengan 1, lalu jumlahkan tandanya secara berjalan untuk mendapat nomor sesi. Pola yang sama dipakai untuk semua soal *gaps and islands*.'),
      ],
      'Frame: Total Berjalan & Rata-Rata Bergerak': [
        sub('Saldo berjalan pada tanggal yang sama'),
        paragraph('Frame bawaan (`RANGE`) memperlakukan baris seri sebagai satu kelompok. Mutasi 2 dan 3 terjadi di tanggal yang sama, sehingga keduanya langsung menampilkan saldo 120. Saldo yang benar setelah mutasi 2 adalah 150.'),
        ...contoh('window-saldo-frame-seri'),
        sub('ROWS, GROUPS, dan RANGE'),
        ...contoh('window-rows-range-groups'),
        list(
          '`ROWS 1 PRECEDING`: satu **baris** sebelumnya.',
          '`GROUPS 1 PRECEDING`: satu **kelompok nilai seri** sebelumnya.',
          '`RANGE 1 PRECEDING`: semua baris yang **nilainya** berselisih paling banyak 1. Hari ke-4 tidak punya hari ke-3, jadi hasilnya hanya 40.',
          'MySQL belum mendukung `GROUPS`. SQL Server hanya menerima `RANGE` dengan `UNBOUNDED` atau `CURRENT ROW`.',
        ),
        sub('Rata-rata 3 baris bukan rata-rata 3 hari'),
        paragraph('Buku sumber (halaman 6) menamai `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` sebagai "3-day moving avg". Itu hanya benar bila setiap hari punya tepat satu baris. Di contoh ini, nilai 8 Maret ikut dirata-rata dengan 2 dan 3 Maret.'),
        ...contoh('window-rata-bergerak-hari-bolong'),
        sub('FIRST_VALUE, NTH_VALUE, dan LAST_VALUE'),
        paragraph('Frame-nya harus sampai `UNBOUNDED FOLLOWING`. Dengan frame bawaan, `LAST_VALUE` hanya melihat sampai baris itu sendiri. Klausa `WINDOW` memberi nama pada jendela agar tidak ditulis berulang.'),
        ...contoh('window-nth-value'),
      ],
    },
    tambah: kuis(
      ['SQK-21', '10 baris dibagi dengan `NTILE(4)`. Berapa isi setiap kelompok?', '3, 3, 2, dan 2. Sisa baris dibagikan ke kelompok awal, jadi ukurannya berselisih paling banyak 1.'],
      ['SQK-22', 'Saldo berjalan ditulis `SUM(nominal) OVER (ORDER BY tanggal)`. Mengapa dua mutasi di hari yang sama menampilkan saldo yang sama?', 'Frame bawaannya RANGE sampai baris saat ini, dan baris bertanggal sama dianggap satu kelompok. Tambahkan kolom unik dan frame baris: `ORDER BY tanggal, id ROWS UNBOUNDED PRECEDING`.'],
      ['SQK-23', 'Pertumbuhan bulanan dihitung dengan LAG, tetapi Mei dan Juni tidak punya transaksi. Apa yang salah, dan bagaimana memperbaikinya?', 'Juli dibandingkan dengan April. Buat deret bulan yang lengkap, LEFT JOIN ke datanya, isi yang kosong dengan 0, baru pakai LAG.'],
      ['SQK-24', 'Kapan `ROWS 6 PRECEDING` bukan rata-rata 7 hari?', "Saat ada hari tanpa baris, atau lebih dari satu baris per hari. Lengkapi dulu kalendernya, atau pakai `RANGE INTERVAL '6 days' PRECEDING`."],
    ),
  },

  'view-tabel-sementara': {
    ringkasan: 'View, materialized view beserta cara menyegarkannya tanpa mengunci pembaca, dan tabel sementara: apa yang disimpan, kapan datanya terkini, dan kapan memakainya.',
    durasi: '45 menit', level: 'Med',
    ganti: [[
      'REFRESH MATERIALIZED VIEW mv_penjualan_bulanan;\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_penjualan_bulanan;  -- tanpa mengunci pembacaan',
      'REFRESH MATERIALIZED VIEW mv_penjualan_bulanan;               -- pembaca menunggu sampai selesai\n\nCREATE UNIQUE INDEX uq_mv_bulan ON mv_penjualan_bulanan (bulan);  -- syarat CONCURRENTLY\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_penjualan_bulanan;  -- tanpa mengunci pembacaan',
    ]],
    sisip: {
      'Materialized View': [
        sub('Kunci saat menyegarkan'),
        paragraph('`REFRESH` biasa mengunci view sepenuhnya: pembaca ikut menunggu sampai selesai. `CONCURRENTLY` membiarkan pembaca tetap jalan, tetapi butuh unique index tanpa `WHERE`, dan bisa lebih lambat bila banyak baris berubah.'),
        ...contoh('view-refresh-concurrently'),
        paragraph('Tampilkan waktu refresh terakhir di laporannya, supaya pembaca tahu seberapa baru datanya.'),
      ],
    },
    tambah: kuis(
      ['SQK-25', 'Dasbor berhenti merespons setiap kali materialized view disegarkan. Apa sebabnya, dan apa solusinya di PostgreSQL?', '`REFRESH` biasa mengunci view dari pembaca sampai selesai. Buat unique index pada view itu, lalu pakai `REFRESH MATERIALIZED VIEW CONCURRENTLY`.'],
    ),
  },

  'desain-database-normalisasi': {
    ringkasan: 'Anomali yang dicegah normalisasi, uji yang tepat untuk 2NF, 3NF, dan BCNF, contoh UNF ke 3NF yang terbukti tidak kehilangan data, relasi 1-1 dan N-N yang ditegakkan constraint, serta kapan denormalisasi masuk akal.',
    durasi: '90 menit', level: 'Med',
    sisip: {
      'Masalah yang Dipecahkan Normalisasi': [
        sub('Tiga anomali pada satu tabel rekening'),
        paragraph('Tabel ini menyimpan fakta tentang rekening, nasabah, dan cabang sekaligus. Ketiga anomali muncul hanya dari operasi sehari-hari.'),
        ...contoh('desain-anomali'),
      ],
      'Bentuk Normal 1 sampai 3': [
        sub('Istilah yang dipakai'),
        table(['Istilah', 'Arti', 'Contoh pada slip pembelian'], [
          ['*Functional dependency* (FD) `X -> Y`', 'Satu nilai X selalu berpasangan dengan satu nilai Y', '`cif -> nama`'],
          ['Kunci kandidat', 'Himpunan kolom terkecil yang menentukan semua kolom lain', '`(no_slip, kode_produk)`'],
          ['Kolom prime', 'Kolom yang menjadi bagian salah satu kunci kandidat', '`no_slip`, `kode_produk`'],
          ['Ketergantungan parsial', 'Kolom bukan prime bergantung pada **sebagian** kunci kandidat', '`kode_produk -> nama_produk`'],
          ['Ketergantungan transitif', 'Kolom bukan prime bergantung pada kolom yang bukan kunci', '`no_slip -> cif -> nama`'],
        ]),
        sub('Uji yang tepat'),
        table(['Bentuk', 'Dilanggar oleh FD `X -> A` bila', 'Catatan'], [
          ['2NF', 'A bukan prime, dan X adalah sebagian dari kunci kandidat', 'Hanya mungkin terjadi bila ada kunci kandidat gabungan'],
          ['3NF', 'A bukan prime, dan X bukan superkey', 'Mencakup semua pelanggaran 2NF'],
          ['BCNF', 'X bukan superkey', 'Berlaku juga bila A prime'],
        ]),
        callout('warn', 'Koreksi: mencari rantai saja tidak cukup', 'Buku sumber (halaman 17) menguji 3NF dengan mencari rantai `X -> Y -> Z` yang Y dan Z-nya bukan prime. Uji itu melewatkan penentu yang sebagian kolomnya prime. Contoh: kunci `(A, B)` dengan FD `(B, C) -> D`. FD ini melanggar 3NF, dan uji di tabel atas menangkapnya.'),
        sub('Dari UNF ke 3NF, dengan bukti'),
        paragraph('Satu slip pembelian produk investasi mencatat beberapa produk dalam satu sel. Setiap langkah mengeluarkan satu jenis ketergantungan. Query terakhir membuktikan bahwa tidak ada data yang bertambah atau hilang.'),
        ...contoh('desain-unf-ke-3nf'),
        jejak('slip-bentuk', 'Bentuk normal slip dihitung dari FD-nya (tanpa kolom harga dan cabang)'),
        paragraph('Cara menemukan kunci kandidat dari FD dibahas di [Functional Dependency & Kunci Kandidat](#sql.sql-fd-kunci-kandidat). Bentuk di atas 3NF dibahas di [BCNF, 4NF & 5NF](#sql.sql-bcnf-4nf-5nf).'),
      ],
      'Relasi Antar Tabel': [
        sub('Relasi yang ditegakkan database'),
        paragraph('Relasi di diagram baru berlaku setelah constraint-nya dipasang. Di contoh ini rekening bersama boleh punya banyak pemilik, tetapi hanya satu pemilik utama.'),
        ...contoh('desain-relasi-ditegakkan'),
      ],
      'Denormalisasi: Kapan Sengaja Melanggar Aturan': [
        paragraph('Sebelum menduplikasi data, coba dulu cara yang tidak menambah pekerjaan sinkronisasi: index yang cocok, kolom terhitung (`GENERATED ALWAYS AS (...) STORED`), atau materialized view.'),
      ],
    },
    tambah: kuis(
      ['SQK-26', 'Tabel `(no_slip, kode_produk, nama_produk, unit)` berkunci `(no_slip, kode_produk)`. Bentuk normal mana yang dilanggar `kode_produk -> nama_produk`, dan apa perbaikannya?', '2NF, karena `nama_produk` bergantung pada sebagian kunci. Pindahkan ke tabel `produk (kode_produk, nama_produk)`.'],
      ['SQK-27', 'Semua kunci kandidat sebuah tabel terdiri dari satu kolom. Apa artinya untuk 2NF dan 3NF?', 'Tabel itu otomatis memenuhi 2NF, karena tidak ada "sebagian kunci". 3NF tetap harus diperiksa: `cif -> nama` di tabel rekening masih melanggarnya.'],
      ['SQK-28', 'Rekening bersama boleh punya banyak pemilik, tetapi hanya satu pemilik utama. Bagaimana menegakkannya di PostgreSQL?', "Pakai unique index parsial: `CREATE UNIQUE INDEX ... ON pemilik_rekening (no_rekening) WHERE peran = 'utama'`. Pengecekan di aplikasi saja bisa meloloskan dua permintaan yang datang bersamaan."],
    ),
  },

  'index-optimasi-query': {
    ringkasan: 'Cara kerja B-Tree, selektivitas dan korelasi, urutan kolom pada index gabungan, skip scan, biaya tulis, LIKE dan kolasi, tipe data yang tidak cocok, serta dasar membaca rencana eksekusi.',
    durasi: '2,5 jam', level: 'Med',
    ganti: [
      ['-- TIDAK DIPAKAI (melompati kolom pertama):', '-- TIDAK EFISIEN (melompati kolom pertama; lihat skip scan di bawah):'],
      [
        'Index gabungan hanya bisa dipakai bila kondisi query mencakup kolom pertamanya, lalu berlanjut berurutan.',
        'Index gabungan bekerja paling baik bila kondisi query mencakup kolom pertamanya, lalu berlanjut berurutan. Tanpa kolom pertama, seluruh index atau tabel harus dibaca, kecuali database bisa melompat per nilai kolom pertama (skip scan).',
      ],
      [
        '-- SALAH: tipe data tidak cocok sehingga terjadi konversi diam-diam\nWHERE id_teks = 12345                     -- kolom VARCHAR dibandingkan angka',
        '-- SALAH: tipe data tidak cocok (kolom VARCHAR dibandingkan angka)\nWHERE id_teks = 12345                     -- MySQL mengonversi kolomnya; PostgreSQL menolak (42883)',
      ],
    ],
    sisip: {
      'Cara Kerja & Jenis Index': [
        sub('Empat halaman, bukan tiga ribu'),
        paragraph('Database membaca tabel per halaman (8 kB di PostgreSQL). Mencari satu pesanan di antara 200.000 baris lewat B-Tree cukup membaca 4 halaman: akar, cabang, daun, lalu halaman tabelnya. Tanpa index, 3.077 halaman dibaca untuk menemukan 2 baris.'),
        ...contoh('index-empat-halaman'),
        sub('Clustered dan non-clustered'),
        table(['Database', 'Tempat baris disimpan', 'Akibatnya'], [
          ['MySQL/InnoDB dan SQL Server (bawaan)', 'Di daun *clustered index*, biasanya primary key. Index lain menyimpan nilai kunci itu sebagai penunjuk', 'Rentang primary key cepat dibaca. Kunci acak seperti UUIDv4 memperlambat sisipan'],
          ['PostgreSQL dan Oracle (bawaan)', 'Di *heap* yang terpisah dari semua index', 'Tidak ada clustered index. `CLUSTER` di PostgreSQL mengurutkan tabel satu kali; baris baru tidak mengikuti urutan itu'],
        ]),
        paragraph('Buku sumber (halaman 9) menganjurkan clustered index untuk "kolom berselektivitas tinggi dan query rentang". Yang menentukan adalah bagian keduanya: tabel hanya bisa disimpan menurut satu urutan, jadi pilih urutan yang paling sering dibaca sebagai rentang.'),
        sub('Selektivitas: lihat sebaran nilainya'),
        paragraph('Buku sumber menghitung selektivitas sebagai jumlah nilai berbeda dibagi jumlah baris, lalu menyarankan kolom seperti `status` tidak diberi index. Planner memakai frekuensi **setiap nilai**. Kolom yang sama bisa cocok untuk `Cancelled` (2%) dan tidak cocok untuk `Delivered` (60%).'),
        ...contoh('index-selektivitas'),
        paragraph('Perhatikan `Heap Blocks: exact=3077` pada `Cancelled`. Barisnya tersebar di semua halaman, jadi index itu hampir tidak menghemat bacaan. Index parsial yang memuat kolom yang dibutuhkan lebih menolong di kasus ini.'),
        sub('Korelasi: apakah barisnya bersebelahan?'),
        paragraph('Dua query di bawah sama-sama mengambil 3.828 baris lewat index. Yang pertama membaca 73 halaman, yang kedua 2.788, karena tanggalnya tersebar di seluruh tabel. Setelah tabel diurutkan ulang menurut tanggal, query kedua turun menjadi 65 halaman.'),
        contohLipat('Bukti: 73, 2.788, lalu 65 halaman untuk jumlah baris yang sama', 'index-korelasi', '`CLUSTER` mengunci tabel sepenuhnya selama berjalan, jadi jangan menjalankannya di jam sibuk.'),
      ],
      'Aturan Urutan Kolom pada Index Gabungan': [
        sub('Kesetaraan di depan, rentang di belakang'),
        paragraph('Query `status = ... AND order_date >= ...` dijalankan dengan tiga rancangan. Dua index terpisah membaca 1.059 halaman, `(order_date, status)` 50 halaman, dan `(status, order_date)` hanya 6 halaman.'),
        contohLipat('Rencana eksekusi ketiga rancangan index', 'index-gabungan-dan-urutan'),
        sub('Skip scan: query tanpa kolom pertama'),
        paragraph('PostgreSQL 18+ bisa melompati kolom depan yang nilainya sedikit. Dengan 4 nilai `status`, ia membaca 35 halaman. Dengan 100.000 nilai `amount`, ia tetap membaca seluruh index, yaitu 779 halaman.'),
        ...contoh('index-skip-scan'),
        paragraph('`Index Searches: 8` berarti index ditelusuri delapan kali, bukan sekali. MySQL punya skip scan sejak 8.0.13 dengan syarat lebih ketat: satu tabel, semua kolom yang dibutuhkan ada di index, dan tanpa `GROUP BY` atau `DISTINCT`. Untuk query yang sering dijalankan, tetap buat index yang diawali kolomnya sendiri.'),
      ],
      'Harga yang Dibayar Index': [
        sub('Biaya tulis yang terukur'),
        paragraph('Menyisipkan 1.000 baris menghasilkan 2.002 catatan WAL bila tabelnya hanya punya primary key, dan 5.073 catatan setelah ditambah tiga index. WAL inilah yang dikirim ke replika dan disimpan untuk backup.'),
        contohLipat('Bukti: catatan WAL untuk 1.000 sisipan', 'index-biaya-tulis'),
        sub('UPDATE yang tidak menyentuh index (HOT)'),
        paragraph('`UPDATE` di PostgreSQL menulis versi baru dari barisnya. Bila tidak ada kolom ber-index yang berubah dan halamannya masih punya ruang, index tidak perlu disentuh (*heap-only tuple*). Memberi index pada kolom yang sering berubah menghilangkan keuntungan ini.'),
        contohLipat('Bukti: 1.000 dari 1.000 UPDATE berjenis HOT, lalu 0 dari 1.000', 'index-hot-update'),
        sub('Mencari index yang tidak terpakai'),
        paragraph('Query PostgreSQL-nya ada di soal 9.8 pada [Practice 8–10](#sql.sp-performa-index-plan). Query SQL Server di buku sumber (halaman 9) perlu dua perbaikan:'),
        list(
          '`sys.dm_db_index_usage_stats` tidak punya kolom `name`. Ambil namanya dari `sys.indexes` lewat `object_id` dan `index_id`.',
          'Index yang belum pernah dipakai tidak punya baris di view itu. Mulai dari `sys.indexes`, lalu `LEFT JOIN` ke view statistiknya.',
        ),
        paragraph('Angka di SQL Server kembali ke nol setiap server dimulai ulang. Sebelum menghapus index, pastikan masa pengamatannya mencakup laporan akhir bulan, dan periksa juga replika baca.'),
      ],
      'Kebiasaan yang Mematikan Index': [
        sub('LIKE berawalan dan kolasi'),
        paragraph("Banyak database PostgreSQL memakai kolasi bahasa seperti `en_US.UTF-8`. Di sana index biasa tidak dipakai untuk `LIKE 'Kopi%'`, karena urutan menurut bahasa berbeda dengan urutan per karakter. Tambahkan index dengan `text_pattern_ops`."),
        contohLipat('Bukti: kolasi C, kolasi ICU, dan text_pattern_ops', 'index-like-dan-kolasi'),
        sub('Angka yang tipenya berbeda'),
        paragraph('Yang sering lolos di PostgreSQL adalah kolom `INT` yang dibandingkan dengan nilai `NUMERIC`. Satu parameter `BigDecimal` dari Java sudah cukup untuk membuat index tidak terpakai.'),
        ...contoh('index-tipe-tidak-cocok'),
      ],
    },
    tambah: [
      paragraph('Lanjutannya: [EXPLAIN & Biaya Query](#sql.sql-explain-biaya-query) untuk membaca rencana secara rinci, lalu [Optimasi JOIN & Query](#sql.sql-optimasi-join-query).'),
      ...kuis(
        ['SQK-29', 'Kolom `status` hanya punya 4 nilai. Apakah index padanya pasti sia-sia?', 'Tidak. Yang menentukan adalah frekuensi nilai yang dicari. Nilai langka (2% baris) bisa memakai index, nilai mayoritas (60%) tidak. Untuk nilai langka, index parsial sering paling hemat.'],
        ['SQK-30', 'Query menyaring `status = ?` dan `order_date >= ?`. Index mana yang lebih baik: `(order_date, status)` atau `(status, order_date)`?', '`(status, order_date)`. Dengan kolom kesetaraan di depan, semua entri yang cocok bersebelahan. Di lab: 6 halaman, dibanding 50 halaman bila rentangnya di depan.'],
        ['SQK-31', 'Dua query mengambil jumlah baris yang sama lewat index, tetapi yang satu membaca hampir 40 kali lebih banyak halaman. Apa penjelasannya?', 'Korelasi antara urutan index dan urutan fisik tabel. Baris yang bersebelahan muat di sedikit halaman, sedangkan baris yang tersebar butuh hampir satu halaman per baris.'],
        ['SQK-32', 'Di PostgreSQL, kolom `id INT` dibandingkan dengan parameter `BigDecimal`, dan query menjadi Seq Scan. Mengapa?', 'Nilai NUMERIC membuat kolomnya yang dikonversi (`id::numeric = ...`), sehingga index pada `id` tidak cocok. Kirim parameter bertipe integer atau long.'],
      ),
    ],
  },

  'transaksi-konkurensi': {
    ringkasan: 'ACID, SAVEPOINT, lost update, write skew, dan isolation level yang direkam dari dua sesi PostgreSQL sungguhan, lalu locking, antrean dengan SKIP LOCKED, deadlock, batas waktu, dan idempotency.',
    durasi: '2,5 jam', level: 'Med',
    ganti: [
      [
        'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;\nBEGIN;\n  ...\nCOMMIT;',
        '-- PostgreSQL: tentukan saat membuka transaksi\nBEGIN ISOLATION LEVEL REPEATABLE READ;\n  ...\nCOMMIT;\n\n-- MySQL: SET TRANSACTION dijalankan SEBELUM transaksi dibuka\nSET TRANSACTION ISOLATION LEVEL REPEATABLE READ;\nSTART TRANSACTION;\n  ...\nCOMMIT;',
      ],
      [
        'jadi perilakunya lebih ketat dari yang tertulis di standar.',
        'jadi perilakunya lebih ketat dari yang tertulis di standar. PostgreSQL mencegah phantom sepenuhnya di level ini, dan di PostgreSQL READ UNCOMMITTED berperilaku sama dengan READ COMMITTED.',
      ],
      ['Keduanya menunggu selamanya.', 'Tanpa campur tangan database, keduanya menunggu selamanya.'],
    ],
    sisip: {
      'COMMIT, ROLLBACK, SAVEPOINT': [
        sub('Setelah satu perintah gagal'),
        paragraph('Di PostgreSQL, satu error membuat seluruh transaksi berstatus gagal. Perintah berikutnya ditolak, dan `COMMIT` pada transaksi yang gagal sebenarnya membatalkan semuanya. Di contoh ini penyebabnya `statement_timeout`; saldonya tetap 1.000.'),
        ...duaSesi('batas-waktu'),
        paragraph('MySQL berbeda: kebanyakan error hanya membatalkan perintah yang gagal, dan transaksinya tetap terbuka. Kode yang mengandalkan perilaku itu rusak saat dipindah ke PostgreSQL. Pakai `SAVEPOINT` bila satu langkah memang boleh gagal.'),
      ],
      'Anomali Konkurensi & Isolation Level': [
        paragraph(`Tabel-tabel berikut adalah rekaman dua sesi yang berjalan bersamaan di PostgreSQL ${versiDuaSesi}. Baca dari atas ke bawah sesuai urutan waktu. Tanda ⏳ berarti perintah itu tertahan kunci milik sesi lain.`),
        paragraph('Untuk mencobanya sendiri, buka dua jendela `psql` ke database latihan, jalankan perintah di bawah, lalu ikuti urutan langkahnya. Kembalikan saldonya ke 1.000 sebelum mencoba skenario berikutnya.'),
        siapkanSesi('write-skew'),
        sub('Lost update: perubahan yang tertimpa'),
        paragraph('Dua proses membaca saldo 1.000, menghitung di aplikasi, lalu menulis hasilnya. A menarik 100 dan B menarik 200, jadi saldo akhirnya seharusnya 700. Yang terjadi 800: penarikan A hilang tanpa error.'),
        ...duaSesi('lost-update'),
        sub('Tiga cara mencegah lost update'),
        paragraph('**1. Hitung di dalam `UPDATE`.** B menunggu, lalu menghitung dari nilai terbaru. Ini pilihan pertama bila perhitungannya sederhana. Periksa jumlah baris yang berubah: 0 baris berarti saldonya tidak cukup.'),
        ...duaSesi('update-atomik'),
        paragraph('**2. `SELECT ... FOR UPDATE`.** Untuk logika yang harus dihitung di aplikasi. B menunggu saat membaca, lalu mendapat 900, bukan 1.000.'),
        ...duaSesi('select-for-update'),
        paragraph('**3. Kolom versi** (kunci optimistis), contohnya di bagian Locking & Deadlock. Tidak ada yang menunggu, tetapi aplikasi harus mengulang saat `UPDATE` mengenai 0 baris.'),
        sub('READ COMMITTED dan REPEATABLE READ'),
        paragraph('Pada `READ COMMITTED`, setiap perintah melihat data terbaru yang sudah di-commit. Dua SELECT yang sama di satu transaksi bisa berbeda hasilnya.'),
        ...duaSesi('read-committed'),
        paragraph('Pada `REPEATABLE READ`, seluruh transaksi membaca satu *snapshot*. Bacaannya tetap 1.000, tetapi mengubah baris yang sudah diubah pihak lain ditolak dengan error 40001.'),
        ...duaSesi('repeatable-read'),
        paragraph('MySQL tidak memberi error di langkah 5: `UPDATE`-nya memakai nilai terbaru, bukan nilai yang tadi dibaca. Di sana pakai `SELECT ... FOR UPDATE` bila keputusan bergantung pada hasil bacaan.'),
        sub('Write skew: masing-masing benar, gabungannya salah'),
        paragraph('Aturannya: total dua rekening tidak boleh negatif. A dan B sama-sama melihat total 2.000, lalu masing-masing menarik 1.500 dari rekening yang **berbeda**. Tidak ada baris yang diubah bersama, jadi `REPEATABLE READ` tidak melihat konflik.'),
        ...duaSesi('write-skew'),
        paragraph('`SERIALIZABLE` mendeteksi bahwa hasil itu tidak mungkin terjadi bila keduanya berjalan bergantian, lalu membatalkan salah satunya.'),
        ...duaSesi('serializable'),
        callout('tip', 'Siapkan pengulangan untuk 40001 dan 40P01', 'Pada `REPEATABLE READ` dan `SERIALIZABLE`, error 40001 adalah hal yang wajar. Ulangi **seluruh** transaksi, termasuk pembacaannya, dengan jumlah percobaan terbatas dan jeda acak. Lakukan hal yang sama untuk deadlock (40P01).'),
      ],
      'Locking & Deadlock': [
        sub('Deadlock, langkah demi langkah'),
        ...duaSesi('deadlock'),
        paragraph('Di rekaman ini B yang dibatalkan, karena waktu tunggunya diatur lebih pendek supaya hasilnya tetap. Di server nyata korbannya tidak bisa ditebak: sesi yang pertama menemukan lingkaran tunggu dibatalkan (`deadlock_timeout`, bawaan 1 detik). Karena itu kedua sisi harus siap mengulang.'),
        sub('Mengunci dengan urutan yang sama'),
        paragraph('Kunci semua baris yang akan diubah di awal, diurutkan menurut `id`. B sekarang menunggu sebelum memegang kunci apa pun, sehingga lingkaran tidak terbentuk.'),
        ...duaSesi('urutan-kunci'),
        sub('Antrean kerja: SKIP LOCKED dan NOWAIT'),
        paragraph('Beberapa *worker* bisa mengambil tugas dari tabel yang sama tanpa saling menunggu. `SKIP LOCKED` melewati baris yang terkunci, sedangkan `NOWAIT` langsung gagal.'),
        ...duaSesi('skip-locked'),
        paragraph('MySQL 8.0 dan Oracle mendukung keduanya. SQL Server memakai petunjuk tabel `READPAST` dan `NOWAIT`.'),
        sub('Batas menunggu kunci'),
        paragraph('Tanpa batas, permintaan yang menunggu kunci menahan satu koneksi sampai kuncinya dilepas. `lock_timeout` membuatnya gagal cepat.'),
        ...duaSesi('lock-timeout'),
        sub('Mencari siapa yang memblokir'),
        ...duaSesi('cari-pemblokir'),
        paragraph('Periksa dulu apa yang sedang dikerjakan sesi penahannya. Penyebab yang sering adalah transaksi yang dibuka lalu dibiarkan (`idle in transaction`). `pg_cancel_backend(pid)` menghentikan perintahnya, `pg_terminate_backend(pid)` memutus koneksinya. `SHOW ENGINE INNODB STATUS` di buku sumber (halaman 14) hanya ada di MySQL dan MariaDB.'),
      ],
    },
    tambah: [
      heading('Idempotency: Permintaan yang Sama Dikirim Dua Kali'),
      paragraph('Klien yang kehabisan waktu akan mengirim ulang pembayarannya. Memeriksa "sudah ada atau belum" dengan SELECT tidak cukup, karena dua permintaan bisa memeriksa bersamaan. Biarkan constraint `UNIQUE` atau primary key yang memutuskan.'),
      ...duaSesi('idempotency'),
      paragraph('B menunggu A selesai, lalu mendapat 0 baris. Artinya pembayaran itu sudah diproses, jadi kembalikan hasil yang tersimpan dan jangan memprosesnya lagi. Bila A batal, sisipan B yang berhasil. Soal 20.9 di [Practice 20: Integrasi Perbankan](#sql.sp-integrasi-bank) memakai pola ini untuk transfer lengkap.'),
      ...kuis(
        ['SQK-33', 'Dua proses membaca saldo 1.000, lalu A menulis 900 dan B menulis 800. Apa nama masalahnya, dan apa perbaikan paling sederhana?', 'Lost update: penarikan A tertimpa. Hitung di dalam perintahnya, misalnya `UPDATE rekening SET saldo = saldo - 200 WHERE id = 1 AND saldo >= 200`, lalu periksa jumlah baris yang berubah.'],
        ['SQK-34', 'Mengapa REPEATABLE READ tidak mencegah write skew?', 'Kedua transaksi mengubah baris yang berbeda, jadi tidak ada konflik tulis. Pakai SERIALIZABLE, atau kunci semua baris yang menjadi dasar keputusan dengan `SELECT ... FOR UPDATE`.'],
        ['SQK-35', 'Apa yang harus dilakukan aplikasi saat menerima error 40001 atau 40P01?', 'Batalkan, lalu ulangi seluruh transaksi mulai dari pembacaan pertama, dengan jumlah percobaan terbatas dan jeda acak. Mengulang perintah terakhir saja berarti memakai data yang sudah basi.'],
        ['SQK-36', 'Satu perintah di tengah transaksi PostgreSQL gagal, tetapi aplikasi tetap mengirim COMMIT. Apa yang tersimpan?', 'Tidak ada. Transaksi yang sudah gagal hanya bisa dibatalkan, jadi COMMIT diperlakukan sebagai ROLLBACK. Pakai SAVEPOINT bila langkah itu memang boleh gagal.'],
      ),
    ],
  },

  'peta-belajar-sql': {
    sisip: {
      'Peta Alur Belajar': [
        paragraph('Track ini punya enam modul lanjutan di luar 24 bab tersebut, dan setiap bagian punya pasangan latihan di [SQL Master Practice](#sql.sp-peta-buku).'),
        table(['Setelah bagian', 'Modul lanjutan', 'Latihan'], [
          ['II. Mengambil Data', '', '[Practice 1–2](#sql.sp-dasar-agregasi)'],
          ['III. Relasi & Query Majemuk', '', '[Practice 3–4](#sql.sp-join-subquery)'],
          ['IV. Window function', '', '[Practice 5–6](#sql.sp-window-analitik) dan [Practice 7](#sql.sp-soal-interview)'],
          ['IV. Desain & normalisasi', '[Functional Dependency & Kunci Kandidat](#sql.sql-fd-kunci-kandidat), [BCNF, 4NF & 5NF](#sql.sql-bcnf-4nf-5nf)', '[Practice 15](#sql.sp-desain-fd), [Practice 16–17](#sql.sp-kunci-1nf-3nf), [Practice 18–19](#sql.sp-bcnf-4nf-5nf)'],
          ['IV. Index & optimasi', '[EXPLAIN & Biaya Query](#sql.sql-explain-biaya-query), [Optimasi JOIN & Query](#sql.sql-optimasi-join-query)', '[Practice 8–10](#sql.sp-performa-index-plan), [Practice 11–12](#sql.sp-optimasi-query)'],
          ['IV. Transaksi', '[Database Besar](#sql.sql-database-besar), [Performa di Produksi](#sql.sql-performa-produksi)', '[Practice 13–14](#sql.sp-database-besar-produksi), [Practice 20](#sql.sp-integrasi-bank)'],
        ]),
      ],
    },
  },

  'lampiran-a-cheat-sheet-sql': {
    ringkasan: 'Perintah dan pola yang paling sering dipakai dalam satu halaman, dengan tautan ke modul yang menjelaskannya.',
    tambah: [
      heading('Pola dari Modul Lanjutan'),
      table(['Kebutuhan', 'Pola (PostgreSQL)', 'Penjelasan'], [
        ['Satu bulan penuh dari kolom waktu', "`waktu >= '2025-03-01' AND waktu < '2025-04-01'`", '[WHERE](#sql.menyaring-data-dengan-where)'],
        ['Halaman berikutnya tanpa `OFFSET`', '`WHERE (tanggal, id) > (:tanggal, :id) ORDER BY tanggal, id LIMIT 20`', '[Mengurutkan & Membatasi](#sql.mengurutkan-membatasi-hasil)'],
        ['Satu baris terbaru per kelompok', '`SELECT DISTINCT ON (pelanggan_id) ... ORDER BY pelanggan_id, tanggal DESC, id DESC`', '[SELECT](#sql.select-mengambil-data)'],
        ['Persentase tanpa pembagian dengan nol', '`100.0 * gagal / NULLIF(total, 0)`', '[Fungsi Bawaan](#sql.fungsi-bawaan)'],
        ['Hitung bersyarat', "`COUNT(*) FILTER (WHERE status = 'batal')`", '[Agregasi](#sql.agregasi-group-by-having)'],
        ['Saldo berjalan', '`SUM(nominal) OVER (ORDER BY tanggal, id ROWS UNBOUNDED PRECEDING)`', '[Window Function](#sql.window-function)'],
        ['Rata-rata 7 hari kalender', "`AVG(nilai) OVER (ORDER BY tanggal RANGE INTERVAL '6 days' PRECEDING)`", '[Window Function](#sql.window-function)'],
        ['Memeriksa dua query sama hasilnya', '`(TABLE v1 EXCEPT ALL TABLE v2) UNION ALL (TABLE v2 EXCEPT ALL TABLE v1)` harus kosong', '[Set Operator](#sql.set-operator-union-intersect-except)'],
        ['Mengurangi saldo tanpa lost update', '`UPDATE rekening SET saldo = saldo - 100 WHERE id = 1 AND saldo >= 100 RETURNING saldo`', '[Transaksi](#sql.transaksi-konkurensi)'],
        ['Mengambil satu tugas dari antrean', '`... ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED`', '[Transaksi](#sql.transaksi-konkurensi)'],
        ['Permintaan yang sama dikirim dua kali', '`INSERT ... ON CONFLICT DO NOTHING RETURNING ...`', '[Transaksi](#sql.transaksi-konkurensi)'],
        ['Rencana eksekusi dan halaman yang dibaca', '`EXPLAIN (ANALYZE, BUFFERS) SELECT ...`', '[EXPLAIN & Biaya](#sql.sql-explain-biaya-query)'],
      ]),
    ],
  },

  'lampiran-b-perbedaan-antar-dialek': {
    tambah: [
      heading('Perbedaan yang Mengubah Hasil atau Perilaku'),
      table(['Kebutuhan', 'PostgreSQL', 'MySQL', 'SQL Server'], [
        ['`10 / 3` (bilangan bulat)', '3', '3,3333', '3'],
        ["`CONCAT('a', NULL)`", '`a`', 'NULL', '`a`'],
        ['Posisi NULL pada `ASC`', 'Terakhir', 'Pertama', 'Pertama'],
        ['Bandingkan dengan NULL dianggap nilai', '`IS NOT DISTINCT FROM`', '`<=>`', '`IS NOT DISTINCT FROM` (2022+)'],
        ['Sertakan nilai seri di batas', '`FETCH FIRST n ROWS WITH TIES`', '`RANK()` lalu saring', '`TOP (n) WITH TIES`'],
        ['Baris terbaru per kelompok', '`DISTINCT ON` atau `ROW_NUMBER()`', '`ROW_NUMBER()`', '`ROW_NUMBER()`'],
        ['Subquery yang melihat baris kiri', '`LATERAL`', '`LATERAL` (8.0.14+)', '`CROSS APPLY` / `OUTER APPLY`'],
        ['Gabung teks per kelompok', '`STRING_AGG`', '`GROUP_CONCAT` (bawaannya terpotong di 1.024 byte)', '`STRING_AGG` (2017+)'],
        ['Median', '`PERCENTILE_CONT`', 'Hitung dengan `ROW_NUMBER()`', '`PERCENTILE_CONT ... OVER`'],
        ['Error di tengah transaksi', 'Seluruh transaksi gagal', 'Umumnya hanya perintah itu', 'Tergantung `XACT_ABORT`'],
        ['Membuat index tanpa menahan penulis', '`CREATE INDEX CONCURRENTLY`', '`ALGORITHM=INPLACE, LOCK=NONE`', '`WITH (ONLINE = ON)`, edisi tertentu'],
        ['Statistik query terberat', '`pg_stat_statements`', '`performance_schema`, slow query log', 'Query Store'],
      ]),
    ],
  },

  'lampiran-d-troubleshooting-error-yang-sering-mun': {
    ganti: [[
      'Subquery skalar mengembalikan banyak baris. Pakai IN, atau batasi dengan LIMIT 1 / agregat.',
      'Subquery skalar mengembalikan banyak baris. Pakai IN atau agregat; LIMIT 1 hanya dengan ORDER BY yang menentukan baris mana yang diambil.',
    ]],
    tambah: [
      heading('Kode Error PostgreSQL'),
      paragraph('Kode lima karakter (SQLSTATE) lebih aman diperiksa di aplikasi daripada teks pesannya, karena teksnya bisa berubah antar-versi dan bahasa.'),
      table(['Kode', 'Arti', 'Tindakan'], [
        ['`40001`', 'Transaksi tidak bisa diserialkan', 'Ulangi seluruh transaksi. Lihat [Transaksi & Konkurensi](#sql.transaksi-konkurensi)'],
        ['`40P01`', 'Deadlock', 'Ulangi, lalu samakan urutan penguncian'],
        ['`55P03`', 'Kunci tidak didapat (`NOWAIT` atau `lock_timeout`)', 'Coba lagi dengan jeda, lalu cari sesi yang memblokir'],
        ['`57014`', 'Perintah dihentikan (`statement_timeout`)', 'Periksa rencana query-nya sebelum menaikkan batas'],
        ['`25P02`', 'Transaksi sudah gagal, perintah berikutnya ditolak', '`ROLLBACK`; pakai `SAVEPOINT` bila satu langkah boleh gagal'],
        ['`42804`', 'Tipe kolom tidak cocok, misalnya di recursive CTE', 'Samakan tipenya dengan `CAST`. Lihat [CTE](#sql.cte-with-recursive-cte)'],
        ['`42883`', 'Operator atau fungsi tidak ada untuk tipe itu', 'Kirim parameter dengan tipe yang benar'],
        ['`42P20`', 'Window function ditulis di WHERE atau HAVING', 'Bungkus dengan CTE, saring di luar'],
        ['`21000`', 'Subquery skalar mengembalikan lebih dari satu baris', 'Pakai `IN`, agregat, atau `LATERAL`'],
        ['`23514`', 'Melanggar `CHECK`, atau tidak ada partisi untuk baris itu', 'Perbaiki datanya, atau buat partisinya. Lihat [Database Besar](#sql.sql-database-besar)'],
        ['`55000`', '`REFRESH ... CONCURRENTLY` tanpa unique index', 'Buat unique index pada materialized view'],
      ]),
    ],
  },
};

/* Pernyataan keliru di catatan ringkas berbahasa Inggris, diperbaiki di tempat supaya tidak bertentangan dengan modul teori. */
export const koreksiSqlNotes: Record<string, Suntingan> = {
  'sql-notes-jenis-perintah-sql-ddl-dml-dcl-tcl-dql': {
    ganti: [
      ['All the command of DDL are auto-committed that means it permanently save all the changes in the database.',
        'In MySQL and Oracle every DDL command is auto-committed: the change is permanent and cannot be rolled back. In PostgreSQL and SQL Server DDL is part of the transaction.'],
      ['TCL commands can only use with DML commands like INSERT, DELETE and UPDATE only.',
        'In MySQL and Oracle, TCL commands only affect DML commands (INSERT, UPDATE, DELETE), because DDL commits automatically.'],
      ["These operations are automatically committed in the database that's why they cannot be used while creating tables or dropping them.",
        'In PostgreSQL and SQL Server, CREATE TABLE and DROP TABLE can be rolled back too.'],
    ],
  },
  'sql-notes-update-delete-like-wildcard': {
    ganti: [['1 Matches one or more characters.', '1 Matches zero or more characters.']],
  },
  'sql-notes-top-limit-order-by-group-by-distinct-a': {
    ganti: [
      ['Some databases sort the query results in an ascending order by default.', 'Without ORDER BY, the row order is not guaranteed.'],
      ['Make sure whatever column you are using to sort that column should be in the column-list.',
        'The sort column does not have to be in the column-list, except with SELECT DISTINCT or UNION.'],
    ],
  },
  'sql-notes-union-intersect-except-join': {
    ganti: [
      // Tabel hasil FULL JOIN memuat setiap pasangan dua kali; tabel yang sama di bagian UNION ALL memang benar.
      ['| 7 | Muffy | NULL | NULL |\n| 3 | kaushik | 3000 | 2009-10-08 00:00:00 |\n| 3 | kaushik | 1500 | 2009-10-08 00:00:00 |\n| 2 | Khilan | 1560 | 2009-11-20 00:00:00 |\n| 4 | Chaitali | 2060 | 2008-05-20 00:00:00 |',
        '| 7 | Muffy | NULL | NULL |', [2, 2]],
      ['If your Database does not support FULL JOIN (MySQL does not support FULL JOIN), then you can use **UNION ALL** clause to combine these two JOINS as shown below.',
        'If your database does not support FULL JOIN (MySQL does not), combine the two joins with **UNION ALL**. The second half keeps only the orders without a customer, so matched rows are not listed twice.'],
      ['UNION ALL\n  SELECT ID, NAME, AMOUNT, DATE\n  FROM CUSTOMERS\n  RIGHT JOIN ORDERS\n  ON CUSTOMERS.ID = ORDERS.CUSTOMER_ID',
        'UNION ALL\n  SELECT ID, NAME, AMOUNT, DATE\n  FROM CUSTOMERS\n  RIGHT JOIN ORDERS\n  ON CUSTOMERS.ID = ORDERS.CUSTOMER_ID\n  WHERE CUSTOMERS.ID IS NULL;', [2, 2]],
    ],
  },
  'sql-notes-constraints-null-alter-truncate': {
    ganti: [
      ['FOREIGN Key − Uniquely identifies a row/record in any of the given database table.', 'FOREIGN Key − The value must exist in the primary or unique key of the referenced table, or be NULL.'],
      ['INDEX − Used to create and retrieve data from the database very quickly.', 'INDEX − Not a constraint. It speeds up searching, but adds work to every write.'],
      ['You must use the **ISNULL** or **IS NOT NULL** operators', 'You must use the **IS NULL** or **IS NOT NULL** operators'],
    ],
  },
  'sql-notes-query-agregat-in-between-fungsi': {
    ganti: [
      // Tanpa DISTINCT, gaji yang seri ikut dihitung sebagai peringkat tersendiri.
      ['WHERE SALARY IN (SELECT TOP Nth SALARY FROM TABLENAME\nORDER BY SALARY DESC);', 'WHERE SALARY IN (SELECT DISTINCT TOP (N) SALARY FROM TABLENAME\nORDER BY SALARY DESC);'],
      ['WHERE SALARY IN (SELECT TOP Nth SALARY FROM TABLENAME\n ORDER BY SALARY);', 'WHERE SALARY IN (SELECT DISTINCT TOP (N) SALARY FROM TABLENAME\n ORDER BY SALARY);'],
      ['The UNION command is used to select related information from two tables, which is like a JOIN command. However, when using UNION command, all the selected columns need to be of the same data type. With UNION, only distinct values are selected.',
        'The UNION command stacks the rows of two queries, while a JOIN puts their columns side by side. The selected columns need compatible data types. With UNION, only distinct rows are returned.'],
      ['The FIRST() function returns the first value of the selected column.', 'The FIRST() function returns the first value of the selected column. It only exists in MS Access; other databases use ORDER BY with LIMIT 1, or FIRST_VALUE().'],
      ['The LAST() function returns the last value of the selected column.', 'The LAST() function returns the last value of the selected column. It only exists in MS Access; other databases use ORDER BY ... DESC with LIMIT 1.'],
    ],
  },
};
