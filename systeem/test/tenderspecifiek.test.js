import test from 'node:test';
import { deepEqual, equal, ok, match, rejects } from 'node:assert/strict';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPT, maakMockProvider, AiFout } from '../src/ai/provider.js';
import { AANBESTEDING_BRONNEN } from '../src/opbouw.js';
import { maakTenderspecifiek, zoekPassages, zinnenVan, MAX_PASSAGES, MAX_PER_BRON, MAX_ZOEKZINNEN, TENDERSPECIFIEK_VRAGEN } from '../src/tenderspecifiek.js';
import { demoRegel, voegDemoOpnameToe } from '../scripts/tenderspecifiek-proef.mjs';
import { lees, laadTestCorpus, klok, maakTestApi, isFout, passagesUit } from './hulp.js';

const corpus = laadTestCorpus();
const clausules = lees('data/clausules.json');
const voorbeeld = () => lees('casussen/tenderspecifiek/zaaksysteem-saas.json');
const PAD = '/api/tenderspecifiek';
const draai = (invoer, provider) => maakTenderspecifiek(invoer, { corpus, bronnen, clausules, provider, nu: klok });
const BEHOEFTE = 'Bij een storing moet de dienst binnen 8 uur weer werken';
const NEGATIEF = ['maas', 'uitsluiting', 'nieuw'];

/** Een letterlijk stuk uit een passage uit de prompt. */
const stuk = (p) => p.tekst.replace(/\s+/g, ' ').trim().slice(0, 90).replace(/\s+\S*$/, '');

/** Nepprovider: `eisen(passages)` bepaalt het chatantwoord, `kans(id, ronde, state)` de Metis-kansen. */
function maakFake({ eisen = (ps) => [eis(ps[0])], kans = (id) => (NEGATIEF.includes(id) ? 0.1 : 0.9), chat, beslis } = {}) {
  const prompts = [];
  const verzoeken = [];
  return {
    prompts,
    verzoeken,
    naam: 'fake',
    beschikbaar: true,
    chatModel: 'fake-chat',
    signaalModel: 'fake-signaal',
    chat: chat ?? (async ({ gebruiker }) => {
      prompts.push(gebruiker);
      return { tekst: JSON.stringify({ eisen: eisen(passagesUit(gebruiker)) }), model: 'fake-chat', impact: { energieWh: 0.5, co2Gram: 0.1 } };
    }),
    beslis: beslis ?? (async ({ state, vragen }) => {
      verzoeken.push({ state, vragen });
      const ronde = vragen[0].id === 'aanleiding' ? 0 : 1;
      return { antwoorden: vragen.map((v) => ({ id: v.id, kans: kans(v.id, ronde, state) })), model: 'fake-signaal', impact: { energieWh: 0.01, co2Gram: null } };
    }),
  };
}
const eis = (p, extra = {}) => ({
  titel: 'Herstel na storing', tekst: 'De dienst werkt binnen 8 uur na een storing weer.', meetwaarde: 'hersteltijd hoogstens 8 uur',
  bewijs: 'Maandrapportage', moment: 'tijdens contract', aanleidingCitaat: BEHOEFTE, sjabloonEisId: null,
  bronPassageId: p.id, bronCitaat: stuk(p), redenering: 'Volgt uit de behoefte en het citaat.', ...extra,
});
/** Eis nummer `i` (0–4) met een eigen onderwerp en een eigen aanleiding, dus geen dubbeling van een andere. */
const ONDERWERPEN = ['herstel storing', 'koppeling basisregistraties', 'archivering selectielijst', 'toegang medewerkers', 'rapportage kwartaal'];
const eigenEis = (p, i, extra = {}) => eis(p, {
  titel: `eis ${i + 1}`, tekst: `Regelt ${ONDERWERPEN[i]}.`, aanleidingCitaat: zinnenVan(voorbeeld().context)[i], ...extra,
});

