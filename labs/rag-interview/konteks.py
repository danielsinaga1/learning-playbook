"""Menyusun konteks untuk LLM: urutan potongan dan anggaran token."""


def susun_tepi(terurut: list[str]) -> list[str]:
    """Paling relevan di awal dan akhir, yang lemah di tengah ("lost in the middle")."""
    depan = terurut[0::2]
    belakang = terurut[1::2]
    return depan + belakang[::-1]


def kemas(potongan: list[str], anggaran_token: int, hitung=lambda t: len(t.split())) -> list[str]:
    """Ambil potongan sesuai urutan relevansi sampai anggaran habis; duplikat persis dibuang."""
    hasil, terpakai, terlihat = [], 0, set()
    for p in potongan:
        biaya = hitung(p)
        if p in terlihat or terpakai + biaya > anggaran_token:
            continue
        hasil.append(p)
        terlihat.add(p)
        terpakai += biaya
    return hasil
