import pytest

from hse_tools import band_risiko, buat_tindakan_korektif, cari_insiden, nilai_risiko


def properti(t) -> dict:
    return t.tool_call_schema.model_json_schema()["properties"]


def test_runtime_dan_tenant_tidak_terlihat_oleh_model():
    assert set(properti(cari_insiden)) == {"kata_kunci"}
    assert set(properti(buat_tindakan_korektif)) == {"id_insiden", "deskripsi", "tenggat"}


def test_batas_nilai_ikut_terkirim_di_skema():
    kemungkinan = properti(nilai_risiko)["kemungkinan"]
    assert (kemungkinan["minimum"], kemungkinan["maximum"]) == (1, 5)
    assert "hampir pasti" in kemungkinan["description"]


@pytest.mark.parametrize(("skor", "band"), [(1, "rendah"), (4, "rendah"), (5, "sedang"), (9, "sedang"),
                                            (10, "tinggi"), (12, "tinggi"), (15, "ekstrem"), (25, "ekstrem")])
def test_band_risiko(skor, band):
    assert band_risiko(skor) == band
