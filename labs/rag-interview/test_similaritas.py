"""Similaritas vektor dan filter metadata."""
import pytest

from similaritas import cosine, dot, euclidean, normalisasi, peringkat
from vektor_db import cari


def test_dot_product_ikut_terpengaruh_panjang_vektor():
    kueri = [1.0, 1.0]
    dokumen = {"searah": [1.0, 1.0], "panjang": [3.0, 0.0]}

    assert peringkat(kueri, dokumen, cosine) == ["searah", "panjang"]
    assert peringkat(kueri, dokumen, euclidean) == ["searah", "panjang"]
    assert peringkat(kueri, dokumen, dot) == ["panjang", "searah"]   # menang karena panjang, bukan arah


def test_setelah_dinormalisasi_ketiga_ukuran_sepakat():
    kueri = normalisasi([0.2, 0.9, 0.4])
    dokumen = {d: normalisasi(v) for d, v in {
        "a": [0.1, 1.0, 0.3], "b": [0.9, 0.1, 0.2], "c": [3.0, 2.0, 1.0], "d": [0.2, 0.5, 0.9]}.items()}

    urutan = peringkat(kueri, dokumen, cosine)
    assert peringkat(kueri, dokumen, dot) == urutan
    assert peringkat(kueri, dokumen, euclidean) == urutan
    for v in dokumen.values():   # vektor satuan: |a - b|^2 = 2 - 2 cos(a, b)
        assert euclidean(kueri, v) ** 2 == pytest.approx(2 - 2 * cosine(kueri, v))


def test_filter_pasca_bisa_mengosongkan_hasil_filter_pra_tidak():
    kueri = [1.0, 0.0]
    vektor = {"int-1": [0.99, 0.10], "int-2": [0.98, 0.20], "int-3": [0.97, 0.25],    # SOP internal
              "pub-1": [0.80, 0.60], "pub-2": [0.60, 0.80], "pub-3": [0.50, 0.86]}    # info publik
    meta = {d: {"akses": "internal" if d.startswith("int") else "publik"} for d in vektor}

    def publik(m):
        return m["akses"] == "publik"   # chatbot nasabah hanya boleh membaca dokumen publik

    assert cari(kueri, vektor, 3, publik, meta, filter_="pasca") == []
    assert cari(kueri, vektor, 3, publik, meta, filter_="pra") == ["pub-1", "pub-2", "pub-3"]
