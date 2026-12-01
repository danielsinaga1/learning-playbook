"""Tool HSE multi-tenant untuk agent LangChain/LangGraph. Semua data fiktif."""

import json
from dataclasses import dataclass
from datetime import date

from pydantic import BaseModel, Field
from langchain.tools import ToolRuntime, tool


@dataclass(frozen=True)
class KonteksTenant:
    """Diisi server dari token login, bukan dari model."""

    tenant_id: str
    user_id: str
    boleh_menulis: bool = False


INSIDEN = {
    "INS-101": {"tenant": "tambang-a", "judul": "Hampir tertabrak dump truck di haul road", "jenis": "near miss", "status": "terbuka"},
    "INS-102": {"tenant": "tambang-a", "judul": "Tergelincir di tangga conveyor", "jenis": "first aid", "status": "ditutup"},
    "INS-201": {"tenant": "migas-b", "judul": "Kebocoran gas H2S di separator", "jenis": "process safety", "status": "terbuka"},
}
TINDAKAN: list[dict] = []


class InsidenTidakDitemukan(LookupError):
    """Dipakai juga untuk insiden milik tenant lain, supaya keberadaannya tidak bocor."""


def band_risiko(skor: int) -> str:
    # Band contoh; setiap perusahaan punya matriks risiko sendiri.
    if skor >= 15:
        return "ekstrem"
    if skor >= 10:
        return "tinggi"
    if skor >= 5:
        return "sedang"
    return "rendah"


@tool(response_format="content_and_artifact")
def cari_insiden(kata_kunci: str, runtime: ToolRuntime[KonteksTenant]) -> tuple[str, list[dict]]:
    """Cari insiden HSE milik tenant aktif berdasarkan kata kunci pada judul, contoh "dump truck"."""
    tenant = runtime.context.tenant_id
    hasil = [
        {"id": id_, **data}
        for id_, data in INSIDEN.items()
        if data["tenant"] == tenant and kata_kunci.lower() in data["judul"].lower()
    ]
    ringkas = "; ".join(f"{h['id']}: {h['judul']} ({h['status']})" for h in hasil)
    return ringkas or "Tidak ada insiden yang cocok.", hasil


@tool
def ambil_insiden(id_insiden: str, runtime: ToolRuntime[KonteksTenant]) -> str:
    """Ambil detail satu insiden milik tenant aktif berdasarkan ID, contoh INS-101."""
    data = INSIDEN.get(id_insiden)
    if data is None or data["tenant"] != runtime.context.tenant_id:
        raise InsidenTidakDitemukan(id_insiden)
    return json.dumps({"id": id_insiden, **{k: v for k, v in data.items() if k != "tenant"}})


class InputNilaiRisiko(BaseModel):
    kemungkinan: int = Field(ge=1, le=5, description="1 = hampir mustahil, 5 = hampir pasti terjadi")
    konsekuensi: int = Field(ge=1, le=5, description="1 = tidak signifikan, 5 = fatal")


@tool(args_schema=InputNilaiRisiko)
def nilai_risiko(kemungkinan: int, konsekuensi: int) -> str:
    """Hitung skor risiko matriks 5x5 (kemungkinan x konsekuensi) beserta band-nya."""
    skor = kemungkinan * konsekuensi
    return f"skor {skor}, band {band_risiko(skor)}"


@tool
def buat_tindakan_korektif(id_insiden: str, deskripsi: str, tenggat: date, runtime: ToolRuntime[KonteksTenant]) -> str:
    """Buat tindakan korektif (CAPA) untuk insiden milik tenant aktif. Aksi tulis: dijalankan setelah disetujui manusia."""
    if not runtime.context.boleh_menulis:
        raise PermissionError("pengguna tidak punya izin menulis")
    data = INSIDEN.get(id_insiden)
    if data is None or data["tenant"] != runtime.context.tenant_id:
        raise InsidenTidakDitemukan(id_insiden)
    nomor = f"CAPA-{len(TINDAKAN) + 1:03d}"
    TINDAKAN.append({"id": nomor, "insiden": id_insiden, "deskripsi": deskripsi, "tenggat": tenggat.isoformat(),
                     "tenant": runtime.context.tenant_id, "dibuat_oleh": runtime.context.user_id})
    return f"{nomor} dibuat untuk {id_insiden}, tenggat {tenggat.isoformat()}"


def panggil_sistem_izin(tenant_id: str, nomor_izin: str) -> str:
    """Pengganti klien HTTP ke sistem permit to work; test menggantinya untuk mensimulasikan timeout."""
    izin = {("tambang-a", "PTW-7"): "aktif sampai 17:00, pekerjaan panas di area crusher"}
    return izin.get((tenant_id, nomor_izin), "izin tidak ditemukan")


@tool
def status_izin_kerja(nomor_izin: str, runtime: ToolRuntime[KonteksTenant]) -> str:
    """Cek status permit to work (izin kerja) milik tenant aktif, contoh PTW-7. Hanya membaca."""
    return panggil_sistem_izin(runtime.context.tenant_id, nomor_izin)


SEMUA_TOOL = [cari_insiden, ambil_insiden, nilai_risiko, buat_tindakan_korektif, status_izin_kerja]
