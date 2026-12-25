import pytest
from server_tiruan import Balasan, jawaban

from bank_vertex.keluhan import Keluhan, KeluaranTerpotong, pilah
from bank_vertex.klien import MODEL_CHAT
from bank_vertex.tanya import JawabanDiblokir, alir, tanya

DIBLOKIR = {"promptFeedback": {"blockReason": "PROHIBITED_CONTENT"}, "usageMetadata": {"promptTokenCount": 5}}


def test_token_berpikir_dihitung_sebagai_keluaran(server, klien):
    server.antre(Balasan(body=jawaban("Gratis.", masuk=40, keluar=3, pikir=120)))
    hasil = tanya(klien, "Berapa biaya transfer antarrekening?")
    assert (hasil.teks, hasil.token_masuk, hasil.token_keluar) == ("Gratis.", 40, 123)
    konfigurasi = server.permintaan[0].body["generationConfig"]
    assert konfigurasi["maxOutputTokens"] == 1024


def test_jawaban_terpotong_ditandai(server, klien):
    server.antre(Balasan(body=jawaban("Biaya transfer adalah", selesai="MAX_TOKENS")))
    assert tanya(klien, "Biaya?").terpotong


def test_text_bernilai_none_ketika_diblokir(server, klien):
    server.antre(Balasan(body=DIBLOKIR))
    respons = klien.models.generate_content(model=MODEL_CHAT, contents="...")
    assert respons.text is None  # tidak ada exception
    assert respons.candidates is None


def test_pertanyaan_diblokir(server, klien):
    server.antre(Balasan(body=DIBLOKIR))
    with pytest.raises(JawabanDiblokir, match="pertanyaan ditolak"):
        tanya(klien, "...")


def test_jawaban_berisi_data_pribadi_diblokir(server, klien):
    # SPII: filter data pribadi yang tidak bisa dimatikan. Kandidatnya ada, isinya kosong.
    server.antre(Balasan(body={"candidates": [{"finishReason": "SPII"}]}))
    with pytest.raises(JawabanDiblokir, match="jawaban dihentikan"):
        tanya(klien, "...")


def test_streaming(server, klien):
    awal = jawaban("Biaya ")
    del awal["candidates"][0]["finishReason"], awal["usageMetadata"]
    server.antre(Balasan(alir=[awal, jawaban("Rp2.500")]))
    assert list(alir(klien, "Biaya BI-FAST?")) == ["Biaya ", "Rp2.500"]
    assert server.permintaan[0].path.endswith(":streamGenerateContent?alt=sse")


def test_streaming_berhenti_di_tengah(server, klien):
    awal = jawaban("Cara membobol ")
    del awal["candidates"][0]["finishReason"]
    server.antre(Balasan(alir=[awal, {"candidates": [{"finishReason": "SAFETY"}]}]))
    diterima = []
    with pytest.raises(JawabanDiblokir):
        for potongan in alir(klien, "..."):
            diterima.append(potongan)
    # Pengguna sudah melihat teks ini, jadi antarmuka harus bisa menariknya kembali.
    assert diterima == ["Cara membobol "]


def test_streaming_pertanyaan_diblokir(server, klien):
    server.antre(Balasan(alir=[DIBLOKIR]))
    with pytest.raises(JawabanDiblokir, match="pertanyaan ditolak"):
        list(alir(klien, "..."))


KELUHAN = '{"kategori":"TRANSFER","nominal":2500000,"mendesak":true,"ringkasan":"Salah transfer."}'


def test_keluaran_terstruktur(server, klien):
    server.antre(Balasan(body=jawaban(KELUHAN)))
    assert pilah(klien, "Saya salah transfer 2,5 juta!") == Keluhan(
        kategori="TRANSFER", nominal=2_500_000, mendesak=True, ringkasan="Salah transfer."
    )
    konfigurasi = server.permintaan[0].body["generationConfig"]
    assert konfigurasi["responseMimeType"] == "application/json"
    skema = konfigurasi["responseSchema"]
    # Field dengan nilai bawaan boleh tidak ditulis Gemini, jadi tidak masuk required.
    assert skema["required"] == ["kategori", "mendesak", "ringkasan"]
    assert skema["properties"]["nominal"]["nullable"] is True


def test_nominal_boleh_tidak_ada(server, klien):
    server.antre(Balasan(body=jawaban('{"kategori":"KARTU","mendesak":false,"ringkasan":"Kartu rusak."}')))
    assert pilah(klien, "Kartu saya rusak").nominal is None


@pytest.mark.parametrize(
    ("isi", "selesai"),
    [
        ('{"kategori":"TRANSFER","nomi', "MAX_TOKENS"),
        ('{"kategori":"KREDIT","mendesak":true,"ringkasan":"x"}', "STOP"),
    ],
)
def test_parsed_diam_saat_json_rusak(server, klien, isi, selesai):
    from google.genai import types

    server.antre(Balasan(body=jawaban(isi, selesai=selesai)))
    respons = klien.models.generate_content(
        model=MODEL_CHAT,
        contents="x",
        config=types.GenerateContentConfig(
            response_mime_type="application/json", response_schema=Keluhan
        ),
    )
    assert respons.parsed is None  # tidak ada exception


def test_json_terpotong_jadi_error_yang_jelas(server, klien):
    server.antre(Balasan(body=jawaban('{"kategori":"TRANSFER","nomi', selesai="MAX_TOKENS")))
    with pytest.raises(KeluaranTerpotong):
        pilah(klien, "x")


def test_kategori_di_luar_daftar_ditolak(server, klien):
    server.antre(Balasan(body=jawaban('{"kategori":"KREDIT","mendesak":true,"ringkasan":"x"}')))
    with pytest.raises(ValueError, match="kategori"):
        pilah(klien, "x")
