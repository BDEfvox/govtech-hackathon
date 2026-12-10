// De API (src/api.js): routes en fouten, en de hele ronde van CONTRACT.md "Meetbaar" met de mockprovider en opslag in het geheugen.
import test from 'node:test';
import { deepEqual, equal, ok, match, doesNotMatch } from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import '../../sites/wizard/js/selectieregels.js';
import '../../sites/wizard/js/selectie.js';
import { MAX_METIS_PER_VERZOEK } from '../src/api.js';
import { maakNodeDeps } from '../src/node/deps.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider, maakGreenPT, AiFout } from '../src/ai/provider.js';
import { maakMeetbaar, maakSessieCorpus, selectieUitIds, MeetbaarFout, beoordeelVoorstel, wijzigProfiel } from '../src/meetbaar.js';
import { LIMIETEN } from '../src/meetbaar-invoer.js';
import { maakD1Opslag } from '../src/worker/opslag-d1.js';
import { lees, laadTestCorpus, klok, tikkendeKlok, geheugenOpslag, maakTestApi, isFout, heeftSleutel, velden } from './hulp.js';

const corpus = laadTestCorpus();
const clausules = lees('data/clausules.json');
const selectie = lees('data/selectie-zaaksysteem-saas.json');
const casusBestand = lees('casussen/zaaksysteem-saas.json');
const IDS = selectie.gekozen.map((g) => g.id);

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

const maak = async (vraag) => (await vraag('POST', '/api/meetbaar', aanvraag())).data;
const oordeelPad = (m, v) => `/api/meetbaar/${m.id}/voorstellen/${encodeURIComponent(v.id)}/oordeel`;

// ---------------------------------------------------------------------------------------------
// selectieUitIds en data/clausules.json

test('selectieUitIds geeft met de 78 ids dezelfde gekozen clausules als selecteer.py', () => {
  equal(IDS.length, 78);
  const s = selectieUitIds(clausules, { ...selectie.invoer, gekozen: [...IDS].reverse(), afvallers: selectie.afvallers });
  // selecteer.py voegt per gekozen clausule velden toe die uit de kern- en vormregels in contracten/ komen en niet in
  // data/clausules.json staan (kern, kern_reden, vorm, verband, letop, opmerking); selectieUitIds kan en hoeft die niet te kennen.
  const zonderRegelvelden = ({ kern, kern_reden, vorm, verband, letop, opmerking, ...rest }) => rest;
  deepEqual(s.gekozen, selectie.gekozen.map(zonderRegelvelden));
  deepEqual(s.afvallers, selectie.afvallers);
  deepEqual(s.telling, selectie.telling);
  deepEqual(s.bibliotheek, selectie.bibliotheek);
});

test('selectieUitIds geeft maakMeetbaar dezelfde uitkomst als de selectie uit het bestand', async () => {
  const draai = (sel) => maakMeetbaar(structuredClone(casusBestand), { selectie: sel, corpus, bronnen, provider: maakMockProvider(), nu: klok });
  const a = await draai(selectie);
  const b = await draai(selectieUitIds(clausules, { ...selectie.invoer, gekozen: IDS, afvallers: selectie.afvallers }));
  for (const veld of ['clausules', 'voorstellen', 'telling', 'dekking', 'vaag', 'profiel']) deepEqual(b[veld], a[veld], veld);
});

test('selectieUitIds: nooit een clausule erbij; onbekend, dubbel of tegenstrijdig is een MeetbaarFout', () => {
  const een = selectieUitIds(clausules, { niveau: 3, gekozen: [IDS[0]] });
  deepEqual(een.gekozen.map((g) => g.id), [IDS[0]]);
  const code = (opties) => {
    try { selectieUitIds(clausules, { niveau: 3, ...opties }); } catch (e) { ok(e instanceof MeetbaarFout); return e.code; }
    return null;
  };
  equal(code({ gekozen: [IDS[0], 'bestaat-niet'] }), 'onbekende_clausule');
  equal(code({ gekozen: [IDS[0], IDS[0]] }), 'dubbele_clausule');
  equal(code({ gekozen: [] }), 'geen_selectie');
  equal(code({ gekozen: [IDS[0]], afvallers: [{ id: IDS[0], reden: 'x' }] }), 'tegenstrijdige_selectie');
});

