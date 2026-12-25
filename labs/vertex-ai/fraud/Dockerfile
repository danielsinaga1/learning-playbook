FROM python:3.14-slim
COPY --from=ghcr.io/astral-sh/uv:0.11.7 /uv /bin/uv
WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY bank_fraud/ bank_fraud/
COPY model/ model/

USER nobody
# Harus mendengarkan di 0.0.0.0, pada port pertama di containerSpec.ports.
CMD ["/app/.venv/bin/uvicorn", "bank_fraud.server:app", "--host", "0.0.0.0", "--port", "8080"]
