# Lab: Vertex AI dengan Python dan Spring AI

Kode pendamping enam modul **Vertex AI di Google Cloud** di kurikulum LLM: asisten dan deteksi fraud Bank Nusantara.
Python mengolah dokumen dan melatih model, Spring AI menjalankan aplikasinya. Semua data di lab ini fiktif.

Lab ini **tidak pernah memanggil Google Cloud**. Test memakai server tiruan di komputer lokal, jadi yang terbukti
adalah request yang dikirim SDK dan perilaku kode saat layanannya gagal, bukan mutu jawaban Gemini.

| Folder | Isi | Modul |
|---|---|---|
| `python/` | Klien Gemini, jawaban yang diblokir, streaming, keluaran terstruktur, function calling, pengisian indeks RAG | 2, 4 |
| `spring/` | Spring AI: chat, embedding pertanyaan, RAG di pgvector, pemanggil model fraud | 3, 4, 5 |
| `fraud/` | Melatih model scikit-learn, server prediksi, Dockerfile, dan `deploy.py` | 5 |
| `agen/` | Agen kartu dengan ADK yang menunggu persetujuan nasabah | 6 |
| `skema.sql`, `kebijakan/` | Tabel pgvector dan dokumen kebijakan yang dipakai kedua bahasa | 4 |
| `db-lokal/` | PostgreSQL dan pgvector di dalam proses Node, pengganti Docker | 4 |
| `uji-lintas-bahasa.mjs` | Menjalankan seluruh jalur: Python mengisi, Spring menjawab, model fraud menilai | 4, 5 |

Versi yang diuji:

| Bagian | Versi |
|---|---|
| Python | 3.14.4, google-genai 3.12.0, google-adk 2.17.1, psycopg 3.3.11, pydantic 2.14.4, pytest 9.2.0 |
| Model fraud | scikit-learn 1.10.0, FastAPI 0.168.4, uvicorn 0.58.0, google-cloud-aiplatform 2.13.0 |
| Java | OpenJDK 21.0.2, Spring Boot 4.2.1, Spring AI 2.1.1, com.google.genai 2.7.0 |
| Database | PGlite 0.6.4 dengan pgvector |

## Menjalankan test

