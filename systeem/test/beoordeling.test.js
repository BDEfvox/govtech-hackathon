import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beoordeel, pasAan, markeerOpnieuw, BeoordelingFout, heeftGeverifieerdeBron } from '../src/beoordeling.js';

const analyse = JSON.parse(readFileSync(new URL('./fixtures/analyse-voorbeeld.json', import.meta.url), 'utf8'));
const T1 = () => new Date('2026-12-09T17:00:00.000Z');
const T2 = new Date('2026-12-09T17:05:00.000Z');
const sug = (a, id) => a.suggesties.find((s) => s.id === id);
const bewaarVoor = JSON.stringify(analyse);

test('beoordeel: status, geschiedenis, log, tellingen; invoer blijft onaangetast', () => {
  const na = beoordeel(analyse, 'vng:G11', { oordeel: 'correct', door: 'A. Jansen', toelichting: 'Klopt met bron' }, T1);
  const s = sug(na, 'vng:G11');
  assert.equal(s.beoordeling.status, 'correct');
  assert.equal(s.beoordeling.door, 'A. Jansen');
  assert.equal(s.beoordeling.op, '2026-12-09T17:00:00.000Z');
  assert.equal(s.beoordeling.toelichting, 'Klopt met bron');
  assert.equal(s.beoordeling.geschiedenis.length, 1);
  assert.equal(s.beoordeling.geschiedenis[0].status, 'open');
  const stap = na.log.at(-1);
  assert.deepEqual([stap.wie, stap.actie, stap.kandidaatId, stap.nr], ['Ambtenaar', 'beoordeling', 'vng:G11', 33]);
  assert.match(stap.uitkomst, /correct/);
  assert.equal(na.log.length, analyse.log.length + 1);
  assert.deepEqual([na.samenvatting.open, na.samenvatting.correct, na.samenvatting.incorrect, na.samenvatting.aangepast], [4, 3, 1, 1]);
  assert.equal(na.samenvatting.kandidaten, 11); // overige tellingen blijven staan
  assert.equal(na.bijgewerkt, '2026-12-09T17:00:00.000Z');
  assert.equal(JSON.stringify(analyse), bewaarVoor);
});

test('beoordeel: omzetten van correct naar incorrect bewaart de vorige stand', () => {
  const a = beoordeel(analyse, 'vng:G04', { oordeel: 'incorrect', door: 'B', toelichting: 'toch niet' }, T2);
  const b = sug(a, 'vng:G04').beoordeling;
  assert.equal(b.status, 'incorrect');
  assert.equal(b.geschiedenis.at(-1).status, 'correct');
  assert.equal(b.geschiedenis.at(-1).door, 'M. de Vries');
  assert.equal(a.samenvatting.correct, 1);
  assert.equal(a.samenvatting.incorrect, 2);
});

test('fouten: onbekende suggestie, ongeldig oordeel, ontbrekende naam', () => {
  assert.throws(() => beoordeel(analyse, 'vng:BESTAATNIET', { oordeel: 'correct', door: 'x' }, T1), (e) => e instanceof BeoordelingFout && e.code === 'onbekende_suggestie');
  assert.throws(() => beoordeel(analyse, 'vng:G11', { oordeel: 'misschien', door: 'x' }, T1), (e) => e.code === 'ongeldig_oordeel');
  assert.throws(() => beoordeel(analyse, 'vng:G11', { oordeel: 'aangepast', door: 'x' }, T1), (e) => e.code === 'ongeldig_oordeel');
  assert.throws(() => beoordeel(analyse, 'vng:G11', { oordeel: 'correct' }, T1), (e) => e.code === 'ongeldige_invoer');
  assert.throws(() => pasAan(analyse, 'nope', { tekst: 'x', door: 'y' }, { vindCitaat: () => ({ gevonden: false }) }, T1), (e) => e.code === 'onbekende_suggestie');
  assert.throws(() => markeerOpnieuw(analyse, 'nope', { toelichting: 'x', door: 'y' }, T1), (e) => e.code === 'onbekende_suggestie');
  assert.throws(() => pasAan(analyse, 'vng:G11', { tekst: '  ', door: 'y' }, { vindCitaat: () => ({ gevonden: false }) }, T1), (e) => e.code === 'ongeldige_invoer');
  assert.throws(() => pasAan(analyse, 'vng:G11', { tekst: 'nieuw', door: 'y' }, {}, T1), (e) => e.code === 'geen_bronnencheck');
});

