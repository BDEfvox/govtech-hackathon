"""Tests voor bereken.py (formule versie 3); voorbeelden en parameters komen uit seal-formule.yaml."""
import itertools
import os

import pytest
import yaml

import bereken as B
from bereken import (DOELEN, SCOPE, bereken, bereken_pakket, gevoeligheid, scope_van,
                     sovereignty_score, voldoet)

MAP = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(MAP, "seal-formule.yaml"), encoding="utf-8") as f:
    YAML = yaml.safe_load(f)

VOORBEELDEN = YAML["voorbeelden"]
BRON = "Wet X, artikel Y (test)"
SCOPES = list(SCOPE)
# (taak, bereik, tijd, vervangtijd, gegevens, ondergrens, wettelijk_minimum, scope, toegang_uitgesloten)
NAMEN = ["taak", "bereik", "tijd", "vervangtijd", "gegevens", "ondergrens", "wettelijk_minimum", "scope",
         "toegang_uitgesloten"]
def geldig(c):
    """Taak 4 (vitaal) vraagt bereik >= 3 en tijd >= 3; andere invoer weigert bereken.py met een ValueError."""
    return not (c[0] == 4 and (c[1] < 3 or c[2] < 3))


ROOSTER = [c for c in itertools.product(range(5), range(5), range(5), range(5), range(5), (0, 3), (0, 1, 3, 4),
                                        SCOPES, (False, True)) if geldig(c)]
_CACHE = {}


def kw(c):
    d = dict(zip(NAMEN, c))
    d["wettelijk_bron"] = BRON if d["wettelijk_minimum"] else ""
    return d


def uitkomst(c):
    if c not in _CACHE:
        _CACHE[c] = bereken(**kw(c))
    return _CACHE[c]


def met(c, naam, waarde):
    lijst = list(c)
    lijst[NAMEN.index(naam)] = waarde
    return tuple(lijst)


def binnen(uit):
    return [d for d in DOELEN if uit["per_doel"][d] is not None]


@pytest.mark.parametrize("v", VOORBEELDEN, ids=[v["naam"] for v in VOORBEELDEN])
def test_voorbeeld(v):
    invoer = {k: x for k, x in v.items() if not k.startswith("verwacht") and k != "naam"}
    uit = bereken(**invoer)
    assert uit["streefniveau"] == v["verwacht_streef"]
    assert uit["eisniveau"] == v["verwacht_eis"]


IJKSET = YAML["ijkset"]


@pytest.mark.parametrize("v", IJKSET, ids=[v["naam"] for v in IJKSET])
def test_ijkset(v):
    invoer = {k: x for k, x in v.items() if not k.startswith("verwacht") and k not in ("naam", "uitleg")}
    uit = bereken(**invoer)
    assert uit["streefniveau"] == v["verwacht_streef"] and uit["eisniveau"] == v["verwacht_eis"]


def test_ijkset_heeft_twaalf_en_uitleg():
    assert len(IJKSET) == 12 and all(v.get("uitleg") for v in IJKSET)


def test_yaml_ankers_hebben_label():
    labels = {"gelezen", "alleen samenvatting", "eigen kennis"}
    for naam in ("tijd", "vervangtijd"):
        ank = YAML["factoren"][naam]["ankers"]
        assert ank and all(a["label"] in labels and a["bron"] and a["anker"] for a in ank)


def test_validatieplan_heeft_vijf_criteria():
    assert [c["nr"] for c in YAML["validatieplan"]["weerleggingscriteria"]] == ["W1", "W2", "W3", "W4", "W5"]


def test_minstens_zestien_voorbeelden():
    assert len(VOORBEELDEN) >= 16


def test_yaml_parameters_en_gewichten_gelijk_aan_code():
    assert YAML["versie"] == B.VERSIE
    assert YAML["parameters"] == B.PARAMETERS
    assert YAML["formule"]["gewichten_score"] == B.GEWICHT
    assert sum(B.GEWICHT.values()) == 100
    assert YAML["formule"]["toets_leverancier"]["bewijs_ok"] == list(B.BEWIJS_OK)
    for s, w in YAML["scope"].items():
        assert w["doelen"] == B.SCOPE[s]
    assert set(YAML["scope"]) == set(B.SCOPE)


