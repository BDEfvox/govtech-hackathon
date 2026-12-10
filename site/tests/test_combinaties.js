'use strict';
var assert = require('assert');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'consensus'].forEach(function (f) {
  try { require(path.join(__dirname, '..', 'js', f + '.js')); } catch (e) { if (f !== 'consensus') throw e; }
});
var CS = globalThis.CS, I = CS.indeling;
var aantal = 0;
function test(naam, fn) {
  try { fn(); aantal++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.message)); process.exitCode = 1; }
}
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
function rang(n) { return NIV.indexOf(n); }
// Kolommen met alleen een kolomkop: de combinatieregels werken op de kop.
function maakState(namen, extra) {
  var s = { aankoop: { kritikaliteit: 'kern' }, kolommen: namen.map(function (n, i) { return { id: 'k' + (i + 1), naam: n, itemId: null, soort: 'onbekend', regelId: null }; }), verplaatsingen: {} };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}
function niveauVan(state, naam) {
  var k = state.kolommen.filter(function (x) { return x.naam === naam; })[0];
  return I.niveauVoorKolom(state, k);
}
function groepenVan(naam) { return I.kolomGroepen({ naam: naam }); }

test('regels: groepen van elke regel bestaan', function () {
  var ids = {};
  CS.veldgroepen.forEach(function (g) { ids[g.id] = 1; });
  assert.strictEqual(CS.veldgroepen.length, 21);
  assert.strictEqual(CS.combinatieregels.length, 15);
  CS.combinatieregels.forEach(function (rg) {
    assert.ok(rg.status);
    rg.groepen.forEach(function (x) { assert.ok(ids[x], rg.id + ': ' + x); });
  });
});

test('woorddeel: geen losse substring, camelCase en scheidingstekens tellen', function () {
  assert.deepStrictEqual(groepenVan('BSN_nummer'), ['bsn']);
  assert.ok(groepenVan('geboorteDatum').indexOf('geboortedatum') >= 0);
  assert.ok(groepenVan('Achternaam').indexOf('naam') >= 0);
  assert.ok(groepenVan('e-mailadres').indexOf('email') >= 0);
  assert.ok(groepenVan('mailadres').indexOf('email') >= 0);
  assert.ok(groepenVan('telefoonnummer').indexOf('telefoon') < 0, 'substring telt niet');
  assert.ok(groepenVan('telefoon_privé').indexOf('telefoon') >= 0);
  assert.ok(groepenVan('naamgeving').indexOf('naam') < 0, 'naamgeving: naam is geen heel woorddeel');
  assert.ok(groepenVan('productNaam').indexOf('naam') >= 0, 'camelCase wordt gesplitst');
});

test('naam_product: telt als naam? (zie melding)', function () {
  // Een woorddeel-regel kan naam_product niet uitsluiten: "naam" is hier een heel woorddeel.
  var telt = groepenVan('naam_product').indexOf('naam') >= 0;
  console.log('INFO: naam_product telt als groep naam: ' + telt + ' (woorddeel-regel sluit dit niet uit)');
});

test('1. losse telefoon_privé-kolom: geen opschaling', function () {
  var s = maakState(['telefoon_privé']);
  assert.strictEqual(I.combinaties(s).length, 0);
  var u = niveauVan(s, 'telefoon_privé');
  assert.ok(!u.redenen.some(function (r) { return /^combinatie:/.test(r); }));
  assert.ok(!u.losgekoppeld);
});

test('2. volledige combinatie: alle leden >= minSeal', function () {
  var namen = ['bsn', 'geboortedatum', 'achternaam', 'telefoon'];
  var s = maakState(namen);
  var c = I.combinaties(s).filter(function (x) { return x.regel.id === 'bsn-geboorte-naam'; });
  assert.strictEqual(c.length, 1);
  ['bsn', 'geboortedatum', 'achternaam'].forEach(function (n) {
    assert.ok(rang(niveauVan(s, n).niveau) >= rang('seal4'), n);
  });
});

test('3. onvolledige combinatie: geen opschaling', function () {
  var s = maakState(['bsn', 'geboortedatum']);
  assert.strictEqual(I.combinaties(s).filter(function (c) { return c.regel.id === 'bsn-geboorte-naam'; }).length, 0);
  var basis = maakState(['geboortedatum']);
  assert.strictEqual(niveauVan(s, 'geboortedatum').niveau, niveauVan(basis, 'geboortedatum').niveau);
});

test('4. na splitsing bevat geen lager compartiment een volledige combinatie', function () {
  var namen = ['bsn', 'geboortedatum', 'achternaam'];
  var s = maakState(namen);
  s.kolommen.forEach(function (k) { s.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
  var comps = I.compartimenten(s);
  var rg = CS.combinatieregels.filter(function (r) { return r.id === 'bsn-geboorte-naam'; })[0];
  comps.forEach(function (c) {
    if (rang(c.niveau) >= rang(rg.minSeal)) return;
    var inh = {};
    c.kolommen.forEach(function (e) { I.kolomGroepen(e.kolom).forEach(function (g) { inh[g] = 1; }); });
    assert.ok(!rg.groepen.every(function (g) { return inh[g]; }), 'volledige combinatie in ' + c.niveau);
  });
  var s2 = maakState(namen);
  s2.kolommen.forEach(function (k) { if (k.naam !== 'bsn') s2.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
  var c2 = I.compartimenten(s2);
  var laag = c2.filter(function (c) { return c.niveau === 'seal1'; })[0];
  assert.ok(laag && laag.losgekoppeld);
  assert.ok(laag.kolommen.every(function (e) { return e.losgekoppeld === true; }));
  assert.ok(rang(niveauVan(s2, 'bsn').niveau) >= rang('seal3'));
});

test('5. reden, motivering, ontwerpregel en status aanwezig', function () {
  var s = maakState(['bsn', 'geboortedatum', 'achternaam']);
  var u = niveauVan(s, 'achternaam');
  var r = u.redenen.filter(function (x) { return /^combinatie: /.test(x); })[0];
  assert.ok(r, 'reden met combinatie');
  CS.combinatieregels.forEach(function (rg) {
    ['grondslag', 'feiten', 'afweging', 'conclusie'].forEach(function (v) { assert.ok(rg.motivering[v], rg.id + ' ' + v); });
    assert.ok(rg.ontwerpregel && rg.bronnen);
  });
  var rg = CS.combinatieregels.filter(function (x) { return x.id === 'bsn-geboorte-naam'; })[0];
  assert.ok(r.indexOf(rg.motivering.afweging) > 0);
  assert.ok(r.indexOf(rg.ontwerpregel) > 0);
  assert.ok(r.indexOf('status: ' + rg.status) > 0);
});

console.log(aantal + ' tests geslaagd');
