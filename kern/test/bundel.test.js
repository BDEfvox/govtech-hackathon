// De gegevensbundel: vorm, volledigheid en gelijkheid met de logica van de site.
// Draaien: node --test kern/test/   (de controles van de bouwstap zelf staan in test_bundel.py)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { BUNDEL } from '../gegevens/bundel.js';
import { plekkenVan } from '../eisen.js';
import { CS } from './oude-site.js';   // de rekenregels van de oude site, om naast te leggen

const kopie = (x) => JSON.parse(JSON.stringify(x));
// Stand 10 december 2026. 119 = 115 + 4 plekken uit de concept-eisen uit tenders (tender-dpia 1, tender-verzekering 3), zonder meetregel: 93 + 4 = 97.
const PLEKKEN_IN_DE_BIBLIOTHEEK = 119, PLEKKEN_ZONDER_MEETREGEL = 97;   // zie de test over open plekken
const SITE_GEGEVENS = ['openbaar', 'wettelijk', 'persoonsgegevens', 'identificatienummer', 'bijzonder', 'levensgevaar', 'staatsgeheim'];
// Elke deelverzameling van de zeven gegevenssoorten die de site kent.
const DEELSETS = Array.from({ length: 2 ** SITE_GEGEVENS.length }, (_, n) => SITE_GEGEVENS.filter((_, i) => n & (1 << i)));

// De bundel in de vorm van CS.matrixRegels; `bron` is de bundel of de bundel zonder correcties.
function alsMatrixRegels({ matrix, soorten }) {
  return { ...kopie(matrix), soorten: Object.fromEntries(Object.entries(soorten).map(([id, { naam, groep, ...s }]) => [id, { ...s, atlas: null }])) };
}
function zonderCorrecties() {
  const uit = { matrix: kopie(BUNDEL.matrix), soorten: kopie(BUNDEL.soorten) };
  for (const c of [...BUNDEL.correcties].reverse()) {
    const delen = c.pad.split('.');
    const doel = delen.slice(0, -1).reduce((o, k) => o[k], uit);
    if (c.was === null) delete doel[delen.at(-1)];
    else doel[delen.at(-1)] = c.was;
  }
  return uit;
}
// Alle uitkomsten van CS.matrix.voorstel per tendersoort, met de regels uit `regels` (null: die van de site).
function uitkomsten(regels) {
  const cs = CS, eigen = cs.matrixRegels;
  if (regels) cs.matrixRegels = regels;
  try {
    return Object.fromEntries(Object.keys(BUNDEL.soorten).map((tender) => [tender, JSON.stringify(DEELSETS.map((datasoorten) => cs.matrix.voorstel({ tender, datasoorten })))]));
  } finally { cs.matrixRegels = eigen; }
}

test('bundel.js heeft precies de sleutels uit het ontwerp en staat op één regel', () => {
  const code = fs.readFileSync(new URL('../gegevens/bundel.js', import.meta.url), 'utf8');
  assert.equal(code.trimEnd().split('\n').length, 3, 'twee regels commentaar en de bundel op één regel');
  assert.equal(fs.existsSync(new URL('../gegevens/bundel.json', import.meta.url)), false, 'niemand leest bundel.json; alleen bundel.js bestaat');
  assert.deepEqual(Object.keys(BUNDEL), ['versie', 'bronbestanden', 'matrix', 'soorten', 'gegevenssoorten', 'eisen', 'selectie', 'herkenning', 'voorbeelden', 'teksten', 'correcties']);
  assert.match(BUNDEL.versie, /^\d{4}-\d{2}-\d{2}\.[0-9a-f]{8}$/);
  assert.equal(BUNDEL.eisen.length, 147);
  assert.equal(Object.keys(BUNDEL.soorten).length, 107);
  for (const [id, s] of Object.entries(BUNDEL.soorten)) {
    // Een wettelijk minimum is er alleen als de tabel er een noemt, en dan altijd met zijn vindplaats.
    const vast = Object.keys(s).filter((k) => k !== 'wettelijk_minimum' && k !== 'wettelijk_bron').sort();
    assert.deepEqual(vast, ['b', 'd', 'formeel', 'groep', 'naam', 'onderbouwing', 'stap0', 'vervangtijd_band', 'verzwaring'], id);
    assert.equal(Boolean(s.wettelijk_minimum), Boolean(s.wettelijk_bron), id);
  }
});

test('geen enkel veld van SVB of ATLAS', () => {
  const sleutels = new Set();
  JSON.stringify(BUNDEL, (k, v) => { sleutels.add(k); return v; });
  assert.deepEqual([...sleutels].filter((k) => /^svb|^atlas/i.test(k)), []);
});

