// De Metis-ronde per afgevallen clausule (src/meetbaar-metis.js), met een nepprovider en de mock: geen netwerk.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakApi, MAX_METIS_PER_VERZOEK } from '../src/api.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { meetbaarPve } from '../src/meetbaar.js';
import {
  voegAfvallerMetisToe, voegClausuleMetisToe, voegMetisToe, bepaalAfvallerVlaggen,
  CLAUSULE_VRAGEN, DREMPEL_GEMIST, REGELS_MET_METIS, REDEN_NIVEAU,
} from '../src/meetbaar-metis.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json');
const bibliotheek = lees('data/clausules.json');
const klok = () => new Date('2026-12-10T09:00:00.000Z');
const isAfvallerStap = (s) => s.wie === 'metis' && s.actie === 'afvaller';

/** Een Meetbaar zonder de velden en logstappen van de afvallerronde. */
function zonderAfvallerronde(m) {
  const k = structuredClone(m);
  delete k.metisAfvallers;
  k.log = k.log.filter((s) => !isAfvallerStap(s));
  for (const a of k.selectie.afvallers) {
    delete a.metis;
    delete a.signalen;
  }
  return k;
}
const basis = () => zonderAfvallerronde(opname.meetbaar);
const afvaller = (m, id) => m.selectie.afvallers.find((a) => a.id === id);
const vanNiveau = (a) => a.regel === 'R-NIVEAU';
const TE_VRAGEN = basis().selectie.afvallers.filter((a) => !vanNiveau(a)).map((a) => a.id);
const titelVan = (id) => bibliotheek.clausules.find((c) => c.id === id).titel;
const draai = (m, extra = {}) => voegAfvallerMetisToe(m, { bibliotheek, nu: klok, ...extra });

/** Nepprovider: kans per clausuletitel (de state heeft geen id). */
function nep({ kansVan = () => 0.2, faalBij = null, wacht = false } = {}) {
  const verzoeken = [];
  const p = {
    naam: 'greenpt',
    beschikbaar: true,
    signaalModel: 'metis',
    verzoeken,
    bezig: 0,
    meesteTegelijk: 0,
    async beslis({ state, vragen }) {
      verzoeken.push({ state, vragen });
      p.meesteTegelijk = Math.max(p.meesteTegelijk, ++p.bezig);
      if (wacht) await new Promise((r) => setTimeout(r, 2));
      p.bezig--;
      if (faalBij?.(state)) throw new Error('503 Service temporarily at capacity');
      const antwoorden = vragen.map((q) => ({ id: q.id, type: 'noul', antwoord: 'nee', kans: kansVan(state.clausule.titel) }));
      return { antwoorden, model: 'metis', impact: { energieWh: 0.002, co2Gram: 0.0001, invoerTokens: 300 } };
    },
  };
  return p;
}

test('de demo: 42 afvallers aan de beurt, 31 op niveau overgeslagen', () => {
  const a = basis().selectie.afvallers;
  assert.deepEqual([a.length, a.filter(vanNiveau).length, TE_VRAGEN.length], [73, 31, 42]);
  assert.ok(a.filter((x) => !vanNiveau(x)).every((x) => REGELS_MET_METIS.includes(x.regel)));
});

