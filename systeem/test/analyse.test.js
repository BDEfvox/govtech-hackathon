import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakAnalyse, voerAiStapUit, heranalyseer, maakSamenvatting, InvoerFout, AiNietBeschikbaar, AI_SIGNALEN_PER_STAP, AI_VERIFICATIE_BATCH } from '../src/analyse.js';
import { zoekExtra } from '../src/ai/extra.js';
import { laadSite } from '../src/node/laad-site.js';
import { siteStaat } from '../src/regels-sjabloon.js';
import { laadCorpus } from '../src/bronnen.js';
import * as bronnen from '../src/bronnen.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const heeft = (p) => fs.existsSync(path.join(SYSTEEM, p));
const leesJson = (p) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, p), 'utf8'));
const casus = (n) => leesJson(`casussen/${n}.json`);
const KLAAR = heeft('data/corpus.json') && heeft('data/catalogus-vng.json') && heeft('data/kandidaat-passages.json');
const skip = !KLAAR && 'data/corpus.json, catalogus-vng.json of kandidaat-passages.json ontbreekt';

let teller = 0;
function maakDeps(extra = {}) {
  return {
    site: laadSite(),
    corpus: KLAAR ? laadCorpus(leesJson('data/corpus.json')) : null,
    catalogusVng: KLAAR ? leesJson('data/catalogus-vng.json') : null,
    kandidaatPassages: KLAAR ? leesJson('data/kandidaat-passages.json') : {},
    provider: null,
    nu: () => new Date('2026-12-09T16:00:00.000Z'),
    id: () => `an_test${++teller}`,
    ...extra,
  };
}

// ---------- zonder AI (echte data, geen provider) ----------

test('Hilversum zonder provider: elke kandidaat is voorgesteld of weggelaten, geen svb, status klaar-zonder-ai', { skip }, async () => {
  const deps = maakDeps();
  const invoer = casus('hilversum-esb');
  let a = maakAnalyse(invoer, deps);
  assert.equal(a.status, 'regels-klaar');
  const s = a.samenvatting;
  assert.equal(s.kandidaten, 59 + 135);
  assert.equal(s.voorgesteld + s.weggelaten, s.kandidaten);
  const vngIds = new Set(a.suggesties.filter((x) => x.catalogus === 'vng-cloud').map((x) => x.id));
  const nietLetterlijk = deps.catalogusVng.eisen.filter((e) => vngIds.has(`vng:${e.id}`) && !e.controle.uitleg.gevonden).length;
  assert.equal(s.geenBron, nietLetterlijk, 'geenBron = VNG-eisen waarvan de toelichting niet letterlijk in de bron staat');
  assert.equal(s.onderbouwdMetCitaat, 0, 'voor de AI-stap is er niets onderbouwd met een citaat');
  assert.equal(s.letterlijkInBron >= vngIds.size - nietLetterlijk, true);

  // elke catalogus-kandidaat staat in suggesties of weggelaten, met niet-lege reden
  const alleIds = [...deps.catalogusVng.eisen.map((e) => `vng:${e.id}`), ...deps.site.artikelen.map((x) => `sjabloon:${x.id}`)];
  const sug = new Map(a.suggesties.map((x) => [x.id, x]));
  const weg = new Map(a.weggelaten.map((x) => [x.kandidaatId, x]));
  for (const id of alleIds) {
    assert.ok(sug.has(id) !== weg.has(id), `${id} moet in precies één lijst staan`);
    assert.ok((sug.get(id)?.reden ?? weg.get(id)?.reden ?? '').length > 5, `${id} heeft geen reden`);
  }
  assert.equal(sug.size + weg.size, alleIds.length);

  a = await voerAiStapUit(a, deps, { alles: true });
  assert.equal(a.status, 'klaar-zonder-ai');
  assert.equal(a.ai.beschikbaar, false);
  assert.match(a.ai.reden, /provider|niet beschikbaar|niet gedraaid/i);
  const aiStappen = a.log.filter((x) => /^niet gedraaid: /.test(x.uitkomst));
  assert.deepEqual(aiStappen.map((x) => x.actie), ['verificatie', 'extra', 'signalen']);
  assert.equal(a.voortgang.stap, 'klaar');
  assert.equal(a.ai.impact.aanroepen, 0);

  const tekst = JSON.stringify(a);
  assert.equal(tekst.toLowerCase().includes('svb'), false, 'geen svb-velden in de uitvoer');
  assert.ok(a.boom && a.boom.kinderen.length > 0);
  // eerlijkheid: niets is door AI gecontroleerd
  assert.equal(a.suggesties.filter((x) => x.bron.gevondenDoor === 'chat-llm').length, 0);
  assert.ok(a.suggesties.every((x) => x.signalen.bron === 'niet-gedraaid'));
});

