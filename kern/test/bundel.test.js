// De gegevensbundel: vorm, volledigheid en gelijkheid met de logica van de site.
// Draaien: node --test kern/test/   (de controles van de bouwstap zelf staan in test_bundel.py)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { BUNDEL } from '../gegevens/bundel.js';
import '../voorlopig-node.js';   // zet globalThis.CS met de scripts uit site/js

const kopie = (x) => JSON.parse(JSON.stringify(x));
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
  const cs = globalThis.CS, eigen = cs.matrixRegels;
  if (regels) cs.matrixRegels = regels;
  try {
    return Object.fromEntries(Object.keys(BUNDEL.soorten).map((tender) => [tender, JSON.stringify(DEELSETS.map((datasoorten) => cs.matrix.voorstel({ tender, datasoorten })))]));
  } finally { cs.matrixRegels = eigen; }
}

test('bundel.js en bundel.json hebben dezelfde inhoud en precies de sleutels uit het ontwerp', () => {
  const json = JSON.parse(fs.readFileSync(new URL('../gegevens/bundel.json', import.meta.url), 'utf8'));
  assert.deepEqual(json, BUNDEL);
  assert.deepEqual(Object.keys(BUNDEL), ['versie', 'bronbestanden', 'matrix', 'soorten', 'gegevenssoorten', 'eisen', 'selectie', 'herkenning', 'voorbeelden', 'teksten', 'correcties']);
  assert.match(BUNDEL.versie, /^\d{4}-\d{2}-\d{2}\.[0-9a-f]{8}$/);
  assert.equal(BUNDEL.eisen.length, 141);
  assert.equal(Object.keys(BUNDEL.soorten).length, 107);
  for (const [id, s] of Object.entries(BUNDEL.soorten)) {
    assert.deepEqual(Object.keys(s).sort(), ['b', 'd', 'formeel', 'groep', 'naam', 'onderbouwing', 'stap0', 'vervangtijd_band', 'verzwaring'], id);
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
  const cs = globalThis.CS;
  assert.deepEqual(Object.keys(BUNDEL.soorten), cs.tendersoorten.map((t) => t.id));
  assert.deepEqual(BUNDEL.eisen.map(({ plekken, ...e }) => e), cs.selectieregels.eisen.map(({ svb, ...e }) => e));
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

test('open plekken per eis zijn vooraf uitgerekend; het aantal zonder meetregel stijgt niet', () => {
  const plekken = [];
  for (const e of BUNDEL.eisen) {
    const verwacht = [];
    e.tekst.forEach((lid, i) => { for (const m of lid.matchAll(/\[INVULLEN:\s*([^\]]*)\]/g)) verwacht.push({ lid: i, label: m[1].trim() }); });
    assert.deepEqual(e.plekken.map(({ grootheid, ...p }) => p), verwacht, e.id);
    plekken.push(...e.plekken);
  }
  // Verlaag dit getal zodra bouw_bundel.py de grootheid uit de meetregels kan zetten (bevinding Y4).
  assert.ok(plekken.filter((p) => p.grootheid === null).length <= 114, String(plekken.length));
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

test('voorbeelden: de vier casussen als volledige invoer die de kern aanneemt', () => {
  assert.deepEqual(BUNDEL.voorbeelden.map((v) => v.id), ['bag-purmerend', 'amsterdam-hent', 'ggd-hn', 'ggd-forensisch']);
  for (const { id, invoer } of BUNDEL.voorbeelden) {
    assert.deepEqual(Object.keys(invoer), ['naam', 'organisatie', 'organisatieSoort', 'tendersoort', 'omschrijving', 'gegevens', 'scope', 'voorwaarden'], id);
    assert.ok(BUNDEL.soorten[invoer.tendersoort], id);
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
