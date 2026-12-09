#!/usr/bin/env python3
"""Maakt js/vergelijkbare-tenders.js uit onderzoek/tenders-ingedeeld.xlsx (blad Tenders). Deterministisch.
Per tendersoort maximaal N tenders: zekerheid hoog eerst, dan nieuwste. Alleen kolommen uit het blad."""
import sys, json, pathlib
import openpyxl
N = 60
r = pathlib.Path(__file__).resolve().parent.parent
bron = r.parent / 'onderzoek' / 'tenders-ingedeeld.xlsx'
if not bron.exists():
    print('geen xlsx; bestaand bestand blijft staan'); sys.exit(0)
PREF = 'https://www.tenderned.nl/tenderned-tap/aankondigingen/'
rang = {'hoog': 0, 'middel': 1, 'laag': 2}
per = {}
ws = openpyxl.load_workbook(bron, read_only=True)['Tenders']
for i, x in enumerate(ws.iter_rows(values_only=True)):
    if i == 0: continue
    org, _, titel, datum, _, cpvo, url, sid, _, _, zek, _, _ = x[:13]
    if not sid or sid == 'buiten-indeling' or not titel or not url: continue
    per.setdefault(sid, []).append((rang.get(zek, 3), str(datum or '')[:10], str(titel).strip(), str(org or '').strip(), str(cpvo or '').strip(), str(url).strip()))
orgs, cpvs = {}, {}
def idx(t, s):
    if s not in t: t[s] = len(t)
    return t[s]
data = {}
for sid in sorted(per):
    rijen = sorted(per[sid], key=lambda t: (t[0], tuple(-ord(c) for c in t[1]), t[2], t[5]))
    uit, gezien = [], set()
    for rg, d, titel, org, cpvo, url in rijen:
        if titel.lower() in gezien: continue
        gezien.add(titel.lower())
        u = url[len(PREF):] if url.startswith(PREF) else url
        uit.append([titel[:110], idx(orgs, org), int(d[:4]) if d[:4].isdigit() else 0, idx(cpvs, cpvo), u])
        if len(uit) >= N: break
    data[sid] = uit
out = {'o': list(orgs), 'c': list(cpvs), 'p': PREF, 't': data}
js = ('// GEGENEREERD door tools/maak_vergelijkbare_tenders.py uit onderzoek/tenders-ingedeeld.xlsx. Niet met de hand wijzigen.\n'
      '// t[tendersoort] = [titel, organisatie-index, jaar, cpv-omschrijving-index, tenderned-id]\n'
      '(function (root) { var CS = root.CS = root.CS || {}; CS.vergelijkbareTenders = '
      + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '; })(typeof globalThis !== "undefined" ? globalThis : this);\n')
(r / 'js' / 'vergelijkbare-tenders.js').write_text(js, encoding='utf-8')
print(len(js.encode()), 'bytes', sum(len(v) for v in data.values()), 'tenders', len(data), 'soorten')
