# -*- coding: utf-8 -*-
"""Signaal -> geraakte eisen -> wijzigingsvoorstel. Deterministisch; elke koppeling heeft een letterlijke reden."""
import hashlib
import os
import yaml

from . import koppeltabel

HIER = os.path.dirname(os.path.abspath(__file__))
EISEN = koppeltabel.EISEN
RANG = {'artikel': 3, 'wet': 2, 'ter-kennisname': 1}


def laad_eisen():
    with open(EISEN, encoding='utf-8') as f:
        return {e['id']: e for e in yaml.safe_load(f)['eisen']}


def _wetten_in_signaal(signaal, tabel):
    """{afkorting: set(artikelen)} voor dit signaal. BWB-kenmerk geeft de wet direct; verder uit titel en tekst."""
    gevonden = {}
    for afk, w in tabel['wetten'].items():
        if w.get('bwb') and w['bwb'] == signaal['kenmerk']:
            gevonden.setdefault(afk, set())
    for afk, nr, _ in koppeltabel.vind_verwijzingen(signaal['titel'] + '. ' + signaal['tekst']):
        gevonden.setdefault(afk, set())
        if nr:
            gevonden[afk].add(nr)
    return gevonden


def koppel(signaal, tabel, eisen=None):
    """Geef lijst geraakte eisen: {eis, titel, sterkte, reden}. Leeg als niets raakt."""
    eisen = eisen if eisen is not None else laad_eisen()
    geraakt = {}
    for afk, artikelen in _wetten_in_signaal(signaal, tabel).items():
        w = tabel['wetten'].get(afk)
        if not w:
            continue
        for nr in sorted(artikelen):
            for eid in w['artikelen'].get(nr, []):
                fragment = tabel['eisen'][eid][afk]['fragment']
                reden = 'Artikel %s %s staat in de tekst van het signaal (%s) en in de grondslag van eis %s: "%s"' % (
                    nr, afk, signaal['kenmerk'], eid, fragment)
                geraakt[eid] = {'eis': eid, 'titel': eisen[eid]['titel'] if eid in eisen else eid,
                                'sterkte': 'artikel', 'reden': reden}
        for eid in w['eisen']:
            if eid in geraakt:
                continue
            fragment = tabel['eisen'][eid][afk]['fragment']
            reden = '%s (%s) wordt genoemd in het signaal (%s) en eis %s steunt op die wet: "%s"' % (
                w['naam'], afk, signaal['kenmerk'], eid, fragment)
            geraakt[eid] = {'eis': eid, 'titel': eisen[eid]['titel'] if eid in eisen else eid,
                            'sterkte': 'wet', 'reden': reden}
    return sorted(geraakt.values(), key=lambda g: (-RANG[g['sterkte']], g['eis']))


def maak_voorstel(signaal, tabel, bewaking, eisen=None):
    """Voorstel-dict (status open) of None als het signaal niets raakt en ook niet ter kennisname hoeft."""
    eisen = eisen if eisen is not None else laad_eisen()
    geraakt = koppel(signaal, tabel, eisen)
    if geraakt:
        sterkte = max((g['sterkte'] for g in geraakt), key=lambda s: RANG[s])
    else:
        gebieden = (bewaking.get('rechtspraak') or {}).get('rechtsgebieden') or []
        bewaakte_wet = any(w.get('bwb') == signaal['kenmerk'] for w in tabel['wetten'].values()) or \
            any(b['id'] == signaal['kenmerk'] for b in bewaking.get('bwb') or [])
        in_gebied = signaal['soort'] == 'uitspraak' and (not signaal.get('rechtsgebied') or signaal['rechtsgebied'] in gebieden)
        if not (in_gebied or bewaakte_wet):
            return None
        sterkte = 'ter-kennisname'
        geraakt = []
    soorten, niveaus, alle_soorten = set(), set(), False
    for g in geraakt:
        e = eisen.get(g['eis'])
        if not e:
            continue
        if e.get('tendersoorten'):
            soorten.update(e['tendersoorten'])
        else:
            alle_soorten = True
        niveaus.update(e.get('niveaus') or [])
    vid = 'VS-' + hashlib.sha256(('voorstel|' + signaal['id']).encode('utf-8')).hexdigest()[:12]
    return {'id': vid, 'status': 'open', 'sterkte': sterkte,
            'signaal': {k: signaal[k] for k in ('id', 'soort', 'bron', 'kenmerk', 'titel', 'datum', 'url', 'tekst')},
            'geraakte_eisen': geraakt,
            'tendersoorten': ['alle'] if alle_soorten else sorted(soorten),
            'niveaus': sorted(niveaus),
            'toelichting': 'Automatisch voorstel. Wetwacht wijzigt geen eis; een jurist beslist.'}
