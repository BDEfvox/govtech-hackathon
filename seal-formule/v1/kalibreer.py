"""Kalibreert de SEAL-formule op TenderNed. Alleen regels uit seal-formule.yaml.
Draaien met: python3 -I kalibreer.py  (uit de map van dit script of met pad)."""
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
from bereken import bereken  # noqa: E402

XLSX = "/mnt/project-files/onderzoek/tenders-ingedeeld.xlsx"
RAW = "/mnt/project-files/onderzoek/tenders-indeler/raw.json"
DOCX = "/mnt/project-files/contracten/per-tendersoort/"

with open(MAP + "seal-formule.yaml", encoding="utf-8") as f:
    Y = yaml.safe_load(f)
KAL = Y["kalibratie"]
STANDAARD = KAL["per_tendersoort"]
SIGNAAL = [(re.compile(s["regex"]), s) for s in KAL["signaalwoorden"]]
REGELS = KAL["bereik_uit_soort_organisatie"]


def bereik_van(soort):
    """Geeft (bereik, regelnummer of 'standaard') volgens de YAML: eerste treffer wint."""
    s = (soort or "").lower()
    for i, r in enumerate(REGELS):
        if "bevat" in r and any(w in s for w in r["bevat"]):
            return r["bereik"], f"regel {i + 1}"
    std = [r for r in REGELS if "standaard" in r][0]["standaard"]
    return std, "standaard"


# eerdere inschatting uit bestandsnamen
eerder = {}
for n in os.listdir(DOCX):
    m = re.fullmatch(r"(.+)-seal(\d)\.docx", n)
    if m:
        eerder[m.group(1)] = int(m.group(2))

# beschrijvingen koppelen op url
beschr = {}
with open(RAW, encoding="utf-8") as f:
    for r in json.load(f):
        beschr[r[-1]] = r[6] or ""

wb = openpyxl.load_workbook(XLSX, read_only=True)
ws = wb["Tenders"]
rijen = ws.iter_rows(values_only=True)
kop = next(rijen)
ix = {k: i for i, k in enumerate(kop)}

uit, soortwaarden, geen_besch = [], defaultdict(Counter), 0
for r in rijen:
    sid = r[ix["tendersoort-id"]]
    if sid not in STANDAARD:
        continue
    org, soort, titel, url = r[ix["organisatie"]], r[ix["soort organisatie"]], r[ix["titel"]], r[ix["bron-URL"]]
    b, regel = bereik_van(soort)
    soortwaarden[soort][(b, regel)] += 1
    taak, tijd, uitwijk, geg = STANDAARD[sid]
    bd = beschr.get(url)
    if bd is None:
        geen_besch += 1
    tekst = f"{titel or ''} {bd or ''}".lower()
    geraakt = []
    og = 0
    for rx, s in SIGNAAL:
        if rx.search(tekst):
            geraakt.append(rx.pattern)
            taak = max(taak, s.get("taak_min", 0))
            tijd = max(tijd, s.get("tijd_min", 0))
            b = max(b, s.get("bereik_min", 0))
            geg = max(geg, s.get("gegevens_min", 0))
            og = max(og, s.get("ondergrens", 0))
    res = bereken(taak, b, tijd, uitwijk, geg, 0, og)
    uit.append(dict(url=url, organisatie=org, titel=titel, soort=sid,
                    factoren=f"taak={taak};bereik={b};tijd={tijd};uitwijk={uitwijk};gegevens={geg};contract=0",
                    U=res["U"], G=res["G"], vereist_seal=res["vereist_seal"],
                    signaalwoorden=geraakt, eerder=eerder.get(sid)))

