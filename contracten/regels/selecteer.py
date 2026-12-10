# -*- coding: utf-8 -*-
"""Selecteer eisen voor een niveau, tendersoort en scope. Deterministisch, geen taalmodel.
Leest eisen.yaml (gegenereerd door generator/maak.py) en selectie.yaml (handwerk) uit deze map.

    gekozen, afvallers = selecteer(2, 'ict-saas', scope)

scope = {'omvang': ['saas'], 'schaal': {'applicaties': 1, 'organisaties': 4}, 'datasoorten': ['openbaar'], 'gebruikers_natuurlijke_personen': True, 'toegang_leverancier': 'geen', 'toegang_bevestiging': 'tekst (bijlage E)', 'veldgroepen': ['naam'], 'voorwaarden': {'nis2': False}}
tendersoort mag een tekst of een lijst zijn.
"""
import os
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
_cache = {}


def kantoor_eis(e):
    """Vul een eis uit eisen-kantoor.yaml aan tot dezelfde vorm als een eis uit eisen.yaml."""
    tekst = e.get('tekst') or []
    niveaus = e.get('niveaus') or [0, 1, 2, 3, 4]
    tenders = e.get('tendersoorten') or None
    standaard = {
        'soort': 'artikel', 'hoofdstuk': 'Kantoor', 'datasoorten': None, 'ondergrens': '', 'svb': [],
        'wettelijk': {'altijd': False, 'voorwaarde': None, 'voorwaardetekst': ''},
        'reden': 'Door het Kantoor voor alle tenders toegevoegd.', 'bron': e.get('bron') or 'Besluit van het Kantoor',
        'status': 'toegevoegd door het Kantoor',
        'afvalreden_niveau': 'Valt af op dit niveau: deze door het Kantoor toegevoegde eis geldt niet op dit niveau.',
        'afvalreden_tender': 'Geldt alleen voor bepaalde tendersoorten.' if tenders else None,
        'motivering': {}, 'vorm': 'contract', 'verband': 'Toegevoegd door het Kantoor.', 'letop': 'geen',
    }
    uit = {**standaard, **e, 'tekst': [tekst] if isinstance(tekst, str) else list(tekst), 'niveaus': list(niveaus), 'tendersoorten': tenders}
    uit['kantoor'] = True
    return uit


def laad_kantoor_eisen(pad=None):
    pad = pad or os.path.join(HIER, 'eisen-kantoor.yaml')
    if not os.path.exists(pad):
        return []
    with open(pad, encoding='utf-8') as f:
        return [kantoor_eis(e) for e in (yaml.safe_load(f) or {}).get('eisen') or []]


DB = os.path.join(HIER, '..', '..', 'database', 'eisen.sqlite')


def _hash(pad):
    import hashlib
    with open(pad, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def laad_uit_database(pad=DB):
    """Eisen en selectieregels uit de eisendatabase (database/eisen.sqlite). None als die ontbreekt of verouderd is."""
    import json
    import sqlite3
    if not os.path.exists(pad):
        return None
    con = sqlite3.connect(pad)
    try:
        meta = dict(con.execute('SELECT sleutel, waarde FROM meta'))
        if (meta.get('hash_eisen') != _hash(os.path.join(HIER, 'eisen.yaml'))
                or meta.get('hash_selectie') != _hash(os.path.join(HIER, 'selectie.yaml'))):
            return None  # database is ouder dan de yaml: draai python3 database/bouw.py
        eisen = [json.loads(r[0]) for r in con.execute('SELECT json FROM eisen ORDER BY volgorde')]
        regels = json.loads(con.execute('SELECT json FROM selectieregels').fetchone()[0])
    finally:
        con.close()
    return eisen, regels


def laad(bron=None):
    """Eisen en regels. Standaard uit de eisendatabase; valt terug op eisen.yaml als de database ontbreekt of verouderd is.
    bron='yaml' of omgevingsvariabele EISEN_BRON=yaml dwingt de yaml af."""
    bron = bron or os.environ.get('EISEN_BRON', 'database')
    if not _cache:
        uit_db = laad_uit_database() if bron != 'yaml' else None
        if uit_db:
            eisen, regels = uit_db
            _cache['bron'] = 'database'
        else:
            with open(os.path.join(HIER, 'eisen.yaml'), encoding='utf-8') as f:
                eisen = yaml.load(f, Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))['eisen']
            with open(os.path.join(HIER, 'selectie.yaml'), encoding='utf-8') as f:
                regels = yaml.load(f, Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))
            _cache['bron'] = 'yaml'
        _cache['eisen'] = eisen + laad_kantoor_eisen()   # eisen.yaml en de database blijven ongewijzigd
        _cache['regels'] = regels
    return _cache['eisen'], _cache['regels']


def kern_eisen(eisen=None, r=None):
    """R-KERN: {eis-id: reden} voor alle kern-eisen (lijst, hoofdstuk of trefwoord in id, min uitzonderingen)."""
    if eisen is None:
        eisen, r = laad()
    k = r['kern']
    uit = k.get('uitzonderingen') or {}
    res = {}
    for e in eisen:
        i = e['id']
        if i in k['eisen']:
            res[i] = k['eisen'][i]
        elif i in uit:
            continue
        elif e.get('hoofdstuk') in (k.get('hoofdstukken') or {}):
            res[i] = k['hoofdstukken'][e['hoofdstuk']]
        else:
            for w, reden in (k.get('id_trefwoorden') or {}).items():
                if w in i:
                    res[i] = reden
                    break
    return res


