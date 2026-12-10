# -*- coding: utf-8 -*-
"""Controleronde mazen in de contractteksten. Leest contracten/regels/eisen.yaml (uitvoer van generator/maak.py).

Gebruik: python3 -m pytest contracten/regels/test_mazen.py -q -p no:cacheprovider
"""
import os
import re
import sys

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
if HIER not in sys.path:
    sys.path.insert(0, HIER)

EISEN_YAML = os.path.join(HIER, 'eisen.yaml')
EISEN = yaml.safe_load(open(EISEN_YAML, encoding='utf-8'))['eisen']
PER_ID = {e['id']: e for e in EISEN}
ARTIKELEN = [e for e in EISEN if e.get('soort') == 'artikel']

ONTSNAPPING = [
    'voor zover wettelijk', 'tenzij wettelijk verplicht', 'waar mogelijk', 'redelijkerwijs', 'in beginsel',
    'naar beste kunnen', 'streeft', 'voor zover de wet', 'strikt verplicht', 'waar dat mogelijk', 'beste weten',
]
SOEVEREIN = re.compile(r'locatie|jurisdictie|zeggenschap|verzoeken|buitenlandse|sleutel|dpf|sanctiebestendig')
STELSEL = {
    'antiomzeiling': 'antiomzeiling', 'kettingbeding': 'kettingbeding', 'sancties': 'sancties',
    'meldplichten': 'meldplichten', 'bewijs': 'bewijs',
}
STERK = re.compile(r'bewijs|certificaat|verklaring|rapport|audit|logboek|attestatie|assurance|register|inzage')


def _tekst(e):
    return ' '.join(e.get('tekst') or [])


def _zinnen(t):
    return [z for z in re.split(r'(?<=[.;:])\s+', t) if z]


def _sleutel_artikel(e):
    return bool(re.search(r'sleutel|versleutel|hsm|cryptograf', e['id'] + ' ' + e['titel'], re.I))


def test_a_sleutels_uitsluitend():
    """Sleutelartikelen eisen 'uitsluitend' en sluiten Leverancier, groepsmaatschappijen en onderaannemers uit."""
    treffers = []
    for e in ARTIKELEN:
        if not _sleutel_artikel(e):
            continue
        t = _tekst(e)
        if 'uitsluitend' not in t.lower():
            treffers.append('%s: mist "uitsluitend"' % e['id'])
            continue
        ok = any(
            re.search(r'\b(geen|niet|zonder|buiten)\b', z, re.I)
            and 'leverancier' in z.lower()
            and 'groepsmaatschappij' in z.lower()
            and 'onderaannemer' in z.lower()
            for z in _zinnen(t)
        )
        if not ok:
            treffers.append('%s: mist uitsluiting van Leverancier, groepsmaatschappijen en onderaannemers in een zin' % e['id'])
    assert not treffers, '\n'.join(treffers)


def test_b_open_ontsnappingen():
    """Geen open ontsnappingswoorden zonder dekking door meldplicht of ontbinding."""
    treffers = []
    for e in ARTIKELEN:
        t = _tekst(e)
        tl = t.lower()
        if re.search(r'meldplicht|\bmeld(t|en)\b|ontbind', tl):
            continue
        for w in ONTSNAPPING:
            for m in re.finditer(re.escape(w), tl):
                treffers.append('%s [%s]: "...%s..."' % (e['id'], w, t[max(0, m.start() - 50):m.end() + 50].replace('\n', ' ')))
    assert not treffers, '\n'.join(treffers)


def test_c_definities():
    """Artikel begrippen definieert leverancier, gegevens (met metadata/logs/back-up/telemetrie), toegang en zeggenschap."""
    treffers = []
    b = PER_ID.get('begrippen')
    assert b, 'artikel begrippen ontbreekt'
    regels = {}
    for z in b['tekst']:
        m = re.match(r'([A-Za-zÀ-ÿ\- ]+?):\s', z)
        if m:
            regels[m.group(1).strip().lower()] = z.lower()
    eis = {
        'leverancier': ['groepsmaatschappij'],
        'gegevens': ['metadata', 'logs', 'back-up', 'telemetrie'],
        'toegang': [],
        'zeggenschap': [],
    }
    syn = {'metadata': ('metadata', 'metagegevens'), 'logs': ('logs', 'logbestanden'), 'back-up': ('back-up', 'backup')}
    for term, woorden in eis.items():
        if term not in regels:
            treffers.append('definitie "%s" ontbreekt' % term)
            continue
        for w in woorden:
            if not any(x in regels[term] for x in syn.get(w, (w,))):
                treffers.append('definitie "%s" noemt "%s" niet' % (term, w))
    assert not treffers, '\n'.join(treffers)


def test_d_stelselartikelen_per_niveau():
    """Elk niveau met soevereiniteitseisen bevat alle stelselartikelen (bewijs vanaf niveau 2)."""
    treffers = []
    niveaus = sorted({n for e in EISEN if SOEVEREIN.search(e['id']) for n in e['niveaus']})
    for n in niveaus:
        for naam, i in STELSEL.items():
            if naam == 'bewijs' and n == 1:
                continue  # niveau 1: geen apart bewijsartikel; toets (e) eist op elk kern-artikel een bewijsmiddel
            e = PER_ID.get(i)
            if not e or n not in e['niveaus']:
                treffers.append('niveau %d: artikel %s ontbreekt of geldt niet' % (n, naam))
    assert not treffers, '\n'.join(treffers)


def test_e_kernartikelen_bewijsmiddel():
    """Elk kern-artikel noemt een concreet bewijsmiddel."""
    import selecteer as S
    treffers = []
    for i in sorted(S.kern_eisen()):
        e = PER_ID[i]
        if e.get('soort') != 'artikel':
            continue
        if not STERK.search(_tekst(e).lower()):
            treffers.append('%s: noemt geen bewijsmiddel' % i)
    assert not treffers, '\n'.join(treffers)