test('Hilversum: WET-citaten staan letterlijk in de bron en uitkomsten kloppen', { skip }, () => {
  const deps = maakDeps();
  const a = maakAnalyse(casus('hilversum-esb'), deps);
  assert.ok(a.wet.length >= 10);
  for (const w of a.wet) {
    assert.equal(bronnen.vindCitaat(deps.corpus, w.bron.citaat, { bronId: w.bron.bronId }).gevonden, true, `${w.id}`);
    assert.ok(w.bron.url, w.id);
  }
  assert.match(a.wet.find((w) => w.id === 'aw-1.10-1').uitkomst, /€ 790\.000 ligt boven de Europese drempel voor decentrale overheden \(€ 216\.000\)/);
  assert.ok(a.wet.some((w) => w.id === 'gibit'));
});

test('alle vier de casussen draaien en tonen verschillende selecties', { skip }, () => {
  const deps = maakDeps();
  const uit = {};
  for (const n of ['hilversum-esb', 'amsterdam-hent', 'zaaksysteem-saas', 'kleine-module']) {
    const inv = casus(n);
    assert.ok(typeof inv.toelichting === 'string' && inv.toelichting.length > 50, `${n}: toelichting ontbreekt`);
    const a = maakAnalyse(inv, deps);
    assert.equal(a.samenvatting.kandidaten, 194, n);
    uit[n] = a;
  }
  assert.ok(uit['kleine-module'].samenvatting.voorgesteld < uit['zaaksysteem-saas'].samenvatting.voorgesteld);
  assert.ok(uit['kleine-module'].suggesties.some((s) => s.controles.some((c) => c.code === 'proportionaliteit')), 'kleine module: proportionaliteitswaarschuwing');
  assert.ok(uit['amsterdam-hent'].suggesties.some((s) => s.id === 'vng:P01'), 'hosting gebruikt PaaS/IaaS-eisen');
  assert.ok(!uit['zaaksysteem-saas'].suggesties.some((s) => s.id === 'vng:P01'));
});

test('site-data en beide sjabloonresultaten bevatten geen SVB- of ATLAS-materiaal', () => {
  const site = laadSite();
  function controleer(waarde, pad) {
    if (typeof waarde === 'string') assert.doesNotMatch(waarde, /SVB-maatregel|ATLAS/i, pad);
    if (waarde && typeof waarde === 'object') {
      for (const [sleutel, deel] of Object.entries(waarde)) {
        const volgendPad = `${pad}.${sleutel}`;
        assert.doesNotMatch(sleutel, /svb|atlas|maatregelen/i, volgendPad);
        controleer(deel, volgendPad);
      }
    }
  }
  assert.deepEqual(Object.keys(site.sjabloon).sort(), ['afgevallen', 'eisen']);
  controleer(site, 'site');
  for (const naam of ['hilversum-esb', 'amsterdam-hent', 'zaaksysteem-saas', 'kleine-module']) {
    const { state, compartiment } = siteStaat(casus(naam), site);
    controleer(site.sjabloon.eisen(state, compartiment), `${naam}.eisen`);
    controleer(site.sjabloon.afgevallen(state, compartiment), `${naam}.afgevallen`);
  }
});

