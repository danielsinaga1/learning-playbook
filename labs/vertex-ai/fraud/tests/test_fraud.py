import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from unittest.mock import create_autospec

import pytest

AKAR = Path(__file__).parent.parent
WAJAR = {"nominal": 150_000, "jam": 12, "negara_baru": False, "transaksi_1_jam": 0}
JANGGAL = {"nominal": 45_000_000, "jam": 2, "negara_baru": True, "transaksi_1_jam": 4}


@pytest.fixture(scope="module")
def klien(model):
    from fastapi.testclient import TestClient

    from bank_fraud.server import app

    return TestClient(app)


def test_akurasi_tinggi_tidak_berarti_apa_apa(model):
    # Menandai semua transaksi "aman" sudah benar 98% lebih, padahal tidak satu fraud pun tertangkap.
    assert model["akurasi_jika_semua_aman"] > 0.98
    assert 0.4 < model["recall"] < 0.8
    assert model["presisi"] > 0.7


def test_health_check(klien):
    assert klien.get("/sehat").status_code == 200


def test_urutan_prediksi_sama_dengan_urutan_instances(klien, model):
    balasan = klien.post("/prediksi", json={"instances": [WAJAR, JANGGAL, WAJAR]}).json()
    assert list(balasan) == ["predictions"]
    assert [p["tahan"] for p in balasan["predictions"]] == [False, True, False]
    assert balasan["predictions"][0]["skor"] < 0.01 < 0.9 < balasan["predictions"][1]["skor"]


@pytest.mark.parametrize(
    "instances",
    [
        [],
        [{**WAJAR, "nominal": -1}],
        [{**WAJAR, "jam": 24}],
        [{**WAJAR, "nominal_usd": 10}],  # nama fitur salah ketik harus ditolak, bukan diabaikan
        [{k: v for k, v in WAJAR.items() if k != "negara_baru"}],
    ],
)
def test_masukan_salah_ditolak(klien, instances):
    assert klien.post("/prediksi", json={"instances": instances}).status_code == 422


def test_versi_sklearn_berbeda_menghentikan_server(model, tmp_path):
    asal = Path(os.environ["FOLDER_MODEL"])
    (tmp_path / "model.joblib").write_bytes((asal / "model.joblib").read_bytes())
    (tmp_path / "info.json").write_text(json.dumps({**model, "sklearn": "1.0.0"}))
    proses = subprocess.run(
        [sys.executable, "-c", "import bank_fraud.server"],
        cwd=AKAR,
        env={**os.environ, "FOLDER_MODEL": str(tmp_path)},
        capture_output=True,
        text=True,
    )
    assert proses.returncode != 0
    assert "model dibuat dengan scikit-learn 1.0.0" in proses.stderr


def test_perintah_container_melayani_http(model):
    """Menjalankan perintah yang sama dengan CMD di Dockerfile, dengan rute kiriman Vertex AI."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    rute = "/v1/endpoints/123/deployedModels/456"
    proses = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "bank_fraud.server:app", "--host", "127.0.0.1", "--port", str(port)],
        cwd=AKAR,
        env={**os.environ, "AIP_HEALTH_ROUTE": rute, "AIP_PREDICT_ROUTE": f"{rute}:predict"},
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        alamat = f"http://127.0.0.1:{port}{rute}"
        for _ in range(150):
            try:
                assert urllib.request.urlopen(alamat, timeout=2).status == 200
                break
            except (urllib.error.URLError, ConnectionError):
                time.sleep(0.2)
        permintaan = urllib.request.Request(
            f"{alamat}:predict",
            json.dumps({"instances": [JANGGAL], "parameters": {}}).encode(),
            {"Content-Type": "application/json"},
        )
        balasan = json.load(urllib.request.urlopen(permintaan, timeout=5))
        assert balasan["predictions"][0]["tahan"] is True
    finally:
        proses.terminate()
        proses.wait(timeout=10)


def test_argumen_deploy_dikenal_sdk(monkeypatch):
    """Tidak menghubungi Google Cloud: autospec menolak argumen yang tidak dikenal SDK terpasang."""
    aiplatform = pytest.importorskip("google.cloud.aiplatform")
    import deploy

    monkeypatch.setenv("GOOGLE_CLOUD_PROJECT", "bank-demo")
    monkeypatch.setenv("AKUN_LAYANAN_MODEL", "model-fraud@bank-demo.iam.gserviceaccount.com")
    tiruan = create_autospec(aiplatform, instance=False)
    model_tiruan = create_autospec(aiplatform.Model, instance=True)
    tiruan.Model.upload.return_value = model_tiruan
    monkeypatch.setattr(deploy, "aiplatform", tiruan)

    endpoint = deploy.pasang("asia-southeast2-docker.pkg.dev/bank-demo/ml/model-fraud:1")
    deploy.uji_versi_baru("asia-southeast2-docker.pkg.dev/bank-demo/ml/model-fraud:2", endpoint, "123")

    assert tiruan.init.call_args.kwargs["location"] == "asia-southeast2"
    assert [c.kwargs["traffic_percentage"] for c in model_tiruan.deploy.call_args_list] == [100, 10]
