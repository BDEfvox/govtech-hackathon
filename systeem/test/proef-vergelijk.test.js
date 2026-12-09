// "Wat verschilt en waarom" en de antwoorden uit de classificatietoets (ui/proef/proef-data.js), op kleine fixtures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from '../ui/proef/proef-data.js';
import * as kern from '../src/meetbaar.js';

const lees = (pad) => JSON.parse(fs.readFileSync(new URL(pad, import.meta.url), 'utf8'));
const A = P.controleerOpname(lees('./fixtures/vergelijk-a.json'));
const B = P.controleerOpname(lees('./fixtures/vergelijk-b.json'));
const ids = (kant) => kant.groepen.flatMap((g) => g.clausules.map((c) => c.id));

test('vergelijk: niveau, tendersoort en opdracht per casus', () => {
  const v = P.vergelijk(A, B);
  assert.equal(v.a.niveau, 3);
  assert.equal(v.b.niveau, 2);
  assert.equal(v.a.tendersoort, 'ict-zaak');
  assert.equal(v.a.leveringsmodel, 'saas');
  assert.equal(v.b.leveringsmodel, null, 'zonder OPDRACHT in het spoor wordt niets verzonnen');
  assert.equal(v.a.openPlekken, 2);
});

test('vergelijk: clausules die maar in één casus gekozen zijn, met de regel en reden van de andere, scope eerst', () => {
  const v = P.vergelijk(A, B);
  assert.equal(v.gedeeld, 1);
  assert.equal(v.alleenA.aantal, 2);
  assert.deepEqual(v.alleenA.groepen.map((g) => g.regel), ['R-DATASOORT', 'R-NIVEAU']);
  assert.deepEqual(ids(v.alleenA), ['bsn', 'locatie-3']);
  assert.equal(v.alleenA.groepen[0].clausules[0].reden, 'Vervalt: de scope bevat geen bsn.');
  assert.equal(v.alleenA.groepen[0].clausules[0].groep, 'datasoort');
  assert.deepEqual(ids(v.alleenB), ['register', 'locatie-2']);
});

test('vergelijk: een clausule die de andere opname niet noemt, krijgt geen verzonnen reden', () => {
  const zonder = structuredClone(B);
  zonder.meetbaar.selectie.afvallers = [];
  const v = P.vergelijk(A, zonder);
  assert.deepEqual(v.alleenA.groepen.map((g) => [g.regel, g.uitleg]), [[null, 'reden onbekend']]);
  assert.match(v.alleenA.groepen[0].clausules[0].reden, /geen reden bekend/);
});

