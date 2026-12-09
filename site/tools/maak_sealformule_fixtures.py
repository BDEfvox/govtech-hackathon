# -*- coding: utf-8 -*-
"""Laat seal-formule/bereken.py een rooster van invoercombinaties uitrekenen naar tests/fixtures/sealformule.json.

    python3 tools/maak_sealformule_fixtures.py

Bevat: (1) een deterministisch rooster (alle waarden van taak, bereik, tijd, vervangtijd, gegevens komen voor, plus scope,
ondergrens, wettelijk minimum en toegang_uitgesloten), (2) de voorbeelden en de ijkset uit seal-formule.yaml,
(3) elke aanroep bereken(...) met letterlijke argumenten in test_bereken.py, (4) ongeldige invoer met de foutmelding,
(5) scope_van voor alle acht combinaties. tests/test_sealformule.js eist exact dezelfde uitkomst uit js/sealformule.js.
"""
import ast
import itertools
import json
import os
import random
import sys

try:
    import yaml
except ImportError:
    sys.exit('PyYAML ontbreekt: pip install pyyaml')

HIER = os.path.dirname(os.path.abspath(__file__))
FORMULE = os.path.join(HIER, '..', '..', 'seal-formule')
sys.path.insert(0, FORMULE)
import bereken as B  # noqa: E402

UIT = os.path.join(HIER, '..', 'tests', 'fixtures', 'sealformule.json')
BRON = 'Wet X, artikel Y (fixture)'
NAMEN = ['taak', 'bereik', 'tijd', 'vervangtijd', 'gegevens', 'ondergrens', 'wettelijk_minimum', 'wettelijk_bron', 'scope', 'toegang_uitgesloten']
STANDAARD = {'gegevens': 0, 'ondergrens': 0, 'wettelijk_minimum': 0, 'wettelijk_bron': '', 'scope': 'cloud', 'toegang_uitgesloten': False}


def rekenen(invoer, bron):
    try:
        return {'bron': bron, 'invoer': invoer, 'uitkomst': B.bereken(**invoer), 'fout': None}
    except ValueError as e:
        return {'bron': bron, 'invoer': invoer, 'uitkomst': None, 'fout': str(e)}


def literal_aanroepen():
    """bereken(...) met alleen letterlijke argumenten in test_bereken.py."""
    pad = os.path.join(FORMULE, 'test_bereken.py')
    with open(pad, encoding='utf-8') as f:
        boom = ast.parse(f.read())
    pos = ['taak', 'bereik', 'tijd', 'vervangtijd', 'gegevens', 'ondergrens', 'wettelijk_minimum', 'wettelijk_bron', 'scope', 'toegang_uitgesloten']
    uit = []
    for n in ast.walk(boom):
        if isinstance(n, ast.Call) and getattr(n.func, 'id', None) == 'bereken':
            try:
                inv = {pos[i]: ast.literal_eval(a) for i, a in enumerate(n.args)}
                for k in n.keywords:
                    inv[k.arg] = ast.literal_eval(k.value)
            except (ValueError, TypeError, KeyError):
                continue
            if inv.get('wettelijk_minimum') and 'wettelijk_bron' not in inv:
                pass            # bewust zonder bron: de test eist een ValueError
            uit.append(inv)
    return uit


def main():
    gevallen = []
    # (1) rooster: alle 5^5 kernwaarden zouden 3125 uitkomsten geven; een vaste steekproef houdt het bestand klein
    rnd = random.Random(20261209)
    scopes = list(B.SCOPE)
    kern = list(itertools.product(range(5), repeat=5))
    rnd.shuffle(kern)
    for i, (t, b, ti, vt, g) in enumerate(kern[:420]):
        wm = rnd.choice((0, 0, 0, 1, 3, 4))
        inv = {'taak': t, 'bereik': b, 'tijd': ti, 'vervangtijd': vt, 'gegevens': g,
               'ondergrens': rnd.choice((0, 3)), 'wettelijk_minimum': wm, 'wettelijk_bron': BRON if wm else '',
               'scope': scopes[i % len(scopes)], 'toegang_uitgesloten': rnd.random() < 0.3}
        gevallen.append(rekenen(inv, 'rooster'))
    # elke waarde van elke kernfactor met elke scope, op een vaste basis
    for sc, uitg in itertools.product(scopes, (False, True)):
        for g in range(5):
            gevallen.append(rekenen({'taak': 3, 'bereik': 3, 'tijd': 3, 'vervangtijd': 3, 'gegevens': g, 'scope': sc, 'toegang_uitgesloten': uitg}, 'scope'))
    # (2) voorbeelden en ijkset uit de yaml
    with open(os.path.join(FORMULE, 'seal-formule.yaml'), encoding='utf-8') as f:
        y = yaml.safe_load(f)
    for bronnaam in ('voorbeelden', 'ijkset'):
        for v in y[bronnaam]:
            inv = {k: v[k] for k in NAMEN if k in v}
            gevallen.append(rekenen(inv, bronnaam + ': ' + v['naam']))
    # (3) aanroepen uit test_bereken.py
    for inv in literal_aanroepen():
        gevallen.append(rekenen(inv, 'test_bereken.py'))
    # (4) ongeldige invoer
    ongeldig = [
        {'taak': 5, 'bereik': 0, 'tijd': 0, 'vervangtijd': 0}, {'taak': -1, 'bereik': 0, 'tijd': 0, 'vervangtijd': 0},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'ondergrens': 2},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'scope': 'hybride'},
        {'taak': 4, 'bereik': 2, 'tijd': 4, 'vervangtijd': 2}, {'taak': 4, 'bereik': 4, 'tijd': 1, 'vervangtijd': 2},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'wettelijk_minimum': 2},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'wettelijk_minimum': 2, 'wettelijk_bron': '   '},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'gegevens': True},
        {'taak': 1, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1, 'gegevens': 'x'},
        {'taak': None, 'bereik': 1, 'tijd': 1, 'vervangtijd': 1},
    ]
    for inv in ongeldig:
        gevallen.append(rekenen(inv, 'ongeldig'))
    scope_van = [{'host': h, 'toegang': t, 'licentie': l, 'scope': B.scope_van(h, t, l)}
                 for h, t, l in itertools.product((False, True), repeat=3)]
    data = {'versie': B.VERSIE, 'aantal': len(gevallen), 'scope_van': scope_van, 'gevallen': gevallen}
    with open(UIT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print('sealformule.json:', len(gevallen), 'gevallen,', os.path.getsize(UIT), 'bytes')


if __name__ == '__main__':
    main()
