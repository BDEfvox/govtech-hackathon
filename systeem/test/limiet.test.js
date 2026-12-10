import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maakGeheugenLimietOpslag, maakLimiet, metLimiet } from '../src/limiet.js';
import { maakD1LimietOpslag } from '../src/worker/opslag-limiet-d1.js';
import { leesTekst } from './hulp.js';

// node:sqlite bestaat niet in elke Node 20+; dan worden de D1-tests zichtbaar overgeslagen.
const { DatabaseSync } = await import('node:sqlite').catch(() => ({}));
const zonderSqlite = DatabaseSync ? false : 'node:sqlite ontbreekt in deze Node-versie';

function klok(begin = '2026-12-10T09:00:00.000Z') {
  let t = Date.parse(begin);
  return { nu: () => new Date(t), verder: (ms) => { t += ms; } };
}

/** Genoeg van de D1-interface om de echte SQL uit schema.sql en de D1-opslag te draaien. */
function nepD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(leesTekst('src/worker/schema.sql'));
  return {
    db,
    prepare: (sql) => ({
      bind: (...w) => ({
        async first(kolom) { const rij = db.prepare(sql).get(...w); return rij ? rij[kolom] : null; },
        async run() { db.prepare(sql).run(...w); },
      }),
    }),
  };
}

const vraag = (limiet, ip = '192.0.2.1', pad = '/api/meetbaar', methode = 'POST') => limiet.controleer({ ip, pad, methode });
const maak = (nu, extra = {}) => maakLimiet({ opslag: maakGeheugenLimietOpslag({ nu }), nu, ...extra });

const SOORTEN = {
  geheugen: (nu) => maakGeheugenLimietOpslag({ nu }),
  d1: (nu) => maakD1LimietOpslag(nepD1(), { nu }),
};

for (const [soort, maakOpslag] of Object.entries(SOORTEN)) {
  const opties = { skip: soort === 'd1' && zonderSqlite };
  test(`${soort}: hoogstens 20 verzoeken per IP per 10 minuten, daarna een nieuw venster`, opties, async () => {
    const k = klok();
    const limiet = maakLimiet({ opslag: maakOpslag(k.nu), nu: k.nu });
    const paden = ['/api/meetbaar', '/api/tenderspecifiek', '/api/meetbaar/mb_1/metis-clausules'];
    for (let i = 0; i < 20; i++) assert.deepEqual(await vraag(limiet, '192.0.2.1', paden[i % 3]), { toegestaan: true });
    k.verder(4 * 60 * 1000);
    const nee = await vraag(limiet);
    assert.equal(nee.toegestaan, false);
    assert.equal(nee.status, 429);
    assert.equal(nee.code, 'te_veel_verzoeken');
    assert.equal(nee.wachtSeconden, 360);
    assert.match(nee.fout, /over 6 minuten opnieuw/);
    assert.equal((await vraag(limiet, '192.0.2.2')).toegestaan, true);   // een ander adres heeft eigen ruimte
    k.verder(6 * 60 * 1000);
    assert.equal((await vraag(limiet)).toegestaan, true);
  });

  test(`${soort}: hoogstens 400 verzoeken per dag (UTC) voor iedereen samen`, opties, async () => {
    const k = klok('2026-12-10T23:00:00.000Z');
    const limiet = maakLimiet({ opslag: maakOpslag(k.nu), nu: k.nu });
    for (let i = 0; i < 400; i++) assert.equal((await vraag(limiet, `198.51.100.${i % 40}`)).toegestaan, true, `verzoek ${i + 1}`);
    const nee = await vraag(limiet, '203.0.113.9');
    assert.equal(nee.status, 429);
    assert.equal(nee.wachtSeconden, 3600);
    assert.match(nee.fout, /daglimiet/);
    k.verder(60 * 60 * 1000);
    assert.equal((await vraag(limiet, '203.0.113.9')).toegestaan, true);
  });
}

test('geweigerde verzoeken van een adres gaan niet van de dagruimte af', async () => {
  const k = klok();
  const limiet = maak(k.nu, { regels: { paden: [/^\/api\/meetbaar$/], perIp: { max: 2, vensterMs: 1000 }, perDag: { max: 3, vensterMs: 86_400_000 } } });
  for (let i = 0; i < 10; i++) await vraag(limiet);
  assert.equal((await vraag(limiet, '192.0.2.2')).toegestaan, true);
  assert.equal((await vraag(limiet, '192.0.2.2')).toegestaan, false);   // het vierde toegelaten verzoek van de dag
});

const KAPOT = { async verhoog() { throw new Error('opslag kapot'); } };

test('andere paden en methodes zijn vrij en raken de opslag niet', async () => {
  const fouten = [];
  const limiet = maakLimiet({ opslag: KAPOT, logFout: (e) => fouten.push(e) });
  for (const [methode, pad] of [
    ['GET', '/api/meetbaar/mb_1'], ['GET', '/api/status'], ['OPTIONS', '/api/meetbaar'],
    ['POST', '/api/meetbaar/mb_1/voorstellen/v1/oordeel'], ['POST', '/api/meetbaar/mb_1/profiel'], ['POST', '/api/dossiers'],
  ]) assert.deepEqual(await limiet.controleer({ ip: '192.0.2.1', pad, methode }), { toegestaan: true }, `${methode} ${pad}`);
  assert.equal(fouten.length, 0);
});

const echt = async () => ({ status: 200, headers: { 'content-type': 'application/json' }, body: '{}' });

test('faalt de opslag, dan gaat het verzoek door met X-Limiet en een regel in het log', async () => {
  const fouten = [];
  const limiet = maakLimiet({ opslag: KAPOT, logFout: (e) => fouten.push(e.message) });
  const antwoord = await metLimiet(echt, limiet, '192.0.2.1')({ method: 'POST', pad: '/api/tenderspecifiek' });
  assert.equal(antwoord.status, 200);
  assert.equal(antwoord.headers['x-limiet'], 'niet-gecontroleerd');
  assert.equal(antwoord.headers['content-type'], 'application/json');
  assert.deepEqual(fouten, ['opslag kapot']);
});

test('een geweigerd verzoek bereikt de API niet', async () => {
  let aanroepen = 0;
  const k = klok();
  const handel = metLimiet(async () => { aanroepen++; return echt(); }, maak(k.nu), '192.0.2.1');
  let laatste;
  for (let i = 0; i < 21; i++) laatste = await handel({ method: 'POST', pad: '/api/meetbaar' });
  assert.equal(aanroepen, 20);
  assert.equal(laatste.status, 429);
  assert.equal(laatste.headers['retry-after'], '600');
  assert.equal(JSON.parse(laatste.body).code, 'te_veel_verzoeken');
});

test('D1: verlopen rijen worden gewist en het IP-adres staat er niet leesbaar in', { skip: zonderSqlite }, async () => {
  const k = klok();
  const d1 = nepD1();
  const limiet = maakLimiet({ opslag: maakD1LimietOpslag(d1, { nu: k.nu }), nu: k.nu });
  await vraag(limiet);
  k.verder(2 * 86_400_000);
  await vraag(limiet);
  const sleutels = d1.db.prepare('SELECT sleutel FROM limiet').all().map((r) => r.sleutel);
  assert.equal(sleutels.length, 2);
  assert.ok(sleutels.every((s) => !s.includes('192.0.2.1')));
});
