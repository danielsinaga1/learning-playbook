"""Model tiruan untuk test: tanpa API key, keluaran bisa diatur, mencatat pesan yang diterimanya."""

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
    return AIMessage(content="", tool_calls=list(panggilan))
