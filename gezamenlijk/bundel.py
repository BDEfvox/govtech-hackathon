# -*- coding: utf-8 -*-
"""Bonus C3: één aanbesteding voor meerdere organisaties tegelijk. Deterministisch, geen taalmodel.

Invoer (YAML, zie voorbeelden/): applicatiefamilie, gedeelde scope en deelnemers, elk met
eventuele afwijkingen van de gedeelde classificatie (altijd met reden en wie het vaststelde).
Uitvoer: SEAL-niveau per deelnemer, voorstel voor percelen, eisenset per perceel
(via contracten/regels/selecteer.py), extra eisen per deelnemer door mee te doen,
en de eisen die alleen bij gezamenlijke inkoop gelden (regels.yaml).

    python3 gezamenlijk/bundel.py gezamenlijk/voorbeelden/zaaksysteem-drie-gemeenten.yaml
"""
import copy
import sys
from pathlib import Path

import yaml

HIER = Path(__file__).resolve().parent
ROOT = HIER.parent
sys.path.insert(0, str(ROOT / "seal-formule"))
sys.path.insert(0, str(ROOT / "contracten" / "regels"))
import matrix  # noqa: E402
import selecteer as sel  # noqa: E402

REGELS = yaml.safe_load((HIER / "regels.yaml").read_text(encoding="utf-8"))
WAAROM = {r["id"]: r["waarom"] for r in REGELS["regels"]}


def deelnemer_uitkomst(familie, d):
    """SEAL-uitkomst voor één deelnemer: gedeelde classificatie plus eigen afwijkingen (G-GEDEELD, G-AFWIJKING)."""
    basis = matrix.FAMILIES["families"].get(familie)
    if basis is None:
        raise KeyError(f"onbekende applicatiefamilie {familie!r}")
    afw = d.get("afwijkingen") or {}
    onbekend = set(afw) - set(REGELS["afwijkbare_velden"])
    if onbekend:
        raise ValueError(f"{d['naam']}: veld(en) {sorted(onbekend)} mogen niet afwijken")
    if afw and not (str(d.get("reden") or "").strip() and str(d.get("vastgesteld_door") or "").strip()):
        raise ValueError(f"{d['naam']}: een afwijking heeft een reden en 'vastgesteld_door' nodig (G-AFWIJKING)")
    f = copy.deepcopy(basis)
    f.update(copy.deepcopy(afw))
    u = matrix.uitkomst_velden(familie, f)
    gedeeld = matrix.familie(familie)
    u.update(naam=d["naam"], soort=d.get("soort", ""), afwijkingen=afw, reden=d.get("reden"),
             vastgesteld_door=d.get("vastgesteld_door"), gedeeld_eis=gedeeld["eis"],
             lager_dan_gedeeld=u["eis"] < gedeeld["eis"])
    return u


def _scope(scope, n):
    s = copy.deepcopy(scope or {})
    s.setdefault("schaal", {})["organisaties"] = n
    return s


def percelen_voorstel(uitkomsten, keuze=None, motivering=None):
    """G-PERCELEN: een perceel per niveau, tenzij de penvoerder één perceel kiest met motivering."""
    niveaus = sorted({u["eis"] for u in uitkomsten})
    if keuze == "een-perceel":
        if not str(motivering or "").strip():
            raise ValueError("één perceel bij verschillende niveaus vraagt een motivering (Aw 2012 art. 1.5 lid 3)")
        return [{"naam": "Perceel 1", "leden": [u["naam"] for u in uitkomsten], "niveau": max(niveaus)}], \
            f"Eén perceel op SEAL {max(niveaus)}, gekozen door de penvoerder. Motivering: {motivering.strip()}"
    if keuze not in (None, "per-niveau"):
        raise ValueError("keuze moet 'per-niveau' of 'een-perceel' zijn")
    p = [{"naam": f"Perceel {i + 1}", "niveau": n, "leden": [u["naam"] for u in uitkomsten if u["eis"] == n]}
         for i, n in enumerate(niveaus)]
    if len(p) == 1:
        return p, f"Alle deelnemers komen op SEAL {niveaus[0]}: één perceel, geen splitsing nodig."
    return p, ("De deelnemers hebben verschillende niveaus (" + ", ".join(f"SEAL {n}" for n in niveaus)
               + "). Voorstel: een perceel per niveau, zodat niemand betaalt voor een niveau dat hij niet nodig heeft.")


