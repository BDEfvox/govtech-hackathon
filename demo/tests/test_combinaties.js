'use strict';
var assert = require('assert');
var path = require('path');
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinaties', 'indeling', 'consensus'].forEach(function (f) {
  try { require(path.join(__dirname, '..', 'js', f + '.js')); } catch (e) { if (f !== 'consensus') throw e; }
});
var CS = globalThis.CS, I = CS.indeling;
var aantal = 0;
function test(naam, fn) {
  try { fn(); aantal++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.message)); process.exitCode = 1; }
}
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
function rang(n) { return NIV.indexOf(n); }
function kol(item, n) {
  var h = I.herkenKolom(item);
  return { id: 'k' + n, naam: item, itemId: item, soort: (CS.catalogus.items.filter(function (i) { return i.id === item; })[0] || {}).soort, regelId: item };
}
function maakState(ids, extra) {
  var s = { aankoop: { kritikaliteit: 'kern' }, kolommen: ids.map(function (id, n) { return kol(id, n + 1); }), verplaatsingen: {} };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}
function niveauVan(state, id) {
  var k = state.kolommen.filter(function (x) { return x.itemId === id; })[0];
  return I.niveauVoorKolom(state, k);
}

test('regels: soorten bestaan in catalogus', function () {
  var ids = {};
  CS.catalogus.items.forEach(function (i) { ids[i.id] = 1; });
  assert.ok(CS.combinaties.length >= 5);
  CS.combinaties.forEach(function (rg) {
    assert.strictEqual(rg.status, 'voorlopig');
    rg.soorten.forEach(function (s) { [].concat(s).forEach(function (x) { assert.ok(ids[x], rg.id + ': ' + x); }); });
  });
});

test('1. losse telefoonnummer-kolom: geen opschaling', function () {
  var s = maakState(['a-identiteit-telefoon']);
  assert.strictEqual(I.combinaties(s).length, 0);
  var u = niveauVan(s, 'a-identiteit-telefoon');
  assert.ok(!u.redenen.some(function (r) { return /^combinatie:/.test(r); }));
  assert.ok(!u.losgekoppeld);
});

test('2. volledige combinatie: alle leden >= minNiveau', function () {
  var ids = ['a-identiteit-bsn', 'a-identiteit-geboortedatum', 'a-identiteit-telefoon', 'a-identiteit-pasfoto'];
  var s = maakState(ids);
  var c = I.combinaties(s);
  assert.ok(c.length >= 1);
  ['a-identiteit-bsn', 'a-identiteit-geboortedatum', 'a-identiteit-telefoon'].forEach(function (id) {
    assert.ok(rang(niveauVan(s, id).niveau) >= rang('seal3'), id);
  });
});

test('3. onvolledige combinatie: geen opschaling', function () {
  var s = maakState(['a-identiteit-bsn', 'a-identiteit-geboortedatum']);
  assert.strictEqual(I.combinaties(s).filter(function (c) { return c.regel.id === 'c-bsn-geboorte-contact'; }).length, 0);
  var basis = maakState(['a-identiteit-geboortedatum']);
  assert.strictEqual(niveauVan(s, 'a-identiteit-geboortedatum').niveau, niveauVan(basis, 'a-identiteit-geboortedatum').niveau);
});

test('minAantal: gedeeltelijke aanwezigheid telt', function () {
  var orig = CS.combinaties;
  CS.combinaties = [{ id: 'x', naam: 'X', soorten: ['a-identiteit-bsn', 'a-identiteit-geboortedatum', 'a-identiteit-telefoon'], minAantal: 2, minNiveau: 'seal3', motivering: { feiten: 'f', afweging: 'a', conclusie: 'c' }, status: 'voorlopig' }];
  try {
    assert.strictEqual(I.combinaties(maakState(['a-identiteit-bsn', 'a-identiteit-telefoon'])).length, 1);
    assert.strictEqual(I.combinaties(maakState(['a-identiteit-bsn'])).length, 0);
  } finally { CS.combinaties = orig; }
});

test('4. na splitsing bevat geen lager compartiment een volledige combinatie', function () {
  var ids = ['a-identiteit-bsn', 'a-identiteit-geboortedatum', 'a-identiteit-telefoon'];
  var s = maakState(ids);
  // Gebruiker verplaatst alle leden handmatig naar een laag niveau.
  s.kolommen.forEach(function (k) { s.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
  var comps = I.compartimenten(s);
  var rg = CS.combinaties.filter(function (r) { return r.id === 'c-bsn-geboorte-contact'; })[0];
  comps.forEach(function (c) {
    if (rang(c.niveau) >= rang(rg.minNiveau)) return;
    var inhoud = c.kolommen.map(function (e) { return e.kolom.itemId; });
    var volledig = rg.soorten.every(function (sl) { return [].concat(sl).some(function (x) { return inhoud.indexOf(x) >= 0; }); });
    assert.ok(!volledig, 'volledige combinatie in ' + c.niveau);
  });
  // Een lid hoger, de rest blijft lager en is losgekoppeld.
  var s2 = maakState(ids);
  s2.kolommen.forEach(function (k) { if (k.itemId !== 'a-identiteit-bsn') s2.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
  var c2 = I.compartimenten(s2);
  var laag = c2.filter(function (c) { return c.niveau === 'seal1'; })[0];
  assert.ok(laag && laag.losgekoppeld);
  assert.ok(laag.kolommen.every(function (e) { return e.losgekoppeld === true; }));
  assert.ok(rang(niveauVan(s2, 'a-identiteit-bsn').niveau) >= rang('seal3'));
});

test('5. reden en motivering aanwezig', function () {
  var s = maakState(['a-identiteit-bsn', 'a-identiteit-geboortedatum', 'a-identiteit-email']);
  var u = niveauVan(s, 'a-identiteit-email');
  var r = u.redenen.filter(function (x) { return /^combinatie: /.test(x); })[0];
  assert.ok(r, 'reden met combinatie');
  CS.combinaties.forEach(function (rg) {
    ['grondslag', 'feiten', 'afweging', 'conclusie'].forEach(function (v) { assert.ok(rg.motivering[v], rg.id + ' ' + v); });
    assert.ok(rg.bron);
  });
  assert.ok(r.indexOf(CS.combinaties[0].motivering.afweging) > 0);
});

console.log(aantal + ' tests geslaagd');
