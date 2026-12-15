"""Pencarian top-k dengan filter metadata, seperti di vector database."""
from similaritas import cosine


def cari(kueri: list[float], vektor: dict[str, list[float]], k: int,
         syarat=None, meta: dict[str, dict] | None = None, filter_: str = "pra") -> list[str]:
    """filter_ = "pra": saring dulu, baru ambil k teratas (hasil tetap k selama kandidat cukup).
    filter_ = "pasca": ambil k teratas dulu, baru saring (hasil bisa kurang dari k, bahkan kosong)."""
    def urut(ids):
        return sorted(ids, key=lambda d: (-cosine(kueri, vektor[d]), d))

    def lolos(d):
        return syarat is None or syarat(meta[d])

    if filter_ == "pra":
        return urut([d for d in vektor if lolos(d)])[:k]
    return [d for d in urut(vektor)[:k] if lolos(d)]