test('ongeldige invoer geeft InvoerFout met Nederlandse meldingen', () => {
  assert.throws(() => maakAnalyse({ naam: 'x' }, maakDeps()), (e) => e instanceof InvoerFout && e.fouten.length >= 3 && /verplicht/.test(e.message));
});

// ---------- met nep-AI ----------

const bronObject = (id) => ({ bronId: 'gibit-2025', titel: 'GIBIT 2025', versie: 'v', url: 'u', opgehaald: '2026-12-09', plaats: 'art. 29', passageId: 'gibit-2025#1', citaat: `citaat voor ${id} ${'x'.repeat(30)}`, verificatie: 'onderbouwd-met-citaat', gevondenDoor: 'chat-llm' });

function maakNepAi(opties = {}) {
  const tel = { verifieer: [], zoekExtra: 0, signaleer: [], feedback: [] };
  return {
    tel,
    ai: {
      async verifieer(kandidaten, o) {
        tel.verifieer.push(kandidaten.map((k) => k.id));
        tel.feedback.push(o.feedback ?? null);
        assert.ok(kandidaten.length <= 8);
        o.log({ wie: 'Chat-LLM', actie: 'verificatie', kandidaatId: null, uitkomst: 'batch', model: 'nep-chat', impact: { energieWh: 0.5, co2Gram: 0.1 } });
        return kandidaten.map((k, i) => (i % 2 === 0
          ? { kandidaatId: k.id, bron: bronObject(k.id), uitleg: `Uitleg ${k.id}`, steunt: 'ja' }
          : { kandidaatId: k.id, bron: null, uitleg: null, steunt: 'nee', verworpen: 'citaat niet letterlijk gevonden' }));
      },
      async zoekExtra(invoer, bestaand, o) {
        tel.zoekExtra++;
        assert.ok(bestaand.length > 0);
        o.log({ wie: 'Chat-LLM', actie: 'extra-voorstellen', kandidaatId: null, uitkomst: '1 voorstel', model: 'nep-chat', impact: { energieWh: 1, co2Gram: 0.2 } });
        return {
          voorstellen: [{
            id: 'ai:abc123', stroom: 'ai', catalogus: 'ai', titel: 'Sleutelbeheer door de gemeente', tekst: 'De gemeente beheert de sleutels voor Microsoft Azure opslag.', soort: 'knock-out eis',
            bewijs: { wat: 'Architectuurdocument', sterkte: 3, moment: 'bij inschrijving' }, aanleiding: ['FUNC'], reden: 'Voorstel', bron: bronObject('ai'), uitleg: null,
            signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] }, controles: [], beoordeling: { status: 'open', door: null, op: null, toelichting: null, geschiedenis: [] }, volgorde: null,
          }],
          verworpen: [{ titel: 'Verzonnen eis', citaat: 'bestaat niet', reden: 'citaat niet letterlijk gevonden' }],
        };
      },
      async signaleer(suggesties, invoer, o) {
        tel.signaleer.push(suggesties.length);
        assert.ok(suggesties.length <= (opties.maxSignalen ?? AI_SIGNALEN_PER_STAP));
        o.log({ wie: 'Metis', actie: 'signalen', kandidaatId: null, uitkomst: 'gesignaleerd', model: 'nep-metis', impact: { energieWh: 0.25, co2Gram: 0.05 } });
        const kaart = new Map();
        suggesties.forEach((s, i) => kaart.set(s.id, {
          bron: opties.signaalBron ?? 'metis',
          relevantie: s.id === 'ai:abc123' ? 0.1 : 0.9,
          bronSteunt: s.id === 'vng:G01' ? 0.2 : 0.8,
          vlaggen: s.id === 'vng:G05' ? [{ code: 'merk', vraag: 'noemt dit een merk?', kans: 0.9 }] : [],
        }));
        return kaart;
      },
    },
  };
}
const nepProvider = { naam: 'nep', beschikbaar: true, chatModel: 'nep-chat', signaalModel: 'nep-metis' };

