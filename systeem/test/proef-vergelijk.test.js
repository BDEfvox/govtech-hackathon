// "Wat verschilt en waarom" en de antwoorden uit de classificatietoets (ui/proef/proef-data.js), op kleine fixtures.
import { test } from 'node:test';
import { deepEqual, equal, ok, match } from 'node:assert/strict';
import * as P from '../ui/proef/proef-data.js';
import * as kern from '../src/meetbaar.js';
import { lees, velden } from './hulp.js';

const A = P.controleerOpname(lees('test/fixtures/vergelijk-a.json'));
const B = P.controleerOpname(lees('test/fixtures/vergelijk-b.json'));
const ids = (kant) => kant.groepen.flatMap((g) => g.clausules.map((c) => c.id));

test('vergelijk: niveau, tendersoort en opdracht per casus', () => {
  const v = P.vergelijk(A, B);
  velden(v, { 'a.niveau': 3, 'b.niveau': 2, 'a.tendersoort': 'ict-zaak', 'a.leveringsmodel': 'saas' });
  equal(v.b.leveringsmodel, null, 'zonder OPDRACHT in het spoor wordt niets verzonnen');
  equal(v.a.openPlekken, 2);
});

test('vergelijk: clausules die maar in één casus gekozen zijn, met de regel en reden van de andere, scope eerst', () => {
  const v = P.vergelijk(A, B);
  velden(v, { gedeeld: 1, 'alleenA.aantal': 2 });
  deepEqual(v.alleenA.groepen.map((g) => g.regel), ['R-DATASOORT', 'R-NIVEAU']);
  deepEqual(ids(v.alleenA), ['bsn', 'locatie-3']);
  equal(v.alleenA.groepen[0].clausules[0].reden, 'Vervalt: de scope bevat geen bsn.');
  equal(v.alleenA.groepen[0].clausules[0].groep, 'datasoort');
  deepEqual(ids(v.alleenB), ['register', 'locatie-2']);
});

test('vergelijk: een clausule die de andere opname niet noemt, krijgt geen verzonnen reden', () => {
  const zonder = structuredClone(B);
  zonder.meetbaar.selectie.afvallers = [];
  const v = P.vergelijk(A, zonder);
  deepEqual(v.alleenA.groepen.map((g) => [g.regel, g.uitleg]), [[null, 'reden onbekend']]);
  match(v.alleenA.groepen[0].clausules[0].reden, /geen reden bekend/);
});