with open(MAP + "kalibratie.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    kol = ["url", "organisatie", "titel", "soort", "factoren", "U", "G", "vereist_seal", "geraakte signaalwoorden"]
    w.writerow(kol)
    for u in uit:
        w.writerow([u["url"], u["organisatie"], u["titel"], u["soort"], u["factoren"], u["U"], u["G"],
                    u["vereist_seal"], " ; ".join(u["signaalwoorden"])])

n = len(uit)
pct = lambda a, t: f"{100 * a / t:.1f}%" if t else "-"
L = ["# Kalibratie SEAL-formule op TenderNed", "",
     "Concept, indicatief; regels uit seal-formule.yaml, contract=0. Eerdere inschatting is een eigen schatting, geen waarheid.", "",
     f"Aantal tenders: {n}. Zonder beschrijving in raw.json (alleen titel gebruikt): {geen_besch}.", "",
     "## Verdeling vereist SEAL", "", "| SEAL | aantal | % |", "|---|---|---|"]
vd = Counter(u["vereist_seal"] for u in uit)
L += [f"| {s} | {vd[s]} | {pct(vd[s], n)} |" for s in range(5)]

L += ["", "## Soort organisatie en bereik", "", "| soort organisatie | aantal | bereik | via |", "|---|---|---|---|"]
for s, c in sorted(soortwaarden.items(), key=lambda x: -sum(x[1].values())):
    for (b, regel), a in c.items():
        L.append(f"| {s} | {a} | {b} | {regel} |")

L += ["", "## Per tendersoort: verdeling naast eerdere inschatting", "",
      "| soort | n | 0 | 1 | 2 | 3 | 4 | eerder |", "|---|---|---|---|---|---|---|---|"]
per = defaultdict(list)
for u in uit:
    per[u["soort"]].append(u["vereist_seal"])
for s in sorted(per):
    c = Counter(per[s])
    L.append(f"| {s} | {len(per[s])} | " + " | ".join(str(c[k]) for k in range(5)) + f" | {eerder.get(s, '?')} |")

vergelijk = [u for u in uit if u["eerder"] is not None]
gl = sum(u["vereist_seal"] == u["eerder"] for u in vergelijk)
ho = sum(u["vereist_seal"] > u["eerder"] for u in vergelijk)
la = sum(u["vereist_seal"] < u["eerder"] for u in vergelijk)
L += ["", "## Vergelijking met eerdere inschatting", "",
      f"Vergelijkbare tenders: {len(vergelijk)} van {n}.", "",
      f"- gelijk: {gl} ({pct(gl, len(vergelijk))})",
      f"- hoger: {ho} ({pct(ho, len(vergelijk))})",
      f"- lager: {la} ({pct(la, len(vergelijk))})"]

sw = Counter(p for u in uit for p in u["signaalwoorden"])
L += ["", "## Aantal tenders per signaalwoord-regel", "", "| regel (regex) | aantal |", "|---|---|"]
for rx, _ in SIGNAAL:
    L.append(f"| `{rx.pattern.replace('|', chr(92) + '|')}` | {sw[rx.pattern]} |")
L.append(f"| geen enkele regel geraakt | {sum(1 for u in uit if not u['signaalwoorden'])} |")


def rij(u):
    return (f"| {(u['titel'] or '').replace('|', '/')[:90]} | {(u['organisatie'] or '').replace('|', '/')} | {u['soort']} "
            f"| {u['factoren'].replace(';', ' ')} | U={u['U']} G={u['G']} SEAL {u['vereist_seal']} |")


kop_t = ["| titel | organisatie | soort | factoren | uitkomst |", "|---|---|---|---|---|"]
random.seed(1)
L += ["", "## 20 willekeurige rijen (random.seed(1))", ""] + kop_t + [rij(u) for u in random.sample(uit, min(20, n))]
s4 = [u for u in uit if u["vereist_seal"] == 4]
L += ["", f"## SEAL-4-rijen ({len(s4)} in totaal, maximaal 40 getoond)", ""] + kop_t + [rij(u) for u in s4[:40]]

with open(MAP + "kalibratie-samenvatting.md", "w", encoding="utf-8") as f:
    f.write("\n".join(L) + "\n")
print("\n".join(L[:60]))
