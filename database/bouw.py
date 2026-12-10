# -*- coding: utf-8 -*-
"""Bouwt de eisendatabase: database/eisen.sqlite, database/csv/*.csv en site/js/eisendatabase.js.

Deterministisch, geen taalmodel, alleen standaardbibliotheek + PyYAML.
Bronnen (enige waarheid, niet in de database met de hand wijzigen):
  contracten/regels/eisen.yaml       141 eisen (gegenereerd door contracten/generator/maak.py)
  contracten/regels/selectie.yaml    selectieregels (handwerk)
  contracten/generator/tenders.py    107 tendersoorten
  seal-formule/kd-per-soort.yaml     K en D vast per tendersoort, D per gegevenssoort
  seal-formule/applicatiefamilies.yaml  K en D per applicatiefamilie
  database/bronnen.yaml              catalogus openbare bronnen met URL + aanvulling
  database/organisaties.yaml         opmaak en voorwaardenkader per organisatie

    python3 database/bouw.py           # alles opnieuw bouwen
    python3 database/bouw.py --check   # faalt als de bestanden in de repo verouderd zijn
"""
import csv
import io
import json
import os
import re
import sqlite3
import sys

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)
DB = os.path.join(HIER, 'eisen.sqlite')
CSV = os.path.join(HIER, 'csv')
SITE_JS = os.path.join(REPO, 'site', 'js', 'eisendatabase.js')

sys.path.insert(0, os.path.join(REPO, 'seal-formule'))
sys.path.insert(0, os.path.join(REPO, 'contracten', 'generator'))


def lees(pad):
    with open(os.path.join(REPO, pad), encoding='utf-8') as f:
        return yaml.safe_load(f)


