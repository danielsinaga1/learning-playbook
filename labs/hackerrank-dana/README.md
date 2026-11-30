# Lab: Persiapan Tes HackerRank DANA (SDE Lead Backend)

Kode pendamping track **Tes HackerRank DANA: SDE Lead (Backend)** di kurikulum *Interview Prep*.
Semua jawaban di materi dibuktikan dengan kode di sini, bukan ditebak. Materi ini tidak resmi:
bukan dari DANA maupun HackerRank, dan semua data di dalamnya fiktif.

| Folder | Isi | Cara menjalankan |
|---|---|---|
| `java/` | Solusi coding (wallet versi PDF dan versi cepat, settlement Paket B), template REST API, 16 template pola algoritma, token bucket, signature SNAP, pembayaran idempotent dengan JDBC, uji semantik SQL dan isolation level di H2 | `mvn test` (JDK 21) |
| `python/` | Wallet, settlement, dan template REST dalam Python; memakai kasus uji yang sama dengan Java | `pip install -r requirements.txt` lalu `pytest` |
| `kasus/` | Kasus uji bersama (`.in`/`.out`) dan data fiktif untuk server tiruan REST | dipakai oleh test Java dan Python |
| `tebak-output/` | 50 snippet "tebak output" Java, Go, Python, Node.js beserta output nyatanya (`harapan.json`) | `node jalankan.mjs` (atau `node jalankan.mjs java`) |
| `spring/` | Materi level Lead (Spring Boot 4.1.2): PR transfer untuk latihan code review beserta versi perbaikannya, jebakan `@Transactional`, dan soal project Wallet API (`SOAL-PROYEK.md`) dengan hidden test | `mvn test` (JDK 21) |

## Hasil uji (27 November 2026)

- `java/`: 72 test lulus, termasuk kompilasi semua solusi editor HackerRank dengan `--release 8`.
- `python/`: 14 test lulus (Python 3.14).
- `tebak-output/`: 49 snippet cocok dengan harapan; 1 snippet race condition hanya dicetak karena hasilnya berubah tiap run.
- `spring/` (30 November 2026): 31 test lulus. `ReviewTransferTest` (11) membuktikan setiap temuan code review pada
  kode PR dan versi perbaikannya, termasuk 400 transfer paralel tanpa deadlock; `JebakanTransaksiTest` (5) dan
  `RollbackSemuaExceptionTest` (1) membuktikan perilaku `@Transactional`; `WalletApiTest` (14) adalah hidden test
  soal project.

Versi yang dipakai untuk verifikasi: OpenJDK 21.0.2, Go 1.21 (snippet `g02` juga dijalankan dengan
`GOEXPERIMENT=loopvar`, yaitu semantik Go 1.22 ke atas yang dipakai HackerRank), Python 3.14.4, Node.js 25.9.

## Catatan

- Solusi di `java/.../wallet/Solution.java`, `settlement/Solution.java`, dan `rest/*.java` ditulis untuk ditempel
  ke editor HackerRank: hapus baris `package` di atasnya.
- Angka waktu di test performa bergantung mesin. Yang diuji adalah perbandingan relatif (versi cepat harus jauh
  lebih cepat daripada versi sort-ulang), ditambah batas longgar sebagai pengaman regresi.
- `SnapSignature` dan `LayananPembayaran` adalah contoh latihan. Untuk integrasi sungguhan pakai SDK resmi DANA.
- `spring/src/main/java/.../review/awal/TransferService.java` sengaja berisi bug (bahan latihan code review).
  Jangan dipakai sebagai contoh; versi yang benar ada di `review/baik/`.