test('validatie: onbekend veld, onbekende clausule en grenzen', async () => {
  const { vraag } = maakTestApi();
  const geval = async (wijzig, code, patroon) => {
    const body = voorbeeld();
    wijzig(body);
    isFout(await vraag('POST', PAD, body), 400, code, patroon);
  };
  await geval((b) => { b.extra = 1; }, 'onbekend_veld', /extra/);
  await geval((b) => { b.niveau.doel = 2; }, 'onbekend_veld', /doel/);
  await geval((b) => { b.gekozen.push('bestaat-niet'); }, 'onbekende_clausule', /bestaat-niet/);
  await geval((b) => { b.context = 'x'.repeat(19); }, 'ongeldige_invoer', /context/);
  await geval((b) => { b.context = 'x'.repeat(20_001); }, 'ongeldige_invoer', /context/);
  await geval((b) => { delete b.tendersoort; }, 'ongeldige_invoer', /tendersoort/);
  await geval((b) => { b.tendersoort = 'x'.repeat(81); }, 'ongeldige_invoer');
  await geval((b) => { b.tendersoortLabel = 'x'.repeat(201); }, 'ongeldige_invoer');
  await geval((b) => { b.organisatie = 7; }, 'ongeldige_invoer');
  await geval((b) => { b.niveau = { eis: 3, streef: 2 }; }, 'ongeldige_invoer', /streef/);
  await geval((b) => { b.niveau = { eis: 5, streef: 5 }; }, 'ongeldige_invoer');
  await geval((b) => { b.niveau = { eis: 1.5, streef: 2 }; }, 'ongeldige_invoer');
  await geval((b) => { delete b.gekozen; }, 'ongeldige_invoer', /gekozen/);
  await geval((b) => { b.gekozen = Array(301).fill('begrippen'); }, 'ongeldige_invoer', /300/);
  await geval((b) => { b.max = 0; }, 'ongeldige_invoer', /max/);
  await geval((b) => { b.max = 9; }, 'ongeldige_invoer', /max/);
  isFout(await vraag('POST', PAD, []), 400, 'ongeldige_invoer');
  isFout(await vraag('GET', PAD), 405, 'methode_niet_toegestaan');
});

test('API met de mock: 200 in de vorm van het contract, met een afvaller en zonder iets te bewaren', async () => {
  const { vraag, deps } = maakTestApi();
  const r = await vraag('POST', PAD, voorbeeld());
  equal(r.status, 200, r.body);
  const u = r.data;
  deepEqual(Object.keys(u), ['versie', 'gemaakt', 'mock', 'model', 'drempel', 'invoer', 'eisen', 'afgevallen', 'verbruik', 'log']);
  equal(u.versie, 'tenderspecifiek-1');
  equal(u.mock, true);
  equal(u.drempel, 0.5);
  deepEqual(u.model, { chat: 'mock', signaal: 'mock' });
  deepEqual(u.invoer, { tendersoort: 'ict-zaak', niveau: { eis: 3, streef: 4 }, aantalGekozen: voorbeeld().gekozen.length, contextTekens: voorbeeld().context.length });
  ok(u.eisen.length >= 2);
  ok(u.afgevallen.length >= 1);
  match(u.afgevallen[0].reden, /citaat is niet gevonden/);
  equal(u.eisen[0].id, 'ts-1');
  for (const e of u.eisen) {
    deepEqual(Object.keys(e), ['id', 'titel', 'tekst', 'meetwaarde', 'bewijs', 'moment', 'stappen', 'metis']);
    deepEqual(e.stappen.map((s) => s.id), ['aanleiding', 'sjabloon', 'bron', 'redenering']);
    const [aanleiding, , bron] = e.stappen;
    ok(aanleiding.gecontroleerd && bron.gecontroleerd);
    ok(bronnen.normaliseer(voorbeeld().context).includes(bronnen.normaliseer(aanleiding.citaat)));
    ok(bronnen.vindCitaat(corpus, bron.citaat, { bronId: bron.bronId }).gevonden);
    deepEqual(Object.keys(e.metis), ['kans', 'vlag', 'vlaggen', 'vragen', 'fout']);
    deepEqual(e.metis.vragen.map((q) => q.id), ['aanleiding', 'bron', 'toetsbaar', 'maas', 'uitsluiting', 'nieuw']);
  }
  ok(u.eisen.some((e) => e.metis.vlaggen.includes('maas')), 'de mock laat ook een vlag zien');
  deepEqual(u.verbruik, { chatAanroepen: 1, metisAanroepen: 2 * u.eisen.length, energieWh: null, co2Gram: null });
  for (const s of u.log) deepEqual(Object.keys(s), ['stap', 'wie', 'wat']);
  equal(deps.opslag.rijen.size, 0);
  deepEqual((await vraag('POST', PAD, voorbeeld())).data, u, 'de mock is deterministisch');
});

