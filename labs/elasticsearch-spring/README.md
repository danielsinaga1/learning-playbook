# Lab: Elasticsearch + Spring Boot (pencarian mutasi rekening)

Kode pendamping lima modul **Elasticsearch + Spring Boot** di track *Spring Boot: Data & Persistence*
(kurikulum Java). Setiap jawaban di modul dibuktikan oleh test di sini terhadap Elasticsearch sungguhan,
bukan ditebak. Bank, nasabah, nomor rekening, dan merchant di lab ini fiktif.

Versi yang dipakai: Spring Boot 4.2.0 (Spring Data Elasticsearch 6.2.0), Elasticsearch 9.5.7,
OpenJDK 21.0.2, Maven 3.9.9.

| Bagian | Isi |
|---|---|
| `transaksi/` | Dokumen `Transaksi` (index `transaksi_v2`, setting dari `es/transaksi-setting.json`), repository dengan derived query dan `@Query` posisional, `PencarianTransaksi` (NativeQuery dengan filter opsional), REST `GET /api/rekening/{rekening}/transaksi` |
| `merchant/` | `SaranMerchant` (`search_as_you_type`), autocomplete `GET /api/merchant/saran?q=`, pencarian yang toleran salah ketik `GET /api/merchant/cari?nama=`, sinkronisasi index saran lewat event |
| `CekKoneksi`, `DataContoh`, `MuatDataContoh` | Log nama dan versi cluster saat start; 14 transaksi dan 14 merchant fiktif, dimuat hanya dengan profil `contoh` dan hanya kalau index masih kosong |
| `src/test/` | 58 test terhadap container Elasticsearch 9.5.7 dengan security aktif (HTTPS + password) |

## Menjalankan test

Butuh Docker dan JDK 21. Testcontainers menjalankan satu container
`docker.elastic.co/elasticsearch/elasticsearch:9.5.7` untuk semua kelas test, lalu menghentikannya sendiri.

```bash
mvn test
```

Start pertama Elasticsearch 9.x di container bisa 1 sampai 4 menit, tergantung beban mesin. Karena itu
`UjiDenganElasticsearch` memberi batas start 8 menit dan menaikkan timeout koneksi klien (bawaan Boot:
connect 1 detik, socket 30 detik).

| Kelas test | Test | Yang dibuktikan | Modul |
|---|---|---|---|
| `KoneksiAmanTest` | 5 | HTTPS dengan CA yang dipercaya; tanpa CA handshake TLS gagal; password salah dijawab 401; placeholder `${...}` yang tidak ditemukan tetap berupa teks sehingga aplikasi gagal start dengan 401 | 1 |
| `MappingTest` | 9 | Mapping dari anotasi; mapping dinamis (kanal menjadi `text` + `keyword`, pecahan menjadi `float`); tipe field tidak bisa diubah; reindex lalu pindah alias; `float` membulatkan nominal; normalizer; analyzer `indonesian`; `@Setting(settingPath)` mengabaikan shards di anotasi | 1, 3 |
| `QueryDslTest` | 7 | `match` memakai OR; filter tidak mengubah hasil tetapi skornya 0; `should` dan `must_not`; range `gte`/`lte` inklusif; "bulan Oktober" versi WIB vs UTC; skor BM25 dihitung ulang sampai 5 desimal | 2 |
| `PencarianDinamisTest` | 8 | Filter opsional dengan NativeQuery; periode WIB; analyzer Indonesia di kata kunci; `@Query` posisional (parameter null menjadi exception); placeholder menjaga input tetap data; JSON yang disambung membuka mutasi rekening lain | 2 |
| `PenyimpananTest` | 6 | `save` lewat repository langsung terlihat search, lewat `ElasticsearchOperations` belum sampai refresh; `save` mengganti seluruh dokumen vs update parsial; loader data contoh yang menimpa vs yang memeriksa isi index | 3 |
| `KlusterTest` | 2 | Replika tidak pernah ditaruh di node yang sama dengan primary (yellow), index lab hijau karena replika 0 | 3 |
| `PaginationTest` | 5 | Nomor halaman mulai dari 0; tiebreaker; sort field `text` ditolak; total 10.000 dan batas jendela hasil; `search_after` menelusuri 10.050 dokumen | 4 |
| `ControllerTest` | 6 | Filter opsional di REST, validasi input 400, bentuk JSON `PagedModel` vs `Page` langsung (dengan peringatan), batas saran merchant, pencarian toleran salah ketik | 4, 5 |
| `FuzzyTest` | 5 | `match` biasa tidak memperbaiki salah ketik; `fuzziness: AUTO` per panjang kata; pertukaran dua huruf dihitung satu edit; `prefix_length` | 5 |
| `AutocompleteTest` | 5 | Subfield shingle `search_as_you_type`; prefix kata terakhir dan batas lima saran; `bool_prefix` memakai OR; event menjaga index saran sinkron; alternatif tanpa index kedua (subfield + `_update_by_query`) | 5 |

