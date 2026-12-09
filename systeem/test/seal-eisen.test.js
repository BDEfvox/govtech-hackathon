import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bronnen from '../src/bronnen.js';
import { maakSealEisen, alleCitaten, SOV_DOELEN, ZEKERHEID_SEAL, BEWIJS_STERKTE } from '../src/seal-eisen.js';
import { SEAL_CRITERIA, CSF_CELLEN } from '../src/seal-criteria.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));

const profiel = (niveau, streef = niveau) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }]));

test('elk citaat in de regeltabel staat letterlijk in de bron', () => {
  const kort = new Set(SEAL_CRITERIA.flatMap((c) => Object.values(c.anker ?? {}).flat().filter((a) => a.kort).map((a) => a.citaat)));
  const missers = [];
  for (const { bronId, citaat, waar } of alleCitaten()) {
    if (kort.has(citaat)) {
      const tekst = bronnen.normaliseer(corpus.passages.filter((p) => p.bronId === bronId).map((p) => p.tekst).join(' '));
      if (!tekst.includes(bronnen.normaliseer(citaat))) missers.push(`${waar}: ${citaat}`);
      continue;
    }
    const r = bronnen.vindCitaat(corpus, citaat, { bronId });
    if (!r.gevonden) missers.push(`${waar}: ${r.reden}: ${citaat.slice(0, 80)}`);
  }
  assert.deepEqual(missers, []);
});

test('regeltabel: vorm van elk criterium', () => {
  const ids = new Set();
  for (const c of SEAL_CRITERIA) {
    assert.ok(!ids.has(c.id), `dubbel id ${c.id}`);
    ids.add(c.id);
    assert.ok(SOV_DOELEN.includes(c.sov), c.id);
    assert.ok(c.waarom, `${c.id} heeft geen reden voor de koppeling`);
    assert.ok(c.bewijs?.tekst && BEWIJS_STERKTE[c.bewijs.sterkte], `${c.id} bewijs`);
    assert.ok(c.moment, `${c.id} moment`);
    let vorig = -1;
    for (let s = 1; s <= 4; s++) {
      const m = c.minimum[s];
      if (m == null) { assert.equal(vorig, -1, `${c.id}: niveau valt weg na SEAL-${s - 1}`); continue; }
      assert.ok(c.niveaus[m], `${c.id}: minimum ${m} op SEAL-${s} bestaat niet`);
      assert.ok(m >= vorig, `${c.id}: minimum daalt op SEAL-${s}`);
      vorig = m;
      const ankers = Object.entries(c.anker ?? {}).filter(([k]) => Number(k) <= s).flatMap(([, a]) => a);
      assert.ok(ankers.length, `${c.id}: minimum op SEAL-${s} zonder CSF-anker`);
    }
  }
});

test('SEAL-0 geeft geen eisen, met reden per doel', () => {
  const r = maakSealEisen(profiel(0));
  assert.equal(r.eisen.length, 0);
  for (const d of r.doelen) assert.match(d.geenEisReden, /SEAL-0/);
});

test('SEAL-1 geeft alleen de eis over EU-recht', () => {
  const r = maakSealEisen(profiel(1));
  assert.deepEqual(r.eisen.map((e) => e.criterium.id), ['csf-eu-recht']);
  assert.equal(r.eisen[0].vorm, 'minimumeis');
  for (const d of r.doelen.filter((x) => x.sov !== 'SOV-2')) assert.ok(d.geenEisReden, d.sov);
});

