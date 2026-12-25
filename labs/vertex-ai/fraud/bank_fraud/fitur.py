"""Fitur model fraud. File yang sama dipakai saat melatih dan saat melayani prediksi."""

import math

from pydantic import BaseModel, ConfigDict, Field


class Transaksi(BaseModel):
    model_config = ConfigDict(extra="forbid")

    nominal: int = Field(gt=0, description="rupiah")
    jam: int = Field(ge=0, le=23, description="jam WIB")
    negara_baru: bool
    transaksi_1_jam: int = Field(ge=0)


def fitur(t: Transaksi) -> list[float]:
    return [
        math.log10(t.nominal),
        float(t.jam < 5),
        float(t.negara_baru),
        float(min(t.transaksi_1_jam, 20)),
    ]