test('data/clausules.json: alle clausules, zonder svb, en gelijk aan de bibliotheek van de site', () => {
  equal(clausules.clausules.length, clausules.aantal);
  ok(!heeftSleutel(clausules, /^svb/i));
  const site = new Map(globalThis.CS.selectieregels.eisen.map((e) => [e.id, e.tekst]));
  const uitleg = 'eisen.yaml of de site is veranderd: draai python3 systeem/scripts/bouw_selectie.py';
  deepEqual(clausules.clausules.map((c) => c.id).sort(), [...site.keys()].sort(), uitleg);
  for (const c of clausules.clausules) deepEqual(c.tekst, site.get(c.id), `${c.id}: ${uitleg}`);
});

// ---------------------------------------------------------------------------------------------
// De hele ronde

test('hele ronde: aanmaken, ophalen, oordeel, profiel en PvE in drie formaten', async () => {
  const { vraag, deps } = maakTestApi();
  const antwoorden = [];
  const doe = async (...a) => { const r = await vraag(...a); antwoorden.push(r); return r; };

  const nieuw = await doe('POST', '/api/meetbaar', aanvraag());
  equal(nieuw.status, 201, nieuw.body);
  const m = nieuw.data;
  velden(m, { id: 'mb_test1', mock: true });
  match(m.mockUitleg, /^MOCK/);
  velden(m, { 'telling.clausules': 78, 'telling.openPlekken': 91, 'casus.voorbeeld': false });
  // bestuurslaag komt aan in de aanbestedingsfeiten
  ok(m.clausules.some((c) => c.openPlekken.some((p) => p.waarde === 'GIBIT 2025' && p.herkomst === 'invoer inkoper')));
  equal(m.spoor, undefined);
  // Metis-kansen na de chataanroepen, apart geteld van de chataanroepen
  equal(m.metis.beschikbaar, true);
  ok(m.metis.aanroepen > 0);
  ok(m.metis.gesignaleerd > 0);
  equal(m.beoordelingsvolgorde.ids.length, m.voorstellen.length);
  for (const v of m.voorstellen) {
    if (v.waarde && v.controles.citaatInBron) {
      equal(v.signalen.bron, 'mock', v.id);
      equal(typeof v.metis.kans, 'number', v.id);
      for (const a of v.alternatieven) equal(typeof a.metis.kans, 'number', v.id);
    } else equal(v.signalen.bron, 'niet-gedraaid', v.id);
  }

  const opnieuw = await doe('GET', `/api/meetbaar/${m.id}`);
  equal(opnieuw.status, 200);
  deepEqual(opnieuw.data, m);

  const twee = m.voorstellen.find((v) => v.grootheid === 'beschikbaarheid');
  const een = m.voorstellen.find((v) => v.status === 'voorgesteld' && v.id !== twee.id);
  const akkoord = await doe('POST', oordeelPad(m, een), { oordeel: 'akkoord', door: 'S. de Vries' });
  equal(akkoord.status, 200, akkoord.body);
  equal(akkoord.data.voorstellen.find((v) => v.id === een.id).beoordeling.status, 'akkoord');
  const anders = await doe('POST', oordeelPad(m, twee), { oordeel: 'andere-waarde', waarde: '99,95%', reden: 'Eigen beleid', door: 'S. de Vries' });
  equal(anders.data.voorstellen.find((v) => v.id === twee.id).beoordeling.label, 'aangepast door ambtenaar');
  // het eerste oordeel is bewaard gebleven
  equal(anders.data.voorstellen.find((v) => v.id === een.id).beoordeling.status, 'akkoord');

  const profiel = await doe('POST', `/api/meetbaar/${m.id}/profiel`, { doel: 'SOV-3', niveau: 4, reden: 'BIA', door: 'S. de Vries' });
  equal(profiel.status, 200, profiel.body);
  equal(profiel.data.profiel['SOV-3'].niveau, 4);
  equal(profiel.data.mock, true);

  const pveJson = await doe('GET', `/api/meetbaar/${m.id}/pve`);
  velden(pveJson.data.meta, { mock: true, 'voorstellen.akkoord': 1, 'voorstellen.andereWaarde': 1 });
  const csv = await doe('GET', `/api/meetbaar/${m.id}/pve?formaat=csv`);
  match(csv.headers['content-type'], /^text\/csv/);
  match(csv.headers['content-disposition'], /attachment; filename="pve-meetbaar-.*-mock\.csv"/);
  match(csv.body.split('\r\n')[0], /MOCK/);
  const md = await doe('GET', `/api/meetbaar/${m.id}/pve?formaat=md`);
  match(md.headers['content-type'], /^text\/markdown/);
  match(md.body, /^# Programma van Eisen/);
  match(md.body, /MOCK/);
  match(md.body, /99,95%/);

  // svb nergens: geen veld met die naam. (De clausuletekst over Suwinet noemt wel de instantie SVB; dat is geen veld.)
  for (const r of antwoorden) {
    ok(!r.data || !heeftSleutel(r.data, /^svb/i));
    doesNotMatch(r.body, /svbMaatregelen|"svb/i);
  }
  ok(![...deps.opslag.rijen.values()].some((o) => heeftSleutel(o, /^svb/i)));
});

test('de uitvoer van CS.selectie van de site is direct bruikbaar als gekozen en afvallers', async () => {
  const r = globalThis.CS.selectie.selecteer({
    niveau: 3, tender: 'ict-zaak', scope: 'saas', omvang: 'klein', veldgroepen: ['bsn', 'naam', 'adres'], datasoorten: ['persoonsgegevens'],
  });
  deepEqual(r.gekozen.map((e) => e.id), IDS);
  const { vraag } = maakTestApi();
  const uit = await vraag('POST', '/api/meetbaar', aanvraag((b) => {
    b.gekozen = r.gekozen.map((e) => e.id);
    b.afvallers = r.afvallers;
  }));
  equal(uit.status, 201, uit.body);
  equal(uit.data.selectie.telling.afgevallen, r.afvallers.length);
});

test('documenten van de inkoper worden sessiebron; ook zonder witregels valt niets weg', async () => {
  const lang = `${'Algemene toelichting over de organisatie zonder getallen. '.repeat(200)}De helpdesk is bereikbaar op werkdagen tussen 07:00 en 19:00 uur.`;
  const sessie = maakSessieCorpus([{ titel: 'BIA', tekst: lang }]);
  ok(sessie.passages.length > 5);
  ok(sessie.passages.every((p) => p.tekst.length <= 1200));
  match(sessie.passages.at(-1).tekst, /07:00 en 19:00/);
  const { vraag } = maakTestApi();
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.inkoperDocumenten = [{ titel: 'BIA', tekst: lang }]; }));
  equal(r.status, 201, r.body);
  deepEqual(r.data.casus.inkoperDocumenten, [{ bronId: 'inkoper:1', titel: 'BIA' }]);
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
  equal(deps.opslag.rijen.size, 0);
  const m = await maak(vraag);
  isFout(await vraag('POST', `/api/meetbaar/${m.id}/voorstellen/voorstel%3Anietbestaand/oordeel`, oordeel), 404, 'onbekend_voorstel');
  isFout(await vraag('GET', `/api/meetbaar/${m.id}/pve?formaat=doc`), 400, 'onbekend_formaat');
  isFout(await vraag('DELETE', `/api/meetbaar/${m.id}`), 405, 'methode_niet_toegestaan');
});

