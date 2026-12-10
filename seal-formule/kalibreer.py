"""Kalibreert SEAL-formule versie 3 op TenderNed. Alleen regels uit seal-formule.yaml.
Draaien met: python3 -I kalibreer.py  (uit de map van dit script of met pad).

De ruwe invoer (onderzoek/tenders-indeler/raw.json: de beschrijvingen van de tenders) staat gecomprimeerd in
database/tenders/tenderned-2016-2026/raw.json.gz; pak die daar uit om te kalibreren. Zonder dat bestand stopt het script met een melding; de vastgelegde uitkomst van de laatste run staat in
kalibratie.csv en kalibratie-samenvatting.md (stand 9 dec 18:12, vóór de ondergrens SEAL-2 in bereken.py; de huidige code
reproduceert die cijfers niet). Let op: een nieuwe run overschrijft beide bestanden."""
import csv
import json
import os
import random
import re
import sys
from collections import Counter, defaultdict

import openpyxl
import yaml

MAP = os.path.dirname(os.path.abspath(__file__)) + "/"
sys.path.insert(0, MAP)  # nodig onder -I
from bereken import DOELEN, bereken  # noqa: E402

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
XLSX = REPO + "onderzoek/tenders-ingedeeld.xlsx"
RAW = REPO + "onderzoek/tenders-indeler/raw.json"
DOCX = REPO + "contracten/sjablonen/per-tendersoort/"
if not os.path.exists(RAW):
    sys.exit("Kalibreren kan niet: " + RAW + " ontbreekt; pak database/tenders/tenderned-2016-2026/raw.json.gz daar uit.")

with open(MAP + "seal-formule.yaml", encoding="utf-8") as f:
    Y = yaml.safe_load(f)
KAL = Y["kalibratie"]
STANDAARD = KAL["per_tendersoort"]
SIGNAAL = [(re.compile(s["regex"]), s) for s in KAL["signaalwoorden"]]
EXACT = KAL["bereik_uit_soort_organisatie"]["exact"]
STD_BEREIK = KAL["bereik_uit_soort_organisatie"]["standaard"]
ONDERGRENS_SOORTEN = set(KAL["ondergrens_per_tendersoort"])
SCOPES = ["cloud", "beheer", "software", "geen"]

EERDER = {}
for n in os.listdir(DOCX):
    m = re.fullmatch(r"(.+)-seal(\d)\.docx", n)
    if m:
        EERDER[m.group(1)] = int(m.group(2))

BESCHR = {}
with open(RAW, encoding="utf-8") as f:
    for r in json.load(f):
        BESCHR[r[-1]] = r[6] or ""

wb = openpyxl.load_workbook(XLSX, read_only=True)
ws = wb["Tenders"]
rijen = ws.iter_rows(values_only=True)
kop = next(rijen)
ix = {k: i for i, k in enumerate(kop)}

uit = []
geen_besch = 0
for r in rijen:
    sid = r[ix["tendersoort-id"]]
    if sid not in STANDAARD:
        continue
    org, soort, titel, url = r[ix["organisatie"]], r[ix["soort organisatie"]], r[ix["titel"]], r[ix["bron-URL"]]
    taak, tijd, vervangtijd, geg, scope = STANDAARD[sid]
    bereik = EXACT.get(soort, STD_BEREIK)
    og = 3 if sid in ONDERGRENS_SOORTEN else 0
    bd = BESCHR.get(url)
    if bd is None:
        geen_besch += 1
    t_titel = (titel or "").lower()
    t_beide = f"{t_titel} {(bd or '').lower()}"
    geraakt = []
    for rx, s in SIGNAAL:
        tekst = t_titel if s["waar"] == "titel" else t_beide
        if rx.search(tekst):
            geraakt.append(rx.pattern)
            taak = max(taak, s.get("taak_min", 0))
            tijd = max(tijd, s.get("tijd_min", 0))
            bereik = max(bereik, s.get("bereik_min", 0))
            geg = max(geg, s.get("gegevens_min", 0))
            og = max(og, s.get("ondergrens", 0))
    if taak == 4:   # formule v3: vitaal proces vraagt bereik >= 3 en tijd >= 3 (zie seal-formule.yaml, kalibratie.taak4_minimum)
        bereik, tijd = max(bereik, 3), max(tijd, 3)
    res = bereken(taak, bereik, tijd, vervangtijd, geg, og, 0, scope=scope)
    res1 = bereken(taak, bereik, tijd, 4, geg, og, 0, scope=scope)
    uit.append(dict(url=url, organisatie=org, titel=titel, soort=sid, scope=scope, res=res,
                    streef1=res1["streefniveau"], eis1=res1["eisniveau"],
                    factoren=f"taak={taak};bereik={bereik};tijd={tijd};vervangtijd={vervangtijd};gegevens={geg};ondergrens={og}",
                    signaalwoorden=geraakt, eerder=EERDER.get(sid)))

