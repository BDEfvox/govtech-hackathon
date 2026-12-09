#!/usr/bin/env python3
"""Maakt drie VERZONNEN voorbeelden (geen echte projecten of personen) om de
regels te demonstreren. Echte metingen: python3 haal_op.py eigenaar/repo."""
import json
from pathlib import Path

PEIL = "2026-12-01"


def maanden(n_terug):
    j, m = 2026, 12 - n_terug
    while m <= 0:
        j, m = j - 1, m + 12
    return f"{j}-{m:02d}-10"


def commits(verdeling, maanden_met_werk):
    uit = []
    for auteur, n in verdeling.items():
        for i in range(n):
            uit.append({"auteur": auteur, "datum": maanden(maanden_met_werk[i % len(maanden_met_werk)])})
    return uit


def schrijf(naam, snap):
    snap = {"project": naam, "bron": "verzonnen voorbeeld (geen echte meting)", "peildatum": PEIL, **snap}
    Path(__file__).parent.joinpath("voorbeelden", naam + ".json").write_text(
        json.dumps(snap, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


alle = list(range(12))
# A: gemeenschapsproject, gespreid over Europese organisaties
bij_a = {f"ontw-a{i}": {"organisatie": org, "land": land} for i, (org, land) in enumerate(
    [("gemeente x", "NL"), ("gemeente x", "NL"), ("leverancier noord", "DE"), ("leverancier noord", "DE"),
     ("coöperatie zuid", "BE"), ("leverancier west", "FR"), (None, "US"), ("coöperatie zuid", None)])}
schrijf("voorbeeld-gemeenschapsproject", {
    "licentie": "EUPL-1.2", "laatste_release": "2026-10-02", "bijdragers": bij_a,
    "commits": commits({k: n for k, n in zip(bij_a, [30, 22, 25, 18, 20, 15, 6, 4])}, alle)})

# B: één bedrijf buiten de EU, één hoofdontwikkelaar, afnemende activiteit
bij_b = {"ontw-b0": {"organisatie": "bedrijf overzee", "land": "US"},
         "ontw-b1": {"organisatie": "bedrijf overzee", "land": "US"},
         "ontw-b2": {"organisatie": None, "land": "NL"},
         "ontw-b3": {"organisatie": "bedrijf overzee", "land": "CA"},
         "ontw-b4": {"organisatie": None, "land": None},
         "ontw-b5": {"organisatie": "bedrijf overzee", "land": "US"}}
schrijf("voorbeeld-bedrijfsproject", {
    "licentie": "Apache-2.0", "laatste_release": "2025-08-15", "bijdragers": bij_b,
    "commits": commits({"ontw-b0": 80, "ontw-b1": 10, "ontw-b2": 5, "ontw-b3": 4, "ontw-b4": 2, "ontw-b5": 2},
                       [6, 7, 8, 9, 10, 11, 7, 8, 9, 2])})

# C: klein hobbyproject zonder herkenbare licentie
bij_c = {"ontw-c0": {"organisatie": None, "land": "NL"}, "ontw-c1": {"organisatie": None, "land": None}}
schrijf("voorbeeld-hobbyproject", {
    "licentie": None, "laatste_release": None, "bijdragers": bij_c,
    "commits": commits({"ontw-c0": 12, "ontw-c1": 3}, [0, 3, 5])})