test('pasAan label 1: nieuwe tekst letterlijk in de bron → bron geverifieerd', () => {
  const nieuw = 'Data en dienstverlening vallen onder het recht van een lidstaat van de Europese Unie.';
  const aangeroepen = [];
  const vind = (t, o) => { aangeroepen.push([t, o]); return { gevonden: true, plaats: 'Bijlage PvE, G11 (herzien)' }; };
  const na = pasAan(analyse, 'vng:G11', { tekst: nieuw, door: 'A. Jansen' }, { vindCitaat: vind }, T1);
  const s = sug(na, 'vng:G11');
  assert.deepEqual(aangeroepen, [[nieuw, { bronId: 'vng-handreiking-cloud-2026' }]]);
  assert.equal(s.eisLabel, 'bron geverifieerd');
  assert.equal(s.tekst, nieuw);
  assert.equal(s.bron.citaat, nieuw);
  assert.equal(s.bron.verificatie, 'letterlijk-in-bron');
  assert.equal(s.bron.plaats, 'Bijlage PvE, G11 (herzien)');
  assert.equal(s.beoordeling.status, 'aangepast');
  assert.equal(s.beoordeling.geschiedenis[0].tekst, 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.');
  assert.equal(s.beoordeling.geschiedenis[0].bron.citaat, analyse.suggesties[0].bron.citaat);
  assert.equal(na.log.at(-1).actie, 'aanpassing');
  assert.equal(na.log.at(-1).wie, 'Ambtenaar');
  assert.equal(na.samenvatting.aangepast, 2);
});

test('pasAan label 2: verifieerd citaat blijft, tekst niet letterlijk → aangepast door ambtenaar', () => {
  const na = pasAan(analyse, 'vng:G11', { tekst: 'Eigen formulering over Europese jurisdictie.', door: 'A. Jansen', toelichting: 'korter' }, { vindCitaat: () => ({ gevonden: false, reden: 'niet gevonden' }) }, T1);
  const s = sug(na, 'vng:G11');
  assert.equal(s.eisLabel, 'aangepast door ambtenaar');
  assert.equal(s.bron.citaat, analyse.suggesties[0].bron.citaat); // oorspronkelijke bron behouden
  assert.equal(s.bron.verificatie, 'onderbouwd-met-citaat'); // eistekst zelf staat niet meer letterlijk in de bron
  assert.equal(s.signalen.bronSteunt, null);
  assert.equal(s.eisNotitie, 'Tekst aangepast na de bronnencheck; of het citaat de nieuwe tekst nog dekt, is niet opnieuw gecontroleerd.');
  assert.equal(s.beoordeling.toelichting, 'korter');
});

test('pasAan label 3: geen geverifieerd citaat en niet in bron → eigen tekst, geen bron', () => {
  const na = pasAan(analyse, 'vng:G27', { tekst: 'Leverancier levert alle gegevens in CSV of JSON.', door: 'A. Jansen' }, { vindCitaat: () => ({ gevonden: false }) }, T1);
  const s = sug(na, 'vng:G27');
  assert.equal(s.eisLabel, 'eigen tekst, geen bron');
  assert.equal(s.beoordeling.status, 'aangepast');
  assert.equal(s.bron.verificatie, 'geen-bron-gevonden');
});

test('pasAan: tweede aanpassing bewaart beide eerdere standen', () => {
  const vind = () => ({ gevonden: false });
  const a = pasAan(analyse, 'sjabloon:exit-plan', { tekst: 'Versie 2', door: 'X' }, { vindCitaat: vind }, T1);
  const b = pasAan(a, 'sjabloon:exit-plan', { tekst: 'Versie 3', door: 'X' }, { vindCitaat: vind }, T2);
  const g = sug(b, 'sjabloon:exit-plan').beoordeling.geschiedenis;
  assert.equal(g.length, 3); // fixture had er al één
  assert.equal(g[1].tekst, analyse.suggesties.find((s) => s.id === 'sjabloon:exit-plan').tekst);
  assert.equal(g[2].tekst, 'Versie 2');
});

test('markeerOpnieuw: status blijft incorrect, verzoek en log vastgelegd', () => {
  const na = markeerOpnieuw(analyse, 'vng:G19', { toelichting: 'Zoek een citaat over personeel', door: 'A. Jansen' }, T1);
  const b = sug(na, 'vng:G19').beoordeling;
  assert.equal(b.status, 'incorrect');
  assert.equal(b.opnieuwGevraagd.toelichting, 'Zoek een citaat over personeel');
  assert.equal(b.geschiedenis.length, 1);
  assert.equal(na.log.at(-1).actie, 'opnieuw');
  assert.equal(na.log.at(-1).kandidaatId, 'vng:G19');
  assert.equal(na.samenvatting.incorrect, 1);
  assert.throws(() => markeerOpnieuw(analyse, 'vng:G19', { door: 'x' }, T1), (e) => e.code === 'ongeldige_invoer');
});

test('markeerOpnieuw op een open suggestie zet hem op incorrect', () => {
  const na = markeerOpnieuw(analyse, 'vng:G27', { toelichting: 'bron ontbreekt', door: 'A' }, T1);
  assert.equal(sug(na, 'vng:G27').beoordeling.status, 'incorrect');
  assert.equal(na.samenvatting.incorrect, 2);
  assert.equal(na.samenvatting.open, 4);
});

const nietGevonden = () => ({ gevonden: false });

test('heeftGeverifieerdeBron vereist een niet-lege bronId', () => {
  const s = structuredClone(sug(analyse, 'vng:G11'));
  assert.equal(heeftGeverifieerdeBron(s), true);
  for (const leeg of [undefined, null, '', '  ', 42]) {
    s.bron.bronId = leeg;
    assert.equal(heeftGeverifieerdeBron(s), false, String(leeg));
  }
});

test('beoordeel: dubbele goedkeuring met dezelfde toelichting is idempotent', () => {
  const een = beoordeel(analyse, 'vng:G11', { oordeel: 'correct', door: 'A', toelichting: 'ok' }, T1);
  const twee = beoordeel(een, 'vng:G11', { oordeel: 'correct', door: 'B', toelichting: 'ok' }, T2);
  assert.deepEqual(twee, een);
  assert.equal(twee.log.length, een.log.length);
  assert.equal(sug(twee, 'vng:G11').beoordeling.geschiedenis.length, 1);
  assert.equal(sug(twee, 'vng:G11').beoordeling.door, 'A');
  // een andere toelichting is wel een nieuwe beoordeling
  const drie = beoordeel(een, 'vng:G11', { oordeel: 'correct', door: 'B', toelichting: 'anders' }, T2);
  assert.equal(drie.log.length, een.log.length + 1);
});

test('beoordeel: aangepast → correct behoudt tekst en label', () => {
  const a = pasAan(analyse, 'vng:G11', { tekst: 'Eigen formulering over Europese jurisdictie.', door: 'A' }, { vindCitaat: nietGevonden }, T1);
  const b = beoordeel(a, 'vng:G11', { oordeel: 'correct', door: 'B' }, T2);
  const s = sug(b, 'vng:G11');
  assert.equal(s.beoordeling.status, 'correct');
  assert.equal(s.tekst, 'Eigen formulering over Europese jurisdictie.');
  assert.equal(s.eisLabel, 'aangepast door ambtenaar');
  assert.match(s.eisNotitie, /niet opnieuw gecontroleerd/);
  assert.equal(s.bron.verificatie, 'onderbouwd-met-citaat');
});

test('pasAan: samenvatting-tellingen voor verificatie volgen de aanpassing', () => {
  assert.deepEqual([analyse.samenvatting.letterlijkInBron, analyse.samenvatting.onderbouwdMetCitaat, analyse.samenvatting.geenBron], [3, 4, 1]);
  const na = pasAan(analyse, 'vng:G11', { tekst: 'Iets anders over jurisdictie.', door: 'A' }, { vindCitaat: nietGevonden }, T1);
  assert.deepEqual([na.samenvatting.letterlijkInBron, na.samenvatting.onderbouwdMetCitaat, na.samenvatting.geenBron], [2, 5, 1]);
  // en terug naar letterlijk als de nieuwe tekst wel in de bron staat
  const weer = pasAan(na, 'vng:G11', { tekst: 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.', door: 'A' }, { vindCitaat: () => ({ gevonden: true, plaats: 'x' }) }, T2);
  assert.deepEqual([weer.samenvatting.letterlijkInBron, weer.samenvatting.onderbouwdMetCitaat], [3, 4]);
});

test('pasAan: onderbouwd blijft onderbouwd, letterlijk wordt onderbouwd; bronSteunt wordt null', () => {
  const g19 = pasAan(analyse, 'vng:G19', { tekst: 'Beheer door medewerkers in de EU.', door: 'A' }, { vindCitaat: nietGevonden }, T1);
  assert.equal(sug(g19, 'vng:G19').bron.verificatie, 'onderbouwd-met-citaat');
  assert.equal(sug(g19, 'vng:G19').signalen.bronSteunt, null);
  assert.equal(sug(g19, 'vng:G19').eisLabel, 'aangepast door ambtenaar');
});

test('pasAan zonder bron.bronId doorzoekt alle bronnen', () => {
  const a = structuredClone(analyse);
  sug(a, 'vng:G27').bron = null;
  const aangeroepen = [];
  const vind = (t, o) => { aangeroepen.push([t, o]); return { gevonden: true, bronId: 'avg', plaats: 'art. 28' }; };
  const na = pasAan(a, 'vng:G27', { tekst: 'De verwerker neemt geen andere verwerker in dienst zonder voorafgaande toestemming.', door: 'A' }, { vindCitaat: vind }, T1);
  assert.deepEqual(aangeroepen.map((x) => x[1]), [{}]);
  const s = sug(na, 'vng:G27');
  assert.equal(s.eisLabel, 'bron geverifieerd');
  assert.equal(s.bron.bronId, 'avg');
  assert.equal(s.bron.verificatie, 'letterlijk-in-bron');
  assert.ok(heeftGeverifieerdeBron(s));
  // geen treffer: nog steeds een controle, geen stilzwijgend overslaan
  const geen = pasAan(a, 'vng:G27', { tekst: 'Niets', door: 'A' }, { vindCitaat: nietGevonden }, T1);
  assert.equal(sug(geen, 'vng:G27').eisLabel, 'eigen tekst, geen bron');
});

test('pasAan voert controleer opnieuw uit op de aangepaste tekst', () => {
  const aangeroepen = [];
  const controleer = (s, invoer) => {
    aangeroepen.push([s.tekst, invoer.naam]);
    return /Oracle/.test(s.tekst) ? [{ code: 'merk', ernst: 'waarschuwing', tekst: 'Merknaam', wet: 'Aw 2012 art. 2.76' }] : [];
  };
  const na = pasAan(analyse, 'vng:G11', { tekst: 'Alleen Oracle Cloud is toegestaan.', door: 'A' }, { vindCitaat: nietGevonden, controleer }, T1);
  assert.deepEqual(aangeroepen, [['Alleen Oracle Cloud is toegestaan.', 'Enterprise Service Bus']]);
  assert.deepEqual(sug(na, 'vng:G11').controles.map((c) => c.code), ['merk']);
  // zonder controleer blijven de controles ongewijzigd
  const zonder = pasAan(analyse, 'vng:G11', { tekst: 'Alleen Oracle Cloud is toegestaan.', door: 'A' }, { vindCitaat: nietGevonden }, T1);
  assert.deepEqual(sug(zonder, 'vng:G11').controles, sug(analyse, 'vng:G11').controles);
});

test('pasAan en markeerOpnieuw bewaren verwijderde velden in de geschiedenis', () => {
  const a = pasAan(analyse, 'sjabloon:exit-plan', { tekst: 'Versie 2', door: 'X' }, { vindCitaat: () => ({ gevonden: true, plaats: 'p' }) }, T1);
  const g = sug(a, 'sjabloon:exit-plan').beoordeling.geschiedenis.at(-1);
  assert.equal(g.eisLabel, 'aangepast door ambtenaar');
  assert.match(g.eisNotitie, /niet opnieuw gecontroleerd/);
  assert.equal(sug(a, 'sjabloon:exit-plan').eisNotitie, undefined);
});

test('markeerOpnieuw wist eisLabel/eisNotitie, bewaart ze, en laat alle andere suggesties ongemoeid', () => {
  const na = markeerOpnieuw(analyse, 'sjabloon:exit-plan', { toelichting: 'Zoek betere bron', door: 'A' }, T1);
  const s = sug(na, 'sjabloon:exit-plan');
  assert.equal(s.eisLabel, undefined);
  assert.equal(s.eisNotitie, undefined);
  const g = s.beoordeling.geschiedenis.at(-1);
  assert.equal(g.eisLabel, 'aangepast door ambtenaar');
  assert.match(g.eisNotitie, /niet opnieuw gecontroleerd/);
  assert.equal(g.status, 'aangepast');
  for (const x of analyse.suggesties) {
    if (x.id === 'sjabloon:exit-plan') continue;
    assert.deepEqual(sug(na, x.id), x, x.id);
  }
  // een tweede opnieuw-verzoek bewaart het eerste verzoek
  const nog = markeerOpnieuw(na, 'sjabloon:exit-plan', { toelichting: 'En nog eens', door: 'A' }, T2);
  assert.equal(sug(nog, 'sjabloon:exit-plan').beoordeling.geschiedenis.at(-1).opnieuwGevraagd.toelichting, 'Zoek betere bron');
  assert.equal(sug(nog, 'sjabloon:exit-plan').beoordeling.opnieuwGevraagd.toelichting, 'En nog eens');
});

test('onbekende beoordelingsstatus geeft een getypte fout, niet "open"', () => {
  const a = structuredClone(analyse);
  sug(a, 'vng:G27').beoordeling.status = 'goedgekeurd';
  assert.throws(() => beoordeel(a, 'vng:G11', { oordeel: 'correct', door: 'x' }, T1), (e) => e instanceof BeoordelingFout && e.code === 'onbekende_status');
});
