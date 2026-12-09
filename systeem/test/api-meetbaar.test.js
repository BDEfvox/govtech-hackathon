// De API voor meetbaar maken (CONTRACT.md, "Meetbaar"), met de mock-provider en opslag in het geheugen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../site/js/selectieregels.js';
import '../../site/js/selectie.js';
import { maakApi, MAX_METIS_PER_VERZOEK } from '../src/api.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider, maakGreenPT, AiFout } from '../src/ai/provider.js';
import { maakMeetbaar, maakSessieCorpus, selectieUitIds, MeetbaarFout, beoordeelVoorstel, wijzigProfiel } from '../src/meetbaar.js';
import { LIMIETEN } from '../src/meetbaar-invoer.js';
import { maakD1Opslag } from '../src/worker/opslag-d1.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));
const clausules = lees('data/clausules.json');
const selectie = lees('data/selectie-zaaksysteem-saas.json');
const casusBestand = lees('casussen/zaaksysteem-saas.json');
const IDS = selectie.gekozen.map((g) => g.id);
const klok = () => new Date('2026-12-10T09:00:00.000Z');

function geheugenOpslag() {
  const rijen = new Map();
  return {
    rijen,
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
    async lijst() { return [...rijen.values()].map((o) => ({ id: o.id, status: o.status })); },
  };
}

function maakTestApi(overrides = {}) {
  let n = 0;
  const deps = {
    corpus,
    clausules,
    provider: maakMockProvider(),
    opslag: geheugenOpslag(),
    nu: klok,
    id: () => `an_test${++n}`,
    logFout(e) { assert.fail(e.stack ?? String(e)); },
    ...overrides,
  };
  const handel = maakApi(deps);
  const vraag = async (method, pad, body) => {
    const [kaal, zoek = ''] = pad.split('?');
    const r = await handel({ method, pad: kaal, query: new URLSearchParams(zoek), body });
    const isJson = r.headers['content-type'].startsWith('application/json');
    return { ...r, data: isJson ? JSON.parse(r.body) : null };
  };
  return { vraag, deps };
}

function aanvraag(wijzig = () => {}) {
  const b = {
    casus: {
      naam: casusBestand.naam,
      organisatie: casusBestand.organisatie,
      bestuurslaag: casusBestand.func.bestuurslaag,
      func: structuredClone(casusBestand.func),
      selectie: {
        niveau: casusBestand.selectie.niveau,
        niveauHerkomst: casusBestand.selectie.niveauHerkomst,
        tendersoort: casusBestand.selectie.tendersoort,
        scope: structuredClone(casusBestand.selectie.scope),
      },
    },
    gekozen: [...IDS],
    afvallers: structuredClone(selectie.afvallers),
  };
  wijzig(b);
  return b;
}

function heeftSleutel(x, naam) {
  if (Array.isArray(x)) return x.some((y) => heeftSleutel(y, naam));
  if (x && typeof x === 'object') return Object.entries(x).some(([k, v]) => k.toLowerCase().startsWith(naam) || heeftSleutel(v, naam));
  return false;
}

function isFout(r, status, code, patroon) {
  assert.equal(r.status, status, r.body);
  assert.deepEqual(Object.keys(r.data).sort(), ['code', 'fout']);
  assert.equal(r.data.code, code, r.data.fout);
  if (patroon) assert.match(r.data.fout, patroon);
}

// ---------------------------------------------------------------------------------------------
// selectieUitIds en data/clausules.json

test('selectieUitIds geeft met de 72 ids dezelfde gekozen clausules als selecteer.py', () => {
  assert.equal(IDS.length, 72);
  const s = selectieUitIds(clausules, { ...selectie.invoer, gekozen: [...IDS].reverse(), afvallers: selectie.afvallers });
  // selecteer.py voegt per gekozen clausule velden toe die uit de kern- en vormregels in contracten/ komen en niet in
  // data/clausules.json staan (kern, kern_reden, vorm, verband, letop, opmerking); selectieUitIds kan en hoeft die niet te kennen.
  const zonderRegelvelden = ({ kern, kern_reden, vorm, verband, letop, opmerking, ...rest }) => rest;
  assert.deepEqual(s.gekozen, selectie.gekozen.map(zonderRegelvelden));
  assert.deepEqual(s.afvallers, selectie.afvallers);
  assert.deepEqual(s.telling, selectie.telling);
  assert.deepEqual(s.bibliotheek, selectie.bibliotheek);
});

test('selectieUitIds geeft maakMeetbaar dezelfde uitkomst als de selectie uit het bestand', async () => {
  const draai = (sel) => maakMeetbaar(structuredClone(casusBestand), { selectie: sel, corpus, bronnen, provider: maakMockProvider(), nu: klok });
  const a = await draai(selectie);
  const b = await draai(selectieUitIds(clausules, { ...selectie.invoer, gekozen: IDS, afvallers: selectie.afvallers }));
  for (const veld of ['clausules', 'voorstellen', 'telling', 'dekking', 'vaag', 'profiel']) assert.deepEqual(b[veld], a[veld], veld);
});