Butuh [uv](https://docs.astral.sh/uv/), JDK 21, Maven, dan Node.js. Semua perintah dimulai dari folder `labs/vertex-ai`.

```bash
(cd python && uv run pytest -q)     # 43 test, 3 test pgvector dijalankan skrip di bawah
(cd fraud  && uv run pytest -q)     # 11 test, 1 dilewati tanpa grup deploy
(cd agen   && uv run pytest -q)     # 15 test
(cd spring && mvn test)             # 26 test, 4 dilewati: dijalankan skrip di bawah
```

Dari Python ke Spring, tanpa Docker:

```bash
npm ci --prefix db-lokal
uv sync --project python
uv sync --project fraud
node uji-lintas-bahasa.mjs          # 3 test Python dan 4 test Spring
```

Skrip menyalakan PGlite dan kedua server tiruan di komputer ini. Setelah Python mengisi indeks, tiga test
pgvector memakai salinan struktur tabel yang kosong dan sementara. Empat test Spring kemudian membaca indeks
asli dan memeriksa prediksi fraud. Skrip memakai Maven dalam mode offline, jadi jalankan `mvn test` di
`spring/` terlebih dahulu untuk mengunduh dependensi.

Untuk menjalankan tiga test database saja, buka dua terminal dari `labs/vertex-ai`.

```bash
PORT=5433 node db-lokal/server.mjs  # terminal pertama
cd python && DB_URL=postgresql://postgres@127.0.0.1:5433/postgres uv run pytest -q tests/test_ingest.py::TestPostgres
```

Test yang mencocokkan argumen `deploy.py` dengan SDK aslinya butuh `google-cloud-aiplatform`:

```bash
cd fraud && uv run --group deploy pytest -q
```

| Berkas test | Test | Yang dibuktikan |
|---|---|---|
| `python/tests/test_klien.py` | 14 | Alamat per lokasi; klien tanpa `vertexai=True` memakai Developer API; tidak ada batas waktu dan ulangan bawaan; permintaan yang habis waktu ikut diulang |
| `python/tests/test_tanya.py` | 14 | Jawaban diblokir bernilai `None`; streaming yang berhenti di tengah; `parsed` yang diam saat JSON rusak; token berpikir |
| `python/tests/test_rekening.py` | 7 | Rekening orang lain; thought signature; fungsi Python yang dijalankan otomatis; pesan exception yang sampai ke model |
| `python/tests/test_ingest.py` | 8 | Dokumen tanpa hak akses ditolak; isi request embedding; ganti isi dalam satu transaksi; batas 2.000 dimensi HNSW |
| `fraud/tests/test_fraud.py` | 11 | Akurasi yang menipu; masukan salah ditolak; urutan prediksi; server menolak versi scikit-learn yang berbeda; perintah container melayani HTTP |
| `agen/tests/test_agen.py` | 15 | Identitas dari sesi; persetujuan berurutan aman, yang bersamaan berjalan dua kali; batas panggilan model; isi percakapan di trace |
| `spring/…/KelakuanStarterTest` | 6 | Model bawaan yang sudah pensiun; API key mengalahkan project; ulangan milik SDK; `task-type` yang tidak pernah dikirim |
| `spring/…/AsistenVertexTest`, `SdkJavaTest` | 9 | Jawaban terpotong dan diblokir; 429 diulang, 400 dan habis waktu tidak |
| `spring/…/EmbeddingPertanyaanTest` | 2 | Jenis tugas pertanyaan benar-benar dikirim; mengindeks dari Java ditolak |
| `spring/…/FraudTest` | 5 | Endpoint mati tidak dianggap aman; keputusan tidak dibaca dari teks Gemini |
| `spring/…/LintasBahasaTest` | 4 | Spring menjawab dari potongan yang ditulis Python; dokumen internal tidak sampai ke model; indeks dari model lain menghentikan aplikasi |

Test tidak memakai kredensial `gcloud` milikmu. Di Python, pencari kredensialnya diganti dengan token palsu; di Java,
folder konfigurasi `gcloud` dialihkan dan variabel kredensialnya dihapus.

## Mencoba tanpa akun Google Cloud

`vertex_tiruan.py` meniru alamat Vertex AI dan token masuknya. Jawabannya mengulang pertanyaan.

```bash
# Terminal 1, dari folder python. Menulis kredensial palsu ke kredensial.json (diabaikan Git).
uv run python tests/vertex_tiruan.py 55499 .

# Terminal 2, dari folder python
export GOOGLE_CLOUD_PROJECT=bank-demo GOOGLE_VERTEX_BASE_URL=http://127.0.0.1:55499 GOOGLE_APPLICATION_CREDENTIALS=kredensial.json
uv run python -c "from bank_vertex.klien import buat_klien; from bank_vertex.tanya import tanya; print(tanya(buat_klien(), 'Apa itu BI-FAST?'))"
# Jawaban(teks='[tiruan] Apa itu BI-FAST?', terpotong=False, token_masuk=1, token_keluar=1)
```

## Memakai Gemini sungguhan

Butuh proyek dengan penagihan aktif, dan **setiap panggilan ditagih**. Perintah `gcloud` untuk menyiapkan proyek ada
di modul 1. Setelah `gcloud auth application-default login`, cukup isi satu variabel, tanpa dua variabel tiruan di atas:

```bash
export GOOGLE_CLOUD_PROJECT=proyek-mu
uv run python -c "from bank_vertex.klien import buat_klien; from bank_vertex.tanya import tanya; print(tanya(buat_klien(), 'Apa itu BI-FAST?'))"
```

Pakai proyek percobaan dan data fiktif. Memasang model fraud dengan `deploy.py` menyalakan mesin yang ditagih sampai
dilepas dengan `undeploy`; perintah pembersihannya ada di modul 6.

## Yang tidak dibuktikan

- Tidak ada panggilan ke Google Cloud. Mutu jawaban, kecepatan, dan tagihan tidak diuji.
- Image Docker belum pernah dibangun. `deploy.py` dan semua perintah `gcloud` yang butuh proyek belum pernah dijalankan;
  yang diperiksa hanya nama argumen dan opsinya.
- Embedding tiruan menghitung kata yang sama, jadi ambang 0,5 di `kebijakan.ambang` harus diukur ulang dengan Gemini.
- Harga, lokasi, dan tanggal pensiun model dibaca dari dokumentasi Google pada 25 Desember 2026.
- Data fraud sintetis. Presisi dan recall di modul 5 tidak menggambarkan transaksi nyata.
