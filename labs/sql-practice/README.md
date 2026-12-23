# Lab SQL Master Practice: 180 Soal Teruji

Kode pendamping kurikulum Database & SQL: track "SQL Master Practice: 180 Soal Teruji" dan contoh tambahan di modul teori
"SQL: Pemula sampai Mahir". Setiap SQL dan hasil yang tampil di modul berasal dari berkas lab ini.
Diuji pada 23 Desember 2026 dengan Node.js 25 dan PGlite 0.6.1 (PostgreSQL 19.0 dalam WASM). Tidak butuh Docker,
server database, atau internet setelah `npm install`. Hanya skenario dua sesi yang butuh PostgreSQL terpasang.

## Menjalankan

```bash
npm install
npm run coba -- 7.2 jawaban.sql     # bandingkan jawaban sendiri dengan solusi soal 7.2
npm run coba -- bank jawaban.sql    # query bebas ke dataset kecil, toko, bank, atau besar

npm run test:cepat  # normalisasi dan contoh konsep dengan data kecil
npm test            # semua test
npm run hasil       # jalankan semua soal, perbarui soal/hasil.json, cetak hanya yang GAGAL
npm run hasil -- p11            # hanya soal yang ID-nya cocok dengan regex, dan hasilnya dicetak
npm run konsep -- window        # sama, untuk contoh konsep (tanpa argumen: semua)
npm run dua-sesi -- deadlock    # sama, untuk skenario dua sesi (tanpa argumen: semua)
npm run ekspor      # tulis ../../src/data/sql-practice-soal.json dan sql-konsep.json untuk playbook
```

Butuh Node.js 22.18 atau lebih baru, karena berkas `.ts` dijalankan langsung tanpa build.

`npm run coba` menjalankan query di dalam `BEGIN … ROLLBACK`, jadi data lab tidak berubah. Dengan nomor soal, dataset
dipilih otomatis dan tabel hasil terakhir dibandingkan dengan solusi: `COCOK`, atau daftar baris yang kurang dan berlebih.

Skenario dua sesi mencari PostgreSQL di lokasi pemasangan umum. Bila tidak ditemukan, set `PG_BIN` ke folder `bin`-nya;
tanpa PostgreSQL, tesnya dilewati. Semua skenario berjalan di cluster sementara di folder temp dengan port acak, lalu
dihapus, sehingga server PostgreSQL yang sudah terpasang tidak disentuh.

## Isi

| Lokasi | Isi |
|---|---|
| `data/skema.sql`, `data/data.sql` | Dataset kecil untuk soal dasar: karyawan, departemen, pelanggan, produk, pesanan, penjualan, login, transaksi. Sengaja memuat gaji seri, NULL, departemen yatim, email ganda, dan transaksi duplikat |
| `data/toko.sql` | Dataset toko online dari modul teori, untuk contoh konsep |
| `data/bank.sql` | Dataset bank untuk Practice 20: nasabah, rekening, mutasi, file switching, kurs, transaksi valas, pinjaman |
| `src/data-besar.ts` | Dataset 570 ribu baris untuk soal performa (100 ribu karyawan, 20 ribu pelanggan, 50 ribu produk, 200 ribu pesanan, 200 ribu item). Dibuat dengan rumus deterministik, statistik sampel penuh, lalu di-dump sekali (±28 detik) dan dimuat ulang per soal |
| `soal/daftar.json` | 149 entri soal SQL/YAML: halaman, nomor, teks soal, berkas, catatan, dan database yang dipakai |
| `soal/pXX/NN.sql` | Solusi per soal, sesuai nomor halaman dan soal di buku. `p20` adalah soal buatan playbook. `soal/p14/04.yaml` adalah konfigurasi connection pool |
| `konsep/<modul>/*.sql` | 98 contoh untuk bagian konsep buku, didaftarkan di `konsep/daftar.json`. Sebagian memang harus gagal; kode error-nya ikut diuji |
| `dua-sesi/skenario.ts` | 15 skenario konkurensi: lost update, write skew, deadlock, SKIP LOCKED, batas waktu, idempotency, migrasi yang mengantre |
| `*/hasil.json` | Hasil yang sudah ditinjau dan dibekukan. Test gagal bila hasil berubah |
| `src/normalisasi.ts` | Library teori: closure, kunci kandidat, minimal cover, proyeksi FD, cek 2NF/3NF/BCNF, dekomposisi BCNF, sintesis 3NF, chase, preservasi dependensi |
| `src/jejak-normalisasi.ts`, `src/kasus-normalisasi.ts` | Langkah hitung closure, kunci, dan chase yang ditampilkan di modul normalisasi |
| `src/runner.ts`, `src/konsep.ts`, `src/dua-sesi.ts` | Runner soal, contoh konsep, dan skenario dua sesi (cluster PostgreSQL sementara dengan dua proses `psql`) |
| `src/db.ts`, `src/halaman.ts`, `src/banding.ts` | Koneksi, pemilihan dataset per soal, dan pembanding hasil untuk `npm run coba` |
| `tools/` | Satu berkas untuk setiap perintah: `coba`, `jalankan-soal`, `jalankan-konsep`, `dua-sesi`, `ekspor-playbook` |

Sebanyak 31 soal teori (halaman 15–19) tidak punya berkas SQL. Jawabannya dihitung oleh `src/normalisasi.ts` dan
diperiksa di `test/normalisasi.test.ts`. Bersama 149 entri di atas, totalnya 180 soal.

## Catatan

- Rencana EXPLAIN di soal dicetak dengan `COSTS OFF`, dan untuk ANALYZE juga dengan `TIMING OFF, SUMMARY OFF, BUFFERS OFF`,
  supaya keluarannya sama di setiap mesin. Contoh konsep yang membahas biaya dan buffer menampilkannya; rencananya
  direkam pada putaran kedua, saat datanya sudah di cache. Angka waktu sengaja tidak dikutip.
- Dua soal (8.6 dan 14.3) hanya dicek bisa jalan, karena keluarannya bergantung pada kondisi server (statistik
  aktivitas, setelan).
- PGlite tidak bisa menjalankan `VACUUM` atau `CREATE INDEX CONCURRENTLY` di dalam satu `exec` multi-statement. Soal yang
  memakainya menjalankan perintah itu terpisah.
- Perilaku yang terlihat di sini mengikuti PostgreSQL 19. Sebagian baru ada di versi 18 ke atas (skip scan, OR yang
  diubah menjadi `= ANY`, eager aggregation), jadi di versi lama atau database lain rencananya bisa berbeda.
- Skenario dua sesi direkam di PostgreSQL 17.7, versi yang terpasang saat lab ini dibuat.

Semua data nasabah, karyawan, dan transaksi di lab ini fiktif.
