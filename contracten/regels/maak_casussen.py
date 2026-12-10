# -*- coding: utf-8 -*-
"""Schrijft ../casussen/*.md uit casussen.yaml met selecteer(). Gebruik: python3 maak_casussen.py"""
import os, sys, yaml
from collections import Counter

HIER = os.path.dirname(os.path.abspath(__file__))
if HIER not in sys.path:
    sys.path.insert(0, HIER)
import selecteer as S

UIT = os.path.join(HIER, '..', 'casussen')
CASUS = yaml.safe_load(open(os.path.join(HIER, 'casussen.yaml'), encoding='utf-8'))


def tabel(rijen, kop):
    t = ['| ' + ' | '.join(kop) + ' |', '|' + '---|' * len(kop)]
    t += ['| ' + ' | '.join(str(c).replace('|', '/').replace('\n', ' ') for c in r) + ' |' for r in rijen]
    return '\n'.join(t)


def markdown(c):
    """Geeft (markdown, aantal gekozen, aantal afgevallen) voor een casus-dict."""
    gekozen, af = S.selecteer(c['niveau'], c['tendersoort'], c['scope'])
    eisen, regels = S.laad()
    klasse = S.omvangklasse(c['scope'], regels)[0]
    n = Counter(a['groep'] for a in af)
    L = ['# %s' % c['titel'], '',
         'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.',
         ('Gegenereerd door `contracten/regels/maak_casussen.py` met `contracten/regels/selecteer.py`, zonder taalmodel. '
          'Bron: `%s` in de [starter-repo van GovTechNL](https://github.com/govtechnl/onegov3-inkooptafel) (CC BY 4.0).') % c['bron'], '',
         '## Invoer', '',
         '- **Niveau: SEAL-%d (AANNAME).** %s' % (c['niveau'], c['niveau_aanname']),
         '- **Tendersoort:** %s' % (', '.join(c['tendersoort']) if isinstance(c['tendersoort'], list) else c['tendersoort']),
         '- **Scope:** %s. %s' % (', '.join(c['scope']['omvang']), c['scope_uitleg']),
         '- **Omvang (R-OMVANG):** %s' % (', '.join('%s: %s' % kv for kv in sorted((c['scope'].get('schaal') or {}).items())) or 'niet opgegeven')
         + ('; klasse %s' % klasse if klasse else '; klasse onbekend, R-OMVANG niet toegepast'),
         '- **Veldgroepen:** %s; **datasoorten (direct):** %s' % (', '.join(c['scope']['veldgroepen']) or '-', ', '.join(c['scope']['datasoorten']) or '-'),
         '', '## Uitkomst', '',
         '- Bibliotheek: %d eisen. **Gekozen: %d.** Afgevallen: %d.' % (len(eisen), len(gekozen), len(af)),
         '- Afgevallen naar groep: ' + ', '.join('%s %d' % (k, v) for k, v in sorted(n.items())),
         '- Wettelijk-altijd gekozen: %d (nooit afgevallen op scope, datasoort of voorwaarde).' % sum(1 for g in gekozen if g['wettelijk_altijd']),
         '- Kern-eisen gekozen (R-KERN, vallen alleen af op niveau): %d.' % sum(1 for g in gekozen if g.get('kern')),
         '- Open vragen (wettelijke voorwaarde nog niet beantwoord): %d.' % sum(1 for g in gekozen if g['open_vraag']),
         '', '## Gekozen eisen', '',
         tabel([(g['id'], g['titel'], g['vorm'], g['verband'], g['letop'] + (' (' + g['opmerking'] + ')' if g['opmerking'] else ''), 'ja' if g['wettelijk_altijd'] else ('vraag: ' + g['open_vraag'] if g['open_vraag'] else 'nee'), g['reden']) for g in gekozen],
               ['Id', 'Eis', 'Vorm', 'Verband (risico)', 'Let op', 'Wettelijk altijd', 'Reden']),
         '', '## Afvallers met reden', '',
         'Eisen die bij een andere tendersoort horen (%d) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).' % n.get('andere-tendersoort', 0), '']
    for groep, kop in (('scope', 'Vervalt door de scope'), ('omvang', 'Vervalt door de omvang van de inkoop'), ('datasoort', 'Vervalt door de datasoort'), ('voorwaarde', 'Vervalt door een wettelijke voorwaarde'),
                       ('vervangen', 'Vervangen door een strengere variant op dit niveau'), ('hoger-niveau', 'Geldt pas op een ander niveau')):
        rij = [(a['id'], a['titel'], a['regel'], a['reden']) for a in af if a['groep'] == groep]
        L += ['### %s (%d)' % (kop, len(rij)), '', tabel(rij, ['Id', 'Eis', 'Regel', 'Reden']) if rij else 'Geen.', '']
    return '\n'.join(L), len(gekozen), len(af)


def schrijf(naam, c):
    import exporteer
    os.makedirs(UIT, exist_ok=True)
    md, g, a = markdown(c)
    open(os.path.join(UIT, naam + '.md'), 'w', encoding='utf-8').write(md)
    exporteer.md_naar_docx(md, os.path.join(UIT, naam + '.docx'))
    return g, a


BESTAND = {'bag-purmerend': 'bag-purmerend', 'amsterdam-hent': 'hent-amsterdam', 'ggd-hn': 'ggd-hn', 'ggd-forensisch': 'ggd-forensisch'}

if __name__ == '__main__':
    for k, c in CASUS.items():
        naam = BESTAND.get(k, k)
        print(naam, schrijf(naam, c))
