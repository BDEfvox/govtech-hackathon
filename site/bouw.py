"""Bouwt dist/index.html: één bestand dat zonder internet en zonder server werkt.

Alle stylesheets, scripts en lettertypen uit index.html worden ingesloten. Gebruik: python3 bouw.py
Met BOUW_TOLERANT=1 slaat het script een stylesheet over die nog niet bestaat (alleen voor tussentijds kijken).
"""
import base64, os, pathlib, re, subprocess, sys

r = pathlib.Path(__file__).parent
tolerant = os.environ.get('BOUW_TOLERANT') == '1'

# js/tenderinvoer.js komt uit de yaml (enige bron); zonder yaml of PyYAML blijft het bestaande bestand staan.
if (r.parent / 'contracten' / 'regels' / 'invoer-per-tendersoort.yaml').exists():
    subprocess.run([sys.executable, str(r / 'tools' / 'maak_tenderinvoer.py')], check=True)
if (r.parent / 'onderzoek' / 'tenders-ingedeeld.xlsx').exists():
    try:
        subprocess.run([sys.executable, '-I', str(r / 'tools' / 'maak_vergelijkbare_tenders.py')], check=True)
    except Exception as e:
        print('vergelijkbare tenders niet vernieuwd:', e)

h = (r / 'index.html').read_text(encoding='utf-8')


def lettertype(m):
    """Een lettertypebestand wordt een data-URI, zodat dist/index.html los blijft werken."""
    data = (r / m.group(1)).read_bytes()
    return 'url("data:font/woff2;base64,' + base64.b64encode(data).decode('ascii') + '")'


def stylesheet(m):
    pad = r / m.group(1)
    if not pad.exists():
        if tolerant:
            print('LET OP: stylesheet ontbreekt en is overgeslagen:', m.group(1))
            return ''
        raise SystemExit('stylesheet ontbreekt: ' + m.group(1))
    css = pad.read_text(encoding='utf-8')
    css = re.sub(r'url\("(lettertypen/[^"]+\.woff2)"\)', lettertype, css)
    return '<style>\n' + css.replace('</style', '<\\/style') + '\n</style>'


def script(m):
    return '<script>\n' + (r / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>'


h, aantal_css = re.subn(r'<link rel="stylesheet" href="([^":]+\.css)">', stylesheet, h)
h, aantal_js = re.subn(r'<script src="(js/[^"]+)"></script>', script, h)
assert aantal_css >= 1 and aantal_js >= 1, 'geen stylesheets of scripts gevonden in index.html'
assert '<link rel="stylesheet"' not in h, 'er staat nog een losse stylesheet in de uitvoer'
assert 'url("lettertypen/' not in h, 'er staat nog een los lettertype in de uitvoer'
(r / 'dist' / 'index.html').write_text(h, encoding='utf-8')
print(len(h))
