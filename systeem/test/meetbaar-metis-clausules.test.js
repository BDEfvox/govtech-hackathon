// De Metis-ronde per gekozen clausule (src/meetbaar-metis.js), met een nepprovider en de mock: geen netwerk.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakMockProvider } from '../src/ai/provider.js';
import { meetbaarPve } from '../src/meetbaar.js';
import {
  voegClausuleMetisToe, voegMetisToe, bepaalClausuleVlaggen, clausuleTekst, CLAUSULE_VRAGEN,
  DREMPEL_TOETSBAAR, DREMPEL_MAAS, DREMPEL_UITSLUITING, DREMPEL_RELEVANT,
} from '../src/meetbaar-metis.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opname = JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'ui/proef/meetbaar-zaaksysteem-saas.json'), 'utf8'));
const klok = () => new Date('2026-12-10T09:00:00.000Z');
const isClausuleStap = (s) => s.wie === 'metis' && s.actie === 'clausule';

/** Een Meetbaar zonder de velden en logstappen van de clausuleronde. */
function zonderClausuleronde(m) {
  const k = structuredClone(m);
  delete k.metisClausules;
  k.log = k.log.filter((s) => !isClausuleStap(s));
  for (const c of k.clausules) {
    delete c.metis;
    delete c.signalen;
  }
  return k;
}
const basis = () => zonderClausuleronde(opname.meetbaar);
const clausule = (m, id) => m.clausules.find((c) => c.id === id);
const RUSTIG = { toetsbaar: 0.9, maas: 0.1, uitsluiting: 0.1, relevant: 0.9 };

/** Nepprovider: kansen per clausuletitel (de state heeft geen id). */
function nep({ kansenVan = () => RUSTIG, faalBij = null, wacht = false } = {}) {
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
      const k = { ...RUSTIG, ...kansenVan(state.clausule.titel) };
      const antwoorden = vragen.map((q) => ({ id: q.id, type: 'noul', antwoord: k[q.id] >= 0.5 ? 'ja' : 'nee', kans: k[q.id] }));
      return { antwoorden, model: 'metis', impact: { energieWh: 0.005, co2Gram: 0.0003, invoerTokens: 800 } };
    },
  };
  return p;
}

test('alleen toevoegingen: zonder de nieuwe velden en logstappen is het Meetbaar gelijk aan de invoer', async () => {
  const invoer = basis();
  const vastgelegd = structuredClone(invoer);
  const p = nep({ kansenVan: () => ({ toetsbaar: 0.1, maas: 0.9, uitsluiting: 0.9, relevant: 0.1 }) });
  const { meetbaar, voortgang } = await voegClausuleMetisToe(invoer, { provider: p, nu: klok });
  assert.deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  assert.deepEqual(zonderClausuleronde(meetbaar), vastgelegd);
  assert.deepEqual(voortgang, { gedaan: 46, totaal: 46, klaar: true });
  assert.equal(p.verzoeken.length, 46);
  const mc = meetbaar.metisClausules;
  assert.deepEqual([mc.beschikbaar, mc.aanroepen, mc.fouten, mc.invoerTokens, mc.gesignaleerd, mc.gevlagd], [true, 46, 0, 36800, 46, 46]);
  assert.deepEqual(mc.perVlag, { 'niet-toetsbaar': 46, maas: 46, uitsluiting: 46, 'mogelijk-niet-relevant': 46 });
  assert.deepEqual(mc.voortgang, voortgang);
  assert.deepEqual(mc.vragen, CLAUSULE_VRAGEN);
  const stappen = meetbaar.log.filter(isClausuleStap);
  assert.deepEqual(stappen.map((s) => s.onderwerp), meetbaar.clausules.map((c) => c.id), 'één stap per clausule, in volgorde');
  assert.deepEqual(mc.perAanroep.map((a) => a.clausuleId), meetbaar.clausules.map((c) => c.id));
  assert.equal(new Set(meetbaar.log.map((s) => s.nr)).size, meetbaar.log.length, 'lognummers blijven uniek');
});

