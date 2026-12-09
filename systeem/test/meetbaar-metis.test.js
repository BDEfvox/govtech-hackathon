import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakMockProvider } from '../src/ai/provider.js';
import { beoordeelVoorstel, maakMeetbaarPve } from '../src/meetbaar.js';
import {
  voegMetisToe, bepaalVlaggen, beoordelingsvolgorde, kandidatenVan, metisVerzoek, plekZinnen,
  METIS_DREMPEL, MARGE_ALTERNATIEF, DREMPEL_SPREIDING, METIS_CRITERIA,
} from '../src/meetbaar-metis.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opname = JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'ui/proef/meetbaar-zaaksysteem-saas.json'), 'utf8'));
// de opname zonder eventuele Metis-velden: de invoer van voegMetisToe
function zonderMetis(m) {
  const k = structuredClone(m);
  delete k.metis;
  delete k.beoordelingsvolgorde;
  k.log = k.log.filter((s) => s.wie !== 'metis' && s.actie !== 'volgorde-beoordelen');
  for (const v of k.voorstellen) {
    delete v.metis;
    delete v.signalen;
    for (const a of v.alternatieven) delete a.metis;
  }
  return k;
}
const basis = () => zonderMetis(opname.meetbaar);
const klok = () => new Date('2026-12-10T09:00:00.000Z');

/** Nepprovider: kans per waarde, plus `duw` voor de kandidaat op plaats 1 (om de volgorde-invloed na te bootsen). */
function nep({ kansVan = () => 0.8, duw = 0, faalBij = null } = {}) {
  const verzoeken = [];
  return {
    naam: 'greenpt',
    beschikbaar: true,
    signaalModel: 'metis',
    verzoeken,
    async beslis({ state, vragen }) {
      verzoeken.push({ state, vragen });
      if (faalBij && faalBij(state)) throw new Error('503 Service temporarily at capacity');
      const antwoorden = vragen.map((q, pos) => {
        const k = state.kandidaten[pos];
        const p = Math.min(1, Math.max(0, kansVan(k.waarde, state.openPlek.grootheid) + (pos === 0 ? duw : 0)));
        return { id: q.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p };
      });
      return { antwoorden, model: 'metis', impact: { energieWh: 0.005, co2Gram: 0.0003, invoerTokens: 500 } };
    },
  };
}

test('voegMetisToe verandert geen waarde, volgorde, zekerheid of selectie (alleen toevoegingen)', async () => {
  const invoer = basis();
  const vastgelegd = structuredClone(invoer);
  const { meetbaar } = await voegMetisToe(invoer, { provider: nep(), nu: klok });
  assert.deepEqual(invoer, vastgelegd, 'de invoer is niet gewijzigd');
  const terug = zonderMetis(meetbaar);
  assert.deepEqual(terug, vastgelegd, 'zonder de Metis-velden is het Meetbaar gelijk aan de invoer');
  for (const v of meetbaar.voorstellen) {
    const oud = vastgelegd.voorstellen.find((x) => x.id === v.id);
    assert.equal(v.waarde, oud.waarde);
    assert.equal(v.zekerheid, oud.zekerheid);
    assert.deepEqual(v.alternatieven.map((a) => a.waarde), oud.alternatieven.map((a) => a.waarde));
  }
});

test('twee aanroepen per grootheid met alternatieven (regelvolgorde en omgekeerd), één zonder', async () => {
  const p = nep();
  const { meetbaar } = await voegMetisToe(basis(), { provider: p, nu: klok });
  const metAlt = meetbaar.voorstellen.filter((v) => kandidatenVan(v).length > 1).length;
  const zonderAlt = meetbaar.voorstellen.filter((v) => kandidatenVan(v).length === 1).length;
  assert.equal(p.verzoeken.length, 2 * metAlt + zonderAlt);
  assert.equal(meetbaar.metis.aanroepen, p.verzoeken.length);
  assert.equal(meetbaar.metis.fouten, 0);
  assert.equal(meetbaar.metis.invoerTokens, 500 * p.verzoeken.length);
  // de omgekeerde ronde zet de laatste kandidaat bovenaan
  const v = meetbaar.voorstellen.find((x) => x.id === 'voorstel:beschikbaarheid');
  const rondes = p.verzoeken.filter((r) => r.state.openPlek.grootheid === v.naam);
  assert.deepEqual(rondes[0].state.kandidaten.map((k) => k.waarde), kandidatenVan(v).map((k) => k.waarde));
  assert.deepEqual(rondes[1].state.kandidaten.map((k) => k.waarde), kandidatenVan(v).map((k) => k.waarde).reverse());
});

