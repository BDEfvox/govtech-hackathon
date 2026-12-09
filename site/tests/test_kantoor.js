'use strict';
// Terugkoppeling naar het Kantoor: pure functies in js/kantoor.js.
var assert = require('assert');
var path = require('path');
require(path.join(__dirname, '..', 'js', 'kantoor.js'));
var K = globalThis.CS.kantoor;
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
var CTX = { tendersoort: 'ict-saas', organisatie: 'Gemeente Test', sealNiveau: 3 };
function weg(w, extra) { return K.weghalen(w, Object.assign({ eisId: 'e1', titel: 'Eis een', keuze: 'tender', toelichting: 'Past niet bij deze tender.', context: CTX }, extra || {}), { nu: '2026-01-01T10:00:00Z' }); }

test('weghalen zonder keuze wordt niet opgeslagen', function () {
  var r = weg([], { keuze: '' });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0); assert.ok(/Kies eerst/.test(r.fout));
});
test('weghalen met onbekende keuze wordt niet opgeslagen', function () {
  assert.strictEqual(weg([], { keuze: 'anders' }).ok, false);
});
test('weghalen zonder toelichting wordt niet opgeslagen', function () {
  var r = weg([], { toelichting: '   ' });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0);
});
test('wettelijke eis is niet weg te halen', function () {
  var r = weg([], { wettelijk: true });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0);
});
test('weghalen legt alle velden vast', function () {
  var r = weg([]);
  assert.strictEqual(r.ok, true);
  var x = r.wachtrij[0];
  assert.strictEqual(x.eisId, 'e1'); assert.strictEqual(x.plusmin, '-'); assert.strictEqual(x.keuze, 'tender');
  assert.strictEqual(x.toelichting, 'Past niet bij deze tender.'); assert.strictEqual(x.tendersoort, 'ict-saas');
  assert.strictEqual(x.organisatie, 'Gemeente Test'); assert.strictEqual(x.sealNiveau, 3);
  assert.strictEqual(x.tijdstip, '2026-01-01T10:00:00Z'); assert.strictEqual(x.status, 'bij het Kantoor');
});
test('dezelfde eis twee keer weghalen mag niet', function () {
  var r = weg(weg([]).wachtrij);
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 1);
});
test('toevoegen vraagt titel, tekst, keuze en toelichting', function () {
  var basis = { titel: 'Eigen eis', tekst: 'De leverancier doet X.', keuze: 'systeemfout', toelichting: 'Ontbreekt in het systeem.', context: CTX };
  ['titel', 'tekst', 'keuze', 'toelichting'].forEach(function (veld) {
    var inv = Object.assign({}, basis); inv[veld] = '';
    assert.strictEqual(K.toevoegen([], inv).ok, false, veld);
  });
  var r = K.toevoegen([], basis);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.wachtrij[0].plusmin, '+'); assert.strictEqual(r.wachtrij[0].eisId, null);
  assert.strictEqual(r.wachtrij[0].nieuweEis.titel, 'Eigen eis');
});
test('de invoerlijst wordt niet veranderd (puur)', function () {
  var w = []; var r = weg(w);
  assert.strictEqual(w.length, 0); assert.strictEqual(r.wachtrij.length, 1);
});
test('blokkade staat aan met een wijziging en uit zonder', function () {
  assert.strictEqual(K.magDownloaden([]).mag, true);
  var m = K.magDownloaden(weg([]).wachtrij);
  assert.strictEqual(m.mag, false); assert.ok(m.reden.length > 10); assert.strictEqual(m.aantal, 1);
  assert.strictEqual(K.aantal(weg([]).wachtrij), 1);
});
test('terugzetten haalt de blokkade weer weg', function () {
  var r = weg([]);
  var t = K.terugzetten(r.wachtrij, r.wijziging.id);
  assert.strictEqual(t.ok, true); assert.strictEqual(t.wachtrij.length, 0);
  assert.strictEqual(K.magDownloaden(t.wachtrij).mag, true);
  assert.strictEqual(K.terugzetten(r.wachtrij, 'w-99').ok, false);
});
test('weggehaald vindt de eis in de wachtrij', function () {
  var w = weg([]).wachtrij;
  assert.ok(K.weggehaald(w, 'e1')); assert.strictEqual(K.weggehaald(w, 'e2'), null);
});
test('export is parsebare JSON met alle wijzigingen', function () {
  var w = weg([]).wachtrij;
  w = K.toevoegen(w, { titel: 'T', tekst: 'X', keuze: 'tender', toelichting: 'Nodig.', context: CTX }).wachtrij;
  var d = JSON.parse(K.exportJson(w, CTX));
  assert.strictEqual(d.soort, 'terugkoppeling voor het Kantoor'); assert.strictEqual(d.aantal, 2);
  assert.strictEqual(d.wijzigingen.length, 2); assert.strictEqual(d.organisatie, 'Gemeente Test');
  assert.deepStrictEqual(JSON.parse(K.exportJson([], CTX)).wijzigingen, []);
});
test('state-hulp leest en schrijft state.aanpassingen.kantoor', function () {
  var s = {};
  assert.deepStrictEqual(K.vanState(s), []);
  K.zetInState(s, weg([]).wachtrij);
  assert.strictEqual(K.vanState(s).length, 1);
});
console.log(n + ' tests geslaagd');
