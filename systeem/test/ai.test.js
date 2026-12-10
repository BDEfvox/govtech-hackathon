// De GreenPT-client (Metis) met een nep-fetch, en de mock. Er gaat niets over het netwerk.
import test from 'node:test';
import { deepEqual, equal, ok, match, rejects } from 'node:assert/strict';
import { velden } from './hulp.js';
import { maakGreenPT, maakMockProvider } from '../src/ai/provider.js';

const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...headers } });
const goed = (kans = 0.9) => json({ model: 'metis', answers: { a: { type: 'noul', noul: kans } } });
const SLEUTEL = 'sk-geheim-1234567890abcdef';
const maak = (fetch, extra = {}) => maakGreenPT({ apiKey: SLEUTEL, fetch, slaap: async () => {}, ...extra });
const VRAAG = { state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v?' }] };

test('beslis: systemone-verzoek en -antwoord (noul)', async () => {
  let req;
  const p = maak(async (url, init) => { req = { url, headers: init.headers, body: JSON.parse(init.body) }; return goed(0.9533); });
  const r = await p.beslis({ state: { eis: 'x' }, vragen: [{ id: 'a', type: 'noul', vraag: 'Is het zo?', criteria: { true: 'ja', false: 'nee' } }] });
  velden(req, {
    url: 'https://api.greenpt.ai/v1/systemone', 'headers.Authorization': `Bearer ${SLEUTEL}`, 'body.model': 'metis',
    'body.questions.a.type': 'noul', 'body.questions.a.instructions': 'Is het zo?', 'body.questions.a.criteria': { true: 'ja', false: 'nee' },
  });
  deepEqual(r.antwoorden.map((a) => [a.id, a.antwoord, a.kans]), [['a', 'ja', 0.9533]]);
  equal(r.model, 'metis');
});

test('429 dan 200 geeft één nieuwe poging; twee keer 429 geeft een duidelijke fout', async () => {
  let n = 0;
  const waits = [];
  const p = maak(async () => (++n === 1 ? json({ error: 'Too many' }, 429, { 'retry-after': '2' }) : goed()), { slaap: async (ms) => waits.push(ms) });
  await p.beslis(VRAAG);
  equal(n, 2);
  deepEqual(waits, [2000]);
  let m = 0;
  const q = maak(async () => { m++; return json({ error: 'nee' }, 429); });
  await rejects(() => q.beslis(VRAAG), (e) => e.code === 'http-429' && /429/.test(e.message));
  equal(m, 2);
});

test('401 wordt niet herhaald, en de sleutel staat nooit in een fout', async () => {
  let n = 0;
  const p = maak(async () => { n++; return new Response(`Unauthorized ${SLEUTEL}`, { status: 401 }); });
  await rejects(() => p.beslis(VRAAG), (e) => { ok(!e.message.includes(SLEUTEL)); ok(!e.stack.includes(SLEUTEL)); return e.code === 'http-401'; });
  equal(n, 1);
  const q = maak(async () => json({ error: { message: `ongeldig ${SLEUTEL}` } }, 400));
  await rejects(() => q.beslis(VRAAG), (e) => !e.message.includes(SLEUTEL) && /400/.test(e.message));
  const net = maak(async () => { throw new Error(`connect Bearer ${SLEUTEL} mislukt`); });
  await rejects(() => net.beslis(VRAAG), (e) => e.code === 'netwerk' && !e.message.includes(SLEUTEL));
});

test('timeout via AbortController', async () => {
  const p = maak((url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))), { timeoutMs: 20 });
  await rejects(() => p.beslis(VRAAG), (e) => e.code === 'timeout' && /seconden/.test(e.message));
});

test('zonder sleutel: beschikbaar false met reden, aanroep gooit zonder fetch', async () => {
  let aangeroepen = false;
  const p = maakGreenPT({ fetch: async () => { aangeroepen = true; } });
  equal(p.beschikbaar, false);
  match(p.reden, /GREENPT_API_KEY/);
  await rejects(() => p.beslis(VRAAG), (e) => e.code === 'niet-beschikbaar');
  equal(aangeroepen, false);
});

test('te veel vragen of een onleesbaar antwoord geeft een fout', async () => {
  const p = maak(async () => json({ model: 'metis', answers: { a: { type: 'noul', iets: 'anders' } } }));
  await rejects(() => p.beslis(VRAAG), (e) => e.code === 'antwoord-ongeldig' && /iets/.test(e.message));
  const veel = Array.from({ length: 33 }, (_, i) => ({ id: `q${i}`, type: 'noul', vraag: 'v?' }));
  await rejects(() => p.beslis({ state: 's', vragen: veel }), (e) => e.code === 'ongeldig');
  const geenJson = maak(async () => new Response('<html>', { status: 200 }));
  await rejects(() => geenJson.beslis(VRAAG), (e) => e.code === 'antwoord-ongeldig');
});

test('mock: deterministisch en meldt zichzelf', async () => {
  const a = await maakMockProvider().beslis(VRAAG);
  deepEqual(a, await maakMockProvider().beslis(VRAAG));
  equal(a.model, 'mock');
});
