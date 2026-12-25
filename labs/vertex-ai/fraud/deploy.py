"""Mendaftarkan image ke Model Registry, lalu memasangnya di endpoint.

Butuh proyek Google Cloud, dan ditagih selama model terpasang.
Pemakaian: uv run --group deploy python deploy.py <image>
"""

import os
import sys

from google.cloud import aiplatform

LOKASI = "asia-southeast2"  # Jakarta; repositori image harus di region yang sama


def pasang(image: str) -> aiplatform.Endpoint:
    aiplatform.init(project=os.environ["GOOGLE_CLOUD_PROJECT"], location=LOKASI)
    model = aiplatform.Model.upload(
        display_name="fraud-transaksi",
        serving_container_image_uri=image,
        serving_container_ports=[8080],
        serving_container_health_route="/sehat",
        serving_container_predict_route="/prediksi",
    )
    endpoint = aiplatform.Endpoint.create(display_name="fraud-transaksi")
    model.deploy(
        endpoint=endpoint,
        machine_type="n1-standard-2",
        min_replica_count=1,  # selalu ada satu mesin menyala, walau tidak ada trafik
        max_replica_count=2,
        traffic_percentage=100,
        service_account=os.environ["AKUN_LAYANAN_MODEL"],
    )
    return endpoint


def uji_versi_baru(image: str, endpoint: aiplatform.Endpoint, model_lama: str) -> None:
    """Versi baru menerima 10% trafik; sisanya tetap ke versi yang sudah terpasang."""
    kandidat = aiplatform.Model.upload(
        parent_model=model_lama,
        is_default_version=False,
        version_aliases=["kandidat"],
        serving_container_image_uri=image,
        serving_container_ports=[8080],
        serving_container_health_route="/sehat",
        serving_container_predict_route="/prediksi",
    )
    kandidat.deploy(
        endpoint=endpoint,
        machine_type="n1-standard-2",
        min_replica_count=1,
        max_replica_count=2,
        traffic_percentage=10,
        service_account=os.environ["AKUN_LAYANAN_MODEL"],
    )


if __name__ == "__main__":
    print(pasang(sys.argv[1]).resource_name)