test('alleen toevoegingen: zonder de nieuwe velden en logstappen is het Meetbaar gelijk aan de invoer', async () => {
  const invoer = basis();
  const vastgelegd = structuredClone(invoer);
  const bib = structuredClone(bibliotheek);
  const p = nep({ kansVan: () => 0.9 });
  const { meetbaar, voortgang } = await voegAfvallerMetisToe(invoer, { provider: p, bibliotheek: bib, nu: klok });
  assert.deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  assert.deepEqual(bib, bibliotheek, 'de bibliotheek ook niet');
  assert.deepEqual(zonderAfvallerronde(meetbaar), vastgelegd);
  assert.deepEqual(voortgang, { gedaan: 42, totaal: 42, klaar: true });
  assert.equal(p.verzoeken.length, 42);
  const r = meetbaar.metisAfvallers;
  assert.deepEqual(Object.keys(r), ['versie', 'model', 'beschikbaar', 'vraag', 'criteria', 'drempel', 'regelsMetMetis', 'aanroepen', 'invoerTokens', 'energieWh', 'co2Gram', 'fouten', 'gesignaleerd', 'gevlagd', 'overgeslagen', 'voortgang', 'perAanroep']);
  assert.deepEqual([r.beschikbaar, r.aanroepen, r.fouten, r.invoerTokens, r.gesignaleerd, r.gevlagd, r.overgeslagen], [true, 42, 0, 12600, 42, 42, 31]);
  assert.deepEqual([r.drempel, r.regelsMetMetis, r.vraag], [0.6, REGELS_MET_METIS, CLAUSULE_VRAGEN.find((q) => q.id === 'relevant').vraag]);
  assert.deepEqual(r.voortgang, voortgang);
  assert.deepEqual(r.perAanroep.map((x) => x.afvallerId), TE_VRAGEN);
  assert.deepEqual(meetbaar.log.filter(isAfvallerStap).map((s) => s.onderwerp), TE_VRAGEN, 'één stap per afvaller met een kans, in volgorde');
  assert.equal(new Set(meetbaar.log.map((s) => s.nr)).size, meetbaar.log.length, 'lognummers blijven uniek');
});

test('R-NIVEAU wordt overgeslagen: geen aanroep, geen kans, geen logstap, wel de reden', async () => {
  const p = nep({ kansVan: () => 0.99 });
  const { meetbaar } = await draai(basis(), { provider: p });
  const niveau = meetbaar.selectie.afvallers.filter(vanNiveau);
  assert.equal(niveau.length, 31);
  for (const a of niveau) {
    assert.equal(a.metis, undefined);
    assert.deepEqual(a.signalen, { bron: 'niet-gedraaid', model: null, vlaggen: [], reden: REDEN_NIVEAU });
    assert.ok(!meetbaar.log.some((s) => isAfvallerStap(s) && s.onderwerp === a.id));
  }
  assert.equal(REDEN_NIVEAU, 'Afgevallen op niveau (R-NIVEAU): relevantie zegt hier niets.');
  // ook zonder budget (max 0) zijn ze al gemarkeerd, en er is niets gevraagd
  const nul = await draai(basis(), { provider: nep(), max: 0 });
  assert.equal(nul.meetbaar.selectie.afvallers.filter((a) => a.signalen).length, 31);
  assert.deepEqual(nul.voortgang, { gedaan: 0, totaal: 42, klaar: false });
});

test('R-SCOPE, R-DATASOORT en R-VOORWAARDE worden gevraagd; een onbekende of ontbrekende regel niet', async () => {
  const m = basis();
  const [a, b, c, d, e] = TE_VRAGEN.map((id) => afvaller(m, id));
  a.regel = 'R-SCOPE';
  b.regel = 'R-DATASOORT';
  c.regel = 'R-VOORWAARDE';
  d.regel = 'R-IETS-NIEUWS';
  e.regel = null;
  const { meetbaar, voortgang } = await draai(m, { provider: nep() });
  for (const x of [a, b, c]) assert.equal(typeof afvaller(meetbaar, x.id).metis.relevant, 'number', x.id);
  assert.match(afvaller(meetbaar, d.id).signalen.reden, /regel R-IETS-NIEUWS/);
  assert.match(afvaller(meetbaar, e.id).signalen.reden, /regel onbekend/);
  assert.deepEqual(voortgang, { gedaan: 40, totaal: 40, klaar: true });
  assert.equal(meetbaar.metisAfvallers.overgeslagen, 33);
});

