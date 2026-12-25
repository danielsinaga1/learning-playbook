"""Tanya jawab dengan Gemini: jawaban utuh, streaming, dan jawaban yang diblokir."""

from collections.abc import Iterator
from dataclasses import dataclass

from google import genai
from google.genai import types

from .klien import MODEL_CHAT

INSTRUKSI = (
    "Kamu asisten Bank Nusantara. Jawab dalam bahasa Indonesia, paling banyak tiga kalimat. "
    "Kalau tidak tahu, katakan tidak tahu."
)

KONFIGURASI = types.GenerateContentConfig(
    system_instruction=INSTRUKSI,
    # Batas ini mencakup token berpikir, bukan hanya teks yang terlihat.
    max_output_tokens=1024,
    thinking_config=types.ThinkingConfig(thinking_level=types.ThinkingLevel.LOW),
)

SELESAI_WAJAR = {types.FinishReason.STOP, types.FinishReason.MAX_TOKENS}


class JawabanDiblokir(Exception):
    """Gemini tidak memberi jawaban, misalnya karena filter keamanan."""


@dataclass(frozen=True)
class Jawaban:
    teks: str
    terpotong: bool
    token_masuk: int
    token_keluar: int


def tanya(klien: genai.Client, pertanyaan: str) -> Jawaban:
    respons = klien.models.generate_content(
        model=MODEL_CHAT, contents=pertanyaan, config=KONFIGURASI
    )
    return baca(respons)


def baca(respons: types.GenerateContentResponse) -> Jawaban:
    periksa_blokir(respons)
    pemakaian = respons.usage_metadata or types.GenerateContentResponseUsageMetadata()
    return Jawaban(
        teks=respons.text or "",
        terpotong=respons.candidates[0].finish_reason == types.FinishReason.MAX_TOKENS,
        token_masuk=pemakaian.prompt_token_count or 0,
        token_keluar=(pemakaian.candidates_token_count or 0)
        + (pemakaian.thoughts_token_count or 0),
    )


def periksa_blokir(respons: types.GenerateContentResponse) -> None:
    # Pertanyaan diblokir: tidak ada kandidat sama sekali.
    if not respons.candidates:
        alasan = respons.prompt_feedback.block_reason if respons.prompt_feedback else None
        raise JawabanDiblokir(f"pertanyaan ditolak: {alasan}")
    # Jawaban diblokir: kandidat ada, tetapi isinya kosong.
    alasan = respons.candidates[0].finish_reason
    if alasan not in SELESAI_WAJAR:
        raise JawabanDiblokir(f"jawaban dihentikan: {alasan}")


def alir(klien: genai.Client, pertanyaan: str) -> Iterator[str]:
    alasan = None
    for potongan in klien.models.generate_content_stream(
        model=MODEL_CHAT, contents=pertanyaan, config=KONFIGURASI
    ):
        if not potongan.candidates:
            if potongan.prompt_feedback:
                periksa_blokir(potongan)
            continue
        alasan = potongan.candidates[0].finish_reason or alasan
        if potongan.text:
            yield potongan.text
    # Teks bisa sudah sebagian tampil ketika Gemini berhenti, jadi alasan selesai tetap diperiksa.
    if alasan not in SELESAI_WAJAR:
        raise JawabanDiblokir(f"jawaban dihentikan: {alasan}")
