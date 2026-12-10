'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
var CS = globalThis.CS = globalThis.CS || {};
CS.regels = { versie: '0.1', status: 'voorbeeld', niveaus: [{ id: 'seal2', label: 'SEAL-2', naam: 'Datasoevereiniteit', maatregelen: 28 }, { id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 }],
  gegevenssoorten: [{ id: 'persoonsgegevens', label: 'Persoonsgegevens' }], matrix: {} };
var gevaar = '<script>alert(1)</script>';
CS.sjabloonTeksten = { disclaimer: 'Concept.', artikelen: [
  { id: 'a1', titel: 'Definities', hoofdstuk: 'Algemeen', niveaus: ['seal2', 'seal3'], leden: ['Lid een voor {{opdrachtgever}}.', 'Lid twee.'], toelichting: 'Uitleg A1', bron: 'Bron A1' },
  { id: 'a2', titel: 'Alleen SEAL-3', hoofdstuk: 'Algemeen', niveaus: ['seal3'], leden: ['Streng ' + gevaar], toelichting: gevaar },
  { id: 'a3', titel: 'Met motivering', hoofdstuk: 'Privacy', niveaus: ['seal3'], alsSoort: ['persoonsgegevens'], leden: ['Verwerk.'],
    motivering: { grondslag: 'AVG art. 28', feiten: 'Feit voor {{opdrachtgever}}.', afweging: 'Afweging uit data.', conclusie: 'Dus verplicht.' } }
] };
require(path.join(root, 'js', 'sjabloon.js'));
var S = CS.sjabloon;
var kol = function (n, r) { return { kolom: { naam: n, soort: 'persoonsgegevens', blad: 'B' }, redenen: r }; };
var comp3 = { niveau: 'seal3', soorten: ['persoonsgegevens'], kolommen: [kol('BSN', ['Reden een', 'Reden twee']), kol('Naam', ['Reden een'])] };
var comp2 = { niveau: 'seal2', soorten: [], kolommen: [kol('X', [])] };
var state = function (a) { return { aankoop: { naam: 'Zaak', organisatie: 'Gemeente ' + gevaar }, aanpassingen: a || {} }; };

function test(n, f) { f(); console.log('ok', n); }

test('eisen per niveau', function () {
  assert.deepStrictEqual(S.eisen(state(), comp3).map(function (e) { return e.id; }), ['a1', 'a2', 'a3']);
  assert.deepStrictEqual(S.eisen(state(), comp2).map(function (e) { return e.id; }), ['a1']);
  var e = S.eisen(state(), comp3)[0];
  assert.strictEqual(e.nr, 'E-01'); assert(e.tekst.indexOf('Lid twee.') > -1 && !e.aangepast);
});
test('motivering zonder veld', function () {
  var m = S.eisen(state(), comp3)[0].motivering;
  assert.strictEqual(m.grondslag, 'Bron A1');
  assert(m.feiten.indexOf('2 gegevens') > -1 && m.feiten.indexOf('Niveau: SEAL-3') > -1);
  assert(m.overweging.indexOf('Uitleg A1') > -1 && m.overweging.indexOf('Reden een') > -1);
  assert.strictEqual((m.overweging.match(/Reden een/g) || []).length, 1);
  assert.strictEqual(m.conclusie, 'Daarom geldt deze eis voor SEAL-3.');
  assert.strictEqual(S.eisen(state(), comp3)[1].motivering.grondslag, 'Geen bron opgegeven');
});
test('motivering met veld', function () {
  var m = S.eisen(state(), comp3)[2].motivering;
  assert.strictEqual(m.grondslag, 'AVG art. 28');
  assert(m.feiten.indexOf('Feit voor Gemeente') === 0 && m.feiten.indexOf('2 gegevens') > -1);
  assert(m.overweging.indexOf('Afweging uit data.') === 0);
  assert.strictEqual(m.conclusie, 'Dus verplicht.');
});
test('aanpassing en vervallen', function () {
  var st = state({ seal3: { a1: { tekst: 'Nieuwe tekst', motivering: 'Eigen motivering' }, a2: { vervallen: true } } });
  var l = S.eisen(st, comp3);
  assert(l[0].aangepast && l[0].tekst === 'Nieuwe tekst' && l[0].motiveringVrij === 'Eigen motivering');
  assert(l[1].vervallen && l[1].aangepast && l[1].nr === '');
  assert.strictEqual(l[2].nr, 'E-02');
  assert(S.eisen(st, comp2)[0].aangepast === false);
  var pve = S.pve(st, comp3).html;
  assert(pve.indexOf('Nieuwe tekst') > -1 && pve.indexOf('Alleen SEAL-3') < 0 && pve.indexOf('E-02') > -1);
  var mot = S.motivering(st, comp3).html;
  assert(mot.indexOf('Alleen SEAL-3') > -1 && mot.indexOf('Vervallen') > -1 && mot.indexOf('Eigen motivering') > -1);
  assert(mot.indexOf('Aangepast door de jurist: ja') > -1 && mot.indexOf('Gemaakt op') > -1);
  assert(S.maak(st, comp3).html.indexOf('Nieuwe tekst') > -1 && S.maak(st, comp3).html.indexOf('Alleen SEAL-3') < 0);
  assert(/^programma-van-eisen-seal3-zaak\.doc$/.test(S.pve(st, comp3).bestandsnaam));
  assert(/^motivering-seal3-zaak\.doc$/.test(S.motivering(st, comp3).bestandsnaam));
});
test('escaping', function () {
  [S.pve(state(), comp3), S.motivering(state(), comp3)].forEach(function (d) {
    assert(d.html.indexOf(gevaar) < 0 && d.voorbeeldHtml.indexOf(gevaar) < 0 && d.html.indexOf('&lt;script&gt;') > -1);
  });
});
test('peildatum', function () {
  CS.sjabloonTeksten.peildatum = '1 maart 2026';
  assert(S.motivering(state(), comp3).html.indexOf('Peildatum van de bronnen: 1 maart 2026') > -1);
});