def valideer():
    """Elke verwijzing in selectie.yaml moet bestaan; elke scope en datasoort moet bekend zijn."""
    eisen, r = laad()
    ids = {e['id'] for e in eisen}
    for g in r['scope_groepen']:
        assert set(g['eisen']) <= ids, (g['id'], set(g['eisen']) - ids)
        assert set(g['geldtVoor']) <= set(r['scopes']), g['id']
    assert set(r['veldgroepen'].values()) <= set(r['datasoorten'])
    k = r['kern']
    assert set(k['eisen']) <= ids, set(k['eisen']) - ids
    assert set(k.get('uitzonderingen') or {}) <= ids and all(k['uitzonderingen'].values())
    assert all(k['eisen'].values())
    hoofdstukken = {e['hoofdstuk'] for e in eisen}
    for h, reden in (k.get('hoofdstukken') or {}).items():
        assert h in hoofdstukken and reden, h   # patroon dat niets raakt is een typfout
    for w, reden in (k.get('id_trefwoorden') or {}).items():
        assert reden and w == w.lower(), w   # trefwoorden mogen vooruitlopen op nieuwe eisen; reden is verplicht
    assert set(r['omvang_nooit_bij_datasoorten']) <= set(r['datasoorten'])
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
    # R-DATASOORT-STANDAARD: gebruik door personen, logs en telemetrie zijn persoonsgegevens, ook als "openbaar" is gekozen.
    if scope.get('gebruikers_natuurlijke_personen', True) is not False or not scope.get('geen_persoonsgegevens_motivering'):
        d.add('persoonsgegevens')
    return d or {'openbaar'}


def toegang_bevestigd(scope):
    """R-SCOPE-FEITELIJK: alleen een expliciete, onderbouwde verklaring dat de leverancier geen toegang heeft."""
    return scope.get('toegang_leverancier') == 'geen' and bool((scope.get('toegang_bevestiging') or '').strip())


def omvangklasse(scope, r):
    """(klasse, aantal applicaties) uit scope['schaal']['applicaties']; (None, None) als onbekend."""
    sch = scope.get('schaal') or {}
    n = max(sch.get('applicaties') or 0, sch.get('applicaties_totaal_inkoop') or 0)   # splitsing telt als een inkoop
    if not n:
        return None, None
    klasse = max((k for k, v in r['omvang_klassen'].items() if n >= v['vanaf_applicaties']), key=lambda k: r['omvang_klassen'][k]['vanaf_applicaties'])
    return klasse, n


def _vormvelden(e, niveau):
    """Vorm in de aanbesteding. Een geschiktheidseis die de markt kan beperken is op SEAL-3/4 alleen een knock-out met motivering."""
    vorm, opm = e['vorm'], ''
    if vorm == 'geschiktheid' and e['letop'] == 'kan-markt-beperken' and niveau >= 3 and not e.get('motivering_knockout'):
        vorm, opm = 'pve', 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; opgenomen als programma-van-eisen-eis.'
    return dict(vorm=vorm, verband=e['verband'], letop=e['letop'], opmerking=opm or e.get('motivering_knockout', ''))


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
    kern = kern_eisen(eisen, r)
    bevestigd = toegang_bevestigd(scope)
    gevoelig = bool(ds & set(r['omvang_nooit_bij_datasoorten']))
    motivering = scope.get('voorwaarden_motivering') or {}
    gekozen, afvallers = [], []

    def af(e, regel, groep, reden, zichtbaar=True):
        afvallers.append(dict(id=e['id'], titel=e['titel'], regel=regel, groep=groep, reden=reden, zichtbaar=zichtbaar, kern=e['id'] in kern))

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
        if e['id'] in kern:
            gekozen.append(dict(id=e['id'], titel=e['titel'], soort=e['soort'], wettelijk_altijd=e['wettelijk']['altijd'],
                                voorwaarde=e['wettelijk']['voorwaarde'], open_vraag=None, reden=e['reden'], bron=e['bron'],
                                kern=True, kern_reden=kern[e['id']], **_vormvelden(e, niveau)))
            continue
        if e['tendersoorten'] and not (tenders & set(e['tendersoorten'])):
            af(e, 'R-TENDER', 'andere-tendersoort', e['afvalreden_tender'], zichtbaar=False)
            continue
        w = e['wettelijk']
        open_vraag = None
        if not w['altijd']:
            g = groep_van.get(e['id'])
            if g and omvang and not (omvang & set(g['geldtVoor'])):
                if g.get('vereist_toegang_bevestiging') and not bevestigd:
                    open_vraag = 'scope-toegang'   # R-SCOPE-FEITELIJK: eis blijft staan tot toegang aantoonbaar nee is
                else:
                    af(e, 'R-SCOPE', 'scope', g['reden'].format(scope=', '.join(sorted(omvang))))
                    continue
            og = omvang_van.get(e['id'])
            if og and klasse and not gevoelig and rang[klasse] < rang[og['minimaal']]:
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
                    if not stel[c] and not (motivering.get(c) or '').strip():
                        open_vraag = open_vraag or c   # "nee" zonder motivering: eis blijft staan
                    elif not stel[c]:
                        af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "%s" is beantwoord met nee. %s' % (c, w['voorwaardetekst']))
                        continue
                else:
                    open_vraag = open_vraag or c
        gekozen.append(dict(id=e['id'], titel=e['titel'], soort=e['soort'], wettelijk_altijd=w['altijd'],
                            voorwaarde=w['voorwaarde'], open_vraag=open_vraag, reden=e['reden'], bron=e['bron'],
                            kern=False, kern_reden=None,
                            **_vormvelden(e, niveau)))
    return gekozen, afvallers
