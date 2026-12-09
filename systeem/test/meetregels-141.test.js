// Herkenning van open plekken op de bibliotheek van 141 (contracten/regels/eisen.yaml na PR 11) én op die van 9 dec (119).
// De oude teksten staan in de opnames (ui/proef/meetbaar-*.json, live gemaakt op de bibliotheek van 119; de
// selectiebestanden in data/ staan sinds PR 11 op 141). De nieuwe teksten staan in data/clausules.json.
// Per aangepaste regel: de oude en de nieuwe zin worden allebei herkend. De ids hieronder zoeken alleen de testdata op;
// de herkenning zelf kijkt nooit naar het id.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plekContext, deelIn, plekEenheid } from '../src/meetregels.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const nieuw = lees('data/clausules.json');
const oud = new Map();
// De 119 ids van 9 dec: gekozen plus afvallers van een opname (dat is de hele bibliotheek van toen).
const oudeIds = new Set();
for (const f of ['ui/proef/meetbaar-zaaksysteem-saas.json', 'ui/proef/meetbaar-bag-purmerend.json']) {
  const m = lees(f).meetbaar;
  assert.equal(m.selectie.bibliotheek.aantal, 119, f);
  for (const c of m.clausules) { oud.set(c.id, c); oudeIds.add(c.id); }
  for (const a of m.selectie.afvallers) oudeIds.add(a.id);
}
const perIdNieuw = new Map(nieuw.clausules.map((c) => [c.id, c]));

/** Indeling van open plek nr `i` van een clausule. */
function deel(c, i) {
  const ctx = plekContext(c, c.openPlekken[i]);
  return { ctx, ...deelIn(ctx) };
}
const naam = (d) => d.grootheid ?? d.feit ?? d.regel ?? d.soort;

/** Een losse zin met één [INVULLEN…], als clausule met één lid. */
function zin(tekst) {
  const m = /\[INVULLEN(?::\s*([^\]]+))?\]/.exec(tekst);
  return { tekst: [tekst], openPlekken: [{ lid: 0, label: (m[1] ?? '').trim(), start: m.index, eind: m.index + m[0].length }] };
}

test('de API kent 141 clausules; alle 119 ids van 9 dec bestaan nog', () => {
  assert.equal(nieuw.aantal, nieuw.clausules.length);
  assert.equal(nieuw.aantal, 141);
  assert.equal(oudeIds.size, 119);
  for (const id of oudeIds) assert.ok(perIdNieuw.has(id), id);
});

test('meldtermijn incident: "uur na ontdekking" (9 dec) en "meldt elk incident … binnen [] uur nadat" (141)', () => {
  assert.equal(naam(deel(oud.get('incidenten'), 0)), 'meldtermijn-incident');
  const n = deel(perIdNieuw.get('incidenten'), 0);
  assert.equal(naam(n), 'meldtermijn-incident');
  assert.deepEqual(plekEenheid(n.ctx, n.grootheid), { vorm: 'getal', eenheden: ['uur'] });
  // Niveau 0: "Leverancier meldt een incident binnen [] uur aan de contactpersoon" is dezelfde grootheid.
  assert.equal(naam(deel(perIdNieuw.get('beveiliging-0'), 0)), 'meldtermijn-incident');
  // Het woord incident moet in dezelfde zin staan als "meldt … binnen".
  const los = zin('Er was een incident. Leverancier meldt de wijziging binnen [INVULLEN: aantal] uur.');
  assert.equal(deelIn(plekContext(los, los.openPlekken[0])).soort, 'onbekend');
});

test('meldtermijn zeggenschap: "maanden vooraf" (9 dec) en "maanden voor de wijziging" (141); de andere termijnen niet', () => {
  assert.equal(naam(deel(oud.get('zeggenschap'), 0)), 'meldtermijn-zeggenschap');
  const z = perIdNieuw.get('zeggenschap');
  assert.equal(naam(deel(z, 0)), 'meldtermijn-zeggenschap');
  // "binnen [] maanden na melding … ontbinden" en "ten hoogste [] maanden" (overstap) zijn andere grootheden: onbekend.
  assert.equal(deel(z, 1).soort, 'onbekend');
  assert.equal(deel(z, 2).soort, 'onbekend');
});

test('overgangsperiode bij sancties: "overgangsperiode van ten minste []" (9 dec) en "blijft de dienst … [] maanden werken" (141)', () => {
  assert.equal(naam(deel(oud.get('sanctiebestendigheid'), 0)), 'overgangsperiode-sanctie');
  const n = deel(perIdNieuw.get('sanctiebestendigheid'), 0);
  assert.equal(naam(n), 'overgangsperiode-sanctie');
  assert.deepEqual(plekEenheid(n.ctx, n.grootheid), { vorm: 'getal', eenheden: ['maand'] });
  // Zonder sanctie of blokkade in het lid is "blijft de dienst … maanden werken" geen overgangsperiode bij sancties.
  const los = zin('Kan dat niet, dan blijft de dienst bovendien ten minste [INVULLEN: aantal] maanden werken.');
  assert.equal(deelIn(plekContext(los, los.openPlekken[0])).soort, 'onbekend');
});

