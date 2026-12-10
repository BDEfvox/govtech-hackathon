// Opnamescript voor de demo (scripts/tenderspecifiek-opnames.mjs): invoer uit de demo-scripts, samenvoegen van regels,
// doorgaan na een fout en het laden van het opnamebestand. Met een nep-server, zonder netwerk en zonder sleutel.
import { test } from 'node:test';
import { deepEqual, equal, match, ok, throws } from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { berekenInvoer, droogTekst, neemOp, opnameRegel, voegOpnameToe } from '../scripts/tenderspecifiek-opnames.mjs';

const CONTEXT = 'Voorbeeld voor de test: de dienst moet koppelen met de basisregistraties.';
const FIXTURE = { versie: 'tenderspecifiek-1', mock: false, eisen: [{ id: 'ts-1', titel: 'Koppeling', tekst: 'Een regel met </script> erin.' }] };
const stil = () => {};

/** Het opnamebestand zoals de demo het laadt: als script, met `window` en zonder (Node-vm). */
function laad(inhoud) {
  const met = { };
  met.window = met;
  const zonder = {};
  for (const context of [met, zonder]) vm.runInNewContext(inhoud, context);
  deepEqual(JSON.stringify(met.CS.tsOpnames), JSON.stringify(zonder.CS.tsOpnames));
  return JSON.parse(JSON.stringify(met.CS.tsOpnames));
}

async function nepServer(t, antwoord) {
  const ontvangen = [];
  const server = http.createServer((req, res) => {
    let tekst = '';
    req.setEncoding('utf8');
    req.on('data', (d) => { tekst += d; });
    req.on('end', () => {
      const body = JSON.parse(tekst);
      ontvangen.push({ methode: req.method, pad: req.url, body });
      const [status, uit] = antwoord(body);
      if (status === null) return; // nooit antwoorden
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(uit));
    });
  });
  await new Promise((klaar) => server.listen(0, '127.0.0.1', klaar));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return { api: `http://127.0.0.1:${server.address().port}/`, ontvangen };
}

function tijdelijk(t) {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-opnames-'));
  t.after(() => fs.rmSync(map, { recursive: true, force: true }));
  return path.join(map, 'js', 'tenderspecifiek-opnames.js');
}

const invoerVan = (id, context = CONTEXT) => ({ id, overslaan: null, body: { context, tendersoort: 'ict-zaak', niveau: { eis: 3, streef: 4 }, gekozen: [], max: 5 } });

test('de invoer volgt de demo: niveau, gekozen eisen en velden van het verzoek', () => {
  const richtlijnen = Object.fromEntries(['zaaksysteem', 'ministerie', 'bag', 'forensisch', 'standaardsoftware', 'hent'].map((id) => [id, `  ${CONTEXT}  `]));
  const alle = berekenInvoer({ richtlijnen });
  // De niveaus als in sites/demo/tests/test_voorbeelden.js. Het aantal gekozen eisen groeit met de database mee.
  deepEqual(alle.map((i) => [i.id, i.body.niveau.eis, i.body.niveau.streef]).sort(), [
    ['bag', 2, 2], ['forensisch', 3, 4], ['hent', 3, 3], ['ministerie', 3, 4], ['standaardsoftware', 2, 2], ['zaaksysteem', 3, 4],
  ]);
  const bekend = new Set(JSON.parse(fs.readFileSync(new URL('../data/clausules.json', import.meta.url), 'utf8')).clausules.map((c) => c.id));
  for (const { id, body } of alle) {
    ok(body.gekozen.length > 0, id);
    deepEqual(body.gekozen.filter((g) => !bekend.has(g)), [], id);
    equal(new Set(body.gekozen).size, body.gekozen.length, id);
  }
  const zaak = alle.find((i) => i.id === 'zaaksysteem');
  equal(zaak.overslaan, null);
  deepEqual(Object.keys(zaak.body), ['context', 'tendersoort', 'tendersoortLabel', 'organisatie', 'niveau', 'gekozen', 'max']);
  equal(zaak.body.context, CONTEXT);
  equal(zaak.body.tendersoort, 'ict-zaak');
  equal(zaak.body.tendersoortLabel, 'Zaaksysteem en workflow');
  equal(zaak.body.organisatie, 'Gemeente Den Haag');
  equal(zaak.body.max, 5);
});

