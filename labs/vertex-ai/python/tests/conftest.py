import google.auth
import pytest
from google.oauth2.credentials import Credentials
from server_tiruan import ServerTiruan


@pytest.fixture(autouse=True)
def lingkungan(monkeypatch: pytest.MonkeyPatch) -> None:
    """Kredensial palsu dan tanpa variabel Google dari komputer yang menjalankan test."""
    for nama in ("GOOGLE_API_KEY", "GEMINI_API_KEY", "GOOGLE_CLOUD_LOCATION", "GOOGLE_GENAI_USE_VERTEXAI",
                 "GOOGLE_GENAI_USE_ENTERPRISE", "GOOGLE_APPLICATION_CREDENTIALS"):
        monkeypatch.delenv(nama, raising=False)
    monkeypatch.setenv("GOOGLE_CLOUD_PROJECT", "bank-demo")
    monkeypatch.setattr(
        google.auth, "default", lambda **_: (Credentials(token="token-uji"), "proyek-lain")
    )


@pytest.fixture
def server(monkeypatch: pytest.MonkeyPatch):
    tiruan = ServerTiruan()
    monkeypatch.setenv("GOOGLE_VERTEX_BASE_URL", tiruan.url)
    yield tiruan
    tiruan.tutup()


@pytest.fixture
def klien(server: ServerTiruan):
    from bank_vertex.klien import buat_klien

    with buat_klien() as k:
        yield k