test('selectieUitIds: nooit een clausule erbij; onbekend, dubbel of tegenstrijdig is een MeetbaarFout', () => {
  const een = selectieUitIds(clausules, { niveau: 3, gekozen: [IDS[0]] });
  assert.deepEqual(een.gekozen.map((g) => g.id), [IDS[0]]);
  const code = (opties) => {
    try { selectieUitIds(clausules, { niveau: 3, ...opties }); } catch (e) { assert.ok(e instanceof MeetbaarFout); return e.code; }
    return null;
  };
  assert.equal(code({ gekozen: [IDS[0], 'bestaat-niet'] }), 'onbekende_clausule');
  assert.equal(code({ gekozen: [IDS[0], IDS[0]] }), 'dubbele_clausule');
  assert.equal(code({ gekozen: [] }), 'geen_selectie');
  assert.equal(code({ gekozen: [IDS[0]], afvallers: [{ id: IDS[0], reden: 'x' }] }), 'tegenstrijdige_selectie');
});

test('data/clausules.json: alle clausules, zonder svb, en gelijk aan de bibliotheek van de site', () => {
  assert.equal(clausules.clausules.length, clausules.aantal);
  assert.ok(!heeftSleutel(clausules, 'svb'));
  const site = new Map(globalThis.CS.selectieregels.eisen.map((e) => [e.id, e.tekst]));
  const uitleg = 'eisen.yaml of de site is veranderd: draai python3 systeem/scripts/bouw_selectie.py';
  assert.deepEqual(clausules.clausules.map((c) => c.id).sort(), [...site.keys()].sort(), uitleg);
  for (const c of clausules.clausules) assert.deepEqual(c.tekst, site.get(c.id), `${c.id}: ${uitleg}`);
});

// ---------------------------------------------------------------------------------------------
// De hele ronde

