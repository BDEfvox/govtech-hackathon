# -*- coding: utf-8 -*-
"""Terugkoppeling van de site naar het Kantoor: valideren, als voorstel in de juristenwachtrij zetten, status voor de site.
Geen taalmodel. Wetwacht verandert nooit een eistekst: elke wijziging wordt een voorstel met status 'open'."""
import hashlib
import json
import os
import re

from . import koppel

SOORT = 'terugkoppeling voor het Kantoor'
KEUZES = {'tender', 'systeemfout'}
KEUZE_TEKST = {'tender': 'Alleen voor deze tender', 'systeemfout': 'Fout van het systeem'}
_ID = re.compile(r'^w-\d+$')


class TerugkoppelingFout(ValueError):
    pass


def _t(x):
    return x.strip() if isinstance(x, str) else ''


def valideer(doc):
    """Geeft de lijst fouten (leeg = geldig). Controleert vorm van het exportbestand uit de site."""
    f = []
    if not isinstance(doc, dict):
        return ['Het bestand moet een JSON-object zijn.']
    if doc.get('soort') != SOORT:
        f.append('soort moet "%s" zijn.' % SOORT)
    if doc.get('versie') != 1:
        f.append('versie moet 1 zijn.')
    if not _t(doc.get('organisatie')):
        f.append('organisatie ontbreekt.')
    if 'richtlijnen' in doc and not isinstance(doc['richtlijnen'], str):
        f.append('richtlijnen moet tekst zijn.')
    w = doc.get('wijzigingen')
    if not isinstance(w, list):
        return f + ['wijzigingen moet een lijst zijn.']
    eisen = koppel.laad_eisen()
    gezien = set()
    for i, x in enumerate(w, 1):
        p = 'wijziging %d: ' % i
        if not isinstance(x, dict):
            f.append(p + 'moet een object zijn.')
            continue
        if not _ID.match(str(x.get('id') or '')):
            f.append(p + 'id ontbreekt of klopt niet.')
        elif x['id'] in gezien:
            f.append(p + 'id %s komt dubbel voor.' % x['id'])
        else:
            gezien.add(x['id'])
        if x.get('soort') not in ('weghalen', 'toevoegen'):
            f.append(p + 'soort moet weghalen of toevoegen zijn.')
        if x.get('keuze') not in KEUZES:
            f.append(p + 'keuze moet tender of systeemfout zijn.')
        if not _t(x.get('toelichting')):
            f.append(p + 'toelichting ontbreekt.')
        if not _t(x.get('tijdstip')):
            f.append(p + 'tijdstip ontbreekt.')
        if x.get('soort') == 'weghalen' and x.get('eisId') not in eisen:
            f.append(p + 'eis %r is niet bekend.' % x.get('eisId'))
        if x.get('soort') == 'toevoegen':
            n = x.get('nieuweEis')
            if not (isinstance(n, dict) and _t(n.get('titel')) and _t(n.get('tekst'))):
                f.append(p + 'nieuweEis moet titel en tekst hebben.')
    return f


def terugkoppeling_id(doc, x):
    return '%s#%s' % (x['tijdstip'].strip(), x['id'])


