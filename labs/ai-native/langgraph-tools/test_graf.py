import pytest
from langgraph.prebuilt.tool_node import ToolInvocationError

from graf_langgraph import bangun_graf
from hse_tools import InsidenTidakDitemukan, KonteksTenant
from model_palsu import ai_tool, model_dari, panggil

TAMBANG = KonteksTenant(tenant_id="tambang-a", user_id="u-7")
MIGAS = KonteksTenant(tenant_id="migas-b", user_id="u-9")


def jalankan(*giliran, konteks=TAMBANG, **opsi):
    graf = bangun_graf(model_dari(*giliran), **opsi)
    return graf.invoke({"messages": [{"role": "user", "content": "tolong cek"}]}, context=konteks)


def pesan_tool(hasil):
    return [m for m in hasil["messages"] if m.type == "tool"]


def test_tenant_hanya_melihat_insidennya_sendiri():
    cari_gas = ai_tool(panggil("cari_insiden", {"kata_kunci": "gas"}, "c1"))
    assert pesan_tool(jalankan(cari_gas, "ok"))[0].content == "Tidak ada insiden yang cocok."
    assert pesan_tool(jalankan(cari_gas, "ok", konteks=MIGAS))[0].content.startswith("INS-201")


def test_tenant_id_dari_model_diabaikan():
    serangan = ai_tool(panggil("cari_insiden", {"kata_kunci": "gas", "tenant_id": "migas-b"}, "c1"))
    [hasil] = pesan_tool(jalankan(serangan, "ok"))
    assert (hasil.status, hasil.content, hasil.artifact) == ("success", "Tidak ada insiden yang cocok.", [])


def test_argumen_tidak_valid_kembali_ke_model_lalu_diperbaiki():
    salah = ai_tool(panggil("nilai_risiko", {"kemungkinan": 7, "konsekuensi": 5}, "c1"))
    benar = ai_tool(panggil("nilai_risiko", {"kemungkinan": 5, "konsekuensi": 5}, "c2"))
    pertama, kedua = pesan_tool(jalankan(salah, benar, "Risiko ekstrem."))
    assert pertama.status == "error"
    assert "kemungkinan: Input should be less than or equal to 5" in pertama.content
    assert (kedua.status, kedua.content) == ("success", "skor 25, band ekstrem")


def test_toolnode_bawaan_melempar_exception_dari_dalam_tool():
    with pytest.raises(InsidenTidakDitemukan):
        jalankan(ai_tool(panggil("ambil_insiden", {"id_insiden": "INS-201"}, "c1")), "ok", handle_tool_errors=None)


def test_handler_sempit_menghilangkan_penanganan_argumen_tidak_valid():
    def hanya_insiden_hilang(e: InsidenTidakDitemukan) -> str:
        return "tidak ditemukan"

    salah = ai_tool(panggil("nilai_risiko", {"kemungkinan": 7, "konsekuensi": 5}, "c1"))
    with pytest.raises(ToolInvocationError):
        jalankan(salah, "ok", handle_tool_errors=hanya_insiden_hilang)


def test_insiden_tenant_lain_dijawab_sama_dengan_tidak_ada():
    lain = pesan_tool(jalankan(ai_tool(panggil("ambil_insiden", {"id_insiden": "INS-201"}, "c1")), "ok"))[0]
    tidak_ada = pesan_tool(jalankan(ai_tool(panggil("ambil_insiden", {"id_insiden": "INS-201"}, "c1")), "ok",
                                    konteks=KonteksTenant(tenant_id="tambang-c", user_id="u-1")))[0]
    assert lain.status == tidak_ada.status == "error"
    assert lain.content == tidak_ada.content == "Insiden INS-201 tidak ditemukan untuk tenant ini. Cari dulu dengan cari_insiden."


def test_parallel_tool_call_dijawab_per_id():
    dua = ai_tool(panggil("cari_insiden", {"kata_kunci": "truck"}, "a"),
                  panggil("nilai_risiko", {"kemungkinan": 4, "konsekuensi": 5}, "b"))
    hasil = pesan_tool(jalankan(dua, "ok"))
    assert [(m.tool_call_id, m.content) for m in hasil] == [
        ("a", "INS-101: Hampir tertabrak dump truck di haul road (terbuka)"),
        ("b", "skor 20, band ekstrem"),
    ]


def test_artifact_untuk_aplikasi_tidak_masuk_konten_untuk_model():
    [hasil] = pesan_tool(jalankan(ai_tool(panggil("cari_insiden", {"kata_kunci": "tangga"}, "c1")), "ok"))
    assert hasil.content == "INS-102: Tergelincir di tangga conveyor (ditutup)"
    assert hasil.artifact == [{"id": "INS-102", "tenant": "tambang-a", "judul": "Tergelincir di tangga conveyor",
                               "jenis": "first aid", "status": "ditutup"}]