def bronhash(pad):
    import hashlib
    with open(os.path.join(REPO, pad), 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


SCHEMA = """
CREATE TABLE meta (sleutel TEXT PRIMARY KEY, waarde TEXT NOT NULL);
CREATE TABLE eisen (
  id TEXT PRIMARY KEY, volgorde INTEGER NOT NULL, soort TEXT, hoofdstuk TEXT, titel TEXT,
  niveau_vanaf INTEGER, niveau_tot INTEGER, vorm TEXT,
  wettelijk_altijd INTEGER, wettelijk_voorwaarde TEXT, wettelijk_voorwaardetekst TEXT, ondergrens TEXT,
  tekst TEXT, reden TEXT, bron TEXT, status TEXT,
  afvalreden_niveau TEXT, afvalreden_tender TEXT, verband TEXT, letop TEXT,
  grondslag TEXT, feiten TEXT, afweging TEXT, conclusie TEXT,
  openbare_bron INTEGER NOT NULL, bron_url TEXT,
  json TEXT NOT NULL);
CREATE TABLE eis_niveau (eis_id TEXT REFERENCES eisen(id), niveau INTEGER, PRIMARY KEY (eis_id, niveau));
CREATE TABLE eis_tendersoort (eis_id TEXT REFERENCES eisen(id), tendersoort_id TEXT, PRIMARY KEY (eis_id, tendersoort_id));
CREATE TABLE eis_datasoort (eis_id TEXT REFERENCES eisen(id), datasoort TEXT, PRIMARY KEY (eis_id, datasoort));
CREATE TABLE eis_svb (eis_id TEXT REFERENCES eisen(id), svb_id TEXT, PRIMARY KEY (eis_id, svb_id));
CREATE TABLE bronnen (id TEXT PRIMARY KEY, label TEXT, soort TEXT, openbaar INTEGER, url TEXT, url_status TEXT);
CREATE TABLE eis_bron (eis_id TEXT REFERENCES eisen(id), bron_id TEXT REFERENCES bronnen(id), citaat TEXT,
  herkomst TEXT, PRIMARY KEY (eis_id, bron_id, citaat));
CREATE TABLE tendersoorten (id TEXT PRIMARY KEY, label TEXT, groep TEXT, seal_standaard INTEGER,
  stap0 TEXT, formeel_kritiek INTEGER, b_score INTEGER, vervangtijd_band INTEGER, atlas TEXT, verzwaring INTEGER,
  k INTEGER, d INTEGER, seal_eis INTEGER, seal_streef INTEGER, redenen TEXT, onderbouwing TEXT);
CREATE TABLE tendersoort_gegevens (tendersoort_id TEXT REFERENCES tendersoorten(id), gegevens TEXT,
  PRIMARY KEY (tendersoort_id, gegevens));
CREATE TABLE gegevenssoorten (id TEXT PRIMARY KEY, d INTEGER, selectie_datasoort TEXT);
CREATE TABLE applicatiefamilies (id TEXT PRIMARY KEY, stap0 TEXT, vervangtijd_band INTEGER, atlas TEXT,
  k INTEGER, d INTEGER, seal_eis INTEGER, seal_streef INTEGER, redenen TEXT, onderbouwing TEXT);
CREATE TABLE scopes (id TEXT PRIMARY KEY, omschrijving TEXT);
CREATE TABLE organisaties (id TEXT PRIMARY KEY, naam TEXT, soort TEXT, kleur TEXT, kleur_status TEXT,
  lettertype_word TEXT, partij TEXT, plaats TEXT, voorwaarden_ict TEXT, voorwaarden_overig TEXT,
  voorwaarden_status TEXT, paraafregel INTEGER, json TEXT NOT NULL);
CREATE TABLE selectieregels (versie INTEGER, json TEXT NOT NULL);
CREATE VIEW eisen_per_niveau AS SELECT niveau, COUNT(*) AS aantal FROM eis_niveau GROUP BY niveau;
CREATE VIEW eisen_zonder_openbare_bron AS SELECT id, titel FROM eisen WHERE openbare_bron = 0;
"""

# gegevenssoort uit kd-per-soort.yaml -> datasoort in selectie.yaml (laagst passende)
GEGEVENS_NAAR_SELECTIE = {'openbaar': 'openbaar', 'wettelijk': 'openbaar', 'persoonsgegevens': 'persoonsgegevens',
                          'identificatienummer': 'identificatienummer', 'bijzonder': 'bijzonder',
                          'levensgevaar': 'bijzonder', 'staatsgeheim': 'bijzonder'}


def koppel_bronnen(eis, catalogus, aanvulling):
    """[(bron_id, citaat, herkomst)] uit de bronvermelding van de eis plus de aanvulling."""
    uit = []
    delen = [p.strip() for p in re.split(r';\s*', eis['bron'] or '') if p.strip()]
    for deel in delen:
        for b in catalogus:
            if any(re.search(p, deel) for p in b['patronen']):
                uit.append((b['id'], deel, 'eisen.yaml'))
                break
    for svb in eis.get('svb') or []:
        uit.append(('svb-atlas', svb, 'eisen.yaml (svb)'))
    for a in aanvulling.get(eis['id'], []):
        uit.append((a['bron'], a['citaat'], 'database/bronnen.yaml (aanvulling)'))
    gezien, res = set(), []
    for x in uit:
        if (x[0], x[1]) not in gezien:
            gezien.add((x[0], x[1]))
            res.append(x)
    return res


def bouw_db(pad=DB):
    eisen_doc = lees('contracten/regels/eisen.yaml')
    eisen = eisen_doc['eisen']
    selectie = lees('contracten/regels/selectie.yaml')
    kd = lees('seal-formule/kd-per-soort.yaml')
    bron_doc = lees('database/bronnen.yaml')
    org_doc = lees('database/organisaties.yaml')
    import matrix  # seal-formule/matrix.py
    import tenders  # contracten/generator/tenders.py

    catalogus = bron_doc['bronnen']
    openbaar = {b['id']: b.get('openbaar', True) for b in catalogus}
    herleidbaar = {b['id'] for b in catalogus if b.get('openbaar', True) and b['soort'] != 'concept'}
    url = {b['id']: b['url'] for b in catalogus}
    ids = {e['id'] for e in eisen}
    for i in bron_doc.get('aanvulling', {}):
        assert i in ids, 'aanvulling voor onbekende eis %s' % i

    if os.path.exists(pad):
        os.remove(pad)
    con = sqlite3.connect(pad)
    con.executescript(SCHEMA)
    meta = {'hash_eisen': bronhash('contracten/regels/eisen.yaml'), 'hash_selectie': bronhash('contracten/regels/selectie.yaml'),
            'peildatum': eisen_doc['peildatum'], 'disclaimer': eisen_doc['disclaimer'], 'schemaversie': '1',
            'licentie': 'Data CC BY 4.0; code EUPL-1.2 (zie LICENSE in de repo)',
            'bronbestanden': 'contracten/regels/eisen.yaml, contracten/regels/selectie.yaml, contracten/generator/tenders.py, '
                             'seal-formule/kd-per-soort.yaml, seal-formule/applicatiefamilies.yaml, database/bronnen.yaml, database/organisaties.yaml'}
    con.executemany('INSERT INTO meta VALUES (?,?)', sorted(meta.items()))
    con.executemany('INSERT INTO bronnen VALUES (?,?,?,?,?,?)',
                    [(b['id'], b['label'], b['soort'], int(b.get('openbaar', True)), b['url'], b.get('url_status', ''))
                     for b in catalogus])

    for n, e in enumerate(eisen):
        m = e.get('motivering') or {}
        w = e.get('wettelijk') or {}
        gekoppeld = koppel_bronnen(e, catalogus, bron_doc.get('aanvulling', {}))
        publiek = [g for g in gekoppeld if g[0] in herleidbaar]
        eerste_url = next((url[g[0]] for g in publiek if url.get(g[0])), '')
        con.execute('INSERT INTO eisen VALUES (%s)' % ','.join('?' * 27), (
            e['id'], n, e['soort'], e['hoofdstuk'], e['titel'], min(e['niveaus']), max(e['niveaus']), e.get('vorm'),
            int(bool(w.get('altijd'))), w.get('voorwaarde'), w.get('voorwaardetekst', ''), e.get('ondergrens', ''),
            '\n'.join(e.get('tekst') or []), e.get('reden'), e.get('bron'), e.get('status'),
            e.get('afvalreden_niveau'), e.get('afvalreden_tender'), e.get('verband'), e.get('letop'),
            m.get('grondslag'), m.get('feiten'), m.get('afweging'), m.get('conclusie'),
            int(bool(publiek)), eerste_url, json.dumps(e, ensure_ascii=False, sort_keys=True)))
        con.executemany('INSERT INTO eis_niveau VALUES (?,?)', [(e['id'], x) for x in e['niveaus']])
        con.executemany('INSERT INTO eis_tendersoort VALUES (?,?)', [(e['id'], x) for x in (e.get('tendersoorten') or [])])
        con.executemany('INSERT INTO eis_datasoort VALUES (?,?)', [(e['id'], x) for x in (e.get('datasoorten') or [])])
        con.executemany('INSERT INTO eis_svb VALUES (?,?)', [(e['id'], x) for x in (e.get('svb') or [])])
        con.executemany('INSERT INTO eis_bron VALUES (?,?,?,?)', [(e['id'],) + g for g in gekoppeld])

    soorten = kd['soorten']
    for t in tenders.TENDERSOORTEN:
        s = soorten.get(t['id'])
        if s:
            k = matrix.k_uit_toets(s['stap0'], {'B3': s['b']}, s['vervangtijd_band'], s.get('formeel', False))
            r = matrix.seal(k, s['d'], s.get('atlas'), 1, None, s.get('verzwaring', False), s['vervangtijd_band'])
            rij = (s['stap0'], int(s.get('formeel', False)), s['b'], s['vervangtijd_band'], s.get('atlas'),
                   int(s.get('verzwaring', False)), k, s['d'], r['eis'], r['streef'], ' '.join(r['redenen']), s.get('onderbouwing'))
        else:
            rij = (None,) * 12
        con.execute('INSERT INTO tendersoorten VALUES (%s)' % ','.join('?' * 16), (t['id'], t['label'], t['groep'], t['seal']) + rij)
        con.executemany('INSERT INTO tendersoort_gegevens VALUES (?,?)', [(t['id'], g) for g in sorted(set(t['datasoorten']))])
    con.executemany('INSERT INTO gegevenssoorten VALUES (?,?,?)',
                    [(g, d, GEGEVENS_NAAR_SELECTIE[g]) for g, d in kd['d_per_gegevenssoort'].items()])
    for naam in sorted(matrix.FAMILIES['families']):
        f = matrix.familie(naam)
        fam = matrix.FAMILIES['families'][naam]
        con.execute('INSERT INTO applicatiefamilies VALUES (?,?,?,?,?,?,?,?,?,?)',
                    (naam, fam['stap0'], fam['vervangtijd_band'], f['atlas'], f['K'], f['D'], f['eis'], f['streef'],
                     ' '.join(f['redenen']), f['onderbouwing']))
    con.executemany('INSERT INTO scopes VALUES (?,?)', [(k, v['omschrijving']) for k, v in selectie['scopes'].items()])
    for oid, o in org_doc['organisaties'].items():
        con.execute('INSERT INTO organisaties VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', (
            oid, o['naam'], o['soort'], o['kleur']['hex'], o['kleur']['status'], o['lettertype']['word'], o['partij'],
            o['plaats'], o['voorwaarden']['ict'], o['voorwaarden']['overig'], o['voorwaarden']['status'],
            int(o.get('paraafregel', False)), json.dumps(o, ensure_ascii=False, sort_keys=True)))
    con.execute('INSERT INTO selectieregels VALUES (?,?)', (selectie.get('versie'), json.dumps(selectie, ensure_ascii=False, sort_keys=True)))
    con.commit()
    return con


TABELLEN = ['eisen', 'eis_niveau', 'eis_tendersoort', 'eis_datasoort', 'eis_svb', 'bronnen', 'eis_bron',
            'tendersoorten', 'tendersoort_gegevens', 'gegevenssoorten', 'applicatiefamilies', 'scopes', 'organisaties']


def csv_teksten(con):
    uit = {}
    for t in TABELLEN:
        cur = con.execute('SELECT * FROM %s ORDER BY 1' % t)
        kol = [c[0] for c in cur.description if c[0] != 'json']
        buf = io.StringIO()
        w = csv.writer(buf, lineterminator='\n')
        w.writerow(kol)
        for rij in cur:
            w.writerow([v for c, v in zip([c[0] for c in cur.description], rij) if c != 'json'])
        uit[t + '.csv'] = buf.getvalue()
    return uit


def site_js(con):
    """Compacte export voor de site: metadata per eis (geen volledige teksten; die staan al in selectieregels.js)."""
    q = lambda s: [dict(zip([c[0] for c in cur.description], r)) for cur in [con.execute(s)] for r in cur]
    bronnen_per_eis = {}
    for r in con.execute('SELECT eb.eis_id, eb.bron_id, eb.citaat FROM eis_bron eb JOIN bronnen b ON b.id = eb.bron_id '
                         'WHERE b.openbaar = 1 ORDER BY eb.eis_id, eb.rowid'):
        bronnen_per_eis.setdefault(r[0], []).append({'bron': r[1], 'citaat': r[2]})
    data = {
        'meta': dict(con.execute('SELECT sleutel, waarde FROM meta')),
        'eisen': [dict(e, bronnen=bronnen_per_eis.get(e['id'], [])) for e in q(
            'SELECT id, titel, hoofdstuk, niveau_vanaf, niveau_tot, openbare_bron, bron_url FROM eisen ORDER BY volgorde')],
        'bronnen': q('SELECT id, label, soort, openbaar, url, url_status FROM bronnen ORDER BY id'),
        'tendersoorten': q('SELECT id, label, groep, k, d, seal_eis, seal_streef, redenen FROM tendersoorten ORDER BY id'),
        'gegevenssoorten': q('SELECT * FROM gegevenssoorten ORDER BY d, id'),
        'applicatiefamilies': q('SELECT id, k, d, seal_eis, seal_streef, onderbouwing FROM applicatiefamilies ORDER BY id'),
        'organisaties': [json.loads(r[0]) | {'id': r[1]} for r in con.execute('SELECT json, id FROM organisaties ORDER BY id')],
    }
    return ('// Gegenereerd door database/bouw.py uit de eisendatabase. Niet met de hand wijzigen.\n'
            '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.eisendatabase = '
            + json.dumps(data, ensure_ascii=False, sort_keys=True) + ';\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n')


def huisstijlen_json(con):
    """Huisstijlen in de vorm van HUISSTIJL in demo/js/eisenrapport.js (sleutel = naam zonder 'Gemeente')."""
    uit = {}
    for (js,) in con.execute('SELECT json FROM organisaties ORDER BY id'):
        o = json.loads(js)
        sleutel = o['naam'].replace('Gemeente ', '').replace(' (ministerie)', '')
        m = re.search(r'zetelende te (.+?), te dezen', o['partij']) or re.search(r'gevestigd te (.+?), te dezen', o['partij'])
        uit[sleutel] = {'kleur': o['kleur']['hex'], 'kleur2': o['kleur'].get('hex2', o['kleur']['hex']), 'font': o['lettertype']['word'],
                        'web': ', '.join(dict.fromkeys([o['lettertype']['word'], 'Arial', 'sans-serif'])), 'adres': m.group(1) if m else o['plaats'],
                        'vertegenwoordiger': o['partij'], 'voorwaarden': 'ICT: %s. Overig: %s.' % (o['voorwaarden']['ict'], o['voorwaarden']['overig']),
                        'status': {'kleur': o['kleur']['status'], 'voorwaarden': o['voorwaarden']['status']},
                        'bronnen': [b['url'] for b in o['bronnen']]}
    return json.dumps(uit, ensure_ascii=False, indent=2, sort_keys=True) + '\n'


def uitvoer(con):
    res = {os.path.join(CSV, k): v for k, v in csv_teksten(con).items()}
    res[os.path.join(HIER, 'huisstijlen.json')] = huisstijlen_json(con)
    res[SITE_JS] = site_js(con)
    return res


def main():
    check = '--check' in sys.argv
    if check:
        tmp = DB + '.check'
        con = bouw_db(tmp)
        oud = []
        for p, inhoud in uitvoer(con).items():
            if not os.path.exists(p) or open(p, encoding='utf-8').read() != inhoud:
                oud.append(os.path.relpath(p, REPO))
        con.close(); os.remove(tmp)
        if oud:
            print('Verouderd, draai python3 database/bouw.py:', ', '.join(oud)); sys.exit(1)
        print('Database-export is actueel.'); return
    con = bouw_db()
    os.makedirs(CSV, exist_ok=True)
    for p, inhoud in uitvoer(con).items():
        with open(p, 'w', encoding='utf-8') as f:
            f.write(inhoud)
    n = con.execute('SELECT COUNT(*) FROM eisen').fetchone()[0]
    z = con.execute('SELECT COUNT(*) FROM eisen_zonder_openbare_bron').fetchone()[0]
    print('%d eisen, %d zonder openbare bron, %d tendersoorten, %d organisaties -> %s' % (
        n, z, con.execute('SELECT COUNT(*) FROM tendersoorten').fetchone()[0],
        con.execute('SELECT COUNT(*) FROM organisaties').fetchone()[0], os.path.relpath(DB, REPO)))
    con.close()


if __name__ == '__main__':
    main()
