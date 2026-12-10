// De drie Metis-rondes (src/meetbaar-metis.js): per waarde, per gekozen clausule en per afvaller. Nepprovider en mock: geen netwerk.
import test from 'node:test';
import { deepEqual, equal, match, doesNotMatch, ok, rejects } from 'node:assert/strict';
import { MAX_METIS_PER_VERZOEK } from '../src/api.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { beoordeelVoorstel, maakMeetbaarPve, meetbaarPve } from '../src/meetbaar.js';
import {
  voegMetisToe, voegClausuleMetisToe, voegAfvallerMetisToe, bepaalVlaggen, bepaalClausuleVlaggen, bepaalAfvallerVlaggen,
  beoordelingsvolgorde, kandidatenVan, metisVerzoek, plekZinnen, clausuleTekst, CLAUSULE_VRAGEN, METIS_CRITERIA, METIS_DREMPEL,
  MARGE_ALTERNATIEF, DREMPEL_SPREIDING, DREMPEL_TOETSBAAR, DREMPEL_MAAS, DREMPEL_UITSLUITING, DREMPEL_RELEVANT, DREMPEL_GEMIST,
  REGELS_MET_METIS, REDEN_NIVEAU,
} from '../src/meetbaar-metis.js';
import { lees, klok, maakTestApi, velden, matcht, uniekeNummers, heeftSleutel, clausuleMet } from './hulp.js';

const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json');
const bibliotheek = lees('data/clausules.json');

// ---------- wat elke ronde bezit, en een Meetbaar zonder dat ----------

const metisStap = (actie) => (s) => s.wie === 'metis' && s.actie === actie;
const isClausuleStap = metisStap('clausule');
const isAfvallerStap = metisStap('afvaller');

function zonderRonde(m, rondeVelden, isStap, onderdelen) {
  const k = structuredClone(m);
  for (const veld of rondeVelden) delete k[veld];
  k.log = k.log.filter((s) => !isStap(s));
  for (const x of onderdelen(k)) {
    delete x.metis;
    delete x.signalen;
  }
  return k;
}
const zonderWaardenronde = (m) => zonderRonde(m, ['metis', 'beoordelingsvolgorde'],
  (s) => s.wie === 'metis' || s.actie === 'volgorde-beoordelen', (k) => k.voorstellen.flatMap((v) => [v, ...v.alternatieven]));
const zonderClausuleronde = (m) => zonderRonde(m, ['metisClausules'], isClausuleStap, (k) => k.clausules);
const zonderAfvallerronde = (m) => zonderRonde(m, ['metisAfvallers'], isAfvallerStap, (k) => k.selectie.afvallers);

const basisWaarden = () => zonderWaardenronde(opname.meetbaar);
const basisClausules = () => zonderClausuleronde(opname.meetbaar);
const basisAfvallers = () => zonderAfvallerronde(opname.meetbaar);

const clausule = (m, id) => m.clausules.find((c) => c.id === id);
const afvaller = (m, id) => m.selectie.afvallers.find((a) => a.id === id);
const voorstel = (m, grootheid) => m.voorstellen.find((v) => v.id === `voorstel:${grootheid}`);
const vanNiveau = (a) => a.regel === 'R-NIVEAU';
const TE_VRAGEN = basisAfvallers().selectie.afvallers.filter((a) => !vanNiveau(a)).map((a) => a.id);
const titelVan = (id) => bibliotheek.clausules.find((c) => c.id === id).titel;
const beschikbaarheidTitel = clausule(opname.meetbaar, 'beschikbaarheid').titel;

const waarden = (m, extra) => voegMetisToe(m, { nu: klok, ...extra });
const clausules = (m, extra) => voegClausuleMetisToe(m, { nu: klok, ...extra });
const afvallers = (m, extra) => voegAfvallerMetisToe(m, { bibliotheek, nu: klok, ...extra });

// ---------- nepproviders ----------

/** Nepprovider voor Metis; `kans(vraag, state, positie)` geeft het antwoord. */
function nepMetis(kans, impact, { faalBij = null, wacht = false } = {}) {
  const p = {
    naam: 'greenpt',
    beschikbaar: true,
    signaalModel: 'metis',
    verzoeken: [],
    bezig: 0,
    meesteTegelijk: 0,
    async beslis({ state, vragen }) {
      p.verzoeken.push({ state, vragen });
      p.meesteTegelijk = Math.max(p.meesteTegelijk, ++p.bezig);
      if (wacht) await new Promise((r) => setTimeout(r, 2));
      p.bezig--;
      if (faalBij?.(state)) throw new Error('503 Service temporarily at capacity');
      const antwoorden = vragen.map((q, positie) => {
        const k = kans(q, state, positie);
        return { id: q.id, type: 'noul', antwoord: k >= 0.5 ? 'ja' : 'nee', kans: k };
      });
      return { antwoorden, model: 'metis', impact };
    },
  };
  return p;
}
/** Kans per waarde, plus `duw` voor de kandidaat op plaats 1 (om de volgorde-invloed na te bootsen). */
const nepWaarden = ({ kansVan = () => 0.8, duw = 0, ...opties } = {}) => nepMetis(
  (q, state, i) => Math.min(1, Math.max(0, kansVan(state.kandidaten[i].waarde, state.openPlek.grootheid) + (i === 0 ? duw : 0))),
  { energieWh: 0.005, co2Gram: 0.0003, invoerTokens: 500 }, opties);
const RUSTIG = { toetsbaar: 0.9, maas: 0.1, uitsluiting: 0.1, relevant: 0.9 };
/** Kansen per clausuletitel (de state heeft geen id). */
const nepClausules = ({ kansenVan = () => RUSTIG, ...opties } = {}) => nepMetis(
  (q, state) => ({ ...RUSTIG, ...kansenVan(state.clausule.titel) })[q.id],
  { energieWh: 0.005, co2Gram: 0.0003, invoerTokens: 800 }, opties);
const nepAfvallers = ({ kansVan = () => 0.2, ...opties } = {}) => nepMetis(
  (q, state) => kansVan(state.clausule.titel), { energieWh: 0.002, co2Gram: 0.0001, invoerTokens: 300 }, opties);
const faaltBijTitel = (titel) => (state) => state.clausule.titel === titel;
const faaltBijHersteltijd = (state) => state.openPlek.grootheid.startsWith('Hersteltijd');

const GEEN_METIS = [null, { naam: 'x', beschikbaar: false, reden: 'Geen sleutel.' }, { naam: 'x', beschikbaar: true }];
const rustigeProvider = (kans) => () => ({
  naam: 'greenpt',
  beschikbaar: true,
  signaalModel: 'metis',
  async beslis({ vragen }) { return { antwoorden: vragen.map((q) => ({ id: q.id, kans })), model: 'metis', impact: null }; },
});

// ---------- ronde per waarde ----------

test('voegMetisToe verandert geen waarde, volgorde, zekerheid of selectie (alleen toevoegingen)', async () => {
  const invoer = basisWaarden();
  const vastgelegd = structuredClone(invoer);
  const { meetbaar } = await waarden(invoer, { provider: nepWaarden() });
  deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  deepEqual(zonderWaardenronde(meetbaar), vastgelegd, 'zonder de Metis-velden is het Meetbaar gelijk aan de invoer');
  for (const v of meetbaar.voorstellen) {
    const oud = vastgelegd.voorstellen.find((x) => x.id === v.id);
    equal(v.waarde, oud.waarde);
    equal(v.zekerheid, oud.zekerheid);
    deepEqual(v.alternatieven.map((a) => a.waarde), oud.alternatieven.map((a) => a.waarde));
  }
});

