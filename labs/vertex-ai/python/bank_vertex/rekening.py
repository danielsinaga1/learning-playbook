"""Function calling: Gemini hanya meminta, kode kita yang memeriksa dan menjalankan."""

from dataclasses import dataclass

from google import genai
from google.genai import types

from .klien import MODEL_CHAT
from .tanya import INSTRUKSI, baca

MAKS_PUTARAN = 5

CEK_SALDO = types.FunctionDeclaration(
    name="cek_saldo",
    description="Saldo satu rekening milik nasabah yang sedang login.",
    parameters_json_schema={
        "type": "object",
        "properties": {
            "nomor_rekening": {"type": "string", "description": "Nomor rekening, 10 digit"}
        },
        "required": ["nomor_rekening"],
    },
)

KONFIGURASI = types.GenerateContentConfig(
    system_instruction=INSTRUKSI,
    tools=[types.Tool(function_declarations=[CEK_SALDO])],
    max_output_tokens=1024,
)


@dataclass(frozen=True)
class Rekening:
    nomor: str
    id_nasabah: str
    saldo: int


class BukuRekening:
    def __init__(self, *rekening: Rekening) -> None:
        self._per_nomor = {r.nomor: r for r in rekening}

    def saldo(self, id_nasabah: str, nomor: str) -> dict[str, object]:
        rekening = self._per_nomor.get(nomor)
        # Rekening orang lain dijawab sama dengan rekening yang tidak ada.
        if rekening is None or rekening.id_nasabah != id_nasabah:
            return {"error": "Rekening tidak ditemukan."}
        return {"nomor_rekening": nomor, "saldo": rekening.saldo}


def jawab(klien: genai.Client, buku: BukuRekening, id_nasabah: str, pertanyaan: str) -> str:
    """`id_nasabah` berasal dari sesi login, bukan dari teks pertanyaan atau argumen model."""
    isi = [types.Content(role="user", parts=[types.Part(text=pertanyaan)])]
    for _ in range(MAKS_PUTARAN):
        respons = klien.models.generate_content(
            model=MODEL_CHAT, contents=isi, config=KONFIGURASI
        )
        panggilan = respons.function_calls
        if not panggilan:
            return baca(respons).teks
        # Disalin utuh, karena thought signature di dalamnya harus ikut dikirim kembali.
        isi.append(respons.candidates[0].content)
        isi.append(
            types.Content(role="user", parts=[jalankan(p, buku, id_nasabah) for p in panggilan])
        )
    raise RuntimeError("Gemini terus meminta tool tanpa menjawab")


def jalankan(panggilan: types.FunctionCall, buku: BukuRekening, id_nasabah: str) -> types.Part:
    if panggilan.name == "cek_saldo":
        hasil = buku.saldo(id_nasabah, str((panggilan.args or {}).get("nomor_rekening", "")))
    else:
        hasil = {"error": "Tool tidak dikenal."}
    return types.Part(
        function_response=types.FunctionResponse(
            id=panggilan.id, name=panggilan.name, response=hasil
        )
    )
