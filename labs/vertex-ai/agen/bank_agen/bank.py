"""Pengganti core banking. Aturan kepemilikan ada di sini, bukan di prompt."""

from dataclasses import dataclass, field


@dataclass
class Bank:
    # nasabah -> {empat digit terakhir: status}
    kartu: dict[str, dict[str, str]]
    riwayat: list[tuple[str, str, str]] = field(default_factory=list)

    def kartu_milik(self, nasabah: str) -> dict[str, str]:
        return dict(self.kartu.get(nasabah, {}))

    def blokir(self, nasabah: str, empat_digit: str, alasan: str) -> dict[str, str]:
        milik = self.kartu.get(nasabah, {})
        # Kartu orang lain dan kartu yang tidak ada dijawab sama, supaya tidak bisa ditebak-tebak.
        if empat_digit not in milik:
            return {"hasil": "kartu tidak ditemukan"}
        if milik[empat_digit] == "DIBLOKIR":
            return {"hasil": "kartu sudah diblokir"}
        milik[empat_digit] = "DIBLOKIR"
        self.riwayat.append((nasabah, empat_digit, alasan))
        return {"hasil": "kartu diblokir"}
