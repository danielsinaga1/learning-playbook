"""Perilaku klien: alamat, kredensial, retry, dan timeout."""

import time

import pytest
from google import genai
from google.genai import errors, types
from google.oauth2.credentials import Credentials
from server_tiruan import Balasan, ServerTiruan, galat, jawaban

from bank_vertex.klien import MODEL_CHAT, buat_klien

PENUH = galat(429, "Resource exhausted, please try again later.", "RESOURCE_EXHAUSTED")


def klien_polos(server: ServerTiruan, **opsi) -> genai.Client:
    """Klien seperti di contoh pemula: tanpa retry_options dan tanpa timeout."""
    return genai.Client(
        vertexai=True,
        project="bank-demo",
        location="global",
        credentials=Credentials(token="token-uji"),
        http_options=types.HttpOptions(base_url=server.url, **opsi),
    )


def test_alamat_dan_kredensial(server, klien):
    server.antre(Balasan(body=jawaban("Halo")))
    klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    [permintaan] = server.permintaan
    assert permintaan.path == (
        "/v1beta1/projects/bank-demo/locations/global/publishers/google/models/"
        f"{MODEL_CHAT}:generateContent"
    )
    assert permintaan.header["authorization"] == "Bearer token-uji"


def test_tanpa_project_langsung_gagal(monkeypatch):
    monkeypatch.delenv("GOOGLE_CLOUD_PROJECT")
    with pytest.raises(RuntimeError, match="GOOGLE_CLOUD_PROJECT"):
        buat_klien()


def test_tanpa_flag_vertexai_memakai_developer_api(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "kunci-palsu")
    # GOOGLE_CLOUD_PROJECT terisi, tetapi tidak dipakai.
    klien = genai.Client()
    assert klien.vertexai is False
    assert klien._api_client._http_options.base_url == "https://generativelanguage.googleapis.com/"


@pytest.mark.parametrize(
    ("lokasi", "host"),
    [
        ("global", "https://aiplatform.googleapis.com/"),
        ("eu", "https://aiplatform.eu.rep.googleapis.com/"),
        ("asia-southeast1", "https://asia-southeast1-aiplatform.googleapis.com/"),
    ],
)
def test_lokasi_menentukan_host(lokasi, host):
    assert buat_klien(lokasi)._api_client._http_options.base_url == host


def test_klien_polos_tidak_mengulang_429(server):
    server.antre(PENUH)
    klien = klien_polos(server)
    with pytest.raises(errors.ClientError) as galat_:
        klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert galat_.value.code == 429
    assert len(server.permintaan) == 1


def test_retry_options_kosong_berarti_lima_panggilan(server):
    server.antre(PENUH)
    cepat = types.HttpRetryOptions(initial_delay=0.01, max_delay=0.02, jitter=0)
    klien = klien_polos(server, retry_options=cepat)
    with pytest.raises(errors.ClientError):
        klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert len(server.permintaan) == 5


def test_klien_lab_mengulang_429_lalu_berhasil(server, klien):
    server.antre(PENUH, Balasan(body=jawaban("Halo")))
    assert klien.models.generate_content(model=MODEL_CHAT, contents="Hai").text == "Halo"
    assert len(server.permintaan) == 2


def test_400_tidak_diulang(server, klien):
    server.antre(galat(400, "Invalid value", "INVALID_ARGUMENT"))
    with pytest.raises(errors.ClientError):
        klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert len(server.permintaan) == 1


def test_timeout_bawaan_tidak_ada(server, klien):
    assert klien_polos(server)._api_client._httpx_client.timeout.read is None
    server.antre(Balasan(body=jawaban("Halo")))
    klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert server.permintaan[0].header["x-server-timeout"] == "30"


def test_timeout_memutus_server_yang_diam(server):
    server.antre(Balasan(body=jawaban("lama"), sebelum=lambda: time.sleep(1.5)))
    klien = klien_polos(server, timeout=300)
    mulai = time.monotonic()
    with pytest.raises(Exception) as galat_:
        klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert type(galat_.value).__name__ == "ReadTimeout"
    assert time.monotonic() - mulai < 1.2


def test_permintaan_yang_habis_waktu_ikut_diulang(server):
    """Berbeda dengan SDK Java. Total waktu tunggu = timeout dikali jumlah percobaan."""
    server.antre(Balasan(body=jawaban("lama"), sebelum=lambda: time.sleep(1)))
    cepat = types.HttpRetryOptions(attempts=3, initial_delay=0.01, max_delay=0.02, jitter=0)
    klien = klien_polos(server, timeout=300, retry_options=cepat)
    with pytest.raises(Exception) as galat_:
        klien.models.generate_content(model=MODEL_CHAT, contents="Hai")
    assert type(galat_.value).__name__ == "ReadTimeout"
    assert len(server.permintaan) == 3


def test_klien_dirantai_langsung_ditutup(server):
    server.antre(Balasan(body=jawaban("Halo")))
    with pytest.raises(RuntimeError, match="client has been closed"):
        klien_polos(server).models.generate_content(model=MODEL_CHAT, contents="Hai")
