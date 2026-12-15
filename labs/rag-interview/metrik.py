"""Metrik evaluasi retrieval. hasil = id dokumen terurut, relevan = himpunan id yang benar."""
import math


def presisi_at_k(hasil: list[str], relevan: set[str], k: int) -> float:
    return sum(d in relevan for d in hasil[:k]) / k


def recall_at_k(hasil: list[str], relevan: set[str], k: int) -> float:
    return sum(d in relevan for d in hasil[:k]) / len(relevan)


def hit_at_k(hasil: list[str], relevan: set[str], k: int) -> float:
    """Disebut juga hit rate: minimal satu dokumen benar di k teratas."""
    return 1.0 if any(d in relevan for d in hasil[:k]) else 0.0


def reciprocal_rank(hasil: list[str], relevan: set[str]) -> float:
    for posisi, d in enumerate(hasil, start=1):
        if d in relevan:
            return 1 / posisi
    return 0.0


def mrr(semua_hasil: list[list[str]], semua_relevan: list[set[str]]) -> float:
    return sum(map(reciprocal_rank, semua_hasil, semua_relevan)) / len(semua_hasil)


def dcg_at_k(hasil: list[str], nilai: dict[str, int], k: int) -> float:
    """Gain linear: nilai / log2(posisi + 1). Ada juga varian eksponensial (2^nilai - 1)."""
    return sum(nilai.get(d, 0) / math.log2(posisi + 1) for posisi, d in enumerate(hasil[:k], start=1))


def ndcg_at_k(hasil: list[str], nilai: dict[str, int], k: int) -> float:
    ideal = sorted(nilai, key=nilai.get, reverse=True)
    return dcg_at_k(hasil, nilai, k) / dcg_at_k(ideal, nilai, k)


def context_precision_at_k(hasil: list[str], relevan: set[str], k: int) -> float:
    """Rumus Ragas: rata-rata presisi@i di setiap posisi i yang relevan. Peka urutan."""
    relevan_di_k = [i for i, d in enumerate(hasil[:k], start=1) if d in relevan]
    if not relevan_di_k:
        return 0.0
    return sum(presisi_at_k(hasil, relevan, i) for i in relevan_di_k) / len(relevan_di_k)
