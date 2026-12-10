'use strict';
var assert = require('assert');
var path = require('path');
['hulp', 'vergelijkbare-tenders', 'aanbevelingen'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CS = globalThis.CS, A = CS.aanbevelingen, D = CS.vergelijkbareTenders;
var n = 0;
function test(naam, fn) { try { fn(); n++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + e.message); process.exitCode = 1; } }
test('data aanwezig, max 60 per soort', function () {
  assert.ok(Object.keys(D.t).length > 50);
  Object.keys(D.t).forEach(function (k) { assert.ok(D.t[k].length <= 60); });
});
test('lege tekst geeft niets', function () { var r = A.geef('   '); assert.deepStrictEqual(r, { tenders: [], onderwerpen: [] }); });
test('alleen stopwoorden geeft niets', function () { assert.strictEqual(A.geef('de van het een').tenders.length, 0); });
test('catering vindt cateringtenders met link', function () {
  var r = A.geef('Wij zoeken cateringdienstverlening en bedrijfsrestaurant');
  assert.ok(r.tenders.length > 0);
  assert.ok(/^https:\/\/www\.tenderned\.nl\//.test(r.tenders[0].url));
  assert.ok(r.tenders[0].organisatie && r.tenders[0].jaar > 2000);
});
test('maximaal opgegeven aantal, aflopend op score', function () {
  var r = A.geef('onderhoud sporthal bouwen', { max: 3 });
  assert.ok(r.tenders.length <= 3);
  for (var i = 1; i < r.tenders.length; i++) assert.ok(r.tenders[i - 1].score >= r.tenders[i].score);
});
test('tendersoort beperkt de resultaten', function () {
  var r = A.geef('catering', { tendersoort: 'fac-catering' });
  var titels = D.t['fac-catering'].map(function (x) { return x[0]; });
  r.tenders.forEach(function (t) { assert.ok(titels.indexOf(t.titel) >= 0); });
});
test('onbekende tendersoort valt terug op alle', function () {
  assert.ok(A.geef('catering', { tendersoort: 'bestaat-niet' }).tenders.length > 0);
});
test('onderwerpen staan nog niet in de tekst', function () {
  var r = A.geef('catering diensten');
  r.onderwerpen.forEach(function (o) { assert.ok('catering diensten'.indexOf(o.tekst.toLowerCase()) < 0); assert.ok(o.aantal >= 1); });
});
test('deterministisch', function () {
  assert.deepStrictEqual(A.geef('software licenties'), A.geef('software licenties'));
});
test('eigen data wordt gebruikt', function () {
  var d = { o: ['Org'], c: ['Fietsenstalling'], p: 'https://x/', t: { a: [['Nieuwe fietsenstalling station', 0, 2020, 0, '1']] } };
  var r = A.geef('fietsenstalling', { data: d });
  assert.strictEqual(r.tenders[0].url, 'https://x/1');
});
console.log(n + ' tests geslaagd');