test('hoger SEAL-niveau: nooit minder minimumeisen en nooit een lager minimum per criterium', () => {
  let vorige = null;
  for (let n = 0; n <= 4; n++) {
    const r = maakSealEisen(profiel(n));
    const min = new Map(r.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
    if (vorige) {
      for (const [id, m] of vorige) {
        assert.ok(min.has(id), `SEAL-${n}: minimumeis ${id} valt weg`);
        assert.ok(min.get(id) >= m, `SEAL-${n}: ${id} daalt van ${m} naar ${min.get(id)}`);
      }
    }
    vorige = min;
  }
});

test('elke eis is volledig: tekst, toets, bewijs met sterkte, moment, bron met citaat, zekerheid ≤ 60%', () => {
  for (let n = 1; n <= 4; n++) {
    const r = maakSealEisen(profiel(n, Math.min(4, n + 1)));
    for (const e of r.eisen) {
      assert.ok(e.tekst && e.toets, e.id);
      assert.ok(BEWIJS_STERKTE[e.bewijs.sterkte] === e.bewijs.sterkteNaam, e.id);
      assert.ok(e.moment, e.id);
      assert.ok(e.bronnen.some((b) => b.citaat), e.id);
      assert.ok(Object.values(ZEKERHEID_SEAL).includes(e.zekerheid.waarde) && e.zekerheid.waarde <= 60, e.id);
      assert.equal(e.beslisser, 'regel');
      assert.ok(['minimumeis', 'gunningscriterium'].includes(e.vorm));
    }
    for (const d of r.doelen) assert.ok(d.eisIds.length || d.geenEisReden, `${d.sov} op SEAL-${n}: geen eis en geen reden`);
  }
});

test('nooit knock-out op vestiging, eigendom of nationaliteit, en nooit een minimum op een Nederland-niveau', () => {
  for (let n = 1; n <= 4; n++) {
    for (const e of maakSealEisen(profiel(n, 4)).eisen) {
      const c = SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
      if (c.nooitKnockOut) assert.equal(e.vorm, 'gunningscriterium', e.id);
      if (e.minimumNiveau != null) assert.ok(!(c.nationaal ?? []).includes(e.minimumNiveau), e.id);
    }
  }
});

test('streefniveau: hoger niveau telt alleen in de gunning, het minimum blijft gelijk', () => {
  const zonder = maakSealEisen(profiel(3));
  const met = maakSealEisen(profiel(3, 4));
  const minZonder = Object.fromEntries(zonder.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
  const minMet = Object.fromEntries(met.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
  assert.deepEqual(minMet, minZonder);
  assert.ok(met.eisen.length >= zonder.eisen.length);
});

test('CSF-cellen: alleen SEAL-2 tot en met 4', () => {
  for (const [sov, cellen] of Object.entries(CSF_CELLEN)) {
    assert.ok(SOV_DOELEN.includes(sov));
    for (const s of Object.keys(cellen)) assert.ok(['2', '3', '4'].includes(s), `${sov} SEAL-${s}`);
  }
});

test('verwante clausules uit Octavians selectie per doel', () => {
  const selectie = lees('data/selectie-zaaksysteem-saas.json');
  const r = maakSealEisen(profiel(3), { selectie });
  const totaal = r.doelen.reduce((s, d) => s + d.verwanteClausules.length, 0);
  assert.ok(totaal > 0, 'geen enkele gekozen clausule noemt een SOV-doel');
});

test('de twee casussen verschillen zichtbaar: BAG Purmerend (SEAL-2) en zaaksysteem (SEAL-3)', () => {
  const bag = maakSealEisen(profiel(2), { selectie: lees('data/selectie-bag-purmerend.json') });
  const zaak = maakSealEisen(profiel(3), { selectie: lees('data/selectie-zaaksysteem-saas.json') });
  assert.deepEqual(bag.telling, { eisen: 17, minimumeisen: 15, gunningscriteria: 2, nietGevraagd: 6, doelenZonderEis: [] });
  assert.deepEqual(zaak.telling, { eisen: 21, minimumeisen: 19, gunningscriteria: 2, nietGevraagd: 2, doelenZonderEis: [] });
  const ids = (r) => new Set(r.eisen.map((e) => e.criterium.id));
  const alleenZaak = [...ids(zaak)].filter((id) => !ids(bag).has(id)).sort();
  assert.deepEqual(alleenZaak, ['csf-roadmap', 'dictu-5.1.3', 'dictu-5.3.2', 'dictu-5.3.3']);
  const niveau = (r, id) => r.eisen.find((e) => e.criterium.id === id)?.niveau;
  assert.equal(niveau(bag, 'dictu-5.2.1'), 3);
  assert.equal(niveau(zaak, 'dictu-5.2.1'), 4);
});

test('gestapeld: zelfde criteriumniveau op een hoger SEAL-niveau houdt 60%', () => {
  const e = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'csf-verwijdering');
  assert.equal(e.anker.status, 'anker-gestapeld');
  assert.equal(e.zekerheid.waarde, 60);
  const stap = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'dictu-5.2.2');
  assert.equal(stap.anker.status, 'anker-lager-niveau');
  assert.equal(stap.zekerheid.waarde, 45);
});

test('geen lege aanhaling in eistekst of toets, ook niet als een niveau geen citaat heeft', () => {
  for (const [niveau, streef] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [1, 3]]) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) {
      for (const tekst of [e.tekst, e.toets]) assert.ok(!tekst.includes('“”'), `SEAL-${niveau}, ${e.id}: ${tekst}`);
    }
  }
  const eal = maakSealEisen(profiel(3)).eisen.find((e) => e.id === 'seal-7-csf-eal');
  assert.match(eal.toets, /niveau 3 aantoont: Common Criteria EAL3/);
});