test('AI-stappen lopen in stukken: eerst verificatie (max 5 aanroepen), dan extra, dan signalen (max AI_SIGNALEN_PER_STAP)', { skip }, async () => {
  const { ai, tel } = maakNepAi();
  const deps = maakDeps({ provider: nepProvider, ai });
  let a = maakAnalyse(casus('hilversum-esb'), deps);
  assert.equal(a.voortgang.stap, 'verificatie');
  const nodig = a.samenvatting.nietGecontroleerd;
  assert.equal(a.voortgang.totaal, nodig);
  assert.equal(nodig, 59);
  const voor = JSON.stringify(a);

  const a1 = await voerAiStapUit(a, deps);
  assert.equal(JSON.stringify(a), voor, 'invoer niet gewijzigd (pure functie)');
  assert.equal(a1.status, 'ai-bezig');
  assert.equal(tel.verifieer.length, 5);
  assert.equal(a1.voortgang.stap, 'verificatie');
  assert.equal(a1.voortgang.gedaan, 40);
  assert.equal(a1.samenvatting.nietGecontroleerd, 19);

  const a2 = await voerAiStapUit(a1, deps);
  assert.equal(tel.verifieer.length, 8);
  assert.equal(a2.voortgang.stap, 'extra');
  assert.equal(a2.samenvatting.nietGecontroleerd, 0);
  assert.equal(a2.samenvatting.onderbouwdMetCitaat + a2.samenvatting.geenBron > 40, true);

  const a3 = await voerAiStapUit(a2, deps);
  assert.equal(tel.zoekExtra, 1);
  assert.equal(a3.voortgang.stap, 'signalen');
  assert.equal(a3.samenvatting.aiVoorstellen, 1);
  assert.equal(a3.samenvatting.aiVerworpen, 1);
  const ai1 = a3.suggesties.find((s) => s.id === 'ai:abc123');
  assert.ok(ai1.controles.some((c) => c.code === 'merk'), 'AI-voorstellen krijgen dezelfde WET-controles');

  let a4 = a3; let stappen = 0;
  while (a4.status !== 'klaar') { a4 = await voerAiStapUit(a4, deps); if (++stappen > 20) assert.fail('loopt niet af'); }
  assert.equal(a4.voortgang.stap, 'klaar');
  assert.ok(tel.signaleer.every((n) => n <= AI_SIGNALEN_PER_STAP));
  assert.equal(tel.signaleer.reduce((x, y) => x + y, 0), a4.suggesties.length);
  assert.ok(a4.suggesties.every((s) => s.signalen.bron === 'metis'));

  // impact is opgeteld uit de stappen
  const stapImpact = a4.log.filter((s) => s.impact);
  assert.equal(a4.ai.impact.aanroepen, stapImpact.length);
  assert.ok(Math.abs(a4.ai.impact.energieWh - stapImpact.reduce((x, s) => x + s.impact.energieWh, 0)) < 1e-9);
  assert.equal(a4.ai.beschikbaar, true);
  assert.equal(a4.ai.chatModel, 'nep-chat');
  assert.deepEqual(a4.ai.fouten, { verificatie: 0, extra: 0, signalen: 0 });

  // volgorde: gevlagd en minst zeker eerst; elke volgorde uniek 1..n
  const volgorde = a4.suggesties.map((s) => s.volgorde).sort((x, y) => x - y);
  assert.deepEqual(volgorde, a4.suggesties.map((_, i) => i + 1));
  const eerste = a4.suggesties.find((s) => s.volgorde === 1);
  assert.equal(eerste.id, 'vng:G05', 'de gevlagde eis komt eerst');
  assert.equal(a4.suggesties.find((s) => s.volgorde === 2).id, 'ai:abc123', 'daarna de minst zekere (relevantie 0.1)');
  assert.equal(a4.suggesties.find((s) => s.volgorde === 3).id, 'vng:G01');

  // verificatie is toegepast
  const met = a4.suggesties.filter((s) => s.bron.gevondenDoor === 'chat-llm' && s.stroom === 'regel');
  assert.ok(met.length > 15);
  assert.ok(met.every((s) => s.uitleg && s.bron.verificatie === 'onderbouwd-met-citaat' && s.bron.bronHint !== undefined));
  const zonder = a4.suggesties.filter((s) => s.bron.verificatie === 'geen-bron-gevonden' && s.catalogus === 'sjabloon');
  assert.ok(zonder.length > 10 && zonder.every((s) => s.bron.reden && s.bron.citaat === null));
  assert.equal(a4.boom.kinderen.length > 0, true);
  // nogmaals aanroepen na klaar verandert niets
  assert.deepEqual(await voerAiStapUit(a4, deps), a4);
});

