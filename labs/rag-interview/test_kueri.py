"""Transformasi kueri: normalisasi singkatan, ekspansi sinonim, dan ekspansi yang berlebihan."""
from bm25 import Bm25
from korpus import SOP
from kueri import ekspansi, normalisasi_kueri


def test_singkatan_dinormalisasi_sebelum_pencarian():
    bm25 = Bm25(SOP)

    assert normalisasi_kueri("Biaya TF?") == "biaya transfer"
    assert bm25.cari("biaya tf")[0] == "biaya-admin"   # "tf" tidak ada di korpus, tinggal "biaya"
    assert set(bm25.cari(normalisasi_kueri("biaya tf"))[:2]) == {"transfer-bifast", "transfer-online"}


def test_sinonim_mengembalikan_maksud_kueri():
    bm25 = Bm25(SOP)

    assert bm25.cari("kartu dicuri")[0] == "limit-atm"   # hanya "kartu" yang cocok; dokumen terpendek menang
    assert ekspansi("kartu dicuri") == "kartu dicuri hilang"
    assert bm25.cari(ekspansi("kartu dicuri"))[0] == "kartu-hilang"


def test_ekspansi_berlebihan_mengubah_maksud():
    bm25 = Bm25(SOP)
    terlalu_luas = {"kartu": ["atm", "debit", "kredit", "limit", "tarik", "tunai"]}

    assert bm25.cari("kartu hilang")[0] == "kartu-hilang"
    assert bm25.cari(ekspansi("kartu hilang", terlalu_luas))[0] == "limit-atm"
