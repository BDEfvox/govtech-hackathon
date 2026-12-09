// Tweede casus: BAG Purmerend (TenderNed TN-569372). De casus is geldig invoer, de selectie ligt vast op de uitkomst van
// contracten/casussen/bag-purmerend.md, en de voorbeeld-toetsantwoorden komen als kandidaat terug.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { maakMeetbaar } from '../src/meetbaar.js';
import { valideerAanvraag } from '../src/meetbaar-invoer.js';
import { LABEL_TOETS_VOORBEELD } from '../src/toets-b.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leesTekst = (rel) => fs.readFileSync(path.join(SYSTEEM, rel), 'utf8');
const lees = (rel) => JSON.parse(leesTekst(rel));
const casus = lees('casussen/bag-purmerend.json');
const selectie = lees('data/selectie-bag-purmerend.json');

test('BAG: de casus is geldige invoer voor de API', () => {
  const { naam, organisatie, func, toets, kd } = casus;
  const { scopeUitleg, ...sel } = casus.selectie;
  const uit = valideerAanvraag({ casus: { naam, organisatie, func, selectie: sel, toets, kd }, gekozen: selectie.gekozen.map((g) => g.id), afvallers: selectie.afvallers }, { aantalClausules: 141 });
  assert.equal(uit.casus.selectie.niveau, 2);
  assert.deepEqual(uit.casus.toets, toets);
  assert.deepEqual(uit.casus.kd, kd);
  assert.equal(casus.seal, 'seal2');
  assert.match(casus.toets.herkomst, /^voorbeeldantwoord van het team, niet van de gemeente Purmerend$/);
  assert.deepEqual(casus.uitsluitenBronnen, []);
});

// Het systeem draait op de bibliotheek van 141 eisen (data/clausules.json, formule v3), dezelfde als contracten/.
// Bij een volgende bibliotheek: draai scripts/bouw_selectie.py en zet dan de verwachte aantallen bewust om.
test('BAG: de selectie reproduceert de casus bag-purmerend (bibliotheek van 141 eisen)', () => {
  assert.deepEqual(selectie.invoer, casus.selectie);
  assert.equal(selectie.gekozen.length, 66);
  assert.equal(selectie.afvallers.length, 75);
  const groepen = {};
  for (const a of selectie.afvallers) groepen[a.groep] = (groepen[a.groep] ?? 0) + 1;
  assert.deepEqual(groepen, { 'andere-tendersoort': 27, 'hoger-niveau': 30, omvang: 2, vervangen: 16 });
  assert.deepEqual(selectie.telling, { gekozen: 66, afgevallen: 75, metOpenPlekken: 41, openPlekken: 80 });
  const tabel = leesTekst('../contracten/casussen/bag-purmerend.md').split('## Gekozen eisen')[1].split('## Afvallers')[0];
  const ids = [...tabel.matchAll(/^\| ([a-z][a-z0-9-]*) \|/gm)].map((m) => m[1]);
  assert.deepEqual(selectie.gekozen.map((g) => g.id), ids);
});

test('BAG: de voorbeeld-toetsantwoorden komen als kandidaat bij hersteltijd en herstelpunt', async () => {
  const corpus = bronnen.laadCorpus(lees('data/corpus.json'));
  const m = await maakMeetbaar(structuredClone(casus), { selectie, corpus, bronnen, provider: maakMockProvider() });
  for (const g of ['hersteltijd', 'herstelpunt']) {
    const v = m.voorstellen.find((x) => x.grootheid === g);
    assert.equal(v.bron.bronId, 'toets:B7', g);
    assert.equal(v.waarde, '24 uur');
    assert.equal(v.zekerheid, 80);
    assert.equal(v.label, LABEL_TOETS_VOORBEELD);
    assert.match(v.bron.titel, /niet van de gemeente Purmerend/);
  }
});
