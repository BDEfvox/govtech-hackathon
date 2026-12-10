import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { maakApi } from '../src/api.js';
import { maakNodeDeps } from '../src/node/deps.js';

const ID = 'mb_test';
const PAD = `/api/meetbaar/${ID}`;

function maakTestApi(overrides = {}) {
  const sessies = new Map([[ID, {
    id: ID,
    soort: 'meetbaar',
    status: 'meetbaar',
    invoer: { naam: 'Testsessie' },
    voorstellen: [],
    clausules: [],
  }]]);
  const deps = {
    opslag: {
      async lees(id) { return structuredClone(sessies.get(id) ?? null); },
      async schrijf(sessie) { sessies.set(sessie.id, structuredClone(sessie)); },
    },
    corpus: { bronnen: [], passages: [] },
    clausules: { aantal: 0, clausules: [] },
    provider: { naam: 'mock', beschikbaar: true, chatModel: 'mock', signaalModel: 'mock' },
    nu: () => new Date('2026-12-09T12:00:00Z'),
    id: () => 'test1',
    logFout(e) { assert.fail(e.stack ?? String(e)); },
    ...overrides,
  };
  return { handel: maakApi(deps), deps };
}

function verzoek(handel, method, pad, body, query = '') {
  return handel({ method, pad, query: new URLSearchParams(query), body });
}

function controleerFout(antwoord, status, code) {
  assert.equal(antwoord.status, status);
  const body = JSON.parse(antwoord.body);
  assert.deepEqual(Object.keys(body).sort(), ['code', 'fout']);
  assert.equal(body.code, code);
  assert.equal(typeof body.fout, 'string');
  return body;
}

test('ongeldige procentcodering in padparameters geeft 400', async () => {
  const { handel } = maakTestApi();
  for (const [method, pad] of [
    ['GET', '/api/meetbaar/%ZZ'],
    ['GET', '/api/bronnen/%FF/context'],
    ['POST', `${PAD}/voorstellen/%/oordeel`],
  ]) {
    controleerFout(await verzoek(handel, method, pad), 400, 'ongeldig_pad');
  }
});

test('onbekend meetbaar-resultaat geeft 404', async () => {
  const { handel } = maakTestApi();
  controleerFout(await verzoek(handel, 'GET', '/api/meetbaar/mb_onbekend'), 404, 'onbekend_meetbaar');
  controleerFout(await verzoek(handel, 'GET', '/api/meetbaar/an_oud'), 404, 'onbekend_meetbaar');
});

test('verwijderde oude routes geven 404 en verkeerde methode geeft 405', async () => {
  const { handel } = maakTestApi();
  for (const [method, pad] of [
    ['GET', '/api/analyses'],
    ['POST', '/api/analyses'],
    ['GET', '/api/opties'],
    ['GET', '/api/casussen'],
  ]) {
    controleerFout(await verzoek(handel, method, pad), 404, 'onbekend_pad');
  }
  controleerFout(await verzoek(handel, 'POST', '/api/status'), 405, 'methode_niet_toegestaan');
});

test('opslagfout EACCES geeft een generieke 500 en wordt gelogd', async () => {
  const fout = Object.assign(new Error('Geen toegang tot /intern/sessies'), { code: 'EACCES' });
  const fouten = [];
  const { handel } = maakTestApi({
    opslag: { async lees() { throw fout; } },
    logFout: (e) => fouten.push(e),
  });
  const antwoord = await verzoek(handel, 'GET', PAD);
  controleerFout(antwoord, 500, 'interne_fout');
  assert.ok(!antwoord.body.includes('/intern/sessies'));
  assert.deepEqual(fouten, [fout]);
});

test('status en bronnen met echte data bevatten geen catalogi of ATLAS-verwijzingen', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ons-systeem-api-'));
  try {
    const deps = maakNodeDeps({ mock: true, opslagMap: tmp });
    const handel = maakApi({ ...deps, logFout: (e) => assert.fail(e.stack ?? String(e)) });

    const st = await verzoek(handel, 'GET', '/api/status');
    assert.equal(st.status, 200);
    const status = JSON.parse(st.body);
    assert.equal(status.ai.provider, 'mock');
    assert.equal(status.ai.beschikbaar, true);
    assert.ok(status.bronnen >= 15);
    assert.ok(status.passages > 0);
    assert.ok(status.clausules > 0);
    assert.equal('catalogi' in status, false);

    const br = await verzoek(handel, 'GET', '/api/bronnen');
    assert.equal(br.status, 200);
    const lijst = JSON.parse(br.body);
    assert.equal(lijst.length, status.bronnen);
    assert.ok(!/atlas|SVB-[A-C]-/i.test(br.body));

    const p = deps.corpus.passages.find((x) => x.tekst.length >= 60);
    const citaat = p.tekst.slice(0, 60).trim();
    const ctx = await verzoek(handel, 'GET', `/api/bronnen/${p.bronId}/context`, null, { citaat });
    assert.equal(ctx.status, 200);
    controleerFout(await verzoek(handel, 'GET', '/api/bronnen/onbekend/context', null, { citaat }), 404, 'onbekende_bron');
    controleerFout(await verzoek(handel, 'GET', `/api/bronnen/${p.bronId}/context`, null, { citaat: 'dit citaat bestaat nergens in de bron' }), 404, 'citaat_niet_gevonden');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