test('oordeel en profiel: reden, naam en doel zijn verplicht en worden gecontroleerd', async () => {
  const { vraag } = maakTestApi();
  const m = await maak(vraag);
  const v = m.voorstellen.find((x) => x.status === 'voorgesteld');
  const pad = oordeelPad(m, v);
  for (const [body, status, code, patroon] of [
    [{ oordeel: 'andere-waarde', waarde: '9 dagen', door: 'x' }, 400, 'ongeldige_invoer', /reden/],
    [{ oordeel: 'andere-waarde', reden: 'r', door: 'x' }, 400, 'ongeldige_invoer', /waarde/],
    [{ oordeel: 'afgewezen', door: 'x' }, 400, 'ongeldige_invoer', /reden/],
    [{ oordeel: 'akkoord' }, 400, 'ontbrekend_veld', /door/],
    [{ oordeel: 'akkoord', waarde: '9 dagen', door: 'x' }, 400, 'ongeldige_invoer'],
    [{ oordeel: 'misschien', door: 'x' }, 400, 'ongeldig_oordeel'],
    [null, 400, 'ongeldige_invoer'],
    [{ oordeel: 'andere-waarde', waarde: 'x'.repeat(LIMIETEN.waarde + 1), reden: 'r', door: 'x' }, 413, 'te_groot'],
  ]) isFout(await vraag('POST', pad, body), status, code, patroon);
  const profiel = `/api/meetbaar/${m.id}/profiel`;
  for (const doel of ['SOV-9', 'constructor', '__proto__']) isFout(await vraag('POST', profiel, { doel, niveau: 2, reden: 'r', door: 'x' }), 400, 'onbekend_doel');
  isFout(await vraag('POST', profiel, { doel: 'SOV-1', niveau: '2', reden: 'r', door: 'x' }), 400, 'ongeldige_invoer');
  isFout(await vraag('POST', profiel, { doel: 'SOV-1', niveau: 2, door: 'x' }), 400, 'ontbrekend_veld', /reden/);
  deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);
});