test('alles: true draait alle fasen in één aanroep', { skip }, async () => {
  const { ai, tel } = maakNepAi({ maxSignalen: 1000 });
  const deps = maakDeps({ provider: nepProvider, ai });
  const a = await voerAiStapUit(maakAnalyse(casus('zaaksysteem-saas'), deps), deps, { alles: true });
  assert.equal(a.status, 'klaar');
  assert.equal(tel.zoekExtra, 1);
  assert.equal(tel.signaleer.length, 1);
  assert.equal(a.samenvatting.nietGecontroleerd, 0);
});

test('Metis beslist niets: de volgorde verandert, de lijst niet', { skip }, async () => {
  const { ai } = maakNepAi({ maxSignalen: 1000 });
  const deps = maakDeps({ provider: nepProvider, ai });
  const voor = maakAnalyse(casus('zaaksysteem-saas'), deps);
  const na = await voerAiStapUit(voor, deps, { alles: true });
  const ids = (x) => x.suggesties.filter((s) => s.stroom === 'regel').map((s) => s.id);
  assert.deepEqual(ids(na), ids(voor));
  assert.deepEqual(na.weggelaten, voor.weggelaten);
});

test('mock-signalen zetten gevlagde en onzekere suggesties vooraan', { skip }, async () => {
  const { ai } = maakNepAi({ maxSignalen: 1000, signaalBron: 'mock' });
  const deps = maakDeps({ provider: nepProvider, ai });
  const a = await voerAiStapUit(maakAnalyse(casus('zaaksysteem-saas'), deps), deps, { alles: true });
  assert.deepEqual([...a.suggesties].sort((a, b) => a.volgorde - b.volgorde).slice(0, 2).map((s) => s.id), ['vng:G05', 'ai:abc123']);
});

test('mislukte AI-aanroepen worden per stuk geteld en blokkeren niets', { skip }, async () => {
  const { ai } = maakNepAi();
  ai.verifieer = async () => { throw new Error('time-out'); };
  ai.zoekExtra = async () => { throw new Error('Extra stuk'); };
  ai.signaleer = async () => { throw new Error('Metis stuk'); };
  const deps = maakDeps({ provider: nepProvider, ai });
  const voor = maakAnalyse(casus('hilversum-esb'), deps);
  const a1 = await voerAiStapUit(voor, deps);
  assert.deepEqual(a1.ai.fouten, { verificatie: 5, extra: 0, signalen: 0 });
  const batches = Math.ceil(voor.voortgang.totaal / AI_VERIFICATIE_BATCH);
  const a2 = await voerAiStapUit(a1, deps);
  assert.deepEqual(a2.ai.fouten, { verificatie: batches, extra: 0, signalen: 0 });
  const a3 = await voerAiStapUit(a2, deps);
  assert.deepEqual(a3.ai.fouten, { verificatie: batches, extra: 1, signalen: 0 });
  const a4 = await voerAiStapUit(a3, deps);
  assert.deepEqual(a4.ai.fouten, { verificatie: batches, extra: 1, signalen: AI_SIGNALEN_PER_STAP });
  const a = await voerAiStapUit(a4, deps, { alles: true });
  assert.equal(a.status, 'klaar');
  assert.deepEqual(a.ai.fouten, { verificatie: batches, extra: 1, signalen: a.suggesties.length });
  assert.ok(a.log.some((s) => /niet gedraaid: time-out/.test(s.uitkomst)));
  assert.ok(a.log.some((s) => /niet gedraaid: Metis-aanroep mislukt: Metis stuk/.test(s.uitkomst)));
  assert.equal(a.log.filter((s) => s.actie === 'extra' && /Extra stuk/.test(s.uitkomst)).length, 1);
  assert.equal(a.suggesties.filter((s) => s.catalogus === 'sjabloon').every((s) => s.bron.verificatie === 'niet-gecontroleerd' && /AI-controle mislukt/.test(s.bron.reden)), true);
  assert.ok(a.suggesties.every((s) => s.signalen.bron === 'niet-gedraaid' && s.signalen.reden));
});