def test_yaml_kalibratie_heeft_vijf_waarden():
    for soort, w in YAML["kalibratie"]["per_tendersoort"].items():
        taak, tijd, vt, geg, scope = w
        assert all(0 <= x <= 4 for x in (taak, tijd, vt, geg)) and scope in SCOPE, soort


def test_rooster_niveaus_en_eis_kleiner_gelijk_streef():
    fouten = []
    for c in ROOSTER:
        uit = uitkomst(c)
        wm = c[NAMEN.index("wettelijk_minimum")]
        eff = uit["scope_gerekend"]
        if not binnen(uit):
            if uit["streefniveau"] is not None or uit["eisniveau"] is not None:
                fouten.append(("scope geen met uitkomst", c))
            continue
        if set(binnen(uit)) != set(SCOPE[eff]):
            fouten.append(("doelen != scope", c))
        for d in binnen(uit):
            n, e = uit["per_doel"][d], uit["eis"][d]
            if not (0 <= n <= 4 and 0 <= e <= 4):
                fouten.append(("buiten 0..4", c, d))
            if e > n:
                fouten.append(("eis > streef", c, d, e, n))
        if not (0 <= uit["streefniveau"] <= 4 and uit["eisniveau"] <= uit["streefniveau"]):
            fouten.append(("eisniveau > streefniveau", c))
        if uit["streefniveau"] != max(uit["per_doel"][d] for d in binnen(uit)):
            fouten.append(("streef != max", c))
        if uit["eisniveau"] == 4 and not (uit["G"] == 4 or wm == 4):
            fouten.append(("eis 4 zonder G of wettelijk minimum 4", c))
        if uit["motivering_verplicht"] != (uit["eisniveau"] >= 3):
            fouten.append(("motivering", c))
    assert not fouten, (len(fouten), fouten[:10])


def test_eis_alleen_op_juiste_doelen_en_drempels():
    fouten = []
    for c in ROOSTER[::5]:
        uit = uitkomst(c)
        for d in binnen(uit):
            e, n = uit["eis"][d], uit["per_doel"][d]
            verwacht_eis = (d in B.EIS_DOELEN and n >= 1) or (d == "SOV-1" and n >= 3)
            if (e > 0) != verwacht_eis:
                fouten.append((c, d, e, n))
            if e > 3 and not (uit["G"] == 4 or c[6] == 4):
                fouten.append(("plafond", c, d))
    assert not fouten, fouten[:10]


def test_monotonie():
    fouten = []
    for c in ROOSTER:
        laag = uitkomst(c)
        if not binnen(laag):
            continue
        for naam in ("taak", "bereik", "tijd", "vervangtijd", "gegevens"):
            w = c[NAMEN.index(naam)]
            if w == 4:
                continue
            if not geldig(met(c, naam, w + 1)):
                continue
            hoog = uitkomst(met(c, naam, w + 1))
            for d in binnen(laag):
                if d in binnen(hoog):
                    if hoog["per_doel"][d] < laag["per_doel"][d]:
                        fouten.append(("doel", naam, c, d))
                    if hoog["eis"][d] < laag["eis"][d]:
                        fouten.append(("eis", naam, c, d))
    assert not fouten, (len(fouten), fouten[:10])


def test_geen_sprong_streef_en_eis():
    """Een stap van 1 in een factor verandert het eisniveau hooguit 1 (ondergrens 0, wettelijk minimum 0).
    Ongeldige invoer (taak 4 met bereik of tijd onder 3) wordt overgeslagen.
    Streefniveau: hooguit 1, behalve de bewuste uitzondering van de combinatieregel (zie test hieronder).
    Laat falen staan: tegenvoorbeelden rapporteren, niet de test versoepelen."""
    fouten = []
    for c in ROOSTER:
        if c[5] or c[6]:
            continue
        u0 = uitkomst(c)
        if u0["streefniveau"] is None:
            continue
        for naam in ("taak", "bereik", "tijd", "vervangtijd", "gegevens"):
            w = c[NAMEN.index(naam)]
            if w == 4:
                continue
            c1 = met(c, naam, w + 1)
            if not geldig(c1):
                continue
            u1 = uitkomst(c1)
            if u1["streefniveau"] is None:
                continue
            if abs(u1["eisniveau"] - u0["eisniveau"]) > 1:
                fouten.append(("eis", naam, c, u0["eisniveau"], u1["eisniveau"]))
            if abs(u1["streefniveau"] - u0["streefniveau"]) > 1:
                if not (u0["combinatieregel"] != u1["combinatieregel"]):   # alleen de combinatieregel mag springen
                    fouten.append(("streef", naam, c, u0["streefniveau"], u1["streefniveau"]))
    assert not fouten, (len(fouten), fouten[:10])


