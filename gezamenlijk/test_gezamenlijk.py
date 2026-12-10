# -*- coding: utf-8 -*-
"""Zet de regels voor gezamenlijke inkoop (bonus C3) vast. Draai: python3 -m pytest gezamenlijk/"""
from pathlib import Path

import pytest
import yaml

import bundel as B

VB = Path(__file__).parent / "voorbeelden"


def laad(naam):
    return yaml.safe_load((VB / naam).read_text(encoding="utf-8"))


def test_elke_regel_en_eis_heeft_bron_of_waarom():
    for r in B.REGELS["regels"]:
        assert r["waarom"].strip()
    ids = [e["id"] for e in B.REGELS["eisen"]]
    assert len(ids) == len(set(ids))
    for e in B.REGELS["eisen"]:
        assert e["bron"].strip() and e["url"].startswith("https://") and e["tekst"].strip()
        assert e.get("geldt_voor", "perceel") in ("aanbesteding", "perceel")


def test_familie_tendersoort_dekt_alle_families():
    assert set(B.REGELS["familie_tendersoort"]) == set(B.matrix.FAMILIES["families"])


@pytest.mark.parametrize("f", sorted(p.name for p in VB.glob("*.yaml")))
def test_voorbeelden_draaien_en_niemand_gaat_omlaag(f):
    b = B.bundel(laad(f))
    eis = {u["naam"]: u["eis"] for u in b["deelnemers"]}
    for p in b["percelen"]:
        assert p["niveau"] == max(eis[n] for n in p["leden"])   # G-ZWAKSTE-SCHAKEL
        assert all(a["reden"] for a in p["afvallers"])           # M3 blijft gelden
    assert sorted(n for p in b["percelen"] for n in p["leden"]) == sorted(eis)
    assert B.rapport(b).startswith("# Gezamenlijke inkoop")


def test_zelfde_niveau_een_perceel():
    b = B.bundel(laad("zaaksysteem-drie-gemeenten.yaml"))
    assert len(b["percelen"]) == 1 and b["percelen"][0]["niveau"] == 3
    assert "g-percelen-motivering" not in {e["id"] for e in b["aanbesteding_eisen"]}


def test_verschillend_niveau_percelen_per_niveau_en_alternatief():
    b = B.bundel(laad("sociaal-domein-regio-met-veilig-thuis.yaml"))
    assert [(p["niveau"], len(p["leden"])) for p in b["percelen"]] == [(3, 3), (4, 1)]
    assert "g-percelen-motivering" in {e["id"] for e in b["aanbesteding_eisen"]}
    assert set(b["alternatief_een_perceel"]) == {"Gemeente Den Haag", "Gemeente Delft", "Gemeente Zoetermeer"}


def test_een_perceel_vraagt_motivering_en_toont_extra_eisen():
    inv = laad("sociaal-domein-regio-met-veilig-thuis.yaml")
    inv["keuze"] = "een-perceel"
    with pytest.raises(ValueError):
        B.bundel(inv)
    inv["motivering"] = "Eén gedeelde omgeving; ketensamenwerking met Veilig Thuis."
    b = B.bundel(inv)
    assert len(b["percelen"]) == 1 and b["percelen"][0]["niveau"] == 4
    assert b["percelen"][0]["extra_per_lid"]["Gemeente Delft"]


def test_afwijking_zonder_reden_of_verantwoordelijke_wordt_geweigerd():
    inv = laad("zaaksysteem-drie-gemeenten.yaml")
    inv["deelnemers"][1]["vastgesteld_door"] = ""
    with pytest.raises(ValueError):
        B.bundel(inv)
    inv["deelnemers"][1].update(vastgesteld_door="CISO", afwijkingen={"familie": "website"})
    with pytest.raises(ValueError):
        B.bundel(inv)


def test_afwijking_omlaag_wordt_gemeld():
    inv = laad("zaaksysteem-drie-gemeenten.yaml")
    inv["deelnemers"][2].update(afwijkingen={"v_ja": [], "bsn_aantal": 0, "atlas_profiel": "A", "integriteit_max": 1},
                                reden="test", vastgesteld_door="test")
    b = B.bundel(inv)
    u = [x for x in b["deelnemers"] if x["naam"] == "Gemeente Leidschendam-Voorburg"][0]
    assert u["lager_dan_gedeeld"] and "naar het Kantoor" in B.rapport(b)


def test_minstens_twee_deelnemers():
    inv = laad("zaaksysteem-drie-gemeenten.yaml")
    inv["deelnemers"] = inv["deelnemers"][:1]
    with pytest.raises(ValueError):
        B.bundel(inv)
