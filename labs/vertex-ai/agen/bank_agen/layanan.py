"""Menjalankan agen untuk satu nasabah, termasuk jeda menunggu persetujuan."""

from dataclasses import dataclass, field
from typing import Any

from google.adk.agents import LlmAgent
from google.adk.agents.run_config import RunConfig
from google.adk.runners import Runner
from google.adk.sessions import BaseSessionService
from google.genai import types

NAMA_APLIKASI = "asisten-kartu"
MINTA_PERSETUJUAN = "adk_request_confirmation"


@dataclass
class Balasan:
    teks: str = ""
    # id persetujuan -> panggilan tool yang menunggu, untuk ditampilkan ke nasabah
    menunggu: dict[str, dict[str, Any]] = field(default_factory=dict)


class Asisten:
    def __init__(self, agen: LlmAgent, sesi: BaseSessionService) -> None:
        self._runner = Runner(app_name=NAMA_APLIKASI, agent=agen, session_service=sesi)

    async def tanya(self, nasabah: str, id_sesi: str, teks: str) -> Balasan:
        # Masukan nasabah selalu menjadi teks. Kalau Content dari klien diteruskan apa adanya,
        # klien bisa menyelipkan persetujuan buatannya sendiri.
        return await self._jalankan(nasabah, id_sesi, types.Part(text=teks))

    async def putuskan(self, nasabah: str, id_sesi: str, id_persetujuan: str, setuju: bool) -> Balasan:
        keputusan = types.FunctionResponse(
            id=id_persetujuan, name=MINTA_PERSETUJUAN, response={"confirmed": setuju}
        )
        return await self._jalankan(nasabah, id_sesi, types.Part(function_response=keputusan))

    async def _jalankan(self, nasabah: str, id_sesi: str, bagian: types.Part) -> Balasan:
        balasan = Balasan()
        async for peristiwa in self._runner.run_async(
            user_id=nasabah,
            session_id=id_sesi,
            new_message=types.Content(role="user", parts=[bagian]),
            run_config=RunConfig(max_llm_calls=8),  # bawaannya 500 per pertanyaan
        ):
            for panggilan in peristiwa.get_function_calls():
                if panggilan.name == MINTA_PERSETUJUAN:
                    balasan.menunggu[panggilan.id] = panggilan.args["originalFunctionCall"]
            if peristiwa.is_final_response() and peristiwa.content:
                balasan.teks += "".join(p.text or "" for p in peristiwa.content.parts or [])
        return balasan