def gezamenlijke_eisen(niveau, n_leden, verschillende_niveaus, geldt_voor="perceel"):
    """Eisen uit regels.yaml voor de aanbesteding als geheel of voor één perceel; met reden voor wat afvalt."""
    gekozen, af = [], []
    for e in REGELS["eisen"]:
        if e.get("geldt_voor", "perceel") != geldt_voor:
            continue
        if niveau < e["vanaf_niveau"]:
            af.append((e, f"Geldt pas vanaf SEAL {e['vanaf_niveau']}."))
        elif n_leden < e["min_deelnemers"]:
            af.append((e, f"Geldt pas bij {e['min_deelnemers']} of meer deelnemers in het perceel."))
        elif e.get("alleen_als") == "verschillende_niveaus" and not verschillende_niveaus:
            af.append((e, "Alle deelnemers hebben hetzelfde niveau; er is niets te motiveren over percelen."))
        else:
            gekozen.append(e)
    return gekozen, af


def bundel(invoer):
    familie = invoer["familie"]
    tendersoort = invoer.get("tendersoort") or REGELS["familie_tendersoort"].get(familie)
    if not tendersoort:
        raise ValueError(f"familie {familie!r} heeft geen vaste tendersoort; geef 'tendersoort' op")
    if len(invoer["deelnemers"]) < 2:
        raise ValueError("gezamenlijke inkoop vraagt minstens twee deelnemers")
    namen = [d["naam"] for d in invoer["deelnemers"]]
    if len(set(namen)) != len(namen):
        raise ValueError("dubbele deelnemer")
    uitk = [deelnemer_uitkomst(familie, d) for d in invoer["deelnemers"]]
    per_naam = {u["naam"]: u for u in uitk}
    perc, uitleg = percelen_voorstel(uitk, invoer.get("keuze"), invoer.get("motivering"))
    verschillend = len({u["eis"] for u in uitk}) > 1
    for p in perc:
        gek, afv = sel.selecteer(p["niveau"], tendersoort, _scope(invoer.get("scope"), len(p["leden"])))
        p["eisen"], p["afvallers"] = gek, afv
        ids = {e["id"] for e in gek}
        p["extra_per_lid"] = {}
        for naam in p["leden"]:
            eigen = per_naam[naam]["eis"]
            if eigen == p["niveau"]:
                continue
            alleen, _ = sel.selecteer(eigen, tendersoort, _scope(invoer.get("scope"), 1))
            p["extra_per_lid"][naam] = sorted(ids - {e["id"] for e in alleen})
        p["gezamenlijk"], p["gezamenlijk_af"] = gezamenlijke_eisen(p["niveau"], len(p["leden"]), verschillend)
    alternatief = {}
    if len(perc) > 1:   # wat één perceel op het hoogste niveau zou kosten, in eisen per deelnemer
        top = max(u["eis"] for u in uitk)
        hoog, _ = sel.selecteer(top, tendersoort, _scope(invoer.get("scope"), len(uitk)))
        hoog_ids = {e["id"] for e in hoog}
        for u in uitk:
            if u["eis"] < top:
                eigen, _ = sel.selecteer(u["eis"], tendersoort, _scope(invoer.get("scope"), 1))
                alternatief[u["naam"]] = sorted(hoog_ids - {e["id"] for e in eigen})
    proc, proc_af = gezamenlijke_eisen(max(p["niveau"] for p in perc), len(uitk), verschillend, "aanbesteding")
    return {"alternatief_een_perceel": alternatief, "aanbesteding_eisen": proc, "aanbesteding_af": proc_af, "titel": invoer.get("titel", ""), "familie": familie, "tendersoort": tendersoort,
            "penvoerder": invoer.get("penvoerder"), "deelnemers": uitk, "percelen": perc,
            "percelen_uitleg": uitleg, "label": REGELS["label"]}


