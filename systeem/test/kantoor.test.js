import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { maakKantoorApi, hashBesluit, valideerBesluiten, canoniek } from '../src/kantoor.js';

const TOKEN = 'geheim-test-token';
const python = JSON.parse(fs.readFileSync(new URL('./fixtures/kantoor-besluiten-python.json', import.meta.url), 'utf8'));

function maak(token = TOKEN) {
  const opslag = new Map();
  const deps = {
    kantoorOpslag: { async lees(n) { return structuredClone(opslag.get(n) ?? null); }, async schrijf(n, w) { opslag.set(n, structuredClone(w)); } },
    kantoorToken: token,
    nu: () => new Date('2026-12-10T12:00:00Z'),
    logFout(e) { assert.fail(e.stack ?? String(e)); },
  };
  const handel = maakKantoorApi(deps);
  const aanroep = async (method, pad, body, auth = true) => {
    const a = await handel({ method, pad, body, headers: auth ? { authorization: `Bearer ${TOKEN}` } : {} });
    return a && { status: a.status, body: JSON.parse(a.body) };
  };
  return { aanroep, opslag };
}

const aanvraag = { soort: 'kantoor-aanvraag', versie: 2, id: 'org|2026-12-10T10:00:00Z', punten: [] };

function besluit(nr, vorige, extra = {}) {
  const b = { id: `b${nr}`, tijdstip: '2026-12-10T10:00:00Z', jurist: { naam: 'Mr. Test', rol: 'jurist' }, type: 'eis-status', eisId: 'begrippen',
    besluit: 'goedgekeurd', reden: 'Getoetst.', bereik: 'iedereen', vorige_hash: vorige, ...extra };
  b.hash = hashBesluit(b);
  return b;
}
const bestand = (...besluiten) => ({ soort: 'kantoor-besluiten', versie: 2, datum: '2026-12-10', demo: false, besluiten });

test('hash en keten komen overeen met de Python-implementatie (wetwacht/besluiten.py)', () => {
  for (const b of python.besluiten) assert.equal(hashBesluit(b), b.hash);
  assert.equal(valideerBesluiten(python), python.besluiten[1].hash);
  assert.equal(canoniek({ b: [1, 'é'], a: null }), '{"a":null,"b":[1,"é"]}');
});

test('aanvraag indienen mag zonder token, lezen vraagt het token', async () => {
  const { aanroep } = maak();
  assert.equal((await aanroep('POST', '/kantoor/aanvragen', aanvraag, false)).status, 201);
  assert.equal((await aanroep('POST', '/kantoor/aanvragen', aanvraag, false)).body.aantal, 1);
  assert.equal((await aanroep('GET', '/kantoor/aanvragen', null, false)).status, 401);
  const lees = await aanroep('GET', '/kantoor/aanvragen');
  assert.equal(lees.status, 200);
  assert.equal(lees.body.aanvragen.length, 1);
});

test('ongeldige aanvraag wordt geweigerd', async () => {
  const { aanroep } = maak();
  assert.equal((await aanroep('POST', '/kantoor/aanvragen', { ...aanvraag, versie: 1 }, false)).status, 400);
});

test('zonder ingesteld token is schrijven en lezen van beschermde routes niet mogelijk', async () => {
  const { aanroep } = maak('');
  assert.equal((await aanroep('GET', '/kantoor/aanvragen')).status, 503);
  assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand())).status, 503);
});

test('besluiten opslaan vraagt token en geldige keten; lezen kan zonder token', async () => {
  const { aanroep } = maak();
  const b1 = besluit(1, '0'.repeat(64));
  assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand(b1), false)).status, 401);
  assert.equal((await aanroep('GET', '/kantoor/besluiten', null, false)).status, 404);
  assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand(b1))).status, 201);
  const g = await aanroep('GET', '/kantoor/besluiten', null, false);
  assert.equal(g.status, 200);
  assert.equal(g.body.besluiten[0].hash, b1.hash);
  const b2 = besluit(2, b1.hash, { eisId: 'voorwerp' });
  assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand(b1, b2))).status, 201);
});

test('besluiten met ontbrekende naam, AI-naam, verkeerde rol, lege reden of geknoeide hash worden geweigerd', async () => {
  const { aanroep } = maak();
  const g = '0'.repeat(64);
  const slecht = [
    besluit(1, g, { jurist: { naam: '', rol: 'jurist' } }),
    besluit(1, g, { jurist: { naam: 'Claude', rol: 'jurist' } }),
    besluit(1, g, { jurist: { naam: 'A. Jansen', rol: 'ambtenaar' } }),
    besluit(1, g, { reden: '  ' }),
    { ...besluit(1, g), reden: 'achteraf aangepast' },
  ];
  for (const b of slecht) assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand(b))).status, 400);
  const b1 = besluit(1, g);
  assert.equal((await aanroep('POST', '/kantoor/besluiten', bestand(b1, besluit(2, 'x'.repeat(64))))).status, 400);
});

test('register: lezen en schrijven per organisatie', async () => {
  const { aanroep } = maak();
  assert.equal((await aanroep('GET', '/register/Gemeente%20Test', null, false)).status, 404);
  assert.equal((await aanroep('PUT', '/register/Gemeente%20Test', { tenders: [1] }, false)).status, 200);
  assert.deepEqual((await aanroep('GET', '/register/Gemeente%20Test', null, false)).body, { tenders: [1] });
  assert.equal((await aanroep('PUT', '/register/..%2Fx', { a: 1 }, false)).status, 400);
  assert.equal((await aanroep('PUT', '/register/Gemeente%20Test', [1], false)).status, 400);
});

test('onbekend pad geeft null, verkeerde methode 405', async () => {
  const { aanroep } = maak();
  assert.equal(await aanroep('GET', '/api/status'), null);
  assert.equal((await aanroep('DELETE', '/kantoor/aanvragen')).status, 405);
});