test('twee aanroepen per grootheid met alternatieven (regelvolgorde en omgekeerd), één zonder', async () => {
  const p = nepWaarden();
  const { meetbaar } = await waarden(basisWaarden(), { provider: p });
  const metAlt = meetbaar.voorstellen.filter((v) => kandidatenVan(v).length > 1).length;
  const zonderAlt = meetbaar.voorstellen.filter((v) => kandidatenVan(v).length === 1).length;
  equal(p.verzoeken.length, 2 * metAlt + zonderAlt);
  velden(meetbaar.metis, { aanroepen: p.verzoeken.length, fouten: 0, invoerTokens: 500 * p.verzoeken.length });
  // de omgekeerde ronde zet de laatste kandidaat bovenaan
  const v = voorstel(meetbaar, 'beschikbaarheid');
  const rondes = p.verzoeken.filter((r) => r.state.openPlek.grootheid === v.naam);
  const regelvolgorde = kandidatenVan(v).map((k) => k.waarde);
  deepEqual(rondes[0].state.kandidaten.map((k) => k.waarde), regelvolgorde);
  deepEqual(rondes[1].state.kandidaten.map((k) => k.waarde), [...regelvolgorde].reverse());
});

test('de kans is het gemiddelde van beide volgordes; een duwtje voor plaats 1 valt weg', async () => {
  const { meetbaar } = await waarden(basisWaarden(), { provider: nepWaarden({ kansVan: () => 0.5, duw: 0.4 }) });
  const v = voorstel(meetbaar, 'meldtermijn-incident');
  equal(kandidatenVan(v).length, 2);
  for (const k of kandidatenVan(v)) velden(k.metis, { kans: 0.7, spreiding: 0.4, 'kansen.length': 2 });
  const enkel = meetbaar.voorstellen.find((x) => kandidatenVan(x).length === 1);
  velden(enkel.metis, { spreiding: null, 'kansen.length': 1 });
});

test('vlaggen volgens vaste drempels: twijfel, alternatief past beter, wisselvallig', () => {
  const k = (waarde, kans, kansen = [kans, kans]) =>
    ({ waarde, bron: { titel: 'bron' }, metis: { kans, kansen, spreiding: Math.abs(kansen[0] - kansen[1]) } });
  const codes = (...kandidaten) => bepaalVlaggen(kandidaten).map((x) => x.code);
  deepEqual(bepaalVlaggen([k('a', 0.9), k('b', 0.6)]), []);
  deepEqual(codes(k('a', METIS_DREMPEL - 0.01)), ['past-twijfel']);
  deepEqual(codes(k('a', METIS_DREMPEL)), []);
  const beter = bepaalVlaggen([k('a', 0.6), k('b', 0.6 + MARGE_ALTERNATIEF)]);
  deepEqual(beter.map((x) => x.code), ['alternatief-past-beter']);
  equal(beter[0].alternatief, 0);
  deepEqual(bepaalVlaggen([k('a', 0.6), k('b', 0.6 + MARGE_ALTERNATIEF - 0.01)]), [], 'een klein verschil is ruis, geen vlag');
  deepEqual(codes(k('a', 0.7, [0.7 + DREMPEL_SPREIDING / 2, 0.7 - DREMPEL_SPREIDING / 2])), ['wisselvallig']);
});

test('Metis haalt de inclusieve marge van 0,25 en spreiding van 0,30 in duizendsten', () => {
  const kandidaat = (kans, metis = {}) => ({ waarde: 'proefwaarde', metis: { kans, ...metis } });
  const bovenste = kandidaat(0.10, { kansen: [0.7, 0.4], spreiding: 0.7 - 0.4 });
  deepEqual(bepaalVlaggen([bovenste, kandidaat(0.35)]).map((v) => v.code), ['past-twijfel', 'alternatief-past-beter', 'wisselvallig']);
  deepEqual(bepaalVlaggen([bovenste, kandidaat(0.349)]).map((v) => v.code), ['past-twijfel', 'wisselvallig']);
});

