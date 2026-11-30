"""Kasus uji yang sama dengan versi Java (../kasus): kedua implementasi harus menghasilkan output identik."""
import time
from pathlib import Path

import pytest

import settlement
import wallet

KASUS = Path(__file__).resolve().parent.parent / "kasus"


def pasangan(folder):
    return [pytest.param(p, p.with_suffix(".out"), id=p.stem) for p in sorted((KASUS / folder).glob("*.in"))]


def cocokkan(modul, masuk, harapan):
    out = modul.proses(masuk.read_text(encoding="utf-8").splitlines())
    assert "".join(r + "\n" for r in out) == harapan.read_text(encoding="utf-8").replace("\r\n", "\n")


@pytest.mark.parametrize("masuk,harapan", pasangan("wallet"))
def test_wallet(masuk, harapan):
    cocokkan(wallet, masuk, harapan)


@pytest.mark.parametrize("masuk,harapan", pasangan("settlement"))
def test_settlement(masuk, harapan):
    cocokkan(settlement, masuk, harapan)


def test_wallet_dua_ratus_ribu_baris():
    users = 1_000
    lines = [f"CREATE u{i}" for i in range(users)] + [f"TOPUP u{i} 1000000" for i in range(users)]
    i = 0
    while len(lines) < 200_000:
        dari, ke = i % users, (i * 7 + 1) % users
        if i % 50 == 0:
            lines.append("TOP 3")
        elif i % 10 == 0:
            lines.append(f"BALANCE u{dari}")
        else:
            lines.append(f"TRANSFER tx{i // 2} u{dari} u{ke} 10")
        i += 1
    mulai = time.perf_counter()
    out = wallet.proses(lines)
    detik = time.perf_counter() - mulai
    print(f"wallet Python 200 ribu perintah: {detik:.2f} detik")
    assert len(out) == 200_000
    assert detik < 30, f"{detik:.2f} detik"  # pengaman regresi; angka absolut bergantung beban mesin


def test_python_tidak_overflow_seperti_long_java():
    g = settlement.Gateway()
    g.user("u", 10**30)  # di Java: NumberFormatException -> ERROR invalid input
    assert g.balance("u") == str(10**30)