test('hele ronde: aanmaken, ophalen, oordeel, profiel en PvE in drie formaten', async () => {
  const { vraag, deps } = maakTestApi();
  const antwoorden = [];
  const doe = async (...a) => { const r = await vraag(...a); antwoorden.push(r); return r; };

  const nieuw = await doe('POST', '/api/meetbaar', aanvraag());
  assert.equal(nieuw.status, 201, nieuw.body);
  const m = nieuw.data;
  assert.equal(m.id, 'mb_test1');
  assert.equal(m.mock, true);
  assert.match(m.mockUitleg, /^MOCK/);
  assert.equal(m.telling.clausules, 72);
  assert.equal(m.telling.openPlekken, 87);
  assert.equal(m.casus.voorbeeld, false);
  // bestuurslaag komt aan in de aanbestedingsfeiten
  assert.ok(m.clausules.some((c) => c.openPlekken.some((p) => p.waarde === 'GIBIT 2025' && p.herkomst === 'invoer inkoper')));
  assert.equal(m.spoor, undefined);
  // Metis-kansen na de chataanroepen, apart geteld van de chataanroepen
  assert.equal(m.metis.beschikbaar, true);
  assert.ok(m.metis.aanroepen > 0);
  assert.ok(m.metis.gesignaleerd > 0);
  assert.equal(m.beoordelingsvolgorde.ids.length, m.voorstellen.length);
  for (const v of m.voorstellen) {
    if (v.waarde && v.controles.citaatInBron) {
      assert.equal(v.signalen.bron, 'mock', v.id);
      assert.equal(typeof v.metis.kans, 'number', v.id);
      for (const a of v.alternatieven) assert.equal(typeof a.metis.kans, 'number', v.id);
    } else assert.equal(v.signalen.bron, 'niet-gedraaid', v.id);
  }

  const opnieuw = await doe('GET', `/api/meetbaar/${m.id}`);
  assert.equal(opnieuw.status, 200);
  assert.deepEqual(opnieuw.data, m);

  const twee = m.voorstellen.find((v) => v.grootheid === 'beschikbaarheid');
  const een = m.voorstellen.find((v) => v.status === 'voorgesteld' && v.id !== twee.id);
  const vpad = (v) => `/api/meetbaar/${m.id}/voorstellen/${encodeURIComponent(v.id)}/oordeel`;
  const akkoord = await doe('POST', vpad(een), { oordeel: 'akkoord', door: 'S. de Vries' });
  assert.equal(akkoord.status, 200, akkoord.body);
  assert.equal(akkoord.data.voorstellen.find((v) => v.id === een.id).beoordeling.status, 'akkoord');
  const anders = await doe('POST', vpad(twee), { oordeel: 'andere-waarde', waarde: '99,95%', reden: 'Eigen beleid', door: 'S. de Vries' });
  assert.equal(anders.data.voorstellen.find((v) => v.id === twee.id).beoordeling.label, 'aangepast door ambtenaar');
  // het eerste oordeel is bewaard gebleven
  assert.equal(anders.data.voorstellen.find((v) => v.id === een.id).beoordeling.status, 'akkoord');

  const profiel = await doe('POST', `/api/meetbaar/${m.id}/profiel`, { doel: 'SOV-3', niveau: 4, reden: 'BIA', door: 'S. de Vries' });
  assert.equal(profiel.status, 200, profiel.body);
  assert.equal(profiel.data.profiel['SOV-3'].niveau, 4);
  assert.equal(profiel.data.mock, true);

  const pveJson = await doe('GET', `/api/meetbaar/${m.id}/pve`);
  assert.equal(pveJson.data.meta.mock, true);
  assert.equal(pveJson.data.meta.voorstellen.akkoord, 1);
  assert.equal(pveJson.data.meta.voorstellen.andereWaarde, 1);
  const csv = await doe('GET', `/api/meetbaar/${m.id}/pve?formaat=csv`);
  assert.match(csv.headers['content-type'], /^text\/csv/);
  assert.match(csv.headers['content-disposition'], /attachment; filename="pve-meetbaar-.*-mock\.csv"/);
  assert.match(csv.body.split('\r\n')[0], /MOCK/);
  const md = await doe('GET', `/api/meetbaar/${m.id}/pve?formaat=md`);
  assert.match(md.headers['content-type'], /^text\/markdown/);
  assert.match(md.body, /^# Programma van Eisen/);
  assert.match(md.body, /MOCK/);
  assert.match(md.body, /99,95%/);

  // svb nergens: geen veld met die naam. (De clausuletekst over Suwinet noemt wel de instantie SVB; dat is geen veld.)
  for (const r of antwoorden) {
    assert.ok(!r.data || !heeftSleutel(r.data, 'svb'));
    assert.doesNotMatch(r.body, /svbMaatregelen|"svb/i);
  }
  assert.ok(![...deps.opslag.rijen.values()].some((o) => heeftSleutel(o, 'svb')));
  // meetbaar-resultaten staan niet tussen de analyses en zijn niet als analyse op te vragen
  assert.deepEqual((await vraag('GET', '/api/analyses')).data, []);
  isFout(await vraag('GET', `/api/analyses/${m.id}`), 404, 'onbekende_analyse');
});

test('de uitvoer van CS.selectie van de site is direct bruikbaar als gekozen en afvallers', async () => {
  const r = globalThis.CS.selectie.selecteer({
    niveau: 3, tender: 'ict-zaak', scope: 'saas', omvang: 'klein', veldgroepen: ['bsn', 'naam', 'adres'], datasoorten: ['persoonsgegevens'],
  });
  assert.deepEqual(r.gekozen.map((e) => e.id), IDS);
  const { vraag } = maakTestApi();
  const uit = await vraag('POST', '/api/meetbaar', aanvraag((b) => {
    b.gekozen = r.gekozen.map((e) => e.id);
    b.afvallers = r.afvallers;
  }));
  assert.equal(uit.status, 201, uit.body);
  assert.equal(uit.data.selectie.telling.afgevallen, r.afvallers.length);
});

test('documenten van de inkoper worden sessiebron; ook zonder witregels valt niets weg', async () => {
  const lang = `${'Algemene toelichting over de organisatie zonder getallen. '.repeat(200)}De helpdesk is bereikbaar op werkdagen tussen 07:00 en 19:00 uur.`;
  const sessie = maakSessieCorpus([{ titel: 'BIA', tekst: lang }]);
  assert.ok(sessie.passages.length > 5);
  assert.ok(sessie.passages.every((p) => p.tekst.length <= 1200));
  assert.match(sessie.passages.at(-1).tekst, /07:00 en 19:00/);
  const { vraag } = maakTestApi();
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.inkoperDocumenten = [{ titel: 'BIA', tekst: lang }]; }));
  assert.equal(r.status, 201, r.body);
  assert.deepEqual(r.data.casus.inkoperDocumenten, [{ bronId: 'inkoper:1', titel: 'BIA' }]);
});

// ---------------------------------------------------------------------------------------------
// Foutgevallen

test('onbekende ids: meetbaar-resultaat, voorstel en clausule', async () => {
  const { vraag, deps } = maakTestApi();
  const oordeel = { oordeel: 'akkoord', door: 'x' };
  for (const [method, pad, body] of [
    ['GET', '/api/meetbaar/mb_nietbestaand'],
    ['GET', '/api/meetbaar/an_test'],
    ['GET', '/api/meetbaar/mb_nietbestaand/pve'],
    ['POST', '/api/meetbaar/mb_nietbestaand/voorstellen/voorstel%3Ax/oordeel', oordeel],
    ['POST', '/api/meetbaar/mb_nietbestaand/profiel', { doel: 'SOV-1', niveau: 2, reden: 'r', door: 'x' }],
  ]) isFout(await vraag(method, pad, body), 404, 'onbekend_meetbaar');
  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => b.gekozen.push('verzonnen-clausule'))), 400, 'onbekende_clausule', /verzonnen-clausule/);
  assert.equal(deps.opslag.rijen.size, 0);
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  isFout(await vraag('POST', `/api/meetbaar/${m.id}/voorstellen/voorstel%3Anietbestaand/oordeel`, oordeel), 404, 'onbekend_voorstel');
  isFout(await vraag('GET', `/api/meetbaar/${m.id}/pve?formaat=doc`), 400, 'onbekend_formaat');
  isFout(await vraag('DELETE', `/api/meetbaar/${m.id}`), 405, 'methode_niet_toegestaan');
});