test('de drempel: precies op 0,6 een vlag, net eronder niet', async () => {
  assert.equal(DREMPEL_GEMIST, 0.6);
  const a = { regel: 'R-TENDER', reden: 'Alleen bij zorg en hulp.' };
  assert.deepEqual(bepaalAfvallerVlaggen(a, 0.599), []);
  assert.deepEqual(bepaalAfvallerVlaggen(a, 0.6).map((v) => [v.code, v.kans]), [['mogelijk-gemist', 0.6]]);
  assert.equal(bepaalAfvallerVlaggen(a, 0.73)[0].uitleg, 'De regel R-TENDER liet deze clausule weg: Alleen bij zorg en hulp. Metis acht haar wel passend bij deze opdracht (0,73). De regel beslist; bespreek het als de reden niet klopt.');

  // de vlag volgt het afgeronde getal; een kans net onder de drempel heet in de log niet "0,60"
  const kansen = { [titelVan('ict-ai-geen-training')]: 0.59996, [titelVan('soc-beroepsgeheim')]: 0.5984, [titelVan('ict-leverancier-supply')]: 0.6 };
  const { meetbaar } = await draai(basis(), { provider: nep({ kansVan: (t) => kansen[t] ?? 0.1 }) });
  assert.deepEqual(afvaller(meetbaar, 'ict-ai-geen-training').metis, { relevant: 0.6 });
  assert.deepEqual(afvaller(meetbaar, 'ict-leverancier-supply').signalen.vlaggen.map((v) => v.code), ['mogelijk-gemist']);
  assert.deepEqual(afvaller(meetbaar, 'soc-beroepsgeheim').metis, { relevant: 0.598 });
  assert.deepEqual(afvaller(meetbaar, 'soc-beroepsgeheim').signalen.vlaggen, []);
  assert.equal(meetbaar.metisAfvallers.gevlagd, 2);
  const stap = (id) => meetbaar.log.find((s) => isAfvallerStap(s) && s.onderwerp === id);
  assert.equal(stap('ict-leverancier-supply').uitkomst, 'relevant 0,60. Vlag: mogelijk-gemist. De selectie blijft gelijk.');
  assert.equal(stap('soc-beroepsgeheim').uitkomst, 'relevant 0,598. De selectie blijft gelijk.');
  assert.deepEqual([stap('soc-beroepsgeheim').wie, stap('soc-beroepsgeheim').actie, stap('soc-beroepsgeheim').model], ['metis', 'afvaller', 'metis']);
});

