// End-to-end through the API with the real data, the real site rules and the offline mock provider.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { maakApi } from '../src/api.js';
import { maakNodeDeps } from '../src/node/deps.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ons-systeem-'));
const deps = maakNodeDeps({ mock: true, opslagMap: tmp });
const handel = maakApi({ ...deps, logFout: (e) => assert.fail(e.stack ?? String(e)) });

async function api(method, pad, body, query = '') {
  const r = await handel({ method, pad, query: new URLSearchParams(query), body });
  const json = r.headers['content-type'].startsWith('application/json') ? JSON.parse(r.body) : r.body;
  return { status: r.status, json, headers: r.headers };
}
// ATLAS material from SVB is Alkemio-only: no svb/svbMaatregelen fields and no ATLAS references may leave the API.
// (The organisation name SVB in a tender-type label such as "Uitkeringsuitvoering (UWV, SVB)" is fine.)
function zonderAtlas(waarde) {
  const tekst = JSON.stringify(waarde);
  assert.ok(!/"svb(maatregelen)?"\s*:/i.test(tekst), 'svb-veld in de uitvoer');
  assert.ok(!/atlas|SVB-[A-C]-/i.test(tekst), 'ATLAS-verwijzing in de uitvoer');
}
const sp = (analyseId, sid, actie) => `/api/analyses/${analyseId}/suggesties/${encodeURIComponent(sid)}/${actie}`;

test('status, opties, casussen en bronnen', async () => {
  const st = await api('GET', '/api/status');
  assert.equal(st.status, 200);
  assert.equal(st.json.catalogi['vng-cloud'], 59);
  assert.ok(st.json.catalogi.sjabloon > 100);
  assert.equal(st.json.ai.provider, 'mock');
  const opt = await api('GET', '/api/opties');
  assert.deepEqual(opt.json.seal.map((s) => s.id), ['seal4', 'seal3', 'seal2', 'seal1', 'seal0']);
  assert.ok(opt.json.tendersoorten.some((t) => t.id === 'ict-integratie'));
  const cas = await api('GET', '/api/casussen');
  assert.ok(cas.json.some((c) => c.id === 'hilversum-esb'));
  const br = await api('GET', '/api/bronnen');
  assert.ok(br.json.length >= 15);
  zonderAtlas(opt.json);
});

test('volledige stroom: analyse → AI-stappen → beoordelen → aanpassen → opnieuw → PvE', async () => {
  const { id: _id, toelichting: _t, ...invoer } = (await api('GET', '/api/casussen')).json.find((c) => c.id === 'hilversum-esb');
  const aan = await api('POST', '/api/analyses', invoer);
  assert.equal(aan.status, 201);
  let a = aan.json;
  assert.equal(a.status, 'regels-klaar');
  const kandidaten = a.suggesties.length + a.weggelaten.length;
  assert.equal(kandidaten, a.samenvatting.kandidaten);

  for (let i = 0; i < 30 && !a.status.startsWith('klaar'); i++) a = (await api('POST', `/api/analyses/${a.id}/ai`, {})).json;
  assert.equal(a.status, 'klaar');
  assert.equal(a.samenvatting.nietGecontroleerd, 0);
  // Every verified source quote is really in the stored source.
  for (const s of a.suggesties) {
    if (s.bron && ['letterlijk-in-bron', 'onderbouwd-met-citaat'].includes(s.bron.verificatie)) {
      const ctx = await api('GET', `/api/bronnen/${s.bron.bronId}/context`, null, { citaat: s.bron.citaat });
      assert.equal(ctx.status, 200, `${s.id}: citaat niet terug te vinden in ${s.bron.bronId}`);
    }
  }
  zonderAtlas(a);

  const goed = await api('POST', sp(a.id, 'vng:G07', 'beoordeling'), { oordeel: 'correct', door: 'Test' });
  assert.equal(goed.status, 200);
  const sjabloonId = a.suggesties.find((s) => s.catalogus === 'sjabloon').id;
  const aangepast = await api('POST', sp(a.id, sjabloonId, 'aanpassing'), { tekst: 'De leverancier draait de dienst op Microsoft Azure in de EU.', door: 'Test' });
  assert.equal(aangepast.status, 200);
  const s = aangepast.json.suggesties.find((x) => x.id === sjabloonId);
  assert.equal(s.beoordeling.status, 'aangepast');
  assert.ok(s.controles.some((c) => c.code === 'merk'), 'merknaam in de aanpassing krijgt een WET-waarschuwing');
  assert.equal(aangepast.json.suggesties.find((x) => x.id === 'vng:G07').beoordeling.status, 'correct', 'eerdere beoordeling blijft staan');

  const ander = a.suggesties.find((x) => x.catalogus === 'sjabloon' && x.id !== sjabloonId).id;
  const opnieuw = await api('POST', sp(a.id, ander, 'opnieuw'), { toelichting: 'Verkeerde bron gekozen.', door: 'Test' });
  assert.equal(opnieuw.status, 200);
  assert.equal(opnieuw.json.suggesties.find((x) => x.id === ander).beoordeling.status, 'opnieuw-geanalyseerd');
  assert.equal(opnieuw.json.suggesties.find((x) => x.id === 'vng:G07').beoordeling.status, 'correct');

  const eisen = (await api('GET', `/api/analyses/${a.id}/eisen`)).json;
  assert.deepEqual(eisen.map((e) => e.nr), ['E-01', 'E-02']);
  assert.equal(eisen.find((e) => e.suggestieId === 'vng:G07').label, 'bron geverifieerd');
  assert.equal(eisen.find((e) => e.suggestieId === sjabloonId).label === 'bron geverifieerd', false);

  for (const formaat of ['json', 'md', 'csv', 'doc']) {
    const r = await api('GET', `/api/analyses/${a.id}/pve`, null, { formaat });
    assert.equal(r.status, 200, formaat);
    assert.match(r.headers['content-disposition'], /programma-van-eisen-/);
  }
  const boomTekst = JSON.stringify((await api('GET', `/api/analyses/${a.id}`)).json.boom);
  assert.ok(boomTekst.includes('Ambtenaar'), 'de boom toont de stappen van de ambtenaar');
});
