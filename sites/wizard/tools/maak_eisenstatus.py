# -*- coding: utf-8 -*-
"""Bouw sites/wizard/js/eisen-status.js (CS.eisenStatus) uit goedkeuring.yaml en eisen-kantoor.yaml.
Deterministisch, geen taalmodel. Zie docs/workflow/kantoor-koppeling.md.

    python3 sites/wizard/tools/maak_eisenstatus.py [--uit pad] [--wetwacht-data map]
"""
import argparse
import json
import os
import sys

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
REGELS = os.path.join(REPO, 'contracten', 'regels')
UIT = os.path.join(HIER, '..', 'js', 'eisen-status.js')
sys.path.insert(0, REGELS)
sys.path.insert(0, REPO)

import selecteer  # noqa: E402
import smart  # noqa: E402

STATUSSEN = ('concept', 'goedgekeurd', 'afgekeurd', 'in_herziening')


def _yaml(pad):
    with open(pad, encoding='utf-8') as f:
        return yaml.safe_load(f) or {}


def wetwacht_per_eis(voorstellen):
    """{eis-id: [voorstel-id]} voor voorstellen met status open die de eis raken."""
    uit = {}
    for vid, v in sorted((voorstellen or {}).items()):
        if v.get('status', 'open') != 'open':
            continue
        for g in v.get('geraakte_eisen') or []:
            uit.setdefault(g['eis'], []).append(vid)
    return uit


def bouw(eisen, goedkeuring, kantoor_eisen=(), wetwacht=None):
    """eisen: lijst uit eisen.yaml. Eisen zonder regel in goedkeuring.yaml krijgen status concept."""
    wetwacht = wetwacht or {}
    regels = goedkeuring.get('eisen') or {}
    alle = list(eisen) + list(kantoor_eisen)
    ids = {e['id'] for e in alle}
    onbekend = sorted(set(regels) - ids)
    if onbekend:
        raise ValueError('goedkeuring.yaml noemt eisen die niet bestaan: %s' % ', '.join(onbekend))
    uit = {}
    for e in alle:
        r = regels.get(e['id']) or {}
        status = r.get('status', 'concept')
        if status not in STATUSSEN:
            raise ValueError('Eis %s heeft onbekende status %r.' % (e['id'], status))
        if status == 'goedgekeurd' and not (r.get('goedkeurder') and r.get('goedkeurder', {}).get('naam') and r.get('reden')):
            raise ValueError('Eis %s is goedgekeurd zonder goedkeurder of reden.' % e['id'])
        uit[e['id']] = {
            'status': status, 'versie': r.get('versie', 1), 'goedkeurder': r.get('goedkeurder'),
            'datum': r.get('datum'), 'geldig_vanaf': r.get('geldig_vanaf'),
            'smart': smart.toets(e['tekst']), 'wetwacht': wetwacht.get(e['id'], []),
        }
    return {'versie': goedkeuring.get('versie', 1), 'datum': str(goedkeuring.get('datum', '')),
            'demo': bool(goedkeuring.get('demo', False)), 'eisen': uit, 'extra': list(kantoor_eisen)}


def js(status):
    return ('// Gegenereerd door sites/wizard/tools/maak_eisenstatus.py uit goedkeuring.yaml en eisen-kantoor.yaml. Niet met de hand wijzigen.\n'
            '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.eisenStatus = %s;\n'
            "})(typeof self !== 'undefined' ? self : this);\n" % json.dumps(status, ensure_ascii=False, separators=(',', ':')))


def laad_wetwacht(data_dir=None):
    from wetwacht import __main__ as cli
    from wetwacht import besluiten
    kandidaten = [data_dir or besluiten.DATA]   # geen demo-terugval: demovoorstellen horen niet in de echte stand
    for d in kandidaten:
        if d and os.path.exists(os.path.join(d, 'voorstellen.json')):
            return cli.laad_voorstellen(d)
    return {}


def schrijf(uit=UIT, regels=REGELS, wetwacht_data=None):
    eisen = _yaml(os.path.join(regels, 'eisen.yaml'))['eisen']
    kantoor = [selecteer.kantoor_eis(e) for e in _yaml(os.path.join(regels, 'eisen-kantoor.yaml')).get('eisen') or []]
    status = bouw(eisen, _yaml(os.path.join(regels, 'goedkeuring.yaml')), kantoor, wetwacht_per_eis(laad_wetwacht(wetwacht_data)))
    with open(uit, 'w', encoding='utf-8') as f:
        f.write(js(status))
    return status


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--uit', default=UIT)
    p.add_argument('--wetwacht-data')
    a = p.parse_args()
    s = schrijf(a.uit, wetwacht_data=a.wetwacht_data)
    print('Eisenstatus geschreven: %d eisen, versie %s.' % (len(s['eisen']), s['versie']))
