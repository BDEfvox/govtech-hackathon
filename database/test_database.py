# -*- coding: utf-8 -*-
"""Tests voor de eisendatabase. Draai: python3 -m pytest database -q"""
import importlib.util
import json
import os
import sqlite3
import subprocess
import sys

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(REPO, 'contracten', 'regels'))
import selecteer  # noqa: E402

DB = os.path.join(HIER, 'eisen.sqlite')


def con():
    return sqlite3.connect(DB)


def yaml_eisen():
    return yaml.safe_load(open(os.path.join(REPO, 'contracten/regels/eisen.yaml'), encoding='utf-8'))['eisen']


def test_export_actueel():
    r = subprocess.run([sys.executable, os.path.join(HIER, 'bouw.py'), '--check'], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


def test_alle_eisen_en_identiek_aan_yaml():
    y = yaml_eisen()
    d = [json.loads(r[0]) for r in con().execute('SELECT json FROM eisen ORDER BY volgorde')]
    assert len(d) == len(y) == 147
    assert d == y


def test_aantallen_per_niveau():
    rijen = dict(con().execute('SELECT * FROM eisen_per_niveau'))
    assert rijen == {0: 38, 1: 78, 2: 101, 3: 116, 4: 113}


def test_elke_eis_heeft_openbare_bron_met_url():
    c = con()
    assert c.execute('SELECT COUNT(*) FROM eisen_zonder_openbare_bron').fetchone()[0] == 0
    zonder_url = c.execute("SELECT id FROM eisen WHERE bron_url IS NULL OR bron_url = ''").fetchall()
    assert zonder_url == []


def test_redteam_telt_niet_als_openbaar():
    c = con()
    assert c.execute("SELECT openbaar FROM bronnen WHERE id='redteam'").fetchone()[0] == 0
    # een eis met alleen redteam + svb zou openbare_bron = 0 krijgen; controleer dat de regel zo is gebouwd
    # op pad laden: er staan ook een bouw.py in de root en in sites/wizard/, 'import bouw' pakt dan de verkeerde
    spec = importlib.util.spec_from_file_location('database_bouw', os.path.join(HIER, 'bouw.py'))
    bouw = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bouw)
    cat = yaml.safe_load(open(os.path.join(HIER, 'bronnen.yaml'), encoding='utf-8'))['bronnen']
    g = bouw.koppel_bronnen({'id': 'x', 'bron': 'redteam 9 dec 2026', 'svb': ['SVB-A-DS-01']}, cat, {})
    assert {b for b, _, _ in g} == {'redteam', 'svb-atlas'}


def test_alle_bronverwijzingen_bestaan():
    c = con()
    los = c.execute('SELECT DISTINCT bron_id FROM eis_bron WHERE bron_id NOT IN (SELECT id FROM bronnen)').fetchall()
    assert los == []


def test_tendersoorten_hebben_k_d_en_seal():
    c = con()
    assert c.execute('SELECT COUNT(*) FROM tendersoorten').fetchone()[0] == 107
    assert c.execute('SELECT COUNT(*) FROM tendersoorten WHERE k IS NULL OR d IS NULL OR seal_eis < 2').fetchone()[0] == 0
    for k, d, s in c.execute('SELECT k, d, seal_eis FROM tendersoorten'):
        assert 1 <= k <= 4 and 1 <= d <= 4 and 2 <= s <= 4


def test_gegevenssoorten_d_tabel():
    d = dict(con().execute('SELECT id, d FROM gegevenssoorten'))
    assert d['openbaar'] == 1 and d['bijzonder'] == 3 and d['staatsgeheim'] == 4


def test_organisaties_met_bron_en_demo():
    org = yaml.safe_load(open(os.path.join(HIER, 'organisaties.yaml'), encoding='utf-8'))
    assert 'DEMO' in org['demo_markering']
    for oid, o in org['organisaties'].items():
        assert o['bronnen'], oid
        assert all(b['url'].startswith('https://') for b in o['bronnen']), oid
        assert len(o['kleur']['hex']) == 6 and o['kleur']['status'] in ('bevestigd', 'aanname'), oid
    assert {'gemeente-den-haag', 'gemeente-amsterdam', 'gemeente-purmerend', 'rijksoverheid'} <= set(org['organisaties'])


def test_selecteer_leest_database_en_gelijk_aan_yaml():
    selecteer._cache.clear()
    e_db, r_db = selecteer.laad()
    assert selecteer._cache['bron'] == 'database'
    selecteer._cache.clear()
    e_y, r_y = selecteer.laad('yaml')
    assert selecteer._cache['bron'] == 'yaml'
    selecteer._cache.clear()
    assert e_db == e_y and r_db == r_y
    scope = {'omvang': ['saas'], 'schaal': {'applicaties': 1, 'organisaties': 1}, 'datasoorten': ['persoonsgegevens'],
             'gebruikers_natuurlijke_personen': True, 'toegang_leverancier': 'geen', 'veldgroepen': ['naam'], 'voorwaarden': {}}
    a = selecteer.selecteer(3, 'ict-saas', scope)
    selecteer._cache.clear(); selecteer.laad('yaml')
    b = selecteer.selecteer(3, 'ict-saas', scope)
    selecteer._cache.clear()
    assert a == b


def test_site_export_leesbaar():
    js = open(os.path.join(REPO, 'sites/wizard/js/eisendatabase.js'), encoding='utf-8').read()
    data = json.loads(js.split('CS.eisendatabase = ', 1)[1].rsplit(';\n})', 1)[0])
    assert len(data['eisen']) == 147 and all(e['bronnen'] for e in data['eisen'])
    assert len(data['organisaties']) >= 4
