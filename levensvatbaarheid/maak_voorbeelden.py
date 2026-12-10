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
    return [{"auteur": auteur, "datum": maanden(maanden_met_werk[i % len(maanden_met_werk)])}
            for auteur, n in verdeling.items() for i in range(n)]


def bijdragers(letter, *wie):
    """wie: (organisatie, land) per bijdrager; de namen worden ontw-<letter><nr>."""
    return {f"ontw-{letter}{i}": {"organisatie": org, "land": land} for i, (org, land) in enumerate(wie)}


def schrijf(naam, licentie, release, wie, aantallen, maanden_met_werk):
    snap = {"project": naam, "bron": "verzonnen voorbeeld (geen echte meting)", "peildatum": PEIL,
            "licentie": licentie, "laatste_release": release, "bijdragers": wie,
            "commits": commits(dict(zip(wie, aantallen)), maanden_met_werk)}
    Path(__file__).parent.joinpath("voorbeelden", naam + ".json").write_text(
        json.dumps(snap, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


# A: gemeenschapsproject, gespreid over Europese organisaties
schrijf("voorbeeld-gemeenschapsproject", "EUPL-1.2", "2026-10-02",
        bijdragers("a", ("gemeente x", "NL"), ("gemeente x", "NL"), ("leverancier noord", "DE"),
                   ("leverancier noord", "DE"), ("coöperatie zuid", "BE"), ("leverancier west", "FR"),
                   (None, "US"), ("coöperatie zuid", None)),
        [30, 22, 25, 18, 20, 15, 6, 4], list(range(12)))

# B: één bedrijf buiten de EU, één hoofdontwikkelaar, afnemende activiteit
OVERZEE = "bedrijf overzee"
schrijf("voorbeeld-bedrijfsproject", "Apache-2.0", "2025-08-15",
        bijdragers("b", (OVERZEE, "US"), (OVERZEE, "US"), (None, "NL"), (OVERZEE, "CA"), (None, None), (OVERZEE, "US")),
        [80, 10, 5, 4, 2, 2], [6, 7, 8, 9, 10, 11, 7, 8, 9, 2])

# C: klein hobbyproject zonder herkenbare licentie
schrijf("voorbeeld-hobbyproject", None, None, bijdragers("c", (None, "NL"), (None, None)), [12, 3], [0, 3, 5])
