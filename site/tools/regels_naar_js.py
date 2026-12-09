# -*- coding: utf-8 -*-
"""Zet eisen.yaml en selectie.yaml om naar js/selectieregels.js (CS.selectieregels).

    python3 tools/regels_naar_js.py [map_met_yaml]

Standaard staat de bron in /mnt/project-files/contracten/regels (of de map in $REGELS_MAP).
Gebruikt PyYAML als dat is geinstalleerd; anders een kleine eigen lezer voor de YAML-vorm die in deze twee bestanden voorkomt.
"""
import datetime
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', 'js', 'selectieregels.js')
STANDAARD = os.environ.get('REGELS_MAP', '/mnt/project-files/contracten/regels')

try:
    import yaml
except ImportError:
    yaml = None


# ---------- eigen lezer (alleen gebruikt zonder PyYAML) ----------
def _zonder_commentaar(s):
    q = None
    for i, c in enumerate(s):
        if q:
            if c == q:
                q = None
        elif c in '"\'' and (i == 0 or s[i - 1] in ' [{,:'):
            q = c
        elif c == '#' and (i == 0 or s[i - 1] in ' \t'):
            return s[:i].rstrip()
    return s.rstrip()


def _scalar(t):
    t = t.strip()
    if t == '' or t in ('~', 'null'):
        return None
    if t in ('true', 'false'):
        return t == 'true'
    if t[0] == "'" and t[-1] == "'" and len(t) > 1:
        return t[1:-1].replace("''", "'")
    if t[0] == '"' and t[-1] == '"' and len(t) > 1:
        return json.loads(t)
    if re.fullmatch(r'-?\d+', t):
        return int(t)
    if re.fullmatch(r'-?\d+\.\d+', t):
        return float(t)
    return t


def _splits_flow(t):
    delen, diep, q, huidig = [], 0, None, ''
    for i, c in enumerate(t):
        if q:
            huidig += c
            if c == q:
                q = None
        elif c in '"\'' and (not huidig.strip() or huidig.rstrip()[-1:] in ':'):
            q = c
            huidig += c
        elif c in '[{':
            diep += 1
            huidig += c
        elif c in ']}':
            diep -= 1
            huidig += c
        elif c == ',' and diep == 0:
            delen.append(huidig)
            huidig = ''
        else:
            huidig += c
    if huidig.strip():
        delen.append(huidig)
    return delen


def _zoek_dubbele_punt(t):
    q = None
    for i, c in enumerate(t):
        if q:
            if c == q:
                q = None
        elif c in '"\'' and i == 0:
            q = c
        elif c == ':' and (i + 1 == len(t) or t[i + 1] == ' '):
            return i
    return -1


def _flow(t):
    t = t.strip()
    if t.startswith('['):
        return [_flow(x) for x in _splits_flow(t[1:-1])]
    if t.startswith('{'):
        d = {}
        for x in _splits_flow(t[1:-1]):
            i = _zoek_dubbele_punt(x.strip())
            x = x.strip()
            d[_scalar(x[:i])] = _flow(x[i + 1:])
        return d
    return _scalar(t)


def _balans(t):
    diep, q = 0, None
    for c in t:
        if q:
            if c == q:
                q = None
        elif c in '"\'':
            q = c
        elif c in '[{':
            diep += 1
        elif c in ']}':
            diep -= 1
    return diep, q


