import assert from 'node:assert/strict';
import test from 'node:test';
import { maakApi } from '../src/api.js';

const ID = 'an_test';
const SID = 'vng:G11';
const PAD = `/api/analyses/${ID}`;
const SUGGESTIE_PAD = `${PAD}/suggesties/${encodeURIComponent(SID)}`;

function maakTestApi(overrides = {}) {
  const analyses = new Map([[ID, {
    id: ID,
    status: 'regels-klaar',
    invoer: { naam: 'Testanalyse' },
    voortgang: { stap: 'extra', gedaan: 0, totaal: 1 },
    ai: {},
    suggesties: [{ id: SID, titel: 'Testvereiste', tekst: 'Een testvereiste.' }],
    weggelaten: [],
    log: [],
  }]]);
  const deps = {
    opslag: {
      async lees(id) { return structuredClone(analyses.get(id) ?? null); },
      async schrijf(analyse) { analyses.set(analyse.id, structuredClone(analyse)); },
    },
    corpus: { bronnen: [] },
    nu: () => new Date('2026-12-09T12:00:00Z'),
    aiAllesToegestaan: false,
    logFout(e) { assert.fail(e.stack ?? String(e)); },
    ...overrides,
  };
  return { handel: maakApi(deps), deps };
}

function verzoek(handel, method, pad, body) {
  return handel({ method, pad, query: new URLSearchParams(), body });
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
    ['GET', '/api/analyses/%ZZ'],
    ['GET', '/api/bronnen/%FF/context'],
    ['POST', `${PAD}/suggesties/%/beoordeling`],
  ]) {
    controleerFout(await verzoek(handel, method, pad), 400, 'ongeldig_pad');
  }
});

test('onbekende analyse geeft 404', async () => {
  const { handel } = maakTestApi();
  controleerFout(await verzoek(handel, 'GET', '/api/analyses/an_onbekend'), 404, 'onbekende_analyse');
});

test('onbekende suggestie geeft 404', async () => {
  const { handel } = maakTestApi();
  const antwoord = await verzoek(handel, 'POST', `${PAD}/suggesties/onbekend/beoordeling`, {
    oordeel: 'correct', door: 'Tester',
  });
  controleerFout(antwoord, 404, 'onbekende_suggestie');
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

test('AiFout geeft 502 en het verzoek om heranalyse blijft bewaard', async () => {
  const fout = Object.assign(new Error('AI-provider onbereikbaar.'), { name: 'AiFout' });
  const { handel, deps } = maakTestApi({ provider: { get beschikbaar() { throw fout; } } });
  const antwoord = await verzoek(handel, 'POST', `${SUGGESTIE_PAD}/opnieuw`, {
    toelichting: 'Bron opnieuw controleren.', door: 'Tester',
  });
  assert.equal(controleerFout(antwoord, 502, 'ai_fout').fout, fout.message);
  const bewaard = await deps.opslag.lees(ID);
  assert.equal(bewaard.log.at(-1).actie, 'opnieuw');
  assert.equal(bewaard.suggesties[0].beoordeling.opnieuwGevraagd.toelichting, 'Bron opnieuw controleren.');
});

test('beoordeling tijdens een AI-stap leest de opgeslagen AI-wijziging', async () => {
  let meldStart;
  const gestart = new Promise((resolve) => { meldStart = resolve; });
  let hervatAi;
  const doorgaan = new Promise((resolve) => { hervatAi = resolve; });
  const { handel, deps } = maakTestApi({
    provider: { beschikbaar: true },
    ai: {
      async zoekExtra() {
        meldStart();
        await doorgaan;
        return { voorstellen: [], verworpen: [] };
      },
    },
  });
  const ai = verzoek(handel, 'POST', `${PAD}/ai`);
  await Promise.race([gestart, ai.then(() => assert.fail('De AI-stap is niet gestart.'))]);
  const beoordeling = verzoek(maakApi(deps), 'POST', `${SUGGESTIE_PAD}/beoordeling`, {
    oordeel: 'correct', door: 'Tester',
  });
  hervatAi();
  const [aiAntwoord, beoordelingAntwoord] = await Promise.all([ai, beoordeling]);
  assert.equal(aiAntwoord.status, 200);
  assert.equal(beoordelingAntwoord.status, 200);
  assert.equal(JSON.parse(beoordelingAntwoord.body).voortgang.stap, 'signalen');
  const bewaard = await deps.opslag.lees(ID);
  assert.equal(bewaard.voortgang.stap, 'signalen');
  assert.equal(bewaard.suggesties[0].beoordeling.status, 'correct');
});

test('alles wordt geweigerd wanneer aiAllesToegestaan false is', async () => {
  const { handel } = maakTestApi();
  const antwoord = await verzoek(handel, 'POST', `${PAD}/ai`, { alles: true });
  controleerFout(antwoord, 400, 'alles_niet_toegestaan');
});

test('opnieuw zonder AI geeft 503 ai_niet_beschikbaar, geen 500', async () => {
  const { AiNietBeschikbaar } = await import('../src/analyse.js');
  const fout = new AiNietBeschikbaar('Geen GREENPT_API_KEY ingesteld.');
  assert.equal(fout.domein, true);
  assert.equal(fout.status, 503);
});
