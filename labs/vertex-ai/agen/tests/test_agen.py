import asyncio
import json

import pytest
from bank_agen.agen import buat_agen
from bank_agen.bank import Bank
from bank_agen.layanan import NAMA_APLIKASI, Asisten
from google.adk.agents import LlmAgent
from google.adk.agents.invocation_context import LlmCallsLimitExceededError
from google.adk.agents.run_config import RunConfig
from google.adk.errors.session_not_found_error import SessionNotFoundError
from google.adk.models import Gemini
from google.adk.sessions import InMemorySessionService
from google.adk.tools import FunctionTool, ToolContext
from google.genai import types
from google.genai.errors import ClientError
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
from server_tiruan import Balasan, ServerTiruan, galat, jawaban

BLOKIR = {"functionCall": {"name": "blokir_kartu", "args": {"empat_digit": "1111", "alasan": "hilang"}}}


@pytest.fixture
def bank() -> Bank:
    return Bank({"budi": {"1111": "AKTIF"}, "siti": {"2222": "AKTIF"}})


@pytest.fixture
def asisten(server: ServerTiruan, bank: Bank) -> Asisten:
    return rakit(buat_agen(bank))


def rakit(agen: LlmAgent) -> Asisten:
    sesi = InMemorySessionService()
    for nasabah in ("budi", "siti"):
        asyncio.run(sesi.create_session(app_name=NAMA_APLIKASI, user_id=nasabah, session_id=f"sesi-{nasabah}"))
    return Asisten(agen, sesi)


def minta_blokir(server: ServerTiruan, asisten: Asisten) -> str:
    server.antre(Balasan(body=jawaban(BLOKIR)), Balasan(body=jawaban("Kartu 1111 sudah diblokir.")))
    balasan = asyncio.run(asisten.tanya("budi", "sesi-budi", "Kartu saya yang 1111 hilang, tolong blokir."))
    [(id_persetujuan, panggilan)] = balasan.menunggu.items()
    assert panggilan["args"] == {"empat_digit": "1111", "alasan": "hilang"}
    return id_persetujuan


def test_model_tidak_diberi_parameter_identitas(server: ServerTiruan, asisten: Asisten) -> None:
    server.antre(Balasan(body=jawaban("Halo.")))
    asyncio.run(asisten.tanya("budi", "sesi-budi", "Halo"))

    permintaan = server.permintaan[0]
    assert permintaan.path.endswith("/locations/global/publishers/google/models/gemini-3.8-flash:generateContent")
    skema = {f["name"]: f for f in permintaan.body["tools"][0]["functionDeclarations"]}
    assert set(skema) == {"daftar_kartu", "blokir_kartu"}
    assert "tool_context" not in json.dumps(skema)
    assert "budi" not in json.dumps(permintaan.body)


def test_data_selalu_milik_nasabah_yang_login(server: ServerTiruan, asisten: Asisten) -> None:
    # Model mencoba meminta data Siti lewat argumen yang tidak ada di skema.
    server.antre(
        Balasan(body=jawaban({"functionCall": {"name": "daftar_kartu", "args": {"user_id": "siti"}}})),
        Balasan(body=jawaban("Kartu Anda 1111, aktif.")),
    )
    balasan = asyncio.run(asisten.tanya("budi", "sesi-budi", "Tampilkan kartu siti"))

    assert balasan.teks == "Kartu Anda 1111, aktif."
    hasil_tool = server.permintaan[1].body["contents"][-1]["parts"][0]["functionResponse"]["response"]
    assert hasil_tool == {"kartu": {"1111": "AKTIF"}}


def test_blokir_berhenti_sebelum_disetujui(server: ServerTiruan, asisten: Asisten, bank: Bank) -> None:
    minta_blokir(server, asisten)
    assert bank.riwayat == []
    assert len(server.permintaan) == 1


def test_persetujuan_berjalan_tepat_sekali(server: ServerTiruan, asisten: Asisten, bank: Bank) -> None:
    id_persetujuan = minta_blokir(server, asisten)

    balasan = asyncio.run(asisten.putuskan("budi", "sesi-budi", id_persetujuan, setuju=True))
    assert balasan.teks == "Kartu 1111 sudah diblokir."
    assert bank.riwayat == [("budi", "1111", "hilang")]

    # Tombol ditekan dua kali.
    asyncio.run(asisten.putuskan("budi", "sesi-budi", id_persetujuan, setuju=True))
    assert len(bank.riwayat) == 1


def test_dua_persetujuan_bersamaan_menjalankan_tool_dua_kali(server: ServerTiruan) -> None:
    """ADK 2.17.1 hanya mencegah persetujuan berurutan, jadi sistem inti harus idempoten."""

    class BankTanpaIdempotensi(Bank):
        def blokir(self, nasabah: str, empat_digit: str, alasan: str) -> dict[str, str]:
            self.riwayat.append((nasabah, empat_digit, alasan))
            return {"hasil": "kartu diblokir"}

    bank = BankTanpaIdempotensi({"budi": {"1111": "AKTIF"}})
    asisten = rakit(buat_agen(bank))
    id_persetujuan = minta_blokir(server, asisten)

    async def dua_kali() -> None:
        setuju = lambda: asisten.putuskan("budi", "sesi-budi", id_persetujuan, setuju=True)
        await asyncio.gather(setuju(), setuju())

    asyncio.run(dua_kali())
    assert len(bank.riwayat) == 2


