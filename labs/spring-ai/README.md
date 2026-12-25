# Lab: Spring AI (asisten nasabah Bank Nusantara)

Kode pendamping lima modul **Spring AI** di kurikulum Java & Spring Boot. Materinya berasal dari catatan
"Spring AI – Complete Study Notes" (Govinda Ekbote, 27 halaman); contoh toko onlinenya diganti asisten
nasabah, dan perilaku Spring AI yang dibahas di modul diuji di sini. Bank, nasabah, rekening, dan kurs di lab ini fiktif.

Versi yang dipakai: Spring AI 2.1.1, Spring Boot 4.2.1, OpenJDK 21.0.2, Maven 3.9.9, Node.js 25.

| Bagian | Isi |
|---|---|
| `asisten/` | `ChatClient` dengan system prompt bawaan, `POST /asisten/tanya`, dan streaming SSE di `POST /asisten/alir` |
| `keluhan/` | Keluaran terstruktur: email keluhan menjadi record Java yang divalidasi |
| `rekening/` | Tool `cek_saldo` dan `transfer`; transfer berhenti menunggu persetujuan nasabah |
| `obrolan/` | Percakapan yang diingat (Session API, tabel di H2), audit tanpa isi percakapan, pembersihan sesi |
| `kebijakan/` | RAG dengan hak akses: nasabah hanya melihat dokumen publik, pegawai melihat semuanya |
| `mcp/` | Tool kurs untuk aplikasi AI lain lewat `POST /mcp` |
| `KeamananConfig` | Siapa boleh memanggil endpoint mana |
| `klien/` | Pembaca SSE untuk browser, dengan test |
| `tiruan/` | Server yang meniru OpenAI, untuk mencoba aplikasi tanpa API key |

## Menjalankan test

Butuh JDK 21. Tidak butuh API key, Docker, atau internet setelah dependensi terunduh.

```bash
mvn test                           # 72 test, sekitar 2,5 menit
node --test "klien/*.test.mjs"     # 4 test; dua di antaranya butuh playwright-core dan Chrome
```

Model diganti server HTTP lokal (`ServerTiruan`) yang membalas sesuai skrip. Test lalu memeriksa request yang
benar-benar dikirim Spring AI.

| Kelas test | Test | Yang dibuktikan | Modul |
|---|---|---|---|
| `KlienDasarTest` | 8 | Isi request tanpa parameter tersembunyi; `options()` menggantikan seluruh `defaultOptions`; `maxTokens` dikirim sebagai `max_tokens`; kurung kurawal di masukan pengguna; masukan kosong ditolak sebelum model dipanggil | 1 |
| `AlirTest` | 3 | Potongan pertama sampai sebelum jawaban selesai; spasi dan baris baru selamat karena dibungkus JSON; `String` polos dirender browser sebagai HTML | 1 |
| `KetahananTest` | 4 | `spring.ai.retry.*` tidak berpengaruh ke OpenAI; arti `max-retries`; 429 diulang, 400 tidak; timeout memutus panggilan yang menggantung | 1 |
| `TerstrukturTest` | 9 | Skema di teks prompt vs keluaran native; field opsional di mode strict; `validateSchema` mengulang sampai empat panggilan; lolos skema belum tentu masuk akal | 2 |
| `ToolTest` | 13 | `ToolContext` tidak dikirim ke model; saldo orang lain; pesan exception yang bocor; batas putaran tool; persetujuan yang hanya berjalan sekali | 2 |
| `AdvisorTest` | 6 | Posisi advisor terhadap loop tool; advisor yang dilewati saat streaming; `SafeGuardAdvisor` ikut memeriksa system prompt | 3 |
| `ObrolanTest` | 9 | Riwayat per sesi; id obrolan orang lain; hanya 10 giliran terakhir dikirim; riwayat di database; sesi kedaluwarsa | 3 |
| `KebijakanTest` | 11 | Sumber dan kutipan; dokumen internal hanya untuk pegawai; filter teks yang bisa dibobol; ambang bawaan 0; pemotong yang membelah `Rp200.000` | 4 |
| `McpTest` | 4 | 401 dan 403 di `/mcp`; bean `ToolCallbackProvider` terbit otomatis dan melewati konfirmasi; `ToolContext` terkirim ke server MCP lain | 5 |
| `PantauDanNilaiTest` | 5 | Metrik token tanpa isi prompt; token semua putaran tool dijumlahkan; `VectorStore` buatan sendiri diam tanpa registry; penilai hanya menerima kata "yes" | 5 |

## Mencoba aplikasinya tanpa API key

Perintah di bawah memakai Git Bash. Di PowerShell, ganti `export X=...` dengan `$env:X="..."` dan pakai `curl.exe`.