test('oordeel en profiel: reden, naam en doel zijn verplicht en worden gecontroleerd', async () => {
  const { vraag } = maakTestApi();
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  const v = m.voorstellen.find((x) => x.status === 'voorgesteld');
  const pad = `/api/meetbaar/${m.id}/voorstellen/${encodeURIComponent(v.id)}/oordeel`;
  isFout(await vraag('POST', pad, { oordeel: 'andere-waarde', waarde: '9 dagen', door: 'x' }), 400, 'ongeldige_invoer', /reden/);
  isFout(await vraag('POST', pad, { oordeel: 'andere-waarde', reden: 'r', door: 'x' }), 400, 'ongeldige_invoer', /waarde/);
  isFout(await vraag('POST', pad, { oordeel: 'afgewezen', door: 'x' }), 400, 'ongeldige_invoer', /reden/);
  isFout(await vraag('POST', pad, { oordeel: 'akkoord' }), 400, 'ontbrekend_veld', /door/);
  isFout(await vraag('POST', pad, { oordeel: 'akkoord', waarde: '9 dagen', door: 'x' }), 400, 'ongeldige_invoer');
  isFout(await vraag('POST', pad, { oordeel: 'misschien', door: 'x' }), 400, 'ongeldig_oordeel');
  isFout(await vraag('POST', pad, null), 400, 'ongeldige_invoer');
  isFout(await vraag('POST', pad, { oordeel: 'andere-waarde', waarde: 'x'.repeat(LIMIETEN.waarde + 1), reden: 'r', door: 'x' }), 413, 'te_groot');
  const profiel = `/api/meetbaar/${m.id}/profiel`;
  for (const doel of ['SOV-9', 'constructor', '__proto__']) isFout(await vraag('POST', profiel, { doel, niveau: 2, reden: 'r', door: 'x' }), 400, 'onbekend_doel');
  isFout(await vraag('POST', profiel, { doel: 'SOV-1', niveau: '2', reden: 'r', door: 'x' }), 400, 'ongeldige_invoer');
  isFout(await vraag('POST', profiel, { doel: 'SOV-1', niveau: 2, door: 'x' }), 400, 'ontbrekend_veld', /reden/);
  assert.deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);
});

test('oordeel met alternatief: waarde en bron van het alternatief, ook in het PvE', async () => {
  const { vraag } = maakTestApi();
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  const v = m.voorstellen.find((x) => x.alternatieven.length);
  assert.ok(v, 'de mock geeft minstens één voorstel met een alternatief');
  const pad = `/api/meetbaar/${m.id}/voorstellen/${encodeURIComponent(v.id)}/oordeel`;
  const basis = { oordeel: 'andere-waarde', door: 'S. de Vries' };
  // buiten bereik, geen geheel getal, of in strijd met de rest van de body: niets verandert
  isFout(await vraag('POST', pad, { ...basis, alternatief: v.alternatieven.length }), 400, 'ongeldig_alternatief', /alternatief/);
  isFout(await vraag('POST', pad, { ...basis, alternatief: 1000 }), 400, 'ongeldige_invoer', /alternatief/);
  for (const alternatief of [-1, 0.5, '0', true]) isFout(await vraag('POST', pad, { ...basis, alternatief }), 400, 'ongeldige_invoer', /alternatief/);
  isFout(await vraag('POST', pad, { ...basis, alternatief: 0, waarde: '1 dag' }), 400, 'ongeldige_invoer', /niet allebei/);
  isFout(await vraag('POST', pad, { oordeel: 'akkoord', alternatief: 0, door: 'x' }), 400, 'ongeldige_invoer', /andere-waarde/);
  assert.deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);

  const r = await vraag('POST', pad, { ...basis, alternatief: 0 });
  assert.equal(r.status, 200, r.body);
  const a = v.alternatieven[0];
  const b = r.data.voorstellen.find((x) => x.id === v.id).beoordeling;
  assert.equal(b.waarde, a.waarde);
  assert.equal(b.bron.bronId, a.bron.bronId);
  assert.equal(b.reden, `alternatief uit ${a.bron.titel}`);
  assert.equal(b.label, 'alternatief gekozen door ambtenaar');
  assert.equal(b.metisKans, a.metis.kans, 'de Metis-kans van het gekozen alternatief gaat mee');
  const pve = (await vraag('GET', `/api/meetbaar/${m.id}/pve`)).data;
  const plekken = pve.clausules.flatMap((c) => c.plekken).filter((p) => p.voorstelId === v.id && p.ingevuld);
  assert.ok(plekken.length);
  for (const p of plekken) {
    assert.deepEqual(p.bron, { bronId: a.bron.bronId, titel: a.bron.titel, plaats: a.bron.plaats, citaat: a.citaat });
    assert.equal(p.metisKans, a.metis.kans);
  }
});