test('een ontbrekende verificatie-uitslag en geretourneerde Metis-fouten tellen mee', { skip }, async () => {
  const { ai } = maakNepAi({ maxSignalen: 1000 });
  const verifieer = ai.verifieer;
  const signaleer = ai.signaleer;
  ai.verifieer = async (...args) => (await verifieer(...args)).slice(1);
  ai.signaleer = async (suggesties, ...args) => {
    const kaart = await signaleer(suggesties, ...args);
    kaart.set(suggesties[0].id, { bron: 'niet-gedraaid', reden: 'Aanroep mislukt' });
    kaart.delete(suggesties[1].id);
    return kaart;
  };
  const deps = maakDeps({ provider: nepProvider, ai });
  const voor = maakAnalyse(casus('hilversum-esb'), deps);
  const a = await voerAiStapUit(voor, deps, { alles: true });
  assert.deepEqual(a.ai.fouten, { verificatie: Math.ceil(voor.voortgang.totaal / AI_VERIFICATIE_BATCH), extra: 0, signalen: 2 });
  assert.equal(a.suggesties[1].signalen.reden, 'Metis gaf geen uitslag voor deze eis.');
});

test('een leesfout in zoekExtra levert precies één extra-logregel op, met de modelimpact', { skip }, async () => {
  const { ai } = maakNepAi({ maxSignalen: 1000 });
  ai.zoekExtra = zoekExtra;
  const impact = { energieWh: 0.02, co2Gram: 0.002 };
  const provider = { ...nepProvider, chat: async () => ({ tekst: '{}', model: 'nep-chat', impact }) };
  const deps = maakDeps({ provider, ai });
  const a = await voerAiStapUit(maakAnalyse(casus('hilversum-esb'), deps), deps, { alles: true });
  assert.equal(a.ai.fouten.extra, 1);
  const regels = a.log.filter((s) => s.actie === 'extra-voorstellen' || s.actie === 'extra');
  assert.equal(regels.length, 1);
  assert.equal(regels[0].actie, 'extra-voorstellen');
  assert.match(regels[0].uitkomst, /antwoord niet leesbaar/);
  assert.deepEqual(regels[0].impact, impact);
});

test('provider die niet beschikbaar is: niets aangeroepen, reden van de provider', { skip }, async () => {
  const { ai, tel } = maakNepAi();
  const deps = maakDeps({ provider: { naam: 'greenpt', beschikbaar: false, reden: 'Geen GREENPT_API_KEY ingesteld; AI-stappen niet gedraaid.' }, ai });
  const a = await voerAiStapUit(maakAnalyse(casus('hilversum-esb'), deps), deps);
  assert.equal(a.status, 'klaar-zonder-ai');
  assert.equal(a.ai.beschikbaar, false);
  assert.equal(a.ai.reden, 'Geen GREENPT_API_KEY ingesteld; AI-stappen niet gedraaid.');
  assert.deepEqual(tel.verifieer, []);
  assert.equal(tel.zoekExtra, 0);
  assert.deepEqual(tel.signaleer, []);
});

// ---------- heranalyseer ----------

