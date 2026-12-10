# -*- coding: utf-8 -*-
"""Bouw de koppeltabel: per eis welke wetten (naam, afkorting, BWB-id) en artikelen uit `bron` en
`motivering.grondslag`; en omgekeerd per wet/artikel welke eisen. Deterministisch (regex), geen taalmodel.

    python3 -m wetwacht.koppeltabel      # schrijft wetwacht/koppeltabel.yaml
"""
import os
import re
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
EISEN = os.path.join(HIER, '..', 'contracten', 'regels', 'eisen.yaml')
TABEL = os.path.join(HIER, 'koppeltabel.yaml')

# afkorting, naam, BWB-id (None = geen Nederlandse wet in BWB of id niet vastgesteld), herkenningspatronen
WETTEN = [
    ('Aw', 'Aanbestedingswet 2012', 'BWBR0032203', [r'Aanbestedingswet(?: 2012)?', r'\bAw\b']),
    ('Ab', 'Aanbestedingsbesluit', 'BWBR0032919', [r'Aanbestedingsbesluit']),
    ('UAVG', 'Uitvoeringswet Algemene verordening gegevensbescherming', 'BWBR0040940', [r'\bUAVG\b', r'Uitvoeringswet AVG']),
    ('AVG', 'Algemene verordening gegevensbescherming', None, [r'\bAVG\b']),
    ('NIS2', 'NIS2-richtlijn ((EU) 2022/2555)', None, [r'\bNIS2\b']),
    ('Data Act', 'Data Act (Verordening (EU) 2023/2854)', None, [r'Data Act', r'Dataverordening']),
    ('AI Act', 'AI-verordening (Verordening (EU) 2024/1689)', None, [r'AI Act', r'AI-verordening']),
    ('HvJ EU', 'Hof van Justitie van de Europese Unie', None, [r'Hof van Justitie', r'\bHvJ\b', r'\bC-\d+/\d+']),
    ('Cbw', 'Cyberbeveiligingswet', None, [r'Cyberbeveiligingswet']),
    ('Archiefwet', 'Archiefwet 1995', 'BWBR0007376', [r'Archiefwet(?: 1995)?']),
    ('Woo', 'Wet open overheid', 'BWBR0045754', [r'Wet open overheid', r'\bWoo\b']),
    ('Wmo', 'Wet maatschappelijke ondersteuning 2015', 'BWBR0035362', [r'Wmo 2015']),
    ('BW', 'Burgerlijk Wetboek', None, [r'Burgerlijk Wetboek', r'\bWGBO\b']),
    ('Awb', 'Algemene wet bestuursrecht', 'BWBR0005537', [r'Algemene wet bestuursrecht']),
    ('Wjsg', 'Wet justitiële en strafvorderlijke gegevens', 'BWBR0014194', [r'Wet justitiële en strafvorderlijke gegevens']),
    ('Who', 'Wet hergebruik van overheidsinformatie', 'BWBR0036795', [r'Wet hergebruik(?: van overheidsinformatie)?']),
    ('Wpg', 'Wet politiegegevens', 'BWBR0022463', [r'Wet politiegegevens']),
    ('Bibob', 'Wet Bibob', 'BWBR0013798', [r'Wet Bibob']),
    ('Wvo', 'Wet veiligheidsonderzoeken', None, [r'Wet veiligheidsonderzoeken']),
    ('Wgs', 'Wet gemeentelijke schuldhulpverlening', None, [r'Wet gemeentelijke schuldhulpverlening']),
    ('Wbrp', 'Wet basisregistratie personen', None, [r'Wet basisregistratie personen', r'Wet BRP']),
    ('Wabb', 'Wet algemene bepalingen burgerservicenummer', None, [r'Wet algemene bepalingen burgerservicenummer']),
    ('Wiv', 'Wet op de inlichtingen- en veiligheidsdiensten 2017', None, [r'Wet op de inlichtingen- en veiligheidsdiensten 2017']),
    ('Suwi', 'Wet structuur uitvoeringsorganisatie werk en inkomen', None, [r'Wet structuur uitvoeringsorganisatie werk en inkomen', r'Wet SUWI']),
    ('CBS', 'Wet op het Centraal bureau voor de statistiek', None, [r'Wet op het Centraal bureau voor de statistiek', r'Wet op het CBS']),
    ('Wpbr', 'Wet particuliere beveiligingsorganisaties en recherchebureaus', None, [r'Wet particuliere beveiligingsorganisaties en recherchebureaus']),
    ('Wta', 'Wet toezicht accountantsorganisaties', None, [r'Wet toezicht accountantsorganisaties']),
    ('Wp2000', 'Wet personenvervoer 2000', None, [r'Wet personenvervoer 2000']),
    ('Wdo', 'Wet digitale overheid', None, [r'Wet digitale overheid']),
    ('Wvr', "Wet veiligheidsregio's", None, [r"Wet veiligheidsregio's"]),
    ('Wet DBA', 'Wet deregulering beoordeling arbeidsrelaties', None, [r'Wet deregulering beoordeling arbeidsrelaties', r'Wet DBA']),
    ('Waadi', 'Wet allocatie arbeidskrachten door intermediairs', None, [r'Wet allocatie arbeidskrachten door intermediairs']),
    ('Wet aanpak schijnconstructies', 'Wet aanpak schijnconstructies', None, [r'Wet aanpak schijnconstructies']),
    ('AWR', 'Algemene wet inzake rijksbelastingen', None, [r'Algemene wet inzake rijksbelastingen']),
]
# Bronnen die geen wet zijn; ze concurreren om de dichtstbijzijnde verwijzing zodat hun artikelen niet bij een wet belanden.
GEEN_WET = [r'GIBIT(?: 2025)?', r'\bESB\b', r'Haagse conceptovereenkomst', r'Den Haag conceptovereenkomst', r'EU Cloud Sovereignty Framework', r'\bBIO\b']

