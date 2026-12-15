"""MMR (keragaman), urutan potongan di konteks, dan anggaran token."""
from konteks import kemas, susun_tepi
from mmr import mmr


def test_mmr_menukar_duplikat_dengan_dokumen_yang_menambah_informasi():
    kueri = [1.0, 0.0, 0.4]
    kandidat = {
        "A": [0.95, 0.05, 0.30],
        "A-salinan": [0.94, 0.07, 0.31],   # hampir sama dengan A
        "B": [0.70, 0.00, 0.70],           # relevan, sudut pandang lain
        "C": [0.10, 0.95, 0.10],           # tidak relevan
    }

    assert mmr(kueri, kandidat, k=2, lam=1.0) == ["A", "A-salinan"]
    assert mmr(kueri, kandidat, k=2, lam=0.5) == ["A", "B"]


def test_susun_tepi_menaruh_yang_terkuat_di_awal_dan_akhir():
    assert susun_tepi(["P1", "P2", "P3", "P4", "P5"]) == ["P1", "P3", "P5", "P4", "P2"]


def test_kemas_menghormati_anggaran_dan_membuang_duplikat():
    potongan = ["satu dua tiga", "satu dua tiga", "empat lima", "enam tujuh delapan sembilan"]

    assert kemas(potongan, anggaran_token=6) == ["satu dua tiga", "empat lima"]
