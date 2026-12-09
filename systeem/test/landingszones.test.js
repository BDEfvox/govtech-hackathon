import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hoogsteProfiel, toetsProfiel, profielVoorSeal, zonesVoorSeal, controleerZone } from '../src/landingszones.js';

const data = JSON.parse(readFileSync(new URL('../data/landingszones.json', import.meta.url), 'utf8'));
const zone = (id) => data.zones.find((z) => z.id === id);

test('alle zones hebben geldige eigenschappen', () => {
  for (const z of data.zones) assert.deepEqual(controleerZone(z, data.eigenschappen), []);
});

test('hoogste profiel per soort landingszone', () => {
  const verwacht = { 'LZ-01': 'C', 'LZ-02': 'C', 'LZ-03': 'C', 'LZ-04': 'B', 'LZ-05': 'B', 'LZ-06': 'A', 'LZ-07': null };
  for (const [id, p] of Object.entries(verwacht)) assert.equal(hoogsteProfiel(zone(id)), p, id);
});

test('niet-EU-moeder is knock-out voor C, met criterium als reden', () => {
  const t = toetsProfiel(zone('LZ-05'), 'C');
  assert.equal(t.pijlers.toestaan.uitkomst, 'nee');
  assert.ok(t.pijlers.toestaan.redenen.some((r) => r.criterium.startsWith('C J.2')));
});

test('afdwingbaar toegangskanaal geeft voor B een uitzondering, geen stilzwijgende ja', () => {
  const z = { ...zone('LZ-04'), toegangskanaal: 'aanwezig' };
  assert.equal(toetsProfiel(z, 'B').pijlers.toestaan.uitkomst, 'uitzondering');
  assert.equal(hoogsteProfiel(z), 'A');
});

test('elke zone die afvalt heeft minstens één reden', () => {
  for (const r of zonesVoorSeal(data.zones, 4)) {
    if (r.uitkomst !== 'ja') assert.ok(Object.values(r.pijlers).some((p) => p.redenen.length > 0), r.id);
  }
});

test('SEAL naar profiel', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(profielVoorSeal), ['A', 'A', 'A', 'B', 'C']);
  assert.throws(() => profielVoorSeal(5));
});
