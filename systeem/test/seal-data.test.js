// De pure helpers van het tabblad "SEAL-eisen" (ui/proef/seal-data.js), op de motor zelf en op beide opnames.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as SE from '../ui/proef/seal-data.js';
import { maakSealEisen, SOV_DOELEN } from '../src/seal-eisen.js';
import { sealEisenVoor } from '../src/seal-meetbaar.js';

const opname = (naam) => JSON.parse(fs.readFileSync(new URL(`../ui/proef/meetbaar-${naam}.json`, import.meta.url), 'utf8'));
const profiel = (niveau, extra = {}) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, herkomst: 'test', ...extra }]));
const ids = (lijst) => lijst.map((x) => (x.eis ?? x.a).id);

test('overzicht per doel: streef is het niveau als het ontbreekt, en zonder bepaling geen K en D', () => {
  const p = profiel(3);
  const rijen = SE.sealRijen(p, maakSealEisen(p));
  assert.equal(rijen.length, 8);
  for (const r of rijen) {
    assert.equal(r.streef, 3);
    assert.equal(r.bepaling, null);
    assert.equal(r.herkomst, 'test');
  }
});

test('overzicht per doel: streef en bepaling van de matrix K×D uit het profiel', () => {
  const bepaling = { K: 'K4', D: 'D2', eis: 3, streef: 4, meldingen: ['Kijk stap 0 na.'], invoer: { stap0: 'kritiek', urenZonder: 2, d: 2 }, bron: 'matrix (test)' };
  const p = profiel(3, { streef: 4, bepaling });
  const r = SE.sealRijen(p, maakSealEisen(p))[0];
  assert.equal(r.streef, 4);
  assert.deepEqual(r.bepaling, { K: 'K4', D: 'D2', eis: 3, streef: 4, meldingen: ['Kijk stap 0 na.'], bron: 'matrix (test)' });
  assert.deepEqual(SE.bepalingVan({ bepaling: { K: 'K1', D: 'D1' } }).meldingen, []);
});

test('groeperen: elke eis staat precies bij zijn doel', () => {
  const u = maakSealEisen(profiel(3));
  const groepen = SE.sealGroepen(u);
  assert.deepEqual(groepen.flatMap((g) => g.eisen.map((e) => e.id)), u.eisen.map((e) => e.id));
  for (const g of groepen) for (const e of g.eisen) assert.equal(e.sov, g.sov);
});

test('bronnen met hetzelfde citaat samen, met alle rollen', () => {
  const uit = SE.bronnenSamen([
    { bronId: 'a', rol: 'niveau 2', citaat: 'x' },
    { bronId: 'a', rol: 'CSF-tabel', citaat: 'x' },
    { bronId: 'b', rol: 'factor', citaat: 'x' },
  ]);
  assert.deepEqual(uit, [{ bronId: 'a', citaat: 'x', rollen: ['niveau 2', 'CSF-tabel'] }, { bronId: 'b', citaat: 'x', rollen: ['factor'] }]);
});

test('vergelijken van de twee opnames: ander minimum met de reden, en niets verdwijnt', () => {
  const [a, b] = ['zaaksysteem-saas', 'bag-purmerend'].map((n) => sealEisenVoor(opname(n).meetbaar).uitkomst);
  const v = SE.vergelijkSealEisen(a, b);
  assert.deepEqual(ids([...v.alleenA, ...v.anders, ...v.gelijk]).sort(), a.eisen.map((e) => e.id).sort());
  assert.deepEqual(ids([...v.alleenB, ...v.anders.map((x) => ({ a: x.b })), ...v.gelijk.map((x) => ({ a: x.b }))]).sort(), b.eisen.map((e) => e.id).sort());
  const residentie = v.anders.find((x) => x.a.id === 'seal-3-dictu-5.2.1');
  assert.deepEqual(residentie.verschillen, ['niveau']);
  assert.deepEqual([residentie.a.niveau, residentie.b.niveau], [4, 3]);
  assert.equal(residentie.redenen.a, residentie.a.koppeling.keuze);
  assert.equal(residentie.redenen.b, residentie.b.koppeling.keuze);
  assert.ok(v.gelijk.some((x) => x.a.criterium.id === 'csf-eu-recht'));
  assert.equal(SE.niveausTekst(a), 'SEAL-3');
  assert.equal(SE.niveausTekst(b), 'SEAL-2');
});

test('vergelijken: alleen in de ene, met de reden van de andere kant', () => {
  const [hoog, laag] = [maakSealEisen(profiel(3)), maakSealEisen(profiel(1))];
  const v = SE.vergelijkSealEisen(hoog, laag);
  assert.ok(v.alleenA.length);
  assert.equal(v.alleenB.length, 0);
  for (const x of v.alleenA) assert.match(x.reden, /SEAL-1/, x.eis.id);
  assert.deepEqual(ids(SE.vergelijkSealEisen(laag, hoog).alleenB), ids(v.alleenA));
});

test('vergelijken: zelfde criterium met een andere vorm', () => {
  const minimum = maakSealEisen(profiel(3));
  const gunning = maakSealEisen(profiel(1, { streef: 3 }));
  const x = SE.vergelijkSealEisen(minimum, gunning).anders.find((y) => y.a.id === 'seal-3-dictu-5.2.1');
  assert.ok(x.verschillen.includes('vorm'));
  assert.deepEqual([x.a.vorm, x.b.vorm], ['minimumeis', 'gunningscriterium']);
});