with open(MAP + "kalibratie.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    kol = ["url", "organisatie", "titel", "soort", "scope", "factoren"]
    kol += [f"{d} niveau" for d in DOELEN] + [f"{d} vorm" for d in DOELEN]
    kol += ["streefniveau", "eisniveau", "bepalend", "signaalwoorden"]
    w.writerow(kol)
    for u in uit:
        p, v = u["res"]["per_doel"], u["res"]["vorm"]
        w.writerow([u["url"], u["organisatie"], u["titel"], u["soort"], u["scope"], u["factoren"]]
                   + ["" if p[d] is None else p[d] for d in DOELEN] + [v[d] for d in DOELEN]
                   + ["" if u["res"]["streefniveau"] is None else u["res"]["streefniveau"],
                      "" if u["res"]["eisniveau"] is None else u["res"]["eisniveau"],
                      " ; ".join(u["res"]["bepalend"]), " ; ".join(u["signaalwoorden"])])

n = len(uit)
pct = lambda a, t: f"{100 * a / t:.1f}%" if t else "-"
H = lambda u: u["res"]["streefniveau"]
E = lambda u: u["res"]["eisniveau"]
rest = [u for u in uit if H(u) is not None]
geen = n - len(rest)
vd = Counter(H(u) for u in rest)
ve = Counter(E(u) for u in rest)
vd1 = Counter(u["streef1"] for u in rest)
ve1 = Counter(u["eis1"] for u in rest)
sc = Counter(u["scope"] for u in uit)

L = ["# Kalibratie SEAL-formule versie 3 op TenderNed", "",
     "> **Historisch.** Stand 9 december 2026. Formule v3 is vervangen door de [matrix K × D](MATRIX-K-D.md); de actuele verdeling staat in [verdeling-matrix.md](verdeling-matrix.md). De cijfers komen van een run om 18:12, vóór de ondergrens ATLAS/SVB (SEAL-2) in `bereken.py` (22:18); de huidige code geeft daardoor geen streefniveau 1 meer en reproduceert deze tabel niet. Een nieuwe run van `kalibreer.py` overschrijft dit bestand en `kalibratie.csv`.", "",
     "De verdeling volgt grotendeels uit onze eigen standaardwaarden per tendersoort en is dus geen bewijs dat de formule klopt; "
     "ze laat alleen zien dat hij niet alles hoog inschaalt.", "",
     "Concept, indicatief; regels uit seal-formule.yaml, vervangtijd per tendersoort uit de YAML tenzij anders vermeld. "
     "De eerdere inschatting (bestandsnamen in contracten/sjablonen/per-tendersoort) is een eigen schatting, geen waarheid.", "",
     f"Totaal aantal tenders in de tendersoorten van de YAML: {n}. Zonder beschrijving in raw.json (alleen titel gebruikt): {geen_besch}.", "",
     "## Aantal tenders per scope", "", "| scope | aantal | % |", "|---|---|---|"]
L += [f"| {s} | {sc[s]} | {pct(sc[s], n)} |" for s in SCOPES]
L += ["", f"Zonder SEAL-uitkomst (scope geen): {geen} van {n} ({pct(geen, n)}). Hieronder alleen de overige {len(rest)}.", "",
      "## Verdeling streefniveau", "", "| SEAL | aantal | % |", "|---|---|---|"]
L += [f"| {s} | {vd[s]} | {pct(vd[s], len(rest))} |" for s in range(5)]
L += ["", "## Verdeling eisniveau (minimumeis)", "", "| SEAL | aantal | % |", "|---|---|---|"]
L += [f"| {s} | {ve[s]} | {pct(ve[s], len(rest))} |" for s in range(5)]
L += ["", "## Scenario alles moeilijk vervangbaar (vervangtijd 4): streefniveau", "", "| SEAL | aantal | % |", "|---|---|---|"]
L += [f"| {s} | {vd1[s]} | {pct(vd1[s], len(rest))} |" for s in range(5)]
L += ["", "## Scenario alles moeilijk vervangbaar (vervangtijd 4): eisniveau", "", "| SEAL | aantal | % |", "|---|---|---|"]
L += [f"| {s} | {ve1[s]} | {pct(ve1[s], len(rest))} |" for s in range(5)]

L += ["", "## Per tendersoort: streefniveau naast eerdere inschatting", "",
      "| soort | scope | n | 0 | 1 | 2 | 3 | 4 | eerder |", "|---|---|---|---|---|---|---|---|---|"]
per = defaultdict(list)
for u in uit:
    per[u["soort"]].append(H(u))
for s in sorted(per):
    c = Counter(per[s])
    if STANDAARD[s][4] == "geen":
        L.append(f"| {s} | geen | {len(per[s])} | geen SEAL-uitkomst | | | | | {EERDER.get(s, '?')} |")
    else:
        L.append(f"| {s} | {STANDAARD[s][4]} | {len(per[s])} | " + " | ".join(str(c[k]) for k in range(5)) + f" | {EERDER.get(s, '?')} |")

vergelijk = [u for u in rest if u["eerder"] is not None]
gl = sum(H(u) == u["eerder"] for u in vergelijk)
ho = sum(H(u) > u["eerder"] for u in vergelijk)
la = sum(H(u) < u["eerder"] for u in vergelijk)
L += ["", "## Vergelijking met eerdere inschatting (alleen tenders met SEAL-uitkomst)", "",
      f"Vergelijkbare tenders: {len(vergelijk)} van {len(rest)}.", "",
      f"- gelijk: {gl} ({pct(gl, len(vergelijk))})",
      f"- hoger: {ho} ({pct(ho, len(vergelijk))})",
      f"- lager: {la} ({pct(la, len(vergelijk))})"]

sw = Counter(p for u in uit for p in u["signaalwoorden"])
L += ["", "## Aantal tenders per signaalwoord-regel (alle tenders)", "", "| regel (regex) | waar | aantal |", "|---|---|---|"]
for rx, s in SIGNAAL:
    L.append(f"| `{rx.pattern.replace('|', chr(92) + '|')}` | {s['waar']} | {sw[rx.pattern]} |")
L.append(f"| geen enkele regel geraakt | | {sum(1 for u in uit if not u['signaalwoorden'])} |")


def rij(u):
    return (f"| {(u['titel'] or '').replace('|', '/')[:90]} | {(u['organisatie'] or '').replace('|', '/')} | {u['soort']} "
            f"| {u['factoren'].replace(';', ' ')} | {'; '.join(u['res']['bepalend'])} "
            f"| {(' ; '.join(u['signaalwoorden']) or '-').replace('|', chr(92) + '|')} | SEAL {H(u)} |")


kop_t = ["| titel | organisatie | soort | factoren | bepalend | signaalwoord | uitkomst |", "|---|---|---|---|---|---|---|"]
s4 = [u for u in rest if H(u) == 4]
s4sw = sum(1 for u in s4 if u["signaalwoorden"])
L += ["", f"## Streefniveau 4 ({len(s4)} in totaal, waarvan {s4sw} met minstens een signaalwoord; maximaal 60 getoond)", ""] + kop_t + [rij(u) for u in s4[:60]]
random.seed(1)
L += ["", "## 20 willekeurige rijen (random.seed(1), uit alle tenders)", ""] + kop_t + [rij(u) for u in random.sample(uit, min(20, n))]

with open(MAP + "kalibratie-samenvatting.md", "w", encoding="utf-8") as f:
    f.write("\n".join(L) + "\n")
print("\n".join(L[:50]))
print(f"HOOFD4 {len(s4)} met signaalwoord {s4sw}")