test('de Data Act-misser wordt gevlagd en komt bovenaan de volgorde van beoordelen', async () => {
  const kansVan = (waarde) => (waarde === 'zeven maanden' ? 0.34 : 0.9);
  const { meetbaar } = await waarden(basisWaarden(), { provider: nepWaarden({ kansVan }) });
  const v = voorstel(meetbaar, 'overgangsperiode-sanctie');
  equal(v.zekerheid, 95, 'de zekerheid volgens regel blijft 95');
  equal(v.metis.kans, 0.34);
  deepEqual(v.signalen.vlaggen.map((x) => x.code), ['past-twijfel']);
  equal(meetbaar.beoordelingsvolgorde.ids[0], v.id);
  equal(meetbaar.metis.gevlagd, 1);
  const logStap = meetbaar.log.find((s) => s.wie === 'metis' && s.onderwerp === v.id);
  matcht(logStap.uitkomst, /zeven maanden" 0,34/, /Waarde, volgorde en zekerheid blijven gelijk/);
});

test('volgorde van beoordelen: gevlagd, dan laagste kans, dan regeltabel; zonder kans achteraan', () => {
  const v = (id, kans, vlag = false) =>
    ({ id, metis: kans == null ? undefined : { kans }, signalen: { vlaggen: vlag ? [{ code: 'x' }] : [] } });
  deepEqual(beoordelingsvolgorde([v('a', 0.9), v('b', null), v('c', 0.6), v('d', 0.95, true), v('e', 0.6)]), ['d', 'c', 'e', 'a', 'b']);
});

test('een mislukte aanroep maakt dat voorstel niet-gedraaid; de rest gaat door', async () => {
  const { meetbaar } = await waarden(basisWaarden(), { provider: nepWaarden({ faalBij: faaltBijHersteltijd }) });
  const v = voorstel(meetbaar, 'hersteltijd');
  equal(v.signalen.bron, 'niet-gedraaid');
  match(v.signalen.reden, /Metis-aanroep mislukt/);
  equal(v.metis, undefined);
  ok(meetbaar.metis.fouten >= 1);
  ok(meetbaar.voorstellen.some((x) => x.signalen.bron === 'metis'));
  const ids = meetbaar.beoordelingsvolgorde.ids;
  const metKans = meetbaar.voorstellen.filter((x) => typeof x.metis?.kans === 'number').map((x) => ids.indexOf(x.id));
  ok(metKans.every((i) => i < ids.indexOf(v.id)), 'een voorstel zonder kans komt na alle voorstellen met een kans');
});

test('zonder Metis (geen beslis of niet beschikbaar) blijft alles staan, met een reden', async () => {
  for (const provider of GEEN_METIS) {
    const invoer = basisWaarden();
    const { meetbaar } = await waarden(invoer, { provider });
    equal(meetbaar.metis.beschikbaar, false);
    ok(meetbaar.metis.reden);
    equal(meetbaar.metis.aanroepen, 0);
    ok(meetbaar.voorstellen.every((v) => v.signalen.bron === 'niet-gedraaid' && v.metis === undefined));
    deepEqual(zonderWaardenronde(meetbaar), invoer);
  }
});

test('naar Metis gaan alleen grootheid, zinnen rond de open plek en de kandidaten; nooit svb of ATLAS', async () => {
  const p = nepWaarden();
  await waarden(basisWaarden(), { provider: p });
  for (const { state, vragen } of p.verzoeken) {
    deepEqual(Object.keys(state), ['openPlek', 'kandidaten']);
    deepEqual(Object.keys(state.openPlek), ['grootheid', 'eenheid', 'inClausule']);
    for (const k of state.kandidaten) deepEqual(Object.keys(k), ['nr', 'waarde', 'citaat', 'bron']);
    for (const z of state.openPlek.inClausule) match(z.tekst, /\[OPEN PLEK\]/);
    doesNotMatch(JSON.stringify(state), /svb|atlas/i);
    for (const q of vragen) {
      equal(q.type, 'noul');
      deepEqual(q.criteria, METIS_CRITERIA);
    }
  }
});

test('plekZinnen zet [OPEN PLEK] op de plaats van de waarde en neemt hoogstens drie zinnen', () => {
  const m = basisWaarden();
  for (const v of m.voorstellen) {
    const z = plekZinnen(m, v);
    ok(z.length >= 1 && z.length <= 3, v.id);
    ok(z.every((x) => x.tekst.includes('[OPEN PLEK]')), v.id);
  }
  const v = voorstel(m, 'overgangsperiode-sanctie');
  match(plekZinnen(m, v)[0].tekst, /overgangsperiode van ten minste \[OPEN PLEK\] maanden/);
  const { state } = metisVerzoek(m, v, kandidatenVan(v), [0]);
  equal(state.kandidaten[0].waarde, 'zeven maanden');
});

test('de Metis-kans gaat mee met de beoordeling en het PvE; een eigen waarde heeft er geen', async () => {
  const perWaarde = { '99,5 procent': 0.88, '98%': 0.51, '99,5%': 0.95 };
  const kansVan = (waarde, g) => (g.startsWith('Beschikbaarheid') ? perWaarde[waarde] ?? 0.5 : 0.8);
  const { meetbaar } = await waarden(basisWaarden(), { provider: nepWaarden({ kansVan }) });
  const id = 'voorstel:beschikbaarheid';
  const gibit = voorstel(meetbaar, 'beschikbaarheid').alternatieven.findIndex((a) => a.waarde === '98%');
  ok(gibit >= 0);
  const oordeel = (extra) => beoordeelVoorstel(meetbaar, id, { door: 'test', ...extra }, klok);
  const beoordeling = (m) => voorstel(m, 'beschikbaarheid').beoordeling;
  const plek = (m) => maakMeetbaarPve(m).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id);

  const alt = oordeel({ oordeel: 'andere-waarde', alternatief: gibit });
  equal(beoordeling(alt).metisKans, 0.51);
  velden(plek(alt), { metisKans: 0.51, zekerheid: 85 });

  const akkoord = oordeel({ oordeel: 'akkoord' });
  equal(beoordeling(akkoord).metisKans, 0.88);
  equal(plek(akkoord).metisKans, 0.88);

  const eigen = oordeel({ oordeel: 'andere-waarde', waarde: '99,9%', reden: 'eigen norm' });
  equal(beoordeling(eigen).metisKans, undefined);
  equal(plek(eigen).metisKans, undefined);

  equal(plek(meetbaar).metisKans, 0.88);
});

test('de mockprovider levert deterministische kansen met bron "mock"', async () => {
  const a = await waarden(basisWaarden(), { provider: maakMockProvider({}) });
  const b = await waarden(basisWaarden(), { provider: maakMockProvider({}) });
  const kansen = (r) => r.meetbaar.voorstellen.map((v) => v.metis?.kans ?? null);
  deepEqual(kansen(a), kansen(b));
  ok(a.meetbaar.voorstellen.filter((v) => v.metis).every((v) => v.signalen.bron === 'mock'));
});

test('spoor legt elke aanroep vast met state, vragen en antwoorden', async () => {
  const p = nepWaarden();
  const { spoor } = await waarden(basisWaarden(), { provider: p, spoor: true });
  equal(spoor.length, p.verzoeken.length);
  ok(spoor.every((s) => s.state && s.vragen.length && s.antwoorden.length === s.vragen.length));
  const { spoor: geen } = await waarden(basisWaarden(), { provider: p });
  equal(geen, null);
});

test('een nieuwe ronde vervangt de vorige: geen oude kans naast niet-gedraaid, geen dubbele stappen', async () => {
  const { meetbaar: eerste } = await waarden(basisWaarden(), { provider: nepWaarden() });
  const provider = nepWaarden({ faalBij: faaltBijHersteltijd, kansVan: () => 0.6 });
  const { meetbaar: tweede } = await waarden(eerste, { provider });
  const v = voorstel(tweede, 'hersteltijd');
  equal(v.signalen.bron, 'niet-gedraaid');
  equal(v.metis, undefined);
  ok(v.alternatieven.every((a) => a.metis === undefined));
  equal(voorstel(tweede, 'beschikbaarheid').metis.kans, 0.6);
  const stappen = (m) => m.log.filter((s) => s.wie === 'metis' || s.actie === 'volgorde-beoordelen').length;
  equal(stappen(tweede), stappen(eerste));
  deepEqual(zonderWaardenronde(tweede), zonderWaardenronde(eerste));
});

// ---------- wat de rondes per clausule en per afvaller delen ----------

const RONDES = {
  clausules: { draai: clausules, nep: nepClausules, basis: basisClausules, mock: maakMockProvider },
  afvallers: { draai: afvallers, nep: nepAfvallers, basis: basisAfvallers, mock: maakMockProvider },
};
for (const [ronde, r] of Object.entries(RONDES)) {
  test(`hoogstens 4 aanroepen tegelijk (${ronde})`, async () => {
    const p = r.nep({ wacht: true });
    await r.draai(r.basis(), { provider: p });
    equal(p.meesteTegelijk, 4);
  });
}

const OPDRACHT = { naam: 'Zaaksysteem als SaaS', tendersoort: 'ict-zaak', sealNiveau: 3 };
/** Wat voor elk verzoek van beide rondes geldt: de sleutels van de state, genummerde leden en geen svb of atlas. */
function controleerState(state, sleutelsClausule) {
  deepEqual(Object.keys(state), ['opdracht', 'clausule']);
  deepEqual(Object.keys(state.opdracht), ['naam', 'tendersoort', 'sealNiveau']);
  deepEqual(Object.keys(state.clausule), sleutelsClausule);
  deepEqual(state.opdracht, OPDRACHT);
  ok(!heeftSleutel(state, /svb|atlas/i));
}
const genummerd = (tekst) => tekst.every((t, i) => t.startsWith(`${i + 1}. `));

