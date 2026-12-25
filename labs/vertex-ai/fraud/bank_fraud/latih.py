"""Melatih model fraud dari data sintetis: python -m bank_fraud.latih"""

import json
from pathlib import Path

import joblib
import numpy as np
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, precision_recall_curve
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from .fitur import Transaksi, fitur

VERSI = "1"
PRESISI_MINIMAL = 0.80


def data_sintetis(jumlah: int, benih: int) -> tuple[list[Transaksi], np.ndarray]:
    acak = np.random.default_rng(benih)
    transaksi = [
        Transaksi(
            nominal=int(10 ** acak.normal(5.7, 0.7)) + 1_000,
            jam=int(acak.integers(0, 24)),
            negara_baru=bool(acak.random() < 0.04),
            transaksi_1_jam=int(acak.poisson(0.6)),
        )
        for _ in range(jumlah)
    ]
    x = np.array([fitur(t) for t in transaksi])
    logit = -35.5 + 4.0 * x[:, 0] + 3.5 * x[:, 1] + 8.5 * x[:, 2] + 2.0 * x[:, 3]
    return transaksi, acak.random(jumlah) < 1 / (1 + np.exp(-logit))


def pilih_ambang(label: np.ndarray, skor: np.ndarray) -> tuple[float, float, float]:
    """Ambang dengan recall tertinggi yang presisinya masih memenuhi batas."""
    presisi, recall, ambang = precision_recall_curve(label, skor)
    layak = np.flatnonzero(presisi[:-1] >= PRESISI_MINIMAL)
    terbaik = layak[np.argmax(recall[layak])]
    return float(ambang[terbaik]), float(presisi[terbaik]), float(recall[terbaik])


def latih(folder: Path, jumlah: int = 30_000) -> dict[str, object]:
    transaksi, label = data_sintetis(jumlah, benih=7)
    x = np.array([fitur(t) for t in transaksi])
    x_latih, x_sisa, y_latih, y_sisa = train_test_split(
        x, label, test_size=0.4, stratify=label, random_state=7
    )
    # Ambang dipilih di data validasi, lalu dinilai di data uji yang belum pernah dilihat.
    x_validasi, x_uji, y_validasi, y_uji = train_test_split(
        x_sisa, y_sisa, test_size=0.5, stratify=y_sisa, random_state=7
    )
    model = make_pipeline(StandardScaler(), LogisticRegression())
    model.fit(x_latih, y_latih)

    ambang, _, _ = pilih_ambang(y_validasi, model.predict_proba(x_validasi)[:, 1])
    skor_uji = model.predict_proba(x_uji)[:, 1]
    ditahan = skor_uji >= ambang
    info = {
        "versi": VERSI,
        "ambang": round(ambang, 4),
        "sklearn": sklearn.__version__,
        "porsi_fraud": round(float(label.mean()), 4),
        "average_precision": round(float(average_precision_score(y_uji, skor_uji)), 3),
        "presisi": round(float(y_uji[ditahan].mean()), 3),
        "recall": round(float(ditahan[y_uji].mean()), 3),
        "akurasi_jika_semua_aman": round(float(1 - y_uji.mean()), 3),
    }
    folder.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, folder / "model.joblib")
    (folder / "info.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    return info


if __name__ == "__main__":
    print(json.dumps(latih(Path("model")), indent=2))