def test_streefsprong_alleen_door_combinatieregel():
    """De uitzondering is expliciet: elke streefsprong groter dan 1 komt uit de combinatieregel
    (G >= 3, vervangtijd >= 3, U >= 2 geeft streefniveau 4 op SOV-2, SOV-3 en SOV-7). De minimumeis springt niet."""
    sprongen = 0
    for c in ROOSTER:
        if c[5] or c[6]:
            continue
        u0 = uitkomst(c)
        if u0["streefniveau"] is None:
            continue
        for naam in ("taak", "bereik", "tijd", "vervangtijd", "gegevens"):
            w = c[NAMEN.index(naam)]
            c1 = met(c, naam, w + 1) if w < 4 else None
            if c1 is None or not geldig(c1):
                continue
            u1 = uitkomst(c1)
            if u1["streefniveau"] is None:
                continue
            if abs(u1["streefniveau"] - u0["streefniveau"]) > 1:
                sprongen += 1
                assert u0["combinatieregel"] != u1["combinatieregel"] and u1["streefniveau"] == 4, (naam, c)
                assert abs(u1["eisniveau"] - u0["eisniveau"]) <= 1, (naam, c)
    assert sprongen > 0   # de uitzondering bestaat echt; zie YAML open_keuze


def test_taak_vier_vraagt_bereik_en_tijd_drie():
    for b, t in ((2, 4), (4, 2), (0, 0), (2, 2)):
        with pytest.raises(ValueError):
            bereken(4, b, t, 3)
    assert bereken(4, 3, 3, 3)["U"] == 3 and bereken(4, 4, 3, 3)["U"] == 4
    # gevoeligheid slaat ongeldige buurinvoer over (taak 3 -> 4 met bereik 2) in plaats van te falen
    assert gevoeligheid(taak=3, bereik=2, tijd=2, vervangtijd=3, gegevens=2)["eisniveau"] >= 0


def test_impact_is_min_taak_max_bereik_tijd():
    for t, b, ti in itertools.product(range(5), repeat=3):
        if not geldig((t, b, ti)):
            continue
        assert bereken(t, b, ti, 4)["impact"] == min(t, max(b, ti))


def test_k_alleen_bij_vervangtijd_vier():
    for vt in range(5):
        assert bereken(2, 2, 2, vt)["K"] == (1 if vt == 4 else 0)


def test_toegang_telt_vanaf_gegevens_een_bij_software_en_geen():
    for sc, eff in (("software", "beheer+software"), ("geen", "beheer")):
        assert bereken(2, 2, 2, 2, gegevens=1, scope=sc)["scope_gerekend"] == eff
        assert bereken(2, 2, 2, 2, gegevens=0, scope=sc)["scope_gerekend"] == sc
        assert bereken(2, 2, 2, 2, gegevens=1, scope=sc, toegang_uitgesloten=True)["scope_gerekend"] == sc


@pytest.mark.parametrize("scope", ["cloud", "beheer", "beheer+software", "software", "geen"])
def test_scopewissel_gegevens_vier_geeft_eis_vier(scope):
    """Zonder toegang_uitgesloten krijgt gegevens 4 in elke scope eisniveau 4."""
    for t, b, ti, vt in itertools.product(range(5), repeat=4):
        if not geldig((t, b, ti)):
            continue
        uit = bereken(t, b, ti, vt, gegevens=4, scope=scope)
        assert uit["eisniveau"] == 4, (scope, t, b, ti, vt, uit["eisniveau"])


def test_toegang_uitgesloten_haalt_gegevens_weg_bij_software():
    uit = bereken(3, 2, 2, 2, gegevens=4, scope="software", toegang_uitgesloten=True)
    assert uit["G"] == 0 and uit["bewijsplicht"]
    uit = bereken(3, 2, 2, 2, gegevens=4, scope="software")
    assert uit["G"] == 4 and uit["scope_gerekend"] == "beheer+software" and uit["waarschuwingen"]
    # bij cloud en beheer maakt toegang_uitgesloten niets uit
    assert bereken(3, 2, 2, 2, gegevens=4, toegang_uitgesloten=True)["G"] == 4


