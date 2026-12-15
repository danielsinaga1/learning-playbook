"""Chunking: ukuran tetap dengan overlap dan pemotongan rekursif."""
import pytest

from potong import potong_rekursif, potong_tetap


def test_contoh_overlap_handbook_500_dan_100():
    # potongan 1: karakter 1-500, potongan 2: 401-900, potongan 3: 801-1300
    assert potong_tetap(1300, ukuran=500, tumpang=100) == [(0, 500), (400, 900), (800, 1300)]


def test_overlap_menambah_ruang_simpan_sekitar_ukuran_per_langkah():
    rentang = potong_tetap(100_000, ukuran=500, tumpang=100)

    total = sum(akhir - awal for awal, akhir in rentang)
    assert total / 100_000 == pytest.approx(500 / 400, rel=0.01)   # +25% vektor dan penyimpanan


def test_kalimat_di_perbatasan_tetap_utuh_berkat_overlap():
    kalimat = (450, 550)   # 100 karakter yang melintasi batas ke-500

    def utuh(rentang):
        return any(awal <= kalimat[0] and kalimat[1] <= akhir for awal, akhir in rentang)

    assert utuh(potong_tetap(2_000, ukuran=500, tumpang=100))
    assert not utuh(potong_tetap(2_000, ukuran=500, tumpang=0))


def test_overlap_harus_lebih_kecil_dari_ukuran():
    with pytest.raises(ValueError):
        potong_tetap(1_000, ukuran=200, tumpang=200)


def test_potong_rekursif_memotong_di_batas_kalimat_tanpa_kehilangan_teks():
    teks = ("Kartu yang hilang wajib diblokir. Verifikasi memakai tiga pertanyaan. "
            "Petugas tidak pernah meminta PIN atau OTP.\n\n"
            "Kartu pengganti diambil di cabang. Biaya penggantian dipotong dari rekening.")

    hasil = potong_rekursif(teks, batas=80)

    assert "".join(hasil) == teks
    assert all(len(p) <= 80 for p in hasil)
    assert all(p.endswith((". ", ".\n\n", ".")) for p in hasil)   # tidak ada kalimat terpotong
