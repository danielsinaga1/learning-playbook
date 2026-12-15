"""Metrik evaluasi retrieval."""
import pytest

from metrik import (
    context_precision_at_k,
    hit_at_k,
    mrr,
    ndcg_at_k,
    presisi_at_k,
    recall_at_k,
    reciprocal_rank,
)

HASIL = ["D3", "D1", "D7", "D2", "D5"]
RELEVAN = {"D1", "D2", "D9"}


def test_presisi_recall_dan_hit():
    assert presisi_at_k(HASIL, RELEVAN, 3) == pytest.approx(1 / 3)
    assert recall_at_k(HASIL, RELEVAN, 3) == pytest.approx(1 / 3)
    assert presisi_at_k(HASIL, RELEVAN, 5) == pytest.approx(2 / 5)
    assert recall_at_k(HASIL, RELEVAN, 5) == pytest.approx(2 / 3)   # D9 tidak pernah terambil
    assert hit_at_k(HASIL, RELEVAN, 1) == 0.0
    assert hit_at_k(HASIL, RELEVAN, 3) == 1.0


def test_mrr_hanya_melihat_jawaban_benar_pertama():
    assert reciprocal_rank(HASIL, RELEVAN) == 0.5
    assert mrr([HASIL, ["D2", "D3"]], [RELEVAN, RELEVAN]) == pytest.approx(0.75)


def test_ndcg_memberi_nilai_lebih_pada_dokumen_paling_relevan_di_atas():
    nilai = {"D1": 3, "D2": 2, "D3": 1}   # 3 = sangat relevan

    assert ndcg_at_k(["D1", "D2", "D3"], nilai, 3) == pytest.approx(1.0)
    assert ndcg_at_k(["D3", "D1", "D2"], nilai, 3) == pytest.approx(0.8175, abs=1e-4)


def test_context_precision_peka_urutan_walau_isinya_sama():
    relevan = {"D1", "D2"}

    assert context_precision_at_k(["D1", "D4", "D2"], relevan, 3) == pytest.approx((1 + 2 / 3) / 2)
    assert context_precision_at_k(["D4", "D1", "D2"], relevan, 3) == pytest.approx((1 / 2 + 2 / 3) / 2)
    assert recall_at_k(["D1", "D4", "D2"], relevan, 3) == recall_at_k(["D4", "D1", "D2"], relevan, 3)

