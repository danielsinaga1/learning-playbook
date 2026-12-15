"""Gerbang relevansi dan cache semantik berlingkup."""
from produksi import CacheSemantik, saring_relevan
from similaritas import cosine

SOP_VEKTOR = {"kartu-hilang": [0.9, 0.3, 0.1], "limit-atm": [0.7, 0.6, 0.2], "biaya-admin": [0.3, 0.9, 0.2]}


def top_k(kueri, k=2):
    hasil = [(d, cosine(kueri, v)) for d, v in SOP_VEKTOR.items()]
    return sorted(hasil, key=lambda x: -x[1])[:k]


def test_pencarian_vektor_selalu_mengisi_top_k_maka_perlu_ambang():
    bunga_deposito = [0.1, 0.2, 0.97]   # tidak ada SOP tentang bunga deposito
    kartu_hilang = [0.95, 0.25, 0.1]

    assert len(top_k(bunga_deposito)) == 2                       # tetap ada 2 "hasil"
    assert saring_relevan(top_k(bunga_deposito), ambang=0.6) == []   # jawab: tidak ditemukan
    assert saring_relevan(top_k(kartu_hilang), ambang=0.6) == ["kartu-hilang", "limit-atm"]


def test_cache_semantik_ambang_dan_lingkup():
    saldo = [0.90, 0.10, 0.10]        # "berapa saldo saya?"
    saldo_lain = [0.88, 0.12, 0.10]   # "sisa saldo rekening saya berapa?"
    limit = [0.75, 0.55, 0.10]        # "berapa limit transfer saya?" (cosine ~0,87 dengan saldo)

    ketat = CacheSemantik(ambang=0.95)
    ketat.simpan("nasabah-A", saldo, "Saldo Anda Rp1.250.000")
    assert ketat.ambil("nasabah-A", saldo_lain) == "Saldo Anda Rp1.250.000"
    assert ketat.ambil("nasabah-A", limit) is None
    assert ketat.ambil("nasabah-B", saldo) is None   # jawaban nasabah A tidak bocor

    longgar = CacheSemantik(ambang=0.85)
    longgar.simpan("nasabah-A", saldo, "Saldo Anda Rp1.250.000")
    assert longgar.ambil("nasabah-A", limit) == "Saldo Anda Rp1.250.000"   # salah jawab
