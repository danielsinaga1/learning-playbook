import pytest
from langgraph.types import Command

import hse_tools
from agen_langchain import bangun_agen
from hse_tools import KonteksTenant
from model_palsu import ai_tool, model_dari, panggil

PENULIS = KonteksTenant(tenant_id="tambang-a", user_id="u-7", boleh_menulis=True)
PEMBACA = KonteksTenant(tenant_id="tambang-a", user_id="u-8", boleh_menulis=False)
CAPA = {"id_insiden": "INS-101", "deskripsi": "Pasang rambu dan spotter di persimpangan haul road", "tenggat": "2026-12-15"}


def mulai(*giliran, thread="t1", konteks=PENULIS, **kw):
    agen = bangun_agen(model_dari(*giliran), jeda_retry=0)
    cfg = {"configurable": {"thread_id": thread}}
    return agen, cfg, agen.invoke({"messages": [{"role": "user", "content": "tolong"}]}, cfg, context=konteks, **kw)


def pesan_tool(messages):
    return [(m.status, m.content) for m in messages if m.type == "tool"]


def test_aksi_tulis_menunggu_persetujuan_lalu_dijalankan():
    agen, cfg, hasil = mulai(ai_tool(panggil("buat_tindakan_korektif", CAPA, "w1")), "CAPA-001 dibuat.")
    [jeda] = hasil["__interrupt__"]
    assert jeda.value["action_requests"][0]["name"] == "buat_tindakan_korektif"
    assert hse_tools.TINDAKAN == []  # belum ada efek samping sebelum disetujui

    akhir = agen.invoke(Command(resume={"decisions": [{"type": "approve"}]}), cfg, context=PENULIS)
    assert pesan_tool(akhir["messages"]) == [("success", "CAPA-001 dibuat untuk INS-101, tenggat 2026-12-15")]
    assert hse_tools.TINDAKAN[0]["dibuat_oleh"] == "u-7"


def test_penolakan_tidak_menjalankan_tool_dan_alasannya_sampai_ke_model():
    agen, cfg, hasil = mulai(ai_tool(panggil("buat_tindakan_korektif", CAPA, "w1")), "Baik, ditunda.", version="v2")
    assert len(hasil.interrupts) == 1
    akhir = agen.invoke(Command(resume={"decisions": [{"type": "reject", "message": "Tunggu hasil investigasi."}]}),
                        cfg, context=PENULIS, version="v2")
    assert hse_tools.TINDAKAN == []
    assert pesan_tool(akhir.value["messages"]) == [
        ("error", "User rejected the tool call for `buat_tindakan_korektif` with reason: Tunggu hasil investigasi.")]


def test_izin_tulis_tetap_dicek_di_tool_walau_disetujui():
    agen, cfg, _ = mulai(ai_tool(panggil("buat_tindakan_korektif", CAPA, "w1")), "Tidak punya izin.", konteks=PEMBACA)
    akhir = agen.invoke(Command(resume={"decisions": [{"type": "approve"}]}), cfg, context=PEMBACA)
    assert pesan_tool(akhir["messages"]) == [("error", "buat_tindakan_korektif: ditolak, pengguna tidak punya izin menulis.")]
    assert hse_tools.TINDAKAN == []


def test_retry_hanya_untuk_error_sementara(monkeypatch):
    jumlah = {"n": 0}

    def kadang_timeout(tenant_id, nomor_izin):
        jumlah["n"] += 1
        if jumlah["n"] < 3:
            raise TimeoutError("sistem izin lambat")
        return "aktif sampai 17:00"

    monkeypatch.setattr(hse_tools, "panggil_sistem_izin", kadang_timeout)
    _, _, hasil = mulai(ai_tool(panggil("status_izin_kerja", {"nomor_izin": "PTW-7"}, "p1")), "Izin aktif.")
    assert jumlah["n"] == 3  # 1 percobaan + 2 retry
    assert pesan_tool(hasil["messages"]) == [("success", "aktif sampai 17:00")]


def test_retry_habis_diterjemahkan_jadi_pesan_aman(monkeypatch):
    def selalu_timeout(tenant_id, nomor_izin):
        raise TimeoutError("10.0.3.7:8443 read timeout")  # detail internal

    monkeypatch.setattr(hse_tools, "panggil_sistem_izin", selalu_timeout)
    _, _, hasil = mulai(ai_tool(panggil("status_izin_kerja", {"nomor_izin": "PTW-7"}, "p1")), "Sistem izin tidak merespons.")
    [(status, isi)] = pesan_tool(hasil["messages"])
    assert status == "error" and "10.0.3.7" not in isi
    assert isi == "status_izin_kerja: sistem izin kerja tidak merespons. Sampaikan ke pengguna, jangan menebak statusnya."


def test_error_tak_terduga_tidak_dikirim_ke_model(monkeypatch):
    def rusak(tenant_id, nomor_izin):
        raise KeyError("kolom_internal_db")

    monkeypatch.setattr(hse_tools, "panggil_sistem_izin", rusak)
    with pytest.raises(KeyError, match="kolom_internal_db"):
        mulai(ai_tool(panggil("status_izin_kerja", {"nomor_izin": "PTW-7"}, "p1")), "x")


def test_batas_panggilan_tool_per_run():
    berulang = [ai_tool(panggil("cari_insiden", {"kata_kunci": "truck"}, f"c{i}")) for i in range(12)]
    _, _, hasil = mulai(*berulang, "Selesai.")
    status = [s for s, _ in pesan_tool(hasil["messages"])]
    assert status.count("success") == 8 and status.count("error") == 4
    assert pesan_tool(hasil["messages"])[-1][1] == "Tool call limit exceeded. Do not make additional tool calls."
