import test from 'node:test';
import assert from 'node:assert/strict';
import { naslag, stelVoor } from '../naslag.js';
import { BUNDEL, CS, gecorrigeerd } from './niveau-hulp.js';

test('naslag: dezelfde keuzelijsten als de oude site', () => {
  const nieuw = naslag(BUNDEL);
  assert.equal(nieuw.bundel, BUNDEL.versie);
  assert.equal(nieuw.tendersoorten.length, 107);
  assert.deepEqual(nieuw.matrix.map((r) => r.cellen), CS.matrix.tabel().rijen.map((r) => r.cellen));
  assert.deepEqual(nieuw.scopes.map((s) => [s.id, s.naam]), Object.entries(CS.selectie.scopes()).map(([id, s]) => [id, s.omschrijving]));
  assert.ok(nieuw.voorwaarden.length > 0 && nieuw.voorwaarden.every((v) => v.vraag));
  assert.deepEqual(nieuw.eisen.map((e) => [e.id, e.titel, e.hoofdstuk]), CS.selectieregels.eisen.map((e) => [e.id, e.titel, e.hoofdstuk]));
  assert.ok(nieuw.gegevenssoorten.every((g, i, a) => g.naam && g.voorbeeld && (!i || g.D >= a[i - 1].D)));
  // K en D per tendersoort: gelijk aan de site, behalve waar correcties.yaml een soort wijzigt.
  const oud = CS.tendersoorten.map((t) => { const m = CS.matrix.voorstel({ tender: t.id, datasoorten: [] }); return [t.id, t.label, t.groep, m.K, m.D]; });
  const zelfde = (lijst) => lijst.filter(([id]) => !gecorrigeerd(id));
  assert.deepEqual(zelfde(nieuw.tendersoorten.map((t) => [t.id, t.naam, t.groep, t.K, t.D])), zelfde(oud));
});

test('naslag geeft kopieën: een scherm kan de bundel niet wijzigen', () => {
  const eerste = naslag(BUNDEL);
  eerste.voorbeelden[0].invoer.naam = 'anders';
  eerste.namen.k[1] = 'anders';
  assert.notDeepEqual(naslag(BUNDEL).voorbeelden[0], eerste.voorbeelden[0]);
  assert.notEqual(naslag(BUNDEL).namen.k[1], 'anders');
});

test('stelVoor: tendersoort, gegevens en botsende richtlijn, met de gevonden woorden', () => {
  const v = stelVoor(BUNDEL, 'Een zaaksysteem met dossiers van inwoners en BSN, gehost in de Verenigde Staten.');
  assert.equal(v.tendersoorten[0].id, 'ict-zaak');
  assert.ok(v.tendersoorten[0].woorden.length > 0);
  assert.ok(v.gegevens.identificatienummer.includes('bsn'));
  assert.ok(v.gegevens.persoonsgegevens.length > 0);
  assert.deepEqual(v.meldingen.map((m) => [m.code, m.ernst]), [['richtlijn-botst', 'let-op']]);
  assert.match(v.meldingen[0].tekst, /verenigde staten/);
});

test('stelVoor: beste eerst, hele woorden en *, niets bij lege of onbekende tekst', () => {
  const bundel = { ...BUNDEL, herkenning: { soorten: { 'ict-saas': ['software'], 'ict-zaak': ['software', 'zaaksysteem', 'workflow'] }, naamwoorden: { 'ict-saas': ['software'], 'ict-zaak': ['zaaksysteem', 'workflow'] }, botsingen: [{ trefwoorden: ['vs', 'amerika*'], tekst: 'De eisen gaan voor.' }] } };
  const v = stelVoor(bundel, 'Software als zaaksysteem met workflow, Amerikaanse leverancier');
  assert.deepEqual(v.tendersoorten.map((t) => t.id), ['ict-zaak']);
  assert.equal(v.meldingen[0].tekst, 'Uw omschrijving noemt "amerikaanse". De eisen gaan voor.');
  assert.deepEqual(stelVoor(bundel, 'de vsa').meldingen, []);
  assert.deepEqual(stelVoor(BUNDEL, ''), { tendersoorten: [], gegevens: {}, uitgesloten: {}, antwoorden: {}, meldingen: [] });
  assert.deepEqual(stelVoor(BUNDEL, 'xyzzy'), { tendersoorten: [], gegevens: {}, uitgesloten: {}, antwoorden: {}, meldingen: [] });
});
