#!/usr/bin/env python3
"""Maakt de gegevensbundel van de kern uit de bronbestanden (kern/ONTWERP.md paragraaf 2).

    python3 kern/bouw_bundel.py                # schrijft kern/gegevens/bundel.js
    python3 kern/bouw_bundel.py --controleer   # faalt als dat bestand niet bij is

Volgorde: lezen, correcties toepassen, controleren, samenstellen, schrijven. Zelfde invoer, byte-gelijke uitvoer.
"""
import copy
import hashlib
import importlib.util
import json
import re
import sys
import unicodedata
from pathlib import Path

import yaml

KERN = Path(__file__).resolve().parent
REPO = KERN.parent
UIT = KERN / 'gegevens'

BRONNEN = {
    'matrix': 'seal-formule/matrix-k-d.yaml',
    'kd': 'seal-formule/kd-per-soort.yaml',
    'families': 'seal-formule/applicatiefamilies.yaml',
    'eisen': 'contracten/regels/eisen.yaml',
    'selectie': 'contracten/regels/selectie.yaml',
    'casussen': 'contracten/regels/casussen.yaml',
    'tendersoorten': 'contracten/generator/bron/tendersoorten.yaml',
    'gegevenssoorten': 'kern/gegevens/gegevenssoorten.yaml',
    'herkenning': 'kern/gegevens/herkenning.yaml',
    'teksten': 'kern/gegevens/teksten.yaml',
    'correcties': 'kern/gegevens/correcties.yaml',
    'koppelingen': 'kern/gegevens/koppelingen.yaml',
    'sjabloon': 'contracten/generator/bron/sjabloon.yaml',
}
# Velden die de kern niet in gaan (systeem/INTERN.md regel 4: niets van SVB of ATLAS).
VERBODEN_VELDEN = ('svb', 'svbMaatregelen', 'atlas', 'atlas_vloer', 'atlas_profiel')
# Velden van een eis die geen module van de kern leest (interne werkstatus en de uitgeschreven motivering). Ze blijven
# in contracten/regels/eisen.yaml staan; de bundel wordt er 150 kB kleiner van.
EISVELDEN_BUITEN_DE_BUNDEL = ('motivering', 'verband', 'status')
SOORTVELDEN = ('stap0', 'formeel', 'b', 'vervangtijd_band', 'verzwaring', 'd', 'onderbouwing')


class BouwFout(Exception):
    def __init__(self, fouten):
        self.fouten = list(fouten)
        super().__init__('\n'.join(self.fouten))


def lees_bronnen(repo=REPO):
    """Geeft (gegevens per bronnaam, lijst {pad, sha256})."""
    data, bestanden = {}, []
    for naam, pad in BRONNEN.items():
        rauw = (repo / pad).read_bytes()
        data[naam] = yaml.safe_load(rauw.decode('utf-8'))
        bestanden.append({'pad': pad, 'sha256': hashlib.sha256(rauw).hexdigest()})
    return data, sorted(bestanden, key=lambda b: b['pad'])


# ------------------------------------------------------------------------------------------- correcties

def pas_correcties_toe(doelen, correcties):
    """Past elke correctie toe op doelen = {'soorten': …, 'matrix': …}. `was: null` = de sleutel bestaat nog niet."""
    fouten = []
    for c in correcties:
        if set(c) - {'id', 'brontekst'} != {'pad', 'was', 'wordt', 'reden', 'bevinding'} or not c['reden'] or not c['bevinding']:
            fouten.append(f'correctie {c.get("pad")}: geef pad, was, wordt, reden en bevinding (en naar keuze id en brontekst)')
            continue
        delen = c['pad'].split('.')
        object_ = doelen
        for deel in delen[:-1]:
            object_ = object_.get(int(deel) if deel.isdigit() else deel) if isinstance(object_, dict) else None
        if not isinstance(object_, dict):
            fouten.append(f'correctie {c["pad"]}: het pad bestaat niet')
            continue
        sleutel = int(delen[-1]) if delen[-1].isdigit() else delen[-1]
        nu = object_.get(sleutel)
        if (c['was'] is None) != (sleutel not in object_) or nu != c['was'] or type(nu) is not type(c['was']):
            fouten.append(f'correctie {c["pad"]}: de bron heeft {nu!r}, de correctie verwacht {c["was"]!r} '
                          '(is de bron hersteld? haal de correctie dan weg)')
            continue
        object_[sleutel] = c['wordt']
    if fouten:
        raise BouwFout(fouten)


