'use strict';
var assert = require('assert');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, I = CS.indeling;
var aantal = 0;
function test(naam, fn) {
  try { fn(); aantal++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.message)); process.exitCode = 1; }
}
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
function rang(n) { return NIV.indexOf(n); }
function maakState(namen, extra) {
  var s = { aankoop: { kritikaliteit: 'kern' }, groepen: { openbaar: { b: 1, i: 1, v: 'openbaar', aangepast: true } }, kolommen: namen.map(function (n, i) { return { id: 'k' + (i + 1), naam: n, itemId: null, soort: 'openbaar', regelId: null, reden: '', handmatig: false }; }) };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}
function uitkomst(state, naam) {
  var k = state.kolommen.filter(function (x) { return x.naam === naam; })[0];
  return { met: I.niveauVoorKolom(state, k), basis: I.niveauVoorGroep('kern', { b: 3, i: 3, v: 'vertrouwelijk' }, 'persoonsgegevens') };
}
function heeftKruisReden(u) { return u.redenen.some(function (r) { return r.indexOf('kruisbesmetting') === 0; }); }

test('bron bevat 7 koppelsleutels', function () {
  assert.strictEqual(CS.kruisbesmetting.sleutels.length, 7);
});
test('bsn wordt minstens SEAL-4 met reden', function () {
  var s = maakState(['BSN']);
  var u = uitkomst(s, 'BSN').met;
  assert.ok(rang(u.niveau) >= 4, u.niveau);
  assert.ok(heeftKruisReden(u));
});
test('kenteken wordt minstens SEAL-3 met reden', function () {
  var s = maakState(['Kenteken']);
  var u = uitkomst(s, 'Kenteken').met;
  assert.ok(rang(u.niveau) >= 3, u.niveau);
  assert.ok(heeftKruisReden(u));
});
test('e-mail wordt minstens SEAL-2', function () {
  var u = uitkomst(maakState(['E-mail']), 'E-mail').met;
  assert.ok(rang(u.niveau) >= 2, u.niveau);
  assert.ok(heeftKruisReden(u));
});
test('naam alleen is geen koppelsleutel, naam met geboortedatum wel', function () {
  var alleen = uitkomst(maakState(['Achternaam']), 'Achternaam').met;
  assert.ok(!heeftKruisReden(alleen));
  var s = maakState(['Achternaam', 'Geboortedatum']);
  assert.ok(heeftKruisReden(uitkomst(s, 'Achternaam').met));
  assert.ok(rang(uitkomst(s, 'Geboortedatum').met.niveau) >= 3);
});
test('kolom zonder koppelsleutel krijgt geen kruisbesmetting-reden', function () {
  var u = uitkomst(maakState(['Omschrijving']), 'Omschrijving').met;
  assert.ok(!heeftKruisReden(u));
});
test('niveau gaat nooit omlaag en handmatige keuze blijft staan', function () {
  var s = maakState(['IBAN']);
  s.verplaatsingen = { k1: { niveau: 'seal1', reden: 'test' } };
  var u = uitkomst(s, 'IBAN').met;
  assert.strictEqual(u.niveau, 'seal1');
  assert.ok(!heeftKruisReden(u));
  var s2 = maakState(['IBAN']);
  assert.ok(rang(uitkomst(s2, 'IBAN').met.niveau) >= 3);
});
test('zonder CS.kruisbesmetting verandert er niets', function () {
  var bewaard = CS.kruisbesmetting;
  CS.kruisbesmetting = undefined;
  var u = uitkomst(maakState(['BSN']), 'BSN').met;
  CS.kruisbesmetting = bewaard;
  assert.ok(!heeftKruisReden(u));
});
test('redenen bevatten de woorden voorbeeldmatrix en kernproces niet', function () {
  var s = maakState(['BSN', 'Kenteken', 'Omschrijving']);
  s.kolommen.forEach(function (k) {
    var t = I.niveauVoorKolom(s, k).redenen.join(' ').toLowerCase();
    assert.ok(t.indexOf('voorbeeldmatrix') < 0 && t.indexOf('kernproces') < 0, t);
  });
});
console.log(aantal + ' tests geslaagd');