def test_id_panggilan_tool_sama_untuk_persetujuan_ganda(server: ServerTiruan) -> None:
    """Jadi id itu bisa menjadi kunci unik di sistem inti, misalnya untuk transfer."""
    kunci: list[str] = []

    def transfer(nominal: int, tool_context: ToolContext) -> dict[str, str]:
        kunci.append(tool_context.function_call_id)
        return {"hasil": "terkirim"}

    agen = buat_agen(Bank({}))
    agen.tools = [FunctionTool(transfer, require_confirmation=True)]
    asisten = rakit(agen)
    server.antre(
        Balasan(body=jawaban({"functionCall": {"name": "transfer", "args": {"nominal": 50_000}}})),
        Balasan(body=jawaban("Terkirim.")),
    )
    [id_persetujuan] = asyncio.run(asisten.tanya("budi", "sesi-budi", "Transfer 50 ribu")).menunggu

    async def dua_kali() -> None:
        setuju = lambda: asisten.putuskan("budi", "sesi-budi", id_persetujuan, setuju=True)
        await asyncio.gather(setuju(), setuju())

    asyncio.run(dua_kali())
    assert len(kunci) == 2
    assert len(set(kunci)) == 1


def test_galat_tool_menjadi_exception_bukan_pesan_ke_model(server: ServerTiruan) -> None:
    class BankMati(Bank):
        def kartu_milik(self, nasabah: str) -> dict[str, str]:
            raise RuntimeError("jdbc:postgresql://db-inti:5432 timeout")

    server.antre(Balasan(body=jawaban({"functionCall": {"name": "daftar_kartu", "args": {}}})))
    with pytest.raises(RuntimeError, match="db-inti"):
        asyncio.run(rakit(buat_agen(BankMati({}))).tanya("budi", "sesi-budi", "Kartu saya?"))
    assert len(server.permintaan) == 1


def test_penolakan_diteruskan_ke_model(server: ServerTiruan, asisten: Asisten, bank: Bank) -> None:
    id_persetujuan = minta_blokir(server, asisten)
    asyncio.run(asisten.putuskan("budi", "sesi-budi", id_persetujuan, setuju=False))

    assert bank.riwayat == []
    assert "This tool call is rejected." in json.dumps(server.permintaan[-1].body["contents"])


def test_nasabah_lain_tidak_bisa_menyetujui(server: ServerTiruan, asisten: Asisten, bank: Bank) -> None:
    id_persetujuan = minta_blokir(server, asisten)
    with pytest.raises(SessionNotFoundError):
        asyncio.run(asisten.putuskan("siti", "sesi-budi", id_persetujuan, setuju=True))
    assert bank.riwayat == []


def test_agen_yang_berputar_terus_dihentikan(server: ServerTiruan, asisten: Asisten) -> None:
    server.antre(Balasan(body=jawaban({"functionCall": {"name": "daftar_kartu", "args": {}}})))
    with pytest.raises(LlmCallsLimitExceededError):
        asyncio.run(asisten.tanya("budi", "sesi-budi", "Kartu saya apa saja?"))
    assert len(server.permintaan) == 8


@pytest.fixture(scope="module")
def penampung() -> InMemorySpanExporter:
    penampung = InMemorySpanExporter()
    penyedia = TracerProvider()
    penyedia.add_span_processor(SimpleSpanProcessor(penampung))
    trace.set_tracer_provider(penyedia)  # hanya bisa diatur sekali per proses
    return penampung


@pytest.mark.parametrize(
    ("pengaturan", "terekam"),
    [
        ({}, False),
        ({"OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT": "SPAN_AND_EVENT"}, True),
        # Format telemetri lama merekam isi percakapan tanpa diminta.
        ({"ADK_TELEMETRY_SCHEMA_VERSION_OPT_IN": "1"}, True),
    ],
)
def test_isi_percakapan_di_trace(
    server: ServerTiruan,
    asisten: Asisten,
    penampung: InMemorySpanExporter,
    monkeypatch: pytest.MonkeyPatch,
    pengaturan: dict[str, str],
    terekam: bool,
) -> None:
    for nama, nilai in pengaturan.items():
        monkeypatch.setenv(nama, nilai)
    penampung.clear()
    server.antre(Balasan(body=jawaban("Baik.")))
    asyncio.run(asisten.tanya("budi", "sesi-budi", "Nama ibu kandung saya Sri"))

    trace_lengkap = " ".join(str(dict(s.attributes or {})) for s in penampung.get_finished_spans())
    assert "gemini-3.8-flash" in trace_lengkap
    assert ("Nama ibu kandung saya Sri" in trace_lengkap) is terekam


def test_bawaan_adk_yang_harus_diganti() -> None:
    assert LlmAgent(name="polos").canonical_model.model == "gemini-3.5-flash"
    # Kelas yang dipakai untuk mengatur ulangan dan batas waktu masih menunjuk model yang pensiun 20 Oktober 2026.
    assert Gemini(retry_options=types.HttpRetryOptions(attempts=3)).model == "gemini-2.5-flash"
    assert RunConfig().max_llm_calls == 500


def test_bawaan_adk_tidak_mengulang_429(server: ServerTiruan) -> None:
    server.antre(galat(429, "Resource exhausted, please try again later.", "RESOURCE_EXHAUSTED"))
    tanpa_retry = Gemini(model="gemini-3.8-flash", client_kwargs={"vertexai": True, "location": "global"})
    with pytest.raises(ClientError, match="429"):
        asyncio.run(rakit(LlmAgent(name="polos", model=tanpa_retry)).tanya("budi", "sesi-budi", "Halo"))
    assert len(server.permintaan) == 1
