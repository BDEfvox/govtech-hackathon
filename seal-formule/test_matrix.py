"""Tests voor matrix v2: elke regel in matrix-k-d.yaml heeft minstens een test."""
import itertools

import pytest

import maak_familietabel
from matrix import (FAMILIES, REGELS, d_uit_toets, d_uit_toets_uitleg, familie, k_uit_toets,
                    k_uit_toets_uitleg, seal)

ALLE_NEE = {f"V{i}": "nee" for i in range(1, 9)}


def v(**ja):
    a = dict(ALLE_NEE)
    a.update({k: "ja" for k in ja})
    return a


def b(b3=1, b4=1, b7=1, **rest):
    return {"B3": b3, "B4": b4, "B7": b7, **rest}


# ---- K: B-vragen
@pytest.mark.parametrize("score,k", [(5, 4), (4, 3), (3, 2), (2, 1), (1, 1)])
def test_b_naar_k(score, k):
    assert k_uit_toets("kritiek", b(b3=score), 3, False) == k


def test_alleen_b3_b4_b7_tellen():
    assert k_uit_toets("kritiek", b(B1=5, B2=5, B5=5, B6=5), 3) == 1
    assert k_uit_toets("kritiek", b(b4=5), 3) == 4
    assert k_uit_toets("kritiek", b(b7=5), 3) == 4


def test_hoogste_telt_niet_optellen():
    assert k_uit_toets("kritiek", b(3, 3, 3), 3) == 2
    assert k_uit_toets("kritiek", {"B3": 3, "B7": 4}, 3) == 3


def test_b_ongeldig():
    with pytest.raises(ValueError):
        k_uit_toets("kritiek", {"B1": 5}, 3)
    with pytest.raises(ValueError):
        k_uit_toets("kritiek", {"B3": 6}, 3)
    with pytest.raises(ValueError):
        k_uit_toets("vitaal", b(), 3)
    with pytest.raises(ValueError):
        k_uit_toets("kern", b(), 5)


# ---- K: stap 0
def test_stap0_grenzen():
    assert k_uit_toets("kritiek", b(5, 5, 5), 3) == 4
    assert k_uit_toets("kern", b(5, 5, 5), 3) == 3
    assert k_uit_toets("ondersteunend", b(5, 5, 5), 3) == 2


def test_formeel_kritiek_minstens_k3():
    assert k_uit_toets("kritiek", b(1, 1, 1), 3, formeel_kritiek=False) == 1
    assert k_uit_toets("kritiek", b(1, 1, 1), 3, formeel_kritiek=True) == 3
    assert k_uit_toets("kern", b(1, 1, 1), 3, formeel_kritiek=True) == 1   # alleen bij stap 0 kritiek


def test_stap0_onbekend_is_k4_met_twijfel():
    k, regels, meld = k_uit_toets_uitleg("onbekend", b(1, 1, 1), 0)
    assert k == 4 and meld == ["twijfel"] and any("K-S0-onbekend" in r for r in regels)


# ---- K: vervangtijd
@pytest.mark.parametrize("band,max_k", [(0, 1), (1, 2), (2, 3), (3, 4)])
def test_vervangtijd_begrenst(band, max_k):
    assert k_uit_toets("kritiek", b(5, 5, 5), band) == max_k


def test_vervangtijd_band_4_plus_een_hooguit_k3():
    assert k_uit_toets("kritiek", b(3, 3, 3), 4) == 3     # K2 -> K3
    assert k_uit_toets("kritiek", b(2, 2, 2), 4) == 2     # K1 -> K2
    assert k_uit_toets("kritiek", b(4, 4, 4), 4) == 3     # K3 blijft K3, niet K4
    assert k_uit_toets("kritiek", b(5, 5, 5), 4) == 4     # K4 alleen via de tijd
    assert k_uit_toets("kern", b(2, 2, 2), 4) == 2


def test_k_regels_hebben_waarom():
    _, regels, _ = k_uit_toets_uitleg("kern", b(4, 4, 4), 2)
    assert regels and all(": " in r and len(r) > 15 for r in regels)


# ---- D
def test_d3_v3_of_staatsgeheim_is_d4():
    assert d_uit_toets(v(V3=1)) == 4
    assert d_uit_toets(v(V8=1), staatsgeheim=True) == 4