def zonder_verboden_velden(waarde):
    if isinstance(waarde, dict):
        return {k: zonder_verboden_velden(v) for k, v in waarde.items() if k not in VERBODEN_VELDEN}
    if isinstance(waarde, list):
        return [zonder_verboden_velden(v) for v in waarde]
    return waarde


# ------------------------------------------------------------------------------------------- de onderdelen

def wettelijk_minimum(s):
    """Het wettelijk minimum van een tendersoort of familie als (niveau, vindplaats); leeg of 0 is geen minimum.

    kd-per-soort.yaml kent twee vormen: `wettelijk_minimum: 3` met `wettelijk_bron: '...'`, en de vorm van matrix K×D v2,
    `wettelijk_minimum: {niveau: 3, vindplaats: '...'}`. De bundel krijgt altijd de eerste vorm.
    """
    m = s.get('wettelijk_minimum')
    if isinstance(m, dict):
        return m.get('niveau') or None, m.get('vindplaats')
    return m or None, s.get('wettelijk_bron')


def maak_soorten(kd_soorten, tendersoorten):
    namen = {t['id']: t for t in tendersoorten}
    fouten = [f'tendersoort {i} heeft geen naam en groep in tendersoorten.yaml' for i in kd_soorten
              if not (namen.get(i, {}).get('label') and namen.get(i, {}).get('groep'))]
    fouten += [f'tendersoort {i} uit tendersoorten.yaml ontbreekt in kd-per-soort.yaml' for i in namen if i not in kd_soorten]
    for i, s in kd_soorten.items():
        minimum, vindplaats = wettelijk_minimum(s)
        if minimum and not vindplaats:
            fouten.append(f'tendersoort {i}: wettelijk minimum zonder vindplaats (wettelijk_bron)')
        onbekend = set(s) - set(SOORTVELDEN) - set(VERBODEN_VELDEN) - {'wettelijk_minimum', 'wettelijk_bron'}
        if onbekend or any(v not in s for v in SOORTVELDEN):
            fouten.append(f'tendersoort {i}: onbekende of ontbrekende velden {sorted(onbekend)}')
    if fouten:
        raise BouwFout(fouten)

    def soort(i, s):
        uit = {'naam': namen[i]['label'], 'groep': namen[i]['groep'],
               **{k: v for k, v in zonder_verboden_velden(s).items() if k not in ('wettelijk_minimum', 'wettelijk_bron')}}
        minimum, vindplaats = wettelijk_minimum(s)
        if minimum:
            uit.update(wettelijk_minimum=minimum, wettelijk_bron=vindplaats)
        return uit

    return {i: soort(i, s) for i, s in kd_soorten.items()}


def maak_gegevenssoorten(bron, matrix, selectie):
    d_van = matrix['d_per_gegevenssoort']
    regels = {r['id']: r['d'] for r in matrix['D_regels']}
    fouten, uit, bereikt = [], [], set()
    for g in bron['soorten']:
        i = g['id']
        if i not in d_van:
            fouten.append(f'gegevenssoort {i} heeft geen D in d_per_gegevenssoort')
            continue
        onbekend = [r for r in g['regels'] if r not in regels]
        if onbekend or not g['regels']:
            fouten.append(f'gegevenssoort {i}: onbekende of geen D-regel {onbekend}')
            continue
        if max(regels[r] for r in g['regels']) != d_van[i]:
            fouten.append(f'gegevenssoort {i}: D{d_van[i]} in de tabel, maar de regels {g["regels"]} geven een andere D')
        if not (g.get('naam') and g.get('voorbeeld') and g.get('trefwoorden')):
            fouten.append(f'gegevenssoort {i}: naam, voorbeeld en trefwoorden zijn verplicht')
        bereikt.update(g['regels'])
        uit.append({'id': i, 'naam': g['naam'], 'voorbeeld': g['voorbeeld'], 'd': d_van[i],
                    'regels': g['regels'], 'trefwoorden': g['trefwoorden']})
    zonder = bron.get('regels_zonder_soort') or {}
    fouten += [f'D-regel {r} is via geen enkele gegevenssoort te bereiken' for r in regels if r not in bereikt and r not in zonder]
    ids = {g['id'] for g in uit}
    fouten += [f'gegevenssoort {i} uit d_per_gegevenssoort ontbreekt in gegevenssoorten.yaml' for i in d_van if i not in ids]
    fouten += [f'datasoort {i} uit selectie.yaml is geen gegevenssoort' for i in selectie['datasoorten'] if i not in ids]
    if fouten:
        raise BouwFout(fouten)
    return sorted(uit, key=lambda g: g['d'])


