"""Draait Octavians selectie (contracten/regels/selecteer.py) voor elke casus met een blok "selectie"
en schrijft systeem/data/selectie-<casus>.json. Schrijft daarnaast systeem/data/clausules.json: alle clausules
uit contracten/regels/eisen.yaml met hun open plekken, voor de API (die geen Python kan draaien).

We lezen zijn bestanden alleen; we wijzigen niets in contracten/. Velden over SVB/ATLAS (alleen via Alkemio
gedeeld) gaan er bij het inlezen uit. Draaien met:  python3 systeem/scripts/bouw_selectie.py
Vereist: Python 3 met pyyaml (alleen bij het bouwen; het systeem zelf heeft geen Python nodig).
"""
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
SYSTEEM = os.path.dirname(HIER)
REPO = os.path.dirname(SYSTEEM)
REGELS = os.path.join(REPO, 'contracten', 'regels')
sys.path.insert(0, REGELS)

import yaml  # noqa: E402
import selecteer as octavian  # noqa: E402

OPEN_PLEK = re.compile(r'\[INVULLEN(?::\s*([^\]]+))?\]')
WEG = {'svb'}  # alleen via Alkemio gedeeld: nooit meenemen


def clausule(e):
    """Eén clausule uit eisen.yaml, zonder SVB-velden, met de open plekken alvast gevonden."""
    c = {k: v for k, v in e.items() if k not in WEG}
    plekken = []
    for lid, tekst in enumerate(e['tekst']):
        for m in OPEN_PLEK.finditer(tekst):
            plekken.append({
                'lid': lid,
                'label': (m.group(1) or '').strip(),
                'start': m.start(),
                'eind': m.end(),
                'voor': tekst[max(0, m.start() - 90):m.start()],
                'na': tekst[m.end():m.end() + 40],
            })
    c['openPlekken'] = plekken
    return c


def schrijf_json(doel, inhoud):
    with open(doel, 'w', encoding='utf-8') as f:
        json.dump(inhoud, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')


def schrijf_clausules(bibliotheek):
    """De hele bibliotheek, zonder SVB-velden. voorwaardenAfgeleid komt uit selectie.yaml: daarmee kan
    selectieUitIds (src/meetbaar.js) dezelfde open_vraag bepalen als selecteer.py."""
    _, regels = octavian.laad()
    clausules = [clausule(e) for e in bibliotheek['eisen']]
    uit = {
        'bron': 'contracten/regels/eisen.yaml (Octavian), alleen gelezen',
        'peildatum': bibliotheek.get('peildatum'),
        'disclaimer': bibliotheek.get('disclaimer'),
        'aantal': len(clausules),
        'voorwaardenAfgeleid': regels['voorwaarden_afgeleid'],
        'clausules': clausules,
    }
    doel = os.path.join(SYSTEEM, 'data', 'clausules.json')
    schrijf_json(doel, uit)
    print(os.path.relpath(doel, REPO), {'aantal': len(clausules), 'openPlekken': sum(len(c['openPlekken']) for c in clausules)})


def main():
    with open(os.path.join(REGELS, 'eisen.yaml'), encoding='utf-8') as f:
        bibliotheek = yaml.safe_load(f)
    bibliotheek['eisen'] = bibliotheek['eisen'] + octavian.laad_kantoor_eisen()   # selecteer.py kiest die ook
    per_id = {e['id']: e for e in bibliotheek['eisen']}
    schrijf_clausules(bibliotheek)
    casusmap = os.path.join(SYSTEEM, 'casussen')
    geschreven = []
    for naam in sorted(os.listdir(casusmap)):
        if not naam.endswith('.json'):
            continue
        with open(os.path.join(casusmap, naam), encoding='utf-8') as f:
            casus = json.load(f)
        sel = casus.get('selectie')
        if not sel:
            continue
        gekozen, afvallers = octavian.selecteer(sel['niveau'], sel['tendersoort'], sel['scope'])
        uit = {
            'casus': naam[:-5],
            'bron': 'contracten/regels/selecteer.py (Octavian), alleen gelezen',
            'bibliotheek': {
                'peildatum': bibliotheek.get('peildatum'),
                'aantal': len(per_id),
                'disclaimer': bibliotheek.get('disclaimer'),
            },
            'invoer': sel,
            'gekozen': [dict(g, clausule=clausule(per_id[g['id']])) for g in gekozen],
            'afvallers': afvallers,
        }
        uit['telling'] = {
            'gekozen': len(gekozen),
            'afgevallen': len(afvallers),
            'metOpenPlekken': sum(1 for g in uit['gekozen'] if g['clausule']['openPlekken']),
            'openPlekken': sum(len(g['clausule']['openPlekken']) for g in uit['gekozen']),
        }
        doel = os.path.join(SYSTEEM, 'data', 'selectie-%s.json' % naam[:-5])
        schrijf_json(doel, uit)
        geschreven.append((doel, uit['telling']))
    for doel, t in geschreven:
        print(os.path.relpath(doel, REPO), t)
    if not geschreven:
        print('Geen casus met een blok "selectie" gevonden.')


if __name__ == '__main__':
    main()