# ------------------------------------------------------------------ rapport
def rapport(b):
    r = [f"# Gezamenlijke inkoop: {b['titel']}", "",
         f"**Status: {b['label']}.** Gemaakt door `gezamenlijk/bundel.py`; deterministisch, geen taalmodel. "
         "Niet getoetst door een jurist of inkoopdeskundige.", "",
         f"- Applicatiefamilie: `{b['familie']}` (gedeelde classificatie, `seal-formule/applicatiefamilies.yaml`)",
         f"- Tendersoort: `{b['tendersoort']}`",
         f"- Penvoerder: {b['penvoerder'] or 'nog niet gekozen'}", "",
         "## 1. Niveau per deelnemer", "",
         "| Deelnemer | K | D | SEAL-eis | Streef | Afwijking van de gedeelde classificatie |",
         "|---|---|---|---|---|---|"]
    for u in b["deelnemers"]:
        if u["afwijkingen"]:
            a = f"{', '.join(sorted(u['afwijkingen']))}: {u['reden']} (vastgesteld door {u['vastgesteld_door']})"
            if u["eis"] == u["gedeeld_eis"]:
                a += " Zelfde SEAL-eis als de gedeelde classificatie."
            elif u["lager_dan_gedeeld"]:
                a += f" **Lager dan gedeeld (SEAL {u['gedeeld_eis']}): naar het Kantoor.**"
        else:
            a = "geen"
        r.append(f"| {u['naam']} | K{u['K']} | D{u['D']} | {u['eis']} | {u['streef']} | {a} |")
    r += ["", f"Regels: G-GEDEELD. {WAAROM['G-GEDEELD']} G-AFWIJKING. {WAAROM['G-AFWIJKING']}", "",
          "## 2. Percelen", "", b["percelen_uitleg"], "",
          f"G-ZWAKSTE-SCHAKEL. {WAAROM['G-ZWAKSTE-SCHAKEL']}", "", f"G-PERCELEN. {WAAROM['G-PERCELEN']}", ""]
    for p in b["percelen"]:
        r.append(f"- **{p['naam']}**, SEAL {p['niveau']}: {', '.join(p['leden'])} "
                 f"({len(p['eisen'])} eisen uit de bibliotheek, plus {len(p['gezamenlijk'])} voor gezamenlijke inkoop)")
        if len(p["leden"]) == 1:
            r.append(f"  - G-AANSLUITEN. {WAAROM['G-AANSLUITEN']}")
        for naam, extra in p["extra_per_lid"].items():
            r.append(f"  - {naam} krijgt door dit perceel {len(extra)} eisen meer dan alleen op eigen niveau: "
                     + (", ".join(f"`{i}`" for i in extra) or "geen"))
    if b["alternatief_een_perceel"]:
        r += ["", "Alternatief: één perceel op het hoogste niveau. Dan krijgen deze deelnemers zwaardere eisen dan ze op eigen niveau nodig hebben:", ""]
        r += [f"- {naam}: {len(x)} zwaardere eisen ({', '.join(f'`{i}`' for i in x)})" for naam, x in b["alternatief_een_perceel"].items()]
    r += ["", "## 3. Eisen voor de aanbesteding als geheel", "", "| Eis | Vorm | Tekst | Bron |", "|---|---|---|---|"]
    r += [f"| `{e['id']}` {e['titel']} | {e['vorm']} | {e['tekst']} | [{e['bron']}]({e['url']}) |" for e in b["aanbesteding_eisen"]]
    if b["aanbesteding_af"]:
        r += ["", "Niet van toepassing:", ""] + [f"- `{e['id']}` {e['titel']}: {x}" for e, x in b["aanbesteding_af"]]
    for p in b["percelen"]:
        r += ["", f"## 4. {p['naam']} (SEAL {p['niveau']}): eisen voor gezamenlijke inkoop", "",
              "| Eis | Vorm | Tekst | Bron |", "|---|---|---|---|"]
        for e in p["gezamenlijk"]:
            r.append(f"| `{e['id']}` {e['titel']} | {e['vorm']} | {e['tekst']} | [{e['bron']}]({e['url']}) |")
        if p["gezamenlijk_af"]:
            r += ["", "Niet van toepassing:", ""]
            r += [f"- `{e['id']}` {e['titel']}: {reden}" for e, reden in p["gezamenlijk_af"]]
        kern = sum(1 for e in p["eisen"] if e["kern"])
        r += ["", f"Eisen uit de bibliotheek: {len(p['eisen'])} gekozen (waarvan {kern} kern-eisen), "
              f"{len(p['afvallers'])} afgevallen met reden. Volledige lijst: `contracten/regels/selecteer.py` "
              f"met niveau {p['niveau']}, tendersoort `{b['tendersoort']}` en {len(p['leden'])} organisaties.", ""]
        r += ["| Eis | Titel | Bron |", "|---|---|---|"]
        r += [f"| `{e['id']}` | {e['titel']} | {e['bron']} |" for e in p["eisen"]]
    return "\n".join(r) + "\n"


def main(paden):
    for pad in paden:
        invoer = yaml.safe_load(Path(pad).read_text(encoding="utf-8"))
        b = bundel(invoer)
        uit = HIER / "uitvoer" / (Path(pad).stem + ".md")
        uit.write_text(rapport(b), encoding="utf-8")
        print(f"{uit.relative_to(ROOT)}: " + "; ".join(
            f"{p['naam']} SEAL {p['niveau']} ({', '.join(p['leden'])})" for p in b["percelen"]))


if __name__ == "__main__":
    main(sys.argv[1:] or sorted(str(p) for p in (HIER / "voorbeelden").glob("*.yaml")))