test('zonder correcties rekent de bundel precies als de site; met correcties wijken alleen de genoemde soorten af', () => {
  const site = uitkomsten(null);
  const oud = uitkomsten(alsMatrixRegels(zonderCorrecties()));
  assert.deepEqual(Object.keys(site).filter((id) => site[id] !== oud[id]), []);
  const nieuw = uitkomsten(alsMatrixRegels(BUNDEL));
  const genoemd = [...new Set(BUNDEL.correcties.filter((c) => c.pad.startsWith('soorten.')).map((c) => c.pad.split('.')[1]))];
  assert.deepEqual(Object.keys(site).filter((id) => site[id] !== nieuw[id]).sort(), genoemd.sort());
});

test('de bundel heeft de tabel, de eisen en de selectieregels van de site, zonder svb', () => {
  const cs = CS;
  assert.deepEqual(Object.keys(BUNDEL.soorten), cs.tendersoorten.map((t) => t.id));
  // Zonder svb (regel 4 in systeem/INTERN.md) en zonder de velden die geen module leest (bouw_bundel.py).
  // Het bronveld van de site is in de bundel gesplitst in een openbare bron en de interne herkomst (werkdocumenten).
  const zonderBron = ({ bron, herkomst_intern, ...e }) => e;
  assert.deepEqual(BUNDEL.eisen.map(zonderBron), cs.selectieregels.eisen.map(({ svb, motivering, verband, status, ...e }) => zonderBron(e)));
  assert.deepEqual(BUNDEL.selectie, cs.selectieregels.selectie);
  const { soorten, atlas_vloer: weg, ...siteMatrix } = cs.matrixRegels;
  assert.deepEqual(zonderCorrecties().matrix, siteMatrix);
});

test('gegevenssoorten: oplopend in D, D uit de tabel en elke D-regel die iets kan veranderen is bereikbaar', () => {
  const ds = BUNDEL.gegevenssoorten.map((g) => g.d);
  assert.deepEqual(ds, [...ds].sort((a, b) => a - b));
  for (const g of BUNDEL.gegevenssoorten) {
    assert.equal(g.d, BUNDEL.matrix.d_per_gegevenssoort[g.id], g.id);
    assert.ok(g.naam && g.voorbeeld && g.trefwoorden.length, g.id);
  }
  const bereikt = new Set(BUNDEL.gegevenssoorten.flatMap((g) => g.regels));
  assert.deepEqual(BUNDEL.matrix.D_regels.filter((r) => r.d >= 3 && r.id !== 'D-TWIJFEL' && !bereikt.has(r.id)).map((r) => r.id), []);
  const alle = [...BUNDEL.gegevenssoorten, ...BUNDEL.herkenning.botsingen].flatMap((g) => g.trefwoorden);
  assert.deepEqual(alle.filter((w) => !/^[a-z0-9]([a-z0-9 -]*[a-z0-9])?\*?$/.test(w)), [], 'kleine letters zonder accenten, hooguit een * aan het eind');
});

test('open plekken: elke plek heeft een meetregel of blijft eerlijk open; het aantal zonder meetregel stijgt niet (Y4)', () => {
  const plekken = BUNDEL.eisen.flatMap((e) => plekkenVan(e.id, e.tekst));
  const zonder = plekken.filter((p) => p.grootheid === null).length;
  // Stand 10 december 2026. Voeg alleen een meetregel toe met een bron; verlaag dan dit getal.
  assert.equal(plekken.length, PLEKKEN_IN_DE_BIBLIOTHEEK);
  assert.ok(zonder <= PLEKKEN_ZONDER_MEETREGEL, zonder + ' van de ' + plekken.length + ' plekken hebben geen meetregel');
  // Geen '[INVULLEN]' zonder dubbele punt: zo'n plek is onzichtbaar voor de kern.
  assert.deepEqual(BUNDEL.eisen.filter((e) => e.tekst.some((lid) => /\[INVULLEN\]/.test(lid))).map((e) => e.id), []);
});

test('herkenning kent elke tendersoort; elke wettelijke vraag heeft een tekst', () => {
  assert.deepEqual(Object.keys(BUNDEL.herkenning.soorten), Object.keys(BUNDEL.soorten));
  for (const id of Object.keys(BUNDEL.soorten)) {
    const alles = BUNDEL.herkenning.soorten[id];
    assert.ok(alles.length, id);
    assert.ok(BUNDEL.herkenning.naamwoorden[id].every((w) => alles.includes(w)), id);
  }
  const afgeleid = BUNDEL.selectie.voorwaarden_afgeleid;
  for (const e of BUNDEL.eisen) {
    const c = e.wettelijk.voorwaarde;
    if (c && !(c in afgeleid)) assert.ok(BUNDEL.teksten.voorwaarden[c], c);
  }
});

