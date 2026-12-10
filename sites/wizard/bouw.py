"""Bouwt ambtenaar.html en index.html als losse bestanden in sites/wizard/dist/ (of --uit).

Roept eerst sites/wizard/tools/genereer.py aan om alle afgeleide JS-databestanden bij te werken
en sluit daarna alle stylesheets, scripts en lettertypen in. Gebruik:
    python3 sites/wizard/bouw.py [--uit MAP] [--zonder-genereren]
"""
import argparse
import base64
import re
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
TOOLS = HIER / 'tools'


def _lettertype(m):
    """Zet een lettertypebestand om naar een data-URI zodat de losse HTML offline werkt."""
    data = (HIER / m.group(1)).read_bytes()
    return 'url("data:font/woff2;base64,' + base64.b64encode(data).decode('ascii') + '")'


def _stylesheet(m):
    pad = HIER / m.group(1)
    if not pad.exists():
        raise FileNotFoundError('Stylesheet ontbreekt: ' + str(pad))
    css = pad.read_text(encoding='utf-8')
    css = re.sub(r'url\("(lettertypen/[^"]+\.woff2)"\)', _lettertype, css)
    return '<style>\n' + css.replace('</style', '<\\/style') + '\n</style>'


def _script(m):
    pad = HIER / m.group(1)
    if not pad.exists():
        raise FileNotFoundError('Script ontbreekt: ' + str(pad))
    return '<script>\n' + pad.read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>'


def _script_of_niets(m):
    """Voor ambtenaar.html: een ontbrekend script (js/eisen-status.js voor het is gemaakt) wordt overgeslagen."""
    if not (HIER / m.group(1)).exists():
        print('overgeslagen (bestaat niet):', m.group(1))
        return ''
    return _script(m)


def sluit_in(naam, uit_map=None):
    """Sluit alle stylesheets, scripts en lettertypen van één pagina in en schrijft naar uit_map."""
    doel_map = Path(uit_map) if uit_map else HIER / 'dist'
    doel_map.mkdir(parents=True, exist_ok=True)
    h = (HIER / naam).read_text(encoding='utf-8')
    h, aantal_css = re.subn(r'<link rel="stylesheet" href="([^":]+\.css)">', _stylesheet, h)
    script = _script_of_niets if naam == 'ambtenaar.html' else _script
    h, aantal_js = re.subn(r'<script src="(js/[^"]+)"></script>', script, h)
    assert aantal_css >= 1 and aantal_js >= 1, 'geen stylesheets of scripts gevonden in ' + naam
    assert '<link rel="stylesheet"' not in h, 'er staat nog een losse stylesheet in de uitvoer van ' + naam
    assert 'url("lettertypen/' not in h, 'er staat nog een los lettertype in de uitvoer van ' + naam
    (doel_map / naam).write_text(h, encoding='utf-8')
    return len(h)


def bouw_site(uit_map=None, met_genereren=True, stil=False):
    if met_genereren:
        if str(TOOLS) not in sys.path:
            sys.path.insert(0, str(TOOLS))
        import genereer
        genereer.genereer_alles(stil=stil)
    uit = Path(uit_map) if uit_map else HIER / 'dist'
    resultaten = {}
    for pagina in ('ambtenaar.html', 'index.html'):
        resultaten[pagina] = sluit_in(pagina, uit)
    if not stil:
        print(f'ambtenaar.html {resultaten["ambtenaar.html"]}, index.html {resultaten["index.html"]} -> {uit}')
    return resultaten


def main(argv=None):
    p = argparse.ArgumentParser(description='Genereer databestanden en bouw de losse HTML-site.')
    p.add_argument('--uit', default=str(HIER / 'dist'), help='Uitvoermap (standaard: sites/wizard/dist)')
    p.add_argument('--zonder-genereren', action='store_true', help='Sla sites/wizard/tools/genereer.py over en sluit alleen in')
    a = p.parse_args(argv)
    bouw_site(uit_map=a.uit, met_genereren=not a.zonder_genereren)
    return 0


if __name__ == '__main__':
    sys.exit(main())
