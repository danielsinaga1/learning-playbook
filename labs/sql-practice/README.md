# Lab SQL Master Practice: 170 Soal Teruji

Kode pendamping track "SQL Master Practice: 170 Soal Teruji" di kurikulum Database & SQL. Setiap solusi di modul
adalah isi berkas lab ini apa adanya, dan setiap hasil yang tampil adalah keluaran nyata PostgreSQL.
Diuji pada 9 Desember 2026 dengan Node.js 25 dan PGlite 0.6.1 (PostgreSQL 19.0 dalam WASM). Tidak butuh Docker,
server database, atau internet setelah `npm install`.

## Menjalankan

```bash
npm install
npm test            # 36 test: snapshot semua hasil, klaim kunci per soal, teori normalisasi, round trip N+1 (±45 detik)
npm run hasil       # jalankan semua soal, perbarui soal/hasil.json, cetak hanya yang GAGAL
npm run hasil -- p11    # hanya soal yang ID-nya cocok dengan regex, dan hasilnya dicetak
npm run ekspor      # tulis ../../src/data/sql-practice-soal.json untuk playbook
```

Butuh Node.js 22.18 atau lebih baru, karena berkas `.ts` dijalankan langsung tanpa build.

## Isi

| Lokasi | Isi |
|---|---|
| `data/skema.sql`, `data/data.sql` | Dataset kecil untuk soal dasar: karyawan, departemen, pelanggan, produk, pesanan, penjualan, login, transaksi. Sengaja memuat gaji seri, NULL, departemen yatim, email ganda, dan transaksi duplikat |
| `src/data-besar.ts` | Dataset 570 ribu baris untuk soal performa (100 ribu karyawan, 20 ribu pelanggan, 50 ribu produk, 200 ribu pesanan, 200 ribu item). Dibuat dengan rumus deterministik, statistik sampel penuh, lalu di-dump sekali (±28 detik) dan dimuat ulang per soal |
| `soal/daftar.json` | 139 entri soal SQL/YAML: halaman, nomor, teks soal, berkas, catatan, dan database yang dipakai |
| `soal/pXX/NN.sql` | Solusi per soal, sesuai nomor halaman dan soal di buku. `soal/p14/04.yaml` adalah konfigurasi connection pool |
| `soal/hasil.json` | Hasil yang sudah ditinjau baris per baris dan dibekukan. Test gagal bila hasil berubah |
| `src/normalisasi.ts` | Library teori: closure, kunci kandidat, minimal cover, proyeksi FD, cek 2NF/3NF/BCNF, dekomposisi BCNF, sintesis 3NF, chase, preservasi dependensi |
| `src/runner.ts`, `src/db.ts`, `src/halaman.ts` | Runner: memilih database per soal, membungkus setiap soal di data besar dalam `BEGIN … ROLLBACK` agar tidak saling memengaruhi, dan menjalankan COPY dari `data/produk-impor.csv` |
| `tools/` | `jalankan-soal.ts` (perintah `hasil`) dan `ekspor-playbook.ts` (perintah `ekspor`) |

Sebanyak 31 soal teori (halaman 15–19) tidak punya berkas SQL. Jawabannya dihitung oleh `src/normalisasi.ts` dan
diperiksa di `test/normalisasi.test.ts`.

## Catatan

- Rencana EXPLAIN dicetak dengan `COSTS OFF`, dan untuk ANALYZE juga dengan `TIMING OFF, SUMMARY OFF, BUFFERS OFF`, supaya
  keluarannya sama di setiap mesin. Angka waktu sengaja tidak dikutip.
- Dua soal (8.6 dan 14.3) hanya dicek bisa jalan, karena keluarannya bergantung pada kondisi server (statistik
  aktivitas, setelan).
- PGlite tidak bisa menjalankan `VACUUM` atau `CREATE INDEX CONCURRENTLY` di dalam satu `exec` multi-statement. Soal yang
  memakainya menjalankan perintah itu terpisah.
- Perilaku yang terlihat di sini mengikuti PostgreSQL 19. Sebagian baru ada di versi 18 ke atas (skip scan, OR yang
  diubah menjadi `= ANY`, eager aggregation), jadi di versi lama atau database lain rencananya bisa berbeda.

Semua data nasabah, karyawan, dan transaksi di lab ini fiktif.
