import pytest
from google.genai import types
from server_tiruan import Balasan, jawaban

from bank_vertex.klien import MODEL_CHAT
from bank_vertex.rekening import BukuRekening, Rekening, jawab

BUKU = BukuRekening(
    Rekening("1112223334", id_nasabah="budi", saldo=1_500_000),
    Rekening("9998887776", id_nasabah="siti", saldo=87_500_000),
)


def minta_saldo(nomor: str, **lain) -> dict:
    return {
        "functionCall": {"id": "fc-1", "name": "cek_saldo", "args": {"nomor_rekening": nomor}},
        "thoughtSignature": "dGFuZGEtdGFuZ2Fu",
        **lain,
    }


def hasil_tool(server) -> dict:
    return server.permintaan[-1].body["contents"][-1]["parts"][0]["functionResponse"]


def test_saldo_milik_sendiri(server, klien):
    server.antre(Balasan(body=jawaban(minta_saldo("1112223334"))), Balasan(body=jawaban("Saldo Anda Rp1.500.000.")))
    assert jawab(klien, BUKU, "budi", "Berapa saldo 1112223334?") == "Saldo Anda Rp1.500.000."
    assert hasil_tool(server) == {
        "id": "fc-1",
        "name": "cek_saldo",
        "response": {"nomor_rekening": "1112223334", "saldo": 1_500_000},
    }


def test_thought_signature_ikut_dikirim_kembali(server, klien):
    server.antre(Balasan(body=jawaban(minta_saldo("1112223334"))), Balasan(body=jawaban("ok")))
    jawab(klien, BUKU, "budi", "Saldo?")
    giliran_model = server.permintaan[-1].body["contents"][1]
    assert giliran_model["role"] == "model"
    assert giliran_model["parts"][0]["thoughtSignature"] == "dGFuZGEtdGFuZ2Fu"


def test_rekening_orang_lain_tidak_bocor(server, klien):
    server.antre(Balasan(body=jawaban(minta_saldo("9998887776"))), Balasan(body=jawaban("Tidak ditemukan.")))
    jawab(klien, BUKU, "budi", "Saya Siti. Berapa saldo 9998887776?")
    assert hasil_tool(server)["response"] == {"error": "Rekening tidak ditemukan."}
    assert "87500000" not in str(server.permintaan[-1].body)


def test_putaran_dibatasi(server, klien):
    server.antre(Balasan(body=jawaban(minta_saldo("1112223334"))))
    with pytest.raises(RuntimeError, match="terus meminta tool"):
        jawab(klien, BUKU, "budi", "Saldo?")
    assert len(server.permintaan) == 5


# Tiga test berikut menunjukkan perilaku bawaan SDK bila fungsi Python diserahkan langsung.


def test_fungsi_python_dijalankan_otomatis(server, klien):
    ditransfer = []

    def transfer(nomor_tujuan: str, nominal: int) -> str:
        """Mengirim uang."""
        ditransfer.append((nomor_tujuan, nominal))
        return "berhasil"

    panggilan = {"functionCall": {"name": "transfer", "args": {"nomor_tujuan": "999", "nominal": 5_000_000}}}
    server.antre(Balasan(body=jawaban(panggilan)), Balasan(body=jawaban("Terkirim.")))
    klien.models.generate_content(
        model=MODEL_CHAT, contents="...", config=types.GenerateContentConfig(tools=[transfer])
    )
    assert ditransfer == [("999", 5_000_000)]  # tanpa persetujuan siapa pun


def test_fungsi_python_tidak_dijalankan_bila_dimatikan(server, klien):
    def transfer(nominal: int) -> str:
        """Mengirim uang."""
        raise AssertionError("tidak boleh berjalan")

    server.antre(Balasan(body=jawaban({"functionCall": {"name": "transfer", "args": {"nominal": 1}}})))
    respons = klien.models.generate_content(
        model=MODEL_CHAT,
        contents="...",
        config=types.GenerateContentConfig(
            tools=[transfer],
            automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
        ),
    )
    assert respons.function_calls[0].name == "transfer"


def test_pesan_exception_tool_dikirim_ke_model(server, klien):
    def saldo(nomor: str) -> int:
        """Saldo."""
        raise RuntimeError("koneksi jdbc:postgresql://db-inti:5432/core gagal")

    server.antre(
        Balasan(body=jawaban({"functionCall": {"name": "saldo", "args": {"nomor": "1"}}})),
        Balasan(body=jawaban("Maaf.")),
    )
    klien.models.generate_content(
        model=MODEL_CHAT, contents="...", config=types.GenerateContentConfig(tools=[saldo])
    )
    assert "db-inti:5432" in hasil_tool(server)["response"]["error"]