test('de kans is het gemiddelde van beide volgordes; een duwtje voor plaats 1 valt weg', async () => {
  const { meetbaar } = await voegMetisToe(basis(), { provider: nep({ kansVan: () => 0.5, duw: 0.4 }), nu: klok });
  const v = meetbaar.voorstellen.find((x) => x.id === 'voorstel:meldtermijn-incident');
  assert.equal(kandidatenVan(v).length, 2);
  for (const k of kandidatenVan(v)) {
    assert.equal(k.metis.kans, 0.7);
    assert.equal(k.metis.spreiding, 0.4);
    assert.equal(k.metis.kansen.length, 2);
  }
  const enkel = meetbaar.voorstellen.find((x) => kandidatenVan(x).length === 1);
  assert.equal(enkel.metis.spreiding, null);
  assert.equal(enkel.metis.kansen.length, 1);
});

test('vlaggen volgens vaste drempels: twijfel, alternatief past beter, wisselvallig', () => {
  const k = (waarde, kans, kansen = [kans, kans]) => ({ waarde, bron: { titel: 'bron' }, metis: { kans, kansen, spreiding: Math.abs(kansen[0] - kansen[1]) } });
  assert.deepEqual(bepaalVlaggen([k('a', 0.9), k('b', 0.6)]), []);
  assert.deepEqual(bepaalVlaggen([k('a', METIS_DREMPEL - 0.01)]).map((x) => x.code), ['past-twijfel']);
  assert.deepEqual(bepaalVlaggen([k('a', METIS_DREMPEL)]).map((x) => x.code), []);
  const beter = bepaalVlaggen([k('a', 0.6), k('b', 0.6 + MARGE_ALTERNATIEF)]);
  assert.deepEqual(beter.map((x) => x.code), ['alternatief-past-beter']);
  assert.equal(beter[0].alternatief, 0);
  assert.deepEqual(bepaalVlaggen([k('a', 0.6), k('b', 0.6 + MARGE_ALTERNATIEF - 0.01)]), [], 'een klein verschil is ruis, geen vlag');
  assert.deepEqual(bepaalVlaggen([k('a', 0.7, [0.7 + DREMPEL_SPREIDING / 2, 0.7 - DREMPEL_SPREIDING / 2])]).map((x) => x.code), ['wisselvallig']);
});

test('Metis haalt de inclusieve marge van 0,25 en spreiding van 0,30 in duizendsten', () => {
  const kandidaat = (kans, metis = {}) => ({ waarde: 'proefwaarde', metis: { kans, ...metis } });
  const bovenste = kandidaat(0.10, { kansen: [0.7, 0.4], spreiding: 0.7 - 0.4 });
  assert.deepEqual(bepaalVlaggen([bovenste, kandidaat(0.35)]).map((v) => v.code), ['past-twijfel', 'alternatief-past-beter', 'wisselvallig']);
  assert.deepEqual(bepaalVlaggen([bovenste, kandidaat(0.349)]).map((v) => v.code), ['past-twijfel', 'wisselvallig']);
});

