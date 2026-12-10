# -*- coding: utf-8 -*-
"""Genereert alle afgeleide JavaScript-databestanden in site/js/ uit de bronbestanden in deze repo.

    python3 site/tools/genereer.py                     # alles
    python3 site/tools/genereer.py --alleen <naam>     # één bestand
    python3 site/tools/genereer.py --zonder <naam>     # alles behalve dit bestand

Elke uitvoer is deterministisch en wordt pas geschreven als de bronbestanden aanwezig zijn.
Vereist PyYAML, openpyxl en Node (voor bijlagen-data.js).
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

HIER = Path(__file__).resolve().parent
SITE = HIER.parent
REPO = SITE.parent
SITE_JS = SITE / 'js'

# --- gedeelde hulpfuncties ---

def _lees_yaml(*delen):
    return yaml.load(REPO.joinpath(*delen).read_text(encoding='utf-8'), Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))


def _json(data, **opties):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'), **opties)


def _schrijf(naam, tekst):
    """Schrijft site/js/<naam> en geeft het pad ten opzichte van de repo terug."""
    uit = SITE_JS / naam
    uit.write_text(tekst, encoding='utf-8')
    return uit.relative_to(REPO)


def _cs(kop, eigenschap, payload, eenregel=False):
    """Eén databestand: CS.<eigenschap> = <payload>."""
    if eenregel:
        return (f'{kop}\n(function (root) {{ var CS = root.CS = root.CS || {{}}; CS.{eigenschap} = {payload}; }})'
                '(typeof globalThis !== "undefined" ? globalThis : this);\n')
    return (f'{kop}\n(function (root) {{\n  var CS = root.CS = root.CS || {{}};\n  CS.{eigenschap} = {payload};\n'
            "})(typeof globalThis !== 'undefined' ? globalThis : this);\n")


def _draai(*opdracht):
    res = subprocess.run(opdracht, cwd=str(REPO), check=True, capture_output=True, text=True)
    return res.stdout.strip()


# --- 1. tenderinvoer.js ---

TENDERINVOER_RUNTIME = r'''
  var SOORT_PER_GROEP = { biometrie: 'bijzonder', gezondheid: 'bijzonder', inkomen: 'bijzonder', strafrecht: 'bijzonder', bijzonder: 'bijzonder', authenticatie: 'wettelijk' };
  function eigen(obj, sleutel) { return Object.prototype.hasOwnProperty.call(obj, sleutel); }

  // De velden voor een tendersoort: algemeen, dan de groep, dan de soort.
  ti.velden = function (tenderId) {
    var grp = tenderId && eigen(GROEP, tenderId) ? GROEP[tenderId] : '';
    var uit = ti.algemeen.slice();
    if (grp && eigen(ti.perGroep, grp)) uit = uit.concat(ti.perGroep[grp]);
    if (tenderId && eigen(ti.perTender, tenderId)) uit = uit.concat(ti.perTender[tenderId]);
    return uit;
  };

  // Lichte route volgens de yaml (lichte_route: true). Geen taalmodel, geen eigen drempel.
  ti.lichteRoute = function (tenderId) {
    if (tenderId && eigen(LICHT, tenderId)) return { licht: true, reden: LICHT[tenderId].reden, label: LICHT[tenderId].label };
    return { licht: false, reden: '', label: '' };
  };
  ti.lichteTenders = function () { return Object.keys(LICHT); };

  ti.ingevuld = function (veld, waarde) {
    if (veld.type === 'janee') return waarde === true;
    if (veld.type === 'getal') return typeof waarde === 'number' && isFinite(waarde) && waarde > 0;
    return typeof waarde === 'string' && waarde.replace(/\s+/g, '') !== '';
  };

  ti.zichtbaar = function (veld, waarden) {
    return !veld.alsId || (waarden && waarden[veld.alsId] === true);
  };

  function veldgroep(id) {
    var l = CS.veldgroepen || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function soortLabel(id) {
    var l = (CS.regels && CS.regels.gegevenssoorten) || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i].label || id;
    return id;
  }
  function hoofd(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Kolomnaam voor een veldgroep, zo dat de bestaande combinatieregels de groep herkennen.
  function naamVoorGroep(gr) {
    var kand = [gr.naam].concat((gr.trefwoorden || []).map(hoofd));
    for (var i = 0; i < kand.length; i++) {
      try {
        if (CS.indeling && CS.indeling.kolomGroepen({ naam: kand[i] }).indexOf(gr.id) >= 0) return kand[i];
      } catch (e) { /* volgende */ }
    }
    return gr.naam;
  }

  // Antwoorden -> kolomregels zoals state.kolommen ze heeft. Alleen de gegevens, geen niveau.
  ti.naarKolommen = function (tenderId, waarden) {
    var uit = [], gezien = {}, iets = false;
    waarden = waarden || {};
    function voeg(naam, soort) {
      if (gezien[naam.toLowerCase()]) return;
      gezien[naam.toLowerCase()] = true;
      uit.push({
        blad: 'Uw antwoorden', naam: naam, itemId: null, regelId: null,
        soort: soort, voorstelSoort: soort, reden: 'U gaf dit zelf op.', handmatig: false
      });
    }
    ti.velden(tenderId).forEach(function (v) {
      if (!ti.zichtbaar(v, waarden) || !ti.ingevuld(v, waarden[v.id])) return;
      iets = true;
      (v.gegevens || []).forEach(function (gg) {
        if (gg.veldgroep) {
          var gr = veldgroep(gg.veldgroep);
          if (gr) voeg(naamVoorGroep(gr), SOORT_PER_GROEP[gr.id] || 'persoonsgegevens');
        } else if (gg.soort) {
          voeg(gg.naam || soortLabel(gg.soort), gg.soort);
        }
      });
    });
    // Wie de vragen heeft beantwoord zonder gegevens van personen te melden, houdt openbare gegevens over.
    if (!uit.length && iets) voeg(soortLabel('openbaar'), 'openbaar');
    return uit;
  };
'''


def _maak_invoerveld(v):
    veld = {'id': v['id'], 'label': v['vraag'], 'type': v['type'], 'voedt': v.get('voedt')}
    veld.update({k: v[k] for k in ('waarde', 'opties', 'standaard', 'min', 'uitleg') if v.get(k) is not None})
    soort = {'scope.veldgroepen': 'veldgroep', 'scope.datasoorten': 'soort'}.get(v.get('voedt') or '')
    veld['gegevens'] = [{soort: v['waarde']}] if v['type'] == 'janee' and soort else []
    return veld


def genereer_tenderinvoer():
    pad = REPO / 'contracten' / 'regels' / 'invoer-per-tendersoort.yaml'
    tekst = pad.read_text(encoding='utf-8')
    data = yaml.load(tekst, Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader))
    m = re.search(r'^#\s*lichte_route:\s*true bij (.+?)\s*$', tekst, re.M)
    if not m:
        raise ValueError('Geen toelichting op lichte_route gevonden in ' + str(pad))
    uitleg = m.group(1).rstrip('.')

    pool, index = [], {}

    def zet(veld):
        sleutel = json.dumps(veld, sort_keys=True, ensure_ascii=False)
        if sleutel not in index:
            index[sleutel] = len(pool)
            pool.append(veld)
        return index[sleutel]

    # Elke vraag staat één keer in de pool P; wat elke soort (of elke soort van een groep) deelt, staat één keer.
    soorten = data['tendersoorten']
    per_tender, groepen, groep_van, licht = {}, {}, {}, {}
    for t in soorten:
        groep_van[t['id']] = t['groep']
        groepen.setdefault(t['groep'], []).append(t['id'])
        per_tender[t['id']] = [zet(_maak_invoerveld(v)) for v in t['vragen']]
        if t.get('lichte_route') is True:
            reden = 'Lichte route: ' + t['label'] + ' valt onder ' + uitleg + '.'
            licht[t['id']] = {'label': t['label'], 'reden': reden}

    def haal_gedeelde_eruit(ids):
        gedeeld = set.intersection(*[set(per_tender[i]) for i in ids])
        in_volgorde = [i for i in per_tender[ids[0]] if i in gedeeld]
        for tid in ids:
            per_tender[tid] = [i for i in per_tender[tid] if i not in gedeeld]
        return in_volgorde

    algemeen = haal_gedeelde_eruit(list(per_tender))
    per_groep = {g: haal_gedeelde_eruit(ids) if len(ids) > 1 else [] for g, ids in groepen.items()}
    per_tender = {k: v for k, v in per_tender.items() if v}

    def lijst(ix):
        return '[' + ','.join('P[%d]' % i for i in ix) + ']'

    def tabel(per):
        return '{' + ','.join(_json(k) + ':' + lijst(ix) for k, ix in per.items()) + '}'

    regels = [
        '// GEGENEREERD door tools/maak_tenderinvoer.py uit contracten/regels/invoer-per-tendersoort.yaml. '
        'Niet met de hand wijzigen.',
        '(function (root) {',
        '  var CS = root.CS = root.CS || {};',
        '  // Concept, opgesteld met behulp van AI, nog niet getoetst door een inkoopdeskundige. Geen juridisch advies.',
        '  // Het veld bepaalt niets over het niveau: het zegt alleen welke gegevens er zijn. '
        'De vaste regels beslissen daarna.',
        '  // veld = { id, label, type: tekst|getal|keuze|janee, voedt, waarde?, opties?, standaard?, min?, uitleg?, '
        'gegevens: [{ veldgroep | soort }] }',
        '  var P = ' + _json(pool) + ';',
        '  var ti = CS.tenderinvoer = { status: "voorlopig", bron: "invoer-per-tendersoort.yaml", versie: '
        + _json(data.get('versie')) + ' };',
        '  ti.algemeen = ' + lijst(algemeen) + ';',
        '  ti.perGroep = ' + tabel(per_groep) + ';',
        '  ti.perTender = ' + tabel(per_tender) + ';',
        '  var GROEP = ' + _json(groep_van) + ';',
        '  var LICHT = ' + _json(licht) + ';',
        TENDERINVOER_RUNTIME,
        "})(typeof window !== 'undefined' ? window : globalThis);",
    ]
    uit = _schrijf('tenderinvoer.js', '\n'.join(regels) + '\n')
    return f'{uit} ({len(soorten)} tendersoorten, {len(pool)} vragen)'


# --- 2. selectieregels.js ---

def genereer_selectieregels():
    eisen = _lees_yaml('contracten', 'regels', 'eisen.yaml')
    data = {
        'eisen': eisen['eisen'],
        'selectie': _lees_yaml('contracten', 'regels', 'selectie.yaml'),
        'bron': {
            'eisen': 'contracten/regels/eisen.yaml',
            'selectie': 'contracten/regels/selectie.yaml',
            'peildatum': eisen.get('peildatum'),
            'disclaimer': eisen.get('disclaimer'),
            'lezer': 'PyYAML',
        },
    }
    tekst = _cs('// Gegenereerd door tools/regels_naar_js.py uit eisen.yaml en selectie.yaml. Niet met de hand wijzigen.',
                'selectieregels', _json(data).replace('</', '<\\/'))
    uit = _schrijf('selectieregels.js', tekst)
    return f"{uit} ({len(data['eisen'])} eisen, {len(tekst.encode('utf-8'))} bytes)"


# --- 3. sealformule-regels.js ---

SEAL_SCHAAL = {
    'bereik': [0, 1, 2, 3, 4],
    'taak': [0, 1, 2, 3, 4],
    'gegevens': [0, 1, 2, 3, 4],
    'vervangtijd': [0, 1, 2, 3, 4],
    'tijd': [4, 3, 2, 1, 0],  # keuzelijst loopt van snel naar langzaam; schaal andersom
}
# factoren met een vaste keuzelijst: (verwachte labels, waarden)
SEAL_VAST = {
    'scope': (['ja', 'nee'], [True, False]),
    'ondergrens': (['ja', 'nee'], [3, 0]),
    'wettelijk_minimum': (['nee', 'ja, met vindplaats'], [0, 1]),
}
SCOPE_SLEUTEL = ['host', 'toegang', 'licentie']


def _seal_opties(factor, keuze, factoren):
    delen = [x.strip() for x in keuze.split(' | ')]
    if factor in SEAL_SCHAAL:
        waarden = SEAL_SCHAAL[factor]
        assert len(delen) == len(waarden), (factor, delen)
        ankers = factoren[factor].get('ankers')
        toelichting = [factoren[factor][w] for w in waarden]
        voorbeeld = [ankers.get(w) if isinstance(ankers, dict) else None for w in waarden]
    elif factor in SEAL_VAST:
        labels, waarden = SEAL_VAST[factor]
        assert delen == labels, delen
        toelichting = ['', '']
        if factor == 'ondergrens':
            toelichting = [factoren[factor][w] for w in waarden]
        elif factor == 'wettelijk_minimum':
            toelichting = ['', factoren[factor]['uitleg']]
        voorbeeld = [None, None]
    else:
        raise ValueError('Onbekende factor in invulhulp: ' + factor)
    return [{'waarde': w, 'label': lab, 'toelichting': t, 'voorbeeld': v}
            for w, lab, t, v in zip(waarden, delen, toelichting, voorbeeld)]


def genereer_sealformule():
    y = _lees_yaml('seal-formule', 'seal-formule.yaml')
    vragen, sc = [], 0
    for v in y['invulhulp']['vragen']:
        fa = v['factor']
        q = {'factor': fa, 'vraag': v['vraag'], 'keuzelijst': v['keuze'],
             'opties': _seal_opties(fa, v['keuze'], y['factoren'])}
        if fa == 'scope':
            q['id'] = SCOPE_SLEUTEL[sc]
            q['bron_vraag'] = y['scope_vragen'][SCOPE_SLEUTEL[sc]]
            sc += 1
        else:
            q['id'] = fa
        vragen.append(q)
    assert sc == 3
    k = y['kalibratie']
    velden = ('taak', 'tijd', 'vervangtijd', 'gegevens', 'scope')
    data = {
        'versie': y['versie'],
        'bron': y['bron'],
        'vragen': vragen,
        'toegang_uitgesloten': {
            'vraag': y['factoren']['toegang_uitgesloten']['uitleg'],
            'opties': [{'waarde': True, 'label': 'ja'}, {'waarde': False, 'label': 'nee'}],
        },
        'wettelijk_minimum': {'uitleg': y['factoren']['wettelijk_minimum']['uitleg']},
        'scope_uitkomst': y['scope_vragen']['uitkomst'],
        **{sleutel: y[sleutel] for sleutel in ('scope', 'toegang_regel', 'invulregel', 'parameters')},
        **{sleutel: y['formule'][sleutel] for sleutel in ('gewichten_score', 'geldt_voor', 'motivering')},
        'status': y['bron']['framework'],
        'kalibratie': {
            'per_tendersoort': {sid: {naam: w[i] for i, naam in enumerate(velden)}
                                for sid, w in k['per_tendersoort'].items()},
            **{sleutel: k[sleutel] for sleutel in
               ('bereik_uit_soort_organisatie', 'ondergrens_per_tendersoort', 'taak4_minimum')},
        },
    }
    tekst = _cs('// Gegenereerd door tools/maak_sealformule.py uit seal-formule/seal-formule.yaml. '
                'Niet met de hand wijzigen.', 'sealformuleRegels', _json(data))
    uit = _schrijf('sealformule-regels.js', tekst)
    return f"{uit} ({len(vragen)} vragen, {len(tekst)} tekens)"


# --- 4. matrix-regels.js ---

def genereer_matrix():
    m = _lees_yaml('seal-formule', 'matrix-k-d.yaml')
    s = _lees_yaml('seal-formule', 'kd-per-soort.yaml')
    uit_matrix = ('versie', 'licentie', 'vloer', 'K_regels', 'D_regels', 'bsn_grens', 'matrix', 'k4_streefniveau',
                  'atlas_vloer', 'integriteit5_min', 'verzwaring', 'zeer_gevoelig')
    data = {sleutel: m[sleutel] for sleutel in uit_matrix}
    data.update({sleutel: s[sleutel] for sleutel in ('label', 'd_per_gegevenssoort', 'soorten')})
    kop = ('// Gegenereerd door site/tools/maak_matrix.py uit seal-formule/matrix-k-d.yaml en kd-per-soort.yaml. '
           'Niet met de hand wijzigen.')
    uit = _schrijf('matrix-regels.js', _cs(kop, 'matrixRegels', _json(data, sort_keys=True)))
    return f"{uit} ({len(s['soorten'])} soorten)"


# --- 5. vergelijkbare-tenders.js ---

def genereer_vergelijkbare_tenders():
    import openpyxl

    bron = REPO / 'onderzoek' / 'tenders-ingedeeld.xlsx'
    if not bron.exists():
        raise FileNotFoundError(f'Bronbestand ontbreekt: {bron}')
    pref = 'https://www.tenderned.nl/tenderned-tap/aankondigingen/'
    rang = {'hoog': 0, 'middel': 1, 'laag': 2}
    per = {}
    wb = openpyxl.load_workbook(bron, read_only=True)
    try:
        for i, rij in enumerate(wb['Tenders'].iter_rows(values_only=True)):
            if i == 0:
                continue
            org, _, titel, datum, _, cpvo, url, sid, _, _, zek, _, _ = rij[:13]
            if not sid or sid == 'buiten-indeling' or not titel or not url:
                continue
            per.setdefault(sid, []).append((
                rang.get(zek, 3), str(datum or '')[:10], str(titel).strip(),
                str(org or '').strip(), str(cpvo or '').strip(), str(url).strip(),
            ))
    finally:
        wb.close()

    orgs, cpvs = {}, {}

    def idx(tabel, waarde):
        return tabel.setdefault(waarde, len(tabel))

    data = {}
    for sid in sorted(per):
        # zekerste eerst, dan nieuwste datum, dan titel en url
        rijen = sorted(per[sid], key=lambda t: (t[0], tuple(-ord(c) for c in t[1]), t[2], t[5]))
        uit_lijst, gezien = [], set()
        for _, d, titel, org, cpvo, url in rijen:
            if titel.lower() in gezien:
                continue
            gezien.add(titel.lower())
            jaar = int(d[:4]) if d[:4].isdigit() else 0
            uit_lijst.append([titel[:110], idx(orgs, org), jaar, idx(cpvs, cpvo), url.removeprefix(pref)])
            if len(uit_lijst) >= 60:     # hooguit zoveel voorbeelden per soort
                break
        data[sid] = uit_lijst

    kop = ('// GEGENEREERD door tools/maak_vergelijkbare_tenders.py uit onderzoek/tenders-ingedeeld.xlsx. '
           'Niet met de hand wijzigen.\n'
           '// t[tendersoort] = [titel, organisatie-index, jaar, cpv-omschrijving-index, tenderned-id]')
    payload = _json({'o': list(orgs), 'c': list(cpvs), 'p': pref, 't': data})
    uit = _schrijf('vergelijkbare-tenders.js', _cs(kop, 'vergelijkbareTenders', payload, eenregel=True))
    return f'{uit} ({sum(len(v) for v in data.values())} tenders, {len(data)} soorten)'


# --- 6. kantoor-status.js ---

def genereer_kantoor_status():
    """Genereert site/js/kantoor-status.js uit wetwacht/data/ of anders wetwacht/demo/data/."""
    uit = SITE_JS / 'kantoor-status.js'
    bron = next((b for b in ('wetwacht/data', 'wetwacht/demo/data') if (REPO / b / 'voorstellen.json').exists()), None)
    if not bron:
        raise FileNotFoundError('Geen Wetwacht-voorstellen gevonden in wetwacht/data/ of wetwacht/demo/data/')
    melding = _draai(sys.executable, '-m', 'wetwacht', 'sitestatus', '--uit', str(uit))
    return f'{uit.relative_to(REPO)} (uit {bron}; {melding})'


# --- 7. bijlagen-data.js ---

def genereer_bijlagen():
    return _draai('node', str(HIER / 'maak_bijlagen.mjs'))


STAPPEN = {
    'tenderinvoer': genereer_tenderinvoer,
    'selectieregels': genereer_selectieregels,
    'sealformule': genereer_sealformule,
    'matrix': genereer_matrix,
    'vergelijkbare_tenders': genereer_vergelijkbare_tenders,
    'kantoor_status': genereer_kantoor_status,
    'bijlagen': genereer_bijlagen,
}


def genereer_alles(alleen=None, stil=False, zonder=None):
    regels = []
    for naam in [alleen] if alleen else [n for n in STAPPEN if n != zonder]:
        if naam not in STAPPEN:
            raise ValueError(f'Onbekende site-generator: {naam}. Kies uit: {", ".join(STAPPEN)}')
        regels.append(STAPPEN[naam]())
        if not stil:
            print(f'  {naam}: {regels[-1]}')
    return regels


def main(argv=None):
    p = argparse.ArgumentParser(description='Genereer afgeleide JS-databestanden voor site/js/.')
    keuze = p.add_mutually_exclusive_group()
    keuze.add_argument('--alleen', choices=list(STAPPEN), help='Draai slechts één generator.')
    keuze.add_argument('--zonder', choices=list(STAPPEN), help='Draai alle generators behalve deze.')
    a = p.parse_args(argv)
    genereer_alles(alleen=a.alleen, zonder=a.zonder)
    return 0


if __name__ == '__main__':
    sys.exit(main())
