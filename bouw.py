#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Eén deterministisch bouwcommando voor de hele repository.

    python3 bouw.py                 # draait in afhankelijkheidsvolgorde de stappen waarvan iets veranderd is
    python3 bouw.py --alles         # draait alle stappen
    python3 bouw.py --controleer    # draait alle stappen en faalt bij wijzigingen in gevolgde bestanden
    python3 bouw.py --stap <naam>   # draait één stap (ook alleen bij wijzigingen; met --alles altijd)

Een stap wordt overgeslagen als zijn invoer (zie AFHANKELIJKHEDEN) en dit script sinds de laatste geslaagde
run niet veranderd zijn en zijn uitvoer er nog precies zo staat. De hashes staan in .bouwcache.json (niet in git).

Stappen die niet van elkaar afhangen draaien tegelijk. Werkt vanuit elke werkmap. Schrijft één regel per stap.
"""
import argparse
import hashlib
import io
import json
import os
import platform
import sqlite3
import subprocess
import sys
import threading
import zipfile
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from importlib import metadata
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OFFICE_EXT = {'.docx', '.xlsx'}
CACHE = ROOT / '.bouwcache.json'
PAKKETTEN = ('PyYAML', 'python-docx', 'openpyxl', 'lxml')

# Per stap: de invoer (alles wat de stap leest, inclusief de scripts zelf) en de uitvoer, als globpatronen vanaf de
# reporoot. Leest een stap een nieuw bestand, zet het er dan hier bij; te veel invoer kost alleen een extra run, te
# weinig geeft een verouderde uitvoer. 'node': de versie van Node telt mee. 'omgeving': variabelen die de invoer
# verleggen; staat er een gezet, dan draait de stap altijd. 'na': stappen die eerst klaar moeten zijn, omdat deze stap
# hun uitvoer leest; de andere stappen draaien tegelijk.
AFHANKELIJKHEDEN = {
    'database': {
        'invoer': ['database/bouw.py', 'database/bronnen.yaml', 'database/organisaties.yaml',
                   'contracten/regels/eisen.yaml', 'contracten/regels/selectie.yaml',
                   'contracten/generator/bron/tendersoorten.yaml', 'seal-formule/*.py', 'seal-formule/*.yaml'],
        'uitvoer': ['database/eisen.sqlite', 'database/csv/*.csv', 'sites/wizard/js/eisendatabase.js'],
    },
    # eisen, casussen en selectie lezen via selecteer.py uit de database en wachten dus tot die af is
    'eisen': {
        'na': ['database'],
        'invoer': ['contracten/generator/maak.py', 'contracten/generator/bron/*.yaml', 'contracten/regels/eisen.yaml',
                   'contracten/regels/selecteer.py', 'contracten/regels/selectie.yaml', 'database/organisaties.yaml',
                   'database/eisen.sqlite', 'contracten/regels/eisen-kantoor.yaml'],
        'uitvoer': ['contracten/organisaties/*.docx', 'contracten/sjablonen/**/*.docx', 'contracten/sjablonen/*.xlsx', 'sites/wizard/js/sjabloon-teksten.js',
                    'sites/wizard/js/tendersoorten.js'],
        'omgeving': ['SVB_YAML'],
    },
    'invoer': {
        'invoer': ['contracten/regels/maak_invoer.py', 'contracten/generator/bron/tendersoorten.yaml'],
        'uitvoer': ['contracten/regels/invoer-per-tendersoort.yaml'],
    },
    'casussen': {
        'na': ['database'],
        'invoer': ['database/eisen.sqlite', 'contracten/regels/maak_casussen.py', 'contracten/regels/selecteer.py',
                   'contracten/regels/exporteer.py', 'contracten/regels/casussen.yaml',
                   'contracten/regels/eisen.yaml', 'contracten/regels/selectie.yaml',
                   'contracten/regels/eisen-kantoor.yaml'],
        'uitvoer': ['contracten/casussen/*.md', 'contracten/casussen/*.docx'],
    },
    'gezamenlijk': {
        'na': ['database'],
        'invoer': ['gezamenlijk/bundel.py', 'gezamenlijk/regels.yaml', 'gezamenlijk/voorbeelden/*.yaml',
                   'seal-formule/*.py', 'seal-formule/*.yaml', 'database/eisen.sqlite', 'contracten/regels/selecteer.py',
                   'contracten/regels/eisen.yaml', 'contracten/regels/selectie.yaml',
                   'contracten/regels/eisen-kantoor.yaml'],
        'uitvoer': ['gezamenlijk/uitvoer/*.md'],
    },
    'koppeltabel': {
        'invoer': ['wetwacht/__init__.py', 'wetwacht/koppeltabel.py', 'contracten/regels/eisen.yaml'],
        'uitvoer': ['wetwacht/koppeltabel.yaml'],
    },
    'vergelijkbare_tenders': {
        'invoer': ['sites/wizard/tools/genereer.py', 'onderzoek/tenders-ingedeeld.xlsx'],
        'uitvoer': ['sites/wizard/js/vergelijkbare-tenders.js'],
    },
    'sitebestanden': {
        'na': ['invoer', 'koppeltabel'],
        'invoer': ['sites/wizard/tools/genereer.py', 'sites/wizard/tools/maak_bijlagen.mjs',
                   'contracten/regels/invoer-per-tendersoort.yaml', 'contracten/regels/eisen.yaml',
                   'contracten/regels/selectie.yaml', 'seal-formule/*.yaml', 'wetwacht/*.py', 'wetwacht/*.yaml', 'wetwacht/data/**/*', 'wetwacht/demo/data/**/*',
                   'systeem/package.json', 'systeem/src/landingszones.js', 'systeem/data/landingszones.json',
                   'levensvatbaarheid/regels.json', 'sites/wizard/tools/maak_catalogus_d.py', 'sites/wizard/tools/maak_eisenstatus.py',
                   'sites/wizard/js/catalogus-algemeen.js', 'sites/wizard/js/catalogus-gemeente.js', 'sites/wizard/js/catalogus-rijk.js',
                   'contracten/regels/goedkeuring.yaml', 'contracten/regels/eisen-kantoor.yaml',
                   'contracten/regels/selecteer.py', 'contracten/regels/smart.py'],
        'uitvoer': ['sites/wizard/js/tenderinvoer.js', 'sites/wizard/js/selectieregels.js',
                    'sites/wizard/js/matrix-regels.js', 'sites/wizard/js/kantoor-status.js',
                    'sites/wizard/js/bijlagen-data.js', 'sites/wizard/js/catalogus-d.js', 'sites/wizard/js/eisen-status.js',
                    'sites/wizard/js/wetwacht-voorstellen.js'],
        'node': True,
        'omgeving': ['WETWACHT_DATA'],
    },
    'selectie': {
        'na': ['database'],
        'invoer': ['database/eisen.sqlite', 'systeem/scripts/bouw_selectie.py', 'systeem/casussen/*.json', 'contracten/regels/selecteer.py',
                   'contracten/regels/eisen.yaml', 'contracten/regels/selectie.yaml',
                   'contracten/regels/eisen-kantoor.yaml'],
        'uitvoer': ['systeem/data/clausules.json', 'systeem/data/selectie-*.json'],
    },
    'landingszones': {
        'invoer': ['systeem/scripts/landingszones-overzicht.mjs', 'systeem/package.json',
                   'systeem/src/landingszones.js', 'systeem/data/landingszones.json'],
        'uitvoer': ['docs/landingszones.md'],
        'node': True,
    },
    'kern': {
        'invoer': ['kern/bouw_bundel.py', 'kern/bundel.mjs', 'kern/*.js', 'kern/export/*.js', 'kern/gegevens/*.yaml',
                   'seal-formule/*.yaml', 'seal-formule/matrix.py', 'contracten/regels/eisen.yaml',
                   'contracten/regels/selectie.yaml', 'contracten/regels/casussen.yaml',
                   'contracten/generator/bron/tendersoorten.yaml', 'contracten/generator/bron/sjabloon.yaml'],
        'uitvoer': ['kern/gegevens/bundel.js', 'kern/dist/kern.js'],
        'node': True,
    },
    'site': {
        'na': ['eisen', 'vergelijkbare_tenders', 'sitebestanden'],
        'invoer': ['sites/wizard/bouw.py', 'sites/wizard/*.html', 'sites/wizard/**/*.css', 'sites/wizard/js/**/*.js', 'sites/wizard/lettertypen/**/*'],
        'uitvoer': ['sites/wizard/dist/ambtenaar.html', 'sites/wizard/dist/index.html'],
    },
}


def _draai(cmd, cwd=ROOT):
    res = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True)
    if res.returncode != 0:
        if res.stdout:
            sys.stderr.write(res.stdout)
        if res.stderr:
            sys.stderr.write(res.stderr)
        raise SystemExit(res.returncode)
    return res.stdout.strip()


def _snapshot_office(doelmap):
    return {
        p: p.read_bytes()
        for p in sorted(doelmap.rglob('*'))
        if p.is_file() and p.suffix in OFFICE_EXT
    }


def _zip_gelijk_zonder_core(oud_bytes, nieuw_bytes):
    with zipfile.ZipFile(io.BytesIO(oud_bytes)) as za, zipfile.ZipFile(io.BytesIO(nieuw_bytes)) as zb:
        leden_a, leden_b = set(za.namelist()), set(zb.namelist())
        if leden_a != leden_b:
            return False
        for naam in leden_a:
            if naam == 'docProps/core.xml':
                continue
            if za.read(naam) != zb.read(naam):
                return False
    return True


def _herstel_ongewijzigde_office(vooraf):
    """Herstel docx/xlsx-bestanden die inhoudelijk gelijk zijn (alleen docProps/core.xml of zip-tijdstempel verschilt)."""
    hersteld = 0
    for pad, oud_bytes in vooraf.items():
        if not pad.exists():
            continue
        nieuw_bytes = pad.read_bytes()
        if nieuw_bytes == oud_bytes:
            continue
        if _zip_gelijk_zonder_core(oud_bytes, nieuw_bytes):
            pad.write_bytes(oud_bytes)
            hersteld += 1
    return hersteld


# --- overslaan van ongewijzigde stappen ---

def _hashes(patronen):
    """{pad vanaf de reporoot: sha256 van de inhoud} voor alle bestanden die onder de patronen vallen."""
    paden = set()
    for patroon in patronen:
        for p in ROOT.glob(patroon):
            if p.is_file() and p.name != '.DS_Store' and '__pycache__' not in p.parts and 'node_modules' not in p.parts:
                paden.add(p)
    return {p.relative_to(ROOT).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(paden)}


@lru_cache(maxsize=None)
def _node_versie():
    return subprocess.run(['node', '--version'], capture_output=True, text=True, check=True).stdout.strip()


def _versie(pakket):
    try:
        return metadata.version(pakket)
    except metadata.PackageNotFoundError:
        return None


def _vingerafdruk(naam):
    """Eén hash over alles wat de uitkomst van een stap bepaalt: dit script, de versies en de invoerbestanden."""
    spec = AFHANKELIJKHEDEN[naam]
    alles = {
        'bouw': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        'python': [sys.executable, platform.python_version()],
        'pakketten': [_versie(p) for p in PAKKETTEN],
        'node': _node_versie() if spec.get('node') else None,
        'invoer': _hashes(spec['invoer']),
    }
    return hashlib.sha256(json.dumps(alles, sort_keys=True).encode('utf-8')).hexdigest()


def _lees_cache():
    try:
        cache = json.loads(CACHE.read_text(encoding='utf-8'))
        return cache if isinstance(cache, dict) else {}
    except (OSError, ValueError):
        return {}


def _bewaar_cache(cache):
    tijdelijk = CACHE.with_name(CACHE.name + '.tmp')
    tijdelijk.write_text(json.dumps(cache, indent=1, sort_keys=True) + '\n', encoding='utf-8')
    os.replace(tijdelijk, CACHE)


def _is_actueel(vorige, vingerafdruk):
    if not isinstance(vorige, dict) or vorige.get('invoer') != vingerafdruk or not vorige.get('uitvoer'):
        return False
    for pad, oude_hash in vorige['uitvoer'].items():
        bestand = ROOT / pad
        if not bestand.is_file() or hashlib.sha256(bestand.read_bytes()).hexdigest() != oude_hash:
            return False
    return True


_CACHE_SLOT = threading.Lock()


def draai_stap(naam, fn, cache, alles):
    """Draai de stap, of sla hem over als er niets veranderd is. Geeft de regel voor op het scherm."""
    spec = AFHANKELIJKHEDEN[naam]
    verlegd = any(os.environ.get(v) for v in spec.get('omgeving', []))
    vingerafdruk = _vingerafdruk(naam)  # vóór de run: wijzigt de invoer tijdens de run, dan draait de stap weer
    vorige = cache.get(naam)
    if not alles and not verlegd and _is_actueel(vorige, vingerafdruk):
        return 'overgeslagen (ongewijzigd)'
    with _CACHE_SLOT:
        if cache.pop(naam, None) is not None:
            _bewaar_cache(cache)  # een mislukte of afgebroken run mag nooit als geslaagd blijven staan
    melding = fn()
    if not verlegd and all(_hashes([patroon]) for patroon in spec['uitvoer']):
        uitvoer = _hashes(spec['uitvoer'])
        with _CACHE_SLOT:
            cache[naam] = {'invoer': vingerafdruk, 'uitvoer': uitvoer}
            _bewaar_cache(cache)
    return melding


def draai_stappen(keuze, cache, alles):
    """Draai de gekozen stappen, tegelijk waar dat kan, en schrijf de regels in de vaste volgorde.

    Een stap wacht op de stappen onder 'na'; mislukt een daarvan, dan draait hij niet.
    """
    taken = {}

    def taak(naam, fn):
        for voorganger in AFHANKELIJKHEDEN[naam].get('na', []):
            if voorganger in taken:
                taken[voorganger].result()
        return draai_stap(naam, fn, cache, alles)

    with ThreadPoolExecutor(max_workers=len(keuze)) as pool:
        for naam, fn in keuze:  # STAPPEN staat in afhankelijkheidsvolgorde: voorgangers zijn al ingediend
            taken[naam] = pool.submit(taak, naam, fn)
        for idx, (naam, _) in enumerate(keuze, 1):
            print(f'[{idx}/{len(keuze)}] {naam}: {taken[naam].result()}', flush=True)


# --- generator-aanroep (één gemarkeerde plek voor het CLI-contract van contracten/generator/maak.py) ---

def _roep_contracten_generator_aan():
    return _draai([sys.executable, str(ROOT / 'contracten' / 'generator' / 'maak.py')], cwd=ROOT)


# --- bouwstappen in afhankelijkheidsvolgorde ---

def _sqlite_inhoud(pad):
    con = sqlite3.connect(str(pad))
    try:
        return list(con.iterdump())
    finally:
        con.close()


def stap_database():
    pad = ROOT / 'database' / 'eisen.sqlite'
    vooraf = pad.read_bytes() if pad.exists() else None
    oude_inhoud = _sqlite_inhoud(pad) if vooraf else None
    uit = _draai([sys.executable, str(ROOT / 'database' / 'bouw.py')])
    # een andere SQLite-versie geeft andere bytes bij dezelfde inhoud: dan blijft het bestaande bestand staan
    if vooraf and oude_inhoud == _sqlite_inhoud(pad):
        pad.write_bytes(vooraf)
    return uit.splitlines()[-1] if uit else 'database/eisen.sqlite gebouwd'


def stap_eisen():
    vooraf = _snapshot_office(ROOT / 'contracten' / 'sjablonen')
    vooraf.update(_snapshot_office(ROOT / 'contracten' / 'organisaties'))
    _roep_contracten_generator_aan()
    hersteld = _herstel_ongewijzigde_office(vooraf)
    return f'eisenbibliotheek en sjablonen bijgewerkt ({hersteld} ongewijzigde docx/xlsx hersteld)'


def stap_invoer():
    uit = _draai([sys.executable, str(ROOT / 'contracten' / 'regels' / 'maak_invoer.py')])
    return uit.splitlines()[-1] if uit else 'invoer-per-tendersoort.yaml bijgewerkt'


def stap_casussen():
    vooraf = _snapshot_office(ROOT / 'contracten' / 'casussen')
    uit = _draai([sys.executable, str(ROOT / 'contracten' / 'regels' / 'maak_casussen.py')])
    hersteld = _herstel_ongewijzigde_office(vooraf)
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} casussen bijgewerkt ({hersteld} ongewijzigde docx hersteld)'


def stap_gezamenlijk():
    uit = _draai([sys.executable, str(ROOT / 'gezamenlijk' / 'bundel.py')])
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} voorbeelden bijgewerkt in gezamenlijk/uitvoer/'


def stap_koppeltabel():
    uit = _draai([sys.executable, '-m', 'wetwacht.koppeltabel'])
    return uit.splitlines()[-1] if uit else 'wetwacht/koppeltabel.yaml bijgewerkt'


def stap_vergelijkbare_tenders():
    # eigen stap: het inlezen van het Excel-bestand is traag en de uitkomst hangt alleen daarvan af
    _draai([sys.executable, str(ROOT / 'sites' / 'wizard' / 'tools' / 'genereer.py'), '--alleen', 'vergelijkbare_tenders'])
    return 'sites/wizard/js/vergelijkbare-tenders.js bijgewerkt'


def stap_sitebestanden():
    uit = _draai([sys.executable, str(ROOT / 'sites' / 'wizard' / 'tools' / 'genereer.py'), '--zonder', 'vergelijkbare_tenders'])
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} sitebestanden bijgewerkt in sites/wizard/js/'


def stap_selectie():
    uit = _draai([sys.executable, str(ROOT / 'systeem' / 'scripts' / 'bouw_selectie.py')])
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} selectiebestanden bijgewerkt in systeem/data/'


def stap_landingszones():
    uit = _draai(['node', str(ROOT / 'systeem' / 'scripts' / 'landingszones-overzicht.mjs')])
    return uit.splitlines()[-1] if uit else 'docs/landingszones.md bijgewerkt'


def stap_site():
    uit = _draai([sys.executable, str(ROOT / 'sites' / 'wizard' / 'bouw.py'), '--zonder-genereren'])
    return uit.splitlines()[-1] if uit else 'sites/wizard/dist/ gebouwd'


def stap_kern():
    uit = _draai([sys.executable, str(ROOT / 'kern' / 'bouw_bundel.py')])
    _draai(['node', str(ROOT / 'kern' / 'bundel.mjs')])
    return uit.splitlines()[-1] + '; kern/dist/kern.js bijgewerkt'


STAPPEN = [
    ('database', stap_database),
    ('eisen', stap_eisen),
    ('invoer', stap_invoer),
    ('casussen', stap_casussen),
    ('gezamenlijk', stap_gezamenlijk),
    ('koppeltabel', stap_koppeltabel),
    ('vergelijkbare_tenders', stap_vergelijkbare_tenders),
    ('sitebestanden', stap_sitebestanden),
    ('selectie', stap_selectie),
    ('landingszones', stap_landingszones),
    ('site', stap_site),
    ('kern', stap_kern),
]


def controleer_git():
    res = subprocess.run(
        ['git', 'status', '--porcelain', '--untracked-files=no'],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    regels = [r for r in res.stdout.splitlines() if r.strip()]
    if regels:
        print('FOUT: gevolgde bestanden zijn gewijzigd na het bouwen:', file=sys.stderr)
        for r in regels:
            print('  ' + r, file=sys.stderr)
        return 1
    print('controleer: ok (geen wijzigingen in gevolgde bestanden)')
    return 0


def main(argv=None):
    namen = [naam for naam, _ in STAPPEN]
    p = argparse.ArgumentParser(description='Bouw alle gegenereerde bestanden van de repository in volgorde.')
    p.add_argument('--stap', choices=namen, help='Draai alleen deze stap.')
    p.add_argument('--alles', action='store_true', help='Draai ook de stappen waarvan niets veranderd is.')
    p.add_argument('--controleer', action='store_true', help='Bouw alles en faal (exit 1) als gevolgde bestanden afwijken.')
    a = p.parse_args(argv)

    keuze = [(n, f) for n, f in STAPPEN if a.stap is None or n == a.stap]
    draai_stappen(keuze, _lees_cache(), a.alles or a.controleer)

    if a.controleer:
        return controleer_git()
    return 0


if __name__ == '__main__':
    sys.exit(main())
