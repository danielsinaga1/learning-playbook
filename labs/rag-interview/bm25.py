"""BM25 dalam tiga gaya: Elasticsearch (pakai faktor k1+1), Lucene 8+ (tanpa faktor itu),
dan rumus seperti tertulis di handbook (b hilang di depan DL/avgDL)."""
import math
import re
from collections import Counter


def token(teks: str) -> list[str]:
    return re.findall(r"\w+", teks.lower())


class Bm25:
    def __init__(self, dokumen: dict[str, str], k1: float = 1.2, b: float = 0.75):
        self.k1, self.b = k1, b
        self.tf = {d: Counter(token(t)) for d, t in dokumen.items()}
        self.dl = {d: sum(c.values()) for d, c in self.tf.items()}
        self.avgdl = sum(self.dl.values()) / len(self.dl)
        self.df = Counter(term for c in self.tf.values() for term in c)
        self.n = len(dokumen)

    def idf(self, term: str) -> float:
        """Versi Lucene: ditambah 1 di dalam log sehingga tidak pernah negatif."""
        n = self.df[term]
        return math.log(1 + (self.n - n + 0.5) / (n + 0.5))

    def idf_klasik(self, term: str) -> float:
        """Versi Robertson-Sparck Jones: negatif bila term muncul di lebih dari separuh dokumen."""
        n = self.df[term]
        return math.log((self.n - n + 0.5) / (n + 0.5))

    def skor(self, kueri: str, d: str, gaya: str = "elasticsearch") -> float:
        total = 0.0
        for term in token(kueri):
            f = self.tf[d][term]
            if f == 0:
                continue
            if gaya == "handbook":
                normalisasi = 1 - self.b + self.dl[d] / self.avgdl
            else:
                normalisasi = 1 - self.b + self.b * self.dl[d] / self.avgdl
            tf = f / (f + self.k1 * normalisasi)
            faktor = 1 if gaya == "lucene" else self.k1 + 1
            total += faktor * self.idf(term) * tf
        return total

    def cari(self, kueri: str, gaya: str = "elasticsearch") -> list[str]:
        skor = {d: self.skor(kueri, d, gaya) for d in self.tf}
        return sorted((d for d in skor if skor[d] > 0), key=lambda d: (-skor[d], d))
