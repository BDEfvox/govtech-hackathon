# -*- coding: utf-8 -*-
"""Controleronde mazen in de contractteksten. Leest contracten/regels/eisen.yaml (uitvoer van generator/maak.py).
Gebruik: python3 redteam/controle_mazen.py   (of: python3 -m pytest -q -p no:cacheprovider redteam/controle_mazen.py)
Elke toets is een test_-functie en geeft een lijst treffers; leeg is groen."""
import os, re, sys, yaml

HIER = os.path.dirname(os.path.abspath(__file__))
EISEN_YAML = os.path.join(HIER, '..', 'contracten', 'regels', 'eisen.yaml')
EISEN = yaml.safe_load(open(EISEN_YAML, encoding='utf-8'))['eisen']
PER_ID = {e['id']: e for e in EISEN}
ARTIKELEN = [e for e in EISEN if e.get('soort') == 'artikel']


def tekst(e): return ' '.join(e.get('tekst') or [])
def zinnen(t): return [z for z in re.split(r'(?<=[.;:])\s+', t) if z]
def sleutel_artikel(e): return bool(re.search(r'sleutel|versleutel|hsm|cryptograf', e['id'] + ' ' + e['titel'], re.I))


# (a) sleutels: uitsluitend, en uitsluiting van Leverancier, groep en onderaannemers
def treffers_a():
    uit = []
    for e in ARTIKELEN:
        if not sleutel_artikel(e): continue
        t = tekst(e)
        if 'uitsluitend' not in t.lower():
            uit.append('%s: mist "uitsluitend"' % e['id']); continue
        ok = any(re.search(r'\b(geen|niet|zonder|buiten)\b', z, re.I) and 'leverancier' in z.lower()
                 and 'groepsmaatschappij' in z.lower() and 'onderaannemer' in z.lower() for z in zinnen(t))
        if not ok: uit.append('%s: mist uitsluiting van Leverancier, groepsmaatschappijen en onderaannemers in een zin' % e['id'])
    return uit


# (b) open ontsnappingen
ONTSNAPPING = ['voor zover wettelijk', 'tenzij wettelijk verplicht', 'waar mogelijk', 'redelijkerwijs', 'in beginsel',
               'naar beste kunnen', 'streeft', 'voor zover de wet', 'strikt verplicht', 'waar dat mogelijk', 'beste weten']
def treffers_b(alleen_ongedekt=True):
    uit = []
    for e in ARTIKELEN:
        t = tekst(e); tl = t.lower()
        gedekt = bool(re.search(r'meldplicht|\bmeld(t|en)\b|ontbind', tl))
        for w in ONTSNAPPING:
            for m in re.finditer(re.escape(w), tl):
                if gedekt and alleen_ongedekt: continue
                uit.append('%s [%s]: "...%s..."%s' % (e['id'], w, t[max(0, m.start() - 50):m.end() + 50].replace('\n', ' '),
                                                    '' if not gedekt else '  (gedekt: artikel noemt melding of ontbinding)'))
    return uit


# (c) definities
def treffers_c():
    uit = []
    b = PER_ID.get('begrippen')
    if not b: return ['artikel begrippen ontbreekt']
    regels = {}
    for z in b['tekst']:
        m = re.match(r'([A-Za-zÀ-ÿ\- ]+?):\s', z)
        if m: regels[m.group(1).strip().lower()] = z.lower()
    eis = {'leverancier': ['groepsmaatschappij'], 'gegevens': ['metadata', 'logs', 'back-up', 'telemetrie'],
           'toegang': [], 'zeggenschap': []}
    syn = {'metadata': ('metadata', 'metagegevens'), 'logs': ('logs', 'logbestanden'), 'back-up': ('back-up', 'backup')}
    for term, woorden in eis.items():
        if term not in regels: uit.append('definitie "%s" ontbreekt' % term); continue
        for w in woorden:
            if not any(x in regels[term] for x in syn.get(w, (w,))): uit.append('definitie "%s" noemt "%s" niet' % (term, w))
    return uit


# (d) stelselartikelen op elk niveau met soevereiniteitseisen
SOEVEREIN = re.compile(r'locatie|jurisdictie|zeggenschap|verzoeken|buitenlandse|sleutel|dpf|sanctiebestendig')
STELSEL = {'antiomzeiling': 'antiomzeiling', 'kettingbeding': 'kettingbeding', 'sancties': 'sancties',
           'meldplichten': 'meldplichten', 'bewijs': 'bewijs'}
def treffers_d():
    uit = []
    niveaus = sorted({n for e in EISEN if SOEVEREIN.search(e['id']) for n in e['niveaus']})
    for n in niveaus:
        for naam, i in STELSEL.items():
            if naam == 'bewijs' and n == 1: continue   # niveau 1: geen apart bewijsartikel (zou onevenredig zijn); toets (e) eist op elk kern-artikel een bewijsmiddel
            e = PER_ID.get(i)
            if not e or n not in e['niveaus']: uit.append('niveau %d: artikel %s ontbreekt of geldt niet' % (n, naam))
    return uit


# (e) elk kern-artikel noemt een bewijsmiddel
BEWIJS = re.compile(r'bewijs|certificaat|verklaring|rapport|audit|logboek|attestatie|assurance|schriftelijk|overzicht|register|bijlage')
STERK = re.compile(r'bewijs|certificaat|verklaring|rapport|audit|logboek|attestatie|assurance|register|inzage')
sys.path.insert(0, os.path.join(HIER, '..', 'contracten', 'regels'))
def kern_ids():
    import selecteer as S
    return S.kern_eisen()
def treffers_e():
    uit = []
    for i in sorted(kern_ids()):
        e = PER_ID[i]
        if e.get('soort') != 'artikel': continue
        if not STERK.search(tekst(e).lower()): uit.append('%s: noemt geen bewijsmiddel' % i)
    return uit


TOETSEN = [('a_sleutels_uitsluitend', treffers_a), ('b_open_ontsnappingen', treffers_b), ('c_definities', treffers_c),
           ('d_stelselartikelen_per_niveau', treffers_d), ('e_kernartikelen_bewijsmiddel', treffers_e)]
def test_a_sleutels_uitsluitend(): assert not treffers_a()
def test_b_open_ontsnappingen(): assert not treffers_b()
def test_c_definities(): assert not treffers_c()
def test_d_stelselartikelen_per_niveau(): assert not treffers_d()
def test_e_kernartikelen_bewijsmiddel(): assert not treffers_e()


if __name__ == '__main__':
    print('controle_mazen: %d eisen, %d artikelen' % (len(EISEN), len(ARTIKELEN)))
    fout = 0
    for naam, f in TOETSEN:
        t = f()
        print('%s test_%s  (%d treffers)' % ('FAILED' if t else 'PASSED', naam, len(t)))
        for x in t: print('    - ' + x)
        fout += bool(t)
    alle_b = treffers_b(alleen_ongedekt=False)
    print('\n(b) alle woordtreffers, ook gedekte: %d' % len(alle_b))
    for x in alle_b: print('    . ' + x)
    print('\n%d toetsen gefaald, %d geslaagd' % (fout, len(TOETSEN) - fout))
    sys.exit(1 if fout else 0)
