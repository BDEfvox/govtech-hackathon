"""Tests voor bereken.py (formule versie 2); voorbeelden komen uit seal-formule.yaml."""
import itertools
import os

import pytest
import yaml

from bereken import DOELEN, SCOPE, bereken, voldoet

MAP = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(MAP, "seal-formule.yaml"), encoding="utf-8") as f:
    YAML = yaml.safe_load(f)

VOORBEELDEN = YAML["voorbeelden"]
INVOER = ["taak", "bereik", "tijd", "uitwijk", "gegevens", "contract", "concentratie",
          "ondergrens", "wettelijk_minimum", "scope"]
NAMEN = INVOER
SCOPES = ["cloud", "beheer", "software"]
# (taak, bereik, tijd, uitwijk, gegevens, contract, concentratie, ondergrens, wettelijk_minimum, scope)
ROOSTER = list(itertools.product(range(5), range(5), range(5), (0, 1), range(5), (0, 1), (0, 1),
                                 (0, 3), (0, 3), SCOPES))
_CACHE = {}


def uitkomst(c):
    if c not in _CACHE:
        _CACHE[c] = bereken(*c)
    return _CACHE[c]


def met(c, naam, waarde):
    lijst = list(c)
    lijst[INVOER.index(naam)] = waarde
    return tuple(lijst)


@pytest.mark.parametrize("v", VOORBEELDEN, ids=[v["naam"] for v in VOORBEELDEN])
def test_voorbeeld(v):
    kw = {k: v.get(k, 0) for k in INVOER if k != "scope"}
    kw["scope"] = v.get("scope", "cloud")
    uit = bereken(**kw)
    assert uit["hoofdniveau"] == v["verwacht"]  # null in YAML = None


def test_rooster_niveaus_en_hoofdniveau():
    fouten = []
    for c in ROOSTER:
        uit = uitkomst(c)
        taak, bereik, tijd, uitwijk, geg, contract, conc, og, wm, scope = c
        binnen = SCOPE[scope]
        if not all(uit["per_doel"][d] is None or 0 <= uit["per_doel"][d] <= 4 for d in DOELEN):
            fouten.append(("niveau buiten 0..4", c))
        for d in DOELEN:
            if d in binnen:
                if uit["per_doel"][d] is None or uit["vorm"][d] == "n.v.t.":
                    fouten.append(("doel binnen scope zonder niveau/vorm", c, d))
            elif uit["per_doel"][d] is not None or uit["vorm"][d] != "n.v.t.":
                fouten.append(("doel buiten scope niet None/n.v.t.", c, d))
        h = uit["hoofdniveau"]
        if not (0 <= h <= 4):
            fouten.append(("hoofdniveau buiten 0..4", c))
        if h != max(uit["per_doel"][d] for d in binnen):
            fouten.append(("hoofdniveau != max binnen scope", c))
        U = uit["U"]
        G = geg if scope in ("cloud", "beheer") else 0
        if h == 4 and not (U == 4 or G == 4 or wm == 4):
            fouten.append(("hoofdniveau 4 zonder U/G/wm 4", c))
    assert not fouten, fouten[:10]


def test_wettelijk_minimum_4_en_rem():
    # wettelijk minimum 4 mag 4 geven; zonder U/G/wm van 4 nooit 4 (ook niet met ondergrens, contract, concentratie)
    uit = bereken(0, 0, 0, wettelijk_minimum=4)
    assert uit["hoofdniveau"] == 4
    uit = bereken(3, 4, 4, 0, 3, 1, 1, 3, 0)
    assert uit["hoofdniveau"] == 3


def test_monotonie():
    fouten = []
    for c in ROOSTER:
        binnen = SCOPE[c[-1]]
        laag = uitkomst(c)
        for naam, top in (("taak", 4), ("bereik", 4), ("tijd", 4), ("gegevens", 4),
                          ("contract", 1), ("concentratie", 1)):
            if c[INVOER.index(naam)] == top:
                continue
            hoog = uitkomst(met(c, naam, c[INVOER.index(naam)] + 1))
            for d in binnen:
                if hoog["per_doel"][d] < laag["per_doel"][d]:
                    fouten.append((naam, c, d, laag["per_doel"][d], hoog["per_doel"][d]))
        if c[INVOER.index("uitwijk")] == 0:
            met_uitwijk = uitkomst(met(c, "uitwijk", 1))
            for d in binnen:
                if met_uitwijk["per_doel"][d] > laag["per_doel"][d]:
                    fouten.append(("uitwijk 0->1 verhoogt", c, d))
    assert not fouten, (len(fouten), fouten[:10])


def test_geen_sprong_hoofdniveau():
    """Een stap van 1 verandert het hoofdniveau met hooguit 1 (ondergrens=0, wettelijk_minimum=0)."""
    fouten = []
    for c in ROOSTER:
        if c[INVOER.index("ondergrens")] or c[INVOER.index("wettelijk_minimum")]:
            continue
        h0 = uitkomst(c)["hoofdniveau"]
        for naam, top in (("taak", 4), ("bereik", 4), ("tijd", 4), ("gegevens", 4),
                          ("uitwijk", 1), ("contract", 1), ("concentratie", 1)):
            w = c[INVOER.index(naam)]
            if w == top:
                continue
            h1 = uitkomst(met(c, naam, w + 1))["hoofdniveau"]
            if abs(h1 - h0) > 1:
                fouten.append((naam, c, h0, h1))
    assert not fouten, (len(fouten), fouten[:10])


