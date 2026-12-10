"""Zet de logo's in database/logos om naar sites/demo/js/logos.js (CS.logos).
svg: voor het scherm en de print; png (hoogte 160 px): voor Word.
Gebruik: python3 database/logos/maak_logos_js.py"""
import base64, io, json, pathlib
from PIL import Image
HIER = pathlib.Path(__file__).parent
NAMEN = {'Den Haag': 'den-haag', 'Amsterdam': 'amsterdam', 'Rotterdam': 'rotterdam', 'Purmerend': 'purmerend', 'Rijksoverheid': 'rijksoverheid'}
uit = {}
for naam, bestand in NAMEN.items():
    im = Image.open(HIER / (bestand + '.png')).convert('RGBA')
    im.thumbnail((2000, 160))
    buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True)
    uit[naam] = {'svg': 'data:image/svg+xml;base64,' + base64.b64encode((HIER / (bestand + '.svg')).read_bytes()).decode(),
                 'png': base64.b64encode(buf.getvalue()).decode(), 'b': im.size[0], 'h': im.size[1],
                 'naamInLogo': naam != 'Rijksoverheid'}  # het lint van het Rijk heeft geen naam: die blijft als tekst in de kop
doel = HIER.parent.parent / 'sites' / 'demo' / 'js' / 'logos.js'
doel.write_text('// Gemaakt door database/logos/maak_logos_js.py uit database/logos (bron per logo: database/logos/BRONNEN.md).\n'
                '// Alleen voor de demo: gebruik van een logo vraagt toestemming van de organisatie.\n'
                '(function (root) { var CS = root.CS = root.CS || {}; CS.logos = ' + json.dumps(uit) + '; })(typeof window !== "undefined" ? window : globalThis);\n', encoding='utf-8')
print(doel, doel.stat().st_size)
