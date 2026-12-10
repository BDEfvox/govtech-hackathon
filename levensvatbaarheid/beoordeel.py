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


def _aandeel(deel, geheel, anders=None):
    return round(deel / geheel, 3) if geheel else anders


def metingen(snap, venster=12):
    """Rekent de ruwe meetwaarden uit; None betekent: niet te bepalen."""
    peil = date.fromisoformat(snap["peildatum"])
    bijdragers = snap.get("bijdragers", {})
    commits = snap.get("commits", [])
    per_auteur = Counter(c["auteur"] for c in commits if 0 <= _maanden_terug(peil, c["datum"]) < venster)
    totaal = sum(per_auteur.values())

    org_commits, land_commits = Counter(), Counter()
    for auteur, n in per_auteur.items():
        info = bijdragers.get(auteur, {})
        if info.get("organisatie"):
            org_commits[info["organisatie"].strip().lower()] += n
        if info.get("land"):
            land_commits[info["land"].upper()] += n
    org_bekend, land_bekend = sum(org_commits.values()), sum(land_commits.values())
    # Minder dan de helft van het werk is toe te wijzen: dan geen uitspraak.
    org_genoeg = totaal and org_bekend / totaal >= 0.5
    land_genoeg = totaal and land_bekend / totaal >= 0.5
    eu = sum(n for land, n in land_commits.items() if land in EU_EER)

    maanden = Counter(_maanden_terug(peil, c["datum"]) for c in commits)
    laatste6 = sum(maanden.get(i, 0) for i in range(0, 6))
    vorige6 = sum(maanden.get(i, 0) for i in range(6, 12))
    rel = snap.get("laatste_release")
    return {
        "commits_venster": totaal,
        "LV-1": len(per_auteur),
        "LV-2": _aandeel(max(per_auteur.values(), default=0), totaal),
        "LV-3": len(org_commits) if org_genoeg else None,
        "LV-4": _aandeel(max(org_commits.values()), org_bekend) if org_genoeg else None,
        "LV-5": _aandeel(eu, land_bekend) if land_genoeg else None,
        "dekking_organisatie": _aandeel(org_bekend, totaal, 0),
        "dekking_land": _aandeel(land_bekend, totaal, 0),
        "LV-6": sum(1 for i in range(venster) if maanden.get(i)),
        "LV-7": _aandeel(laatste6, vorige6, 1.0 if laatste6 else None),
        "LV-8": _maanden_terug(peil, rel) if rel else None,
        "LV-9": snap.get("licentie") or None,
    }


def _status(regel, waarde, osi_licenties):
    if waarde is None:
        return "onbekend"
    if regel["richting"] == "waar":
        goed = waarde in osi_licenties
    elif regel["richting"] == "min":
        goed = waarde >= regel["drempel"]
    else:
        goed = waarde <= regel["drempel"]
    return "voldoet" if goed else "voldoet niet"


def beoordeel(snap, regels=None):
    regels = regels or laad_regels()
    m = metingen(snap, regels["venster_maanden"])
    uitslag = [{"id": r["id"], "naam": r["naam"], "soort": r["soort"], "meting": r["meting"], "waarde": m[r["id"]],
                "drempel": r["drempel"], "status": _status(r, m[r["id"]], regels["osi_licenties"]),
                "waarom": r["waarom"]} for r in regels["regels"]]
    hard_fout = [u["id"] for u in uitslag if u["soort"] == "hard" and u["status"] == "voldoet niet"]
    fout = [u["id"] for u in uitslag if u["status"] == "voldoet niet"]
    onbekend = [u["id"] for u in uitslag if u["status"] == "onbekend"]
    if hard_fout:
        oordeel, reden = "niet levensvatbaar", "Harde regel faalt: " + ", ".join(hard_fout) + "."
    elif fout or len(onbekend) >= 2:
        delen = ["faalt: " + ", ".join(fout)] if fout else []
        if len(onbekend) >= 2:
            delen.append("onbekend: " + ", ".join(onbekend))
        tekst = "; ".join(delen)
        oordeel, reden = "nader onderzoek", tekst[0].upper() + tekst[1:] + "."
    else:
        oordeel = "levensvatbaar"
        reden = "Alle regels voldoen" + (f" (onbekend: {onbekend[0]})." if onbekend else ".")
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