test('503 zonder sleutel, geen terugval op de mock; 502 als de chat mislukt of onbruikbaar is', async () => {
  const zonder = maakTestApi({ provider: maakGreenPT({ apiKey: '' }) });
  isFout(await zonder.vraag('POST', PAD, voorbeeld()), 503, 'geen_provider', /GREENPT_API_KEY/);
  const leeg = maakTestApi({ provider: null });
  isFout(await leeg.vraag('POST', PAD, voorbeeld()), 503, 'geen_provider');

  const kapot = maakTestApi({ provider: maakFake({ chat: async () => { throw new AiFout('netwerk', 'netwerk weg'); } }) });
  isFout(await kapot.vraag('POST', PAD, voorbeeld()), 502, 'ai_fout', /netwerk weg/);
  for (const tekst of ['geen json', '{"iets": 1}']) {
    const raar = maakTestApi({ provider: maakFake({ chat: async () => ({ tekst, model: 'x', impact: null }) }) });
    isFout(await raar.vraag('POST', PAD, voorbeeld()), 502, 'ai_fout');
  }
});

test('controles: verzonnen citaat, aanleiding buiten de context, vreemde passage en ontbrekend veld vallen af met reden', async () => {
  const fake = maakFake({
    eisen: ([p]) => [
      eis(p, { titel: 'verzonnen', bronCitaat: 'Dit staat nergens in een bron en is volledig verzonnen.' }),
      eis(p, { titel: 'aanleiding', aanleidingCitaat: 'De gemeente wil een eigen datacentrum bouwen' }),
      eis(p, { titel: 'kort', aanleidingCitaat: 'storing' }),
      eis(p, { titel: 'passage', bronPassageId: 'gibit-2025#9999' }),
      eis(p, { titel: 'leeg', bewijs: '' }),
      'geen object',
    ],
  });
  const u = await draai(voorbeeld(), fake);
  deepEqual(u.eisen, []);
  deepEqual(u.afgevallen.map((a) => a.titel), ['verzonnen', 'aanleiding', 'kort', 'passage', 'leeg', 'Voorstel 6 (zonder titel)']);
  const redenen = [/citaat is niet gevonden/, /niet letterlijk in uw context/, /te kort/, /niet aan het model voorgelegd/, /bewijs/, /Geen geldig/];
  u.afgevallen.forEach((a, i) => match(a.reden, redenen[i]));
  equal(u.verbruik.metisAanroepen, 0);
  equal(fake.verzoeken.length, 0);
});

test('sjabloon: gekozen eis blijft, onbekend id wordt null met logregel; boven max wordt gemeld', async () => {
  const invoer = { ...voorbeeld(), max: 2 };
  const fake = maakFake({ eisen: ([p]) => [eigenEis(p, 0, { sjabloonEisId: 'exit-portabiliteit' }), eigenEis(p, 1, { sjabloonEisId: 'verzonnen-id' }), eigenEis(p, 2, { titel: 'drie' })] });
  const u = await draai(invoer, fake);
  equal(u.eisen.length, 2);
  equal(u.eisen[0].stappen[1].eisId, 'exit-portabiliteit');
  equal(u.eisen[0].stappen[1].titel, clausules.clausules.find((c) => c.id === 'exit-portabiliteit').titel);
  deepEqual([u.eisen[1].stappen[1].eisId, u.eisen[1].stappen[1].titel], [null, null]);
  ok(u.log.some((s) => /verzonnen-id/.test(s.wat) && s.wie === 'regel'));
  deepEqual(u.afgevallen, [{ titel: 'drie', reden: 'Boven het gevraagde maximum van 2 eisen.' }]);
});