test('de Data Act-misser wordt gevlagd en komt bovenaan de volgorde van beoordelen', async () => {
  const kansVan = (waarde) => (waarde === 'zeven maanden' ? 0.34 : 0.9);
  const { meetbaar } = await voegMetisToe(basis(), { provider: nep({ kansVan }), nu: klok });
  const v = meetbaar.voorstellen.find((x) => x.id === 'voorstel:overgangsperiode-sanctie');
  assert.equal(v.zekerheid, 95, 'de zekerheid volgens regel blijft 95');
  assert.equal(v.metis.kans, 0.34);
  assert.deepEqual(v.signalen.vlaggen.map((x) => x.code), ['past-twijfel']);
  assert.equal(meetbaar.beoordelingsvolgorde.ids[0], v.id);
  assert.equal(meetbaar.metis.gevlagd, 1);
  const logStap = meetbaar.log.find((s) => s.wie === 'metis' && s.onderwerp === v.id);
  assert.match(logStap.uitkomst, /zeven maanden" 0,34/);
  assert.match(logStap.uitkomst, /Waarde, volgorde en zekerheid blijven gelijk/);
});

test('volgorde van beoordelen: gevlagd, dan laagste kans, dan regeltabel; zonder kans achteraan', () => {
  const v = (id, kans, vlag = false) => ({ id, metis: kans == null ? undefined : { kans }, signalen: { vlaggen: vlag ? [{ code: 'x' }] : [] } });
  assert.deepEqual(beoordelingsvolgorde([v('a', 0.9), v('b', null), v('c', 0.6), v('d', 0.95, true), v('e', 0.6)]), ['d', 'c', 'e', 'a', 'b']);
});

test('een mislukte aanroep maakt dat voorstel niet-gedraaid; de rest gaat door', async () => {
  const faalBij = (state) => state.openPlek.grootheid.startsWith('Hersteltijd');
  const { meetbaar } = await voegMetisToe(basis(), { provider: nep({ faalBij }), nu: klok });
  const v = meetbaar.voorstellen.find((x) => x.id === 'voorstel:hersteltijd');
  assert.equal(v.signalen.bron, 'niet-gedraaid');
  assert.match(v.signalen.reden, /Metis-aanroep mislukt/);
  assert.equal(v.metis, undefined);
  assert.ok(meetbaar.metis.fouten >= 1);
  assert.ok(meetbaar.voorstellen.some((x) => x.signalen.bron === 'metis'));
  const ids = meetbaar.beoordelingsvolgorde.ids;
  const metKans = meetbaar.voorstellen.filter((x) => typeof x.metis?.kans === 'number').map((x) => ids.indexOf(x.id));
  assert.ok(metKans.every((i) => i < ids.indexOf(v.id)), 'een voorstel zonder kans komt na alle voorstellen met een kans');
});

test('zonder Metis (geen beslis of niet beschikbaar) blijft alles staan, met een reden', async () => {
  for (const provider of [{ naam: 'x', beschikbaar: false, reden: 'Geen sleutel.' }, { naam: 'x', beschikbaar: true }, null]) {
    const invoer = basis();
    const { meetbaar } = await voegMetisToe(invoer, { provider, nu: klok });
    assert.equal(meetbaar.metis.beschikbaar, false);
    assert.ok(meetbaar.metis.reden);
    assert.equal(meetbaar.metis.aanroepen, 0);
    assert.ok(meetbaar.voorstellen.every((v) => v.signalen.bron === 'niet-gedraaid' && v.metis === undefined));
    assert.deepEqual(zonderMetis(meetbaar), invoer);
  }
});

test('naar Metis gaan alleen grootheid, zinnen rond de open plek en de kandidaten; nooit svb of ATLAS', async () => {
  const p = nep();
  await voegMetisToe(basis(), { provider: p, nu: klok });
  for (const { state, vragen } of p.verzoeken) {
    assert.deepEqual(Object.keys(state), ['openPlek', 'kandidaten']);
    assert.deepEqual(Object.keys(state.openPlek), ['grootheid', 'eenheid', 'inClausule']);
    for (const k of state.kandidaten) assert.deepEqual(Object.keys(k), ['nr', 'waarde', 'citaat', 'bron']);
    for (const z of state.openPlek.inClausule) assert.match(z.tekst, /\[OPEN PLEK\]/);
    assert.doesNotMatch(JSON.stringify(state), /svb|atlas/i);
    for (const q of vragen) {
      assert.equal(q.type, 'noul');
      assert.deepEqual(q.criteria, METIS_CRITERIA);
    }
  }
});

test('plekZinnen zet [OPEN PLEK] op de plaats van de waarde en neemt hoogstens drie zinnen', () => {
  const m = basis();
  for (const v of m.voorstellen) {
    const z = plekZinnen(m, v);
    assert.ok(z.length >= 1 && z.length <= 3, v.id);
    assert.ok(z.every((x) => x.tekst.includes('[OPEN PLEK]')), v.id);
  }
  const v = m.voorstellen.find((x) => x.id === 'voorstel:overgangsperiode-sanctie');
  assert.match(plekZinnen(m, v)[0].tekst, /overgangsperiode van ten minste \[OPEN PLEK\] maanden/);
  const { state } = metisVerzoek(m, v, kandidatenVan(v), [0]);
  assert.equal(state.kandidaten[0].waarde, 'zeven maanden');
});

test('de Metis-kans gaat mee met de beoordeling en het PvE; een eigen waarde heeft er geen', async () => {
  const kansVan = (waarde, g) => (g.startsWith('Beschikbaarheid') ? { '99,5 procent': 0.88, '98%': 0.51, '99,5%': 0.95 }[waarde] ?? 0.5 : 0.8);
  const { meetbaar } = await voegMetisToe(basis(), { provider: nep({ kansVan }), nu: klok });
  const id = 'voorstel:beschikbaarheid';
  const v = meetbaar.voorstellen.find((x) => x.id === id);
  const gibit = v.alternatieven.findIndex((a) => a.waarde === '98%');
  assert.ok(gibit >= 0);

  const alt = beoordeelVoorstel(meetbaar, id, { oordeel: 'andere-waarde', alternatief: gibit, door: 'test' }, klok);
  assert.equal(alt.voorstellen.find((x) => x.id === id).beoordeling.metisKans, 0.51);
  const plekAlt = maakMeetbaarPve(alt).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id);
  assert.equal(plekAlt.metisKans, 0.51);
  assert.equal(plekAlt.zekerheid, 85);

  const ok = beoordeelVoorstel(meetbaar, id, { oordeel: 'akkoord', door: 'test' }, klok);
  assert.equal(ok.voorstellen.find((x) => x.id === id).beoordeling.metisKans, 0.88);
  assert.equal(maakMeetbaarPve(ok).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id).metisKans, 0.88);

  const eigen = beoordeelVoorstel(meetbaar, id, { oordeel: 'andere-waarde', waarde: '99,9%', reden: 'eigen norm', door: 'test' }, klok);
  assert.equal(eigen.voorstellen.find((x) => x.id === id).beoordeling.metisKans, undefined);
  assert.equal(maakMeetbaarPve(eigen).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id).metisKans, undefined);

  const open = maakMeetbaarPve(meetbaar).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id);
  assert.equal(open.metisKans, 0.88);
});

