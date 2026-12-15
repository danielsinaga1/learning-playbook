"""Menggabungkan hasil pencarian kata kunci (BM25) dan vektor."""
from collections import defaultdict


def rrf(*peringkat: list[str], k: int = 60) -> list[tuple[str, float]]:
    """Reciprocal Rank Fusion: hanya posisi yang dipakai, skor asli diabaikan."""
    skor: dict[str, float] = defaultdict(float)
    for daftar in peringkat:
        for posisi, d in enumerate(daftar, start=1):
            skor[d] += 1 / (k + posisi)
    return sorted(skor.items(), key=lambda x: (-x[1], x[0]))


def minmax(skor: dict[str, float]) -> dict[str, float]:
    rendah, tinggi = min(skor.values()), max(skor.values())
    return {d: (v - rendah) / (tinggi - rendah) if tinggi > rendah else 1.0 for d, v in skor.items()}


def gabung_berbobot(skor_kata: dict[str, float], skor_vektor: dict[str, float],
                    bobot_kata: float = 0.5, normalisasi: bool = True) -> list[str]:
    """Jumlah berbobot. Tanpa normalisasi, skala BM25 (bisa puluhan) menenggelamkan cosine (0..1)."""
    a = minmax(skor_kata) if normalisasi else skor_kata
    b = minmax(skor_vektor) if normalisasi else skor_vektor
    gabungan = {d: bobot_kata * a.get(d, 0.0) + (1 - bobot_kata) * b.get(d, 0.0) for d in set(a) | set(b)}
    return sorted(gabungan, key=lambda d: (-gabungan[d], d))