// Het paar over de exitstrategie uit een live run staat hier niet: dat deelt te weinig woorden (zie DREMPEL_DUBBEL).
test('dubbel door woordoverlap: de latere eis valt af vóór Metis en neemt geen plek onder het maximum in', async () => {
  const fake = maakFake({
    eisen: ([p]) => [
      eigenEis(p, 0, { titel: 'Exitplan met ondersteuning', tekst: 'Leverancier legt het exitplan met ondersteuning bij migratie van gegevens vooraf vast.' }),
      eigenEis(p, 1, { titel: 'Ondersteuning bij exitplan', tekst: 'Leverancier legt vooraf in het exitplan de ondersteuning bij migratie van alle gegevens en configuraties schriftelijk vast.' }),
      eigenEis(p, 2),
    ],
  });
  const u = await draai({ ...voorbeeld(), max: 2 }, fake);
  deepEqual(u.eisen.map((e) => e.titel), ['Exitplan met ondersteuning', 'eis 3']);
  deepEqual(u.afgevallen, [{ titel: 'Ondersteuning bij exitplan', reden: "Lijkt sterk op 'Exitplan met ondersteuning'; één eis per behoefte." }]);
  ok(u.log.some((s) => s.wie === 'regel' && /woordoverlap 0,/.test(s.wat)));
  equal(u.verbruik.metisAanroepen, 4);
});

test('dubbel door dezelfde aanleiding, ook bij een ander onderwerp', async () => {
  const fake = maakFake({ eisen: ([p]) => [eigenEis(p, 0), eigenEis(p, 1, { aanleidingCitaat: zinnenVan(voorbeeld().context)[0] })] });
  const u = await draai(voorbeeld(), fake);
  deepEqual(u.eisen.map((e) => e.titel), ['eis 1']);
  deepEqual(u.afgevallen, [{ titel: 'eis 2', reden: "Lijkt sterk op 'eis 1'; één eis per behoefte." }]);
  ok(u.log.some((s) => s.wie === 'regel' && /zelfde aanleiding/.test(s.wat)));
});

test('verschillende eisen blijven allebei', async () => {
  const u = await draai(voorbeeld(), maakFake({ eisen: ([p]) => [eigenEis(p, 0), eigenEis(p, 1)] }));
  deepEqual([u.eisen.length, u.afgevallen], [2, []]);
});

test('Metis: gemiddelde van beide volgordes, negatieve vragen omgedraaid, zwakste schakel en vlaggen', async () => {
  const kansen = {
    aanleiding: [0.9, 0.9], bron: [0.8, 0.4], toetsbaar: [0.45, 0.45], maas: [0.7, 0.7], uitsluiting: [0.1, 0.1], nieuw: [0.2, 0.2],
  };
  const fake = maakFake({ kans: (id, ronde) => kansen[id][ronde] });
  const u = await draai(voorbeeld(), fake);
  const m = u.eisen[0].metis;
  const per = Object.fromEntries(m.vragen.map((q) => [q.id, q]));
  deepEqual([per.bron.kans, per.bron.goed, per.bron.spreiding, per.bron.vlag], [0.6, 0.6, 0.4, false]);
  deepEqual([per.maas.kans, per.maas.goed, per.maas.vlag], [0.7, 0.3, true]);
  deepEqual([per.uitsluiting.goed, per.nieuw.goed, per.uitsluiting.vlag], [0.9, 0.8, false]);
  equal(m.kans, 0.3);
  equal(m.vlag, true);
  deepEqual(m.vlaggen, ['toetsbaar', 'maas', 'wisselvallig']);
  equal(m.fout, null);
  deepEqual(fake.verzoeken.map((v) => v.vragen.map((q) => q.id)), [TENDERSPECIFIEK_VRAGEN.map((q) => q.id), TENDERSPECIFIEK_VRAGEN.map((q) => q.id).reverse()]);
  ok(fake.verzoeken.every((v) => v.vragen.every((q) => q.type === 'noul')));
  // Metis verandert niets aan de tekst
  equal(u.eisen[0].tekst, 'De dienst werkt binnen 8 uur na een storing weer.');
  equal(u.verbruik.energieWh, 0.52);
  equal(u.verbruik.co2Gram, 0.1);
});

