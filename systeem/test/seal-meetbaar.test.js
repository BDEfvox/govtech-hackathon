// De SEAL-eisen van een Meetbaar: de helper, de PvE-export en GET /api/meetbaar/:id/seal-eisen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakApi } from '../src/api.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { maakMeetbaarPve, meetbaarPve, wijzigProfiel } from '../src/meetbaar.js';
import { maakSealEisen, SOV_DOELEN } from '../src/seal-eisen.js';
import { sealEisenVoor, GEEN_PROFIEL } from '../src/seal-meetbaar.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const ZAAK = lees('ui/proef/meetbaar-zaaksysteem-saas.json').meetbaar;

const gekozenVan = (m) => m.clausules.map((c) => ({ id: c.id, titel: c.titel, bron: c.bronClausule }));
/** Dezelfde uitkomst, rechtstreeks uit de motor, zoals de JSON haar doorgeeft. */
const motor = (m) => JSON.parse(JSON.stringify(maakSealEisen(m.profiel, { selectie: { gekozen: gekozenVan(m), afvallers: m.selectie?.afvallers ?? [] } })));
const metProfiel = (m, niveau, streef = niveau) => ({ ...m, profiel: Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }])) });
const hoofdstuk = (md) => md.slice(md.indexOf('## SEAL-eisen per soevereiniteitsdoel'), md.indexOf('## Dekking van wettelijke plichten'));

test('verwante clausules komen uit de gekozen clausules van het Meetbaar, per doel dat ze noemen', () => {
  assert.equal(ZAAK.selectie.gekozen, undefined, 'een Meetbaar bewaart de gekozen clausules niet in selectie');
  const { uitkomst } = sealEisenVoor(ZAAK);
  for (const d of uitkomst.doelen) {
    assert.deepEqual(d.verwanteClausules.map((c) => c.id), ZAAK.clausules.filter((c) => c.sov.includes(d.sov)).map((c) => c.id), d.sov);
  }
  assert.ok(uitkomst.doelen.some((d) => d.verwanteClausules.length));
});

test('zonder geldig profiel geen uitkomst maar een reden, en de PvE-export blijft werken', () => {
  const half = structuredClone(ZAAK);
  delete half.profiel['SOV-5'];
  for (const m of [{ ...ZAAK, profiel: undefined }, half]) {
    assert.deepEqual(sealEisenVoor(m), { uitkomst: null, reden: GEEN_PROFIEL });
    const pve = maakMeetbaarPve(m);
    assert.equal(pve.sealEisen, null);
    assert.equal(pve.sealEisenReden, GEEN_PROFIEL);
    assert.ok(hoofdstuk(meetbaarPve(m, 'md').inhoud).includes(GEEN_PROFIEL));
  }
});

test('PvE JSON: sealEisen is de uitvoer van de motor zonder log', () => {
  const json = JSON.parse(meetbaarPve(ZAAK, 'json').inhoud);
  const { log, ...verwacht } = motor(ZAAK);
  assert.ok(log.length);
  assert.deepEqual(json.sealEisen, verwacht);
  assert.equal(json.sealEisenReden, undefined);
});

test('PvE JSON volgt een aangepast niveau in het profiel', () => {
  const m = wijzigProfiel(ZAAK, 'SOV-3', 2, 'proef', 'Ambtenaar');
  const eis = maakMeetbaarPve(m).sealEisen.eisen.find((e) => e.id === 'seal-3-dictu-5.2.1');
  assert.equal(eis.sealNiveau, 2);
  assert.equal(eis.minimumNiveau, 3);
});

test('PvE Markdown: per doel vorm, tekst, toets, bewijs, moment en citaten; of waarom er geen eis is', () => {
  const md = hoofdstuk(meetbaarPve(ZAAK, 'md').inhoud);
  const uitkomst = motor(ZAAK);
  assert.match(md, /nog niet goedgekeurd/);
  assert.match(md, /Geen taalmodel beslist/);
  for (const d of uitkomst.doelen) {
    assert.ok(md.includes(`### ${d.sov} ${d.naam}: SEAL-3`), d.sov);
    if (d.geenEisReden) assert.ok(md.includes(`Geen eis. ${d.geenEisReden}`), d.sov);
  }
  for (const e of uitkomst.eisen) {
    for (const stuk of [e.tekst, e.toets, e.bewijs.tekst, e.moment, `**Vorm:** ${e.vorm}`]) assert.ok(md.includes(stuk), `${e.id}: ${stuk}`);
    for (const b of e.bronnen) assert.ok(md.includes(`“${b.citaat.replace(/\s+/g, ' ').trim()}”`), `${e.id}: ${b.rol}`);
  }
  // Alleen voor de ambtenaar, niet voor inschrijvers
  for (const e of uitkomst.eisen) for (const intern of [e.zekerheid.regel, e.koppeling.waarom, ...e.waarschuwingen]) assert.ok(!md.includes(intern), `${e.id}: ${intern}`);
});