@pytest.mark.parametrize("vraag", ["V1", "V2", "V7", "V4"])
def test_d3_door_v_vraag(vraag):
    assert d_uit_toets(v(**{vraag: 1})) == 3


@pytest.mark.parametrize("kw", [{"bijzonder": True}, {"bsn_aantal": 1001}, {"financieel_of_inlog": True}])
def test_d3_door_extra(kw):
    assert d_uit_toets(ALLE_NEE, **kw) == 3


def test_bsn_grens_1000():
    assert d_uit_toets(v(V5=1), bsn_aantal=1000) == 2
    assert d_uit_toets(v(V5=1), bsn_aantal=1001) == 3


@pytest.mark.parametrize("vraag", ["V5", "V6"])
def test_d2(vraag):
    assert d_uit_toets(v(**{vraag: 1})) == 2


def test_d1_openbaar():
    assert d_uit_toets(v(V8=1)) == 1
    assert d_uit_toets(v(V8=1, V5=1)) == 2      # V8 helpt niet als iets anders ja is


def test_d2_als_niets_ja_en_niet_openbaar():
    assert d_uit_toets(ALLE_NEE) == 2


def test_d_weet_ik_niet_is_d4_met_twijfel():
    a = v(V8=1)
    a["V5"] = "weet-ik-niet"
    d, regels, meld = d_uit_toets_uitleg(a)
    assert d == 4 and meld == ["twijfel"] and any("D-TWIJFEL" in r for r in regels)
    d, _, meld = d_uit_toets_uitleg({})                  # ontbrekende antwoorden = weet-ik-niet
    assert d == 4 and meld == ["twijfel"]


def test_d_hoogste_wint_en_v3_geeft_geen_twijfel():
    a = v(V3=1)
    a["V6"] = "weet-ik-niet"
    d, _, meld = d_uit_toets_uitleg(a)
    assert d == 4 and meld == []
    assert d_uit_toets(v(V1=1, V5=1)) == 3


def test_d_ongeldig_antwoord():
    with pytest.raises(ValueError):
        d_uit_toets({"V1": "misschien"})


def test_alle_d_regels_hebben_waarom_en_unieke_id():
    ids = [r["id"] for r in REGELS["D_regels"]]
    assert len(ids) == len(set(ids)) and all(r["waarom"] for r in REGELS["D_regels"])
    assert len(ids) == 14


# ---- SEAL
def test_matrix_cellen():
    for k, d in itertools.product((1, 2, 3, 4), (1, 2, 3, 4)):
        assert seal(k, d)["eis"] == REGELS["matrix"][k][d]
    assert seal(1, 1)["eis"] == 2                         # K1 x D1 is 2, geen 0 of 1


def test_matrix_monotoon():
    m = REGELS["matrix"]
    for k, d in itertools.product((1, 2, 3, 4), (1, 2, 3)):
        assert m[k][d] <= m[k][d + 1]
    for k, d in itertools.product((1, 2, 3), (1, 2, 3, 4)):
        assert m[k][d] <= m[k + 1][d]


def test_k4_eis_3_streef_4():
    for d in (1, 2, 3):
        r = seal(4, d)
        assert (r["eis"], r["streef"]) == (3, 4)
        assert any("K4" in x for x in r["redenen"])
    assert (seal(4, 4)["eis"], seal(4, 4)["streef"]) == (4, 4)


def test_vloer_nooit_onder_2():
    for k, d, a, i, w in itertools.product((1, 2, 3, 4), (1, 2, 3, 4), (None, "A", "B", "C"),
                                           (1, 3, 5), (None, 0, 1, 2)):
        assert seal(k, d, a, i, w)["eis"] >= 2


def test_d4_altijd_eis_4():
    for k, a, i, w in itertools.product((1, 2, 3, 4), (None, "A", "B", "C"), (1, 5), (None, 0, 1, 4)):
        r = seal(k, 4, a, i, w)
        assert r["eis"] == 4 and r["streef"] == 4