test('oordeel met alternatief: waarde en bron van het alternatief, ook in het PvE', async () => {
  const { vraag } = maakTestApi();
  const m = await maak(vraag);
  const v = m.voorstellen.find((x) => x.alternatieven.length);
  ok(v, 'de mock geeft minstens één voorstel met een alternatief');
  const pad = oordeelPad(m, v);
  const basis = { oordeel: 'andere-waarde', door: 'S. de Vries' };
  // buiten bereik, geen geheel getal, of in strijd met de rest van de body: niets verandert
  isFout(await vraag('POST', pad, { ...basis, alternatief: v.alternatieven.length }), 400, 'ongeldig_alternatief', /alternatief/);
  isFout(await vraag('POST', pad, { ...basis, alternatief: 1000 }), 400, 'ongeldige_invoer', /alternatief/);
  for (const alternatief of [-1, 0.5, '0', true]) isFout(await vraag('POST', pad, { ...basis, alternatief }), 400, 'ongeldige_invoer', /alternatief/);
  isFout(await vraag('POST', pad, { ...basis, alternatief: 0, waarde: '1 dag' }), 400, 'ongeldige_invoer', /niet allebei/);
  isFout(await vraag('POST', pad, { oordeel: 'akkoord', alternatief: 0, door: 'x' }), 400, 'ongeldige_invoer', /andere-waarde/);
  deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);

  const r = await vraag('POST', pad, { ...basis, alternatief: 0 });
  equal(r.status, 200, r.body);
  const a = v.alternatieven[0];
  const b = r.data.voorstellen.find((x) => x.id === v.id).beoordeling;
  velden(b, { waarde: a.waarde, 'bron.bronId': a.bron.bronId });
  equal(b.reden, `alternatief uit ${a.bron.titel}`);
  equal(b.label, 'alternatief gekozen door ambtenaar');
  equal(b.metisKans, a.metis.kans, 'de Metis-kans van het gekozen alternatief gaat mee');
  const pve = (await vraag('GET', `/api/meetbaar/${m.id}/pve`)).data;
  const plekken = pve.clausules.flatMap((c) => c.plekken).filter((p) => p.voorstelId === v.id && p.ingevuld);
  ok(plekken.length);
  for (const p of plekken) {
    deepEqual(p.bron, { bronId: a.bron.bronId, titel: a.bron.titel, plaats: a.bron.plaats, citaat: a.citaat });
    equal(p.metisKans, a.metis.kans);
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
    equal(r.status, status, `${wijzig} → ${r.body}`);
    equal(r.data.code, code, `${wijzig} → ${r.body}`);
  }
  equal(deps.opslag.rijen.size, 0);
});

test('zonder provider of sleutel: eerlijke 503, niets bewaard', async () => {
  for (const provider of [null, maakGreenPT({ apiKey: '' })]) {
    const { vraag, deps } = maakTestApi({ provider });
    isFout(await vraag('POST', '/api/meetbaar', aanvraag()), 503, 'geen_provider', provider ? /GREENPT_API_KEY/ : /geen AI-provider/);
    equal(deps.opslag.rijen.size, 0);
  }
});

test('mislukken alle modelaanroepen, dan 502 en niets bewaard', async () => {
  const provider = { naam: 'greenpt', beschikbaar: true, chatModel: 'x', async chat() { throw new AiFout('http-401', 'GreenPT weigert de API-sleutel (401).'); } };
  const { vraag, deps } = maakTestApi({ provider });
  isFout(await vraag('POST', '/api/meetbaar', aanvraag()), 502, 'ai_fout', /401/);
  equal(deps.opslag.rijen.size, 0);
});

test('een echte provider levert geen mock-label op', async () => {
  const provider = { naam: 'greenpt', beschikbaar: true, chatModel: 'x', async chat() { return { tekst: '{"geenWaarde":true,"reden":"test"}', model: 'x', impact: null }; } };
  const { vraag } = maakTestApi({ provider });
  const r = await vraag('POST', '/api/meetbaar', aanvraag());
  equal(r.status, 201);
  equal(r.data.mock, undefined);
  doesNotMatch((await vraag('GET', `/api/meetbaar/${r.data.id}/pve?formaat=md`)).body, /MOCK/);
});