test('ongeldige en te grote invoer wordt geweigerd, zonder iets te bewaren', async () => {
  const { vraag, deps } = maakTestApi();
  const gevallen = [
    [400, 'ongeldige_invoer', (b) => { delete b.casus; }],
    [400, 'ontbrekend_veld', (b) => { b.casus.naam = ' '; }],
    [400, 'ongeldige_invoer', (b) => { b.casus.selectie.niveau = 5; }],
    [400, 'ongeldige_invoer', (b) => { b.casus.selectie.niveau = '3'; }],
    [400, 'ontbrekend_veld', (b) => { delete b.casus.selectie.niveauHerkomst; }],
    [400, 'ongeldige_invoer', (b) => { b.casus.bestuurslaag = 'rijk'; }],
    [400, 'ongeldige_invoer', (b) => { delete b.casus.bestuurslaag; delete b.casus.func.bestuurslaag; }],
    [400, 'ongeldige_invoer', (b) => { delete b.casus.func.persoonsgegevens; }],
    [400, 'onbekend_veld', (b) => { b.casus.voorbeeld = true; }],
    [400, 'onbekend_veld', (b) => { b.casus.uitsluitenBronnen = ['avg']; }],
    [400, 'onbekend_veld', (b) => { b.casus.func.looptijdmaanden = 48; }],
    [400, 'ongeldige_invoer', (b) => { b.gekozen = []; }],
    [400, 'ongeldige_invoer', (b) => { b.gekozen = [{ id: IDS[0] }]; }],
    [400, 'dubbele_clausule', (b) => { b.gekozen = [IDS[0], IDS[0]]; }],
    [400, 'ontbrekend_veld', (b) => { delete b.afvallers[0].reden; }],
    [400, 'ongeldige_invoer', (b) => { b.casus.selectie.scope.voorwaarden = { nis2: 'ja' }; }],
    [413, 'te_groot', (b) => { b.casus.naam = 'x'.repeat(LIMIETEN.naam + 1); }],
    [413, 'te_groot', (b) => { b.casus.func.omschrijving = 'x'.repeat(LIMIETEN.omschrijving + 1); }],
    [413, 'te_groot', (b) => { b.gekozen = Array.from({ length: clausules.aantal + 1 }, () => IDS[0]); }],
    [413, 'te_groot', (b) => { b.inkoperDocumenten = Array.from({ length: LIMIETEN.documenten + 1 }, () => ({ tekst: 'x' })); }],
    [413, 'te_groot', (b) => { b.inkoperDocumenten = [{ tekst: 'x'.repeat(LIMIETEN.documentTekens + 1) }]; }],
    [413, 'te_groot', (b) => { b.inkoperDocumenten = Array.from({ length: 3 }, () => ({ tekst: 'x'.repeat(LIMIETEN.documentTekens) })); }],
  ];
  for (const [status, code, wijzig] of gevallen) {
    const r = await vraag('POST', '/api/meetbaar', aanvraag(wijzig));
    assert.equal(r.status, status, `${wijzig} → ${r.body}`);
    assert.equal(r.data.code, code, `${wijzig} → ${r.body}`);
  }
  assert.equal(deps.opslag.rijen.size, 0);
});

test('zonder provider of sleutel: eerlijke 503, niets bewaard', async () => {
  for (const provider of [null, maakGreenPT({ apiKey: '' })]) {
    const { vraag, deps } = maakTestApi({ provider });
    isFout(await vraag('POST', '/api/meetbaar', aanvraag()), 503, 'geen_provider', provider ? /GREENPT_API_KEY/ : /geen AI-provider/);
    assert.equal(deps.opslag.rijen.size, 0);
  }
});

test('mislukken alle modelaanroepen, dan 502 en niets bewaard', async () => {
  const provider = { naam: 'greenpt', beschikbaar: true, chatModel: 'x', async chat() { throw new AiFout('http-401', 'GreenPT weigert de API-sleutel (401).'); } };
  const { vraag, deps } = maakTestApi({ provider });
  isFout(await vraag('POST', '/api/meetbaar', aanvraag()), 502, 'ai_fout', /401/);
  assert.equal(deps.opslag.rijen.size, 0);
});

test('een echte provider levert geen mock-label op', async () => {
  const provider = { naam: 'greenpt', beschikbaar: true, chatModel: 'x', async chat() { return { tekst: '{"geenWaarde":true,"reden":"test"}', model: 'x', impact: null }; } };
  const { vraag } = maakTestApi({ provider });
  const r = await vraag('POST', '/api/meetbaar', aanvraag());
  assert.equal(r.status, 201);
  assert.equal(r.data.mock, undefined);
  assert.doesNotMatch((await vraag('GET', `/api/meetbaar/${r.data.id}/pve?formaat=md`)).body, /MOCK/);
});

