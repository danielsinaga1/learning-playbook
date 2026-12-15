"""BM25 dan hybrid search (RRF dan jumlah berbobot)."""
import math

import pytest

from bm25 import Bm25
from fusi import gabung_berbobot, rrf
from korpus import SOP


def test_bm25_menemukan_sop_yang_tepat():
    assert Bm25(SOP).cari("kartu debit hilang diblokir")[0] == "kartu-hilang"
    assert set(Bm25(SOP).cari("biaya transfer")[:2]) == {"transfer-bifast", "transfer-online"}


def test_faktor_k1_plus_1_hanya_mengubah_skala_bukan_peringkat():
    bm25 = Bm25(SOP)
    for kueri in ["biaya transfer", "kartu diblokir", "limit tarik tunai"]:
        assert bm25.cari(kueri, gaya="elasticsearch") == bm25.cari(kueri, gaya="lucene")
        d = bm25.cari(kueri)[0]
        assert bm25.skor(kueri, d, "elasticsearch") / bm25.skor(kueri, d, "lucene") == pytest.approx(2.2)


def test_angka_sama_dengan_skor_elasticsearch_di_lab_spring():
    bm25 = Bm25({"D1": "biaya admin transfer", "D2": "biaya admin bulanan biaya kartu", "D3": "transfer antar bank"})

    assert bm25.cari("biaya") == ["D2", "D1"]
    tf_d1 = 1 / (1 + 1.2 * (1 - 0.75 + 0.75 * 3 / (11 / 3)))
    assert bm25.skor("biaya", "D1") == pytest.approx(2.2 * math.log(1.6) * tf_d1)


def test_rumus_handbook_tanpa_b_tetap_menghukum_dokumen_panjang_saat_b_nol():
    dokumen = {"pendek": "biaya transfer", "panjang": "biaya transfer antarbank lewat jaringan online setiap hari"}
    bm25 = Bm25(dokumen, b=0)   # b = 0 artinya panjang dokumen tidak boleh berpengaruh

    assert bm25.skor("biaya", "pendek") == pytest.approx(bm25.skor("biaya", "panjang"))
    assert bm25.skor("biaya", "pendek", "handbook") > bm25.skor("biaya", "panjang", "handbook")


def test_idf_klasik_negatif_untuk_term_yang_sangat_umum():
    bm25 = Bm25({"D1": "biaya admin transfer", "D2": "biaya admin bulanan biaya kartu", "D3": "transfer antar bank"})

    assert bm25.idf_klasik("biaya") < 0   # muncul di 2 dari 3 dokumen
    assert bm25.idf("biaya") > 0          # versi Lucene/Elasticsearch


def test_rrf_memakai_posisi_bukan_skor():
    kata = ["D1", "D2", "D3"]
    vektor = ["D4", "D2", "D5"]

    hasil = dict(rrf(kata, vektor))
    assert hasil["D1"] == pytest.approx(1 / 61)
    assert max(hasil, key=hasil.get) == "D2"   # posisi 2 di dua daftar > posisi 1 di satu daftar


def test_jumlah_berbobot_tanpa_normalisasi_dikuasai_skala_bm25():
    kata = {"D1": 12.0, "D2": 9.0, "D3": 1.0}         # skor BM25: tidak dibatasi
    vektor = {"D3": 0.95, "D2": 0.90, "D1": 0.10}     # cosine: 0 sampai 1

    assert gabung_berbobot(kata, vektor, normalisasi=False) == ["D1", "D2", "D3"]   # vektor tidak berarti
    assert gabung_berbobot(kata, vektor)[0] == "D2"   # setelah min-max: kuat di keduanya