test('voorbeelden: twee demo-voorbeelden en de vier casussen als volledige invoer die de kern aanneemt', () => {
  assert.deepEqual(BUNDEL.voorbeelden.map((v) => v.id), ['zaaksysteem', 'bag', 'bag-purmerend', 'amsterdam-hent', 'ggd-hn', 'ggd-forensisch']);
  assert.deepEqual(BUNDEL.voorbeelden.filter((v) => v.invoer.extraTendersoorten.length).map((v) => [v.id, v.invoer.tendersoort, v.invoer.extraTendersoorten]),
    [['amsterdam-hent', 'ict-datacenter', ['ict-beheer']], ['ggd-forensisch', 'soc-ggd', ['ict-saas']]]);
  for (const { id, invoer } of BUNDEL.voorbeelden) {
    assert.deepEqual(Object.keys(invoer), ['naam', 'organisatie', 'organisatieSoort', 'tendersoort', 'extraTendersoorten', 'omschrijving', 'gegevens', 'scope', 'voorwaarden'], id);
    assert.ok(BUNDEL.soorten[invoer.tendersoort], id);
    assert.ok(invoer.extraTendersoorten.every((t) => BUNDEL.soorten[t] && t !== invoer.tendersoort), id);
    assert.deepEqual(Object.keys(invoer.gegevens), BUNDEL.gegevenssoorten.map((g) => g.id), id);
    assert.ok(Object.values(invoer.gegevens).every((a) => a === 'ja' || a === 'nee'), id);
    assert.ok(invoer.scope.leveringsmodel.every((s) => s in BUNDEL.selectie.scopes), id);
  }
});

test('de bundel past in dist/kern.js: bundel.js is een gewone module voor de bundelaar', () => {
  const code = fs.readFileSync(new URL('../gegevens/bundel.js', import.meta.url), 'utf8');
  assert.equal(code.split('\n').filter((r) => /^(import|export)\b/.test(r)).length, 1);
  const require = createRequire(import.meta.url);
  const vm = require('node:vm');
  assert.equal(vm.runInNewContext(code.replace('export const BUNDEL', 'const BUNDEL') + ';BUNDEL.versie'), BUNDEL.versie);
});

test('bron: openbare bron en interne herkomst zijn gesplitst; niets is weggevallen en niets is verzonnen', () => {
  const INTERN = /redteam|contracten-[AB]|eisen\.md|formule-leverancier-loopholes|eigen afleiding|eigen opzet/i;
  const woorden = (t) => new Set(String(t).toLowerCase().split(/[^a-z0-9à-ÿ]+/).filter(Boolean));
  const site = new Map(CS.selectieregels.eisen.map((e) => [e.id, e.bron]));
  for (const e of BUNDEL.eisen) {
    assert.ok(!INTERN.test(e.bron), e.id + ': een werknaam van het team staat in de openbare bron: ' + e.bron);
    // Elk woord uit het bronveld staat in een van beide delen, en omgekeerd (op de uitgeschreven afkorting ESB na).
    const oud = woorden(site.get(e.id)), nu = woorden(e.bron + ' ' + e.herkomst_intern);
    assert.deepEqual([...oud].filter((w) => !nu.has(w)), [], e.id);
    assert.deepEqual([...nu].filter((w) => !oud.has(w) && !['aanbestedingsleidraad', 'hilversum'].includes(w)), [], e.id);
  }
  // De bevinding: zoveel eisen steunen alleen op werk van het team. Het getal mag dalen, niet stil stijgen.
  const zonder = BUNDEL.eisen.filter((e) => !e.bron).map((e) => e.id);
  assert.equal(zonder.length, 22, zonder.join(', '));
  assert.ok(BUNDEL.teksten.bron.eigen_afleiding.startsWith('Geen openbare bron'));
});

test('de aanhef en het slot van de overeenkomst komen uit het bestaande Word-sjabloon', () => {
  const ov = BUNDEL.teksten.overeenkomst;
  assert.ok(ov.titel.includes('{{aankoop}}') && ov.aanhef[0].startsWith('ONDERGETEKENDEN') && ov.overwegingen.length === 3 && ov.slot.length === 3);
  assert.ok(BUNDEL.bronbestanden.some((b) => b.pad === 'contracten/generator/bron/sjabloon.yaml'));
});
