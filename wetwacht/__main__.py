# -*- coding: utf-8 -*-
"""Wetwacht CLI: python3 -m wetwacht {dagelijks|demo|wachtrij|beoordeel|overneem|controleer}"""
import argparse
import json
import os
import shutil
import sys
from datetime import datetime, timedelta, timezone

from . import besluiten, bronnen, koppel, koppeltabel

HIER = os.path.dirname(os.path.abspath(__file__))
DATA = besluiten.DATA
DEMO = os.path.join(HIER, 'demo')
FIX = os.path.join(HIER, 'fixtures')
DEMO_JURIST = 'J. Voorbeeld (demo)'


def _lees(pad, standaard):
    if os.path.exists(pad):
        with open(pad, encoding='utf-8') as f:
            return json.load(f)
    return standaard


def _schrijf_json(pad, obj):
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2, sort_keys=True)
        f.write('\n')


def laad_voorstellen(data_dir):
    """Voorstellen met actuele status, afgeleid uit het besluitenlogboek."""
    voorstellen = _lees(os.path.join(data_dir, 'voorstellen.json'), {})
    for vid, v in voorstellen.items():
        b = besluiten.besluit_van(vid, data_dir)
        v['status'] = b['besluit'] if b else 'open'
        if b:
            v['besluit'] = {k: b[k] for k in ('besluit', 'actie', 'naam', 'rol', 'reden', 'tijd', 'hash')}
    return voorstellen


def verwerk(signalen, data_dir):
    """Signalen -> voorstellen (alleen nieuwe). Geeft lijst nieuwe voorstellen."""
    tabel = koppeltabel.laad()
    bew = bronnen.laad_bewaking()
    eisen = koppel.laad_eisen()
    pad = os.path.join(data_dir, 'voorstellen.json')
    bestaand = _lees(pad, {})
    nieuw = []
    for s in signalen:
        v = koppel.maak_voorstel(s, tabel, bew, eisen)
        if v and v['id'] not in bestaand:
            bestaand[v['id']] = v
            nieuw.append(v)
    _schrijf_json(pad, bestaand)
    return nieuw


def wachtrij_md(voorstellen, titel, demo=False):
    r = ['# ' + titel, '']
    if demo:
        r += ['> **DEMO.** Dit is een voorbeeld op ingekorte fixtures van 9 december 2026. Het voorbeeldbesluit is gespeeld door een',
              '> fictieve jurist (%s) en heeft geen rechtskracht. Wetwacht (geen taalmodel) maakt voorstellen; alleen een jurist beslist.' % DEMO_JURIST, '']
    open_ = [v for v in voorstellen.values() if v['status'] == 'open']
    klaar = [v for v in voorstellen.values() if v['status'] != 'open']
    volgorde = {'artikel': 0, 'wet': 1, 'ter-kennisname': 2}
    open_.sort(key=lambda v: (volgorde[v['sterkte']], v['signaal']['datum'], v['id']))
    r += ['Open voor beoordeling door een jurist: **%d**. Al beoordeeld: %d.' % (len(open_), len(klaar)), '']
    for v in open_:
        s = v['signaal']
        r += ['## %s [%s] %s' % (v['id'], v['sterkte'], s['titel']),
              '- Signaal: %s %s, %s, %s' % (s['soort'], s['kenmerk'], s['datum'], s['url']),
              '- Samenvatting: ' + s['tekst'],
              '- Tendersoorten: %s. Niveaus: %s.' % (', '.join(v['tendersoorten']) or '-', ', '.join(map(str, v['niveaus'])) or '-')]
        if v['geraakte_eisen']:
            r.append('- Geraakte eisen (%d):' % len(v['geraakte_eisen']))
            for g in v['geraakte_eisen'][:15]:
                r.append('  - `%s` (%s): %s' % (g['eis'], g['sterkte'], g['reden']))
            if len(v['geraakte_eisen']) > 15:
                r.append('  - ... en %d andere (zie voorstellen.json)' % (len(v['geraakte_eisen']) - 15))
        else:
            r.append('- Geen eis raakt dit direct; ter kennisname voor de jurist.')
        r.append('')
    if klaar:
        r += ['## Al beoordeeld', '']
        for v in klaar:
            b = v['besluit']
            r.append('- %s %s: **%s**%s door %s (%s) op %s. Reden: %s' % (
                '(DEMO) ' if demo else '', v['id'], b['besluit'], ' (%s)' % b['actie'] if b['actie'] else '', b['naam'], b['rol'], b['tijd'], b['reden']))
        r.append('')
    return '\n'.join(r)