test('Metis: precies op de drempel geeft geen vlag', async () => {
  const u = await draai(voorbeeld(), maakFake({ kans: () => 0.5 }));
  const m = u.eisen[0].metis;
  deepEqual([m.kans, m.vlag, m.vlaggen], [0.5, false, []]);
});

test('Metis: een fout per eis komt in metis.fout, de andere eisen houden hun kans; hoogstens 4 tegelijk', async () => {
  let bezig = 0;
  let meeste = 0;
  const fake = maakFake({
    eisen: ([p]) => Array.from({ length: 5 }, (_, i) => eigenEis(p, i)),
    beslis: async ({ state, vragen }) => {
      meeste = Math.max(meeste, ++bezig);
      await new Promise((r) => setTimeout(r, 2));
      bezig--;
      if (state.clausule.titel === 'eis 2') throw new Error('Metis weg');
      if (state.clausule.titel === 'eis 3') return { antwoorden: [{ id: 'bron', kans: 0.9 }], model: 'x', impact: null };
      return { antwoorden: vragen.map((v) => ({ id: v.id, kans: NEGATIEF.includes(v.id) ? 0.1 : 0.9 })), model: 'x', impact: null };
    },
  });
  const u = await draai(voorbeeld(), fake);
  equal(u.eisen.length, 5);
  equal(u.verbruik.metisAanroepen, 10);
  ok(meeste <= 4, `${meeste} tegelijk`);
  for (const i of [1, 2]) {
    const m = u.eisen[i].metis;
    deepEqual([m.kans, m.vlag, m.vlaggen, m.vragen], [null, true, ['metis-fout'], []]);
    match(m.fout, /Metis-aanroep mislukt/);
  }
  equal(u.eisen[0].metis.kans, 0.9);
  equal(u.eisen[0].metis.vlag, false);
});

test('aanbestedingsbronnen worden nooit gebruikt, ook niet als de context er letterlijk uit komt', async () => {
  const uitAanbesteding = corpus.passages.filter((p) => AANBESTEDING_BRONNEN.includes(p.bronId) && p.tekst.length > 600);
  const context = AANBESTEDING_BRONNEN
    .map((b) => uitAanbesteding.find((p) => p.bronId === b))
    .filter(Boolean)
    .map((p) => p.tekst.replace(/\s+/g, ' ').slice(100, 500))
    .join('\n');
  ok(bronnen.zoek(corpus, context, { k: 12 }).some((h) => AANBESTEDING_BRONNEN.includes(h.bronId)), 'zonder filter zouden ze gevonden worden');
  const { treffers } = zoekPassages(context, { corpus, bronnen });
  ok(treffers.length > 0 && treffers.length <= MAX_PASSAGES);
  const perBron = {};
  for (const h of treffers) {
    ok(!AANBESTEDING_BRONNEN.includes(h.bronId), h.passageId);
    perBron[h.bronId] = (perBron[h.bronId] ?? 0) + 1;
    ok(perBron[h.bronId] <= MAX_PER_BRON);
  }
  // een model dat toch uit een aanbesteding citeert, krijgt die eis niet door de controle
  const vreemd = uitAanbesteding[0];
  const aanleiding = context.slice(0, 80);
  const fake = maakFake({ eisen: ([p]) => [
    eis(p, { aanleidingCitaat: aanleiding, bronPassageId: vreemd.id, bronCitaat: stuk(vreemd) }),
    eis(p, { aanleidingCitaat: aanleiding, bronCitaat: stuk(vreemd) }),
  ] });
  const u = await draai({ ...voorbeeld(), context }, fake);
  deepEqual(u.eisen, []);
  equal(u.afgevallen.length, 2);
  for (const p of passagesUit(fake.prompts[0])) ok(!AANBESTEDING_BRONNEN.includes(p.id.split('#')[0]), p.id);
});