// ---------------------------------------------------------------------------------------------
// Metis per clausule: een aparte stap, in stukken (hoogstens 50 subrequests per verzoek)

/** De mock, met een teller op de Metis-aanroepen. */
function telMock() {
  const mock = maakMockProvider();
  const telling = { beslis: 0 };
  return { telling, provider: { ...mock, async beslis(v) { telling.beslis++; return mock.beslis(v); } } };
}

test('metis-clausules: drie aanroepen voor 72 clausules en 38 afvallers, daarna niets meer, en opnieuw begint over', async () => {
  assert.equal(MAX_METIS_PER_VERZOEK, 40);
  let tik = 0;
  const { provider, telling } = telMock();
  const { vraag, deps } = maakTestApi({ provider, nu: () => new Date(Date.UTC(2026, 11, 10, 9, 0, 0, tik++)) });
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  assert.equal(m.metisClausules, undefined, 'het aanmaken doet de clausuleronde niet');
  assert.equal(m.metisAfvallers, undefined, 'en de afvallerronde ook niet');
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;

  telling.beslis = 0;
  const een = await vraag('POST', pad);
  assert.equal(een.status, 200, een.body);
  assert.equal(telling.beslis, 40);
  assert.deepEqual(een.data.metisClausules.voortgang, { gedaan: 40, totaal: 72, klaar: false });
  assert.deepEqual(een.data.metisAfvallers.voortgang, { gedaan: 0, totaal: 38, klaar: false });
  assert.deepEqual(een.data.metisVoortgang, { gedaan: 40, totaal: 110, klaar: false });
  const twee = await vraag('POST', pad, {});
  assert.equal(telling.beslis, 80, 'de laatste 32 clausules en 8 afvallers');
  assert.deepEqual(twee.data.metisClausules.voortgang, { gedaan: 72, totaal: 72, klaar: true });
  assert.deepEqual(twee.data.metisVoortgang, { gedaan: 80, totaal: 110, klaar: false });
  const drie = await vraag('POST', pad);
  assert.equal(telling.beslis, 110);
  assert.deepEqual(drie.data.metisVoortgang, { gedaan: 110, totaal: 110, klaar: true });
  assert.equal(drie.data.metisClausules.aanroepen, 72);
  assert.equal(drie.data.metisAfvallers.aanroepen, 38);
  assert.equal(drie.data.metisAfvallers.overgeslagen, 31);
  assert.ok(drie.data.clausules.every((c) => c.signalen.bron === 'mock'));
  assert.ok(drie.data.selectie.afvallers.every((a) => a.signalen.bron === (a.regel === 'R-NIVEAU' ? 'niet-gedraaid' : 'mock')));
  assert.deepEqual(drie.data.metis, m.metis, 'de ronde per waarde blijft staan');
  assert.deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, drie.data, 'het resultaat is bewaard');

  const vier = await vraag('POST', pad, { opnieuw: false });
  assert.equal(vier.status, 200);
  assert.equal(telling.beslis, 110);
  assert.deepEqual(vier.data, drie.data, 'ook de tijd van bijwerken verandert niet');
  assert.equal(deps.opslag.rijen.get(m.id).bijgewerkt, drie.data.bijgewerkt);

  const opnieuw = await vraag('POST', pad, { opnieuw: true });
  assert.equal(telling.beslis, 150);
  assert.deepEqual(opnieuw.data.metisClausules.voortgang, { gedaan: 40, totaal: 72, klaar: false });
  assert.equal(opnieuw.data.metisClausules.aanroepen, 40);
  assert.equal(opnieuw.data.log.filter((s) => s.actie === 'clausule').length, 40);
  assert.deepEqual(opnieuw.data.metisVoortgang, { gedaan: 40, totaal: 110, klaar: false });
  assert.equal(opnieuw.data.metisAfvallers.aanroepen, 0, 'de oude uitkomsten van de afvallers zijn ook weg');
  assert.ok(opnieuw.data.selectie.afvallers.every((a) => !a.metis));
  assert.equal(opnieuw.data.log.filter((s) => s.actie === 'afvaller').length, 0);
  await vraag('POST', pad);
  const klaar = await vraag('POST', pad);
  assert.equal(klaar.data.metisVoortgang.klaar, true);
  assert.equal(telling.beslis, 220);

  const pve = (await vraag('GET', `/api/meetbaar/${m.id}/pve`)).data;
  assert.ok(pve.clausules.every((c) => typeof c.metis.maas === 'number' && Array.isArray(c.metisVlaggen)));
  assert.equal(pve.afvallers.filter((a) => typeof a.metis?.relevant === 'number' && Array.isArray(a.vlaggen)).length, 38);
});