def maak_voorstellen(doc):
    """Voorstel per wijziging, status open, herkomst ambtenaar. Deterministisch id: opnieuw inlezen geeft hetzelfde voorstel."""
    org = _t(doc.get('organisatie'))
    uit = []
    for x in doc['wijzigingen']:
        tid = terugkoppeling_id(doc, x)
        vid = 'VS-TK-' + hashlib.sha256(('terugkoppeling|%s|%s' % (org, tid)).encode('utf-8')).hexdigest()[:10]
        nieuw = x['soort'] == 'toevoegen'
        titel = (x.get('nieuweEis') or {}).get('titel') if nieuw else _t(x.get('titel')) or x['eisId']
        tekst = '%s door ambtenaar (%s). %s: %s' % ('Eis toevoegen' if nieuw else 'Eis weghalen', org,
                                                    KEUZE_TEKST[x['keuze']], _t(x['toelichting']))
        if nieuw:
            tekst += ' Voorgestelde tekst: ' + _t(x['nieuweEis']['tekst'])
        v = {'id': vid, 'status': 'open', 'herkomst': 'ambtenaar', 'sterkte': 'ambtenaar',
             'signaal': {'id': tid, 'soort': 'terugkoppeling', 'bron': 'Ambtenaar ' + org, 'kenmerk': tid,
                         'titel': ('Toevoegen: ' if nieuw else 'Weghalen: ') + titel, 'datum': x['tijdstip'].strip()[:10],
                         'url': '', 'tekst': tekst},
             'terugkoppeling_id': tid, 'wijziging': x['soort'], 'plusmin': '+' if nieuw else '-',
             'keuze': x['keuze'], 'toelichting': _t(x['toelichting']),
             'tendersoort': _t(x.get('tendersoort')) or _t(doc.get('tendersoort')),
             'organisatie': org, 'sealNiveau': x.get('sealNiveau', doc.get('sealNiveau', '')),
             'richtlijnen': _t(doc.get('richtlijnen')),
             'geraakte_eisen': [] if nieuw else [{'eis': x['eisId'], 'sterkte': 'ambtenaar',
                                                  'reden': 'Ambtenaar wil deze eis weghalen: ' + _t(x['toelichting'])}],
             'tendersoorten': [_t(x.get('tendersoort')) or _t(doc.get('tendersoort'))] if (_t(x.get('tendersoort')) or _t(doc.get('tendersoort'))) else [],
             'niveaus': [x.get('sealNiveau', doc.get('sealNiveau'))] if x.get('sealNiveau', doc.get('sealNiveau')) not in (None, '') else [],
             'toelichting_systeem': 'Terugkoppeling van de ambtenaar. Wetwacht wijzigt geen eis; een jurist beslist.'}
        if nieuw:
            v['nieuweEis'] = {'titel': _t(x['nieuweEis']['titel']), 'tekst': _t(x['nieuweEis']['tekst'])}
        else:
            v['eisId'] = x['eisId']
        uit.append(v)
    return uit


def status_per_eis(voorstellen, log):
    """Voorstellen (met actuele status) -> dict voor de site."""
    eisen, tk = {}, {}

    def eis(e):
        return eisen.setdefault(e, {'open': {'wet': 0, 'ambtenaar': 0}, 'besluiten': []})
    for v in voorstellen.values():
        herkomst = 'ambtenaar' if v.get('herkomst') == 'ambtenaar' else 'wet'
        doel = [g['eis'] for g in v.get('geraakte_eisen', []) if g.get('sterkte') in ('artikel', 'wet', 'ambtenaar')]
        b = v.get('besluit')
        for e in doel:
            if v['status'] == 'open':
                eis(e)['open'][herkomst] += 1
            elif b:
                eis(e)['besluiten'].append({'voorstel': v['id'], 'besluit': b['besluit'], 'actie': b.get('actie'),
                                            'datum': (b.get('tijd') or '')[:10], 'herkomst': herkomst})
        if v.get('terugkoppeling_id'):
            r = {'voorstel': v['id'], 'status': v['status']}
            if b:
                r.update(actie=b.get('actie'), datum=(b.get('tijd') or '')[:10])
            tk[v['terugkoppeling_id']] = r
    return {'versie': 1, 'eisen': eisen, 'terugkoppelingen': tk}


def als_js(status):
    return ('// Gegenereerd door `python3 -m wetwacht sitestatus`. Niet met de hand wijzigen.\n'
            '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.kantoorStatus = %s;\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n'
            % json.dumps(status, ensure_ascii=False, indent=2, sort_keys=True))


LEEG = {'versie': 1, 'eisen': {}, 'terugkoppelingen': {}}