test('prompt en Metis krijgen de organisatie niet; alle gekozen titels en hoogstens 4 voorbeelden gaan mee', async () => {
  const fake = maakFake();
  await draai({ ...voorbeeld(), organisatie: 'Gemeente Geheimstad' }, fake);
  const prompt = fake.prompts[0];
  ok(!prompt.includes('Geheimstad'));
  ok(!JSON.stringify(fake.verzoeken[0].state).includes('Geheimstad'));
  for (const id of voorbeeld().gekozen) ok(prompt.includes(`- ${id}: `), id);
  const aantal = (prompt.match(/^### VOORBEELD /gm) ?? []).length;
  ok(aantal >= 1 && aantal <= 4, `${aantal} voorbeelden`);
  ok(!/\{\{/.test(prompt), 'variabelen zijn ingevuld');
});

test('zoeken: korte regels vallen weg, de grens op zinnen en de hele context als terugval staan in de log', async () => {
  deepEqual(zinnenVan('Kop\nDit zijn vier woorden. Te kort.\nDit zijn vier woorden.'), ['Dit zijn vier woorden.']);
  const kort = await draai({ ...voorbeeld(), context: 'DigiD koppeling\nopen standaarden\nbeschikbaarheid' }, maakFake({ eisen: () => [] }));
  match(kort.log[0].wat, /hele context/);
  const lang = Array.from({ length: MAX_ZOEKZINNEN + 5 }, (_, i) => `Eis nummer ${i} over beveiliging.`).join(' ');
  const u = await draai({ ...voorbeeld(), context: lang }, maakFake({ eisen: () => [] }));
  match(u.log[0].wat, new RegExp(`${MAX_ZOEKZINNEN} van ${MAX_ZOEKZINNEN + 5} zinnen`));
  deepEqual([u.eisen, u.afgevallen, u.verbruik.metisAanroepen], [[], [], 0]);
});

test('zonder passages wordt het taalmodel niet aangeroepen', async () => {
  const fake = maakFake({ chat: async () => { throw new Error('mag niet'); } });
  const u = await draai({ ...voorbeeld(), context: 'qqqqqqqq zzzzzzzz xxxxxxxx wwwwwwww' }, fake);
  equal(u.verbruik.chatAanroepen, 0);
  ok(u.log.some((s) => s.stap === 'opstellen' && /Niet gedraaid/.test(s.wat)));
  await rejects(draai({}, maakMockProvider()), { code: 'ongeldige_invoer' });
});

test('demo-opnamebestand: één regel per casus, samenvoegen vervangt alleen de eigen casus', () => {
  let inhoud = voegDemoOpnameToe('', 'a', { n: 1 });
  inhoud = voegDemoOpnameToe(inhoud, 'b', { tekst: 'CS.tsOpnames["a"]=' });
  inhoud = voegDemoOpnameToe(inhoud, 'a', { n: 2 });
  equal(inhoud.trim().split('\n').length, 2);
  const r = {};
  // dezelfde regels als in de browser, met `r` in plaats van window
  for (const regel of inhoud.trim().split('\n')) {
    const json = regel.slice(regel.indexOf(']=') + 2, regel.lastIndexOf(';})('));
    r[/CS\.tsOpnames\["([^"]+)"\]/.exec(regel)[1]] = JSON.parse(json);
  }
  deepEqual(r, { b: { tekst: 'CS.tsOpnames["a"]=' }, a: { n: 2 } });
  match(demoRegel('a', {}), /^\(function\(r\)\{var CS=r\.CS=r\.CS\|\|\{\};CS\.tsOpnames=CS\.tsOpnames\|\|\{\};CS\.tsOpnames\["a"\]=\{\};\}\)\(typeof window!=='undefined'\?window:globalThis\);$/);
});