test('metis-clausules: wat een andere Worker-instantie tijdens de Metis-stap bewaart, blijft staan', async () => {
  // De wachtrij per id werkt alleen binnen één instantie. Een tweede instantie schrijft hier rechtstreeks in de opslag,
  // midden in de Metis-aanroepen, zoals een oordeel in een ander isolate dat zou doen.
  let tik = 0;
  const nu = () => new Date(Date.UTC(2026, 11, 10, 9, 0, 0, tik++));
  const mock = maakMockProvider();
  let tussendoor = null;
  const provider = { ...mock, async beslis(v) {
    if (tussendoor) { const f = tussendoor; tussendoor = null; await f(); }
    return mock.beslis(v);
  } };
  const opslag = geheugenOpslag();
  const { vraag } = maakTestApi({ provider, opslag, nu });
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;
  const vid = m.voorstellen.find((v) => v.waarde && v.controles?.citaatInBron === true).id;
  const doel = Object.keys(m.profiel)[0];
  const andereInstantie = (wijzig) => async () => {
    const opgeslagen = await opslag.lees(m.id);
    await opslag.schrijf({ ...wijzig(opgeslagen), bijgewerkt: nu().toISOString() });
  };

  tussendoor = andereInstantie((x) => wijzigProfiel(beoordeelVoorstel(x, vid, { oordeel: 'akkoord', door: 'Ander tabblad' }, nu), doel, 4, 'Strenger (ander tabblad)', 'Ander tabblad', nu));
  const een = await vraag('POST', pad);
  assert.equal(een.status, 200, een.body);
  assert.equal(tussendoor, null, 'de andere instantie heeft tijdens de stap geschreven');
  assert.equal(een.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'akkoord', 'het oordeel blijft staan');
  assert.equal(een.data.profiel[doel].niveau, 4, 'de profielwijziging blijft staan');
  // totaal = 72 clausules + 38 afvallers van de bibliotheek van 141 eisen (zelfde aanvraag als hierboven, 110); was 88 bij de oude bibliotheek
  assert.deepEqual(een.data.metisVoortgang, { gedaan: 40, totaal: 110, klaar: false });
  assert.equal(een.data.clausules.filter((c) => c.signalen).length, 40, 'en de uitkomsten van Metis ook');
  assert.equal(een.data.metisClausules.aanroepen, 40);
  const nrs = een.data.log.map((s) => s.nr);
  assert.deepEqual(nrs, nrs.map((_, i) => i + 1), 'de stappen zijn doorgenummerd, zonder dubbele nummers');
  const nrOordeel = een.data.log.find((s) => s.actie === 'beoordeling' && s.onderwerp === vid).nr;
  const clausuleStappen = een.data.log.filter((s) => s.actie === 'clausule');
  assert.equal(clausuleStappen.length, 40);
  assert.ok(clausuleStappen.every((s) => s.nr > nrOordeel), 'de nieuwe Metis-stappen komen na het oordeel');
  assert.deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, een.data, 'zo is het ook bewaard');

  // Zonder iemand tussendoor gaat de volgende stap gewoon verder vanaf het bewaarde resultaat.
  const twee = await vraag('POST', pad);
  assert.deepEqual(twee.data.metisVoortgang, { gedaan: 80, totaal: 110, klaar: false });
  assert.equal(twee.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'akkoord');

  // Opnieuw beginnen terwijl iemand een oordeel wijzigt: oude Metis-stappen weg, het nieuwe oordeel blijft.
  tussendoor = andereInstantie((x) => beoordeelVoorstel(x, vid, { oordeel: 'afgewezen', reden: 'Toch niet', door: 'Ander tabblad' }, nu));
  const opnieuw = await vraag('POST', pad, { opnieuw: true });
  assert.equal(opnieuw.status, 200, opnieuw.body);
  assert.equal(opnieuw.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'afgewezen');
  assert.deepEqual(opnieuw.data.metisVoortgang, { gedaan: 40, totaal: 110, klaar: false });
  assert.equal(opnieuw.data.log.filter((s) => s.actie === 'clausule').length, 40);
  assert.equal(opnieuw.data.log.filter((s) => s.actie === 'afvaller').length, 0);
  assert.ok(opnieuw.data.selectie.afvallers.every((a) => !a.metis && (!a.signalen || a.signalen.bron === 'niet-gedraaid')), 'de oude kansen van de afvallers zijn weg');
  const nrs2 = opnieuw.data.log.map((s) => s.nr);
  assert.equal(new Set(nrs2).size, nrs2.length, 'geen dubbele nummers');
  assert.deepEqual(nrs2, [...nrs2].sort((a, b) => a - b));
  await vraag('POST', pad);
  const klaar = await vraag('POST', pad);
  assert.equal(klaar.data.metisVoortgang.klaar, true);
  assert.equal(klaar.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'afgewezen');
});