test('verwerkersovereenkomst: "volgens het model [INVULLEN: VNG of rijksmodel]" (141) is het aanbestedingsfeit', () => {
  const d = deel(perIdNieuw.get('verwerkersrelatie'), 0);
  assert.equal(d.soort, 'aanbestedingsfeit');
  assert.equal(d.feit, 'verwerkersovereenkomst');
  // Het oude label (bijlage B) blijft herkend.
  assert.equal(deel(oud.get('bijlage-b'), 0).feit, 'verwerkersovereenkomst');
});

test('ingangsdatum: een kaal label "datum" alleen bij "gaat in op"; een uiterste datum voor bewijs is geen ingangsdatum', () => {
  assert.equal(deel(oud.get('duur'), 0).feit, 'ingangsdatum');
  assert.equal(deel(perIdNieuw.get('duur'), 0).feit, 'ingangsdatum');
  const gaatIn = zin('De overeenkomst gaat in op [INVULLEN: datum].');
  assert.equal(deelIn(plekContext(gaatIn, gaatIn.openPlekken[0])).feit, 'ingangsdatum');
  // 141: "Voorwaardelijk bewijs … geldt tot uiterlijk [INVULLEN: datum]" zou anders de ingangsdatum van het contract krijgen.
  for (const id of ['bewijs', 'bewijs-actueel', 'groeipad-seal']) {
    const c = perIdNieuw.get(id);
    const i = c.openPlekken.findIndex((p) => p.label === 'datum');
    const d = deel(c, i);
    assert.equal(d.soort, 'onbekend', id);
    assert.match(d.toelichting, /in te vullen door inkoper/, id);
  }
});

test('boete als deel van de vergoeding (141) is een beleidskeuze; het boetebedrag blijft dat ook', () => {
  const b = perIdNieuw.get('beschikbaarheid');
  assert.equal(naam(deel(b, 0)), 'beschikbaarheid');
  for (const i of [1, 2, 3]) assert.equal(deel(b, i).regel, 'beleid-boetepercentage', `beschikbaarheid#${i}`);
  const s = perIdNieuw.get('sancties');
  assert.deepEqual([0, 1, 2].map((i) => deel(s, i).regel), ['beleid-boetebedrag', 'beleid-boetebedrag', 'beleid-boetepercentage']);
  assert.equal(deel(s, 3).soort, 'onbekend');
  // Een percentage zonder boete in de zin blijft onbekend (prijsverhoging, stemrechten).
  const prijs = zin('Een prijsverhoging boven [INVULLEN: percentage] per jaar is niet toegestaan.');
  assert.equal(deelIn(plekContext(prijs, prijs.openPlekken[0])).soort, 'onbekend');
  assert.equal(deel(oud.get('geheimhouding'), 1).regel, 'beleid-boetebedrag');
});

test('Octavians standaardwaarde in het label (", voorstel 6") telt niet mee voor de herkenning', () => {
  const z = perIdNieuw.get('zeggenschap');
  const { ctx } = deel(z, 1);
  assert.equal(ctx.labelVolledig, 'aantal, voorstel 6');
  assert.equal(ctx.label, 'aantal');
  const v = zin('Leverancier kan het contract [INVULLEN: aantal, voorstel 2] keer verlengen.');
  const d = deelIn(plekContext(v, v.openPlekken[0]));
  assert.equal(d.feit, 'verlengingen-aantal');
});

test('geen terugval: elke grootheid en elk feit van een clausule van 9 dec wordt in de tekst van 141 nog herkend', () => {
  const herkend = (c) => new Set(c.openPlekken.map((p) => deelIn(plekContext(c, p))).filter((d) => d.soort !== 'onbekend').map(naam));
  const weg = [];
  let getoetst = 0;
  for (const [id, c] of oud) {
    const nu = herkend(perIdNieuw.get(id));
    for (const g of herkend(c)) { getoetst++; if (!nu.has(g)) weg.push(`${id}: ${g}`); }
  }
  assert.deepEqual(weg, []);
  // De toets is niet leeg: de oude teksten uit de opnames geven echt herkende plekken (zaaksysteem en BAG samen).
  assert.ok(getoetst >= 30, `${getoetst} herkende (clausule, grootheid of feit)-paren`);
});

test('de 22 nieuwe clausules: herkend wat onder een bestaande regel valt, de rest onbekend met uitleg', () => {
  const nieuweIds = nieuw.clausules.map((c) => c.id).filter((id) => !oudeIds.has(id));
  assert.equal(nieuweIds.length, 22);
  const tabel = Object.fromEntries(nieuweIds.map((id) => {
    const c = perIdNieuw.get(id);
    return [id, c.openPlekken.map((p) => naam(deelIn(plekContext(c, p))))];
  }));
  assert.deepEqual(Object.fromEntries(Object.entries(tabel).filter(([, v]) => v.length)), {
    begrippen: ['onbekend', 'onbekend'],
    bewijs: ['onbekend'],
    logboek: ['onbekend'],
    meldplichten: ['onbekend'],
    opschortingsmiddel: ['onbekend', 'onbekend'],
    sancties: ['beleid-boetebedrag', 'beleid-boetebedrag', 'beleid-boetepercentage', 'onbekend'],
    'ict-toegangslogging': ['onbekend'],
    'ict-product-einde-ondersteuning': ['onbekend', 'onbekend', 'onbekend'],
  });
  for (const id of nieuweIds) {
    const c = perIdNieuw.get(id);
    for (const p of c.openPlekken) {
      const d = deelIn(plekContext(c, p));
      if (d.soort === 'onbekend') assert.match(d.toelichting, /in te vullen door inkoper/, id);
    }
  }
});