test('vergelijk: per grootheid waarde, bron en zekerheid naast elkaar, met de reden als ze ergens ontbreekt', () => {
  const g = Object.fromEntries(P.vergelijk(A, B).grootheden.map((x) => [x.grootheid, x]));
  equal(g.hersteltijd.verschil, 'anders');
  deepEqual([g.hersteltijd.a.waarde, g.hersteltijd.a.bron, g.hersteltijd.a.zekerheid], ['8 uur', 'BIA A, deel 1', 80]);
  equal(g.hersteltijd.b.bron, 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const leeg = structuredClone(B);
  leeg.meetbaar.voorstellen[0].waarde = null;
  equal(P.vergelijk(A, leeg).grootheden[0].verschil, 'zonder-waarde');
  equal(P.vergelijk(leeg, leeg).grootheden[0].verschil, 'zonder-waarde', 'twee keer geen waarde is niet "gelijk"');
  velden(g.meldtermijn, { verschil: 'alleen-a', b: null });
  deepEqual(g.meldtermijn.waarom.map((w) => [w.id, w.regel]), [['bsn', 'R-DATASOORT']]);
  equal(g.actualiteit.verschil, 'alleen-b');
  equal(g.actualiteit.b.bron, null, 'zonder waarde geen bron');
  deepEqual(g.actualiteit.waarom.map((w) => w.id), ['register']);
});

test('vergelijk: spiegelbeeld bij omdraaien, en de opnames blijven ongewijzigd', () => {
  const [kopieA, kopieB] = [structuredClone(A), structuredClone(B)];
  const ab = P.vergelijk(A, B);
  const ba = P.vergelijk(B, A);
  deepEqual(ab.alleenA, ba.alleenB);
  deepEqual(ab.alleenB, ba.alleenA);
  equal(ab.gedeeld, ba.gedeeld);
  const spiegel = { 'alleen-a': 'alleen-b', 'alleen-b': 'alleen-a' };
  for (const x of ab.grootheden) {
    const y = ba.grootheden.find((g) => g.grootheid === x.grootheid);
    equal(y.verschil, spiegel[x.verschil] ?? x.verschil);
    deepEqual(y.a, x.b);
  }
  deepEqual([A, B], [kopieA, kopieB]);
});

test('toets: een kandidaat uit de classificatietoets heeft geen passage, plaats of url nodig', () => {
  const m = B.meetbaar;
  const g = P.grootheden(B, m).find((x) => x.grootheid === 'hersteltijd');
  velden(g, { bronSoort: 'toetsantwoord van de inkoper', label: g.bronSoort, voorsteller: 'regel', passages: [] });
  equal(P.bronNaam(g.bron), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const keten = P.plekKeten(B, m, m.clausules[1].openPlekken[0]);
  const stap = keten.find((s) => s.stap === 'Voorstel');
  equal(stap.wie, 'regel');
  match(stap.tekst, /Classificatietoets, vraag B7/);
  equal(P.voorsteller({ bron: g.bron, passageIds: ['toets:B7#1'] }), 'taalmodel');
  equal(P.bronSoortVan({ bronId: 'inkoper:1', soort: 'inkoper' }), 'document van de inkoper');
});

test('toets: een toetsantwoord als alternatief kiezen loopt door de kern tot in het PvE', () => {
  const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json');
  const v = opname.meetbaar.voorstellen.find((x) => x.id === 'voorstel:hersteltijd');
  v.alternatieven = [{ waarde: '24 uur', citaat: 'Vraag? Antwoord: binnen 24 uur.', bron: { bronId: 'toets:B7', soort: 'inkoper' }, controles: { citaatInBron: true, waardeInCitaat: true }, zekerheid: 80, label: 'toetsantwoord van de inkoper' }];
  const actie = P.actieAlternatief(opname.meetbaar, v.id, 0, 'test', '2026-12-10T09:00:00.000Z');
  equal(actie.reden, 'alternatief uit Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const m = P.probeerActie(opname.meetbaar, actie, kern);
  const bronnen = kern.maakMeetbaarPve(m).clausules.flatMap((c) => c.bronnen).filter((b) => b.bronId === 'toets:B7');
  ok(bronnen.length);
  equal(P.bronNaam(bronnen[0]), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
});

test('toets: een voorbeeldantwoord van het team heet nergens antwoord van de inkoper', () => {
  const bron = { bronId: 'toets:B7', soort: 'inkoper', titel: 'Classificatietoets, vraag B7 (voorbeeldantwoord van het team)', plaats: 'vraag B7, herstel' };
  equal(P.bronNaam(bron), bron.titel);
  equal(P.bronSoortVan(bron), 'voorbeeld-toetsantwoord, niet van de inkoper');
  const [x] = P.toetsantwoorden({ toetsantwoorden: [{ vraag: 'B7', onderwerp: 'Herstel', vraagtekst: 'Hoe lang?', antwoord: 'tot-8-uur', label: 'tot-8-uur', waarde: '8 uur', grootheden: ['hersteltijd'], herkomst: 'voorbeeldantwoord van het team' }] });
  deepEqual([x.vraagId, x.vraag, x.onderwerp, x.voorbeeld], ['B7', 'Hoe lang?', 'Herstel', true]);
});

test('toetsantwoorden: één vorm, met nummer of tekst als vraag; leeg als het veld ontbreekt', () => {
  deepEqual(P.toetsantwoorden(A.meetbaar), []);
  const [b7, b3] = P.toetsantwoorden(B.meetbaar);
  deepEqual([b7.vraagId, b7.vraag, b7.antwoordId, b7.label, b7.waarde], ['B7', null, 'b', 'Binnen een werkdag', '24 uur']);
  deepEqual(b7.grootheden, [{ grootheid: 'hersteltijd', naam: 'Hersteltijd', voorstelId: 'voorstel:hersteltijd' }]);
  deepEqual([b3.vraagId, b3.vraag, b3.antwoordId, b3.waarde], ['B3', 'Is uitval maatschappelijk ontwrichtend?', 'nee', null]);
});
