# -*- coding: utf-8 -*-
"""Genereert alle afgeleide JavaScript-databestanden in site/js/ uit de bronbestanden in deze repo.

    python3 site/tools/genereer.py                     # alles
    python3 site/tools/genereer.py --alleen <naam>     # één bestand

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

def _lees_yaml(pad):
    return yaml.safe_load(Path(pad).read_text(encoding='utf-8'))


def _schrijf_cs(doel, kop, eigenschap, data, *, sort_keys=False, ontsnap_sluit=False, eenregel=False):
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=sort_keys)
    if ontsnap_sluit:
        payload = payload.replace('</', '<\\/')
    if eenregel:
        tekst = (
            f'{kop}\n'
            f'(function (root) {{ var CS = root.CS = root.CS || {{}}; CS.{eigenschap} = {payload}; }})'
            '(typeof globalThis !== "undefined" ? globalThis : this);\n'
        )
    else:
        tekst = (
            f'{kop}\n'
            '(function (root) {\n'
            '  var CS = root.CS = root.CS || {};\n'
            f'  CS.{eigenschap} = {payload};\n'
            "})(typeof globalThis !== 'undefined' ? globalThis : this);\n"
        )
    Path(doel).write_text(tekst, encoding='utf-8')
    return tekst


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
    for sleutel in ('waarde', 'opties', 'standaard', 'min', 'uitleg'):
        if sleutel in v and v[sleutel] is not None:
            veld[sleutel] = v[sleutel]
    gegevens = []
    voedt = v.get('voedt') or ''
    if v['type'] == 'janee' and voedt == 'scope.veldgroepen':
        gegevens.append({'veldgroep': v['waarde']})
    elif v['type'] == 'janee' and voedt == 'scope.datasoorten':
        gegevens.append({'soort': v['waarde']})
    veld['gegevens'] = gegevens
    return veld


def genereer_tenderinvoer(bron=None):
    pad = Path(bron) if bron else REPO / 'contracten' / 'regels' / 'invoer-per-tendersoort.yaml'
    tekst = pad.read_text(encoding='utf-8')
    data = yaml.safe_load(tekst)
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

    soorten = data['tendersoorten']
    per_tender, groep_van, licht = {}, {}, {}
    for t in soorten:
        groep_van[t['id']] = t['groep']
        per_tender[t['id']] = [zet(_maak_invoerveld(v)) for v in t['vragen']]
        if t.get('lichte_route') is True:
            licht[t['id']] = {
                'label': t['label'],
                'reden': 'Lichte route: ' + t['label'] + ' valt onder ' + uitleg + '.',
            }

    gemeen = set.intersection(*[set(v) for v in per_tender.values()])
    algemeen = [i for i in next(iter(per_tender.values())) if i in gemeen]
    for k in per_tender:
        per_tender[k] = [i for i in per_tender[k] if i not in gemeen]

    per_groep, groepen = {}, {}
    for tid, g in groep_van.items():
        groepen.setdefault(g, []).append(tid)
    for g, ids in groepen.items():
        if len(ids) < 2:
            per_groep[g] = []
            continue
        gem = set.intersection(*[set(per_tender[i]) for i in ids])
        per_groep[g] = [i for i in per_tender[ids[0]] if i in gem]
        for i in ids:
            per_tender[i] = [x for x in per_tender[i] if x not in gem]
    per_tender = {k: v for k, v in per_tender.items() if v}

    def j(x):
        return json.dumps(x, ensure_ascii=False, separators=(',', ':'))

    def lijst(ix):
        return '[' + ','.join('P[%d]' % i for i in ix) + ']'

    regels = [
        '// GEGENEREERD door tools/maak_tenderinvoer.py uit contracten/regels/invoer-per-tendersoort.yaml. Niet met de hand wijzigen.',
        '(function (root) {',
        '  var CS = root.CS = root.CS || {};',
        '  // Concept, opgesteld met behulp van AI, nog niet getoetst door een inkoopdeskundige. Geen juridisch advies.',
        '  // Het veld bepaalt niets over het niveau: het zegt alleen welke gegevens er zijn. De vaste regels beslissen daarna.',
        '  // veld = { id, label, type: tekst|getal|keuze|janee, voedt, waarde?, opties?, standaard?, min?, uitleg?, gegevens: [{ veldgroep | soort }] }',
        '  var P = ' + j(pool) + ';',
        '  var ti = CS.tenderinvoer = { status: "voorlopig", bron: "invoer-per-tendersoort.yaml", versie: ' + j(data.get('versie')) + ' };',
        '  ti.algemeen = ' + lijst(algemeen) + ';',
        '  ti.perGroep = {' + ','.join(j(g) + ':' + lijst(ix) for g, ix in per_groep.items()) + '};',
        '  ti.perTender = {' + ','.join(j(k) + ':' + lijst(ix) for k, ix in per_tender.items()) + '};',
        '  var GROEP = ' + j(groep_van) + ';',
        '  var LICHT = ' + j(licht) + ';',
        TENDERINVOER_RUNTIME,
        "})(typeof window !== 'undefined' ? window : globalThis);",
    ]
    uit = SITE_JS / 'tenderinvoer.js'
    uit.write_text('\n'.join(regels) + '\n', encoding='utf-8')
    return f'{uit.relative_to(REPO)} ({len(soorten)} tendersoorten, {len(pool)} vragen)'


# --- 2. selectieregels.js ---

def genereer_selectieregels(regels_map=None):
    map_ = Path(regels_map) if regels_map else REPO / 'contracten' / 'regels'
    eisen = _lees_yaml(map_ / 'eisen.yaml')
    selectie = _lees_yaml(map_ / 'selectie.yaml')
    data = {
        'eisen': eisen['eisen'],
        'selectie': selectie,
        'bron': {
            'eisen': 'contracten/regels/eisen.yaml',
            'selectie': 'contracten/regels/selectie.yaml',
            'peildatum': eisen.get('peildatum'),
            'disclaimer': eisen.get('disclaimer'),
            'lezer': 'PyYAML',
        },
    }
    uit = SITE_JS / 'selectieregels.js'
    tekst = _schrijf_cs(
        uit,
        '// Gegenereerd door tools/regels_naar_js.py uit eisen.yaml en selectie.yaml. Niet met de hand wijzigen.',
        'selectieregels',
        data,
        ontsnap_sluit=True,
    )
    return f"{uit.relative_to(REPO)} ({len(data['eisen'])} eisen, {len(tekst.encode('utf-8'))} bytes)"


# --- 3. sealformule-regels.js ---

SEAL_SCHAAL = {
    'bereik': [0, 1, 2, 3, 4],
    'taak': [0, 1, 2, 3, 4],
    'gegevens': [0, 1, 2, 3, 4],
    'vervangtijd': [0, 1, 2, 3, 4],
    'tijd': [4, 3, 2, 1, 0],  # keuzelijst loopt van snel naar langzaam; schaal andersom
}
SCOPE_SLEUTEL = ['host', 'toegang', 'licentie']


def _seal_opties(factor, keuze, y):
    delen = [x.strip() for x in keuze.split(' | ')]
    f = y['factoren']
    if factor in SEAL_SCHAAL:
        waarden = SEAL_SCHAAL[factor]
        assert len(delen) == len(waarden), (factor, delen)
        ank = f[factor].get('ankers')
        return [
            {
                'waarde': w,
                'label': lab,
                'toelichting': f[factor][w],
                'voorbeeld': ank.get(w) if isinstance(ank, dict) else None,
            }
            for lab, w in zip(delen, waarden)
        ]
    if factor == 'scope':
        assert delen == ['ja', 'nee'], delen
        return [
            {'waarde': True, 'label': 'ja', 'toelichting': '', 'voorbeeld': None},
            {'waarde': False, 'label': 'nee', 'toelichting': '', 'voorbeeld': None},
        ]
    if factor == 'ondergrens':
        assert delen == ['ja', 'nee'], delen
        return [
            {'waarde': 3, 'label': 'ja', 'toelichting': f['ondergrens'][3], 'voorbeeld': None},
            {'waarde': 0, 'label': 'nee', 'toelichting': f['ondergrens'][0], 'voorbeeld': None},
        ]
    if factor == 'wettelijk_minimum':
        assert delen == ['nee', 'ja, met vindplaats'], delen
        return [
            {'waarde': 0, 'label': 'nee', 'toelichting': '', 'voorbeeld': None},
            {'waarde': 1, 'label': 'ja, met vindplaats', 'toelichting': f['wettelijk_minimum']['uitleg'], 'voorbeeld': None},
        ]
    raise ValueError('Onbekende factor in invulhulp: ' + factor)


def genereer_sealformule(bron=None):
    pad = Path(bron) if bron else REPO / 'seal-formule' / 'seal-formule.yaml'
    y = _lees_yaml(pad)
    vragen, sc = [], 0
    for v in y['invulhulp']['vragen']:
        fa = v['factor']
        q = {'factor': fa, 'vraag': v['vraag'], 'keuzelijst': v['keuze'], 'opties': _seal_opties(fa, v['keuze'], y)}
        if fa == 'scope':
            q['id'] = SCOPE_SLEUTEL[sc]
            q['bron_vraag'] = y['scope_vragen'][SCOPE_SLEUTEL[sc]]
            sc += 1
        else:
            q['id'] = fa
        vragen.append(q)
    assert sc == 3
    k = y['kalibratie']
    per = {
        sid: {'taak': w[0], 'tijd': w[1], 'vervangtijd': w[2], 'gegevens': w[3], 'scope': w[4]}
        for sid, w in k['per_tendersoort'].items()
    }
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
        'scope': y['scope'],
        'toegang_regel': y['toegang_regel'],
        'invulregel': y['invulregel'],
        'parameters': y['parameters'],
        'gewichten_score': y['formule']['gewichten_score'],
        'geldt_voor': y['formule']['geldt_voor'],
        'motivering': y['formule']['motivering'],
        'status': y['bron']['framework'],
        'kalibratie': {
            'per_tendersoort': per,
            'bereik_uit_soort_organisatie': k['bereik_uit_soort_organisatie'],
            'ondergrens_per_tendersoort': k['ondergrens_per_tendersoort'],
            'taak4_minimum': k['taak4_minimum'],
        },
    }
    uit = SITE_JS / 'sealformule-regels.js'
    tekst = _schrijf_cs(
        uit,
        '// Gegenereerd door tools/maak_sealformule.py uit seal-formule/seal-formule.yaml. Niet met de hand wijzigen.',
        'sealformuleRegels',
        data,
    )
    return f"{uit.relative_to(REPO)} ({len(data['vragen'])} vragen, {len(tekst)} tekens)"


# --- 4. matrix-regels.js ---

def genereer_matrix():
    m = _lees_yaml(REPO / 'seal-formule' / 'matrix-k-d.yaml')
    s = _lees_yaml(REPO / 'seal-formule' / 'kd-per-soort.yaml')
    data = {
        'versie': m['versie'],
        'licentie': m['licentie'],
        'label': s['label'],
        'vloer': m['vloer'],
        'K_regels': m['K_regels'],
        'D_regels': m['D_regels'],
        'bsn_grens': m['bsn_grens'],
        'matrix': m['matrix'],
        'k4_streefniveau': m['k4_streefniveau'],
        'atlas_vloer': m['atlas_vloer'],
        'integriteit5_min': m['integriteit5_min'],
        'verzwaring': m['verzwaring'],
        'zeer_gevoelig': m['zeer_gevoelig'],
        'd_per_gegevenssoort': s['d_per_gegevenssoort'],
        'soorten': s['soorten'],
    }
    uit = SITE_JS / 'matrix-regels.js'
    _schrijf_cs(
        uit,
        '// Gegenereerd door site/tools/maak_matrix.py uit seal-formule/matrix-k-d.yaml en kd-per-soort.yaml. Niet met de hand wijzigen.',
        'matrixRegels',
        data,
        sort_keys=True,
    )
    return f"{uit.relative_to(REPO)} ({len(s['soorten'])} soorten)"


# --- 5. vergelijkbare-tenders.js ---

def genereer_vergelijkbare_tenders(max_per_soort=60):
    import openpyxl

    bron = REPO / 'onderzoek' / 'tenders-ingedeeld.xlsx'
    if not bron.exists():
        raise FileNotFoundError(f'Bronbestand ontbreekt: {bron}')
    pref = 'https://www.tenderned.nl/tenderned-tap/aankondigingen/'
    rang = {'hoog': 0, 'middel': 1, 'laag': 2}
    per = {}
    wb = openpyxl.load_workbook(bron, read_only=True)
    try:
        ws = wb['Tenders']
        for i, rij in enumerate(ws.iter_rows(values_only=True)):
            if i == 0:
                continue
            org, _, titel, datum, _, cpvo, url, sid, _, _, zek, _, _ = rij[:13]
            if not sid or sid == 'buiten-indeling' or not titel or not url:
                continue
            per.setdefault(sid, []).append((
                rang.get(zek, 3),
                str(datum or '')[:10],
                str(titel).strip(),
                str(org or '').strip(),
                str(cpvo or '').strip(),
                str(url).strip(),
            ))
    finally:
        wb.close()

    orgs, cpvs = {}, {}

    def idx(tabel, waarde):
        if waarde not in tabel:
            tabel[waarde] = len(tabel)
        return tabel[waarde]

    data = {}
    for sid in sorted(per):
        rijen = sorted(per[sid], key=lambda t: (t[0], tuple(-ord(c) for c in t[1]), t[2], t[5]))
        uit_lijst, gezien = [], set()
        for _, d, titel, org, cpvo, url in rijen:
            if titel.lower() in gezien:
                continue
            gezien.add(titel.lower())
            u = url[len(pref):] if url.startswith(pref) else url
            uit_lijst.append([titel[:110], idx(orgs, org), int(d[:4]) if d[:4].isdigit() else 0, idx(cpvs, cpvo), u])
            if len(uit_lijst) >= max_per_soort:
                break
        data[sid] = uit_lijst

    uit = SITE_JS / 'vergelijkbare-tenders.js'
    kop = (
        '// GEGENEREERD door tools/maak_vergelijkbare_tenders.py uit onderzoek/tenders-ingedeeld.xlsx. Niet met de hand wijzigen.\n'
        '// t[tendersoort] = [titel, organisatie-index, jaar, cpv-omschrijving-index, tenderned-id]'
    )
    _schrijf_cs(uit, kop, 'vergelijkbareTenders', {'o': list(orgs), 'c': list(cpvs), 'p': pref, 't': data}, eenregel=True)
    return f'{uit.relative_to(REPO)} ({sum(len(v) for v in data.values())} tenders, {len(data)} soorten)'


# --- 6. kantoor-status.js ---

def genereer_kantoor_status():
    """Genereert site/js/kantoor-status.js uit wetwacht/data/ of anders wetwacht/demo/data/."""
    uit = SITE_JS / 'kantoor-status.js'
    data_bron = REPO / 'wetwacht' / 'data' / 'voorstellen.json'
    demo_bron = REPO / 'wetwacht' / 'demo' / 'data' / 'voorstellen.json'
    if not data_bron.exists() and not demo_bron.exists():
        raise FileNotFoundError('Geen Wetwacht-voorstellen gevonden in wetwacht/data/ of wetwacht/demo/data/')
    res = subprocess.run(
        [sys.executable, '-m', 'wetwacht', 'sitestatus', '--uit', str(uit)],
        cwd=str(REPO),
        check=True,
        capture_output=True,
        text=True,
    )
    bron_label = 'wetwacht/data' if data_bron.exists() else 'wetwacht/demo/data'
    return f'{uit.relative_to(REPO)} (uit {bron_label}; {res.stdout.strip()})'


# --- 7. bijlagen-data.js ---

def genereer_bijlagen():
    res = subprocess.run(
        ['node', str(HIER / 'maak_bijlagen.mjs')],
        cwd=str(REPO),
        check=True,
        capture_output=True,
        text=True,
    )
    return res.stdout.strip()


STAPPEN = {
    'tenderinvoer': genereer_tenderinvoer,
    'selectieregels': genereer_selectieregels,
    'sealformule': genereer_sealformule,
    'matrix': genereer_matrix,
    'vergelijkbare_tenders': genereer_vergelijkbare_tenders,
    'kantoor_status': genereer_kantoor_status,
    'bijlagen': genereer_bijlagen,
}


def genereer_alles(alleen=None, stil=False):
    namen = [alleen] if alleen else list(STAPPEN)
    regels = []
    for naam in namen:
        if naam not in STAPPEN:
            raise ValueError(f'Onbekende site-generator: {naam}. Kies uit: {", ".join(STAPPEN)}')
        melding = STAPPEN[naam]()
        regels.append(melding)
        if not stil:
            print(f'  {naam}: {melding}')
    return regels


def main(argv=None):
    p = argparse.ArgumentParser(description='Genereer afgeleide JS-databestanden voor site/js/.')
    p.add_argument('--alleen', choices=list(STAPPEN), help='Draai slechts één generator.')
    a = p.parse_args(argv)
    genereer_alles(alleen=a.alleen)
    return 0


if __name__ == '__main__':
    sys.exit(main())