@pytest.mark.parametrize("w", [(0, 0, 0), (4, 4, 4), (2, 2, 2)])
def test_scope_geen(w):
    uit = bereken(*w, gegevens=4, wettelijk_minimum=4, scope="geen")
    assert uit["hoofdniveau"] is None
    assert all(uit["per_doel"][d] is None for d in DOELEN)
    assert all(uit["vorm"][d] == "n.v.t." for d in DOELEN)


def test_voldoet_digid_profiel():
    # DigiD: streefniveau 4, maar de minimumeis is begrensd op 3 (geen aanbieder haalt SEAL-4)
    uit = bereken(4, 4, 4, gegevens=2)
    assert uit["hoofdniveau"] == 4 and uit["eisniveau"] == 3
    assert uit["vorm"]["SOV-4"] == "eis op 3, gunning naar 4"
    ok, tekort = voldoet({d: 3 for d in DOELEN}, uit)
    assert ok and not tekort
    ok, tekort = voldoet({d: 2 for d in DOELEN}, uit)
    assert not ok and "SOV-2" in tekort


def test_staatsgeheim_mag_eis_vier():
    uit = bereken(3, 4, 3, gegevens=4)
    assert uit["eis"]["SOV-2"] == 4 and uit["vorm"]["SOV-2"] == "eis"
    ok, _ = voldoet({d: 3 for d in DOELEN}, uit)
    assert not ok


def test_voldoet_seal3_overal_over_rooster():
    drie = {d: 3 for d in DOELEN}
    fouten = []
    for c in ROOSTER[::7]:
        uit = uitkomst(c)
        eisen = [d for d in DOELEN if uit["vorm"][d] == "eis"]
        ok, _ = voldoet(drie, uit)
        if ok != all(uit["per_doel"][d] <= 3 for d in eisen):
            fouten.append(c)
    assert not fouten, fouten[:5]


def test_voldoet_tekort_op_een_eisdoel():
    uit = bereken(3, 2, 2, gegevens=2, contract=1)  # zaaksysteem, vastzittend: hoofdniveau 3
    eisen = [d for d in DOELEN if uit["vorm"][d] == "eis"]
    assert eisen
    volledig = {d: uit["per_doel"][d] for d in DOELEN}
    assert voldoet(volledig, uit)[0]
    for d in eisen:
        aangeboden = dict(volledig)
        aangeboden[d] = uit["per_doel"][d] - 1
        ok, tekort = voldoet(aangeboden, uit)
        assert not ok and list(tekort) == [d]
    # een tekort op een gunningsdoel is geen knock-out
    for d in DOELEN:
        if uit["vorm"][d] == "gunning":
            aangeboden = dict(volledig)
            aangeboden[d] = 0
            assert voldoet(aangeboden, uit)[0]


@pytest.mark.parametrize("kw", [
    {"taak": 5}, {"taak": -1}, {"bereik": 5}, {"tijd": 5}, {"uitwijk": 2}, {"gegevens": 5},
    {"contract": 2}, {"concentratie": 2}, {"ondergrens": 1}, {"ondergrens": 4},
    {"wettelijk_minimum": 5}, {"scope": "onbekend"}, {"taak": "2"}, {"taak": 1.5}, {"taak": None},
    {"taak": True},
])
def test_ongeldige_invoer(kw):
    basis = dict(taak=1, bereik=1, tijd=1)
    basis.update(kw)
    with pytest.raises(ValueError):
        bereken(**basis)


def test_eis_alleen_op_vier_doelen_vanaf_twee_en_plafond_drie():
    import itertools
    for t, b, ti, uw, g, c, og, wm, sc in itertools.product(range(5), range(5), range(5), (0, 1), range(5), (0, 1), (0, 3), range(5), ("cloud", "beheer", "software")):
        uit = bereken(t, b, ti, uw, g, c, 0, og, wm, sc)
        for doel, e in uit["eis"].items():
            if e is None:
                continue
            if e:
                assert doel in ("SOV-2", "SOV-3", "SOV-4", "SOV-7") and e >= 2
                assert e <= uit["per_doel"][doel]
                assert e <= 3 or uit["G"] == 4 or wm == 4
        assert uit["motivering_verplicht"] == (uit["eisniveau"] >= 3)


def test_verzwaring_geeft_geen_sprong_van_twee():
    import itertools
    for t, b, ti, g in itertools.product(range(5), repeat=4):
        zonder = bereken(t, b, ti, 0, g)["hoofdniveau"]
        met = bereken(t, b, ti, 0, g, ondergrens=3)["hoofdniveau"]
        assert 0 <= met - zonder <= 1
        if t < 4:
            hoger = bereken(t + 1, b, ti, 0, g, ondergrens=3)["hoofdniveau"]
            assert 0 <= hoger - met <= 1


def test_u_gelijk_aan_mediaanvorm():
    import itertools
    for t, b, ti in itertools.product(range(5), repeat=3):
        assert bereken(t, b, ti)["U"] == min(t, sorted((t, b, ti))[1])
