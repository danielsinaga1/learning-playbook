import json
import os
from pathlib import Path

import pytest
from google.genai import types
from server_tiruan import Balasan, Permintaan

from bank_vertex.ingest import buat_vektor, potong, simpan

KEBIJAKAN = Path(__file__).parent.parent.parent / "kebijakan"


def balas_embedding(permintaan: Permintaan) -> Balasan:
    """Bentuk balasan mengikuti rute: embedContent satu vektor, batchEmbedContents banyak."""
    if permintaan.path.endswith(":embedContent"):
        return Balasan(body={"embedding": {"values": [0.1] * 768}})
    return Balasan(body={"embeddings": [{"values": [0.1] * 768} for _ in permintaan.body["requests"]]})


def test_potongan_membawa_judul_dan_hak_akses():
    potongan = potong(KEBIJAKAN / "biaya-transfer.md")
    assert len(potongan) == 3
    assert potongan[0].teks.startswith("Biaya dan limit transfer\nBiaya transfer\n")
    assert potongan[0].metadata == {
        "sumber": "biaya-transfer.md",
        "akses": "PUBLIK",
        "model_embedding": "gemini-embedding-001",
        "dimensi": 768,
    }
    assert potong(KEBIJAKAN / "penahanan-transaksi.md")[0].metadata["akses"] == "INTERNAL"


def test_id_potongan_tetap():
    berkas = KEBIJAKAN / "biaya-transfer.md"
    assert [p.id for p in potong(berkas)] == [p.id for p in potong(berkas)]


def test_dokumen_tanpa_hak_akses_ditolak(tmp_path):
    berkas = tmp_path / "x.md"
    berkas.write_text("---\njudul: x\n---\n# X\n\n## A\nisi", encoding="utf-8")
    with pytest.raises(ValueError, match="akses"):
        potong(berkas)


def test_permintaan_embedding(server, klien):
    server.antre(balas_embedding)
    assert len(buat_vektor(klien, [f"teks {i}" for i in range(45)])) == 45
    assert [len(p.body["requests"]) for p in server.permintaan] == [20, 20, 5]
    assert server.permintaan[0].body["requests"][0]["embedContentConfig"] == {
        "taskType": "RETRIEVAL_DOCUMENT",
        "outputDimensionality": 768,
        "autoTruncate": False,
    }


def test_gemini_embedding_2_menggabungkan_daftar_teks(server, klien, monkeypatch):
    server.antre(balas_embedding)
    respons = klien.models.embed_content(model="gemini-embedding-2", contents=["satu", "dua", "tiga"])
    assert len(respons.embeddings) == 1  # bukan tiga

    terpisah = [types.Content(parts=[types.Part(text=t)]) for t in ("satu", "dua", "tiga")]
    respons = klien.models.embed_content(model="gemini-embedding-2", contents=terpisah)
    assert len(respons.embeddings) == 3

    # Di lab ini kesalahan itu berhenti sebagai error, bukan indeks yang diam-diam kurang.
    monkeypatch.setattr("bank_vertex.ingest.MODEL_EMBEDDING", "gemini-embedding-2")
    with pytest.raises(ValueError, match="zip"):
        buat_vektor(klien, ["satu", "dua", "tiga"])


@pytest.mark.skipif("DB_URL" not in os.environ, reason="isi DB_URL untuk menguji PostgreSQL")
class TestPostgres:
    @pytest.fixture
    def koneksi(self):
        import psycopg

        # PGlite memakai satu sesi untuk semua koneksi, jadi prepared statement bisa bentrok nama.
        with psycopg.connect(os.environ["DB_URL"], autocommit=True, prepare_threshold=None) as k:
            k.execute((KEBIJAKAN.parent / "skema.sql").read_text(encoding="utf-8"))
            # Tabel sementara menutupi tabel asli tanpa menghapus isi indeks milik pengguna.
            # Rollback juga membersihkan tabel sementara di sesi bersama PGlite.
            with k.transaction(force_rollback=True):
                k.execute("CREATE TEMP TABLE vector_store (LIKE vector_store INCLUDING ALL)")
                yield k

    def test_proses_ulang_tidak_menggandakan(self, koneksi):
        potongan = potong(KEBIJAKAN / "biaya-transfer.md")
        vektor = [[0.1] * 768] * len(potongan)
        simpan(koneksi, "biaya-transfer.md", potongan, vektor)
        simpan(koneksi, "biaya-transfer.md", potongan, vektor)
        # Satu subjudul dihapus dari dokumen: potongannya ikut hilang.
        simpan(koneksi, "biaya-transfer.md", potongan[:2], vektor[:2])
        [(jumlah, akses)] = koneksi.execute(
            "SELECT count(*), min(metadata->>'akses') FROM vector_store"
        ).fetchall()
        assert (jumlah, akses) == (2, "PUBLIK")

    def test_gagal_di_tengah_tidak_merusak_indeks(self, koneksi):
        potongan = potong(KEBIJAKAN / "biaya-transfer.md")
        simpan(koneksi, "biaya-transfer.md", potongan, [[0.1] * 768] * 3)
        with pytest.raises(Exception, match="768"):
            simpan(koneksi, "biaya-transfer.md", potongan, [[0.1] * 768, [0.1] * 768, [0.1] * 10])
        assert koneksi.execute("SELECT count(*) FROM vector_store").fetchone() == (3,)

    def test_hnsw_menolak_dimensi_bawaan(self, koneksi):
        koneksi.execute("CREATE TEMP TABLE besar (embedding vector(3072))")
        with pytest.raises(Exception, match="2000 dimensions"):
            koneksi.execute("CREATE INDEX ON besar USING hnsw (embedding vector_cosine_ops)")
