"""Server prediksi yang memenuhi kontrak container Vertex AI."""

import json
import os
from pathlib import Path

import joblib
import sklearn
from fastapi import FastAPI
from pydantic import BaseModel, Field

from .fitur import Transaksi, fitur

FOLDER = Path(os.environ.get("FOLDER_MODEL", "model"))

# Dimuat sebelum server menerima koneksi, jadi health check baru lulus setelah model siap.
info = json.loads((FOLDER / "info.json").read_text(encoding="utf-8"))
if info["sklearn"] != sklearn.__version__:
    raise RuntimeError(f"model dibuat dengan scikit-learn {info['sklearn']}")
model = joblib.load(FOLDER / "model.joblib")


class Permintaan(BaseModel):
    instances: list[Transaksi] = Field(min_length=1, max_length=1000)


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


# Vertex AI mengisi kedua variabel ini dari containerSpec.
@app.get(os.environ.get("AIP_HEALTH_ROUTE", "/sehat"))
def sehat() -> dict[str, str]:
    return {"status": "siap"}


@app.post(os.environ.get("AIP_PREDICT_ROUTE", "/prediksi"))
def prediksi(permintaan: Permintaan) -> dict[str, list[dict[str, object]]]:
    skor = model.predict_proba([fitur(t) for t in permintaan.instances])[:, 1]
    # Urutan predictions harus sama dengan urutan instances.
    return {
        "predictions": [
            {"skor": round(float(s), 4), "tahan": bool(s >= info["ambang"]), "versi": info["versi"]}
            for s in skor
        ]
    }
