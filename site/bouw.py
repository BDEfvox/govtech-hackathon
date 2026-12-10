"""Bouwt dist/index.html en dist/ambtenaar.html: elk één bestand dat zonder internet en zonder server werkt.

Alle stylesheets, scripts en lettertypen uit de pagina worden ingesloten. Gebruik: python3 bouw.py
Met BOUW_TOLERANT=1 slaat het script een stylesheet over die nog niet bestaat (alleen voor tussentijds kijken).
"""
import base64, os, pathlib, re, subprocess, sys

r = pathlib.Path(__file__).parent
tolerant = os.environ.get('BOUW_TOLERANT') == '1'

# js/tenderinvoer.js komt uit de yaml (enige bron); zonder yaml of PyYAML blijft het bestaande bestand staan.
if (r.parent / 'contracten' / 'regels' / 'invoer-per-tendersoort.yaml').exists():
    subprocess.run([sys.executable, str(r / 'tools' / 'maak_tenderinvoer.py')], check=True)
if (r.parent / 'seal-formule' / 'seal-formule.yaml').exists():
    subprocess.run([sys.executable, str(r / 'tools' / 'maak_sealformule.py')], check=True)
if (r.parent / 'onderzoek' / 'tenders-ingedeeld.xlsx').exists():
    try:
        subprocess.run([sys.executable, '-I', str(r / 'tools' / 'maak_vergelijkbare_tenders.py')], check=True)
    except Exception as e:
        print('vergelijkbare tenders niet vernieuwd:', e)
# js/kantoor-status.js komt uit Wetwacht. Met wetwacht/data wordt het opnieuw gegenereerd; zonder die data blijft een bestaand
# bestand staan (gegenereerd uit de demo) en anders komt er een leeg statusbestand.
if (r.parent / 'wetwacht' / 'data' / 'voorstellen.json').exists():
    subprocess.run([sys.executable, '-m', 'wetwacht', 'sitestatus', '--uit', str(r / 'js' / 'kantoor-status.js')], check=True, cwd=str(r.parent))
elif not (r / 'js' / 'kantoor-status.js').exists():
    (r / 'js' / 'kantoor-status.js').write_text("(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.kantoorStatus = { versie: 1, eisen: {}, terugkoppelingen: {} };\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n", encoding='utf-8')
subprocess.run(['node', str(r / 'tools' / 'maak_bijlagen.mjs')], check=True, cwd=str(r.parent))
if (r.parent / 'seal-formule' / 'kd-per-soort.yaml').exists():
    subprocess.run([sys.executable, str(r / 'tools' / 'maak_matrix.py')], check=True)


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


def bouw(naam):
    """Sluit alle stylesheets, scripts en lettertypen van één pagina in en schrijft het resultaat naar dist/."""
    h = (r / naam).read_text(encoding='utf-8')
    h, aantal_css = re.subn(r'<link rel="stylesheet" href="([^":]+\.css)">', stylesheet, h)
    h, aantal_js = re.subn(r'<script src="(js/[^"]+)"></script>', script, h)
    assert aantal_css >= 1 and aantal_js >= 1, 'geen stylesheets of scripts gevonden in ' + naam
    assert '<link rel="stylesheet"' not in h, 'er staat nog een losse stylesheet in de uitvoer van ' + naam
    assert 'url("lettertypen/' not in h, 'er staat nog een los lettertype in de uitvoer van ' + naam
    (r / 'dist' / naam).write_text(h, encoding='utf-8')
    return len(h)


# Eenvoudige site voor de ambtenaar (vier stappen en rapport): dist/ambtenaar.html
print('ambtenaar.html', bouw('ambtenaar.html'))
print(bouw('index.html'))
