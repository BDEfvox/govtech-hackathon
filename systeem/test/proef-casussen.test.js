// Register van opnames en de casuskeuze van de Proef (ui/proef/casussen.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CASUSSEN, HOOFDCASUS, leesHash, maakHash, kiesCasus, laadOpnames } from '../ui/proef/casussen.js';
import { controleerOpname } from '../ui/proef/proef-data.js';

const IDS = CASUSSEN.map((c) => c.id);
const TABS = ['overzicht', 'verschil', 'kaarten'];

test('register: twee casussen met id, titel, scope en de url van hun opname', () => {
  assert.deepEqual(IDS, ['zaaksysteem-saas', 'bag-purmerend']);
  assert.ok(IDS.includes(HOOFDCASUS));
  for (const c of CASUSSEN) {
    assert.ok(c.titel && c.scope);
    assert.ok(c.url.endsWith(`/ui/proef/meetbaar-${c.id}.json`), c.url);
  }
});

test('register: elke opname die er staat, is leesbaar en hoort bij haar id', () => {
  assert.ok(fs.existsSync(fileURLToPath(CASUSSEN[0].url)), 'de hoofdcasus heeft altijd een opname');
  for (const c of CASUSSEN.filter((x) => fs.existsSync(fileURLToPath(x.url)))) {
    const opname = controleerOpname(JSON.parse(fs.readFileSync(fileURLToPath(c.url), 'utf8')));
    assert.equal(opname.casusId, c.id);
  }
});

test('hash: casus en tab, ook de oude vorm zonder casus', () => {
  assert.deepEqual(leesHash('#proef/bag-purmerend/kaarten', IDS, TABS), { casus: 'bag-purmerend', tab: 'kaarten' });
  assert.deepEqual(leesHash('#proef/kaarten', IDS, TABS), { casus: null, tab: 'kaarten' });
  assert.deepEqual(leesHash('#proef/bag-purmerend', IDS, TABS), { casus: 'bag-purmerend', tab: null });
  assert.deepEqual(leesHash('#proef', IDS, TABS), { casus: null, tab: null });
  assert.deepEqual(leesHash('#proef/onbekend/kaarten', IDS, TABS), { casus: null, tab: null });
  assert.equal(leesHash('#system', IDS, TABS), null);
  assert.equal(leesHash('', IDS, TABS), null);
  assert.deepEqual(leesHash(maakHash('bag-purmerend', 'verschil'), IDS, TABS), { casus: 'bag-purmerend', tab: 'verschil' });
});

test('casuskeuze: zonder casus blijft de huidige staan, bij de start de hoofdcasus', () => {
  const kies = (hash, huidig) => kiesCasus(leesHash(hash, IDS, TABS), huidig);
  assert.deepEqual(kies('#system'), { casus: HOOFDCASUS, tab: 'overzicht' });
  assert.deepEqual(kies('#proef/kaarten'), { casus: HOOFDCASUS, tab: 'kaarten' });
  const bag = { casus: 'bag-purmerend', tab: 'kaarten' };
  assert.deepEqual(kies('#proef', bag), bag);
  assert.deepEqual(kies('#proef/overzicht', bag), { casus: 'bag-purmerend', tab: 'overzicht' });
  assert.deepEqual(kies('#proef/zaaksysteem-saas', bag), { casus: 'zaaksysteem-saas', tab: 'overzicht' });
});

test('laden: 404 is "nog geen opname"; een kapot bestand is een fout; de rest laadt gewoon', async () => {
  const goed = { versie: 'proeflab-meetbaar-1', meetbaar: { clausules: [], voorstellen: [] }, spoor: { aanroepen: [] } };
  const antwoorden = {
    goed: { ok: true, status: 200, json: async () => goed },
    weg: { ok: false, status: 404 },
    kapot: { ok: true, status: 200, json: async () => ({ versie: 'x' }) },
    server: { ok: false, status: 500 },
  };
  const haal = async (url) => {
    if (url === 'net') throw new Error('geen netwerk');
    return antwoorden[url];
  };
  const uit = await laadOpnames(['goed', 'weg', 'kapot', 'server', 'net'].map((url) => ({ id: url, url })), haal, controleerOpname);
  assert.deepEqual(uit.map((x) => x.status), ['ok', 'ontbreekt', 'fout', 'fout', 'fout']);
  assert.equal(uit[0].opname, goed);
  assert.equal(uit[1].reden, null);
  assert.match(uit[2].reden, /Onbekende versie/);
  assert.match(uit[3].reden, /500/);
  assert.equal(uit[4].reden, 'geen netwerk');
});