test('vergelijk: per grootheid waarde, bron en zekerheid naast elkaar, met de reden als ze ergens ontbreekt', () => {
  const g = Object.fromEntries(P.vergelijk(A, B).grootheden.map((x) => [x.grootheid, x]));
  assert.equal(g.hersteltijd.verschil, 'anders');
  assert.deepEqual([g.hersteltijd.a.waarde, g.hersteltijd.a.bron, g.hersteltijd.a.zekerheid], ['8 uur', 'BIA A, deel 1', 80]);
  assert.equal(g.hersteltijd.b.bron, 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const leeg = structuredClone(B);
  leeg.meetbaar.voorstellen[0].waarde = null;
  assert.equal(P.vergelijk(A, leeg).grootheden[0].verschil, 'zonder-waarde');
  assert.equal(P.vergelijk(leeg, leeg).grootheden[0].verschil, 'zonder-waarde', 'twee keer geen waarde is niet "gelijk"');
  assert.equal(g.meldtermijn.verschil, 'alleen-a');
  assert.equal(g.meldtermijn.b, null);
  assert.deepEqual(g.meldtermijn.waarom.map((w) => [w.id, w.regel]), [['bsn', 'R-DATASOORT']]);
  assert.equal(g.actualiteit.verschil, 'alleen-b');
  assert.equal(g.actualiteit.b.bron, null, 'zonder waarde geen bron');
  assert.deepEqual(g.actualiteit.waarom.map((w) => w.id), ['register']);
});

test('vergelijk: spiegelbeeld bij omdraaien, en de opnames blijven ongewijzigd', () => {
  const [kopieA, kopieB] = [structuredClone(A), structuredClone(B)];
  const ab = P.vergelijk(A, B);
  const ba = P.vergelijk(B, A);
  assert.deepEqual(ab.alleenA, ba.alleenB);
  assert.deepEqual(ab.alleenB, ba.alleenA);
  assert.equal(ab.gedeeld, ba.gedeeld);
  const spiegel = { 'alleen-a': 'alleen-b', 'alleen-b': 'alleen-a' };
  for (const x of ab.grootheden) {
    const y = ba.grootheden.find((g) => g.grootheid === x.grootheid);
    assert.equal(y.verschil, spiegel[x.verschil] ?? x.verschil);
    assert.deepEqual(y.a, x.b);
  }
  assert.deepEqual([A, B], [kopieA, kopieB]);
});

test('toets: een kandidaat uit de classificatietoets heeft geen passage, plaats of url nodig', () => {
  const m = B.meetbaar;
  const g = P.grootheden(B, m).find((x) => x.grootheid === 'hersteltijd');
  assert.equal(g.bronSoort, 'toetsantwoord van de inkoper');
  assert.equal(g.label, g.bronSoort);
  assert.equal(g.voorsteller, 'regel');
  assert.deepEqual(g.passages, []);
  assert.equal(P.bronNaam(g.bron), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const keten = P.plekKeten(B, m, m.clausules[1].openPlekken[0]);
  const stap = keten.find((s) => s.stap === 'Voorstel');
  assert.equal(stap.wie, 'regel');
  assert.match(stap.tekst, /Classificatietoets, vraag B7/);
  assert.equal(P.voorsteller({ bron: g.bron, passageIds: ['toets:B7#1'] }), 'taalmodel');
  assert.equal(P.bronSoortVan({ bronId: 'inkoper:1', soort: 'inkoper' }), 'document van de inkoper');
});

test('toets: een toetsantwoord als alternatief kiezen loopt door de kern tot in het PvE', () => {
  const opname = lees('../ui/proef/meetbaar-zaaksysteem-saas.json');
  const v = opname.meetbaar.voorstellen.find((x) => x.id === 'voorstel:hersteltijd');
  v.alternatieven = [{ waarde: '24 uur', citaat: 'Vraag? Antwoord: binnen 24 uur.', bron: { bronId: 'toets:B7', soort: 'inkoper' }, controles: { citaatInBron: true, waardeInCitaat: true }, zekerheid: 80, label: 'toetsantwoord van de inkoper' }];
  const actie = P.actieAlternatief(opname.meetbaar, v.id, 0, 'test', '2026-12-10T09:00:00.000Z');
  assert.equal(actie.reden, 'alternatief uit Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const m = P.probeerActie(opname.meetbaar, actie, kern);
  const bronnen = kern.maakMeetbaarPve(m).clausules.flatMap((c) => c.bronnen).filter((b) => b.bronId === 'toets:B7');
  assert.ok(bronnen.length);
  assert.equal(P.bronNaam(bronnen[0]), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
});

test('toets: een voorbeeldantwoord van het team heet nergens antwoord van de inkoper', () => {
  const bron = { bronId: 'toets:B7', soort: 'inkoper', titel: 'Classificatietoets, vraag B7 (voorbeeldantwoord van het team)', plaats: 'vraag B7, herstel' };
  assert.equal(P.bronNaam(bron), bron.titel);
  assert.equal(P.bronSoortVan(bron), 'voorbeeld-toetsantwoord, niet van de inkoper');
  const [x] = P.toetsantwoorden({ toetsantwoorden: [{ vraag: 'B7', onderwerp: 'Herstel', vraagtekst: 'Hoe lang?', antwoord: 'tot-8-uur', label: 'tot-8-uur', waarde: '8 uur', grootheden: ['hersteltijd'], herkomst: 'voorbeeldantwoord van het team' }] });
  assert.deepEqual([x.vraagId, x.vraag, x.onderwerp, x.voorbeeld], ['B7', 'Hoe lang?', 'Herstel', true]);
});

test('toetsantwoorden: één vorm, met nummer of tekst als vraag; leeg als het veld ontbreekt', () => {
  assert.deepEqual(P.toetsantwoorden(A.meetbaar), []);
  const [b7, b3] = P.toetsantwoorden(B.meetbaar);
  assert.deepEqual([b7.vraagId, b7.vraag, b7.antwoordId, b7.label, b7.waarde], ['B7', null, 'b', 'Binnen een werkdag', '24 uur']);
  assert.deepEqual(b7.grootheden, [{ grootheid: 'hersteltijd', naam: 'Hersteltijd', voorstelId: 'voorstel:hersteltijd' }]);
  assert.deepEqual([b3.vraagId, b3.vraag, b3.antwoordId, b3.waarde], ['B3', 'Is uitval maatschappelijk ontwrichtend?', 'nee', null]);
});
