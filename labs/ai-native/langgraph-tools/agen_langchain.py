"""Agent LangChain v1: create_agent + middleware untuk error, retry, batas panggilan, dan persetujuan manusia."""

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
    )
