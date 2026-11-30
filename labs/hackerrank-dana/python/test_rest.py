"""Server tiruan berformat jsonmock dengan data fiktif yang sama dengan test Java (../kasus/rest)."""
import json
import threading
from decimal import Decimal
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import pytest
import requests

import rest_template as rt

DATA = Path(__file__).resolve().parent.parent / "kasus" / "rest"
SUMBER = {
    "/api/transactions": json.loads((DATA / "transaksi.json").read_text(encoding="utf-8")),
    "/api/poin": json.loads((DATA / "poin.json").read_text(encoding="utf-8")),
}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/api/rusak":
            return self.kirim(500, {"error": "internal"})
        q = {k: v[0] for k, v in parse_qs(url.query).items()}  # parse_qs mengubah "+" menjadi spasi
        page = int(q.pop("page", "1"))
        cocok = [d for d in SUMBER[url.path] if all(str(d.get(k)) == v for k, v in q.items())]
        per_page = 10
        self.kirim(200, {
            "page": page, "per_page": per_page, "total": len(cocok),
            "total_pages": (len(cocok) + per_page - 1) // per_page,
            "data": cocok[(page - 1) * per_page: page * per_page],
        })

    def kirim(self, status, isi):
        body = json.dumps(isi).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


@pytest.fixture(scope="module")
def base():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_address[1]}"
    server.shutdown()


def test_total_debit_kredit_semua_halaman(base):
    assert rt.total_debit_kredit(base, 1) == (Decimal("16943.99"), Decimal("5747.94"))
    assert rt.total_debit_kredit(base, 4) == (Decimal("0"), Decimal("0"))


def test_kota_teratas_seri_menurut_nama(base):
    assert [rt.kota_teratas(base, u) for u in (1, 2, 3, 4)] == ["Bandung", "Surabaya", "Jakarta", ""]


def test_sum_all_pages_dengan_angka_string_dan_parameter_berspasi(base):
    assert rt.sum_all_pages(f"{base}/api/poin", "points") == 562
    assert rt.sum_all_pages(f"{base}/api/poin", "points", {"merchant": "Kopi Nusantara"}) == 228
    assert len(rt.semua_data(f"{base}/api/transactions", {"userName": "Siti & Co"})) == 6


def test_status_500_menjadi_exception(base):
    with pytest.raises(requests.HTTPError):
        rt.get_json(f"{base}/api/rusak")
