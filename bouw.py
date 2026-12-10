#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Eén deterministisch bouwcommando voor de hele repository.

    python3 bouw.py                 # draait alle stappen in afhankelijkheidsvolgorde
    python3 bouw.py --controleer    # draait alle stappen en faalt bij wijzigingen in gevolgde bestanden
    python3 bouw.py --stap <naam>   # draait één stap

Werkt vanuit elke werkmap. Schrijft één regel per stap.
"""
import argparse
import io
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OFFICE_EXT = {'.docx', '.xlsx'}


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


# --- generator-aanroep (één gemarkeerde plek voor het CLI-contract van contracten/generator/maak.py) ---

def _roep_contracten_generator_aan():
    # Nieuw CLI-contract (zonder argumenten, schrijft alles naar de vaste plekken).
    # Oude aanroep tot de generator-refactor geland is: cwd=ROOT/'contracten'/'generator', [sys.executable, 'maak.py', '..']
    return _draai([sys.executable, str(ROOT / 'contracten' / 'generator' / 'maak.py')], cwd=ROOT)


# --- bouwstappen in afhankelijkheidsvolgorde ---

def stap_eisen():
    vooraf = _snapshot_office(ROOT / 'contracten')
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


def stap_koppeltabel():
    uit = _draai([sys.executable, '-m', 'wetwacht.koppeltabel'])
    return uit.splitlines()[-1] if uit else 'wetwacht/koppeltabel.yaml bijgewerkt'


def stap_sitebestanden():
    uit = _draai([sys.executable, str(ROOT / 'site' / 'tools' / 'genereer.py')])
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} sitebestanden bijgewerkt in site/js/'


def stap_selectie():
    uit = _draai([sys.executable, str(ROOT / 'systeem' / 'scripts' / 'bouw_selectie.py')])
    aantal = len(uit.splitlines()) if uit else 0
    return f'{aantal} selectiebestanden bijgewerkt in systeem/data/'


def stap_landingszones():
    uit = _draai(['node', str(ROOT / 'systeem' / 'scripts' / 'landingszones-overzicht.mjs')])
    return uit.splitlines()[-1] if uit else 'docs/landingszones.md bijgewerkt'


def stap_site():
    uit = _draai([sys.executable, str(ROOT / 'site' / 'bouw.py'), '--zonder-genereren'])
    return uit.splitlines()[-1] if uit else 'site/dist/ gebouwd'


def stap_kern():
    uit = _draai([sys.executable, str(ROOT / 'kern' / 'bouw_bundel.py')])
    _draai(['node', str(ROOT / 'kern' / 'bundel.mjs')])
    return uit.splitlines()[-1] + '; kern/dist/kern.js bijgewerkt'


STAPPEN = [
    ('eisen', stap_eisen),
    ('invoer', stap_invoer),
    ('casussen', stap_casussen),
    ('koppeltabel', stap_koppeltabel),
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
    p.add_argument('--controleer', action='store_true', help='Faal (exit 1) als gevolgde bestanden afwijken na het bouwen.')
    a = p.parse_args(argv)

    keuze = [(n, f) for n, f in STAPPEN if a.stap is None or n == a.stap]
    for idx, (naam, fn) in enumerate(keuze, 1):
        melding = fn()
        print(f'[{idx}/{len(keuze)}] {naam}: {melding}')

    if a.controleer:
        return controleer_git()
    return 0


if __name__ == '__main__':
    sys.exit(main())
