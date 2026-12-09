# -*- coding: utf-8 -*-
"""Genereert js/tenderinvoer.js (CS.tenderinvoer) uit contracten/regels/invoer-per-tendersoort.yaml.

    python3 tools/maak_tenderinvoer.py [pad/naar/invoer-per-tendersoort.yaml]

De yaml is de enige bron: vragen, opties, uitleg en de vlag lichte_route komen er letterlijk uit.
Vereist PyYAML (de yaml gebruikt ankers en verwijzingen).
"""
import json
import os
import re
import sys

try:
    import yaml
except ImportError:
    sys.exit('PyYAML ontbreekt: pip install pyyaml')

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', 'js', 'tenderinvoer.js')
STANDAARD = os.path.join(HIER, '..', '..', 'contracten', 'regels', 'invoer-per-tendersoort.yaml')


def lees_bron(pad):
    with open(pad, encoding='utf-8') as f:
        tekst = f.read()
    return yaml.safe_load(tekst), tekst


def licht_uitleg(tekst):
    """De toelichting op lichte_route staat als commentaar bovenaan de yaml."""
    m = re.search(r'^#\s*lichte_route:\s*true bij (.+?)\s*$', tekst, re.M)
    if not m:
        sys.exit('Geen toelichting op lichte_route gevonden in de yaml (regel "# lichte_route: true bij ...").')
    return m.group(1).rstrip('.')


def maak_veld(v):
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


def main():
    pad = sys.argv[1] if len(sys.argv) > 1 else STANDAARD
    data, tekst = lees_bron(pad)
    uitleg = licht_uitleg(tekst)
    soorten = data['tendersoorten']

    pool, index = [], {}

    def zet(veld):
        sleutel = json.dumps(veld, sort_keys=True, ensure_ascii=False)
        if sleutel not in index:
            index[sleutel] = len(pool)
            pool.append(veld)
        return index[sleutel]

    algemeen = None
    per_tender = {}
    groep_van = {}
    licht = {}
    for t in soorten:
        groep_van[t['id']] = t['groep']
        velden = [zet(maak_veld(v)) for v in t['vragen']]
        # De algemene vraag(en): wat in elke tendersoort als eerste staat.
        per_tender[t['id']] = velden
        if t.get('lichte_route') is True:
            licht[t['id']] = {
                'label': t['label'],
                'reden': 'Lichte route: ' + t['label'] + ' valt onder ' + uitleg + '.'
            }

    # Algemeen: vragen die in alle tendersoorten voorkomen.
    gemeen = set.intersection(*[set(v) for v in per_tender.values()])
    algemeen = [i for i in next(iter(per_tender.values())) if i in gemeen]
    for k in per_tender:
        per_tender[k] = [i for i in per_tender[k] if i not in gemeen]

    # Per groep: vragen die in elke tendersoort van de groep voorkomen (groep met minstens twee soorten).
    per_groep = {}
    groepen = {}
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

    r = []
    r.append('// GEGENEREERD door tools/maak_tenderinvoer.py uit contracten/regels/invoer-per-tendersoort.yaml. Niet met de hand wijzigen.')
    r.append('(function (root) {')
    r.append('  var CS = root.CS = root.CS || {};')
    r.append('  // Concept, opgesteld met behulp van AI, nog niet getoetst door een inkoopdeskundige. Geen juridisch advies.')
    r.append('  // Het veld bepaalt niets over het niveau: het zegt alleen welke gegevens er zijn. De vaste regels beslissen daarna.')
    r.append('  // veld = { id, label, type: tekst|getal|keuze|janee, voedt, waarde?, opties?, standaard?, min?, uitleg?, gegevens: [{ veldgroep | soort }] }')
    r.append('  var P = ' + j(pool) + ';')
    r.append('  var ti = CS.tenderinvoer = { status: "voorlopig", bron: "invoer-per-tendersoort.yaml", versie: ' + j(data.get('versie')) + ' };')
    r.append('  ti.algemeen = ' + lijst(algemeen) + ';')
    r.append('  ti.perGroep = {' + ','.join(j(g) + ':' + lijst(ix) for g, ix in per_groep.items()) + '};')
    r.append('  ti.perTender = {' + ','.join(j(k) + ':' + lijst(ix) for k, ix in per_tender.items()) + '};')
    r.append('  var GROEP = ' + j(groep_van) + ';')
    r.append('  var LICHT = ' + j(licht) + ';')
    r.append(RUNTIME)
    r.append('})(typeof window !== \'undefined\' ? window : globalThis);')
    with open(UIT, 'w', encoding='utf-8') as f:
        f.write('\n'.join(r) + '\n')
    print('geschreven: %s (%d tendersoorten, %d lichte route, %d vragen in pool)' % (os.path.normpath(UIT), len(soorten), len(licht), len(pool)))


RUNTIME = r'''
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

if __name__ == '__main__':
    main()
