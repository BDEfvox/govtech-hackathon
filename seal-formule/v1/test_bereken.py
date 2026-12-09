"""Tests voor bereken.py; voorbeelden komen uit seal-formule.yaml."""
import itertools
import os

import pytest
import yaml

from bereken import bereken, DOELEN

MAP = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(MAP, "seal-formule.yaml"), encoding="utf-8") as f:
    YAML = yaml.safe_load(f)

VOORBEELDEN = YAML["voorbeelden"]
FAC = ["taak", "bereik", "tijd", "uitwijk", "gegevens", "contract"]
BEREIK = [range(5), range(5), range(5), range(2), range(5), range(2)]


@pytest.mark.parametrize("v", VOORBEELDEN, ids=[v["naam"] for v in VOORBEELDEN])
def test_voorbeeld(v):
    uit = bereken(*(v[k] for k in FAC), v.get("ondergrens", 0))
    assert uit["vereist_seal"] == v["verwacht"]


def test_seal4_alleen_bij_u4_of_g4_en_alles_binnen_0_4():
    for c in itertools.product(*BEREIK):
        uit = bereken(*c)
        assert 0 <= uit["vereist_seal"] <= 4
        assert all(0 <= uit["per_doel"][s] <= 4 for s in DOELEN)
        assert set(uit["redenen"]) == set(DOELEN)
        if uit["vereist_seal"] == 4:
            assert uit["U"] == 4 or uit["G"] == 4, c


def test_monotonie():
    # uitkomst (per doel en totaal) mag niet dalen als taak/tijd/bereik/gegevens stijgt
    for pos in (0, 1, 2, 4):
        for c in itertools.product(*BEREIK):
            if c[pos] == 4:
                continue
            hoger = list(c)
            hoger[pos] += 1
            laag, hoog = bereken(*c), bereken(*hoger)
            assert hoog["vereist_seal"] >= laag["vereist_seal"], (c, pos)
            for s in DOELEN:
                assert hoog["per_doel"][s] >= laag["per_doel"][s], (c, pos, s)


def test_ongeldige_invoer():
    with pytest.raises(ValueError):
        bereken(5, 0, 0, 0, 0, 0)