@pytest.mark.parametrize("wm", [1, 3, 4])
def test_wettelijk_minimum_zonder_bron_geeft_valueerror(wm):
    with pytest.raises(ValueError):
        bereken(1, 1, 1, 1, wettelijk_minimum=wm)
    with pytest.raises(ValueError):
        bereken(1, 1, 1, 1, wettelijk_minimum=wm, wettelijk_bron="   ")


@pytest.mark.parametrize("wm", [3, 4])
def test_wettelijk_minimum_geldt_bij_scope_geen(wm):
    uit = bereken(0, 0, 0, 0, wettelijk_minimum=wm, wettelijk_bron=BRON, scope="geen")
    assert uit["streefniveau"] == wm and uit["eisniveau"] == wm and uit["waarschuwingen"]
    assert uit["eis"]["SOV-2"] == wm


def test_scope_geen_zonder_minimum_geeft_niets():
    uit = bereken(4, 4, 4, 4, gegevens=0, scope="geen")
    assert uit["streefniveau"] is None and uit["eisniveau"] is None
    assert all(uit["per_doel"][d] is None and uit["vorm"][d] == "n.v.t." for d in DOELEN)
    with pytest.raises(ValueError):
        voldoet({d: 3 for d in DOELEN}, uit)
    with pytest.raises(ValueError):
        sovereignty_score({}, uit)


@pytest.mark.parametrize("host,toegang,licentie,scope", [
    (True, False, False, "cloud"), (True, True, True, "cloud"), (False, True, True, "beheer+software"),
    (False, True, False, "beheer"), (False, False, True, "software"), (False, False, False, "geen")])
def test_scope_van(host, toegang, licentie, scope):
    assert scope_van(host, toegang, licentie) == scope


def test_vervangtijd_begrenst_impact():
    # vitaal, landelijk, vier uur: vervangtijd 0 geeft U 2, vervangtijd 3 geeft U 4
    assert bereken(4, 4, 4, 0)["U"] == 2
    assert bereken(4, 4, 4, 3)["U"] == 4
    assert bereken(3, 3, 2, 0)["U"] == 1   # impact 3, grens 0+1 = 1
    assert bereken(4, 4, 4, 0)["bewijsplicht"]


def test_combinatieregel():
    uit = bereken(3, 2, 2, 4, gegevens=3)
    assert uit["combinatieregel"] and uit["streefniveau"] == 4 and uit["eisniveau"] == 3
    assert not bereken(3, 2, 2, 2, gegevens=3)["combinatieregel"]


def test_voldoet_digid_profiel():
    uit = bereken(4, 4, 4, 3, gegevens=2)
    assert uit["streefniveau"] == 4 and uit["eisniveau"] == 3
    assert uit["vorm"]["SOV-4"] == "eis op 3, gunning naar 4"
    ok, tekort = voldoet({d: 3 for d in DOELEN}, uit, {d: "audit" for d in DOELEN})
    assert ok and not tekort
    ok, tekort = voldoet({d: 2 for d in DOELEN}, uit, {d: "audit" for d in DOELEN})
    assert not ok and "SOV-2" in tekort


def test_voldoet_zelfverklaring_faalt_vanaf_eis_twee():
    uit = bereken(3, 2, 2, 3, gegevens=2)   # eis 2 op SOV-2
    assert uit["eis"]["SOV-2"] == 2
    ok, tekort = voldoet({d: 4 for d in DOELEN}, uit, {d: "zelfverklaring" for d in DOELEN})
    assert not ok and tekort["SOV-2"] == (1, 2)
    ok, _ = voldoet({d: 4 for d in DOELEN}, uit)           # zonder bewijs
    assert not ok
    ok, _ = voldoet({d: 2 for d in DOELEN}, uit, {d: "certificaat" for d in DOELEN})
    assert ok


def test_ondergrens_atlas_twee_met_bewijs():
    uit = bereken(1, 1, 1, 0, gegevens=1)
    assert uit["eisniveau"] == 2
    ok, _ = voldoet({d: 2 for d in DOELEN}, uit, {d: "audit" for d in DOELEN})
    assert ok