// ---------------------------------------------------------------------------------------------
// Metis per clausule: een aparte stap, in stukken (hoogstens 50 subrequests per verzoek)

/** De mock, met een teller op de Metis-aanroepen. */
function telMock() {
  const mock = maakMockProvider();
  const telling = { beslis: 0 };
  return { telling, provider: { ...mock, async beslis(v) { telling.beslis++; return mock.beslis(v); } } };
}

test('metis-clausules: drie aanroepen voor 78 clausules en 38 afvallers, daarna niets meer, en opnieuw begint over', async () => {
  equal(MAX_METIS_PER_VERZOEK, 40);
  const { provider, telling } = telMock();
  const { vraag, deps } = maakTestApi({ provider, nu: tikkendeKlok() });
  const m = await maak(vraag);
  equal(m.metisClausules, undefined, 'het aanmaken doet de clausuleronde niet');
  equal(m.metisAfvallers, undefined, 'en de afvallerronde ook niet');
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;

  telling.beslis = 0;
  const een = await vraag('POST', pad);
  equal(een.status, 200, een.body);
  equal(telling.beslis, 40);
  velden(een.data, {
    'metisClausules.voortgang': { gedaan: 40, totaal: 78, klaar: false },
    'metisAfvallers.voortgang': { gedaan: 0, totaal: 38, klaar: false },
    metisVoortgang: { gedaan: 40, totaal: 116, klaar: false },
  });
  const twee = await vraag('POST', pad, {});
  equal(telling.beslis, 80, 'de laatste 32 clausules en 8 afvallers');
  velden(twee.data, {
    'metisClausules.voortgang': { gedaan: 78, totaal: 78, klaar: true },
    metisVoortgang: { gedaan: 80, totaal: 116, klaar: false },
  });
  const drie = await vraag('POST', pad);
  equal(telling.beslis, 116);
  velden(drie.data, {
    metisVoortgang: { gedaan: 116, totaal: 116, klaar: true }, 'metisClausules.aanroepen': 78, 'metisAfvallers.aanroepen': 38,
    'metisAfvallers.overgeslagen': 31,
  });
  ok(drie.data.clausules.every((c) => c.signalen.bron === 'mock'));
  ok(drie.data.selectie.afvallers.every((a) => a.signalen.bron === (a.regel === 'R-NIVEAU' ? 'niet-gedraaid' : 'mock')));
  deepEqual(drie.data.metis, m.metis, 'de ronde per waarde blijft staan');
  deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, drie.data, 'het resultaat is bewaard');

  const vier = await vraag('POST', pad, { opnieuw: false });
  equal(vier.status, 200);
  equal(telling.beslis, 116);
  deepEqual(vier.data, drie.data, 'ook de tijd van bijwerken verandert niet');
  equal(deps.opslag.rijen.get(m.id).bijgewerkt, drie.data.bijgewerkt);

  const opnieuw = await vraag('POST', pad, { opnieuw: true });
  equal(telling.beslis, 156);
  velden(opnieuw.data.metisClausules, { voortgang: { gedaan: 40, totaal: 78, klaar: false }, aanroepen: 40 });
  equal(opnieuw.data.log.filter((s) => s.actie === 'clausule').length, 40);
  deepEqual(opnieuw.data.metisVoortgang, { gedaan: 40, totaal: 116, klaar: false });
  equal(opnieuw.data.metisAfvallers.aanroepen, 0, 'de oude uitkomsten van de afvallers zijn ook weg');
  ok(opnieuw.data.selectie.afvallers.every((a) => !a.metis));
  equal(opnieuw.data.log.filter((s) => s.actie === 'afvaller').length, 0);
  await vraag('POST', pad);
  const klaar = await vraag('POST', pad);
  equal(klaar.data.metisVoortgang.klaar, true);
  equal(telling.beslis, 232);

  const pve = (await vraag('GET', `/api/meetbaar/${m.id}/pve`)).data;
  ok(pve.clausules.every((c) => typeof c.metis.maas === 'number' && Array.isArray(c.metisVlaggen)));
  equal(pve.afvallers.filter((a) => typeof a.metis?.relevant === 'number' && Array.isArray(a.vlaggen)).length, 38);
});