test('de mockprovider levert deterministische kansen met bron "mock"', async () => {
  const a = await voegMetisToe(basis(), { provider: maakMockProvider({}), nu: klok });
  const b = await voegMetisToe(basis(), { provider: maakMockProvider({}), nu: klok });
  assert.deepEqual(a.meetbaar.voorstellen.map((v) => v.metis?.kans ?? null), b.meetbaar.voorstellen.map((v) => v.metis?.kans ?? null));
  assert.ok(a.meetbaar.voorstellen.filter((v) => v.metis).every((v) => v.signalen.bron === 'mock'));
});

test('spoor legt elke aanroep vast met state, vragen en antwoorden', async () => {
  const p = nep();
  const { spoor } = await voegMetisToe(basis(), { provider: p, nu: klok, spoor: true });
  assert.equal(spoor.length, p.verzoeken.length);
  assert.ok(spoor.every((s) => s.state && s.vragen.length && s.antwoorden.length === s.vragen.length));
  const { spoor: geen } = await voegMetisToe(basis(), { provider: p, nu: klok });
  assert.equal(geen, null);
});

test('een nieuwe ronde vervangt de vorige: geen oude kans naast niet-gedraaid, geen dubbele stappen', async () => {
  const { meetbaar: eerste } = await voegMetisToe(basis(), { provider: nep(), nu: klok });
  const faalBij = (state) => state.openPlek.grootheid.startsWith('Hersteltijd');
  const { meetbaar: tweede } = await voegMetisToe(eerste, { provider: nep({ faalBij, kansVan: () => 0.6 }), nu: klok });
  const v = tweede.voorstellen.find((x) => x.id === 'voorstel:hersteltijd');
  assert.equal(v.signalen.bron, 'niet-gedraaid');
  assert.equal(v.metis, undefined);
  assert.ok(v.alternatieven.every((a) => a.metis === undefined));
  const ander = tweede.voorstellen.find((x) => x.id === 'voorstel:beschikbaarheid');
  assert.equal(ander.metis.kans, 0.6);
  const stappen = (m) => m.log.filter((s) => s.wie === 'metis' || s.actie === 'volgorde-beoordelen').length;
  assert.equal(stappen(tweede), stappen(eerste));
  assert.deepEqual(zonderMetis(tweede), zonderMetis(eerste));
});
