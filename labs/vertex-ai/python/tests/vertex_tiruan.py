"""Vertex AI tiruan yang bisa dijalankan sendiri, untuk mencoba lab tanpa akun Google Cloud.

Pemakaian: python tests/vertex_tiruan.py <port> <folder>
Menulis <folder>/kredensial.json: service account palsu yang meminta token ke server ini.

- Embedding: hitungan kata yang di-hash, jadi kemiripan berarti "memakai kata yang sama".
- generateContent: mengembalikan isi pesan terakhir, supaya terlihat apa yang diterima model.
"""

import hashlib
import json
import math
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa


def vektor(teks: str, dimensi: int) -> list[float]:
    hasil = [0.0] * dimensi
    for kata in re.findall(r"[a-z0-9]+", teks.lower()):
        hasil[int(hashlib.md5(kata.encode()).hexdigest(), 16) % dimensi] += 1.0
    panjang = math.sqrt(sum(x * x for x in hasil)) or 1.0
    return [x / panjang for x in hasil]


def embedding(permintaan: dict) -> dict:
    teks = " ".join(p.get("text", "") for p in permintaan["content"]["parts"])
    return {"values": vektor(teks, permintaan["embedContentConfig"]["outputDimensionality"])}


def balas(path: str, body: dict) -> dict:
    if path == "/token":
        return {"access_token": "token-tiruan", "token_type": "Bearer", "expires_in": 3600}
    if path.endswith(":embedContent"):
        return {"embedding": embedding(body)}
    if path.endswith(":batchEmbedContents"):
        return {"embeddings": [embedding(p) for p in body["requests"]]}
    if path.endswith(":predict"):  # model embedding lama, misalnya text-multilingual-embedding-002
        dimensi = body["parameters"]["outputDimensionality"]
        return {"predictions": [{"embeddings": {"values": vektor(i["content"], dimensi)}} for i in body["instances"]]}
    if path.endswith(":generateContent"):
        terakhir = body["contents"][-1]["parts"][-1].get("text", "")
        return {
            "candidates": [
                {
                    "content": {"role": "model", "parts": [{"text": f"[tiruan] {terakhir}"}]},
                    "finishReason": "STOP",
                }
            ],
            "usageMetadata": {"promptTokenCount": 1, "candidatesTokenCount": 1, "totalTokenCount": 2},
        }
    raise KeyError(path)


class Penangan(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        mentah = self.rfile.read(int(self.headers.get("content-length", 0)))
        path = self.path.split("?")[0]
        try:
            if path != "/token" and self.headers.get("authorization") != "Bearer token-tiruan":
                raise PermissionError("token tidak dikenal")
            isi, status = balas(path, {} if path == "/token" else json.loads(mentah)), 200
        except (KeyError, PermissionError) as e:
            isi, status = {"error": {"code": 400, "message": repr(e), "status": "INVALID_ARGUMENT"}}, 400
        data = json.dumps(isi).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=UTF-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format: str, *args: object) -> None:
        print(self.path.split("/")[-1], args[1], flush=True)


def tulis_kredensial(folder: Path, url: str) -> Path:
    kunci = rsa.generate_private_key(public_exponent=65537, key_size=2048).private_bytes(
        serialization.Encoding.PEM,
        serialization.PrivateFormat.PKCS8,
        serialization.NoEncryption(),
    )
    berkas = folder / "kredensial.json"
    berkas.write_text(
        json.dumps(
            {
                "type": "service_account",
                "project_id": "bank-demo",
                "private_key_id": "tiruan",
                "private_key": kunci.decode(),
                "client_email": "tiruan@bank-demo.iam.gserviceaccount.com",
                "client_id": "1",
                "token_uri": f"{url}/token",
            }
        ),
        encoding="utf-8",
    )
    return berkas


if __name__ == "__main__":
    port, folder = int(sys.argv[1]), Path(sys.argv[2])
    server = ThreadingHTTPServer(("127.0.0.1", port), Penangan)
    tulis_kredensial(folder, f"http://127.0.0.1:{port}")
    print("siap", flush=True)
    server.serve_forever()
