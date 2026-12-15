"""Chunking: ukuran tetap dengan overlap, dan pemotongan rekursif di batas yang alami."""
import re


def potong_tetap(panjang_teks: int, ukuran: int, tumpang: int) -> list[tuple[int, int]]:
    """Rentang [awal, akhir) indeks karakter. Langkah maju = ukuran - tumpang."""
    if not 0 <= tumpang < ukuran:
        raise ValueError("syarat: 0 <= tumpang < ukuran")
    rentang, awal = [], 0
    while True:
        akhir = min(awal + ukuran, panjang_teks)
        rentang.append((awal, akhir))
        if akhir == panjang_teks:
            return rentang
        awal += ukuran - tumpang


def potong_rekursif(teks: str, batas: int, pemisah=("\n\n", "\n", ". ", " ")) -> list[str]:
    """Coba pecah di paragraf dulu, lalu baris, kalimat, kata; potong paksa hanya bila terpaksa.
    Pemisah tetap menempel di potongan, jadi "".join(hasil) == teks."""
    if len(teks) <= batas:
        return [teks]
    for i, p in enumerate(pemisah):
        if p not in teks:
            continue
        hasil, isi = [], ""
        for bagian in (b for b in re.split(f"(?<={re.escape(p)})", teks) if b):
            if len(isi) + len(bagian) <= batas:
                isi += bagian
                continue
            if isi:
                hasil.append(isi)
            if len(bagian) <= batas:
                isi = bagian
            else:
                *utuh, terakhir = potong_rekursif(bagian, batas, pemisah[i + 1:])
                hasil.extend(utuh)
                isi = terakhir   # sisa terakhir masih bisa digabung dengan bagian berikutnya
        if isi:
            hasil.append(isi)
        return hasil
    return [teks[j:j + batas] for j in range(0, len(teks), batas)]