def maak_eisen(eisen, selectie, teksten):
    fouten, gezien = [], set()
    for e in eisen:
        i = e['id']
        if i in gezien:
            fouten.append(f'eis {i} staat er twee keer in')
        gezien.add(i)
        if not str(e.get('bron') or '').strip():
            fouten.append(f'eis {i} heeft geen bron')
        if not str(e.get('afvalreden_niveau') or '').strip():
            fouten.append(f'eis {i}: de afvalreden voor het niveau is leeg')
        if e.get('tendersoorten') and not str(e.get('afvalreden_tender') or '').strip():
            fouten.append(f'eis {i}: de afvalreden voor de tendersoort is leeg')
        c = (e.get('wettelijk') or {}).get('voorwaarde')
        if c and c not in selectie['voorwaarden_afgeleid'] and not teksten['voorwaarden'].get(c):
            fouten.append(f'eis {i}: bij voorwaarde {c} ontbreekt de vraag in teksten.yaml')
    for groep in selectie['scope_groepen'] + selectie['omvang_groepen']:
        if not str(groep.get('reden') or '').strip():
            fouten.append(f'groep {groep["id"]}: de afvalreden is leeg')
        fouten += [f'groep {groep["id"]} noemt een onbekende eis: {i}' for i in groep['eisen'] if i not in gezien]
    if fouten:
        raise BouwFout(fouten)
    uit = []
    for e in eisen:
        eis = {k: v for k, v in zonder_verboden_velden(e).items() if k not in EISVELDEN_BUITEN_DE_BUNDEL}
        eis['bron'], eis['herkomst_intern'] = splits_bron(str(e['bron']))
        uit.append(eis)
    return uit


# Werknamen van het team in het bronveld van eisen.yaml. Een deel dat zo begint is interne herkomst: het zegt uit welk
# werkdocument de eis komt, niet op welke openbare bron zij steunt. Een ambtenaar krijgt alleen de openbare bron te zien.
INTERNE_BRON = ('redteam', 'eigen afleiding', 'eigen opzet', 'contracten-a', 'contracten-b', 'eisen.md',
                'formule-leverancier-loopholes', 'geen wetsartikel gecontroleerd')
AFKORTINGEN_IN_BRON = (('ESB ', 'Aanbestedingsleidraad ESB (Hilversum), '),)   # contracten/generator/bron/sjabloon.yaml


def splits_bron(tekst):
    """Splitst het bronveld in (openbare bron, interne herkomst). Delen staan gescheiden door '; ' buiten haakjes."""
    delen, diepte, deel = [], 0, ''
    for teken in ' '.join(tekst.split()):
        diepte += (teken == '(') - (teken == ')')
        if teken == ';' and diepte == 0:
            delen.append(deel.strip())
            deel = ''
        else:
            deel += teken
    delen.append(deel.strip())
    openbaar, intern = [], []
    for d in filter(None, delen):
        (intern if d.lower().startswith(INTERNE_BRON) else openbaar).append(d)
    # Een openbaar deel met een werknaam tussen haakjes erachter ("... (contracten-A M5)"): de haakjes zijn interne herkomst.
    schoon = []
    for d in openbaar:
        m = re.search(r'\s*\((?:contracten-[AB]|eisen\.md|formule-leverancier-loopholes)[^()]*\)\s*$', d)
        if m:
            intern.append(d[m.start():].strip().strip('()'))
            d = d[:m.start()].strip()
        for kort, lang in AFKORTINGEN_IN_BRON:
            if d.startswith(kort):
                d = lang + d[len(kort):]
        schoon.append(d)
    return '; '.join(schoon), '; '.join(intern)


