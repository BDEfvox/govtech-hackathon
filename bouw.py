#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Eén bouwcommando voor de gegenereerde bestanden van de repository.

    python3 bouw.py                 # draait alle stappen
    python3 bouw.py --stap <naam>   # draait één stap
    python3 bouw.py --controleer    # draait alle stappen en faalt bij wijzigingen in gevolgde bestanden
"""
import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

STAPPEN = {
    'koppeltabel': [[sys.executable, '-m', 'wetwacht.koppeltabel']],
    'kern': [[sys.executable, 'kern/bouw_bundel.py'], ['node', 'kern/bundel.mjs']],
}


def main(argv=None):
    p = argparse.ArgumentParser(description='Bouw de gegenereerde bestanden van de repository.')
    p.add_argument('--stap', choices=list(STAPPEN), help='Draai alleen deze stap.')
    p.add_argument('--controleer', action='store_true', help='Faal (exit 1) als gevolgde bestanden afwijken.')
    a = p.parse_args(argv)

    for naam in [a.stap] if a.stap else STAPPEN:
        uit = []
        for opdracht in STAPPEN[naam]:
            res = subprocess.run(opdracht, cwd=ROOT, capture_output=True, text=True)
            if res.returncode:
                sys.stderr.write(res.stdout + res.stderr)
                return res.returncode
            uit += res.stdout.strip().splitlines()[-1:]
        print(f'{naam}: {"; ".join(uit) or "bijgewerkt"}', flush=True)

    if a.controleer:
        gewijzigd = subprocess.run(['git', 'status', '--porcelain', '--untracked-files=no'], cwd=ROOT,
                                   capture_output=True, text=True, check=True).stdout.rstrip()
        if gewijzigd:
            print('FOUT: gevolgde bestanden zijn gewijzigd na het bouwen:\n' + gewijzigd, file=sys.stderr)
            return 1
        print('controleer: ok (geen wijzigingen in gevolgde bestanden)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
