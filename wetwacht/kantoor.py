# -*- coding: utf-8 -*-
"""Kantoor-koppeling van Wetwacht: besluitenbestanden van het Kantoor toepassen op de database met eisen,
en open voorstellen exporteren voor het Kantoor-scherm. Vaste regels, geen taalmodel.
Zie docs/workflow/kantoor-koppeling.md. eisen.yaml wordt nooit gewijzigd.

    python3 -m wetwacht verwerk-besluiten <kantoor-besluiten-v2.json>
    python3 -m wetwacht exporteer-site
"""
import json
import os
import re
import sys

import yaml

from . import besluiten

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..'))
REGELS = os.path.join(REPO, 'contracten', 'regels')
SITE_JS = os.path.join(REPO, 'sites', 'wizard', 'js')
sys.path.insert(0, os.path.join(REPO, 'sites', 'wizard', 'tools'))

BEREIK = ('tender', 'iedereen')
TYPEN = ('eis-status', 'weghalen', 'toevoegen', 'niveau', 'wetwacht')
UITSLAG = ('goedgekeurd', 'afgekeurd')
KOP_GOEDKEURING = ('# Status per eis, bijgehouden door het Kantoor. Een eis is pas goedgekeurd na een besluit van een jurist met naam, rol en reden.\n'
                   '# Alleen `python3 -m wetwacht verwerk-besluiten <bestand>` wijzigt dit bestand (naast bewuste handmatige correcties).\n'
                   '# Eisen die niet door een jurist zijn beoordeeld staan op concept.\n')


class KantoorFout(ValueError):
    pass


def _yaml(pad, standaard):
    if not os.path.exists(pad):
        return standaard
    with open(pad, encoding='utf-8') as f:
        return yaml.safe_load(f) or standaard


def _vlak(d):
    return yaml.safe_dump(d, allow_unicode=True, default_flow_style=True, sort_keys=False, width=10 ** 6).strip()


def schrijf_goedkeuring(pad, g):
    r = [KOP_GOEDKEURING.rstrip('\n'), 'versie: %d' % g['versie'], "datum: '%s'" % g['datum'], 'demo: %s' % ('true' if g.get('demo') else 'false')]
    if g.get('laatste_hash'):
        r.append('laatste_hash: %s' % g['laatste_hash'])
    verwerkt = g.get('verwerkt') or []
    r.append('verwerkt: []' if not verwerkt else 'verwerkt:\n' + '\n'.join('  - ' + h for h in verwerkt))
    r.append('eisen:')
    for i, e in g['eisen'].items():
        r.append('  %s: %s' % (i, _vlak(e)))
    with open(pad, 'w', encoding='utf-8') as f:
        f.write('\n'.join(r) + '\n')


def _controleer_besluit(b):
    for k in ('id', 'type', 'besluit', 'bereik', 'hash', 'vorige_hash'):
        if not b.get(k):
            raise KantoorFout('Besluit %s mist het veld %s.' % (b.get('id', '?'), k))
    j = b.get('jurist') or {}
    try:
        besluiten._check_mens(j.get('naam'), j.get('rol'), 'rol')
    except besluiten.BesluitFout as e:
        raise KantoorFout('Besluit %s: %s' % (b['id'], e))
    if j['rol'].strip().lower() != 'jurist':
        raise KantoorFout('Besluit %s: de rol moet jurist zijn (was %r).' % (b['id'], j['rol']))
    if besluiten._leeg(b.get('reden')):
        raise KantoorFout('Besluit %s: een reden is verplicht.' % b['id'])
    if b['type'] not in TYPEN or b['besluit'] not in UITSLAG or b['bereik'] not in BEREIK:
        raise KantoorFout('Besluit %s: type, besluit of bereik is onbekend.' % b['id'])
    if besluiten.hash_van(b) != b['hash']:
        raise KantoorFout('Besluit %s: de inhoud komt niet overeen met de hash (geknoei).' % b['id'])


def _nieuwe_eis_ok(n, bestaande):
    if not isinstance(n, dict) or not re.match(r'^kantoor-\d{3,}$', n.get('id') or ''):
        raise KantoorFout('Nieuwe eis: id moet de vorm kantoor-001 hebben.')
    if n['id'] in bestaande:
        raise KantoorFout('Nieuwe eis %s bestaat al.' % n['id'])
    if besluiten._leeg(n.get('titel')) or not n.get('tekst'):
        raise KantoorFout('Nieuwe eis %s mist titel of tekst.' % n['id'])