test('heranalyseer: alleen deze suggestie, met feedback; andere oordelen blijven; oude staat in de geschiedenis', { skip }, async () => {
  const { ai, tel } = maakNepAi({ maxSignalen: 1000 });
  const deps = maakDeps({ provider: nepProvider, ai });
  let a = await voerAiStapUit(maakAnalyse(casus('zaaksysteem-saas'), deps), deps, { alles: true });
  const doel = a.suggesties.find((s) => s.catalogus === 'sjabloon');
  const ander = a.suggesties.filter((s) => s.catalogus === 'sjabloon')[1];
  a.suggesties.find((s) => s.id === doel.id).beoordeling = { status: 'incorrect', door: 'Sanne', op: '2026-12-09T16:10:00.000Z', toelichting: 'Past niet bij dit contract', geschiedenis: [] };
  a.suggesties.find((s) => s.id === ander.id).beoordeling = { status: 'correct', door: 'Sanne', op: '2026-12-09T16:11:00.000Z', toelichting: null, geschiedenis: [] };
  const voor = structuredClone(a);
  const bronVoor = structuredClone(doel.bron);

  const na = await heranalyseer(a, doel.id, 'De bron gaat over een ander onderwerp', deps);
  assert.deepEqual(a, voor, 'invoer niet gewijzigd');
  assert.equal(tel.verifieer.at(-1).length, 1);
  assert.equal(tel.verifieer.at(-1)[0], doel.id);
  assert.equal(tel.feedback.at(-1), 'De bron gaat over een ander onderwerp');
  const s = na.suggesties.find((x) => x.id === doel.id);
  assert.equal(s.beoordeling.status, 'opnieuw-geanalyseerd');
  assert.equal(s.beoordeling.geschiedenis.length, 1);
  assert.equal(s.beoordeling.geschiedenis[0].status, 'incorrect');
  assert.equal(s.beoordeling.geschiedenis[0].door, 'Sanne');
  assert.equal(s.beoordeling.geschiedenis[0].toelichting, 'Past niet bij dit contract');
  assert.equal(s.beoordeling.geschiedenis[0].heranalyseVerzoek, 'De bron gaat over een ander onderwerp');
  assert.deepEqual(s.beoordeling.geschiedenis[0].bron, bronVoor);
  const o = na.suggesties.find((x) => x.id === ander.id);
  assert.equal(o.beoordeling.status, 'correct');
  assert.equal(o.beoordeling.door, 'Sanne');
  for (const t of na.suggesties) if (t.id !== doel.id) assert.deepEqual(t, a.suggesties.find((x) => x.id === t.id), t.id);
  assert.ok(na.log.some((l) => l.wie === 'Ambtenaar' && l.actie === 'opnieuw' && l.kandidaatId === doel.id));
  assert.equal(na.samenvatting.correct, 1);
  assert.equal(na.samenvatting.open >= 1, true);
});

test('heranalyseer zonder AI: AiNietBeschikbaar, er verandert niets', { skip }, async () => {
  const deps = maakDeps();
  const a = maakAnalyse(casus('hilversum-esb'), deps);
  await assert.rejects(() => heranalyseer(a, 'vng:G01', 'x', deps), (e) => e instanceof AiNietBeschikbaar && e.code === 'ai_niet_beschikbaar');
  await assert.rejects(() => heranalyseer(a, 'bestaat-niet', 'x', maakDeps({ provider: nepProvider, ai: maakNepAi().ai })), /Onbekende suggestie/);
});

test('maakAnalyse is deterministisch voor dezelfde invoer en klok', { skip }, () => {
  const mk = () => maakAnalyse(casus('kleine-module'), { ...maakDeps(), id: () => 'an_vast' });
  assert.deepEqual(mk(), mk());
});

test('samenvatting telt beoordelingen mee', { skip }, () => {
  const a = maakAnalyse(casus('kleine-module'), maakDeps());
  a.suggesties[0].beoordeling.status = 'aangepast';
  a.suggesties[1].beoordeling.status = 'incorrect';
  const s = maakSamenvatting(a);
  assert.equal(s.aangepast, 1); assert.equal(s.incorrect, 1);
  assert.equal(s.open, a.suggesties.length - 2);
});
