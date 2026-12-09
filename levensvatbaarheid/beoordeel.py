#!/usr/bin/env python3
"""Indicatieve toets: is een open-source-alternatief levensvatbaar?

Deterministisch: vaste regels uit regels.json op een momentopname uit openbare
data (zie haal_op.py). Geen taalmodel, geen gok: ontbreken gegevens, dan is de
uitkomst 'onbekend'. De uitkomst is een hulpmiddel; de inkoper beslist.

Gebruik:  python3 beoordeel.py voorbeelden/<project>.json [--json | --md]
"""
import json
import sys
from collections import Counter
from datetime import date
from pathlib import Path

HIER = Path(__file__).resolve().parent
EU_EER = {"AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
          "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
          "SI", "ES", "SE", "IS", "LI", "NO"}


def laad_regels(pad=HIER / "regels.json"):
    return json.loads(Path(pad).read_text(encoding="utf-8"))


def _maanden_terug(peil, datum):
    d = date.fromisoformat(datum[:10])
    return (peil.year * 12 + peil.month) - (d.year * 12 + d.month)


def metingen(snap, venster=12):
    """Rekent de ruwe meetwaarden uit; None betekent: niet te bepalen."""
    peil = date.fromisoformat(snap["peildatum"])
    bijdragers = snap.get("bijdragers", {})
    recent = [c for c in snap.get("commits", []) if 0 <= _maanden_terug(peil, c["datum"]) < venster]
    per_auteur = Counter(c["auteur"] for c in recent)
    totaal = sum(per_auteur.values())
    m = {"commits_venster": totaal}

    m["LV-1"] = len(per_auteur)
    m["LV-2"] = round(max(per_auteur.values()) / totaal, 3) if totaal else None

    org_commits = Counter()
    land_commits = Counter()
    for auteur, n in per_auteur.items():
        info = bijdragers.get(auteur, {})
        if info.get("organisatie"):
            org_commits[info["organisatie"].strip().lower()] += n
        if info.get("land"):
            land_commits[info["land"].upper()] += n
    org_bekend = sum(org_commits.values())
    land_bekend = sum(land_commits.values())
    # Minder dan de helft van het werk is toe te wijzen: dan geen uitspraak.
    org_genoeg = totaal and org_bekend / totaal >= 0.5
    land_genoeg = totaal and land_bekend / totaal >= 0.5
    m["LV-3"] = len(org_commits) if org_genoeg else None
    m["LV-4"] = round(max(org_commits.values()) / org_bekend, 3) if org_genoeg else None
    eu = sum(n for l, n in land_commits.items() if l in EU_EER)
    m["LV-5"] = round(eu / land_bekend, 3) if land_genoeg else None
    m["dekking_organisatie"] = round(org_bekend / totaal, 3) if totaal else 0
    m["dekking_land"] = round(land_bekend / totaal, 3) if totaal else 0

    maanden = Counter(_maanden_terug(peil, c["datum"]) for c in snap.get("commits", []))
    m["LV-6"] = sum(1 for i in range(venster) if maanden.get(i))
    laatste6 = sum(maanden.get(i, 0) for i in range(0, 6))
    vorige6 = sum(maanden.get(i, 0) for i in range(6, 12))
    m["LV-7"] = round(laatste6 / vorige6, 3) if vorige6 else (None if not laatste6 else 1.0)

    rel = snap.get("laatste_release")
    m["LV-8"] = _maanden_terug(peil, rel) if rel else None
    lic = snap.get("licentie")
    m["LV-9"] = None if not lic else lic
    return m


def beoordeel(snap, regels=None):
    regels = regels or laad_regels()
    m = metingen(snap, regels["venster_maanden"])
    uitslag = []
    for r in regels["regels"]:
        waarde = m[r["id"]]
        if r["richting"] == "waar":
            status = "onbekend" if waarde is None else (
                "voldoet" if waarde in regels["osi_licenties"] else "voldoet niet")
        elif waarde is None:
            status = "onbekend"
        elif r["richting"] == "min":
            status = "voldoet" if waarde >= r["drempel"] else "voldoet niet"
        else:
            status = "voldoet" if waarde <= r["drempel"] else "voldoet niet"
        uitslag.append({"id": r["id"], "naam": r["naam"], "soort": r["soort"],
                        "meting": r["meting"], "waarde": waarde, "drempel": r["drempel"],
                        "status": status, "waarom": r["waarom"]})
    hard_fout = [u["id"] for u in uitslag if u["soort"] == "hard" and u["status"] == "voldoet niet"]
    fout = [u["id"] for u in uitslag if u["status"] == "voldoet niet"]
    onbekend = [u["id"] for u in uitslag if u["status"] == "onbekend"]
    if hard_fout:
        oordeel, reden = "niet levensvatbaar", "Harde regel faalt: " + ", ".join(hard_fout) + "."
    elif fout or len(onbekend) >= 2:
        delen = []
        if fout:
            delen.append("faalt: " + ", ".join(fout))
        if len(onbekend) >= 2:
            delen.append("onbekend: " + ", ".join(onbekend))
        tekst = "; ".join(delen)
        oordeel, reden = "nader onderzoek", tekst[0].upper() + tekst[1:] + "."
    else:
        oordeel, reden = "levensvatbaar", "Alle regels voldoen" + (
            f" (onbekend: {onbekend[0]})." if onbekend else ".")
    return {"project": snap["project"], "bron": snap.get("bron"), "peildatum": snap["peildatum"],
            "regelversie": regels["versie"], "oordeel": oordeel, "reden": reden,
            "dekking": {"organisatie": m["dekking_organisatie"], "land": m["dekking_land"],
                        "commits_in_venster": m["commits_venster"]},
            "regels": uitslag,
            "let_op": "Indicatief hulpmiddel op openbare data. Geen juridisch advies; de inkoper beslist."}


def _toon(w):
    if w is None:
        return "–"
    if w is True:
        return "op OSI-lijst"
    if isinstance(w, float) and w <= 1:
        return f"{w:.0%}"
    return str(w)


def als_markdown(u):
    r = [f"# Levensvatbaarheid: {u['project']}", "",
         f"**Oordeel: {u['oordeel']}.** {u['reden']}", "",
         f"Peildatum {u['peildatum']}, regels v{u['regelversie']}, bron: {u['bron'] or 'onbekend'}. "
         f"Toe te wijzen werk: organisatie {u['dekking']['organisatie']:.0%}, land {u['dekking']['land']:.0%} "
         f"van {u['dekking']['commits_in_venster']} commits.", "",
         "| Regel | Meting | Waarde | Drempel | Uitkomst | Waarom |", "|---|---|---|---|---|---|"]
    for x in u["regels"]:
        r.append(f"| {x['id']} {x['naam']} ({x['soort']}) | {x['meting']} | {_toon(x['waarde'])} | "
                 f"{_toon(x['drempel'])} | {x['status']} | {x['waarom']} |")
    r += ["", f"_{u['let_op']}_", ""]
    return "\n".join(r)


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    u = beoordeel(json.loads(Path(argv[1]).read_text(encoding="utf-8")))
    print(json.dumps(u, ensure_ascii=False, indent=2) if "--json" in argv else als_markdown(u))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
