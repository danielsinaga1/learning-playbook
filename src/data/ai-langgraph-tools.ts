import type { Block, Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';

/*
 * Modul "Tool Calling Mendalam: LangChain v1 & LangGraph" untuk track AI Engineer: LangChain & LangGraph.
 * Kode dari labs/ai-native/langgraph-tools (25 test pytest, model tiruan tanpa API key).
 */

export const aiLanggraphToolsSource = 'Tool calling LangChain v1 & LangGraph: labs/ai-native/langgraph-tools, diuji dengan langchain 1.5.2, langchain-core 1.8.5, langgraph 1.2.24, Python 3.12 (1 Desember 2026)';

const list = (items: string[]): Block => ({ type: 'list', items });
const py = (judul: string, isi: string): Block => code(judul, isi, 'python');

export const aieToolCallingModule: Omit<Module, 'code'> = {
  id: 'aie-tool-calling-langgraph',
  title: 'Tool Calling Mendalam: LangChain v1 & LangGraph (ToolRuntime, ToolNode, Error, Retry, Approval & Test)',
  summary: 'Tool multi-tenant yang tenant-nya tidak bisa dipalsukan model (ToolRuntime), skema yang dilihat model, ToolNode dan perilaku error bawaannya, jebakan handler custom, middleware LangChain v1 (ToolErrorMiddleware, ToolRetryMiddleware, ToolCallLimitMiddleware, HumanInTheLoopMiddleware), interrupt dan resume, serta cara menguji semuanya tanpa API key.',
  track: 'AI Engineer: LangChain & LangGraph', source: aiLanggraphToolsSource, duration: '2–3 jam', level: 'Hard',
  blocks: [
    paragraph('Modul ini melanjutkan [LangChain v1 & create_agent](#llm.aie-langchain-v1) dan [LangGraph: State, Node & Edge](#llm.aie-langgraph-dasar), dan memakai prinsip desain tool dari [Tool Calling tanpa framework](#llm.agent-tool-calling). Domainnya aplikasi HSE multi-tenant (data fiktif): mencari insiden, menilai risiko, mengecek izin kerja, dan membuat tindakan korektif yang butuh persetujuan manusia. Semua perilaku yang dibahas dibuktikan oleh 25 test dengan model tiruan, jadi bisa dijalankan tanpa API key.'),
    table(['Langkah', 'Objek di LangChain', 'Isi penting'], [
      ['Model meminta tool', '`AIMessage.tool_calls`', 'Daftar `{"name", "args", "id", "type": "tool_call"}`; bisa lebih dari satu (parallel)'],
      ['Aplikasi menjalankan tool', '`ToolNode` (LangGraph) atau node tools di `create_agent`', 'Validasi argumen dengan skema, menyuntikkan runtime, menangani error'],
      ['Hasil kembali ke model', '`ToolMessage`', '`content`, `tool_call_id` yang sama, `status` (`success`/`error`), opsional `artifact`'],
    ]),
    heading('Mendefinisikan tool'),
    py('langgraph-tools/hse_tools.py', `"""Tool HSE multi-tenant untuk agent LangChain/LangGraph. Semua data fiktif."""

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


SEMUA_TOOL = [cari_insiden, ambil_insiden, nilai_risiko, buat_tindakan_korektif, status_izin_kerja]`),
    list([
      'Docstring menjadi deskripsi tool, dan type hint atau `args_schema` Pydantic menjadi skema argumen. Batas `Field(ge=1, le=5)` dan deskripsi field ikut terkirim ke model.',
      'Parameter `runtime: ToolRuntime[KonteksTenant]` **tidak terlihat oleh model**. Isinya disuntikkan saat eksekusi: `context` (diisi server dari token), `state`, `tool_call_id`, `store`, `stream_writer`, dan lainnya. Tenant diambil dari sini, tidak pernah dari argumen.',
      '`response_format="content_and_artifact"` memisahkan teks ringkas untuk model (`content`) dari data lengkap untuk aplikasi atau UI (`artifact`), yang tidak dikirim ke model.',
      'Insiden milik tenant lain dijawab dengan exception yang sama dengan insiden yang tidak ada, supaya keberadaannya tidak bocor.',
    ]),
    code('Skema yang benar-benar dilihat model (output nyata tool_call_schema)', `cari_insiden: {"description": "Cari insiden HSE milik tenant aktif berdasarkan kata kunci pada judul, contoh \\"dump truck\\".", "properties": {"kata_kunci": {"title": "Kata Kunci", "type": "string"}}, "required": ["kata_kunci"], "title": "cari_insiden", "type": "object"}
nilai_risiko: {"description": "Hitung skor risiko matriks 5x5 (kemungkinan x konsekuensi) beserta band-nya.", "properties": {"kemungkinan": {"description": "1 = hampir mustahil, 5 = hampir pasti terjadi", "maximum": 5, "minimum": 1, "title": "Kemungkinan", "type": "integer"}, "konsekuensi": {"description": "1 = tidak signifikan, 5 = fatal", "maximum": 5, "minimum": 1, "title": "Konsekuensi", "type": "integer"}}, "required": ["kemungkinan", "konsekuensi"], "title": "nilai_risiko", "type": "object"}`, 'text'),
    py('langgraph-tools/test_tools.py', `import pytest

from hse_tools import band_risiko, buat_tindakan_korektif, cari_insiden, nilai_risiko


def properti(t) -> dict:
    return t.tool_call_schema.model_json_schema()["properties"]


def test_runtime_dan_tenant_tidak_terlihat_oleh_model():
    assert set(properti(cari_insiden)) == {"kata_kunci"}
    assert set(properti(buat_tindakan_korektif)) == {"id_insiden", "deskripsi", "tenggat"}


def test_batas_nilai_ikut_terkirim_di_skema():
    kemungkinan = properti(nilai_risiko)["kemungkinan"]
    assert (kemungkinan["minimum"], kemungkinan["maximum"]) == (1, 5)
    assert "hampir pasti" in kemungkinan["description"]


@pytest.mark.parametrize(("skor", "band"), [(1, "rendah"), (4, "rendah"), (5, "sedang"), (9, "sedang"),
                                            (10, "tinggi"), (12, "tinggi"), (15, "ekstrem"), (25, "ekstrem")])
def test_band_risiko(skor, band):
    assert band_risiko(skor) == band`),
    heading('Menguji tanpa API key: model tiruan'),
    paragraph('`GenericFakeChatModel` dari `langchain_core` mengembalikan pesan sesuai skrip, tetapi tidak mengimplementasikan `bind_tools`. Subclass kecil yang mengembalikan dirinya sendiri cukup untuk `create_agent` dan graf LangGraph. Dengan begitu, setiap perilaku harness (validasi, error, approval, batas) bisa diuji secara deterministik. Kualitas keputusan model asli diuji terpisah lewat eval (lihat [Evaluasi Agent](#llm.agent-evaluasi)).'),
    py('langgraph-tools/model_palsu.py', `"""Model tiruan untuk test: tanpa API key, keluaran bisa diatur, mencatat pesan yang diterimanya."""

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage


class ModelPalsu(GenericFakeChatModel):
    """Mengembalikan AIMessage sesuai skrip; bind_tools tidak mengubah apa pun."""

    def bind_tools(self, tools, **kwargs):
        return self


def panggil(nama: str, args: dict, id_: str) -> dict:
    return {"name": nama, "args": args, "id": id_, "type": "tool_call"}


def model_dari(*giliran: AIMessage | str) -> ModelPalsu:
    return ModelPalsu(messages=iter(giliran))


def ai_tool(*panggilan: dict) -> AIMessage:
    return AIMessage(content="", tool_calls=list(panggilan))`),
    heading('LangGraph: ToolNode dan tools_condition'),
    py('langgraph-tools/graf_langgraph.py', `"""Graf LangGraph eksplisit: model -> ToolNode -> model, dengan konteks tenant dan penanganan error."""

from langgraph.graph import START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.prebuilt.tool_node import ToolInvocationError

from hse_tools import SEMUA_TOOL, InsidenTidakDitemukan, KonteksTenant


def pesan_error_tool(e: InsidenTidakDitemukan | ToolInvocationError) -> str:
    # Tipe parameter pertama menentukan exception yang ditangani; exception lain tetap dilempar.
    # Handler custom MENGGANTIKAN handler bawaan, jadi ToolInvocationError (argumen tidak valid) harus disebut lagi.
    if isinstance(e, ToolInvocationError):
        return e.message
    return f"Insiden {e.args[0]} tidak ditemukan untuk tenant ini. Cari dulu dengan cari_insiden."


def bangun_graf(model, *, handle_tool_errors=pesan_error_tool):
    model_dengan_tool = model.bind_tools(SEMUA_TOOL)

    def panggil_model(state: MessagesState) -> dict:
        return {"messages": [model_dengan_tool.invoke(state["messages"])]}

    if handle_tool_errors is None:  # perilaku bawaan ToolNode
        tool_node = ToolNode(SEMUA_TOOL)
    else:
        tool_node = ToolNode(SEMUA_TOOL, handle_tool_errors=handle_tool_errors)

    builder = StateGraph(MessagesState, context_schema=KonteksTenant)
    builder.add_node("model", panggil_model)
    builder.add_node("tools", tool_node)
    builder.add_edge(START, "model")
    builder.add_conditional_edges("model", tools_condition)  # ada tool_calls -> "tools", selain itu -> END
    builder.add_edge("tools", "model")
    return builder.compile()


if __name__ == "__main__":
    from model_palsu import ai_tool, model_dari, panggil

    model = model_dari(ai_tool(panggil("cari_insiden", {"kata_kunci": "dump truck"}, "c1")), "INS-101 masih terbuka.")
    hasil = bangun_graf(model).invoke(
        {"messages": [{"role": "user", "content": "Ada insiden dump truck?"}]},
        context=KonteksTenant(tenant_id="tambang-a", user_id="u-7"),
    )
    for m in hasil["messages"]:
        print(f"{m.type:>5}: {m.content or m.tool_calls}")`),
    code('Output python graf_langgraph.py', `human: Ada insiden dump truck?
   ai: [{'name': 'cari_insiden', 'args': {'kata_kunci': 'dump truck'}, 'id': 'c1', 'type': 'tool_call'}]
 tool: INS-101: Hampir tertabrak dump truck di haul road (terbuka)
   ai: INS-101 masih terbuka.`, 'text'),
    paragraph('Konteks tenant dikirim lewat `graph.invoke(..., context=KonteksTenant(...))` dan `StateGraph(..., context_schema=KonteksTenant)`. Bila model menyelipkan argumen tambahan `tenant_id`, argumen itu diabaikan karena tidak ada di skema, dan hasilnya tetap milik tenant dari konteks (dibuktikan di test).'),
    table(['`handle_tool_errors`', 'Perilaku (langgraph-prebuilt 1.1.3)'], [
      ['Tidak diisi (bawaan)', 'Hanya `ToolInvocationError` (argumen dari model tidak valid) yang dikembalikan ke model sebagai `ToolMessage` error. Exception lain dari dalam tool **dilempar** dan run graf gagal.'],
      ['`True`, tipe exception, atau tuple tipe', 'Pesan memakai template berisi `repr(e)`; detail internal exception bisa terkirim ke model'],
      ['String', 'Pesan tetap itu untuk semua error yang ditangani'],
      ['Fungsi', 'Hanya exception yang sesuai anotasi tipe parameter pertama yang ditangani; isi `ToolMessage` adalah nilai kembalian fungsi'],
    ]),
    callout('warn', 'Temuan lab: handler custom mengganti handler bawaan', 'Handler `def h(e: InsidenTidakDitemukan) -> str` membuat `ToolInvocationError` tidak lagi ditangani. Akibatnya argumen tidak valid dari model, misalnya `kemungkinan=7`, langsung membuat graf crash, padahal dengan perilaku bawaan model akan menerima pesan error dan memperbaikinya. Sertakan keduanya di anotasi: `InsidenTidakDitemukan | ToolInvocationError`.'),
    py('langgraph-tools/test_graf.py', `import pytest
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
                               "jenis": "first aid", "status": "ditutup"}]`),
    heading('LangChain v1: create_agent dengan middleware'),
    py('langgraph-tools/agen_langchain.py', `"""Agent LangChain v1: create_agent + middleware untuk error, retry, batas panggilan, dan persetujuan manusia."""

from langchain.agents import create_agent
from langchain.agents.middleware import (
    HumanInTheLoopMiddleware,
    ToolCallLimitMiddleware,
    ToolErrorMiddleware,
    ToolRetryMiddleware,
)
from langgraph.checkpoint.memory import InMemorySaver

from hse_tools import SEMUA_TOOL, InsidenTidakDitemukan, KonteksTenant


def kesalahan_untuk_model(exc: Exception, request) -> str | None:
    nama = request.tool_call["name"]
    if isinstance(exc, InsidenTidakDitemukan):
        return f"{nama}: insiden {exc.args[0]} tidak ditemukan untuk tenant ini."
    if isinstance(exc, PermissionError):
        return f"{nama}: ditolak, pengguna tidak punya izin menulis."
    if isinstance(exc, TimeoutError):
        return f"{nama}: sistem izin kerja tidak merespons. Sampaikan ke pengguna, jangan menebak statusnya."
    return None  # exception lain tetap dilempar, detail internal tidak sampai ke model


def bangun_agen(model, *, jeda_retry: float = 1.0):
    return create_agent(
        model,
        tools=SEMUA_TOOL,
        system_prompt="Kamu asisten HSE. Jawab hanya dari hasil tool, jangan menebak data insiden.",
        context_schema=KonteksTenant,
        middleware=[
            ToolErrorMiddleware(kesalahan_untuk_model),  # pertama di daftar = lapisan paling luar
            ToolRetryMiddleware(  # hanya tool baca yang idempoten, hanya error sementara
                tools=["status_izin_kerja"],
                retry_on=(TimeoutError, ConnectionError),
                max_retries=2,
                initial_delay=jeda_retry,
                on_failure="error",  # biarkan ToolErrorMiddleware yang menerjemahkan
            ),
            ToolCallLimitMiddleware(run_limit=8),
            HumanInTheLoopMiddleware(interrupt_on={"buat_tindakan_korektif": True}),
        ],
        checkpointer=InMemorySaver(),  # wajib untuk interrupt dan resume
    )`),
    table(['Middleware', 'Yang perlu diingat'], [
      ['`ToolErrorMiddleware(on_error)`', 'Opt-in: hanya exception yang dikembalikan string oleh `on_error` diubah menjadi `ToolMessage(status="error")`; `None` berarti exception dilempar. Error validasi argumen sudah ditangani `ToolNode` sebelum tool jalan, jadi tidak sampai ke middleware ini.'],
      ['`ToolRetryMiddleware`', 'Bawaan `retry_on` mengulang **semua** exception yang tidak terklasifikasi, termasuk "tidak ditemukan" dan "tidak berizin". Batasi `tools` ke tool baca yang idempoten dan `retry_on` ke error sementara. `on_failure`: `"continue"`, `"error"`, atau fungsi.'],
      ['`ToolCallLimitMiddleware`', '`run_limit` per invocation dan `thread_limit` per thread. `exit_behavior="continue"` (bawaan) memblokir panggilan berlebih dengan pesan error, `"end"` menghentikan run, `"error"` melempar exception.'],
      ['`HumanInTheLoopMiddleware`', '`interrupt_on` per nama tool; keputusan `approve`, `edit`, `reject`, `respond`. Mode bawaan `"batched"` (satu interrupt per giliran model); butuh checkpointer.'],
    ]),
    callout('info', 'Urutan middleware', 'Middleware pertama di daftar adalah lapisan paling luar. Agar error yang tersisa setelah retry habis diterjemahkan menjadi pesan aman, `ToolErrorMiddleware` ditaruh sebelum `ToolRetryMiddleware`, dan retry memakai `on_failure="error"`.'),
    heading('Persetujuan manusia: interrupt dan resume'),
    list([
      'Saat model memanggil `buat_tindakan_korektif`, run berhenti sebelum tool jalan. Dengan `invoke` biasa, hasilnya memuat kunci `__interrupt__` berisi `action_requests` dan `review_configs`. Dengan `invoke(..., version="v2")`, hasilnya `GraphOutput` dengan atribut `.interrupts` dan `.value`.',
      'Lanjutkan di thread yang sama: `agent.invoke(Command(resume={"decisions": [{"type": "approve"}]}), config, context=...)`.',
      'Bila ditolak dengan alasan, tool tidak dijalankan dan model menerima `ToolMessage` error: "User rejected the tool call for `buat_tindakan_korektif` with reason: Tunggu hasil investigasi."',
      'Persetujuan bukan pengganti otorisasi: tool tetap memeriksa izin pengguna dari konteks (test `izin_tulis_tetap_dicek_di_tool_walau_disetujui`).',
    ]),
    py('langgraph-tools/test_agen.py', `import pytest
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
        ("error", "User rejected the tool call for \`buat_tindakan_korektif\` with reason: Tunggu hasil investigasi.")]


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
    assert pesan_tool(hasil["messages"])[-1][1] == "Tool call limit exceeded. Do not make additional tool calls."`),
    heading('Checklist produksi'),
    list([
      'Identitas, tenant, dan izin datang dari konteks runtime yang diisi server, bukan dari argumen model.',
      'Tool tulis idempoten (kunci idempotency dari `tool_call_id` atau ID bisnis) dan dijaga persetujuan manusia.',
      'Retry hanya untuk error sementara pada tool yang aman diulang.',
      'Pesan error ke model ringkas, bisa ditindaklanjuti, dan tanpa detail internal; error tak terduga dilempar dan dicatat.',
      'Batas jumlah panggilan tool dan langkah graf (`ToolCallLimitMiddleware`, `recursion_limit`).',
      'Log setiap panggilan tool dengan tenant, `tool_call_id`, durasi, dan status.',
      'Hasil tool diperlakukan sebagai data yang belum dipercaya (prompt injection), lihat [Keamanan LLM](#llm.ai8-keamanan-llm).',
    ]),
    heading('Menjalankan lab'),
    code('Perintah', `cd labs/ai-native/langgraph-tools
uv venv --python 3.12 && source .venv/bin/activate    # Windows: .venv\\Scripts\\activate
uv pip install -r requirements.txt
pytest -q          # 25 passed, tanpa API key`, 'bash'),
    ...quiz([
      ['LGT-01', 'Mengapa `tenant_id` tidak dijadikan argumen tool?', 'Argumen diisi model, sehingga bisa dipalsukan lewat prompt injection atau halusinasi. Tenant diambil dari `ToolRuntime.context` yang diisi server dari token. Test membuktikan argumen tambahan `tenant_id` dari model diabaikan dan hasilnya tetap milik tenant di konteks.'],
      ['LGT-02', '`ToolNode` dipakai tanpa `handle_tool_errors`, lalu tool melempar `LookupError`. Apa yang terjadi?', 'Exception dilempar dan run graf gagal. Secara bawaan hanya `ToolInvocationError` (argumen tidak valid dari model) yang diubah menjadi `ToolMessage` error. Exception dari dalam tool harus ditangani eksplisit, dengan handler atau `ToolErrorMiddleware`.'],
      ['LGT-03', 'Kamu memasang handler `def h(e: InsidenTidakDitemukan) -> str` di `ToolNode`. Apa efek sampingnya?', 'Handler custom menggantikan handler bawaan, sehingga `ToolInvocationError` tidak lagi ditangani: argumen tidak valid dari model membuat graf crash, bukan dikembalikan ke model untuk diperbaiki. Pakai anotasi union `InsidenTidakDitemukan | ToolInvocationError`.'],
      ['LGT-04', '`ToolRetryMiddleware` dipasang dengan setelan bawaan untuk semua tool. Apa risikonya?', 'Setelan bawaan `retry_on` mengulang semua exception yang tidak terklasifikasi, termasuk "tidak ditemukan", "tidak berizin", dan kegagalan tool tulis. Akibatnya latensi bertambah dan efek samping bisa terduplikasi. Batasi ke tool baca yang idempoten dan ke error sementara seperti timeout.'],
      ['LGT-05', 'Bagaimana urutan middleware memengaruhi kombinasi `ToolErrorMiddleware` dan `ToolRetryMiddleware`?', 'Middleware pertama di daftar adalah lapisan paling luar. `ToolErrorMiddleware` ditaruh lebih dulu (luar) dan `ToolRetryMiddleware` sesudahnya (dalam) dengan `on_failure="error"`, supaya error yang tersisa setelah retry habis diterjemahkan menjadi pesan aman untuk model.'],
      ['LGT-06', 'Apa gunanya `response_format="content_and_artifact"`?', '`content` berisi ringkasan untuk model (hemat token, tanpa data mentah), sedangkan `artifact` membawa data lengkap untuk aplikasi atau UI tanpa dikirim ke model.'],
      ['LGT-07', 'Setelah reviewer menolak panggilan tool lewat `HumanInTheLoopMiddleware`, apa yang diterima model?', 'Tool tidak dijalankan. Model menerima `ToolMessage` berstatus error berisi alasan penolakan ("User rejected the tool call for ... with reason: ..."), lalu melanjutkan, misalnya menjelaskan ke pengguna bahwa tindakan ditunda.'],
    ]),
    ...practice('aie-tool-calling-langgraph', [
      '`pytest -q` di `labs/ai-native/langgraph-tools` hijau (25 test).',
      'Tambah tool `tutup_insiden` yang butuh persetujuan dan test untuk approve, reject, dan pengguna tanpa izin.',
      'Ubah `ToolCallLimitMiddleware` ke `exit_behavior="end"` dan tulis test yang membuktikan run berhenti.',
      'Ganti `ModelPalsu` dengan `init_chat_model("anthropic:claude-opus-5-5")` (butuh `langchain-anthropic` dan API key), lalu bandingkan pemilihan tool model asli dengan skrip test.',
    ]),
    references(
      ['LangChain: Tools', 'https://docs.langchain.com/oss/python/langchain/tools'],
      ['LangChain: Middleware', 'https://docs.langchain.com/oss/python/langchain/middleware'],
      ['LangChain: Human-in-the-loop', 'https://docs.langchain.com/oss/python/langchain/human-in-the-loop'],
      ['LangGraph: Interrupts', 'https://docs.langchain.com/oss/python/langgraph/interrupts'],
    ),
  ],
};
