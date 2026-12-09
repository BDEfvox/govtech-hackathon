"""Eigen matrix K1-K4 x D1-D4 -> SEAL 0-4, direct uit stap 0 van het classificatiemodel.

Deterministisch: geen taalmodel. Regels staan in matrix-k-d.yaml; test_matrix.py zet ze vast.
De bondgenoot-regel zit niet hier, maar in bereken.py (formule v3).
"""
from pathlib import Path

import yaml

REGELS = yaml.safe_load((Path(__file__).with_name("matrix-k-d.yaml")).read_text(encoding="utf-8"))


def k_klasse(stap0, uren_zonder):
    """K1-K4 uit proceskritikaliteit (stap 0) en hoe lang we zonder kunnen (uren).

    Geeft (klasse of None, meldingen). None betekent: eerst uitzoeken, geen niveau.
    """
    stap0 = stap0.strip().lower()
    grenzen = REGELS["K"]["stap0"]
    if stap0 not in grenzen:
        raise ValueError(f"onbekende waarde stap 0: {stap0!r}; kies uit {sorted(grenzen)}")
    if stap0 == "onbekend" or uren_zonder is None:
        return None, ["Proceskritikaliteit of uitvalduur onbekend: de proceseigenaar laat het uitzoeken. Geen niveau."]
    if uren_zonder < 0:
        raise ValueError("uren_zonder kan niet negatief zijn")
    tijd = next(t["klasse"] for t in REGELS["K"]["tijdklassen"]
                if t["tot_uren"] is None or uren_zonder <= t["tot_uren"])
    lo, hi = grenzen[stap0]["min"], grenzen[stap0]["max"]
    k = min(hi, max(lo, tijd))
    meldingen = []
    if k != tijd:
        meldingen.append(f"Uitvalduur wijst op K{tijd}, stap 0 '{stap0}' geeft K{k}. "
                         "De proceseigenaar kijkt stap 0 of de uitvalduur opnieuw na.")
    return k, meldingen


def seal(stap0, uren_zonder, d):
    """SEAL-eis en streefniveau uit stap 0, uitvalduur en D1-D4."""
    if d not in (1, 2, 3, 4):
        raise ValueError("D moet 1, 2, 3 of 4 zijn")
    k, meldingen = k_klasse(stap0, uren_zonder)
    if k is None:
        return {"K": None, "D": f"D{d}", "eis": None, "streef": None, "meldingen": meldingen}
    eis = REGELS["matrix"][k][d]
    streef = eis
    if k == 4:
        streef = max(eis, REGELS["k4_streefniveau"])
        if REGELS["k4_harde_eis_4"]:
            eis = 4
    return {"K": f"K{k}", "D": f"D{d}", "eis": eis, "streef": streef, "meldingen": meldingen}