def cmd_demo(_a):
    data = os.path.join(DEMO, 'data')
    shutil.rmtree(data, ignore_errors=True)
    os.makedirs(data)
    sinds = '2026-11-01'
    signalen = []
    for bestand in ('bwb-BWBR0032203.xml', 'bwb-BWBR0032919.xml'):
        signalen += bronnen.parse_bwb(open(os.path.join(FIX, bestand), encoding='utf-8').read(), sinds)
    atom = bronnen.parse_rechtspraak_atom(open(os.path.join(FIX, 'rechtspraak-aanbestedingsrecht-2026-12-09.xml'), encoding='utf-8').read(),
                                          sinds, 'civielRecht_aanbestedingsrecht')
    meta = bronnen.parse_rechtspraak_meta(open(os.path.join(FIX, 'rechtspraak-meta-ECLI_NL_RBMNE_2026_4009.xml'), encoding='utf-8').read())
    for s in atom:
        signalen.append(bronnen.verrijk_met_meta(s, meta) if s['kenmerk'] == meta['ecli'] else s)
    verwerk(signalen, data)
    voorstellen = laad_voorstellen(data)
    # Eén voorbeeldbesluit: de uitspraak over art. 2.32 Aw. Bewust 'geen-gevolg': geen verzonnen eistekst.
    doel = next((v for v in voorstellen.values() if v['signaal']['kenmerk'] == 'ECLI:NL:RBMNE:2026:4009'), None)
    if doel:
        besluiten.beoordeel(doel, 'goedgekeurd', DEMO_JURIST, 'jurist',
                            'DEMO: voorbeeldbesluit. Uitspraak gelezen; eisen blijven ongewijzigd.', actie='geen-gevolg', data_dir=data)
    voorstellen = laad_voorstellen(data)
    for v in voorstellen.values():
        v['demo'] = True
    _schrijf_json(os.path.join(DEMO, 'voorstellen.json'), {'DEMO': True, 'voorstellen': voorstellen})
    with open(os.path.join(DEMO, 'juristenwachtrij.md'), 'w', encoding='utf-8') as f:
        f.write(wachtrij_md(voorstellen, 'Juristenwachtrij Wetwacht (DEMO)', demo=True))
    ok, melding = besluiten.controleer_keten(data)
    n_open = sum(1 for v in voorstellen.values() if v['status'] == 'open')
    print('DEMO Wetwacht: %d signalen, %d voorstellen (%d open, %d beoordeeld). %s' % (
        len(signalen), len(voorstellen), n_open, len(voorstellen) - n_open, melding))
    print('Geschreven: wetwacht/demo/juristenwachtrij.md en wetwacht/demo/voorstellen.json')
    return 0 if ok else 1


