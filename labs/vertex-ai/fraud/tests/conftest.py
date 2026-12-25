import os

import pytest


@pytest.fixture(scope="session")
def model(tmp_path_factory: pytest.TempPathFactory):
    """Melatih model sekali, lalu mengisi variabel yang biasanya diisi Vertex AI."""
    from bank_fraud.latih import latih

    folder = tmp_path_factory.mktemp("model")
    info = latih(folder)
    os.environ["FOLDER_MODEL"] = str(folder)
    os.environ["AIP_HEALTH_ROUTE"] = "/sehat"
    os.environ["AIP_PREDICT_ROUTE"] = "/prediksi"
    return info