def test_voldoet_tekort_per_doel_over_rooster():
    fouten = []
    for c in ROOSTER[::97]:
        uit = uitkomst(c)
        if uit["eisniveau"] is None:
            continue
        bewijs = {d: "audit" for d in DOELEN}
        ok, _ = voldoet({d: 4 for d in DOELEN}, uit, bewijs)
        if not ok:
            fouten.append(("4 overal met bewijs moet voldoen", c))
        ok0, tekort = voldoet({d: 0 for d in DOELEN}, uit, bewijs)
        if ok0 != (uit["eisniveau"] == 0):
            fouten.append(("0 overal", c))
    assert not fouten, fouten[:5]


def test_sovereignty_score_bereik_en_stijgend():
    uit = bereken(3, 3, 3, 3, gegevens=2)
    bewijs = {d: "audit" for d in DOELEN}
    vorige = -1
    for n in range(5):
        s = sovereignty_score({d: n for d in DOELEN}, uit, bewijs)
        assert 0 <= s <= 100 and s > vorige
        vorige = s
    assert sovereignty_score({d: 0 for d in DOELEN}, uit, bewijs) == 0
    assert sovereignty_score({d: 4 for d in DOELEN}, uit, bewijs) == 100
    # zonder bewijs telt niveau boven 1 als 1
    assert sovereignty_score({d: 4 for d in DOELEN}, uit) == sovereignty_score({d: 1 for d in DOELEN}, uit)
    # per doel stijgend
    basis = {d: 1 for d in DOELEN}
    for d in DOELEN:
        hoger = dict(basis, **{d: 3})
        assert sovereignty_score(hoger, uit, bewijs) > sovereignty_score(basis, uit, bewijs)


def test_sovereignty_score_alleen_doelen_binnen_scope():
    uit = bereken(3, 3, 3, 3, scope="beheer")
    assert sovereignty_score({d: 4 for d in DOELEN}, uit, {d: "audit" for d in DOELEN}) == 100


def test_pakket_per_doel_maximum_en_advies():
    a = dict(taak=1, bereik=1, tijd=1, vervangtijd=1, gegevens=0)
    b = dict(taak=3, bereik=3, tijd=3, vervangtijd=3, gegevens=4)
    uit = bereken_pakket([a, b])
    ua, ub = bereken(**a), bereken(**b)
    for d in DOELEN:
        assert uit["per_doel"][d] == max(ua["per_doel"][d], ub["per_doel"][d])
        assert uit["eis"][d] == max(ua["eis"][d], ub["eis"][d])
    assert uit["eisniveau"] == max(ua["eisniveau"], ub["eisniveau"])
    assert ub["eisniveau"] - ua["eisniveau"] >= 2 and uit["advies"]
    gelijk = bereken_pakket([b, b])
    assert gelijk["advies"] == "" and gelijk["eisniveau"] == ub["eisniveau"]


def test_pakket_met_scope_geen():
    geen = dict(taak=1, bereik=1, tijd=1, vervangtijd=1, scope="geen")
    uit = bereken_pakket([geen])
    assert uit["eisniveau"] is None
    uit = bereken_pakket([geen, dict(taak=2, bereik=2, tijd=2, vervangtijd=2)])
    assert uit["eisniveau"] == bereken(2, 2, 2, 2)["eisniveau"]


def test_gevoeligheid():
    g = gevoeligheid(taak=3, bereik=2, tijd=2, vervangtijd=3, gegevens=2)
    assert g["eisniveau"] == bereken(3, 2, 2, 3, gegevens=2)["eisniveau"]
    for f, stappen in g["bepalende_scores"].items():
        assert f in ("taak", "bereik", "tijd", "vervangtijd", "gegevens")
        assert set(stappen) <= {"omlaag", "omhoog"}
    # een invoer waar niets verandert geeft geen advies
    g0 = gevoeligheid(taak=1, bereik=1, tijd=1, vervangtijd=1, gegevens=2, scope="geen", toegang_uitgesloten=True)
    assert g0["bepalende_scores"] == {} and g0["advies"] == ""
    # gegevens 2 -> 3 verandert het eisniveau van 2 naar 3? controleer dat omhoog wordt gemeld
    g1 = gevoeligheid(taak=1, bereik=1, tijd=1, vervangtijd=1, gegevens=2)
    assert "gegevens" in g1["bepalende_scores"] and g1["advies"]