test('metis-clausules: wat een andere Worker-instantie tijdens de Metis-stap bewaart, blijft staan', async () => {
  // De wachtrij per id werkt alleen binnen één instantie. Een tweede instantie schrijft hier rechtstreeks in de opslag,
  // midden in de Metis-aanroepen, zoals een oordeel in een ander isolate dat zou doen.
  const nu = tikkendeKlok();
  const mock = maakMockProvider();
  let tussendoor = null;
  const provider = { ...mock, async beslis(v) {
    if (tussendoor) { const f = tussendoor; tussendoor = null; await f(); }
    return mock.beslis(v);
  } };
  const opslag = geheugenOpslag();
  const { vraag } = maakTestApi({ provider, opslag, nu });
  const m = await maak(vraag);
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;
  const vid = m.voorstellen.find((v) => v.waarde && v.controles?.citaatInBron === true).id;
  const doel = Object.keys(m.profiel)[0];
  const andereInstantie = (wijzig) => async () => {
    const opgeslagen = await opslag.lees(m.id);
    await opslag.schrijf({ ...wijzig(opgeslagen), bijgewerkt: nu().toISOString() });
  };

  tussendoor = andereInstantie((x) => wijzigProfiel(beoordeelVoorstel(x, vid, { oordeel: 'akkoord', door: 'Ander tabblad' }, nu), doel, 4, 'Strenger (ander tabblad)', 'Ander tabblad', nu));
  const een = await vraag('POST', pad);
  equal(een.status, 200, een.body);
  equal(tussendoor, null, 'de andere instantie heeft tijdens de stap geschreven');
  equal(een.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'akkoord', 'het oordeel blijft staan');
  equal(een.data.profiel[doel].niveau, 4, 'de profielwijziging blijft staan');
  // totaal = 78 clausules + 38 afvallers van de bibliotheek van 147 eisen, zoals in de test hierboven (116)
  deepEqual(een.data.metisVoortgang, { gedaan: 40, totaal: 116, klaar: false });
  equal(een.data.clausules.filter((c) => c.signalen).length, 40, 'en de uitkomsten van Metis ook');
  equal(een.data.metisClausules.aanroepen, 40);
  const nrs = een.data.log.map((s) => s.nr);
  deepEqual(nrs, nrs.map((_, i) => i + 1), 'de stappen zijn doorgenummerd, zonder dubbele nummers');
  const nrOordeel = een.data.log.find((s) => s.actie === 'beoordeling' && s.onderwerp === vid).nr;
  const clausuleStappen = een.data.log.filter((s) => s.actie === 'clausule');
  equal(clausuleStappen.length, 40);
  ok(clausuleStappen.every((s) => s.nr > nrOordeel), 'de nieuwe Metis-stappen komen na het oordeel');
  deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, een.data, 'zo is het ook bewaard');

  // Zonder iemand tussendoor gaat de volgende stap gewoon verder vanaf het bewaarde resultaat.
  const twee = await vraag('POST', pad);
  deepEqual(twee.data.metisVoortgang, { gedaan: 80, totaal: 116, klaar: false });
  equal(twee.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'akkoord');

  // Opnieuw beginnen terwijl iemand een oordeel wijzigt: oude Metis-stappen weg, het nieuwe oordeel blijft.
  tussendoor = andereInstantie((x) => beoordeelVoorstel(x, vid, { oordeel: 'afgewezen', reden: 'Toch niet', door: 'Ander tabblad' }, nu));
  const opnieuw = await vraag('POST', pad, { opnieuw: true });
  equal(opnieuw.status, 200, opnieuw.body);
  equal(opnieuw.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'afgewezen');
  deepEqual(opnieuw.data.metisVoortgang, { gedaan: 40, totaal: 116, klaar: false });
  equal(opnieuw.data.log.filter((s) => s.actie === 'clausule').length, 40);
  equal(opnieuw.data.log.filter((s) => s.actie === 'afvaller').length, 0);
  ok(opnieuw.data.selectie.afvallers.every((a) => !a.metis && (!a.signalen || a.signalen.bron === 'niet-gedraaid')), 'de oude kansen van de afvallers zijn weg');
  const nrs2 = opnieuw.data.log.map((s) => s.nr);
  equal(new Set(nrs2).size, nrs2.length, 'geen dubbele nummers');
  deepEqual(nrs2, [...nrs2].sort((a, b) => a - b));
  await vraag('POST', pad);
  const klaar = await vraag('POST', pad);
  equal(klaar.data.metisVoortgang.klaar, true);
  equal(klaar.data.voorstellen.find((v) => v.id === vid).beoordeling.status, 'afgewezen');
});