def _eigen_yaml(tekst):
    regels = []
    for r in tekst.split('\n'):
        regels.append(r)
    pos = [0]

    def leeg(r):
        return not r.strip() or r.lstrip().startswith('#')

    def spring():
        while pos[0] < len(regels) and leeg(regels[pos[0]]):
            pos[0] += 1

    def inspr(r):
        return len(r) - len(r.lstrip(' '))

    def waarde(rest, basis):
        """rest = tekst achter 'sleutel:' of '- '. basis = inspringing van de regel waarop de waarde begint."""
        rest = rest.strip()
        if rest[:1] in ('>', '|') and re.fullmatch(r'[>|][+-]?', rest):
            stijl, regs = rest[0], []
            while pos[0] < len(regels) and (not regels[pos[0]].strip() or inspr(regels[pos[0]]) > basis):
                regs.append(regels[pos[0]].strip())
                pos[0] += 1
            while regs and not regs[-1]:
                regs.pop()
            return (' ' if stijl == '>' else '\n').join(regs) + '\n'
        rest = _zonder_commentaar(rest)
        if rest[:1] in '[{' and rest:
            while True:
                d, q = _balans(rest)
                if d <= 0 and not q:
                    break
                rest += ' ' + _zonder_commentaar(regels[pos[0]].strip())
                pos[0] += 1
            return _flow(rest)
        if rest[:1] in ('"', "'") and rest:
            while _balans(rest)[1]:
                rest += ' ' + regels[pos[0]].strip()
                pos[0] += 1
            return _scalar(rest)
        # gewone tekst: vervolgregels die dieper inspringen horen erbij
        while pos[0] < len(regels) and regels[pos[0]].strip() and inspr(regels[pos[0]]) > basis and not regels[pos[0]].lstrip().startswith('#'):
            rest += ' ' + _zonder_commentaar(regels[pos[0]].strip())
            pos[0] += 1
        return _scalar(rest)

    def blok(minimaal):
        spring()
        if pos[0] >= len(regels):
            return None
        n = inspr(regels[pos[0]])
        if n < minimaal:
            return None
        if regels[pos[0]].lstrip().startswith('- ') or regels[pos[0]].strip() == '-':
            return lijst(n)
        return mapping(n)

    def kind(rest_leeg, n, sleutel_inspr, lijst_ok):
        spring()
        if pos[0] < len(regels):
            m = inspr(regels[pos[0]])
            is_item = regels[pos[0]].lstrip().startswith('- ')
            if m > sleutel_inspr or (lijst_ok and m == sleutel_inspr and is_item):
                return blok(m)
        return None

    def mapping(n, eerste=None):
        d = {}
        while True:
            if eerste is not None:
                r, basis = eerste, n
                eerste = None
            else:
                spring()
                if pos[0] >= len(regels) or inspr(regels[pos[0]]) != n or regels[pos[0]].lstrip().startswith('- '):
                    return d
                r, basis = regels[pos[0]].strip(), n
                pos[0] += 1
            i = _zoek_dubbele_punt(r)
            sleutel, rest = _scalar(r[:i]), r[i + 1:].strip()
            if _zonder_commentaar(rest) == '':
                d[sleutel] = kind(True, n, n, True)
            else:
                d[sleutel] = waarde(rest, n)

    def lijst(n):
        uit = []
        while True:
            spring()
            if pos[0] >= len(regels) or inspr(regels[pos[0]]) != n or not (regels[pos[0]].lstrip().startswith('- ') or regels[pos[0]].strip() == '-'):
                return uit
            r = regels[pos[0]].strip()[1:].strip()
            pos[0] += 1
            if r == '':
                uit.append(kind(True, n, n, False))
            elif _zoek_dubbele_punt(r) > 0 and r[0] not in '"\'[{' :
                uit.append(mapping(n + 2, eerste=r))
            else:
                uit.append(waarde(r, n))

    return blok(0)


def lees(pad):
    with open(pad, encoding='utf-8') as f:
        tekst = f.read()
    return yaml.safe_load(tekst) if yaml else _eigen_yaml(tekst)


def main():
    map_ = sys.argv[1] if len(sys.argv) > 1 else STANDAARD
    eisen = lees(os.path.join(map_, 'eisen.yaml'))
    selectie = lees(os.path.join(map_, 'selectie.yaml'))
    data = {
        'eisen': eisen['eisen'],
        'selectie': selectie,
        'bron': {'eisen': 'contracten/regels/eisen.yaml', 'selectie': 'contracten/regels/selectie.yaml',
                 'peildatum': eisen.get('peildatum'), 'disclaimer': eisen.get('disclaimer'),
                 'lezer': 'PyYAML' if yaml else 'eigen lezer'},
        'gemaaktOp': datetime.datetime.now().replace(microsecond=0).isoformat(),
    }
    js = ('// Gegenereerd door tools/regels_naar_js.py uit eisen.yaml en selectie.yaml. Niet met de hand wijzigen.\n'
          '(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.selectieregels = ' +
          json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') +
          ';\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n')
    with open(UIT, 'w', encoding='utf-8') as f:
        f.write(js)
    print('%s: %d eisen, %d bytes (lezer: %s)' % (os.path.normpath(UIT), len(data['eisen']), len(js.encode('utf-8')), data['bron']['lezer']))


if __name__ == '__main__':
    main()
