"""Template soal REST API gaya HackerRank (Python 3 di HackerRank menyediakan requests)."""
from decimal import Decimal

import requests


def get_json(url):
    resp = requests.get(url, timeout=(5, 10))  # (connect timeout, read timeout)
    resp.raise_for_status()                    # 4xx/5xx menjadi exception, bukan JSON error yang dibaca diam-diam
    return resp.json()


def semua_data(url, params=None):
    """Kumpulkan data semua halaman; total_pages dibaca dari respons, bukan ditebak."""
    data, page, total_pages = [], 1, 1
    while page <= total_pages:
        res = requests.get(url, params={**(params or {}), "page": page}, timeout=(5, 10))
        res.raise_for_status()
        isi = res.json()
        total_pages = isi["total_pages"]
        data.extend(isi["data"])
        page += 1
    return data


def sum_all_pages(url, field, params=None):
    return sum(int(item[field]) for item in semua_data(url, params))  # angka bisa berupa string: "12"


def uang(teks):
    """'$1,670.57' -> Decimal('1670.57'); jangan float untuk uang."""
    return Decimal(teks.replace("$", "").replace(",", ""))


def total_debit_kredit(base_url, user_id):
    debit, kredit = Decimal("0"), Decimal("0")
    for tx in semua_data(f"{base_url}/api/transactions", {"userId": user_id}):
        if tx["txnType"] == "debit":
            debit += uang(tx["amount"])
        else:
            kredit += uang(tx["amount"])
    return debit, kredit


def kota_teratas(base_url, user_id):
    jumlah = {}
    for tx in semua_data(f"{base_url}/api/transactions", {"userId": user_id}):
        kota = tx["location"]["city"]
        jumlah[kota] = jumlah.get(kota, 0) + 1
    if not jumlah:
        return ""
    return min(jumlah.items(), key=lambda kv: (-kv[1], kv[0]))[0]  # terbanyak, seri -> nama
