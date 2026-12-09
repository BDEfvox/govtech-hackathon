import itertools

import pytest

from bereken import MATRIX
from matrix import REGELS, k_klasse, seal

STAP0 = ["kritiek", "kern", "ondersteunend"]
UREN = [0, 0.02, 1, 4, 5, 24, 72, 73, 168, 336, 337, 720, 10_000]


def test_vier_is_overal_het_hoogste():
    for s, u, d in itertools.product(STAP0, UREN, (1, 2, 3, 4)):
        r = seal(s, u, d)
        assert 0 <= r["eis"] <= r["streef"] <= 4


def test_grenzen_k_uit_tijd():
    assert k_klasse("kritiek", 0)[0] == 4          # geen minuut zonder
    assert k_klasse("kritiek", 4)[0] == 4
    assert k_klasse("kritiek", 5)[0] == 3
    assert k_klasse("kritiek", 72)[0] == 3
    assert k_klasse("kern", 73)[0] == 2
    assert k_klasse("kern", 336)[0] == 2
    assert k_klasse("kern", 720)[0] == 1           # een maand zonder: laagste K
    assert k_klasse("ondersteunend", 720)[0] == 1


def test_stap0_begrenst_en_meldt():
    k, m = k_klasse("kern", 1)                     # kern kan nooit K3 of K4 zijn
    assert k == 2 and m
    k, m = k_klasse("ondersteunend", 1)
    assert k == 1 and m
    k, m = k_klasse("kritiek", 720)                # kritiek blijft minstens K3
    assert k == 3 and m
    assert k_klasse("kritiek", 24)[1] == []


def test_onbekend_geeft_nooit_stil_een_getal():
    for d in (1, 2, 3, 4):
        assert seal("onbekend", 1, d)["eis"] is None
        assert seal("kritiek", None, d)["eis"] is None


def test_matrix_stijgt_nooit_omlaag():
    m = REGELS["matrix"]
    for k, d in itertools.product((1, 2, 3, 4), (1, 2, 3)):
        assert m[k][d] <= m[k][d + 1]
    for k, d in itertools.product((1, 2, 3), (1, 2, 3, 4)):
        assert m[k][d] <= m[k + 1][d]


def test_meer_tijd_of_meer_d_nooit_lager():
    for s, d in itertools.product(STAP0, (1, 2, 3, 4)):
        eisen = [seal(s, u, d)["eis"] for u in UREN]        # langer zonder kunnen = minder kritiek
        assert eisen == sorted(eisen, reverse=True)
    for s, u in itertools.product(STAP0, UREN):
        eisen = [seal(s, u, d)["eis"] for d in (1, 2, 3, 4)]
        assert eisen == sorted(eisen)


def test_hoeken():
    assert seal("ondersteunend", 720, 1)["eis"] == 0       # niets te beschermen
    assert seal("kritiek", 0, 4) == {"K": "K4", "D": "D4", "eis": 4, "streef": 4, "meldingen": []}
    r = seal("kritiek", 1, 2)                                # K4 zonder staatsgeheim: eis 3, streef 4
    assert (r["eis"], r["streef"]) == (3, 4)
    for s, u in itertools.product(STAP0, UREN):              # D4 geeft altijd eis 4
        assert seal(s, u, 4)["eis"] == 4
        assert seal(s, u, 3)["eis"] >= 3                     # zeer gevoelig alleen al hoog


def test_zelfde_cellen_als_formule_v3_behalve_k1_d1():
    for k, d in itertools.product((1, 2, 3, 4), (1, 2, 3, 4)):
        if (k, d) != (1, 1):
            assert REGELS["matrix"][k][d] == MATRIX[k][d]


def test_ongeldige_invoer():
    with pytest.raises(ValueError):
        seal("vitaal", 1, 2)
    with pytest.raises(ValueError):
        seal("kern", 1, 5)
    with pytest.raises(ValueError):
        seal("kern", -1, 2)