```bash
# Terminal 1: OpenAI tiruan di port 4010
node tiruan/openai-tiruan.mjs

# Terminal 2: aplikasi di port 8080 (tambahkan SERVER_PORT=... kalau portnya terpakai)
export OPENAI_API_KEY=tiruan OPENAI_BASE_URL=http://localhost:4010/v1
mvn spring-boot:run
```

Server tiruan bukan AI. Jawabannya mengulang pesan terakhir, jadi yang terlihat adalah apa yang diterima model.
Semua akun memakai password `rahasia-lokal`:

| Akun | Peran | Boleh memanggil |
|---|---|---|
| `budi`, `siti` | Nasabah | `/asisten`, `/transaksi`, `/obrolan`, `/kebijakan` |
| `rina` | Pegawai | Sama, dan `/kebijakan` juga mencari di dokumen internal |
| `aplikasi-mcp` | Klien MCP | `/mcp` |
| `operasional` | Operasional | `/actuator/metrics` |

```bash
U=http://localhost:8080; J='Content-Type: application/json'

curl -u budi:rahasia-lokal $U/asisten/tanya -H "$J" -d '{"teks":"Berapa biaya BI-FAST?"}'
curl -N -u budi:rahasia-lokal $U/asisten/alir -H "$J" -d '{"teks":"Berapa biaya BI-FAST?"}'

# Tool: saldo sendiri, lalu saldo orang lain
curl -u budi:rahasia-lokal $U/transaksi -H "$J" -d '{"teks":"saldo 1111000011"}'
curl -u budi:rahasia-lokal $U/transaksi -H "$J" -d '{"teks":"saldo 2222000022"}'

# Transfer berhenti dulu. Salin idPersetujuan dari balasannya ke perintah kedua.
curl -u budi:rahasia-lokal $U/transaksi -H "$J" -d '{"teks":"transfer 50000 dari 1111000011 ke 2222000022"}'
curl -u budi:rahasia-lokal $U/transaksi/persetujuan/ID_PERSETUJUAN -H "$J" -d '{"setuju":true}'

# RAG: pertanyaan yang sama dari nasabah dan pegawai
curl -u budi:rahasia-lokal $U/kebijakan/tanya -H "$J" -d '{"teks":"Bagaimana prosedur internal penanganan fraud?"}'
curl -u rina:rahasia-lokal $U/kebijakan/tanya -H "$J" -d '{"teks":"Bagaimana prosedur internal penanganan fraud?"}'

curl -u aplikasi-mcp:rahasia-lokal $U/mcp -H "$J" -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"kurs_valas","arguments":{"kode":"USD"}}}'
curl -u operasional:rahasia-lokal $U/actuator/metrics/gen_ai.client.token.usage
```

Hasil saat diuji (25 Desember 2026):

| Request | Hasil |
|---|---|
| Saldo sendiri | Tool berjalan, model menerima `{"nomorRekening":"1111000011","rupiah":5000000}` |
| Saldo orang lain | Model hanya menerima "Rekening tidak ditemukan." |
| Transfer | `idPersetujuan` terisi dan saldo belum berubah |
| Persetujuan oleh `siti` | 404. Milik Budi tetap menunggu |
| Persetujuan oleh `budi`, dua kali | Pertama 200 dan saldo menjadi 4.950.000; kedua 404 |
| Prosedur fraud, `budi` | `sumber` kosong, dan isi dokumen internal tidak dikirim ke model |
| Prosedur fraud, `rina` | `sumber` berisi `prosedur-fraud.md` |
| `/mcp` tanpa login, sebagai `budi`, sebagai `aplikasi-mcp` | 401, 403, 200 |
| `/mcp` dengan kode mata uang `EUR` | HTTP 200 dengan `"isError":true` |

## Memakai model sungguhan

Isi `OPENAI_API_KEY` dengan kuncimu dan hapus `OPENAI_BASE_URL`. Setiap pertanyaan lalu dikirim ke OpenAI dan
ditagih, termasuk embedding dua dokumen kebijakan setiap kali aplikasi menyala. Nama model bisa diganti lewat
`MODEL_CHAT` dan `MODEL_EMBEDDING`.

## Yang tidak dibuktikan

- Tidak ada panggilan ke OpenAI sungguhan. Mutu jawaban, kecepatan, dan tagihan tidak diuji.
- Embedding tiruan hanya menghitung kata yang sama, jadi ambang 0,3 di `TanyaKebijakan` harus diukur ulang dengan
  model embedding yang dipakai.
- Akun dengan `{noop}`, HTTP Basic, H2 di memori, dan daftar persetujuan di `ConcurrentHashMap` hanya untuk lab.
  Komentar di kodenya menyebut penggantinya untuk produksi.