@pytest.mark.parametrize("profiel,eis,streef", [("A", 2, 2), ("B", 3, 3), ("C", 3, 4)])
def test_atlas_vloer(profiel, eis, streef):
    r = seal(1, 1, profiel)
    assert (r["eis"], r["streef"]) == (eis, streef)
    if profiel != "A":
        assert any("ATLAS" in x for x in r["redenen"])


def test_atlas_verlaagt_nooit():
    assert seal(3, 3, "A")["eis"] == 3
    assert seal(4, 2, "B")["streef"] == 4


def test_integriteit_5_minstens_3():
    r = seal(1, 1, integriteit_max=5)
    assert r["eis"] == 3 and any("Integriteit" in x for x in r["redenen"])
    assert seal(1, 1, integriteit_max=4)["eis"] == 2


@pytest.mark.parametrize("w,eis", [(None, 2), (0, 2), (2, 2), (3, 3), (4, 4)])
def test_wettelijk_minimum_is_vloer(w, eis):
    r = seal(1, 1, wettelijk_minimum=w)
    assert r["eis"] == eis
    if w and w > 2:
        assert any("Wettelijk" in x for x in r["redenen"])


def test_verzwaring_hooguit_3():
    assert seal(1, 1, verzwaring=True)["eis"] == 3
    assert seal(3, 3, verzwaring=True)["eis"] == 3
    assert seal(1, 4, verzwaring=True)["eis"] == 4
    assert seal(1, 1)["eis"] == 2


def test_zeer_gevoelig_en_moeilijk_vervangbaar_streef_4():
    r = seal(2, 3, vervangtijd_band=3)
    assert (r["eis"], r["streef"]) == (3, 4) and any("Zeer gevoelig" in x for x in r["redenen"])
    assert seal(1, 3, vervangtijd_band=4)["streef"] == 3      # K1: niet
    assert seal(2, 3, vervangtijd_band=2)["streef"] == 3      # niet langer dan 3 maanden
    assert seal(2, 2, vervangtijd_band=4)["streef"] == 2      # D2: niet


def test_seal_ongeldige_invoer():
    for args in [(0, 1), (1, 5)]:
        with pytest.raises(ValueError):
            seal(*args)
    with pytest.raises(ValueError):
        seal(1, 1, atlas_profiel="D")
    with pytest.raises(ValueError):
        seal(1, 1, integriteit_max=6)
    with pytest.raises(ValueError):
        seal(1, 1, wettelijk_minimum=5)


def test_streef_nooit_onder_eis_en_max_4():
    for k, d, a, i, w in itertools.product((1, 2, 3, 4), (1, 2, 3, 4), (None, "A", "B", "C"), (1, 5), (None, 3)):
        r = seal(k, d, a, i, w, verzwaring=True)
        assert 2 <= r["eis"] <= r["streef"] <= 4 and r["redenen"]


# ---- families
@pytest.mark.parametrize("naam", sorted(FAMILIES["families"]))
def test_elke_familie(naam):
    u = familie(naam)
    assert 1 <= u["K"] <= 4 and 1 <= u["D"] <= 4
    assert 2 <= u["eis"] <= u["streef"] <= 4
    assert u["meldingen"] == []
    assert u["label"] == "teamvoorstel, Kantoor stelt vast"
    assert u["onderbouwing"] and u["redenen"]
    assert FAMILIES["families"][naam]["atlas_profiel"] in "ABC"
    if u["D"] == 4:
        assert u["eis"] == 4
    assert u["eis"] >= {"A": 2, "B": 3, "C": 3}[u["atlas"]]


def test_vijftien_families_en_verwachte_uitkomsten():
    assert len(FAMILIES["families"]) == 15
    assert familie("meldkamer")["eis"] == 4
    assert familie("burgerzaken-brp")["D"] == 4
    assert (familie("digid-koppeling")["K"], familie("digid-koppeling")["eis"]) == (4, 3)
    assert familie("website")["eis"] == 2
    for naam in ("iam", "soc-logging", "back-up-herstel"):   # minstens profiel B
        assert FAMILIES["families"][naam]["atlas_profiel"] in "BC"


def test_onbekende_familie():
    with pytest.raises(KeyError):
        familie("bestaat-niet")


def test_familietabel_actueel():
    assert maak_familietabel.UIT.read_text(encoding="utf-8") == maak_familietabel.tabel()