test('zonder richtlijnen wordt een voorbeeld overgeslagen met een melding; --alleen kent alleen bestaande ids', () => {
  const [leeg] = berekenInvoer({ alleen: ['bag'], richtlijnen: { bag: '' } });
  equal(leeg.overslaan, 'geen richtlijnen in casussen.js');
  ok(leeg.body.gekozen.length > 0);
  ok(droogTekst(leeg).includes(`SEAL 2 (streef 2) · ${leeg.body.gekozen.length} gekozen ids · OVERGESLAGEN`));
  match(berekenInvoer({ alleen: ['bag'], richtlijnen: { bag: 'te kort' } })[0].overslaan, /korter dan 20/);
  throws(() => berekenInvoer({ alleen: ['bestaat-niet'] }), /Onbekend voorbeeld: bestaat-niet/);
});

test('samenvoegen vervangt alleen de regel van dat voorbeeld, op zijn plaats', () => {
  let inhoud = voegOpnameToe('// toelichting blijft staan\n', 'bag', { n: 1 });
  inhoud = voegOpnameToe(inhoud, 'hent', { n: 2 });
  inhoud = voegOpnameToe(inhoud, 'bag', { n: 3 });
  deepEqual(inhoud, `// toelichting blijft staan\n${opnameRegel('bag', { n: 3 })}\n${opnameRegel('hent', { n: 2 })}\n`);
  deepEqual(laad(inhoud), { bag: { n: 3 }, hent: { n: 2 } });
  deepEqual(laad(voegOpnameToe('', 'bag', { n: 1 })), { bag: { n: 1 } });
});

test('een fout per voorbeeld stopt de rest niet; alleen geslaagde opnames worden geschreven; het bestand laadt', async (t) => {
  const uit = tijdelijk(t);
  fs.mkdirSync(path.dirname(uit), { recursive: true });
  fs.writeFileSync(uit, voegOpnameToe('', 'ministerie', { oud: true }));
  const { api, ontvangen } = await nepServer(t, (body) => (body.context.startsWith('fout') ? [502, { code: 'ai_fout' }]
    : body.context.startsWith('raar') ? [200, { iets: 'anders' }] : [200, FIXTURE]));
  const meldingen = [];
  const r = await neemOp([
    invoerVan('ministerie', 'fout van de dienst, lang genoeg'),
    invoerVan('forensisch', 'raar antwoord van de dienst'),
    { id: 'hent', body: null, overslaan: 'geen richtlijnen in casussen.js' },
    invoerVan('zaaksysteem'),
  ], { api, uit, meld: (m) => meldingen.push(m) });

  deepEqual(r, { opgenomen: ['zaaksysteem'], mock: [], overgeslagen: ['hent'], mislukt: ['ministerie', 'forensisch'] });
  deepEqual(ontvangen.map((o) => [o.methode, o.pad]), Array(3).fill(['POST', '/api/tenderspecifiek']));
  deepEqual(ontvangen[2].body, invoerVan('zaaksysteem').body);
  match(meldingen.join('\n'), /ministerie: MISLUKT, status 502/);
  match(meldingen.join('\n'), /hent: OVERGESLAGEN/);

  const opnames = laad(fs.readFileSync(uit, 'utf8'));
  deepEqual(Object.keys(opnames), ['ministerie', 'zaaksysteem']);
  deepEqual(opnames.ministerie, { oud: true });
  deepEqual(opnames.zaaksysteem.uitkomst, FIXTURE);
  deepEqual(opnames.zaaksysteem.invoer, invoerVan('zaaksysteem').body);
  ok(!Number.isNaN(Date.parse(opnames.zaaksysteem.opgenomen)));
  ok(!('mock' in opnames.zaaksysteem));
});

test('een mock-uitkomst staat als mock in de opname en wordt gemeld', async (t) => {
  const uit = tijdelijk(t);
  const { api } = await nepServer(t, () => [200, { ...FIXTURE, mock: true }]);
  const meldingen = [];
  const r = await neemOp([invoerVan('bag')], { api, uit, meld: (m) => meldingen.push(m) });
  deepEqual(r.mock, ['bag']);
  equal(laad(fs.readFileSync(uit, 'utf8')).bag.mock, true);
  match(meldingen.join('\n'), /MOCK/);
});

test('een time-out of geen server is een gemelde fout en schrijft niets', async (t) => {
  const uit = tijdelijk(t);
  const { api } = await nepServer(t, () => [null]);
  const meldingen = [];
  const r = await neemOp([invoerVan('bag')], { api, uit, timeoutMs: 100, meld: (m) => meldingen.push(m) });
  const dood = await neemOp([invoerVan('hent')], { api: 'http://127.0.0.1:1', uit, meld: stil });
  deepEqual([r.mislukt, dood.mislukt], [['bag'], ['hent']]);
  match(meldingen.join('\n'), /geen antwoord binnen 0.1 seconden/);
  ok(!fs.existsSync(uit));
});
