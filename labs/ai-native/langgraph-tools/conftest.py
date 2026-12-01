import pytest

import hse_tools


@pytest.fixture(autouse=True)
def bersihkan_tindakan():
    hse_tools.TINDAKAN.clear()
    yield
    hse_tools.TINDAKAN.clear()
