"""Agen kartu dengan ADK. Identitas nasabah datang dari sesi, bukan dari model."""

import os

from google.adk.agents import LlmAgent
from google.adk.models import Gemini
from google.adk.tools import FunctionTool, ToolContext
from google.genai import types

from .bank import Bank


def buat_agen(bank: Bank) -> LlmAgent:
    def daftar_kartu(tool_context: ToolContext) -> dict:
        """Daftar kartu milik nasabah yang sedang login beserta statusnya."""
        return {"kartu": bank.kartu_milik(tool_context.user_id)}

    def blokir_kartu(empat_digit: str, alasan: str, tool_context: ToolContext) -> dict:
        """Memblokir kartu secara permanen.

        Args:
            empat_digit: empat digit terakhir nomor kartu
            alasan: alasan dari nasabah, misalnya hilang atau dicuri
        """
        return bank.blokir(tool_context.user_id, empat_digit, alasan)

    return LlmAgent(
        name="asisten_kartu",
        model=Gemini(
            model=os.environ.get("MODEL_CHAT", "gemini-3.8-flash"),
            client_kwargs={
                "vertexai": True,
                "project": os.environ["GOOGLE_CLOUD_PROJECT"],
                "location": os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
                "http_options": types.HttpOptions(timeout=30_000),
            },
            # Sama seperti google-genai: tanpa ini 429 langsung menjadi exception.
            retry_options=types.HttpRetryOptions(attempts=3, initial_delay=1, max_delay=8),
        ),
        instruction=(
            "Kamu asisten kartu Bank Nusantara. Jawab dalam bahasa Indonesia, paling banyak tiga kalimat. "
            "Pakai tool untuk data kartu, jangan menebak."
        ),
        generate_content_config=types.GenerateContentConfig(max_output_tokens=1024),
        tools=[daftar_kartu, FunctionTool(blokir_kartu, require_confirmation=True)],
    )
