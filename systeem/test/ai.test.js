import test from 'node:test';
import { deepEqual, equal, ok, match, throws, rejects, notEqual } from 'node:assert/strict';
import { velden } from './hulp.js';
import { maakGreenPT, maakMockProvider, normaliseerImpact } from '../src/ai/provider.js';
import { haalJson, korteHash } from '../src/ai/json.js';

// ── json.js ──
test('haalJson: hekken, denktekst en tekst eromheen', () => {
  deepEqual(haalJson('```json\n{"a":1}\n```'), { a: 1 });
  deepEqual(haalJson('<think>hmm {x}</think>Hier: {"a":{"b":"}"}} klaar'), { a: { b: '}' } });
  deepEqual(haalJson('Tekst met {accolade} en dan [1,2]'), [1, 2]);
  throws(() => haalJson('geen json'), /geen geldige JSON/);
  throws(() => haalJson(''), /leeg antwoord/);
  equal(korteHash('abc'), korteHash('abc'));
  notEqual(korteHash('abc'), korteHash('abd'));
});

test('haalJson: afgekapt buitenste JSON levert geen afgesloten binnenste fragment op', () => {
  for (const tekst of [
    '{"resultaten":[{"eisId":"x"}]',
    '[{"eisId":"x"}',
    '```json\n{"resultaten":[{}]\n```',
    '{"resultaten":\n```json\n[{}]\n```',
  ]) {
    throws(() => haalJson(tekst), /buitenste JSON-structuur is niet correct afgesloten/);
  }
});

test('haalJson: onafgesloten think-blok levert geen JSON op', () => {
  for (const tekst of ['<think>hier is {"resultaten":[]}', '<think><think></think>{"resultaten":[]}']) {
    throws(() => haalJson(tekst), /antwoord bevat een niet afgesloten <think>-blok/);
  }
});

// ── GreenPT-client met nep-fetch ──
const chatAntwoord = (inhoud, extra = {}) => ({
  id: 'x', object: 'chat.completion', created: 1, model: 'glm-5.3',
  choices: [{ index: 0, message: { role: 'assistant', content: inhoud }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  impact: { inferenceTime: { total: 1380, unit: 'ms' }, energy: { total: 7200, unit: 'Wms' }, emissions: { total: 47, unit: 'ugCO2e' }, version: '20250922' },
  ...extra,
});
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...headers } });
const SLEUTEL = 'sk-geheim-1234567890abcdef';
const maak = (fetch, extra = {}) => maakGreenPT({ apiKey: SLEUTEL, fetch, slaap: async () => {}, ...extra });

test('GreenPT chat: verzoekvorm, headers, model en impact genormaliseerd', async () => {
  let req;
  const p = maak(async (url, init) => { req = { url, init, body: JSON.parse(init.body) }; return json(chatAntwoord('{"ok":true}')); });
  const r = await p.chat({ systeem: 'S', gebruiker: 'G', json: true, maxTokens: 500, temperatuur: 0 });
  equal(req.url, 'https://api.greenpt.ai/v1/chat/completions');
  equal(req.init.headers.Authorization, `Bearer ${SLEUTEL}`);
  velden(req.body, { model: 'deepseek-v4.1-flash-1017', response_format: { type: 'json_object' } });
  deepEqual(req.body.messages.map((m) => m.role), ['system', 'user']);
  equal(req.body.max_tokens, 500);
  velden(r, { tekst: '{"ok":true}', model: 'glm-5.3' });
  ok(Math.abs(r.impact.energieWh - 0.002) < 1e-12);
  ok(Math.abs(r.impact.co2Gram - 0.000047) < 1e-12);
  velden(r.impact, { inferentieMs: 1380, 'raw.version': '20250922' });
  equal(p.beschikbaar, true);
});

test('normaliseerImpact: docs-voorbeeld Metis en onbekende eenheid', () => {
  const i = normaliseerImpact({ inferenceTime: { total: 72, unit: 'ms' }, energy: { total: 16882, unit: 'Wms' }, emissions: { total: 80, unit: 'ugCO2e' } });
  ok(Math.abs(i.energieWh - 0.00469) < 1e-5);
  const o = normaliseerImpact({ energy: { total: 5, unit: 'banaan' } });
  equal(o.energieWh, null);
  equal(normaliseerImpact(undefined), null);
});

test('GreenPT: 429 dan 200 geeft één nieuwe poging; twee keer 429 geeft duidelijke fout', async () => {
  let n = 0;
  const waits = [];
  const p = maak(async () => (++n === 1 ? json({ error: 'Too many' }, 429, { 'retry-after': '2' }) : json(chatAntwoord('{}'))), { slaap: async (ms) => waits.push(ms) });
  const r = await p.chat({ gebruiker: 'x' });
  equal(n, 2);
  deepEqual(waits, [2000]);
  equal(r.tekst, '{}');
  let m = 0;
  const q = maak(async () => { m++; return json({ error: 'nee' }, 429); });
  await rejects(() => q.chat({ gebruiker: 'x' }), (e) => e.code === 'http-429' && /429/.test(e.message));
  equal(m, 2);
});

test('GreenPT: 401 wordt niet herhaald en bevat nooit de sleutel', async () => {
  let n = 0;
  const p = maak(async () => { n++; return new Response(`Unauthorized ${SLEUTEL}`, { status: 401 }); });
  await rejects(() => p.chat({ gebruiker: 'x' }), (e) => { ok(!e.message.includes(SLEUTEL)); ok(!e.stack.includes(SLEUTEL)); return e.code === 'http-401'; });
  equal(n, 1);
  const q = maak(async () => json({ error: { message: `ongeldig ${SLEUTEL}` } }, 400));
  await rejects(() => q.chat({ gebruiker: 'x' }), (e) => !e.message.includes(SLEUTEL) && /400/.test(e.message));
  const net = maak(async () => { throw new Error(`connect Bearer ${SLEUTEL} mislukt`); });
  await rejects(() => net.chat({ gebruiker: 'x' }), (e) => e.code === 'netwerk' && !e.message.includes(SLEUTEL));
});

