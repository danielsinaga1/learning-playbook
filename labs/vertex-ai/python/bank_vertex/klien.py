"""Satu tempat untuk membuat klien Gemini di Vertex AI."""

import os

from google import genai
from google.genai import types

MODEL_CHAT = os.environ.get("MODEL_CHAT", "gemini-3.8-flash")


def buat_klien(lokasi: str | None = None) -> genai.Client:
    project = os.environ.get("GOOGLE_CLOUD_PROJECT")
    if not project:
        raise RuntimeError("Isi GOOGLE_CLOUD_PROJECT lebih dulu.")

    # Kredensial tidak ditulis di sini: SDK memakai Application Default Credentials.
    return genai.Client(
        vertexai=True,  # tanpa ini SDK memakai Gemini Developer API
        project=project,
        location=lokasi or os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
        http_options=types.HttpOptions(
            timeout=30_000,  # milidetik; bawaannya menunggu tanpa batas
            # Bawaannya tidak mengulang sama sekali. attempts menghitung panggilan pertama.
            retry_options=types.HttpRetryOptions(attempts=3, initial_delay=1, max_delay=8),
        ),
    )