/** In stukken van 40: voortgang, tellers die optellen, en daarna gebeurt er niets meer. */
async function inStukken(r, { totaal, veld, isStap, invoerTokens, energie, ids }) {
  const p = r.nep();
  const een = await r.draai(r.basis(), { provider: p, max: 40 });
  equal(p.verzoeken.length, 40, 'afvallers op niveau tellen niet in max');
  deepEqual(een.voortgang, { gedaan: 40, totaal, klaar: false });
  deepEqual(een.meetbaar[veld].voortgang, een.voortgang);
  const twee = await r.draai(een.meetbaar, { provider: p, max: 40 });
  deepEqual(twee.voortgang, { gedaan: totaal, totaal, klaar: true });
  equal(p.verzoeken.length, totaal, 'niets twee keer');
  const t = twee.meetbaar[veld];
  velden(t, { aanroepen: totaal, invoerTokens, gesignaleerd: totaal, 'perAanroep.length': totaal });
  ok(Math.abs(t.energieWh - totaal * energie) < 1e-9);
  deepEqual(twee.meetbaar.log.filter(isStap).map((s) => s.onderwerp), ids(twee.meetbaar));
  const drie = await r.draai(twee.meetbaar, { provider: p, max: 40 });
  deepEqual(drie.meetbaar, twee.meetbaar);
  deepEqual(drie.voortgang, twee.voortgang);
  equal(p.verzoeken.length, totaal);
  return { een, twee };
}

/** Zonder bruikbare provider komt er alleen een reden bij; een latere ronde met provider doet alles alsnog. */
async function zonderProvider(r, provider, { veld, totaal, zonder, onderdelen }) {
  const invoer = r.basis();
  const { meetbaar, voortgang } = await r.draai(invoer, { provider });
  equal(meetbaar[veld].beschikbaar, false);
  ok(meetbaar[veld].reden);
  equal(meetbaar[veld].aanroepen, 0);
  deepEqual(voortgang, { gedaan: 0, totaal, klaar: false });
  deepEqual(zonder(meetbaar), invoer);
  ok(onderdelen(meetbaar).every((x) => !x.signalen && !x.metis));
  equal(meetbaar.log.length, invoer.log.length);
  const later = await r.draai(meetbaar, { provider: r.nep() });
  equal(later.meetbaar[veld].reden, undefined);
  equal(later.meetbaar[veld].gesignaleerd, totaal);
  return later;
}

/** De mock geeft twee keer precies hetzelfde. */
async function mockTweeKeer(r) {
  const a = await r.draai(r.basis(), { provider: maakMockProvider() });
  const b = await r.draai(r.basis(), { provider: maakMockProvider() });
  deepEqual(a.meetbaar, b.meetbaar);
  return a;
}

/** De documenten voor inschrijvers (Markdown en CSV) zijn precies gelijk aan die zonder de ronde. */
function documentenGelijk(meetbaar, zonder) {
  for (const formaat of ['md', 'csv']) equal(meetbaarPve(meetbaar, formaat).inhoud, meetbaarPve(zonder, formaat).inhoud, formaat);
}

// ---------- ronde per gekozen clausule ----------

test('alleen toevoegingen: zonder de nieuwe velden en logstappen is het Meetbaar gelijk aan de invoer (clausules)', async () => {
  const invoer = basisClausules();
  const vastgelegd = structuredClone(invoer);
  const p = nepClausules({ kansenVan: () => ({ toetsbaar: 0.1, maas: 0.9, uitsluiting: 0.9, relevant: 0.1 }) });
  const { meetbaar, voortgang } = await clausules(invoer, { provider: p });
  deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  deepEqual(zonderClausuleronde(meetbaar), vastgelegd);
  deepEqual(voortgang, { gedaan: 46, totaal: 46, klaar: true });
  equal(p.verzoeken.length, 46);
  velden(meetbaar.metisClausules, {
    beschikbaar: true, aanroepen: 46, fouten: 0, invoerTokens: 36800, gesignaleerd: 46, gevlagd: 46,
    perVlag: { 'niet-toetsbaar': 46, maas: 46, uitsluiting: 46, 'mogelijk-niet-relevant': 46 }, voortgang, vragen: CLAUSULE_VRAGEN,
  });
  const ids = meetbaar.clausules.map((c) => c.id);
  deepEqual(meetbaar.log.filter(isClausuleStap).map((s) => s.onderwerp), ids, 'één stap per clausule, in volgorde');
  deepEqual(meetbaar.metisClausules.perAanroep.map((a) => a.clausuleId), ids);
  uniekeNummers(meetbaar.log);
});