def test_uitvoer_bevat_verplichte_velden():
    uit = bereken(3, 2, 2, 3, gegevens=2)
    for k in ("versie", "invoer", "parameters", "bewijsplicht", "waarschuwingen", "geldt_voor", "scope_gerekend"):
        assert k in uit
    assert uit["versie"] == "3.0" and uit["invoer"]["vervangtijd"] == 3


@pytest.mark.parametrize("kwargs", [
    {"taak": 5}, {"taak": -1}, {"bereik": 5}, {"tijd": 5}, {"vervangtijd": 5}, {"vervangtijd": -1}, {"gegevens": 5},
    {"ondergrens": 1}, {"ondergrens": 4}, {"wettelijk_minimum": 5}, {"scope": "onbekend"}, {"taak": "2"},
    {"taak": 1.5}, {"taak": None}, {"taak": True}, {"vervangtijd": None},
])
def test_ongeldige_invoer(kwargs):
    basis = dict(taak=1, bereik=1, tijd=1, vervangtijd=1)
    basis.update(kwargs)
    with pytest.raises(ValueError):
        bereken(**basis)


def test_zeer_gevoelige_gegevens_alleen_geven_al_een_hoog_niveau():
    # Wens opdrachtgever 9 dec 19:30: ook zonder uitvalimpact en bij snelle vervangbaarheid.
    import itertools
    from bereken import bereken
    for taak, bereik, tijd, vervangtijd in itertools.product(range(4), range(5), range(5), range(5)):
        assert bereken(taak, bereik, tijd, vervangtijd, 3)["eisniveau"] >= 3
        assert bereken(taak, bereik, tijd, vervangtijd, 4)["eisniveau"] == 4
    laag = bereken(0, 0, 0, 0, 3)
    assert laag["eis"]["SOV-2"] == 3 and laag["eis"]["SOV-3"] == 3 and laag["eis"]["SOV-7"] == 3


def test_bondgenoot_verlaging():
    import itertools, pytest
    from bereken import bereken, DOELEN
    with pytest.raises(ValueError):
        bereken(3, 3, 3, 4, 2, bondgenoot=1)                      # zonder verdrag geen verlaging
    v = "Verdrag X, getekend 2027, geoefend 2027"
    zonder, met = bereken(3, 3, 3, 3, 1), bereken(3, 3, 3, 3, 1, bondgenoot=1, bondgenoot_verdrag=v)
    assert zonder["eisniveau"] == 3 and met["eisniveau"] == 2 and met["bewijsplicht"]
    digid = bereken(4, 4, 4, 4, 2, bondgenoot=1, bondgenoot_verdrag=v)
    assert digid["streefniveau"] == 4 and digid["waarschuwingen"]   # vitaal: geen verlaging
    for t, b, ti, vt, g in itertools.product(range(4), range(5), range(5), range(5), range(5)):
        a, m = bereken(t, b, ti, vt, g), bereken(t, b, ti, vt, g, bondgenoot=1, bondgenoot_verdrag=v)
        assert 0 <= a["eisniveau"] - m["eisniveau"] <= 1              # hooguit een niveau lager
        assert m["eisniveau"] >= min(g, a["eisniveau"])                # gegevens houden hun niveau
        for d in ("SOV-2", "SOV-7"):
            assert m["per_doel"][d] >= g


def test_matrix_k_d_geeft_dezelfde_eis_als_de_formule():
    import itertools
    from bereken import bereken, matrix_klasse, MATRIX
    v = "Verdrag X"
    n = 0
    for t, b, ti, vt, g, sc, bg in itertools.product(range(5), range(5), range(5), range(5), range(5),
                                                    ("cloud", "beheer"), (0, 1)):
        if t == 4 and (b < 3 or ti < 3):
            continue
        uit = bereken(t, b, ti, vt, g, scope=sc, bondgenoot=bg, bondgenoot_verdrag=v if bg else "")
        m = matrix_klasse(uit)
        assert uit["eisniveau"] == m["eis_volgens_matrix"], (t, b, ti, vt, g, sc, bg, uit["eisniveau"], m)
        n += 1
    assert n > 5000
    for k in MATRIX:                                    # matrix stijgt nooit omlaag
        for d in (1, 2, 3):
            assert MATRIX[k][d] <= MATRIX[k][d + 1]
    for d in MATRIX[1]:
        for k in (1, 2, 3):
            assert MATRIX[k][d] <= MATRIX[k + 1][d]
