# Lab RAG Interview: 300 Soal (tema perbankan)

Kode pendamping track **RAG Interview: 300 Soal** di playbook (kurikulum LLM, modul 46–53). Handbook
"RAG Interview Handbook: 300 Interview Questions & Answers" diringkas menjadi delapan modul. Setiap
rumus atau perilaku yang dibahas di modul dibuktikan oleh test di sini, termasuk beberapa jawaban
handbook yang dikoreksi.

Lab ini **hanya memakai pustaka standar Python**: tanpa API key, tanpa GPU, tanpa vector database.
Vektor di test sengaja kecil (2–3 dimensi) supaya hitungannya bisa dicek dengan tangan.

SOP Bank Nusantara di `korpus.py` dan semua data lain di lab ini **fiktif**.

## Menjalankan test

```bash
cd labs/rag-interview
uv run --no-project --python 3.12 --with pytest pytest -q     # 27 passed, sekitar 5 detik
```

Tanpa `uv`:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install pytest
pytest -q
```

Diuji dengan Python 3.12 dan pytest; tidak ada dependensi lain.

## Isi lab dan modul yang memakainya

| Modul playbook | Soal handbook | Kode | Test |
|---|---|---|---|
| 1 · Fondasi, token, embedding | Q1–Q40 | `korpus.py` | (dipakai test lain) |
| 2 · Vector database & similarity | Q41–Q60 | `similaritas.py`, `vektor_db.py` | `test_similaritas.py` (3) |
| 3 · Ingestion & chunking | Q61–Q100 | `potong.py` | `test_potong.py` (5) |
| 4 · Retrieval & hybrid search | Q101–Q140 | `bm25.py`, `fusi.py` | `test_pencarian.py` (7) |
| 5 · Reranking & konteks | Q141–Q160 | `mmr.py`, `konteks.py` | `test_konteks.py` (3) |
| 6 · Arsitektur & transformasi kueri | Q161–Q220 | `kueri.py` | `test_kueri.py` (3) |
| 7 · Evaluasi & metrik | Q221–Q240 | `metrik.py` | `test_evaluasi.py` (4) |
| 8 · Optimasi, keamanan & skenario | Q241–Q300 | `produksi.py` | `test_produksi.py` (2) |

Total 27 test.

## Yang dibuktikan

- **Similaritas** (`test_similaritas.py`): dot product memilih vektor yang panjang walau arahnya
  kurang cocok; setelah vektor dinormalisasi, cosine, dot product, dan Euclidean memberi urutan yang
  sama. Filter akses yang diterapkan **setelah** top-k bisa mengosongkan hasil, sedangkan filter di
  dalam pencarian tidak.
- **Chunking** (`test_potong.py`): contoh handbook 500/100 benar, tetapi overlap menambah sekitar 25%
  potongan dan penyimpanan (langkah maju 400, bukan 500). Kalimat yang melintasi batas tetap utuh
  berkat overlap. Pemotongan rekursif memotong di batas kalimat tanpa kehilangan teks.
- **BM25 dan hybrid** (`test_pencarian.py`): faktor (k1 + 1) yang masih dipakai Elasticsearch hanya
  mengubah skala (rasio tepat 2,2), bukan peringkat. Untuk korpus yang sama, angkanya cocok dengan skor
  Elasticsearch 9.5.7 sungguhan yang diuji di `labs/elasticsearch-spring` (`QueryDslTest`). Rumus handbook Q104 kehilangan `b` di depan DL/avgDL, sehingga
  dokumen panjang tetap dihukum walau `b = 0`. IDF klasik bisa negatif untuk term yang muncul di
  lebih dari separuh dokumen; versi Lucene tidak. RRF memakai posisi, sedangkan jumlah berbobot tanpa
  normalisasi dikuasai skala BM25.
- **Konteks** (`test_konteks.py`): MMR (Maximal, bukan Maximum, Marginal Relevance) menukar duplikat
  dengan dokumen yang menambah informasi; potongan terkuat ditaruh di awal dan akhir konteks;
  pengemasan menghormati anggaran token.
- **Transformasi kueri** (`test_kueri.py`): "biaya tf" baru menemukan SOP transfer setelah singkatan
  dinormalisasi; "kartu dicuri" baru menemukan SOP kartu hilang setelah ekspansi sinonim; ekspansi
  yang berlebihan justru mengubah maksud kueri.
- **Evaluasi** (`test_evaluasi.py`): Precision@K, Recall@K, Hit@K, MRR, nDCG, dan context precision
  gaya Ragas yang peka urutan (isi sama, urutan beda: 0,83 vs 0,58).
- **Produksi** (`test_produksi.py`): pencarian vektor selalu mengisi top-k walau tidak ada yang
  relevan, jadi perlu ambang relevansi; cache semantik dengan ambang longgar memberi jawaban yang
  salah, dan cache harus dibatasi per nasabah.

## Catatan

- Angka di test berasal dari vektor kecil buatan tangan, bukan dari model embedding sungguhan.
  Ambang seperti 0,6 (gerbang relevansi) atau 0,95 (cache semantik) **tidak** untuk dipakai langsung
  di produksi: kalibrasi dengan model dan data sendiri.
- Kode di lab ini sama persis dengan blok kode di modul playbook; bila salah satu diubah, ubah
  keduanya.