test('de state heeft precies de genoemde sleutels, met ingevulde waarden en zonder svb- of atlas-velden (clausules)', async () => {
  const m = basisClausules();
  // een veld dat nooit mee mag, op de casus en op een clausule
  m.casus.svbMaatregelen = ['MAG-NIET-MEE'];
  m.clausules[0].atlas = 'MAG-NIET-MEE';
  const p = nepClausules();
  await clausules(m, { provider: p });
  for (const { state, vragen } of p.verzoeken) {
    controleerState(state, ['titel', 'soortRegel', 'bewijs', 'moment', 'tekst']);
    ok(genummerd(state.clausule.tekst));
    doesNotMatch(JSON.stringify(state), /MAG-NIET-MEE|\{\{opdrachtgever\}\}|\[INVULLEN/);
    deepEqual(vragen.map((q) => [q.id, q.type]), ['toetsbaar', 'maas', 'uitsluiting', 'relevant'].map((id) => [id, 'noul']));
    for (const [i, q] of vragen.entries()) deepEqual({ id: q.id, vraag: q.vraag, criteria: q.criteria }, CLAUSULE_VRAGEN[i]);
  }
  const tekstVan = (id) => clausuleTekst(m, clausule(m, id)).join('\n');
  match(tekstVan('aansprakelijkheid'), /\[nog in te vullen: afwijking of "geen"\]/);
  match(tekstVan('beschikbaarheid'), /ten minste 99,5% per maand/);
  match(m.clausules.map((c) => clausuleTekst(m, c).join(' ')).join(' '), /Gemeente Voorbeeldstad/);
});

test('meer open plekken in één lid worden allemaal goed vervangen, ook zonder label', () => {
  const c = clausuleMet('{{opdrachtgever}} wil [INVULLEN: aantal] uur en [INVULLEN] dagen.');
  c.openPlekken[0].waarde = '4';
  c.openPlekken[1].waarde = null;
  deepEqual(clausuleTekst({ casus: { organisatie: 'Gemeente $& Test' } }, c),
    ['1. Gemeente $& Test wil 4 uur en [nog in te vullen: waarde] dagen.']);
});

test('elke vlag bij zijn drempel: precies op 0,5 en net eronder', () => {
  const codes = (k) => bepaalClausuleVlaggen({ ...RUSTIG, ...k }).map((x) => x.code);
  deepEqual(codes({}), []);
  deepEqual(codes({ toetsbaar: DREMPEL_TOETSBAAR }), []);
  deepEqual(codes({ toetsbaar: 0.49 }), ['niet-toetsbaar']);
  deepEqual(codes({ maas: DREMPEL_MAAS }), ['maas']);
  deepEqual(codes({ maas: 0.49 }), []);
  deepEqual(codes({ uitsluiting: DREMPEL_UITSLUITING }), ['uitsluiting']);
  deepEqual(codes({ uitsluiting: 0.49 }), []);
  deepEqual(codes({ relevant: DREMPEL_RELEVANT }), []);
  deepEqual(codes({ relevant: 0.49 }), ['mogelijk-niet-relevant']);
  // een kans net onder de drempel heet niet "0,50"
  match(bepaalClausuleVlaggen({ ...RUSTIG, toetsbaar: 0.498 })[0].uitleg, /0,498/);
});

test('de live-proef op de demo: aansprakelijkheid en Europese jurisdictie worden gevlagd, beschikbaarheid niet', async () => {
  const m = basisClausules();
  const live = Object.fromEntries(Object.entries({
    aansprakelijkheid: { toetsbaar: 0.37, maas: 0.74, uitsluiting: 0.03, relevant: 0.71 },
    'europese-jurisdictie-uitsluiting': { uitsluiting: 0.76, relevant: 0.39 },
    'jurisdictie-3': { uitsluiting: 0.88 },
    beschikbaarheid: { toetsbaar: 0.94, maas: 0.26 },
  }).map(([id, kansen]) => [clausule(m, id).titel, kansen]));
  const { meetbaar } = await clausules(m, { provider: nepClausules({ kansenVan: (t) => live[t] ?? RUSTIG }) });
  const a = clausule(meetbaar, 'aansprakelijkheid');
  deepEqual(a.metis, { toetsbaar: 0.37, maas: 0.74, uitsluiting: 0.03, relevant: 0.71 });
  velden(a.signalen, { bron: 'metis', model: 'metis' });
  deepEqual(a.signalen.vlaggen.map((x) => [x.code, x.kans]), [['niet-toetsbaar', 0.37], ['maas', 0.74]]);
  match(a.signalen.vlaggen[0].uitleg, /0,37/);
  const e = clausule(meetbaar, 'europese-jurisdictie-uitsluiting').signalen.vlaggen;
  deepEqual(e.map((x) => x.code), ['uitsluiting', 'mogelijk-niet-relevant']);
  ok(e[0].uitleg.startsWith('Metis: deze clausule kan leveranciers uitsluiten op herkomst. '
    + 'Controleer of de eis gekoppeld is aan een benoemd risico en proportioneel is.'));
  ok(e[1].uitleg.startsWith('Octavians vaste selectie koos deze clausule; Metis twijfelt of ze bij deze opdracht hoort. '
    + 'De regel beslist; bespreek het.'));
  deepEqual(clausule(meetbaar, 'jurisdictie-3').signalen.vlaggen.map((x) => x.code), ['uitsluiting']);
  deepEqual(clausule(meetbaar, 'beschikbaarheid').signalen.vlaggen, []);
  velden(meetbaar.metisClausules, { gevlagd: 3, perVlag: { 'niet-toetsbaar': 1, maas: 1, uitsluiting: 2, 'mogelijk-niet-relevant': 1 } });
  velden(meetbaar.log.find((s) => isClausuleStap(s) && s.onderwerp === 'aansprakelijkheid'), {
    uitkomst: 'toetsbaar 0,37; maas 0,74; uitsluiting 0,03; relevant 0,71. Vlag: niet-toetsbaar, maas. '
      + 'De selectie en de tekst blijven gelijk.',
    model: 'metis',
  });
});

test('kansen worden op drie decimalen afgerond en de vlag volgt het afgeronde getal', async () => {
  const provider = nepClausules({ kansenVan: () => ({ maas: 0.49999, toetsbaar: 0.123456 }) });
  const [c] = (await clausules(basisClausules(), { provider, max: 1 })).meetbaar.clausules;
  velden(c.metis, { maas: 0.5, toetsbaar: 0.123 });
  deepEqual(c.signalen.vlaggen.map((x) => x.code), ['niet-toetsbaar', 'maas']);
});

test('in stukken met max: voortgang, tellers tellen op, en daarna gebeurt er niets meer (clausules)', async () => {
  const { een } = await inStukken(RONDES.clausules, {
    totaal: 46, veld: 'metisClausules', isStap: isClausuleStap, invoerTokens: 36800, energie: 0.005,
    ids: (m) => m.clausules.map((c) => c.id),
  });
  equal(een.meetbaar.clausules.filter((c) => c.signalen).length, 40);
});

test('een fout bij één clausule: die is niet-gedraaid met reden en zonder kansen, de rest gaat door', async () => {
  const provider = nepClausules({ faalBij: faaltBijTitel(beschikbaarheidTitel) });
  const { meetbaar, voortgang, spoor } = await clausules(basisClausules(), { provider, spoor: true });
  const c = clausule(meetbaar, 'beschikbaarheid');
  equal(c.metis, undefined);
  velden(c.signalen, { bron: 'niet-gedraaid', vlaggen: [] });
  match(c.signalen.reden, /Metis-aanroep mislukt: 503/);
  deepEqual(voortgang, { gedaan: 46, totaal: 46, klaar: true }, 'een mislukte clausule telt als gedaan');
  velden(meetbaar.metisClausules, { fouten: 1, gesignaleerd: 45 });
  match(meetbaar.log.find((s) => isClausuleStap(s) && s.onderwerp === c.id).uitkomst, /^niet-gedraaid/);
  equal(spoor.find((s) => s.clausuleId === c.id).antwoorden, null);
});

test('een onvolledig antwoord van Metis telt als fout', async () => {
  const p = nepClausules();
  const echt = p.beslis;
  p.beslis = async (v) => {
    const r = await echt(v);
    return { ...r, antwoorden: r.antwoorden.slice(0, 3) };
  };
  const [c] = (await clausules(basisClausules(), { provider: p, max: 1 })).meetbaar.clausules;
  equal(c.metis, undefined);
  match(c.signalen.reden, /geen kans op relevant/);
});

test('zonder provider of zonder beslis: beschikbaar false met reden, verder verandert er niets (clausules)', async () => {
  for (const provider of GEEN_METIS) {
    const later = await zonderProvider(RONDES.clausules, provider,
      { veld: 'metisClausules', totaal: 46, zonder: zonderClausuleronde, onderdelen: (m) => m.clausules });
    equal(later.meetbaar.metisClausules.beschikbaar, true);
  }
});

test('zonder provider wist opnieuw niets', async () => {
  const { meetbaar: klaar } = await clausules(basisClausules(), { provider: nepClausules() });
  const { meetbaar } = await clausules(klaar, { provider: null, opnieuw: true });
  deepEqual(meetbaar.clausules, klaar.clausules);
  deepEqual(meetbaar.log, klaar.log);
  velden(meetbaar.metisClausules, { aanroepen: 46, beschikbaar: false });
});

test('opnieuw wist alle oude uitkomsten, tellers en logstappen', async () => {
  const faalt = nepClausules({ faalBij: faaltBijTitel(beschikbaarheidTitel) });
  const { meetbaar: eerste } = await clausules(basisClausules(), { provider: faalt });
  const provider = nepClausules({ kansenVan: () => ({ maas: 0.6 }) });
  const { meetbaar: tweede, voortgang } = await clausules(eerste, { provider, max: 40, opnieuw: true });
  deepEqual(voortgang, { gedaan: 40, totaal: 46, klaar: false });
  velden(tweede.metisClausules, { aanroepen: 40, fouten: 0 });
  equal(tweede.log.filter(isClausuleStap).length, 40);
  ok(tweede.clausules.slice(40).every((c) => !c.metis && !c.signalen));
  equal(clausule(tweede, 'beschikbaarheid').metis.maas, 0.6);
  deepEqual(zonderClausuleronde(tweede), zonderClausuleronde(eerste));
});

test('samen met voegMetisToe: geen van beide rondes wist de velden of logstappen van de ander', async () => {
  const waardeStap = (s) => metisStap('kans')(s) || s.actie === 'volgorde-beoordelen';
  const veldenWaarden = (m) =>
    ({ metis: m.metis, volgorde: m.beoordelingsvolgorde, voorstellen: m.voorstellen, stappen: m.log.filter(waardeStap).length });
  const veldenClausules = (m) => ({ ronde: m.metisClausules, clausules: m.clausules, stappen: m.log.filter(isClausuleStap) });
  const p = rustigeProvider(0.6);
  const doeWaarden = async (m) => (await waarden(m, { provider: p() })).meetbaar;
  const doeClausules = async (m, extra) => (await clausules(m, { provider: p(), ...extra })).meetbaar;

  const eerstClausules = await doeClausules(basisClausules());
  const daarnaWaarden = await doeWaarden(eerstClausules);
  deepEqual(veldenClausules(daarnaWaarden), veldenClausules(eerstClausules));
  ok(veldenWaarden(daarnaWaarden).stappen > 0);

  const eerstWaarden = await doeWaarden(basisClausules());
  const daarnaClausules = await doeClausules(eerstWaarden);
  deepEqual(veldenWaarden(daarnaClausules), veldenWaarden(eerstWaarden));
  const nogEens = await doeClausules(daarnaClausules, { opnieuw: true });
  deepEqual(veldenWaarden(nogEens), veldenWaarden(eerstWaarden));
  equal(nogEens.log.filter(isClausuleStap).length, 46);
  uniekeNummers(nogEens.log);
});

test('de mockprovider is deterministisch en heet "mock" (clausules)', async () => {
  const a = await mockTweeKeer(RONDES.clausules);
  ok(a.meetbaar.clausules.every((c) => c.signalen.bron === 'mock' && typeof c.metis.toetsbaar === 'number'));
});

test('spoor legt elke aanroep vast met clausuleId, state, vragen en antwoorden', async () => {
  const p = nepClausules({ wacht: true });
  const { meetbaar, spoor } = await clausules(basisClausules(), { provider: p, spoor: true });
  deepEqual(spoor.map((s) => s.clausuleId), meetbaar.clausules.map((c) => c.id));
  ok(spoor.every((s) => s.state.clausule && s.vragen.length === 4 && s.antwoorden.length === 4));
  equal((await clausules(basisClausules(), { provider: p })).spoor, null);
});

test('PvE: de JSON heeft metis en metisVlaggen per clausule; Markdown en CSV niet', async () => {
  const provider = nepClausules({ kansenVan: () => ({ maas: 0.74 }), faalBij: faaltBijTitel(beschikbaarheidTitel) });
  const { meetbaar } = await clausules(basisClausules(), { provider });
  const json = JSON.parse(meetbaarPve(meetbaar, 'json').inhoud);
  const a = clausule(json, 'aansprakelijkheid');
  deepEqual(a.metis, { toetsbaar: 0.9, maas: 0.74, uitsluiting: 0.1, relevant: 0.9 });
  deepEqual(a.metisVlaggen, clausule(meetbaar, 'aansprakelijkheid').signalen.vlaggen);
  const mislukt = clausule(json, 'beschikbaarheid');
  ok(!('metis' in mislukt) && !('metisVlaggen' in mislukt), 'zonder kansen geen lege vlaggenlijst');
  documentenGelijk(meetbaar, basisClausules());
});

// ---------- ronde per afvaller ----------

test('de demo: 42 afvallers aan de beurt, 31 op niveau overgeslagen', () => {
  const a = basisAfvallers().selectie.afvallers;
  deepEqual([a.length, a.filter(vanNiveau).length, TE_VRAGEN.length], [73, 31, 42]);
  ok(a.filter((x) => !vanNiveau(x)).every((x) => REGELS_MET_METIS.includes(x.regel)));
});

test('alleen toevoegingen: zonder de nieuwe velden en logstappen is het Meetbaar gelijk aan de invoer (afvallers)', async () => {
  const invoer = basisAfvallers();
  const vastgelegd = structuredClone(invoer);
  const bib = structuredClone(bibliotheek);
  const p = nepAfvallers({ kansVan: () => 0.9 });
  const { meetbaar, voortgang } = await afvallers(invoer, { provider: p, bibliotheek: bib });
  deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  deepEqual(bib, bibliotheek, 'de bibliotheek ook niet');
  deepEqual(zonderAfvallerronde(meetbaar), vastgelegd);
  deepEqual(voortgang, { gedaan: 42, totaal: 42, klaar: true });
  equal(p.verzoeken.length, 42);
  const r = meetbaar.metisAfvallers;
  deepEqual(Object.keys(r), [
    'versie', 'model', 'beschikbaar', 'vraag', 'criteria', 'drempel', 'regelsMetMetis', 'aanroepen', 'invoerTokens',
    'energieWh', 'co2Gram', 'fouten', 'gesignaleerd', 'gevlagd', 'overgeslagen', 'voortgang', 'perAanroep',
  ]);
  deepEqual([r.beschikbaar, r.aanroepen, r.fouten, r.invoerTokens, r.gesignaleerd, r.gevlagd, r.overgeslagen],
    [true, 42, 0, 12600, 42, 42, 31]);
  deepEqual([r.drempel, r.regelsMetMetis, r.vraag], [0.6, REGELS_MET_METIS, CLAUSULE_VRAGEN.find((q) => q.id === 'relevant').vraag]);
  deepEqual(r.voortgang, voortgang);
  deepEqual(r.perAanroep.map((x) => x.afvallerId), TE_VRAGEN);
  deepEqual(meetbaar.log.filter(isAfvallerStap).map((s) => s.onderwerp), TE_VRAGEN, 'één stap per afvaller met een kans, in volgorde');
  uniekeNummers(meetbaar.log);
});

test('R-NIVEAU wordt overgeslagen: geen aanroep, geen kans, geen logstap, wel de reden', async () => {
  const { meetbaar } = await afvallers(basisAfvallers(), { provider: nepAfvallers({ kansVan: () => 0.99 }) });
  const niveau = meetbaar.selectie.afvallers.filter(vanNiveau);
  equal(niveau.length, 31);
  for (const a of niveau) {
    equal(a.metis, undefined);
    deepEqual(a.signalen, { bron: 'niet-gedraaid', model: null, vlaggen: [], reden: REDEN_NIVEAU });
    ok(!meetbaar.log.some((s) => isAfvallerStap(s) && s.onderwerp === a.id));
  }
  equal(REDEN_NIVEAU, 'Afgevallen op niveau (R-NIVEAU): relevantie zegt hier niets.');
  // ook zonder budget (max 0) zijn ze al gemarkeerd, en er is niets gevraagd
  const nul = await afvallers(basisAfvallers(), { provider: nepAfvallers(), max: 0 });
  equal(nul.meetbaar.selectie.afvallers.filter((a) => a.signalen).length, 31);
  deepEqual(nul.voortgang, { gedaan: 0, totaal: 42, klaar: false });
});

test('R-SCOPE, R-DATASOORT en R-VOORWAARDE worden gevraagd; een onbekende of ontbrekende regel niet', async () => {
  const m = basisAfvallers();
  const [a, b, c, d, e] = TE_VRAGEN.map((id) => afvaller(m, id));
  [a.regel, b.regel, c.regel, d.regel, e.regel] = ['R-SCOPE', 'R-DATASOORT', 'R-VOORWAARDE', 'R-IETS-NIEUWS', null];
  const { meetbaar, voortgang } = await afvallers(m, { provider: nepAfvallers() });
  for (const x of [a, b, c]) equal(typeof afvaller(meetbaar, x.id).metis.relevant, 'number', x.id);
  match(afvaller(meetbaar, d.id).signalen.reden, /regel R-IETS-NIEUWS/);
  match(afvaller(meetbaar, e.id).signalen.reden, /regel onbekend/);
  deepEqual(voortgang, { gedaan: 40, totaal: 40, klaar: true });
  equal(meetbaar.metisAfvallers.overgeslagen, 33);
});

test('de drempel: precies op 0,6 een vlag, net eronder niet', async () => {
  equal(DREMPEL_GEMIST, 0.6);
  const a = { regel: 'R-TENDER', reden: 'Alleen bij zorg en hulp.' };
  deepEqual(bepaalAfvallerVlaggen(a, 0.599), []);
  deepEqual(bepaalAfvallerVlaggen(a, 0.6).map((v) => [v.code, v.kans]), [['mogelijk-gemist', 0.6]]);
  equal(bepaalAfvallerVlaggen(a, 0.73)[0].uitleg, 'De regel R-TENDER liet deze clausule weg: Alleen bij zorg en hulp. '
    + 'Metis acht haar wel passend bij deze opdracht (0,73). De regel beslist; bespreek het als de reden niet klopt.');

  // de vlag volgt het afgeronde getal; een kans net onder de drempel heet in de log niet "0,60"
  const kansen = {
    [titelVan('ict-ai-geen-training')]: 0.59996, [titelVan('soc-beroepsgeheim')]: 0.5984, [titelVan('ict-leverancier-supply')]: 0.6,
  };
  const { meetbaar } = await afvallers(basisAfvallers(), { provider: nepAfvallers({ kansVan: (t) => kansen[t] ?? 0.1 }) });
  deepEqual(afvaller(meetbaar, 'ict-ai-geen-training').metis, { relevant: 0.6 });
  deepEqual(afvaller(meetbaar, 'ict-leverancier-supply').signalen.vlaggen.map((v) => v.code), ['mogelijk-gemist']);
  deepEqual(afvaller(meetbaar, 'soc-beroepsgeheim').metis, { relevant: 0.598 });
  deepEqual(afvaller(meetbaar, 'soc-beroepsgeheim').signalen.vlaggen, []);
  equal(meetbaar.metisAfvallers.gevlagd, 2);
  const stap = (id) => meetbaar.log.find((s) => isAfvallerStap(s) && s.onderwerp === id);
  equal(stap('ict-leverancier-supply').uitkomst, 'relevant 0,60. Vlag: mogelijk-gemist. De selectie blijft gelijk.');
  equal(stap('soc-beroepsgeheim').uitkomst, 'relevant 0,598. De selectie blijft gelijk.');
  deepEqual([stap('soc-beroepsgeheim').wie, stap('soc-beroepsgeheim').actie, stap('soc-beroepsgeheim').model],
    ['metis', 'afvaller', 'metis']);
});

test('de state heeft precies de genoemde sleutels, de tekst uit de bibliotheek, geen {{…}} en geen svb of atlas (afvallers)', async () => {
  const m = basisAfvallers();
  m.casus.svbMaatregelen = ['MAG-NIET-MEE'];
  m.selectie.afvallers.forEach((a) => (a.atlas = 'MAG-NIET-MEE'));
  const bib = structuredClone(bibliotheek);
  bib.clausules.forEach((c) => (c.svb = ['MAG-NIET-MEE']));
  const p = nepAfvallers();
  await afvallers(m, { provider: p, bibliotheek: bib });
  const relevant = CLAUSULE_VRAGEN.find((q) => q.id === 'relevant');
  for (const { state, vragen } of p.verzoeken) {
    controleerState(state, ['titel', 'tekst']);
    ok(state.clausule.tekst.length && genummerd(state.clausule.tekst));
    doesNotMatch(JSON.stringify(state), /MAG-NIET-MEE|\{\{|\[INVULLEN/);
    deepEqual(vragen, [{ id: 'relevant', type: 'noul', vraag: relevant.vraag, criteria: relevant.criteria }]);
  }
  match(p.verzoeken.map((v) => v.state.clausule.tekst.join(' ')).join(' '), /\[nog in te vullen: [^\]]+\]/);
});

test('in stukken met max: voortgang, tellers tellen op, overgeslagen telt niet mee, daarna gebeurt er niets (afvallers)', async () => {
  const { twee } = await inStukken(RONDES.afvallers, {
    totaal: 42, veld: 'metisAfvallers', isStap: isAfvallerStap, invoerTokens: 12600, energie: 0.002, ids: () => TE_VRAGEN,
  });
  equal(twee.meetbaar.metisAfvallers.overgeslagen, 31);
});

test('een fout bij één afvaller: niet-gedraaid met reden en zonder kans, de rest gaat door', async () => {
  const provider = nepAfvallers({ faalBij: faaltBijTitel(titelVan('soc-beroepsgeheim')) });
  const { meetbaar, voortgang, spoor } = await afvallers(basisAfvallers(), { provider, spoor: true });
  const a = afvaller(meetbaar, 'soc-beroepsgeheim');
  equal(a.metis, undefined);
  deepEqual([a.signalen.bron, a.signalen.model, a.signalen.vlaggen], ['niet-gedraaid', 'metis', []]);
  match(a.signalen.reden, /Metis-aanroep mislukt: 503/);
  deepEqual(voortgang, { gedaan: 42, totaal: 42, klaar: true }, 'een mislukte aanroep telt als gedaan');
  const r = meetbaar.metisAfvallers;
  deepEqual([r.aanroepen, r.fouten, r.gesignaleerd], [42, 1, 41]);
  equal(meetbaar.log.filter(isAfvallerStap).length, 41, 'een logstap alleen bij een kans');
  equal(spoor.find((s) => s.afvallerId === a.id).antwoorden, null);
  deepEqual(spoor.map((s) => s.afvallerId), TE_VRAGEN);
  const weer = await afvallers(meetbaar, { provider: nepAfvallers() });
  equal(afvaller(weer.meetbaar, a.id).signalen.bron, 'niet-gedraaid', 'niet vanzelf opnieuw');
});

test('een antwoord zonder bruikbare kans telt als fout', async () => {
  const { meetbaar } = await afvallers(basisAfvallers(), { provider: nepAfvallers({ kansVan: () => 1.4 }), max: 1 });
  const a = afvaller(meetbaar, TE_VRAGEN[0]);
  equal(a.metis, undefined);
  match(a.signalen.reden, /geen kans op relevant/);
});

test('een afvaller die niet in de bibliotheek staat: niet-gedraaid met reden, geen aanroep', async () => {
  const bib = { clausules: bibliotheek.clausules.filter((c) => c.id !== 'soc-beroepsgeheim') };
  const p = nepAfvallers();
  const { meetbaar, voortgang } = await afvallers(basisAfvallers(), { provider: p, bibliotheek: bib });
  const a = afvaller(meetbaar, 'soc-beroepsgeheim');
  equal(a.metis, undefined);
  equal(a.signalen.bron, 'niet-gedraaid');
  match(a.signalen.reden, /Niet in de clausulebibliotheek/);
  deepEqual(voortgang, { gedaan: 41, totaal: 41, klaar: true });
  deepEqual([p.verzoeken.length, meetbaar.metisAfvallers.overgeslagen], [41, 32]);
  await rejects(voegAfvallerMetisToe(basisAfvallers(), { provider: p, nu: klok }), /bibliotheek/);
});

test('zonder provider of zonder beslis: beschikbaar false met reden; opnieuw wist dan niets (afvallers)', async () => {
  const { meetbaar: klaar } = await afvallers(basisAfvallers(), { provider: nepAfvallers() });
  for (const provider of GEEN_METIS) {
    await zonderProvider(RONDES.afvallers, provider,
      { veld: 'metisAfvallers', totaal: 42, zonder: zonderAfvallerronde, onderdelen: (m) => m.selectie.afvallers });
    const zonder = await afvallers(klaar, { provider, opnieuw: true });
    deepEqual(zonder.meetbaar.selectie, klaar.selectie);
    deepEqual(zonder.meetbaar.log, klaar.log);
    equal(zonder.meetbaar.metisAfvallers.aanroepen, 42);
  }
});

test('opnieuw wist alle eigen uitkomsten, tellers en logstappen, en niets anders', async () => {
  const faalt = nepAfvallers({ faalBij: faaltBijTitel(titelVan('soc-beroepsgeheim')) });
  const { meetbaar: eerste } = await afvallers(basisAfvallers(), { provider: faalt });
  const provider = nepAfvallers({ kansVan: () => 0.7 });
  const { meetbaar: tweede, voortgang } = await afvallers(eerste, { provider, max: 10, opnieuw: true });
  deepEqual(voortgang, { gedaan: 10, totaal: 42, klaar: false });
  const r = tweede.metisAfvallers;
  deepEqual([r.aanroepen, r.fouten, r.perAanroep.length], [10, 0, 10]);
  equal(tweede.log.filter(isAfvallerStap).length, 10);
  equal(tweede.selectie.afvallers.filter((a) => a.metis).length, 10);
  deepEqual(zonderAfvallerronde(tweede), zonderAfvallerronde(eerste));
});

test('samen met de andere twee rondes, in elke volgorde: niemand wist de velden of logstappen van een ander', async () => {
  const p = rustigeProvider(0.7);
  const rondes = Object.fromEntries(Object.entries({ waarden, clausules, afvallers })
    .map(([naam, draai]) => [naam, async (m, extra) => (await draai(m, { provider: p(), ...extra })).meetbaar]));
  // wat elke ronde bezit, zonder lognummers
  const stappen = (m, f) => m.log.filter(f).map(({ nr, ...s }) => s);
  const eigen = {
    waarden: (m) => ({
      metis: m.metis, volgorde: m.beoordelingsvolgorde, voorstellen: m.voorstellen,
      stappen: stappen(m, (s) => metisStap('kans')(s) || s.actie === 'volgorde-beoordelen'),
    }),
    clausules: (m) => ({ ronde: m.metisClausules, clausules: m.clausules, stappen: stappen(m, isClausuleStap) }),
    afvallers: (m) => ({ ronde: m.metisAfvallers, selectie: m.selectie, stappen: stappen(m, isAfvallerStap) }),
  };
  const [a, b, c] = ['waarden', 'clausules', 'afvallers'];
  const verwacht = {};
  for (const volgorde of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) {
    let m = basisAfvallers();
    for (const naam of volgorde) m = await rondes[naam](m);
    // en elke ronde nog eens, opnieuw
    for (const naam of volgorde) m = await rondes[naam](m, { opnieuw: true });
    for (const naam of [a, b, c]) {
      verwacht[naam] ??= eigen[naam](m);
      deepEqual(eigen[naam](m), verwacht[naam], `${naam} bij ${volgorde.join(' → ')}`);
    }
    uniekeNummers(m.log);
  }
});

test('de mockprovider is deterministisch en heet "mock" (afvallers)', async () => {
  const a = await mockTweeKeer(RONDES.afvallers);
  equal(a.spoor, null);
  ok(a.meetbaar.selectie.afvallers.filter((x) => !vanNiveau(x))
    .every((x) => x.signalen.bron === 'mock' && typeof x.metis.relevant === 'number'));
});

test('PvE: de JSON lijst de afvallers met metis en vlaggen; Markdown en CSV blijven gelijk', async () => {
  const provider = nepAfvallers({ kansVan: () => 0.7, faalBij: faaltBijTitel(titelVan('soc-beroepsgeheim')) });
  const { meetbaar } = await afvallers(basisAfvallers(), { provider });
  const json = JSON.parse(meetbaarPve(meetbaar, 'json').inhoud);
  deepEqual(json.afvallers.map((a) => a.id), meetbaar.selectie.afvallers.map((a) => a.id));
  const met = json.afvallers.find((a) => a.id === 'ict-ai-geen-training');
  deepEqual(met.metis, { relevant: 0.7 });
  deepEqual(met.vlaggen, afvaller(meetbaar, met.id).signalen.vlaggen);
  equal(met.regel, 'R-TENDER');
  for (const x of json.afvallers.filter((a) => vanNiveau(a) || a.id === 'soc-beroepsgeheim')) {
    ok(!('metis' in x) && !('vlaggen' in x), 'zonder kans geen lege vlaggenlijst');
  }
  documentenGelijk(meetbaar, basisAfvallers());
});

test('API in stukken met de mock: eerst de rest van de clausules, dan de afvallers, nooit meer dan 40 per verzoek', async () => {
  // een Meetbaar waarvan de clausuleronde al klaar is (van vóór deze ronde): alleen de afvallers komen nog
  const mock = maakMockProvider();
  let aanroepen = 0;
  const provider = { ...mock, async beslis(v) { aanroepen++; return mock.beslis(v); } };
  const { vraag, deps } = maakTestApi({ provider });
  const oud = (await clausules(basisAfvallers(), { provider: mock })).meetbaar;
  await deps.opslag.schrijf({ ...oud, id: 'mb_oud' });
  const per = [];
  let m;
  do {
    const voor = aanroepen;
    const r = await vraag('POST', '/api/meetbaar/mb_oud/metis-clausules');
    equal(r.status, 200, r.body);
    m = r.data;
    per.push(aanroepen - voor);
  } while (!m.metisVoortgang.klaar && per.length < 10);
  deepEqual(per, [40, 2]);
  ok(per.every((n) => n <= MAX_METIS_PER_VERZOEK));
  deepEqual(m.metisVoortgang, { gedaan: 88, totaal: 88, klaar: true });
  deepEqual(m.clausules, oud.clausules, 'de gekozen clausules zijn niet opnieuw gevraagd');
  deepEqual(m.metisClausules, oud.metisClausules);
  equal(m.metisAfvallers.gesignaleerd, 42);
});
