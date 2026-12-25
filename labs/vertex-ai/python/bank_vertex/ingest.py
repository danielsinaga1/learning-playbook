"""Mengisi tabel vector_store, yang nanti dibaca aplikasi Spring AI.

Pemakaian: python -m bank_vertex.ingest ../kebijakan
"""

import json
import os
import re
import sys
import uuid
from dataclasses import dataclass
from pathlib import Path

import psycopg
from google import genai
from google.genai import types

from .klien import buat_klien

MODEL_EMBEDDING = "gemini-embedding-001"
DIMENSI = 768
UKURAN_BATCH = 20  # batas API: 250 teks dan 20.000 token per permintaan


@dataclass(frozen=True)
class Potongan:
    id: uuid.UUID
    teks: str
    metadata: dict[str, str | int]


def potong(berkas: Path) -> list[Potongan]:
    """Satu potongan per subjudul. Judul dokumen ikut ditulis agar potongannya tetap jelas."""
    _, kepala, isi = berkas.read_text(encoding="utf-8").split("---\n", 2)
    akses = re.search(r"^akses: (PUBLIK|INTERNAL)$", kepala, re.MULTILINE)
    if akses is None:
        raise ValueError(f"{berkas.name}: akses harus PUBLIK atau INTERNAL")
    judul, *bagian = re.split(r"^## ", isi.strip(), flags=re.MULTILINE)
    judul = judul.removeprefix("# ").strip()
    return [
        Potongan(
            # Id tetap sama setiap kali dokumen diproses ulang.
            id=uuid.uuid5(uuid.NAMESPACE_URL, f"kebijakan/{berkas.name}#{nomor}"),
            teks=f"{judul}\n{teks.strip()}",
            metadata={
                "sumber": berkas.name,
                "akses": akses[1],
                # Dicatat supaya aplikasi pembaca bisa menolak indeks dari model lain.
                "model_embedding": MODEL_EMBEDDING,
                "dimensi": DIMENSI,
            },
        )
        for nomor, teks in enumerate(bagian)
    ]


def buat_vektor(klien: genai.Client, teks: list[str]) -> list[list[float]]:
    vektor: list[list[float]] = []
    for awal in range(0, len(teks), UKURAN_BATCH):
        kelompok = teks[awal : awal + UKURAN_BATCH]
        respons = klien.models.embed_content(
            model=MODEL_EMBEDDING,
            contents=kelompok,
            config=types.EmbedContentConfig(
                task_type="RETRIEVAL_DOCUMENT",
                output_dimensionality=DIMENSI,
                auto_truncate=False,  # teks terlalu panjang jadi error, bukan dipotong diam-diam
            ),
        )
        # strict: jumlah vektor harus sama dengan jumlah teks.
        for _, hasil in zip(kelompok, respons.embeddings, strict=True):
            vektor.append(hasil.values)
    return vektor


def simpan(
    koneksi: psycopg.Connection,
    sumber: str,
    potongan: list[Potongan],
    vektor: list[list[float]],
) -> None:
    baris = [
        (p.id, p.teks, json.dumps(p.metadata), str(v))
        for p, v in zip(potongan, vektor, strict=True)
    ]
    # Hapus dan isi ulang dalam satu transaksi: pembaca tidak pernah melihat dokumen setengah jadi,
    # dan subjudul yang dihapus dari dokumen ikut hilang dari indeks.
    with koneksi.transaction(), koneksi.cursor() as kursor:
        kursor.execute("DELETE FROM vector_store WHERE metadata->>'sumber' = %s", (sumber,))
        kursor.executemany(
            "INSERT INTO vector_store (id, content, metadata, embedding)"
            " VALUES (%s, %s, %s, %s::vector)",
            baris,
        )


def main() -> None:
    klien = buat_klien(os.environ.get("LOKASI_EMBEDDING", "asia-southeast1"))
    with psycopg.connect(os.environ["DB_URL"]) as koneksi:
        for berkas in sorted(Path(sys.argv[1]).glob("*.md")):
            potongan = potong(berkas)
            vektor = buat_vektor(klien, [p.teks for p in potongan])
            simpan(koneksi, berkas.name, potongan, vektor)
            print(f"{berkas.name}: {len(potongan)} potongan")


if __name__ == "__main__":
    main()