test('metis-clausules: onbekend id, ongeldige body en zonder provider', async () => {
  const opslag = geheugenOpslag();
  const { vraag } = maakTestApi({ opslag });
  const m = await maak(vraag);
  const pad = `/api/meetbaar/${m.id}/metis-clausules`;
  isFout(await vraag('POST', '/api/meetbaar/mb_nietbestaand/metis-clausules'), 404, 'onbekend_meetbaar');
  isFout(await vraag('POST', pad, { opnieuw: 'ja' }), 400, 'ongeldige_invoer', /opnieuw/);
  isFout(await vraag('POST', pad, { max: 100 }), 400, 'onbekend_veld', /max/);
  isFout(await vraag('GET', pad), 405, 'methode_niet_toegestaan');
  for (const [provider, patroon] of [[null, /geen AI-provider/], [maakGreenPT({ apiKey: '' }), /GREENPT_API_KEY/], [{ naam: 'x', beschikbaar: true }, /geen Metis-vragen/]]) {
    const zonder = maakTestApi({ provider, opslag });
    isFout(await zonder.vraag('POST', pad), 503, 'geen_provider', patroon);
  }
  deepEqual((await vraag('GET', `/api/meetbaar/${m.id}`)).data, m);
});

// ---------------------------------------------------------------------------------------------
// D1: dezelfde tabel; D1 weigert `undefined` bij het binden

test('D1-opslag bewaart een meetbaar-resultaat zonder undefined te binden', async () => {
  const rijen = new Map();
  const db = {
    prepare(sql) {
      let waarden = [];
      return {
        bind(...a) { ok(a.every((x) => x !== undefined), `undefined gebonden: ${sql}`); waarden = a; return this; },
        async first() { const r = rijen.get(waarden[0]); return r ? { data: r[4] } : null; },
        async run() { rijen.set(waarden[0], waarden); },
      };
    },
  };
  const { vraag } = maakTestApi({ opslag: maakD1Opslag(db) });
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { delete b.casus.organisatie; }));
  equal(r.status, 201, r.body);
  deepEqual(rijen.get(r.data.id).slice(1, 3), [casusBestand.naam, 'meetbaar']);
  equal((await vraag('GET', `/api/meetbaar/${r.data.id}`)).data.id, r.data.id);
});

test('casus.toets gaat via de API de kern in; een onbekend antwoord is een 400', async () => {
  const { vraag } = maakTestApi();
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.toets = { beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: 'inkoper' }; }));
  equal(r.status, 201, r.body);
  deepEqual(r.data.toetsantwoorden.map((a) => [a.vraag, a.waarde]), [['B7', '8 uur']]);
  equal(r.data.voorstellen.find((v) => v.grootheid === 'herstelpunt').bron.bronId, 'toets:B7');
  const bewaard = await vraag('GET', `/api/meetbaar/${r.data.id}`);
  equal(bewaard.data.toetsantwoorden.length, 1);
  const fout = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.toets = { beschikbaarheid: { B7: 'twee-uur' }, herkomst: 'inkoper' }; }));
  isFout(fout, 400, 'ongeldige_invoer', /casus\.toets\.beschikbaarheid\.B7/);
});

test('casus.kd gaat via de API de kern in: niveau uit de matrix; ongeldig is een 400, onbekend meldt twijfel', async () => {
  const { vraag, deps } = maakTestApi();
  const vragen = Object.fromEntries(['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'].map((x) => [x, x === 'V5' ? 'ja' : 'nee']));
  const kd = { stap0: 'kern', vervangtijd: 3, b: { B7: 3 }, v: vragen, herkomst: 'aanname van het team' };
  const r = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd }; }));
  equal(r.status, 201, r.body);
  equal(r.data.profiel['SOV-1'].niveau, 2);
  equal(r.data.profiel['SOV-1'].herkomst, 'matrix K×D (voorlopig)');
  deepEqual(r.data.profiel['SOV-1'].afwijkingAanname, { aanname: 3, matrix: 2 });
  deepEqual(r.data.invoer.kd, kd);

  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, stap0: 'vitaal' }; })), 400, 'ongeldige_invoer', /casus\.kd\.stap0/);
  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, extra: 1 }; })), 400, 'onbekend_veld', /casus\.kd/);
  // De vorm van versie 1 wordt geweigerd, niet stil half gelezen.
  isFout(await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { stap0: 'kern', urenZonder: 72, d: 2, herkomst: 'x' }; })), 400, 'onbekend_veld', /urenZonder/);
  equal(deps.opslag.rijen.size, 1, 'bij een fout is niets bewaard');

  const onbekend = await vraag('POST', '/api/meetbaar', aanvraag((b) => { b.casus.kd = { ...kd, stap0: 'onbekend' }; }));
  equal(onbekend.status, 201, onbekend.body);
  deepEqual(onbekend.data.profiel['SOV-1'].bepaling.meldingen, ['twijfel']);
  deepEqual([onbekend.data.profiel['SOV-1'].niveau, onbekend.data.profiel['SOV-1'].streef], [3, 4]);
});

