"""Server HTTP lokal yang berperan sebagai Vertex AI. Tidak ada panggilan ke Google Cloud."""

import json
import threading
from dataclasses import dataclass
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Callable


@dataclass
class Permintaan:
    metode: str
    path: str
    header: dict[str, str]
    body: Any


@dataclass
class Balasan:
    status: int = 200
    body: Any = None
    # Potongan SSE untuk streamGenerateContent; menggantikan body.
    alir: list[dict] | None = None
    # Dipanggil sebelum membalas, misalnya untuk menahan server.
    sebelum: Callable[[], None] | None = None


class ServerTiruan:
    """Antrikan balasan, jalankan kode yang diuji, lalu periksa `permintaan`."""

    def __init__(self) -> None:
        self.permintaan: list[Permintaan] = []
        self._antrean: list[Balasan | Callable[[Permintaan], Balasan]] = []
        self._kunci = threading.Lock()
        luar = self

        class Penangan(BaseHTTPRequestHandler):
            def do_POST(self) -> None:
                panjang = int(self.headers.get("content-length", 0))
                mentah = self.rfile.read(panjang)
                permintaan = Permintaan(
                    "POST",
                    self.path,
                    {k.lower(): v for k, v in self.headers.items()},
                    json.loads(mentah) if mentah else None,
                )
                balasan = luar._layani(permintaan)
                if balasan.sebelum:
                    balasan.sebelum()
                try:
                    self._kirim(balasan)
                except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                    pass  # klien sudah pergi, misalnya karena timeout

            def _kirim(self, balasan: Balasan) -> None:
                if balasan.alir is not None:
                    self.send_response(200)
                    self.send_header("Content-Type", "text/event-stream")
                    self.end_headers()
                    for potongan in balasan.alir:
                        self.wfile.write(b"data: " + json.dumps(potongan).encode() + b"\r\n\r\n")
                        self.wfile.flush()
                    return
                isi = json.dumps(balasan.body).encode()
                self.send_response(balasan.status)
                self.send_header("Content-Type", "application/json; charset=UTF-8")
                self.send_header("Content-Length", str(len(isi)))
                self.end_headers()
                self.wfile.write(isi)

            def log_message(self, *args: Any) -> None:
                pass

        self._server = ThreadingHTTPServer(("127.0.0.1", 0), Penangan)
        self._server.daemon_threads = True
        self.url = f"http://127.0.0.1:{self._server.server_port}"
        threading.Thread(target=self._server.serve_forever, daemon=True).start()

    def antre(self, *balasan: Balasan | Callable[[Permintaan], Balasan]) -> None:
        """Balasan terakhir dipakai ulang bila permintaan lebih banyak daripada antrean."""
        self._antrean.extend(balasan)

    def _layani(self, permintaan: Permintaan) -> Balasan:
        with self._kunci:
            self.permintaan.append(permintaan)
            if not self._antrean:
                return Balasan(500, {"error": {"code": 500, "message": "tidak ada balasan di antrean"}})
            berikut = self._antrean.pop(0) if len(self._antrean) > 1 else self._antrean[0]
        return berikut(permintaan) if callable(berikut) else berikut

    def tutup(self) -> None:
        self._server.shutdown()
        self._server.server_close()


def jawaban(
    *bagian: str | dict,
    selesai: str = "STOP",
    masuk: int = 12,
    keluar: int = 8,
    pikir: int = 0,
) -> dict:
    """Body GenerateContentResponse. `bagian` berisi teks atau part mentah (misalnya functionCall)."""
    parts = [{"text": b} if isinstance(b, str) else b for b in bagian]
    return {
        "candidates": [{"content": {"role": "model", "parts": parts}, "finishReason": selesai}],
        "usageMetadata": {
            "promptTokenCount": masuk,
            "candidatesTokenCount": keluar,
            "thoughtsTokenCount": pikir,
            "totalTokenCount": masuk + keluar + pikir,
        },
        "modelVersion": "gemini-3.8-flash",
    }


def galat(kode: int, pesan: str, status: str) -> Balasan:
    return Balasan(kode, {"error": {"code": kode, "message": pesan, "status": status}})