test('metis-clausules: onbekend id, ongeldige body en zonder provider', async () => {
  const opslag = geheugenOpslag();
  const { vraag } = maakTestApi({ opslag });
  const { data: m } = await vraag('POST', '/api/meetbaar', aanvraag());
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;
  isFout(await vraag('POST', '/api/meetbaar/mb_nietbestaand/metis-clausules'), 404, 'onbekend_meetbaar');
  isFout(await vraag('POST', pad, { opnieuw: 'ja' }), 400, 'ongeldige_invoer', /opnieuw/);
  isFout(await vraag('POST', pad, { max: 100 }), 400, 'onbekend_veld', /max/);
  isFout(await vraag('GET', pad), 405, 'methode_niet_toegestaan');
  for (const [provider, patroon] of [[null, /geen AI-provider/], [maakGreenPT({ apiKey: '' }), /GREENPT_API_KEY/], [{ naam: 'x', beschikbaar: true }, /geen Metis-vragen/]]) {
    const zonder = maakTestApi({ provider, opslag });
    isFout(await zonder.vraag('POST', pad), 503, 'geen_provider', patroon);
  }
  assert.deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);
});

// ---------------------------------------------------------------------------------------------
// D1: dezelfde tabel; D1 weigert `undefined` bij het binden

test('D1-opslag bewaart een meetbaar-resultaat zonder undefined te binden', async () => {
  const rijen = new Map();
  const db = {
    prepare(sql) {
      let waarden = [];
      return {
        bind(...a) { assert.ok(a.every((x) => x !== undefined), `undefined gebonden: ${sql}`); waarden = a; return this; },
        async first() { const r = rijen.get(waarden[0]); return r ? { data: r[4] } : null; },
        async run() { rijen.set(waarden[0], waarden); },
        async all() { assert.match(sql, /status IS NOT 'meetbaar'/); return { results: [] }; },
      };
    },
  };
  const { vraag } = maakTestApi({ opslag: maakD1Opslag(db) });
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { delete b.casus.organisatie; }));
  assert.equal(r.status, 201, r.body);
  assert.deepEqual(rijen.get(r.data.id).slice(1, 3), [casusBestand.naam, 'meetbaar']);
  assert.equal((await vraag('GET', `/api/meetbaar/${r.data.id}`)).data.id, r.data.id);
  assert.equal((await vraag('GET', '/api/analyses')).status, 200);
});

test('casus.toets gaat via de API de kern in; een onbekend antwoord is een 400', async () => {
  const { vraag } = maakTestApi();
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.toets = { beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: 'inkoper' }; }));
  assert.equal(r.status, 201, r.body);
  assert.deepEqual(r.data.toetsantwoorden.map((a) => [a.vraag, a.waarde]), [['B7', '8 uur']]);
  assert.equal(r.data.voorstellen.find((v) => v.grootheid === 'herstelpunt').bron.bronId, 'toets:B7');
  const bewaard = await vraag('GET', `/api/meetbaar/${r.data.id}`);
  assert.equal(bewaard.data.toetsantwoorden.length, 1);
  const fout = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.toets = { beschikbaarheid: { B7: 'twee-uur' }, herkomst: 'inkoper' }; }));
  isFout(fout, 400, 'ongeldige_invoer', /casus\.toets\.beschikbaarheid\.B7/);
});

test('casus.kd gaat via de API de kern in: niveau uit de matrix; ongeldig is een 400, onbekend meldt twijfel', async () => {
  const { vraag, deps } = maakTestApi();
  const vragen = Object.fromEntries(['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'].map((x) => [x, x === 'V5' ? 'ja' : 'nee']));
  const kd = { stap0: 'kern', vervangtijd: 3, b: { B7: 3 }, v: vragen, herkomst: 'aanname van het team' };
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd }; }));
  assert.equal(r.status, 201, r.body);
  assert.equal(r.data.profiel['SOV-1'].niveau, 2);
  assert.equal(r.data.profiel['SOV-1'].herkomst, 'matrix K×D (voorlopig)');
  assert.deepEqual(r.data.profiel['SOV-1'].afwijkingAanname, { aanname: 3, matrix: 2 });
  assert.deepEqual(r.data.invoer.kd, kd);

  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, stap0: 'vitaal' }; })), 400, 'ongeldige_invoer', /casus\.kd\.stap0/);
  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, extra: 1 }; })), 400, 'onbekend_veld', /casus\.kd/);
  // De vorm van versie 1 wordt geweigerd, niet stil half gelezen.
  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { stap0: 'kern', urenZonder: 72, d: 2, herkomst: 'x' }; })), 400, 'onbekend_veld', /urenZonder/);
  assert.equal(deps.opslag.rijen.size, 1, 'bij een fout is niets bewaard');

  const onbekend = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, stap0: 'onbekend' }; }));
  assert.equal(onbekend.status, 201, onbekend.body);
  assert.deepEqual(onbekend.data.profiel['SOV-1'].bepaling.meldingen, ['twijfel']);
  assert.deepEqual([onbekend.data.profiel['SOV-1'].niveau, onbekend.data.profiel['SOV-1'].streef], [3, 4]);
});
