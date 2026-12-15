"""Ukuran kemiripan vektor yang dipakai vector database: cosine, dot product, dan jarak Euclidean."""
import math


def dot(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b, strict=True))


def norma(a: list[float]) -> float:
    return math.sqrt(dot(a, a))


def cosine(a: list[float], b: list[float]) -> float:
    """Hanya arah yang dihitung; panjang vektor diabaikan. Rentang -1 sampai 1."""
    return dot(a, b) / (norma(a) * norma(b))


def euclidean(a: list[float], b: list[float]) -> float:
    """Jarak: makin KECIL makin mirip."""
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b, strict=True)))


def normalisasi(a: list[float]) -> list[float]:
    n = norma(a)
    return [x / n for x in a]


def peringkat(kueri: list[float], dokumen: dict[str, list[float]], ukuran) -> list[str]:
    """Urutkan id dokumen dari yang paling mirip dengan kueri."""
    if ukuran is euclidean:
        return sorted(dokumen, key=lambda d: ukuran(kueri, dokumen[d]))
    return sorted(dokumen, key=lambda d: ukuran(kueri, dokumen[d]), reverse=True)