test('PvE Markdown: een gunningscriterium krijgt zijn schaal en het streefniveau staat erbij', () => {
  const m = metProfiel(ZAAK, 1, 3);
  const eis = motor(m).eisen.find((e) => e.vorm === 'gunningscriterium');
  const md = hoofdstuk(meetbaarPve(m, 'md').inhoud);
  assert.match(md, /SEAL-1 \(streef SEAL-3\)/);
  for (const s of eis.schaal) assert.ok(md.includes(`niveau ${s.niveau}, ${s.naam}: ${s.status}`), s.naam);
});

test('PvE CSV: ongewijzigd, nog steeds één rij per clausule', () => {
  assert.equal(meetbaarPve(ZAAK, 'csv').inhoud, meetbaarPve({ ...ZAAK, profiel: undefined }, 'csv').inhoud);
});

// ---------------------------------------------------------------------------------------------
// API

function maakTestApi() {
  const rijen = new Map();
  let n = 0;
  const casus = lees('casussen/zaaksysteem-saas.json');
  const selectie = lees('data/selectie-zaaksysteem-saas.json');
  const handel = maakApi({
    corpus: bronnen.laadCorpus(lees('data/corpus.json')),
    clausules: lees('data/clausules.json'),
    provider: maakMockProvider(),
    opslag: {
      async lees(id) { return structuredClone(rijen.get(id) ?? null); },
      async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
      async lijst() { return [...rijen.values()]; },
    },
    nu: () => new Date('2026-12-10T09:00:00.000Z'),
    id: () => `an_test${++n}`,
    logFout(e) { assert.fail(e.stack ?? String(e)); },
  });
  const vraag = async (method, pad, body) => {
    const r = await handel({ method, pad, query: new URLSearchParams(), body });
    return { ...r, data: JSON.parse(r.body) };
  };
  const aanvraag = {
    casus: {
      naam: casus.naam,
      organisatie: casus.organisatie,
      bestuurslaag: casus.func.bestuurslaag,
      func: casus.func,
      selectie: { niveau: casus.selectie.niveau, niveauHerkomst: casus.selectie.niveauHerkomst, tendersoort: casus.selectie.tendersoort, scope: casus.selectie.scope },
    },
    gekozen: selectie.gekozen.map((g) => g.id),
    afvallers: selectie.afvallers,
  };
  return { vraag, rijen, aanvraag };
}

test('GET /api/meetbaar/:id/seal-eisen geeft de uitvoer van de motor op het opgeslagen Meetbaar', async () => {
  const { vraag, rijen, aanvraag } = maakTestApi();
  const nieuw = await vraag('POST', '/api/meetbaar', aanvraag);
  assert.equal(nieuw.status, 201, nieuw.body);
  const { id } = nieuw.data;

  const r = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
  assert.equal(r.status, 200, r.body);
  assert.deepEqual(r.data, motor(rijen.get(id)));
  assert.ok(r.data.eisen.length);
  assert.ok(r.data.doelen.some((d) => d.verwanteClausules.length));

  const lager = await vraag('POST', `/api/meetbaar/${id}/profiel`, { doel: 'SOV-3', niveau: 2, reden: 'proef', door: 'Ambtenaar' });
  assert.equal(lager.status, 200, lager.body);
  const na = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
  assert.equal(na.data.doelen.find((d) => d.sov === 'SOV-3').niveau, 2);

  assert.equal((await vraag('POST', `/api/meetbaar/${id}/seal-eisen`)).status, 405);
});

test('GET seal-eisen: onbekend id is 404, zonder profiel 409', async () => {
  const { vraag, rijen } = maakTestApi();
  for (const id of ['mb_bestaat_niet', 'an_test1']) {
    const r = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
    assert.equal(r.status, 404, r.body);
    assert.equal(r.data.code, 'onbekend_meetbaar');
  }
  rijen.set('mb_kaal', { id: 'mb_kaal', clausules: [] });
  const r = await vraag('GET', '/api/meetbaar/mb_kaal/seal-eisen');
  assert.equal(r.status, 409, r.body);
  assert.deepEqual(r.data, { fout: GEEN_PROFIEL, code: 'geen_profiel' });
});