test('de state heeft precies de genoemde sleutels, met ingevulde waarden en zonder svb- of atlas-velden', async () => {
  const m = basis();
  // een veld dat nooit mee mag, op de casus en op een clausule
  m.casus.svbMaatregelen = ['MAG-NIET-MEE'];
  m.clausules[0].atlas = 'MAG-NIET-MEE';
  const p = nep();
  await voegClausuleMetisToe(m, { provider: p, nu: klok });
  const verboden = (x) => (Array.isArray(x) ? x.some(verboden) : x && typeof x === 'object' ? Object.entries(x).some(([k, v]) => /svb|atlas/i.test(k) || verboden(v)) : false);
  for (const { state, vragen } of p.verzoeken) {
    assert.deepEqual(Object.keys(state), ['opdracht', 'clausule']);
    assert.deepEqual(Object.keys(state.opdracht), ['naam', 'tendersoort', 'sealNiveau']);
    assert.deepEqual(Object.keys(state.clausule), ['titel', 'soortRegel', 'bewijs', 'moment', 'tekst']);
    assert.deepEqual(state.opdracht, { naam: 'Zaaksysteem als SaaS', tendersoort: 'ict-zaak', sealNiveau: 3 });
    assert.ok(state.clausule.tekst.every((t, i) => t.startsWith(`${i + 1}. `)));
    assert.ok(!verboden(state));
    assert.doesNotMatch(JSON.stringify(state), /MAG-NIET-MEE|\{\{opdrachtgever\}\}|\[INVULLEN/);
    assert.deepEqual(vragen.map((q) => [q.id, q.type]), [['toetsbaar', 'noul'], ['maas', 'noul'], ['uitsluiting', 'noul'], ['relevant', 'noul']]);
    for (const [i, q] of vragen.entries()) assert.deepEqual({ id: q.id, vraag: q.vraag, criteria: q.criteria }, CLAUSULE_VRAGEN[i]);
  }
  const tekstVan = (id) => clausuleTekst(m, clausule(m, id)).join('\n');
  assert.match(tekstVan('aansprakelijkheid'), /\[nog in te vullen: afwijking of "geen"\]/);
  assert.match(tekstVan('beschikbaarheid'), /ten minste 99,5% per maand/);
  assert.match(m.clausules.map((c) => clausuleTekst(m, c).join(' ')).join(' '), /Gemeente Voorbeeldstad/);
});

test('meer open plekken in één lid worden allemaal goed vervangen, ook zonder label', () => {
  const lid = '{{opdrachtgever}} wil [INVULLEN: aantal] uur en [INVULLEN] dagen.';
  const plek = (stuk, extra) => ({ lid: 0, start: lid.indexOf(stuk), eind: lid.indexOf(stuk) + stuk.length, ...extra });
  const c = { tekst: [lid], openPlekken: [plek('[INVULLEN: aantal]', { label: 'aantal', waarde: '4' }), plek('[INVULLEN]', { label: '', waarde: null })] };
  assert.deepEqual(clausuleTekst({ casus: { organisatie: 'Gemeente $& Test' } }, c), ['1. Gemeente $& Test wil 4 uur en [nog in te vullen: waarde] dagen.']);
});

test('elke vlag bij zijn drempel: precies op 0,5 en net eronder', () => {
  const codes = (k) => bepaalClausuleVlaggen({ ...RUSTIG, ...k }).map((x) => x.code);
  assert.deepEqual(codes({}), []);
  assert.deepEqual(codes({ toetsbaar: DREMPEL_TOETSBAAR }), []);
  assert.deepEqual(codes({ toetsbaar: 0.49 }), ['niet-toetsbaar']);
  assert.deepEqual(codes({ maas: DREMPEL_MAAS }), ['maas']);
  assert.deepEqual(codes({ maas: 0.49 }), []);
  assert.deepEqual(codes({ uitsluiting: DREMPEL_UITSLUITING }), ['uitsluiting']);
  assert.deepEqual(codes({ uitsluiting: 0.49 }), []);
  assert.deepEqual(codes({ relevant: DREMPEL_RELEVANT }), []);
  assert.deepEqual(codes({ relevant: 0.49 }), ['mogelijk-niet-relevant']);
  // een kans net onder de drempel heet niet "0,50"
  assert.match(bepaalClausuleVlaggen({ ...RUSTIG, toetsbaar: 0.498 })[0].uitleg, /0,498/);
});

test('de live-proef op de demo: aansprakelijkheid en Europese jurisdictie worden gevlagd, beschikbaarheid niet', async () => {
  const m = basis();
  const live = {
    [clausule(m, 'aansprakelijkheid').titel]: { toetsbaar: 0.37, maas: 0.74, uitsluiting: 0.03, relevant: 0.71 },
    [clausule(m, 'europese-jurisdictie-uitsluiting').titel]: { uitsluiting: 0.76, relevant: 0.39 },
    [clausule(m, 'jurisdictie-3').titel]: { uitsluiting: 0.88 },
    [clausule(m, 'beschikbaarheid').titel]: { toetsbaar: 0.94, maas: 0.26 },
  };
  const { meetbaar } = await voegClausuleMetisToe(m, { provider: nep({ kansenVan: (t) => live[t] ?? RUSTIG }), nu: klok });
  const a = clausule(meetbaar, 'aansprakelijkheid');
  assert.deepEqual(a.metis, { toetsbaar: 0.37, maas: 0.74, uitsluiting: 0.03, relevant: 0.71 });
  assert.equal(a.signalen.bron, 'metis');
  assert.equal(a.signalen.model, 'metis');
  assert.deepEqual(a.signalen.vlaggen.map((x) => [x.code, x.kans]), [['niet-toetsbaar', 0.37], ['maas', 0.74]]);
  assert.match(a.signalen.vlaggen[0].uitleg, /0,37/);
  const e = clausule(meetbaar, 'europese-jurisdictie-uitsluiting').signalen.vlaggen;
  assert.deepEqual(e.map((x) => x.code), ['uitsluiting', 'mogelijk-niet-relevant']);
  assert.ok(e[0].uitleg.startsWith('Metis: deze clausule kan leveranciers uitsluiten op herkomst. Controleer of de eis gekoppeld is aan een benoemd risico en proportioneel is.'));
  assert.ok(e[1].uitleg.startsWith('Octavians vaste selectie koos deze clausule; Metis twijfelt of ze bij deze opdracht hoort. De regel beslist; bespreek het.'));
  assert.deepEqual(clausule(meetbaar, 'jurisdictie-3').signalen.vlaggen.map((x) => x.code), ['uitsluiting']);
  assert.deepEqual(clausule(meetbaar, 'beschikbaarheid').signalen.vlaggen, []);
  assert.equal(meetbaar.metisClausules.gevlagd, 3);
  assert.deepEqual(meetbaar.metisClausules.perVlag, { 'niet-toetsbaar': 1, maas: 1, uitsluiting: 2, 'mogelijk-niet-relevant': 1 });
  const stap = meetbaar.log.find((s) => isClausuleStap(s) && s.onderwerp === 'aansprakelijkheid');
  assert.equal(stap.uitkomst, 'toetsbaar 0,37; maas 0,74; uitsluiting 0,03; relevant 0,71. Vlag: niet-toetsbaar, maas. De selectie en de tekst blijven gelijk.');
  assert.equal(stap.model, 'metis');
});

test('kansen worden op drie decimalen afgerond en de vlag volgt het afgeronde getal', async () => {
  const { meetbaar } = await voegClausuleMetisToe(basis(), { provider: nep({ kansenVan: () => ({ maas: 0.49999, toetsbaar: 0.123456 }) }), nu: klok, max: 1 });
  assert.equal(meetbaar.clausules[0].metis.maas, 0.5);
  assert.equal(meetbaar.clausules[0].metis.toetsbaar, 0.123);
  assert.deepEqual(meetbaar.clausules[0].signalen.vlaggen.map((x) => x.code), ['niet-toetsbaar', 'maas']);
});

test('in stukken met max: voortgang, tellers tellen op, en daarna gebeurt er niets meer', async () => {
  const p = nep();
  const een = await voegClausuleMetisToe(basis(), { provider: p, nu: klok, max: 40 });
  assert.deepEqual(een.voortgang, { gedaan: 40, totaal: 46, klaar: false });
  assert.deepEqual(een.meetbaar.metisClausules.voortgang, een.voortgang);
  assert.equal(een.meetbaar.clausules.filter((c) => c.signalen).length, 40);
  const twee = await voegClausuleMetisToe(een.meetbaar, { provider: p, nu: klok, max: 40 });
  assert.deepEqual(twee.voortgang, { gedaan: 46, totaal: 46, klaar: true });
  assert.equal(p.verzoeken.length, 46, 'geen clausule twee keer');
  const mc = twee.meetbaar.metisClausules;
  assert.deepEqual([mc.aanroepen, mc.invoerTokens, mc.gesignaleerd, mc.perAanroep.length], [46, 36800, 46, 46]);
  assert.ok(Math.abs(mc.energieWh - 46 * 0.005) < 1e-9);
  assert.deepEqual(twee.meetbaar.log.filter(isClausuleStap).map((s) => s.onderwerp), twee.meetbaar.clausules.map((c) => c.id));
  const drie = await voegClausuleMetisToe(twee.meetbaar, { provider: p, nu: klok, max: 40 });
  assert.deepEqual(drie.meetbaar, twee.meetbaar);
  assert.deepEqual(drie.voortgang, twee.voortgang);
  assert.equal(p.verzoeken.length, 46);
});

test('hoogstens 4 aanroepen tegelijk', async () => {
  const p = nep({ wacht: true });
  await voegClausuleMetisToe(basis(), { provider: p, nu: klok });
  assert.equal(p.meesteTegelijk, 4);
});

test('een fout bij één clausule: die is niet-gedraaid met reden en zonder kansen, de rest gaat door', async () => {
  const titel = clausule(basis(), 'beschikbaarheid').titel;
  const p = nep({ faalBij: (s) => s.clausule.titel === titel });
  const { meetbaar, voortgang, spoor } = await voegClausuleMetisToe(basis(), { provider: p, nu: klok, spoor: true });
  const c = clausule(meetbaar, 'beschikbaarheid');
  assert.equal(c.metis, undefined);
  assert.equal(c.signalen.bron, 'niet-gedraaid');
  assert.deepEqual(c.signalen.vlaggen, []);
  assert.match(c.signalen.reden, /Metis-aanroep mislukt: 503/);
  assert.deepEqual(voortgang, { gedaan: 46, totaal: 46, klaar: true }, 'een mislukte clausule telt als gedaan');
  assert.deepEqual([meetbaar.metisClausules.fouten, meetbaar.metisClausules.gesignaleerd], [1, 45]);
  assert.match(meetbaar.log.find((s) => isClausuleStap(s) && s.onderwerp === c.id).uitkomst, /^niet-gedraaid/);
  assert.equal(spoor.find((s) => s.clausuleId === c.id).antwoorden, null);
});

test('een onvolledig antwoord van Metis telt als fout', async () => {
  const p = nep();
  const echt = p.beslis;
  p.beslis = async (v) => {
    const r = await echt(v);
    return { ...r, antwoorden: r.antwoorden.slice(0, 3) };
  };
  const { meetbaar } = await voegClausuleMetisToe(basis(), { provider: p, nu: klok, max: 1 });
  assert.equal(meetbaar.clausules[0].metis, undefined);
  assert.match(meetbaar.clausules[0].signalen.reden, /geen kans op relevant/);
});

test('zonder provider of zonder beslis: beschikbaar false met reden, verder verandert er niets', async () => {
  for (const provider of [null, { naam: 'x', beschikbaar: false, reden: 'Geen sleutel.' }, { naam: 'x', beschikbaar: true }]) {
    const invoer = basis();
    const { meetbaar, voortgang } = await voegClausuleMetisToe(invoer, { provider, nu: klok });
    assert.equal(meetbaar.metisClausules.beschikbaar, false);
    assert.ok(meetbaar.metisClausules.reden);
    assert.equal(meetbaar.metisClausules.aanroepen, 0);
    assert.deepEqual(voortgang, { gedaan: 0, totaal: 46, klaar: false });
    assert.deepEqual(zonderClausuleronde(meetbaar), invoer);
    assert.ok(meetbaar.clausules.every((c) => !c.signalen && !c.metis));
    assert.equal(meetbaar.log.length, invoer.log.length);
    // een latere ronde met provider doet alles alsnog
    const later = await voegClausuleMetisToe(meetbaar, { provider: nep(), nu: klok });
    assert.equal(later.meetbaar.metisClausules.beschikbaar, true);
    assert.equal(later.meetbaar.metisClausules.reden, undefined);
    assert.equal(later.meetbaar.metisClausules.gesignaleerd, 46);
  }
});

test('zonder provider wist opnieuw niets', async () => {
  const { meetbaar: klaar } = await voegClausuleMetisToe(basis(), { provider: nep(), nu: klok });
  const { meetbaar } = await voegClausuleMetisToe(klaar, { provider: null, nu: klok, opnieuw: true });
  assert.deepEqual(meetbaar.clausules, klaar.clausules);
  assert.deepEqual(meetbaar.log, klaar.log);
  assert.equal(meetbaar.metisClausules.aanroepen, 46);
  assert.equal(meetbaar.metisClausules.beschikbaar, false);
});

test('opnieuw wist alle oude uitkomsten, tellers en logstappen', async () => {
  const titel = clausule(basis(), 'beschikbaarheid').titel;
  const { meetbaar: eerste } = await voegClausuleMetisToe(basis(), { provider: nep({ faalBij: (s) => s.clausule.titel === titel }), nu: klok });
  const { meetbaar: tweede, voortgang } = await voegClausuleMetisToe(eerste, { provider: nep({ kansenVan: () => ({ maas: 0.6 }) }), nu: klok, max: 40, opnieuw: true });
  assert.deepEqual(voortgang, { gedaan: 40, totaal: 46, klaar: false });
  assert.deepEqual([tweede.metisClausules.aanroepen, tweede.metisClausules.fouten], [40, 0]);
  assert.equal(tweede.log.filter(isClausuleStap).length, 40);
  assert.ok(tweede.clausules.slice(40).every((c) => !c.metis && !c.signalen));
  assert.equal(clausule(tweede, 'beschikbaarheid').metis.maas, 0.6);
  assert.deepEqual(zonderClausuleronde(tweede), zonderClausuleronde(eerste));
});

test('samen met voegMetisToe: geen van beide rondes wist de velden of logstappen van de ander', async () => {
  const waardeStap = (s) => (s.wie === 'metis' && s.actie === 'kans') || s.actie === 'volgorde-beoordelen';
  const veldenWaarden = (m) => ({ metis: m.metis, volgorde: m.beoordelingsvolgorde, voorstellen: m.voorstellen, stappen: m.log.filter(waardeStap).length });
  const veldenClausules = (m) => ({ ronde: m.metisClausules, clausules: m.clausules, stappen: m.log.filter(isClausuleStap) });
  const p = () => ({
    naam: 'greenpt', beschikbaar: true, signaalModel: 'metis',
    async beslis({ vragen }) { return { antwoorden: vragen.map((q) => ({ id: q.id, kans: 0.6 })), model: 'metis', impact: null }; },
  });
  const waarden = async (m) => (await voegMetisToe(m, { provider: p(), nu: klok })).meetbaar;
  const clausules = async (m, extra = {}) => (await voegClausuleMetisToe(m, { provider: p(), nu: klok, ...extra })).meetbaar;

  const eerstClausules = await clausules(basis());
  const daarnaWaarden = await waarden(eerstClausules);
  assert.deepEqual(veldenClausules(daarnaWaarden), veldenClausules(eerstClausules));
  assert.ok(veldenWaarden(daarnaWaarden).stappen > 0);

  const eerstWaarden = await waarden(basis());
  const daarnaClausules = await clausules(eerstWaarden);
  assert.deepEqual(veldenWaarden(daarnaClausules), veldenWaarden(eerstWaarden));
  const nogEens = await clausules(daarnaClausules, { opnieuw: true });
  assert.deepEqual(veldenWaarden(nogEens), veldenWaarden(eerstWaarden));
  assert.equal(nogEens.log.filter(isClausuleStap).length, 46);
  assert.equal(new Set(nogEens.log.map((s) => s.nr)).size, nogEens.log.length);
});

test('de mockprovider is deterministisch en heet "mock"', async () => {
  const a = await voegClausuleMetisToe(basis(), { provider: maakMockProvider(), nu: klok });
  const b = await voegClausuleMetisToe(basis(), { provider: maakMockProvider(), nu: klok });
  assert.deepEqual(a.meetbaar, b.meetbaar);
  assert.ok(a.meetbaar.clausules.every((c) => c.signalen.bron === 'mock' && typeof c.metis.toetsbaar === 'number'));
});

test('spoor legt elke aanroep vast met clausuleId, state, vragen en antwoorden', async () => {
  const p = nep({ wacht: true });
  const { meetbaar, spoor } = await voegClausuleMetisToe(basis(), { provider: p, nu: klok, spoor: true });
  assert.deepEqual(spoor.map((s) => s.clausuleId), meetbaar.clausules.map((c) => c.id));
  assert.ok(spoor.every((s) => s.state.clausule && s.vragen.length === 4 && s.antwoorden.length === 4));
  assert.equal((await voegClausuleMetisToe(basis(), { provider: p, nu: klok })).spoor, null);
});

test('PvE: de JSON heeft metis en metisVlaggen per clausule; Markdown en CSV niet', async () => {
  const titel = clausule(basis(), 'beschikbaarheid').titel;
  const p = nep({ kansenVan: () => ({ maas: 0.74 }), faalBij: (s) => s.clausule.titel === titel });
  const { meetbaar } = await voegClausuleMetisToe(basis(), { provider: p, nu: klok });
  const json = JSON.parse(meetbaarPve(meetbaar, 'json').inhoud);
  const a = clausule(json, 'aansprakelijkheid');
  assert.deepEqual(a.metis, { toetsbaar: 0.9, maas: 0.74, uitsluiting: 0.1, relevant: 0.9 });
  assert.deepEqual(a.metisVlaggen, clausule(meetbaar, 'aansprakelijkheid').signalen.vlaggen);
  const mislukt = clausule(json, 'beschikbaarheid');
  assert.ok(!('metis' in mislukt) && !('metisVlaggen' in mislukt), 'zonder kansen geen lege vlaggenlijst');
  // de documenten voor inschrijvers zijn precies gelijk aan die zonder clausuleronde
  for (const formaat of ['md', 'csv']) {
    assert.equal(meetbaarPve(meetbaar, formaat).inhoud, meetbaarPve(basis(), formaat).inhoud, formaat);
  }
});
