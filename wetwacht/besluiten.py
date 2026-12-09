# -*- coding: utf-8 -*-
"""Besluiten van juristen en ambtenaren: append-only logboek met sha256-hashketen en regelset-overlay.
Niets hier wordt door een taalmodel besloten; zonder naam, rol en reden wordt niets vastgelegd.
eisen.yaml wordt nooit aangeraakt."""
import hashlib
import json
import os
import re
from datetime import datetime, timezone

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('WETWACHT_DATA') or os.path.join(HIER, 'data')
GENESIS = '0' * 64
JURIST_ROLLEN = {'jurist', 'senior jurist', 'juridisch adviseur', 'bedrijfsjurist', 'jurist inkoop', 'aanbestedingsjurist'}
ACTIES = {'wijzig', 'nieuw', 'vervalt', 'geen-gevolg'}
_AI = re.compile(r'\b(ai|a\.i\.|llm|gpt|claude|fable|taalmodel|model|bot|assistent|wetwacht|automaat|systeem)\b', re.I)


class BesluitFout(ValueError):
    pass


def _nu():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def _pad(data_dir, naam):
    return os.path.join(data_dir or DATA, naam)


def _leeg(x):
    return not (x or '').strip()


def _check_mens(naam, rol_of_org, veld):
    if _leeg(naam) or _leeg(rol_of_org):
        raise BesluitFout('Naam en %s zijn verplicht.' % veld)
    if _AI.search(naam) or _AI.search(rol_of_org):
        raise BesluitFout('Een taalmodel of systeem mag niet beslissen: naam of %s wijst op een AI/systeem.' % veld)


def hash_van(rec):
    kern = {k: v for k, v in rec.items() if k != 'hash'}
    return hashlib.sha256(json.dumps(kern, sort_keys=True, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).hexdigest()


def lees_log(data_dir=None):
    pad = _pad(data_dir, 'besluiten.jsonl')
    if not os.path.exists(pad):
        return []
    with open(pad, encoding='utf-8') as f:
        return [json.loads(r) for r in f if r.strip()]


def _voeg_toe(rec, data_dir=None):
    log = lees_log(data_dir)
    rec = dict(rec, nr=len(log) + 1, tijd=_nu(), vorige_hash=log[-1]['hash'] if log else GENESIS)
    rec['hash'] = hash_van(rec)
    pad = _pad(data_dir, 'besluiten.jsonl')
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, 'a', encoding='utf-8') as f:
        f.write(json.dumps(rec, sort_keys=True, ensure_ascii=False) + '\n')
    return rec


def controleer_keten(data_dir=None):
    """(ok, melding). Controleert hash per regel, koppeling aan de vorige en nummering."""
    vorige, i = GENESIS, 0
    for i, rec in enumerate(lees_log(data_dir), 1):
        if rec.get('nr') != i:
            return False, 'Regel %d: nummer klopt niet (%s).' % (i, rec.get('nr'))
        if rec.get('vorige_hash') != vorige:
            return False, 'Regel %d: koppeling met vorige regel is verbroken.' % i
        if hash_van(rec) != rec.get('hash'):
            return False, 'Regel %d: inhoud komt niet overeen met de hash (geknoei).' % i
        vorige = rec['hash']
    return True, 'Keten in orde (%d besluiten).' % i


def besluit_van(voorstel_id, data_dir=None):
    for r in lees_log(data_dir):
        if r['type'] == 'jurist-besluit' and r['voorstel'] == voorstel_id:
            return r
    return None


# ---- regelset-overlay ----
def laad_overlay(data_dir=None):
    pad = _pad(data_dir, 'regelset-wijzigingen.yaml')
    if not os.path.exists(pad):
        return {'versies': []}
    with open(pad, encoding='utf-8') as f:
        return yaml.safe_load(f) or {'versies': []}


def _nieuwe_versie(overlay, datum):
    n = 1 + sum(1 for v in overlay['versies'] if v['versie'].startswith(datum + '.'))
    return '%s.%d' % (datum, n)


