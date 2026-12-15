"""Maximal Marginal Relevance: pilih yang relevan tetapi tidak mengulang yang sudah dipilih."""
from similaritas import cosine


def mmr(kueri: list[float], kandidat: dict[str, list[float]], k: int, lam: float = 0.5) -> list[str]:
    """lam = 1: murni relevansi. lam kecil: makin mengutamakan keragaman."""
    terpilih: list[str] = []
    sisa = dict(kandidat)
    while sisa and len(terpilih) < k:
        def nilai(d: str) -> float:
            relevansi = cosine(kueri, sisa[d])
            mirip_terpilih = max((cosine(sisa[d], kandidat[t]) for t in terpilih), default=0.0)
            return lam * relevansi - (1 - lam) * mirip_terpilih

        terbaik = max(sorted(sisa), key=nilai)
        terpilih.append(terbaik)
        del sisa[terbaik]
    return terpilih