test('de state heeft precies de genoemde sleutels, de tekst uit de bibliotheek, geen {{…}} en geen svb of atlas', async () => {
  const m = basis();
  m.casus.svbMaatregelen = ['MAG-NIET-MEE'];
  m.selectie.afvallers.forEach((a) => (a.atlas = 'MAG-NIET-MEE'));
  const bib = structuredClone(bibliotheek);
  bib.clausules.forEach((c) => (c.svb = ['MAG-NIET-MEE']));
  const p = nep();
  await voegAfvallerMetisToe(m, { provider: p, bibliotheek: bib, nu: klok });
  const verboden = (x) => (Array.isArray(x) ? x.some(verboden) : x && typeof x === 'object' ? Object.entries(x).some(([k, v]) => /svb|atlas/i.test(k) || verboden(v)) : false);
  const relevant = CLAUSULE_VRAGEN.find((q) => q.id === 'relevant');
  for (const { state, vragen } of p.verzoeken) {
    assert.deepEqual(Object.keys(state), ['opdracht', 'clausule']);
    assert.deepEqual(Object.keys(state.opdracht), ['naam', 'tendersoort', 'sealNiveau']);
    assert.deepEqual(Object.keys(state.clausule), ['titel', 'tekst']);
    assert.deepEqual(state.opdracht, { naam: 'Zaaksysteem als SaaS', tendersoort: 'ict-zaak', sealNiveau: 3 });
    assert.ok(state.clausule.tekst.length && state.clausule.tekst.every((t, i) => t.startsWith(`${i + 1}. `)));
    assert.ok(!verboden(state));
    assert.doesNotMatch(JSON.stringify(state), /MAG-NIET-MEE|\{\{|\[INVULLEN/);
    assert.deepEqual(vragen, [{ id: 'relevant', type: 'noul', vraag: relevant.vraag, criteria: relevant.criteria }]);
  }
  assert.match(p.verzoeken.map((v) => v.state.clausule.tekst.join(' ')).join(' '), /\[nog in te vullen: [^\]]+\]/);
});

test('in stukken met max: voortgang, tellers tellen op, overgeslagen telt niet mee, daarna gebeurt er niets', async () => {
  const p = nep();
  const een = await draai(basis(), { provider: p, max: 40 });
  assert.equal(p.verzoeken.length, 40, 'de 31 niveau-afvallers tellen niet in max');
  assert.deepEqual(een.voortgang, { gedaan: 40, totaal: 42, klaar: false });
  assert.deepEqual(een.meetbaar.metisAfvallers.voortgang, een.voortgang);
  const twee = await draai(een.meetbaar, { provider: p, max: 40 });
  assert.deepEqual(twee.voortgang, { gedaan: 42, totaal: 42, klaar: true });
  assert.equal(p.verzoeken.length, 42, 'geen afvaller twee keer');
  const r = twee.meetbaar.metisAfvallers;
  assert.deepEqual([r.aanroepen, r.invoerTokens, r.gesignaleerd, r.overgeslagen, r.perAanroep.length], [42, 12600, 42, 31, 42]);
  assert.ok(Math.abs(r.energieWh - 42 * 0.002) < 1e-9);
  assert.deepEqual(twee.meetbaar.log.filter(isAfvallerStap).map((s) => s.onderwerp), TE_VRAGEN);
  const drie = await draai(twee.meetbaar, { provider: p, max: 40 });
  assert.deepEqual(drie.meetbaar, twee.meetbaar);
  assert.deepEqual(drie.voortgang, twee.voortgang);
  assert.equal(p.verzoeken.length, 42);
});

test('hoogstens 4 aanroepen tegelijk', async () => {
  const p = nep({ wacht: true });
  await draai(basis(), { provider: p });
  assert.equal(p.meesteTegelijk, 4);
});

test('een fout bij één afvaller: niet-gedraaid met reden en zonder kans, de rest gaat door', async () => {
  const titel = titelVan('soc-beroepsgeheim');
  const p = nep({ faalBij: (s) => s.clausule.titel === titel });
  const { meetbaar, voortgang, spoor } = await draai(basis(), { provider: p, spoor: true });
  const a = afvaller(meetbaar, 'soc-beroepsgeheim');
  assert.equal(a.metis, undefined);
  assert.deepEqual([a.signalen.bron, a.signalen.model, a.signalen.vlaggen], ['niet-gedraaid', 'metis', []]);
  assert.match(a.signalen.reden, /Metis-aanroep mislukt: 503/);
  assert.deepEqual(voortgang, { gedaan: 42, totaal: 42, klaar: true }, 'een mislukte aanroep telt als gedaan');
  assert.deepEqual([meetbaar.metisAfvallers.aanroepen, meetbaar.metisAfvallers.fouten, meetbaar.metisAfvallers.gesignaleerd], [42, 1, 41]);
  assert.equal(meetbaar.log.filter(isAfvallerStap).length, 41, 'een logstap alleen bij een kans');
  assert.equal(spoor.find((s) => s.afvallerId === a.id).antwoorden, null);
  assert.deepEqual(spoor.map((s) => s.afvallerId), TE_VRAGEN);
  const weer = await draai(meetbaar, { provider: nep() });
  assert.equal(afvaller(weer.meetbaar, a.id).signalen.bron, 'niet-gedraaid', 'niet vanzelf opnieuw');
});

test('een antwoord zonder bruikbare kans telt als fout', async () => {
  const p = nep({ kansVan: () => 1.4 });
  const { meetbaar } = await draai(basis(), { provider: p, max: 1 });
  const a = afvaller(meetbaar, TE_VRAGEN[0]);
  assert.equal(a.metis, undefined);
  assert.match(a.signalen.reden, /geen kans op relevant/);
});

test('een afvaller die niet in de bibliotheek staat: niet-gedraaid met reden, geen aanroep', async () => {
  const bib = { clausules: bibliotheek.clausules.filter((c) => c.id !== 'soc-beroepsgeheim') };
  const p = nep();
  const { meetbaar, voortgang } = await voegAfvallerMetisToe(basis(), { provider: p, bibliotheek: bib, nu: klok });
  const a = afvaller(meetbaar, 'soc-beroepsgeheim');
  assert.equal(a.metis, undefined);
  assert.equal(a.signalen.bron, 'niet-gedraaid');
  assert.match(a.signalen.reden, /Niet in de clausulebibliotheek/);
  assert.deepEqual(voortgang, { gedaan: 41, totaal: 41, klaar: true });
  assert.deepEqual([p.verzoeken.length, meetbaar.metisAfvallers.overgeslagen], [41, 32]);
  await assert.rejects(voegAfvallerMetisToe(basis(), { provider: p, nu: klok }), /bibliotheek/);
});

test('zonder provider of zonder beslis: beschikbaar false met reden, verder verandert er niets; opnieuw wist dan niets', async () => {
  const { meetbaar: klaar } = await draai(basis(), { provider: nep() });
  for (const provider of [null, { naam: 'x', beschikbaar: false, reden: 'Geen sleutel.' }, { naam: 'x', beschikbaar: true }]) {
    const invoer = basis();
    const { meetbaar, voortgang } = await draai(invoer, { provider });
    assert.equal(meetbaar.metisAfvallers.beschikbaar, false);
    assert.ok(meetbaar.metisAfvallers.reden);
    assert.equal(meetbaar.metisAfvallers.aanroepen, 0);
    assert.deepEqual(voortgang, { gedaan: 0, totaal: 42, klaar: false });
    assert.deepEqual(zonderAfvallerronde(meetbaar), invoer);
    assert.ok(meetbaar.selectie.afvallers.every((a) => !a.signalen && !a.metis));
    assert.equal(meetbaar.log.length, invoer.log.length);
    const later = await draai(meetbaar, { provider: nep() });
    assert.equal(later.meetbaar.metisAfvallers.reden, undefined);
    assert.equal(later.meetbaar.metisAfvallers.gesignaleerd, 42);

    const zonder = await draai(klaar, { provider, opnieuw: true });
    assert.deepEqual(zonder.meetbaar.selectie, klaar.selectie);
    assert.deepEqual(zonder.meetbaar.log, klaar.log);
    assert.equal(zonder.meetbaar.metisAfvallers.aanroepen, 42);
  }
});

test('opnieuw wist alle eigen uitkomsten, tellers en logstappen, en niets anders', async () => {
  const titel = titelVan('soc-beroepsgeheim');
  const { meetbaar: eerste } = await draai(basis(), { provider: nep({ faalBij: (s) => s.clausule.titel === titel }) });
  const { meetbaar: tweede, voortgang } = await draai(eerste, { provider: nep({ kansVan: () => 0.7 }), max: 10, opnieuw: true });
  assert.deepEqual(voortgang, { gedaan: 10, totaal: 42, klaar: false });
  assert.deepEqual([tweede.metisAfvallers.aanroepen, tweede.metisAfvallers.fouten, tweede.metisAfvallers.perAanroep.length], [10, 0, 10]);
  assert.equal(tweede.log.filter(isAfvallerStap).length, 10);
  assert.equal(tweede.selectie.afvallers.filter((a) => a.metis).length, 10);
  assert.deepEqual(zonderAfvallerronde(tweede), zonderAfvallerronde(eerste));
});

test('samen met de andere twee rondes, in elke volgorde: niemand wist de velden of logstappen van een ander', async () => {
  const p = () => ({
    naam: 'greenpt', beschikbaar: true, signaalModel: 'metis',
    async beslis({ vragen }) { return { antwoorden: vragen.map((q) => ({ id: q.id, kans: 0.7 })), model: 'metis', impact: null }; },
  });
  const rondes = {
    waarden: async (m, extra) => (await voegMetisToe(m, { provider: p(), nu: klok, ...extra })).meetbaar,
    clausules: async (m, extra) => (await voegClausuleMetisToe(m, { provider: p(), nu: klok, ...extra })).meetbaar,
    afvallers: async (m, extra) => (await draai(m, { provider: p(), ...extra })).meetbaar,
  };
  // wat elke ronde bezit, zonder lognummers
  const stappen = (m, f) => m.log.filter(f).map(({ nr, ...s }) => s);
  const eigen = {
    waarden: (m) => ({ metis: m.metis, volgorde: m.beoordelingsvolgorde, voorstellen: m.voorstellen, stappen: stappen(m, (s) => (s.wie === 'metis' && s.actie === 'kans') || s.actie === 'volgorde-beoordelen') }),
    clausules: (m) => ({ ronde: m.metisClausules, clausules: m.clausules, stappen: stappen(m, (s) => s.wie === 'metis' && s.actie === 'clausule') }),
    afvallers: (m) => ({ ronde: m.metisAfvallers, selectie: m.selectie, stappen: stappen(m, isAfvallerStap) }),
  };
  const [a, b, c] = ['waarden', 'clausules', 'afvallers'];
  const verwacht = {};
  for (const volgorde of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) {
    let m = basis();
    for (const naam of volgorde) m = await rondes[naam](m);
    // en elke ronde nog eens, opnieuw
    for (const naam of volgorde) m = await rondes[naam](m, { opnieuw: true });
    for (const naam of [a, b, c]) {
      verwacht[naam] ??= eigen[naam](m);
      assert.deepEqual(eigen[naam](m), verwacht[naam], `${naam} bij ${volgorde.join(' → ')}`);
    }
    assert.equal(new Set(m.log.map((s) => s.nr)).size, m.log.length, 'lognummers blijven uniek');
  }
});

test('de mockprovider is deterministisch en heet "mock"', async () => {
  const a = await draai(basis(), { provider: maakMockProvider() });
  const b = await draai(basis(), { provider: maakMockProvider() });
  assert.deepEqual(a.meetbaar, b.meetbaar);
  assert.equal(a.spoor, null);
  assert.ok(a.meetbaar.selectie.afvallers.filter((x) => !vanNiveau(x)).every((x) => x.signalen.bron === 'mock' && typeof x.metis.relevant === 'number'));
});

test('PvE: de JSON lijst de afvallers met metis en vlaggen; Markdown en CSV blijven gelijk', async () => {
  const titel = titelVan('soc-beroepsgeheim');
  const p = nep({ kansVan: () => 0.7, faalBij: (s) => s.clausule.titel === titel });
  const { meetbaar } = await draai(basis(), { provider: p });
  const json = JSON.parse(meetbaarPve(meetbaar, 'json').inhoud);
  assert.deepEqual(json.afvallers.map((a) => a.id), meetbaar.selectie.afvallers.map((a) => a.id));
  const met = json.afvallers.find((a) => a.id === 'ict-ai-geen-training');
  assert.deepEqual(met.metis, { relevant: 0.7 });
  assert.deepEqual(met.vlaggen, afvaller(meetbaar, met.id).signalen.vlaggen);
  assert.equal(met.regel, 'R-TENDER');
  for (const x of json.afvallers.filter((a) => vanNiveau(a) || a.id === 'soc-beroepsgeheim')) {
    assert.ok(!('metis' in x) && !('vlaggen' in x), 'zonder kans geen lege vlaggenlijst');
  }
  for (const formaat of ['md', 'csv']) {
    assert.equal(meetbaarPve(meetbaar, formaat).inhoud, meetbaarPve(basis(), formaat).inhoud, formaat);
  }
});

test('API in stukken met de mock: eerst de rest van de clausules, dan de afvallers, nooit meer dan 40 per verzoek', async () => {
  // een Meetbaar waarvan de clausuleronde al klaar is (van vóór deze ronde): alleen de afvallers komen nog
  const mock = maakMockProvider();
  let aanroepen = 0;
  const provider = { ...mock, async beslis(v) { aanroepen++; return mock.beslis(v); } };
  const rijen = new Map();
  const opslag = {
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
    async lijst() { return []; },
  };
  const handel = maakApi({ corpus: bronnen.laadCorpus(lees('data/corpus.json')), clausules: bibliotheek, provider, opslag, nu: klok, id: () => 'an_x' });
  const oud = (await voegClausuleMetisToe(basis(), { provider: mock, nu: klok })).meetbaar;
  await opslag.schrijf({ ...oud, id: 'mb_oud' });
  const post = async (body) => {
    const r = await handel({ method: 'POST', pad: '/api/meetbaar/mb_oud/metis-clausules', query: new URLSearchParams(), body });
    assert.equal(r.status, 200, r.body);
    return JSON.parse(r.body);
  };
  const per = [];
  let m;
  do {
    const voor = aanroepen;
    m = await post();
    per.push(aanroepen - voor);
  } while (!m.metisVoortgang.klaar && per.length < 10);
  assert.deepEqual(per, [40, 2]);
  assert.ok(per.every((n) => n <= MAX_METIS_PER_VERZOEK));
  assert.deepEqual(m.metisVoortgang, { gedaan: 88, totaal: 88, klaar: true });
  assert.deepEqual(m.clausules, oud.clausules, 'de gekozen clausules zijn niet opnieuw gevraagd');
  assert.deepEqual(m.metisClausules, oud.metisClausules);
  assert.equal(m.metisAfvallers.gesignaleerd, 42);
});