def cmd_dagelijks(a):
    os.makedirs(DATA, exist_ok=True)
    laatste = _lees(os.path.join(DATA, 'laatste-run.json'), {})
    sinds = a.sinds or laatste.get('datum') or (datetime.now(timezone.utc) - timedelta(days=2)).strftime('%Y-%m-%d')
    bew = bronnen.laad_bewaking()
    signalen, rapport = [], []

    def doe(naam, url, parser):
        r = bronnen.haal(url)
        if r['status'] != 'ok':
            rapport.append('- %s: NIET GEDRAAID (%s)' % (naam, r['reden']))
            return
        try:
            gevonden = parser(r['tekst'])
        except Exception as e:
            rapport.append('- %s: NIET GEDRAAID (verwerkingsfout %s: %s)' % (naam, type(e).__name__, e))
            return
        signalen.extend(gevonden)
        rapport.append('- %s: %d signalen' % (naam, len(gevonden)))

    for b in bew.get('bwb') or []:
        doe('BWB ' + b['id'], bronnen.url_bwb(b['id']), lambda t: bronnen.parse_bwb(t, sinds))
    doe('Staatsblad', bronnen.url_bekendmakingen(sinds, (bew.get('bekendmakingen') or {}).get('publicatienaam', 'Staatsblad')),
        bronnen.parse_bekendmakingen)
    for g in (bew.get('rechtspraak') or {}).get('rechtsgebieden') or []:
        doe('Rechtspraak ' + g, bronnen.url_rechtspraak(g, sinds, bew['rechtspraak'].get('max', 30)),
            lambda t, g=g: bronnen.parse_rechtspraak_atom(t, sinds, g))
    nieuwe = verwerk(signalen, DATA)
    mislukt = sum('NIET GEDRAAID' in x for x in rapport)
    with open(os.path.join(DATA, 'signalen.jsonl'), 'a', encoding='utf-8') as f:
        for s in signalen:
            f.write(json.dumps(s, ensure_ascii=False, sort_keys=True) + '\n')
    vandaag = bronnen.vandaag()
    if mislukt == 0:
        _schrijf_json(os.path.join(DATA, 'laatste-run.json'), {'datum': vandaag})
    tekst = ['# Dagrapport Wetwacht %s' % vandaag, '', 'Sinds: %s. Nieuwe voorstellen: %d. Bronnen niet gedraaid: %d.' % (sinds, len(nieuwe), mislukt), ''] + rapport
    with open(os.path.join(DATA, 'dagrapport.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(tekst) + '\n')
    voorstellen = laad_voorstellen(DATA)
    with open(os.path.join(DATA, 'juristenwachtrij.md'), 'w', encoding='utf-8') as f:
        f.write(wachtrij_md(voorstellen, 'Juristenwachtrij Wetwacht'))
    print('\n'.join(tekst))
    return 0


def cmd_wachtrij(a):
    voorstellen = laad_voorstellen(DATA)
    open_ = [v for v in voorstellen.values() if v['status'] == 'open']
    if not open_:
        print('Wachtrij leeg.')
    for v in open_:
        print('%s [%s] %s (%d eisen)' % (v['id'], v['sterkte'], v['signaal']['titel'], len(v['geraakte_eisen'])))
    return 0


def cmd_beoordeel(a):
    voorstellen = laad_voorstellen(DATA)
    if a.voorstel not in voorstellen:
        print('Onbekend voorstel: ' + a.voorstel)
        return 1
    try:
        rec = besluiten.beoordeel(voorstellen[a.voorstel], a.besluit, a.naam, a.rol, a.reden, a.actie, a.tekst, a.eis)
    except besluiten.BesluitFout as e:
        print('Geweigerd: %s' % e)
        return 1
    print('Besluit vastgelegd (nr %d, hash %s)%s.' % (rec['nr'], rec['hash'][:12],
          ', regelset-versie ' + rec['regelset_versie'] if rec.get('regelset_versie') else ''))
    return 0


def cmd_overneem(a):
    try:
        rec = besluiten.overneem(a.tender, a.versie, a.naam, a.organisatie, a.reden, not a.niet)
    except besluiten.BesluitFout as e:
        print('Geweigerd: %s' % e)
        return 1
    print('Overname vastgelegd (nr %d, %s).' % (rec['nr'], 'overgenomen' if rec['overgenomen'] else 'niet overgenomen'))
    return 0


def cmd_controleer(a):
    ok, melding = besluiten.controleer_keten()
    print(melding)
    return 0 if ok else 1


def main(argv=None):
    p = argparse.ArgumentParser(prog='wetwacht', description='Wetwacht: wetgeving en rechtspraak naar eisen, met jurist als beslisser.')
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('dagelijks', help='haal bronnen op, maak voorstellen')
    s.add_argument('--sinds', help='JJJJ-MM-DD (standaard: laatste geslaagde run)')
    s.set_defaults(f=cmd_dagelijks)
    sub.add_parser('demo', help='draai op fixtures (geen netwerk)').set_defaults(f=cmd_demo)
    sub.add_parser('wachtrij', help='open voorstellen').set_defaults(f=cmd_wachtrij)
    s = sub.add_parser('beoordeel', help='jurist keurt voorstel goed of af')
    s.add_argument('--voorstel', required=True)
    s.add_argument('--besluit', required=True, choices=['goedgekeurd', 'afgekeurd'])
    s.add_argument('--naam', required=True)
    s.add_argument('--rol', required=True)
    s.add_argument('--reden', required=True)
    s.add_argument('--actie', choices=sorted(besluiten.ACTIES))
    s.add_argument('--tekst', help='nieuwe eistekst, door de jurist zelf aangeleverd')
    s.add_argument('--eis', action='append', help='eis-id waarop het besluit slaat (herhaalbaar)')
    s.set_defaults(f=cmd_beoordeel)
    s = sub.add_parser('overneem', help='ambtenaar neemt regelset-versie over voor een tender')
    s.add_argument('--tender', required=True)
    s.add_argument('--versie', required=True)
    s.add_argument('--naam', required=True)
    s.add_argument('--organisatie', required=True)
    s.add_argument('--reden', required=True)
    s.add_argument('--niet', action='store_true', help='niet overnemen (reden blijft verplicht)')
    s.set_defaults(f=cmd_overneem)
    sub.add_parser('controleer', help='controleer hashketen van besluiten').set_defaults(f=cmd_controleer)
    a = p.parse_args(argv)
    return a.f(a)


if __name__ == '__main__':
    sys.exit(main())
