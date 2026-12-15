"""Bagian produksi: gerbang relevansi ("saya tidak tahu") dan cache semantik berlingkup."""
from similaritas import cosine


def saring_relevan(hasil: list[tuple[str, float]], ambang: float) -> list[str]:
    """Hanya potongan yang skornya lolos ambang dikirim ke LLM. Daftar kosong berarti jawab
    "informasi tidak ditemukan", bukan menyuruh LLM menebak dari konteks yang tidak relevan."""
    return [d for d, skor in hasil if skor >= ambang]


class CacheSemantik:
    """Jawaban dipakai ulang bila pertanyaan cukup mirip, HANYA dalam lingkup yang sama
    (misalnya per nasabah), agar jawaban milik satu nasabah tidak bocor ke nasabah lain."""

    def __init__(self, ambang: float):
        self.ambang = ambang
        self.isi: list[tuple[str, list[float], str]] = []

    def simpan(self, lingkup: str, vektor: list[float], jawaban: str) -> None:
        self.isi.append((lingkup, vektor, jawaban))

    def ambil(self, lingkup: str, vektor: list[float]) -> str | None:
        calon = [(cosine(vektor, v), j) for s, v, j in self.isi if s == lingkup]
        terbaik = max(calon, default=None)
        return terbaik[1] if terbaik and terbaik[0] >= self.ambang else None