def verwerk_besluiten(bestand, regels=REGELS, uit_js=None):
    """Pas een besluitenbestand toe. Alles of niets: bij een fout blijft elk bestand ongewijzigd.
    Geeft {'verwerkt': n, 'overgeslagen': n, 'database_gewijzigd': bool, 'versie': n}."""
    try:
        with open(bestand, encoding='utf-8-sig') as f:
            doc = json.load(f)
    except (OSError, ValueError) as e:
        raise KantoorFout('Bestand niet te lezen als JSON (%s).' % e)
    if not isinstance(doc, dict) or doc.get('soort') != 'kantoor-besluiten' or not isinstance(doc.get('besluiten'), list):
        raise KantoorFout('Geen besluitenbestand van het Kantoor (soort kantoor-besluiten verwacht).')

    pad_g, pad_k = os.path.join(regels, 'goedkeuring.yaml'), os.path.join(regels, 'eisen-kantoor.yaml')
    g = _yaml(pad_g, {'versie': 1, 'eisen': {}})
    k = _yaml(pad_k, {'versie': 1, 'eisen': []})
    eisen_id = {e['id'] for e in _yaml(os.path.join(regels, 'eisen.yaml'), {'eisen': []})['eisen']} | {e['id'] for e in k['eisen']}
    verwerkt = list(g.get('verwerkt') or [])
    verwacht = g.get('laatste_hash') or besluiten.GENESIS
    nieuw, overgeslagen, gewijzigd = 0, 0, False
    vorige = None
    for b in doc['besluiten']:
        _controleer_besluit(b)
        if vorige is not None and b['vorige_hash'] != vorige:
            raise KantoorFout('Besluit %s: de keten is verbroken (vorige_hash klopt niet).' % b['id'])
        vorige = b['hash']
        if b['hash'] in verwerkt:
            overgeslagen += 1
            continue
        if b['vorige_hash'] != verwacht:
            raise KantoorFout('Besluit %s sluit niet aan op het laatst verwerkte besluit.' % b['id'])
        verwacht = b['hash']
        nieuw += 1
        verwerkt.append(b['hash'])
        if b['bereik'] == 'tender':
            continue   # geldt alleen voor de aanvraag; de database blijft gelijk
        gewijzigd |= _pas_toe(b, g, k, eisen_id)
    if doc.get('demo'):
        g['demo'] = True
    if gewijzigd:
        g['versie'] = int(g.get('versie', 1)) + 1
        k['versie'] = g['versie']
        g['datum'] = str(doc.get('datum') or g.get('datum'))[:10]
    g['verwerkt'] = verwerkt
    if verwacht != besluiten.GENESIS:
        g['laatste_hash'] = verwacht
    schrijf_goedkeuring(pad_g, g)
    with open(pad_k, 'w', encoding='utf-8') as f:
        f.write('# Eisen die het Kantoor voor iedereen heeft toegevoegd (besluit met bereik "iedereen").\n'
                '# Zelfde vorm als eisen.yaml; begint leeg. Wordt gevuld door `python3 -m wetwacht verwerk-besluiten`.\n')
        yaml.safe_dump({'versie': k.get('versie', 1), 'eisen': k['eisen']}, f, allow_unicode=True, sort_keys=False, width=200)
    import maak_eisenstatus
    maak_eisenstatus.schrijf(uit_js or maak_eisenstatus.UIT, regels)
    return {'verwerkt': nieuw, 'overgeslagen': overgeslagen, 'database_gewijzigd': gewijzigd, 'versie': g['versie']}


def _pas_toe(b, g, k, eisen_id):
    """Bereik iedereen. True als de database veranderde."""
    j = b['jurist']
    goedkeurder = {'naam': j['naam'].strip(), 'rol': j['rol'].strip()}
    datum = (b.get('tijdstip') or '')[:10] or None

    def zet(eis, status):
        if eis not in eisen_id:
            raise KantoorFout('Besluit %s noemt een onbekende eis: %s.' % (b['id'], eis))
        oud = g['eisen'].get(eis) or {'status': 'concept', 'versie': 0}
        g['eisen'][eis] = {'status': status, 'versie': int(oud.get('versie') or 0) + 1, 'goedkeurder': goedkeurder, 'datum': datum,
                           'geldig_vanaf': datum if status == 'goedgekeurd' else None, 'reden': b['reden'].strip()}
        return True

    goed = b['besluit'] == 'goedgekeurd'
    if b['type'] == 'eis-status':
        return zet(b.get('eisId'), b['besluit'])
    if b['type'] in ('weghalen', 'niveau', 'wetwacht'):
        # Een goedgekeurd verzoek om een eis te schrappen, een niveau te verleggen of een wetswijziging te volgen
        # betekent dat de eis opnieuw bekeken moet worden. Afkeuren verandert niets.
        if goed and b.get('eisId'):
            return zet(b['eisId'], 'in_herziening')
        return False
    if b['type'] == 'toevoegen':
        if not goed:
            return False
        n = b.get('nieuweEis')
        _nieuwe_eis_ok(n, eisen_id)
        k['eisen'].append({**n, 'tekst': [n['tekst']] if isinstance(n['tekst'], str) else list(n['tekst'])})
        eisen_id.add(n['id'])
        return zet(n['id'], 'goedgekeurd')
    return False


def voorstellen_voor_site(voorstellen, demo):
    uit = []
    for vid, v in sorted(voorstellen.items()):
        if v.get('status', 'open') != 'open':
            continue
        s = v['signaal']
        uit.append({'id': vid, 'bron': s['bron'], 'titel': s['titel'], 'link': s['url'], 'datum': s['datum'],
                    'eisen': sorted({g['eis'] for g in v.get('geraakte_eisen') or []}), 'status': 'open'})
    return {'datum': max([x['datum'] for x in uit], default=''), 'demo': demo, 'voorstellen': uit}


def exporteer_site(data=None, uit=None):
    from . import __main__ as cli
    echt = data or besluiten.DATA
    demo = not os.path.exists(os.path.join(echt, 'voorstellen.json'))
    bron = os.path.join(cli.DEMO, 'data') if demo else echt
    doc = voorstellen_voor_site(cli.laad_voorstellen(bron), demo)
    uit = uit or os.path.join(SITE_JS, 'wetwacht-voorstellen.js')
    with open(uit, 'w', encoding='utf-8') as f:
        f.write('// Gegenereerd door `python3 -m wetwacht exporteer-site`. Niet met de hand wijzigen.\n'
                '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.wetwacht = %s;\n})(typeof self !== \'undefined\' ? self : this);\n'
                % json.dumps(doc, ensure_ascii=False, indent=2))
    return doc