_PATRONEN = [(afk, re.compile('|'.join(ps))) for afk, _, _, ps in WETTEN]
_GEEN = re.compile('|'.join(GEEN_WET))
_NR = r'\d+(?:[.:]\d+)*[a-z]?'
_ART = re.compile(r'\b[Aa]rt(?:ikel|ikelen|t\.|\.)\s*(' + _NR + r'(?:(?:\s*,\s*|\s+en\s+|\s+t/m\s+|\s+tot en met\s+)' + _NR + r')*)')
_SPLIT = re.compile(r';|\s\|\s|\.\s+(?=[A-Z])|:\s|\)\.?\s')


def wet_info(afk):
    for a, naam, bwb, _ in WETTEN:
        if a == afk:
            return {'afkorting': a, 'naam': naam, 'bwb': bwb}
    return None


def _nummers(groep):
    return re.findall(_NR, groep)


def vind_verwijzingen(tekst):
    """Geef lijst (afkorting, artikelnummer|None, fragment). Elke wetsnaam levert een regel; artikelen
    worden aan de dichtstbijzijnde wet in hetzelfde zinsdeel gekoppeld (een niet-wet als GIBIT wint bij gelijke afstand)."""
    uit = []
    for seg in _SPLIT.split(tekst):
        seg = seg.strip()
        if not seg:
            continue
        wetten = []  # (start, einde, afk)
        for afk, pat in _PATRONEN:
            for m in pat.finditer(seg):
                wetten.append((m.start(), m.end(), afk))
        # langste, eerste treffer behouden bij overlap (bv. "Wet BRP" vs "Aw")
        wetten.sort(key=lambda w: (w[0], -(w[1] - w[0])))
        schoon = []
        for w in wetten:
            if not any(w[0] < s[1] and s[0] < w[1] for s in schoon):
                schoon.append(w)
        if not schoon:
            continue
        anderen = [(m.start(), m.end()) for m in _GEEN.finditer(seg)]
        gevonden = set()
        for m in _ART.finditer(seg):
            def afstand(span):
                s, e = span
                if e <= m.start():
                    return m.start() - e
                if s >= m.end():
                    return s - m.end()
                return 0
            beste = min(schoon, key=lambda w: afstand((w[0], w[1])))
            d = afstand((beste[0], beste[1]))
            if anderen and min(afstand(x) for x in anderen) < d:
                continue
            for nr in _nummers(m.group(1)):
                gevonden.add((beste[2], nr))
        for afk in {w[2] for w in schoon}:
            uit.append((afk, None, seg[:200]))
        for afk, nr in sorted(gevonden):
            uit.append((afk, nr, seg[:200]))
    return uit


def bron_tekst(eis):
    grondslag = (eis.get('motivering') or {}).get('grondslag') or ''
    grondslag = grondslag.split('Artikelnummer niet gecontroleerd')[0]
    return '%s | %s' % (eis.get('bron') or '', grondslag)


def bouw(eisen=None):
    if eisen is None:
        with open(EISEN, encoding='utf-8') as f:
            eisen = yaml.load(f, Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))['eisen']
    per_eis, per_wet = {}, {}
    for e in eisen:
        wetten = {}
        for afk, nr, frag in vind_verwijzingen(bron_tekst(e)):
            w = wetten.setdefault(afk, {'artikelen': [], 'fragment': frag})
            if nr and nr not in w['artikelen']:
                w['artikelen'].append(nr)
        for afk, w in wetten.items():
            per_eis.setdefault(e['id'], {})[afk] = w
            pw = per_wet.setdefault(afk, {**wet_info(afk), 'eisen': [], 'artikelen': {}})
            pw['eisen'].append(e['id'])
            for nr in w['artikelen']:
                pw['artikelen'].setdefault(nr, []).append(e['id'])
    return {'versie': 1, 'gegenereerd_uit': 'contracten/regels/eisen.yaml (bron + motivering.grondslag)',
            'wetten': dict(sorted(per_wet.items())), 'eisen': dict(sorted(per_eis.items()))}


def schrijf(pad=TABEL):
    tabel = bouw()
    with open(pad, 'w', encoding='utf-8') as f:
        f.write('# Gegenereerd door `python3 -m wetwacht.koppeltabel`. Niet met de hand wijzigen.\n')
        yaml.safe_dump(tabel, f, allow_unicode=True, sort_keys=False, width=200)
    return tabel


def laad(pad=TABEL):
    with open(pad, encoding='utf-8') as f:
        return yaml.load(f, Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))


if __name__ == '__main__':
    t = schrijf()
    print('Koppeltabel geschreven: %d wetten, %d eisen met een wetsverwijzing.' % (len(t['wetten']), len(t['eisen'])))
