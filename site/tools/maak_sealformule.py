# -*- coding: utf-8 -*-
"""Genereert js/sealformule-regels.js (CS.sealformuleRegels) uit seal-formule/seal-formule.yaml.

    python3 tools/maak_sealformule.py [pad/naar/seal-formule.yaml]

De yaml is de enige bron: vragen, antwoordopties, labels, toelichtingen en parameters komen er letterlijk uit.
Het bestand zegt niets over de formule zelf; die staat in js/sealformule.js (overzetting van bereken.py).
Vereist PyYAML.
"""
import json
import os
import sys

try:
    import yaml
except ImportError:
    sys.exit('PyYAML ontbreekt: pip install pyyaml')

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', 'js', 'sealformule-regels.js')
STANDAARD = os.path.join(HIER, '..', '..', 'seal-formule', 'seal-formule.yaml')

# Hoe de keuzelijst uit invulhulp.vragen op de waarde van de invoer past (positie in de keuzelijst -> waarde).
SCHAAL = {'bereik': [0, 1, 2, 3, 4], 'taak': [0, 1, 2, 3, 4], 'gegevens': [0, 1, 2, 3, 4],
          'vervangtijd': [0, 1, 2, 3, 4],
          'tijd': [4, 3, 2, 1, 0]}          # de keuzelijst loopt van snel (4 uur) naar langzaam; de schaal andersom
JA_NEE = {'ondergrens': [3, 0]}              # ja = ondergrens 3 (zie de vraag zelf)
SCOPE_SLEUTEL = ['host', 'toegang', 'licentie']   # volgorde van de drie scope-vragen in de yaml


def opties_van(factor, keuze, y):
    delen = [x.strip() for x in keuze.split(' | ')]
    f = y['factoren']
    uit = []
    if factor in SCHAAL:
        waarden = SCHAAL[factor]
        assert len(delen) == len(waarden), (factor, delen)
        for lab, w in zip(delen, waarden):
            ank = f[factor].get('ankers')
            voorbeeld = ank.get(w) if isinstance(ank, dict) else None
            uit.append({'waarde': w, 'label': lab, 'toelichting': f[factor][w], 'voorbeeld': voorbeeld})
    elif factor == 'scope':
        assert delen == ['ja', 'nee'], delen
        uit = [{'waarde': True, 'label': 'ja', 'toelichting': '', 'voorbeeld': None},
               {'waarde': False, 'label': 'nee', 'toelichting': '', 'voorbeeld': None}]
    elif factor == 'ondergrens':
        assert delen == ['ja', 'nee'], delen
        uit = [{'waarde': 3, 'label': 'ja', 'toelichting': f['ondergrens'][3], 'voorbeeld': None},
               {'waarde': 0, 'label': 'nee', 'toelichting': f['ondergrens'][0], 'voorbeeld': None}]
    elif factor == 'wettelijk_minimum':
        assert delen == ['nee', 'ja, met vindplaats'], delen
        uit = [{'waarde': 0, 'label': 'nee', 'toelichting': '', 'voorbeeld': None},
               {'waarde': 1, 'label': 'ja, met vindplaats', 'toelichting': f['wettelijk_minimum']['uitleg'], 'voorbeeld': None}]
    else:
        sys.exit('onbekende factor in invulhulp: ' + factor)
    return uit


def kalibratie(y):
    """De kalibratietabel (per tendersoort en per soort organisatie) letterlijk uit de yaml; de site rekent er het voorstel mee."""
    k = y['kalibratie']
    per = {}
    for sid, w in k['per_tendersoort'].items():
        taak, tijd, vervangtijd, gegevens, scope = w
        per[sid] = {'taak': taak, 'tijd': tijd, 'vervangtijd': vervangtijd, 'gegevens': gegevens, 'scope': scope}
    return {
        'per_tendersoort': per,
        'bereik_uit_soort_organisatie': k['bereik_uit_soort_organisatie'],
        'ondergrens_per_tendersoort': k['ondergrens_per_tendersoort'],
        'taak4_minimum': k['taak4_minimum'],
    }


def maak(y):
    vragen, sc = [], 0
    for v in y['invulhulp']['vragen']:
        fa = v['factor']
        q = {'factor': fa, 'vraag': v['vraag'], 'keuzelijst': v['keuze'], 'opties': opties_van(fa, v['keuze'], y)}
        if fa == 'scope':
            q['id'] = SCOPE_SLEUTEL[sc]
            q['bron_vraag'] = y['scope_vragen'][SCOPE_SLEUTEL[sc]]
            sc += 1
        else:
            q['id'] = fa
        vragen.append(q)
    assert sc == 3
    return {
        'versie': y['versie'],
        'bron': y['bron'],
        'vragen': vragen,
        'toegang_uitgesloten': {'vraag': y['factoren']['toegang_uitgesloten']['uitleg'],
                                'opties': [{'waarde': True, 'label': 'ja'}, {'waarde': False, 'label': 'nee'}]},
        'wettelijk_minimum': {'uitleg': y['factoren']['wettelijk_minimum']['uitleg']},
        'scope_uitkomst': y['scope_vragen']['uitkomst'],
        'scope': y['scope'],
        'toegang_regel': y['toegang_regel'],
        'invulregel': y['invulregel'],
        'parameters': y['parameters'],
        'gewichten_score': y['formule']['gewichten_score'],
        'geldt_voor': y['formule']['geldt_voor'],
        'motivering': y['formule']['motivering'],
        'status': y['bron']['framework'],
        'kalibratie': kalibratie(y),
    }


def main():
    pad = sys.argv[1] if len(sys.argv) > 1 else STANDAARD
    with open(pad, encoding='utf-8') as f:
        y = yaml.safe_load(f)
    data = maak(y)
    tekst = ('// Gegenereerd door tools/maak_sealformule.py uit seal-formule/seal-formule.yaml. Niet met de hand wijzigen.\n'
             '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.sealformuleRegels = ' +
             json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n')
    with open(UIT, 'w', encoding='utf-8') as f:
        f.write(tekst)
    print('sealformule-regels.js:', len(tekst), 'tekens,', len(data['vragen']), 'vragen')


if __name__ == '__main__':
    main()