## Menjalankan aplikasi secara lokal

Perintah di bawah memakai Git Bash. Di PowerShell, ganti `export X=...` dengan `$env:X="..."` dan pakai
`curl.exe`, bukan `curl`.

```bash
# 1. Elasticsearch satu node dengan security aktif. Password ini hanya untuk laptop.
docker run -d --name es-lab -p 9200:9200 -m 2g \
  -e ELASTIC_PASSWORD=rahasia-lokal-123 \
  -e discovery.type=single-node \
  -e "ES_JAVA_OPTS=-Xms1g -Xmx1g" \
  -e xpack.ml.enabled=false \
  docker.elastic.co/elasticsearch/elasticsearch:9.5.7

# 2. Salin CA yang dibuat Elasticsearch saat start pertama (file *.crt di folder ini diabaikan git).
mkdir -p src/main/resources/certs
docker cp es-lab:/usr/share/elasticsearch/config/certs/http_ca.crt src/main/resources/certs/http_ca.crt

# 3. Cek koneksi (ulangi kalau Elasticsearch belum selesai start). Harus menampilkan "number" : "9.5.7".
curl --ssl-no-revoke --cacert src/main/resources/certs/http_ca.crt -u elastic:rahasia-lokal-123 https://localhost:9200

# 4. Jalankan aplikasi dengan data contoh.
export ELASTIC_PASSWORD=rahasia-lokal-123
mvn spring-boot:run -Dspring-boot.run.profiles=contoh
```

`--ssl-no-revoke` dibutuhkan curl di Windows (Schannel): tanpanya curl juga menanyakan status pencabutan
sertifikat, padahal CA lokal ini tidak punya daftar pencabutan, sehingga gagal dengan
`CERT_TRUST_REVOCATION_STATUS_UNKNOWN`. Rantai sertifikat tetap diverifikasi: tanpa `--cacert`, curl tetap menolak.
Di Linux dan macOS opsi itu tidak diperlukan.

Log aplikasi yang benar memuat `Data contoh dimuat: 14 transaksi, 14 merchant` dan
`Terhubung ke cluster docker-cluster (Elasticsearch 9.5.7)`. Coba dari terminal lain:

```bash
curl "http://localhost:8080/api/rekening/1234567890/transaksi?q=kopi"
curl "http://localhost:8080/api/rekening/1234567890/transaksi?kanal=QRIS&urut=nominal,desc&ukuran=3"
curl "http://localhost:8080/api/merchant/saran?q=kopi%20k"
curl "http://localhost:8080/api/merchant/cari?nama=apotek%20seaht"
```

Hasil saat diuji (15 Desember 2026):

| Request | Hasil |
|---|---|
| `q=kopi` | 3 mutasi kopi milik rekening 1234567890 (TRX-A07, A02, A01, terbaru dulu); mutasi kopi rekening lain tidak ikut |
| `kanal=QRIS&urut=nominal,desc&ukuran=3` | TRX-A08 (Rp150.000), A02, A01; `page.totalElements` 4, `totalPages` 2. A01 dan A07 sama-sama Rp28.000, tiebreaker `id` memilih A01 |
| `saran?q=kopi%20k` | Tepat 5 saran nama merchant berawalan "Kopi" |
| `cari?nama=apotek%20seaht` | Apotek Sehat Selalu (salah ketik "seaht" = 1 edit) di urutan pertama, lalu Apotek Bunda Sejahtera |

Selesai: hentikan aplikasi (Ctrl+C), lalu `docker rm -f es-lab`.

## Catatan

- `application.properties` membaca password dari variabel lingkungan `ELASTIC_PASSWORD`. Kalau variabel itu
  tidak ada, Spring mengirim teks `${ELASTIC_PASSWORD}` apa adanya sebagai password dan aplikasi gagal start
  dengan 401, bukan dengan pesan "property tidak ditemukan" (dibuktikan `KoneksiAmanTest`).
- Untuk produksi pakai API key dengan hak minimum (`spring.elasticsearch.api-key`), bukan user `elastic`, dan
  jangan pernah mematikan verifikasi TLS.
- Index dibuat otomatis oleh repository saat aplikasi start (`createIndex` bawaan `true`). Mengubah anotasi
  mapping setelah index ada tidak mengubah index lama: buat index baru, `_reindex`, lalu pindahkan alias
  (modul 3).
