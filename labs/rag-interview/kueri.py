"""Transformasi kueri tanpa LLM: normalisasi singkatan dan ekspansi sinonim dari glosarium.
Glosarium ini fiktif. Di produksi daftarnya dirawat bersama tim bisnis, atau dibuat LLM lalu ditinjau."""
import re

SINGKATAN = {"tf": "transfer", "trf": "transfer", "rek": "rekening", "adm": "administrasi"}
SINONIM = {"dicuri": ["hilang"], "kecurian": ["hilang"], "tarif": ["biaya"]}


def normalisasi_kueri(kueri: str) -> str:
    """Huruf kecil, buang tanda baca, ganti singkatan dengan bentuk bakunya."""
    return " ".join(SINGKATAN.get(k, k) for k in re.findall(r"\w+", kueri.lower()))


def ekspansi(kueri: str, sinonim: dict[str, list[str]] = SINONIM) -> str:
    """Tambahkan sinonim di belakang kueri; kata asli tetap ada."""
    kata = normalisasi_kueri(kueri).split()
    tambahan = [s for k in kata for s in sinonim.get(k, []) if s not in kata]
    return " ".join(kata + tambahan)