// ---------------------------------------------------------------------------------------------
// Routes en algemene fouten

const ID = 'mb_test';
const PAD = `/api/meetbaar/${ID}`;

/** De API op een lege bibliotheek met één opgeslagen sessie. */
const maakKaleApi = (anders = {}) => maakTestApi({
  opslag: geheugenOpslag([[ID, { id: ID, soort: 'meetbaar', status: 'meetbaar', invoer: { naam: 'Testsessie' }, voorstellen: [], clausules: [] }]]),
  corpus: { bronnen: [], passages: [] },
  clausules: { aantal: 0, clausules: [] },
  provider: { naam: 'mock', beschikbaar: true, chatModel: 'mock', signaalModel: 'mock' },
  ...anders,
});

test('ongeldige procentcodering in padparameters geeft 400', async () => {
  const { vraag } = maakKaleApi();
  for (const [method, pad] of [
    ['GET', '/api/meetbaar/%ZZ'],
    ['GET', '/api/bronnen/%FF/context'],
    ['POST', `${PAD}/voorstellen/%/oordeel`],
  ]) {
    isFout(await vraag(method, pad), 400, 'ongeldig_pad');
  }
});

test('verwijderde oude routes geven 404 en verkeerde methode geeft 405', async () => {
  const { vraag } = maakKaleApi();
  for (const [method, pad] of [
    ['GET', '/api/analyses'],
    ['POST', '/api/analyses'],
    ['GET', '/api/opties'],
    ['GET', '/api/casussen'],
  ]) {
    isFout(await vraag(method, pad), 404, 'onbekend_pad');
  }
  isFout(await vraag('POST', '/api/status'), 405, 'methode_niet_toegestaan');
});

test('opslagfout EACCES geeft een generieke 500 en wordt gelogd', async () => {
  const fout = Object.assign(new Error('Geen toegang tot /intern/sessies'), { code: 'EACCES' });
  const fouten = [];
  const { vraag } = maakKaleApi({
    opslag: { async lees() { throw fout; } },
    logFout: (e) => fouten.push(e),
  });
  const antwoord = await vraag('GET', PAD);
  isFout(antwoord, 500, 'interne_fout');
  ok(!antwoord.body.includes('/intern/sessies'));
  deepEqual(fouten, [fout]);
});

test('status en bronnen met echte data bevatten geen catalogi of ATLAS-verwijzingen', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ons-systeem-api-'));
  try {
    const deps = maakNodeDeps({ mock: true, opslagMap: tmp });
    const { vraag } = maakTestApi({ ...deps });
    const st = await vraag('GET', '/api/status');
    equal(st.status, 200);
    const status = st.data;
    velden(status.ai, { provider: 'mock', beschikbaar: true });
    ok(status.bronnen >= 15);
    ok(status.passages > 0);
    ok(status.clausules > 0);
    equal('catalogi' in status, false);

    const br = await vraag('GET', '/api/bronnen');
    equal(br.status, 200);
    const lijst = br.data;
    equal(lijst.length, status.bronnen);
    ok(!/atlas|SVB-[A-C]-/i.test(br.body));

    const p = deps.corpus.passages.find((x) => x.tekst.length >= 60);
    const citaat = p.tekst.slice(0, 60).trim();
    const metCitaat = (c) => new URLSearchParams({ citaat: c });
    const ctx = await vraag('GET', `/api/bronnen/${p.bronId}/context?${metCitaat(citaat)}`);
    equal(ctx.status, 200);
    isFout(await vraag('GET', `/api/bronnen/onbekend/context?${metCitaat(citaat)}`), 404, 'onbekende_bron');
    isFout(await vraag('GET', `/api/bronnen/${p.bronId}/context?${metCitaat('dit citaat bestaat nergens in de bron')}`), 404, 'citaat_niet_gevonden');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