def huidige_versie(data_dir=None):
    v = laad_overlay(data_dir)['versies']
    return v[-1]['versie'] if v else None


def beoordeel(voorstel, besluit, naam, rol, reden, actie=None, tekst=None, eisen=None, data_dir=None):
    """Jurist-besluit. besluit: goedgekeurd|afgekeurd. Bij goedkeuring is actie verplicht; bij wijzig/nieuw ook tekst."""
    if besluit not in ('goedgekeurd', 'afgekeurd'):
        raise BesluitFout('Besluit moet goedgekeurd of afgekeurd zijn.')
    _check_mens(naam, rol, 'rol')
    if rol.strip().lower() not in JURIST_ROLLEN:
        raise BesluitFout('Rol %r is niet toegestaan als beoordelaar. Toegestaan: %s.' % (rol, ', '.join(sorted(JURIST_ROLLEN))))
    if _leeg(reden):
        raise BesluitFout('Een reden is verplicht.')
    if voorstel.get('status', 'open') != 'open' or besluit_van(voorstel['id'], data_dir):
        raise BesluitFout('Voorstel %s is al beoordeeld.' % voorstel['id'])
    if besluit == 'goedgekeurd':
        if actie not in ACTIES:
            raise BesluitFout('Bij goedkeuring is een actie verplicht: ' + ', '.join(sorted(ACTIES)) + '.')
        if actie in ('wijzig', 'nieuw') and _leeg(tekst):
            raise BesluitFout('Bij %s moet de jurist zelf de tekst aanleveren.' % actie)
    else:
        actie, tekst = None, None
    doel = list(eisen) if eisen else [g['eis'] for g in voorstel.get('geraakte_eisen', []) if g['sterkte'] in ('artikel', 'wet', 'ambtenaar')]
    rec = _voeg_toe({'type': 'jurist-besluit', 'voorstel': voorstel['id'], 'besluit': besluit, 'actie': actie,
                     'tekst': tekst, 'eisen': doel, 'naam': naam.strip(), 'rol': rol.strip(), 'reden': reden.strip()},
                    data_dir)
    if besluit == 'goedgekeurd' and actie != 'geen-gevolg':
        overlay = laad_overlay(data_dir)
        datum = rec['tijd'][:10]
        versie = _nieuwe_versie(overlay, datum)
        overlay['versies'].append({'versie': versie, 'datum': datum, 'wijzigingen': [{
            'voorstel': voorstel['id'], 'besluit_hash': rec['hash'], 'actie': actie, 'eisen': doel,
            'tekst': tekst, 'jurist': rec['naam'], 'rol': rec['rol'], 'reden': rec['reden']}]})
        pad = _pad(data_dir, 'regelset-wijzigingen.yaml')
        with open(pad, 'w', encoding='utf-8') as f:
            f.write('# Overlay op contracten/regels/eisen.yaml. Alleen door jurist-besluiten; eisen.yaml blijft ongewijzigd.\n')
            yaml.safe_dump(overlay, f, allow_unicode=True, sort_keys=False, width=200)
        rec = dict(rec, regelset_versie=versie)
    return rec


def overneem(tender, versie, naam, organisatie, reden, overgenomen=True, data_dir=None):
    """Ambtenaar neemt een goedgekeurde regelset-versie wel/niet over voor een lopende tender."""
    _check_mens(naam, organisatie, 'organisatie')
    if _leeg(tender) or _leeg(reden):
        raise BesluitFout('Tender en reden zijn verplicht.')
    if versie not in {v['versie'] for v in laad_overlay(data_dir)['versies']}:
        raise BesluitFout('Regelset-versie %s bestaat niet (alleen door een jurist goedgekeurde versies kunnen worden overgenomen).' % versie)
    return _voeg_toe({'type': 'ambtenaar-overname', 'tender': tender.strip(), 'versie': versie,
                      'overgenomen': bool(overgenomen), 'naam': naam.strip(), 'organisatie': organisatie.strip(),
                      'reden': reden.strip()}, data_dir)
