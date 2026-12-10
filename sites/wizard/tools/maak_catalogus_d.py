# -*- coding: utf-8 -*-
"""Bouw sites/wizard/js/catalogus-d.js (CS.catalogusD): de D-klasse (1 tot en met 4) per catalogus-item.
Vaste regel, geen taalmodel: de soort van het item (openbaar, wettelijk, persoonsgegevens, bijzonder, staatsgeheim)
geeft de D uit `d_per_gegevenssoort` in seal-formule/kd-per-soort.yaml. Een BSN is een identificatienummer (D3).
Heeft een item een andere soort dan in die tabel, dan stopt de tool: er wordt niets geraden.

    python3 sites/wizard/tools/maak_catalogus_d.py [--uit pad]
Vereist node (leest de catalogusbestanden in sites/wizard/js).
"""
import argparse
import json
import os
import re
import subprocess

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
JS = os.path.join(REPO, 'sites', 'wizard', 'js')
UIT = os.path.join(JS, 'catalogus-d.js')
KD = os.path.join(REPO, 'seal-formule', 'kd-per-soort.yaml')
CATALOGI = ('catalogus-algemeen.js', 'catalogus-gemeente.js', 'catalogus-rijk.js')
IDENTIFICATIENUMMER = re.compile(r'\bBSN\b|burgerservicenummer|sofi-?nummer', re.I)

_NODE = """const fs=require('fs'),vm=require('vm');const c={};c.self=c;c.CS={};vm.createContext(c);
for(const n of process.argv.slice(1))vm.runInContext(fs.readFileSync(n,'utf8'),c);
process.stdout.write(JSON.stringify(c.CS.catalogus.items.map(x=>({id:x.id,label:x.label,soort:x.soort}))));"""


def laad_items(js_map=JS):
    uit = subprocess.run(['node', '-e', _NODE] + [os.path.join(js_map, n) for n in CATALOGI], check=True, capture_output=True, text=True)
    return json.loads(uit.stdout)


def d_klasse(item, d_per_soort):
    if IDENTIFICATIENUMMER.search(item['label']) and 'identificatienummer' in d_per_soort:
        return d_per_soort['identificatienummer']
    if item['soort'] not in d_per_soort:
        raise ValueError('Catalogus-item %s heeft een onbekende soort: %r.' % (item['id'], item['soort']))
    return d_per_soort[item['soort']]


def bouw(items, d_per_soort):
    return {'versie': 1, 'bron': 'seal-formule/kd-per-soort.yaml (d_per_gegevenssoort)', 'demo': False,
            'items': {i['id']: d_klasse(i, d_per_soort) for i in items}}


def js(doc):
    return ('// Gegenereerd door sites/wizard/tools/maak_catalogus_d.py. Niet met de hand wijzigen.\n'
            '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.catalogusD = %s;\n'
            "})(typeof self !== 'undefined' ? self : this);\n" % json.dumps(doc, ensure_ascii=False, separators=(',', ':')))


def schrijf(uit=UIT):
    with open(KD, encoding='utf-8') as f:
        d = yaml.safe_load(f)['d_per_gegevenssoort']
    doc = bouw(laad_items(), d)
    with open(uit, 'w', encoding='utf-8') as f:
        f.write(js(doc))
    return doc


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--uit', default=UIT)
    doc = schrijf(p.parse_args().uit)
    print('D-klasse bepaald voor %d catalogus-items.' % len(doc['items']))