test('GreenPT: timeout via AbortController', async () => {
  const p = maak((url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))), { timeoutMs: 20 });
  await rejects(() => p.chat({ gebruiker: 'x' }), (e) => e.code === 'timeout' && /seconden/.test(e.message));
});

test('GreenPT: ontbrekende sleutel → beschikbaar false met reden, aanroep gooit zonder fetch', async () => {
  let aangeroepen = false;
  const p = maakGreenPT({ fetch: async () => { aangeroepen = true; } });
  equal(p.beschikbaar, false);
  match(p.reden, /GREENPT_API_KEY/);
  await rejects(() => p.chat({ gebruiker: 'x' }), (e) => e.code === 'niet-beschikbaar');
  await rejects(() => p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v?' }] }), (e) => e.code === 'niet-beschikbaar');
  equal(aangeroepen, false);
});

test('GreenPT: kapotte JSON-inhoud komt door en haalJson geeft duidelijke fout; leeg antwoord is een fout', async () => {
  const p = maak(async () => json(chatAntwoord('Hier is mijn antwoord: {"resultaten": [')));
  const r = await p.chat({ gebruiker: 'x' });
  throws(() => haalJson(r.tekst), /geen geldige JSON/);
  const leeg = maak(async () => json(chatAntwoord('')));
  await rejects(() => leeg.chat({ gebruiker: 'x' }), (e) => e.code === 'leeg-antwoord');
  const geenJson = maak(async () => new Response('<html>', { status: 200 }));
  await rejects(() => geenJson.chat({ gebruiker: 'x' }), (e) => e.code === 'antwoord-ongeldig');
});

test('GreenPT beslis: systemone-verzoek en -antwoord (noul)', async () => {
  let req;
  const p = maak(async (url, init) => {
    req = { url, body: JSON.parse(init.body) };
    return json({
      model: 'metis',
      answers: { a: { type: 'noul', noul: 0.9533 } },
      usage: { input_tokens: 409, output_tokens: 0 },
      impact: { inferenceTime: { total: 72, unit: 'ms' }, energy: { total: 16882, unit: 'Wms' }, emissions: { total: 80, unit: 'ugCO2e' }, version: '20250922' },
    });
  });
  const r = await p.beslis({
    state: { eis: 'x' },
    vragen: [{ id: 'a', type: 'noul', vraag: 'Is het zo?', criteria: { true: 'ja', false: 'nee' } }],
  });
  velden(req, {
    url: 'https://api.greenpt.ai/v1/systemone', 'body.model': 'metis', 'body.questions.a.type': 'noul',
    'body.questions.a.instructions': 'Is het zo?', 'body.questions.a.criteria': { true: 'ja', false: 'nee' },
  });
  deepEqual(r.antwoorden.map((a) => [a.id, a.antwoord, a.kans]), [['a', 'ja', 0.9533]]);
  equal(r.model, 'metis');
  ok(Math.abs(r.impact.energieWh - 16882 / 3.6e6) < 1e-12);
  ok(r.ruw.answers.a);
});

test('GreenPT beslis: meer dan 32 vragen of onleesbaar antwoord geeft een fout', async () => {
  const p = maak(async () => json({ model: 'metis', answers: { a: { type: 'noul', iets: 'anders' } } }));
  await rejects(() => p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v?' }] }), (e) => e.code === 'antwoord-ongeldig' && /iets/.test(e.message));
  const veel = Array.from({ length: 33 }, (_, i) => ({ id: `q${i}`, type: 'noul', vraag: 'v?' }));
  await rejects(() => p.beslis({ state: 's', vragen: veel }), (e) => e.code === 'ongeldig');
});

test('mock: deterministisch en meldt zichzelf', async () => {
  const a = await maakMockProvider().beslis({ state: 's', vragen: [{ id: 'q', type: 'noul', vraag: 'Is het zo?' }] });
  const b = await maakMockProvider().beslis({ state: 's', vragen: [{ id: 'q', type: 'noul', vraag: 'Is het zo?' }] });
  deepEqual(a, b);
  velden(a, { model: 'mock', impact: null });
});

test('GreenPT: tokentelling (usage) komt mee in de impact van chat en Metis', async () => {
  const fetch = async (url) => ({
    ok: true, status: 200, headers: { get: () => null },
    text: async () => JSON.stringify(url.endsWith('/v1/systemone')
      ? { model: 'metis', answers: { a: { type: 'noul', noul: 0.7 } }, usage: { input_tokens: 267, output_tokens: 0 }, impact: { energy: { total: 11171, unit: 'Wms' }, emissions: { total: 123, unit: 'ugCO2e' } } }
      : { model: 'glm-5.3', choices: [{ message: { content: '{"ok":true}' }, finish_reason: 'stop' }], usage: { prompt_tokens: 900, completion_tokens: 40 }, impact: { energy: { total: 96259, unit: 'Wms' }, emissions: { total: 2094, unit: 'ugCO2e' } } }),
  });
  const p = maakGreenPT({ apiKey: 'test', fetch });
  const c = await p.chat({ gebruiker: 'x' });
  velden(c.impact, { invoerTokens: 900, uitvoerTokens: 40 });
  const m = await p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v' }] });
  velden(m.impact, { invoerTokens: 267, uitvoerTokens: 0 });
});