def matrix_module(matrix):
    """seal-formule/matrix.py, rekenend met de (gecorrigeerde) matrix van de bundel."""
    spec = importlib.util.spec_from_file_location('seal_matrix', REPO / 'seal-formule' / 'matrix.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.REGELS, module.VLOER = matrix, matrix['vloer']
    return module


def controleer_families(families, soorten, matrix, koppelingen):
    """Een familie en haar tendersoort geven dezelfde eis, behalve de vastgelegde verschillen."""
    m = matrix_module(matrix)

    def eis(stap0, b, band, formeel, d, toets):
        k = m.k_uit_toets(stap0, b, band, formeel)
        return m.seal(k, d, verzwaring=toets.get('verzwaring', False), vervangtijd_band=band,
                      wettelijk_minimum=wettelijk_minimum(toets)[0])['eis']

    koppel = koppelingen['families']
    bekend = {(v['familie'], v['soort']): v for v in koppelingen.get('bekende_verschillen') or []}
    fouten = [f'familie {f} staat niet in koppelingen.yaml' for f in families if f not in koppel]
    fouten += [f'koppelingen.yaml noemt een onbekende familie: {f}' for f in koppel if f not in families]
    gebruikt = set()
    for naam, f in families.items():
        for i in koppel.get(naam, []):
            if i not in soorten:
                fouten.append(f'familie {naam}: onbekende tendersoort {i}')
                continue
            v = {f'V{n}': 'nee' for n in range(1, 9)}
            v.update({x: 'ja' for x in f.get('v_ja', [])})
            v.update({x: 'weet-ik-niet' for x in f.get('v_weet_niet', [])})
            d = m.d_uit_toets(v, f.get('bijzonder', False), f.get('bsn_aantal', 0),
                              f.get('financieel_of_inlog', False), f.get('staatsgeheim', False))
            ef = eis(f['stap0'], f['b_scores'], f['vervangtijd_band'], f.get('formeel_kritiek', False), d, f)
            s = soorten[i]
            es = eis(s['stap0'], {'B3': s['b'], 'B4': s['b'], 'B7': s['b']}, s['vervangtijd_band'], s['formeel'], s['d'], s)
            uitzondering = bekend.get((naam, i))
            if uitzondering:
                gebruikt.add((naam, i))
                if (uitzondering['eis_familie'], uitzondering['eis_soort']) != (ef, es) or ef == es:
                    fouten.append(f'bekend verschil {naam}/{i} klopt niet meer: familie {ef}, soort {es}')
            elif ef != es:
                fouten.append(f'familie {naam} geeft eis {ef}, tendersoort {i} geeft eis {es}')
    fouten += [f'bekend verschil {f}/{s} hoort bij geen koppeling' for f, s in bekend if (f, s) not in gebruikt]
    if fouten:
        raise BouwFout(fouten)


def zonder_accenten(tekst):
    return ''.join(c for c in unicodedata.normalize('NFD', tekst.lower()) if not unicodedata.combining(c))


def stam(woord):
    """Zelfde regel als de herkenning van de oude site (js/herkenning.js)."""
    if len(woord) > 6 and woord.endswith(('en', 'er')):
        return woord[:-2]
    if len(woord) > 5 and woord.endswith(('s', 'e')):
        return woord[:-1]
    return woord


def maak_herkenning(bron, tendersoorten):
    stop = set(bron['stopwoorden'].split())

    def woorden(tekst):
        per_stam = {}
        for w in re.split(r'[^a-z0-9]+', zonder_accenten(tekst)):
            if len(w) >= 4 and w not in stop and not w.isdigit():
                per_stam.setdefault(stam(w), w)
        return per_stam

    extra = bron.get('extra') or {}
    soorten, naamwoorden = {}, {}
    for t in tendersoorten:
        naam = woorden(t['label'])
        alles = {**woorden(' '.join([*t.get('datasoorten', []), *extra.get(t['id'], [])])), **naam}
        naamwoorden[t['id']] = list(naam.values())
        soorten[t['id']] = list(alles.values())
    onbekend = [i for i in extra if i not in soorten]
    if onbekend:
        raise BouwFout([f'herkenning.yaml noemt een onbekende tendersoort: {i}' for i in onbekend])
    return {'soorten': soorten, 'naamwoorden': naamwoorden, 'botsingen': bron['botsingen']}


def zwaarste_soort(ids, soorten, matrix):
    """Een casus met meer tendersoorten: `tendersoort` is die met de hoogste eis, streef, K en D (gelijk: de eerste);
    de andere gaan mee als `extraTendersoorten`."""
    m = matrix_module(matrix)

    def gewicht(i):
        s = soorten[i]
        k = m.k_uit_toets(s['stap0'], {'B3': s['b'], 'B4': s['b'], 'B7': s['b']}, s['vervangtijd_band'], s['formeel'])
        n = m.seal(k, s['d'], verzwaring=s['verzwaring'], vervangtijd_band=s['vervangtijd_band'])
        return n['eis'], n['streef'], k, s['d']

    return max(ids, key=gewicht)


def maak_demo_voorbeelden(demo, soorten, gegevenssoorten, selectie):
    """De demo-voorbeelden uit koppelingen.yaml als Invoer, met een uitdrukkelijk antwoord op elke gegevenssoort."""
    fouten, uit, ids = [], [], {g['id'] for g in gegevenssoorten}
    for v in demo:
        onbekend = [g for g in v['ja'] if g not in ids] + [m for m in v['leveringsmodel'] if m not in selectie['scopes']]
        if v['tendersoort'] not in soorten or onbekend:
            fouten.append(f'demo-voorbeeld {v["id"]}: onbekende tendersoort, gegevenssoort of leveringsmodel {onbekend}')
            continue
        uit.append({'id': v['id'], 'titel': v['titel'], 'invoer': {
            'naam': v['naam'], 'organisatie': v['organisatie'], 'organisatieSoort': v['organisatieSoort'],
            'tendersoort': v['tendersoort'], 'extraTendersoorten': [],
            'omschrijving': v['omschrijving'],
            'gegevens': {g['id']: 'ja' if g['id'] in v['ja'] else 'nee' for g in gegevenssoorten},
            'scope': {'leveringsmodel': list(v['leveringsmodel']), 'applicaties': v['applicaties'],
                      'toegangLeverancier': 'ja', 'toegangOnderbouwing': ''},
            'voorwaarden': {},
        }})
    if fouten:
        raise BouwFout(fouten)
    return uit


def maak_voorbeelden(casussen, aanvulling, soorten, gegevenssoorten, selectie, matrix):
    fouten, uit = [], []
    for i, c in casussen.items():
        extra = aanvulling.get(i)
        tender = c['tendersoort'] if isinstance(c['tendersoort'], list) else [c['tendersoort']]
        if not extra or any(t not in soorten for t in tender):
            fouten.append(f'casus {i}: ontbreekt bij voorbeelden in koppelingen.yaml of noemt een onbekende tendersoort')
            continue
        scope = c['scope']
        ja = set(scope.get('datasoorten') or []) | {selectie['veldgroepen'][v] for v in scope.get('veldgroepen') or []}
        for d in list(ja):
            ja |= set(selectie['datasoorten_impliceert'].get(d, []))
        toegang = scope.get('toegang_leverancier')
        motivering = scope.get('voorwaarden_motivering') or {}
        zwaarste = zwaarste_soort(tender, soorten, matrix)
        uit.append({'id': i, 'titel': c['titel'], 'invoer': {
            'naam': extra['naam'], 'organisatie': extra['organisatie'], 'organisatieSoort': extra['organisatieSoort'],
            'tendersoort': zwaarste, 'extraTendersoorten': [t for t in tender if t != zwaarste],
            'omschrijving': c['scope_uitleg'],
            'gegevens': {g['id']: 'ja' if g['id'] in ja else 'nee' for g in gegevenssoorten},
            'scope': {'leveringsmodel': list(scope.get('omvang') or []),
                      'applicaties': (scope.get('schaal') or {}).get('applicaties'),
                      'toegangLeverancier': 'nee' if toegang == 'geen' else 'weet-ik-niet',
                      'toegangOnderbouwing': scope.get('toegang_bevestiging') or ''},
            'voorwaarden': {k: {'antwoord': 'ja' if v else 'nee', 'onderbouwing': motivering.get(k, '')}
                            for k, v in (scope.get('voorwaarden') or {}).items()},
        }})
    if fouten:
        raise BouwFout(fouten)
    return uit


# ------------------------------------------------------------------------------------------- samenstellen

def stel_samen(bron, bronbestanden):
    """De bundel uit de gelezen bronnen. Wijzigt `bron` niet. Gooit BouwFout als een controle niet slaagt."""
    bron = copy.deepcopy(bron)
    kd, correcties = bron['kd'], bron['correcties']
    matrix = {**bron['matrix'], 'label': kd['label'], 'd_per_gegevenssoort': kd['d_per_gegevenssoort']}
    pas_correcties_toe({'matrix': matrix, 'soorten': kd['soorten']}, correcties)
    matrix = zonder_verboden_velden(matrix)
    selectie = zonder_verboden_velden(bron['selectie'])
    tendersoorten = bron['tendersoorten']['tendersoorten']
    teksten, koppelingen = bron['teksten'], bron['koppelingen']

    soorten = maak_soorten(kd['soorten'], tendersoorten)
    gegevenssoorten = maak_gegevenssoorten(bron['gegevenssoorten'], matrix, selectie)
    eisen = maak_eisen(bron['eisen']['eisen'], selectie, teksten)
    controleer_families(bron['families']['families'], soorten, matrix, koppelingen)

    bundel = {
        'bronbestanden': bronbestanden,
        'matrix': matrix,
        'soorten': soorten,
        'gegevenssoorten': gegevenssoorten,
        'eisen': eisen,
        'selectie': selectie,
        'herkenning': maak_herkenning(bron['herkenning'], tendersoorten),
        'voorbeelden': maak_demo_voorbeelden(koppelingen.get('demo_voorbeelden') or [], soorten, gegevenssoorten, selectie)
        + maak_voorbeelden(bron['casussen'], koppelingen['voorbeelden'], soorten, gegevenssoorten, selectie, matrix),
        # Aanhef, overwegingen en slot van de overeenkomst komen uit het bestaande Word-sjabloon.
        'teksten': {**teksten, 'overeenkomst': bron['sjabloon']['overeenkomst']},
        'correcties': correcties,
    }
    afdruk = json.dumps(bundel, ensure_ascii=False, separators=(',', ':'))
    versie = f'{bron["eisen"]["peildatum"]}.{hashlib.sha256(afdruk.encode("utf-8")).hexdigest()[:8]}'
    return {'versie': versie, **bundel}


def als_bestanden(bundel):
    """Eén bestand, de bundel op één regel: niemand leest hem met het oog, en zo blijft dist/kern.js klein."""
    tekst = json.dumps(bundel, ensure_ascii=False, separators=(',', ':'))
    kop = ('// GEGENEREERD door kern/bouw_bundel.py uit de bronbestanden in BUNDEL.bronbestanden. '
           'Niet met de hand wijzigen.\n'
           '// Concept, opgesteld met hulp van AI; geen juridisch advies.\n')
    return {'bundel.js': f'{kop}export const BUNDEL = {tekst};\n'}


def main(argv=None):
    controleer = '--controleer' in (sys.argv[1:] if argv is None else argv)
    try:
        bundel = stel_samen(*lees_bronnen())
    except BouwFout as e:
        print('FOUT: de gegevensbundel is niet gebouwd:', file=sys.stderr)
        for f in e.fouten:
            print('  ' + f, file=sys.stderr)
        return 1
    bestanden = als_bestanden(bundel)
    if controleer:
        oud = [n for n, t in bestanden.items() if not (UIT / n).exists() or (UIT / n).read_bytes() != t.encode('utf-8')]
        if oud:
            print(f'FOUT: niet bij: {", ".join(oud)}. Draai python3 kern/bouw_bundel.py.', file=sys.stderr)
            return 1
        print(f'kern/gegevens is bij (versie {bundel["versie"]})')
        return 0
    for naam, tekst in bestanden.items():
        (UIT / naam).write_bytes(tekst.encode('utf-8'))
    print(f'gegevensbundel {bundel["versie"]}: {len(bundel["soorten"])} tendersoorten, {len(bundel["eisen"])} eisen, '
          f'{len(bundel["correcties"])} correcties')
    return 0


if __name__ == '__main__':
    sys.exit(main())
