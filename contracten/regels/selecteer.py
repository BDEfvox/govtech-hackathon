# -*- coding: utf-8 -*-
"""Selecteer eisen voor een niveau, tendersoort en scope. Deterministisch, geen taalmodel.
Leest eisen.yaml (gegenereerd door generator/maak.py) en selectie.yaml (handwerk) uit deze map.

    gekozen, afvallers = selecteer(2, 'ict-saas', scope)

scope = {'omvang': ['saas'], 'schaal': {'applicaties': 1, 'organisaties': 4}, 'datasoorten': ['openbaar'], 'veldgroepen': ['naam'], 'voorwaarden': {'nis2': False}}
tendersoort mag een tekst of een lijst zijn.
"""
import os
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
_cache = {}


def laad():
    if not _cache:
        with open(os.path.join(HIER, 'eisen.yaml'), encoding='utf-8') as f:
            eisen = yaml.safe_load(f)['eisen']
        with open(os.path.join(HIER, 'selectie.yaml'), encoding='utf-8') as f:
            regels = yaml.safe_load(f)
        _cache['eisen'] = eisen
        _cache['regels'] = regels
    return _cache['eisen'], _cache['regels']


def valideer():
    """Elke verwijzing in selectie.yaml moet bestaan; elke scope en datasoort moet bekend zijn."""
    eisen, r = laad()
    ids = {e['id'] for e in eisen}
    for g in r['scope_groepen']:
        assert set(g['eisen']) <= ids, (g['id'], set(g['eisen']) - ids)
        assert set(g['geldtVoor']) <= set(r['scopes']), g['id']
    assert set(r['veldgroepen'].values()) <= set(r['datasoorten'])
    for g in r['omvang_groepen']:
        assert set(g['eisen']) <= ids, (g['id'], set(g['eisen']) - ids)
        assert g['minimaal'] in r['omvang_klassen'], g['id']
    for e in eisen:
        assert e['vorm'] in ('contract', 'pve', 'gunning', 'geschiktheid') and e['verband'] and e['letop'] in ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen'), e['id']
        assert e['afvalreden_niveau'] and (not e['tendersoorten'] or e['afvalreden_tender']), e['id']
        assert not e['datasoorten'] or set(e['datasoorten']) <= set(r['datasoorten']), e['id']
    return True


def _datasoorten(scope, r):
    d = set(scope.get('datasoorten') or [])
    for v in scope.get('veldgroepen') or []:
        d.add(r['veldgroepen'][v])
    for x in list(d):
        d |= set(r.get('datasoorten_impliceert', {}).get(x, []))
    return d or {'openbaar'}


def omvangklasse(scope, r):
    """(klasse, aantal applicaties) uit scope['schaal']['applicaties']; (None, None) als onbekend."""
    n = (scope.get('schaal') or {}).get('applicaties')
    if not n:
        return None, None
    klasse = max((k for k, v in r['omvang_klassen'].items() if n >= v['vanaf_applicaties']), key=lambda k: r['omvang_klassen'][k]['vanaf_applicaties'])
    return klasse, n


def selecteer(niveau, tendersoort, scope):
    eisen, r = laad()
    tenders = {tendersoort} if isinstance(tendersoort, str) else set(tendersoort or [])
    omvang = set(scope.get('omvang') or [])
    onbekend = omvang - set(r['scopes'])
    assert not onbekend, 'onbekende scope: %s' % sorted(onbekend)
    ds = _datasoorten(scope, r)
    stel = scope.get('voorwaarden') or {}
    groep_van = {}
    for g in r['scope_groepen']:
        for i in g['eisen']:
            groep_van[i] = g
    omvang_van = {}
    for g in r['omvang_groepen']:
        for i in g['eisen']:
            omvang_van[i] = g
    klasse, n_app = omvangklasse(scope, r)
    rang = {k: v['vanaf_applicaties'] for k, v in r['omvang_klassen'].items()}
    gekozen, afvallers = [], []

    def af(e, regel, groep, reden, zichtbaar=True):
        afvallers.append(dict(id=e['id'], titel=e['titel'], regel=regel, groep=groep, reden=reden, zichtbaar=zichtbaar))

    for e in eisen:
        lo, hi = min(e['niveaus']), max(e['niveaus'])
        if niveau not in e['niveaus']:
            if niveau < lo:
                af(e, 'R-NIVEAU', 'hoger-niveau', 'Geldt pas vanaf SEAL-%d: %s' % (lo, e['afvalreden_niveau']))
            elif niveau > hi:
                af(e, 'R-NIVEAU', 'vervangen', 'Op SEAL-%d vervangen door een strengere variant van deze eis (geldt t/m SEAL-%d).' % (niveau, hi))
            else:
                af(e, 'R-NIVEAU', 'hoger-niveau', e['afvalreden_niveau'])
            continue
        if e['tendersoorten'] and not (tenders & set(e['tendersoorten'])):
            af(e, 'R-TENDER', 'andere-tendersoort', e['afvalreden_tender'], zichtbaar=False)
            continue
        w = e['wettelijk']
        open_vraag = None
        if not w['altijd']:
            g = groep_van.get(e['id'])
            if g and not (omvang & set(g['geldtVoor'])):
                af(e, 'R-SCOPE', 'scope', g['reden'].format(scope=', '.join(sorted(omvang)) or 'niet opgegeven'))
                continue
            og = omvang_van.get(e['id'])
            if og and klasse and rang[klasse] < rang[og['minimaal']]:
                af(e, 'R-OMVANG', 'omvang', og['reden'].format(applicaties=n_app, klasse=klasse))
                continue
            if e['datasoorten'] and not (ds & set(e['datasoorten'])):
                af(e, 'R-DATASOORT', 'datasoort', 'Vervalt: de scope bevat geen %s (datasoort van deze scope: %s).' % (' of '.join(e['datasoorten']), ', '.join(sorted(ds))))
                continue
            c = w['voorwaarde']
            if c:
                if c in r['voorwaarden_afgeleid']:
                    if not (ds & set(r['voorwaarden_afgeleid'][c])):
                        af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "%s" geldt niet. %s' % (c, w['voorwaardetekst']))
                        continue
                elif c in stel:
                    if not stel[c]:
                        af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "%s" is beantwoord met nee. %s' % (c, w['voorwaardetekst']))
                        continue
                else:
                    open_vraag = c
        vorm, opm = e['vorm'], ''
        if vorm == 'geschiktheid' and e['letop'] == 'kan-markt-beperken' and niveau >= 3 and not e.get('motivering_knockout'):
            vorm, opm = 'pve', 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; opgenomen als programma-van-eisen-eis.'
        gekozen.append(dict(id=e['id'], titel=e['titel'], soort=e['soort'], wettelijk_altijd=w['altijd'],
                            voorwaarde=w['voorwaarde'], open_vraag=open_vraag, reden=e['reden'], bron=e['bron'],
                            vorm=vorm, verband=e['verband'], letop=e['letop'], opmerking=opm or e.get('motivering_knockout', '')))
    return gekozen, afvallers
