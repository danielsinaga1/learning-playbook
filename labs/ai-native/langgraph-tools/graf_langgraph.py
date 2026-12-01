"""Graf LangGraph eksplisit: model -> ToolNode -> model, dengan konteks tenant dan penanganan error."""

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
        print(f"{m.type:>5}: {m.content or m.tool_calls}")
