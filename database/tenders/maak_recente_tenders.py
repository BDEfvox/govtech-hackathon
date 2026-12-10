"""Maakt de dataset met de meest recente TenderNed-tenders voor de soorten die de demo toont.

Hoeveel per soort: gemeten, niet gekozen. Per soort nemen we de n nieuwste tenders, waarbij n het kleinste
aantal is waarna de zes meest voorkomende CPV-omschrijvingen (wat de site als "onderwerpen" toont) niet meer
veranderen: vanaf n komen er steeds minstens 5 van de 6 overeen met die van alle tenders van die soort
(TenderNed 2016-2026), bij elke grotere stap ook. Gemeten stappen: 5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100,
125, 150, 200, 250, 300, 400, 500, 750, 1000 en alles.

Bron: onderzoek/tenders-ingedeeld.xlsx (TenderNed 2016-2026, ingedeeld op de 107 tendersoorten door
onderzoek/tenders-indeler; geen taalmodel). We nemen alleen tenders van de 81 soorten met gegevens of ICT
(sites/demo/js/alleen-ict.js), sorteren per soort op publicatiedatum (nieuwste eerst) en houden de eerste n.
Geen contactpersonen: de bron bevat alleen organisatie, titel, datum, CPV en de TenderNed-link.

Uitvoer:
  database/tenders/recente-tenders.csv   de dataset (UTF-8, puntkomma niet nodig: komma met quotes)
  sites/demo/js/recente-tenders.js             CS.recenteTenders voor de demo-site

Draaien:  python3 database/tenders/maak_recente_tenders.py demo-soorten.json
          (demo-soorten.json = de 81 id's uit sites/demo/js/alleen-ict.js; staat hiernaast)
"""
import csv
import json
import os
import sys

import openpyxl

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
BRON = os.path.join(REPO, 'onderzoek', 'tenders-ingedeeld.xlsx')
TOP, DREMPEL = 6, 5
STAPPEN = [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150, 200, 250, 300, 400, 500, 750, 1000]
VELDEN = ['datum', 'organisatie', 'soort organisatie', 'titel', 'CPV', 'CPV-omschrijving', 'bron-URL',
          'tendersoort-id', 'tendersoort', 'groep', 'zekerheid', 'reden']


def top(rijen):
    tel = {}
    for t in rijen:
        tel[t['CPV-omschrijving']] = tel.get(t['CPV-omschrijving'], 0) + 1
    return {k for k, _ in sorted(tel.items(), key=lambda kv: (-kv[1], kv[0]))[:TOP]}


def verzadiging(rijen):
    """Kleinste n waarna de top-6 CPV-omschrijvingen steeds minstens 5 van de 6 gelijk zijn aan die van alle rijen."""
    n_alle = len(rijen)
    heel = top(rijen)
    nodig = min(DREMPEL, len(heel))
    stappen = [n for n in STAPPEN if n < n_alle] + [n_alle]
    goed = [len(top(rijen[:n]) & heel) >= nodig for n in stappen]
    for j, n in enumerate(stappen):
        if all(goed[j:]):
            return n
    return n_alle


def main(soorten_pad):
    soorten = set(json.load(open(soorten_pad, encoding='utf-8')))
    ws = openpyxl.load_workbook(BRON, read_only=True)['Tenders']
    rijen = ws.iter_rows(values_only=True)
    kop = list(next(rijen))
    idx = {v: kop.index(v) for v in VELDEN}
    alle = []
    for r in rijen:
        if r[idx['tendersoort-id']] in soorten and r[idx['datum']]:
            alle.append({v: ('' if r[idx[v]] is None else str(r[idx[v]])) for v in VELDEN})
    # nieuwste eerst; bij gelijke datum op bron-URL, zodat de uitvoer altijd hetzelfde is
    alle.sort(key=lambda t: (t['datum'], t['bron-URL']), reverse=True)
    per_soort, n_per_soort = {}, {}
    for t in alle:
        per_soort.setdefault(t['tendersoort-id'], []).append(t)
    recent = []
    for sid in sorted(per_soort):
        n = verzadiging(per_soort[sid])
        n_per_soort[sid] = {'genomen': n, 'beschikbaar': len(per_soort[sid])}
        recent.extend(per_soort[sid][:n])
    recent.sort(key=lambda t: (t['datum'], t['bron-URL']), reverse=True)
    with open(os.path.join(HIER, 'recente-tenders.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=VELDEN)
        w.writeheader()
        w.writerows(recent)
    js = [{'datum': t['datum'], 'organisatie': t['organisatie'], 'soortOrganisatie': t['soort organisatie'],
           'titel': t['titel'], 'cpv': t['CPV'], 'cpvOmschrijving': t['CPV-omschrijving'], 'url': t['bron-URL'],
           'tendersoort': t['tendersoort-id'], 'zekerheid': t['zekerheid']} for t in recent]
    meta = {'bron': 'TenderNed via onderzoek/tenders-ingedeeld.xlsx', 'aantal': len(js),
            'van': recent[-1]['datum'] if recent else None, 'tot': recent[0]['datum'] if recent else None,
            'soorten': len(soorten), 'kandidaten': len(alle),
            'methode': 'per soort de nieuwste n; n = verzadiging van de top-6 CPV-omschrijvingen (5 van 6 gelijk)',
            'perSoort': n_per_soort}
    tekst = ('// Gegenereerd door database/tenders/maak_recente_tenders.py; niet met de hand bewerken.\n'
             '// De ' + str(len(js)) + ' meest recente TenderNed-tenders van de soorten met gegevens of ICT (aantal per soort gemeten).\n'
             '(function (root) {\n  var CS = root.CS = root.CS || {};\n'
             '  CS.recenteTendersMeta = ' + json.dumps(meta, ensure_ascii=False) + ';\n'
             '  CS.recenteTenders = ' + json.dumps(js, ensure_ascii=False, separators=(',', ':')) + ';\n'
             '  CS.recenteTendersPerSoort = function (id) {\n'
             '    return CS.recenteTenders.filter(function (t) { return t.tendersoort === id; });\n  };\n'
             '})(typeof globalThis !== \'undefined\' ? globalThis : this);\n')
    with open(os.path.join(REPO, 'sites', 'demo', 'js', 'recente-tenders.js'), 'w', encoding='utf-8') as f:
        f.write(tekst)
    print(json.dumps({k: v for k, v in meta.items() if k != 'perSoort'}, ensure_ascii=False))


if __name__ == '__main__':
    main(sys.argv[1])
