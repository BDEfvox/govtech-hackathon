'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'tendersoorten', 'indeling', 'consensus'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, C = CS.consensus;
var n = 0;
function test(naam, fn) { try { fn(); n++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.stack)); process.exitCode = 1; } }
var ITEMS = C.items();
function alles(b, i, v, k) {
  var a = {};
  ITEMS.forEach(function (x) { a[x.id] = x.type === 'B' ? b : x.type === 'I' ? i : x.type === 'V' ? v : k; });
  return a;
}
function item(stand, id) { return stand.items.filter(function (x) { return x.id === id; })[0]; }
var teller = 0;
function org() { return 'Testorg ' + (++teller) + ' ' + Date.now(); }

test('regels', function () {
  assert.strictEqual(C.regels.status, 'voorbeeld'); assert.strictEqual(C.regels.minBeoordelaars, 3); assert.strictEqual(C.regels.maxSpreiding, 1);
  assert.ok(ITEMS.some(function (x) { return x.id === 'B:persoonsgegevens'; }));
  assert.ok(!ITEMS.some(function (x) { return x.ref === 'onbekend'; }));
});
test('te weinig beoordelaars', function () {
  var o = org(); C.start(o);
  C.leverIn(o, { naam: 'A', rol: 'Jurist', ronde: 1, antwoorden: alles(3, 3, 'vertrouwelijk', 'kern') });
  C.leverIn(o, { naam: 'B', rol: 'CISO', ronde: 1, antwoorden: alles(3, 3, 'vertrouwelijk', 'kern') });
  var s = C.stand(o);
  assert.ok(s.items.every(function (x) { return x.status === 'te-weinig'; }));
  assert.strictEqual(s.overeenstemming, 0);
  assert.strictEqual(C.stelVast(o, 'x'), null);
});
test('mediaan naar boven en spreiding', function () {
  var o = org();
  [[3, 4], [4, 4], [4, 4]].forEach(function (p, k) { C.leverIn(o, { naam: 'P' + k, rol: 'x', ronde: 1, antwoorden: alles(p[0], p[1], 'geheim', 'kritiek') }); });
  var s = C.stand(o);
  assert.strictEqual(item(s, 'B:persoonsgegevens').uitkomst, 4);
  // vier beoordelaars: 3,3,4,4 -> mediaan 3,5 -> 4
  C.leverIn(o, { naam: 'P3', rol: 'x', ronde: 1, antwoorden: alles(3, 4, 'geheim', 'kritiek') });
  s = C.stand(o);
  assert.strictEqual(item(s, 'B:persoonsgegevens').uitkomst, 4); assert.strictEqual(item(s, 'B:persoonsgegevens').status, 'eens');
  assert.strictEqual(s.overeenstemming, 1);
});
test('verschil groter dan 1 geeft bespreken met hoogste score', function () {
  var o = org();
  [2, 3, 5].forEach(function (b, k) { C.leverIn(o, { naam: 'P' + k, rol: 'x', ronde: 1, antwoorden: alles(b, 3, 'vertrouwelijk', 'kern') }); });
  var x = item(C.stand(o), 'B:openbaar');
  assert.strictEqual(x.status, 'bespreken'); assert.strictEqual(x.uitkomst, 5);
  assert.strictEqual(item(C.stand(o), 'I:openbaar').status, 'eens');
});
test('V en kritikaliteit: meerderheid of strengste', function () {
  var o = org(), v = ['openbaar', 'vertrouwelijk', 'geheim'], k = ['kern', 'kern', 'kritiek'];
  [0, 1, 2].forEach(function (i) { C.leverIn(o, { naam: 'P' + i, rol: 'x', ronde: 1, antwoorden: alles(3, 3, v[i], k[i]) }); });
  var s = C.stand(o), xv = item(s, 'V:persoonsgegevens'), xk = item(s, 'K:ICT');
  assert.strictEqual(xv.status, 'bespreken'); assert.strictEqual(xv.uitkomst, 'geheim');
  assert.strictEqual(xk.status, 'eens'); assert.strictEqual(xk.uitkomst, 'kern');
  // precies de helft is geen meerderheid
  var o2 = org(), v2 = ['openbaar', 'openbaar', 'geheim', 'geheim'];
  v2.forEach(function (w, i) { C.leverIn(o2, { naam: 'Q' + i, rol: 'x', ronde: 1, antwoorden: alles(3, 3, w, 'kern') }); });
  assert.strictEqual(item(C.stand(o2), 'V:persoonsgegevens').status, 'bespreken');
});
test('ronde 2 alleen voor bespreken, strengste na twee rondes', function () {
  var o = org();
  [2, 3, 5].forEach(function (b, k) { C.leverIn(o, { naam: 'P' + k, rol: 'x', ronde: 1, antwoorden: alles(b, 3, 'vertrouwelijk', 'kern') }); });
  assert.strictEqual(C.volgendeRonde(o), 2);
  var r2 = C.itemsRonde2(o);
  assert.ok(r2.length > 0 && r2.every(function (x) { return x.type === 'B'; }));
  assert.ok(r2[0].ronde1.verdeling && !r2[0].ronde1.waarden.some(function (w) { return typeof w === 'string'; }));
  var a2 = {}; r2.forEach(function (x) { a2[x.id] = 2; });
  ['P0', 'P1'].forEach(function (nm) { C.leverIn(o, { naam: nm, rol: 'x', ronde: 2, antwoorden: a2 }); });
  assert.strictEqual(item(C.stand(o), r2[0].id).status, 'te-weinig');
  var a3 = {}; r2.forEach(function (x) { a3[x.id] = 5; });
  C.leverIn(o, { naam: 'P2', rol: 'x', ronde: 2, antwoorden: a3 });
  var s = C.stand(o), x = item(s, r2[0].id);
  assert.strictEqual(x.status, 'bespreken'); assert.strictEqual(x.uitkomst, 5); assert.ok(x.eindregel);
  assert.strictEqual(x.reden, 'Geen overeenstemming na twee rondes. De strengste waarde geldt.');
  assert.strictEqual(item(s, 'I:openbaar').status, 'eens');
  assert.ok(C.stelVast(o, 'Beheer'));
});
test('import ontdubbelt op naam en ronde', function () {
  var o = org();
  C.leverIn(o, { naam: 'Anna', rol: 'Jurist', ronde: 1, antwoorden: alles(3, 3, 'openbaar', 'kern') });
  var tekst = C.exporteer(o, { naam: 'anna' });
  assert.strictEqual(JSON.parse(tekst).beoordelingen.length, 1);
  var r = C.importeer(tekst); assert.ok(r.ok); assert.strictEqual(r.toegevoegd, 0);
  var t2 = JSON.parse(tekst); t2.beoordelingen[0].naam = 'Bert';
  r = C.importeer(JSON.stringify(t2)); assert.strictEqual(r.toegevoegd, 1);
  assert.strictEqual(C.beoordelingen(o, 1).length, 2);
  assert.strictEqual(C.importeer('geen json').ok, false);
});
test('vastgestelde indeling komt terug in bivVoorstel en kritikaliteit', function () {
  var o = org();
  var standaard = CS.indeling.bivVoorstel('openbaar', o);
  assert.strictEqual(standaard.vastgesteld, undefined);
  [0, 1, 2].forEach(function (i) { C.leverIn(o, { naam: 'P' + i, rol: 'x', ronde: 1, antwoorden: alles(5, 4, 'geheim', 'kritiek') }); });
  var v = C.stelVast(o, 'Beheer');
  assert.strictEqual(v.aantal, 3); assert.strictEqual(v.overeenstemming, 1);
  assert.strictEqual(C.vastgesteld(o).soorten.openbaar.b, 5);
  var b = CS.indeling.bivVoorstel('openbaar', o);
  assert.strictEqual(b.b, 5); assert.strictEqual(b.i, 4); assert.strictEqual(b.v, 'geheim');
  assert.ok(/^Vastgesteld door 3 beoordelaars van /.test(b.reden));
  var ts = CS.tendersoorten[0];
  var st = { aankoop: { organisatie: o, kritikaliteit: 'kern', tender: ts.id }, kolommen: [], verplaatsingen: {} };
  assert.strictEqual(CS.indeling.kritikaliteitVoor(st), 'kritiek');
  st.aankoop.kritikaliteit = 'ondersteunend';
  assert.strictEqual(CS.indeling.kritikaliteitVoor(st), 'ondersteunend');
  assert.strictEqual(CS.indeling.bivVoorstel('openbaar', 'Andere organisatie zonder indeling').b, standaard.b);
});
test('vastgesteld bevat datum, namen en team; standaardwaarden en afwijking', function () {
  var o = 'Testorganisatie Uitgangspunten';
  ['Anna', 'Bram', 'Cor'].forEach(function (nm) { C.leverIn(o, { naam: nm, rol: 'x', ronde: 1, antwoorden: alles(5, 4, 'geheim', 'kritiek') }); });
  var v = C.stelVast(o, 'Anna', 'Team Informatiebeveiliging');
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(v.datum));
  assert.strictEqual(v.organisatie, o);
  assert.deepStrictEqual(v.namen, ['Anna', 'Bram', 'Cor']);
  assert.strictEqual(v.team, 'Team Informatiebeveiliging');
  assert.strictEqual(C.vastgesteldDoor(v), 'Team Informatiebeveiliging');
  assert.strictEqual(C.vastgesteldDoor({ namen: ['Anna', 'Bram'], team: '' }), 'Anna, Bram');
  assert.strictEqual(C.datumLang('2026-12-09'), '9 december 2026');
  assert.strictEqual(C.vastgesteld(o).team, 'Team Informatiebeveiliging');
  var std = CS.indeling.bivVoorstel('openbaar', o);
  assert.strictEqual(std.b, 5); assert.strictEqual(std.v, 'geheim');
  var ts = CS.tendersoorten[0];
  var st = { aankoop: { organisatie: o, kritikaliteit: 'kern', tender: ts.id }, kolommen: [], verplaatsingen: {} };
  assert.strictEqual(CS.indeling.standaardKritikaliteit(st), 'kritiek');
  st.aankoop.kritikaliteit = 'kern'; st.aankoop.kritAangepast = true;
  assert.strictEqual(CS.indeling.kritikaliteitVoor(st), 'kern');
  st.aankoop.kritAangepast = false;
  assert.strictEqual(CS.indeling.kritikaliteitVoor(st), 'kritiek');
  var imp = C.exporteer(o);
  assert.strictEqual(JSON.parse(imp).vastgesteld.team, 'Team Informatiebeveiliging');
});
console.log(n + ' tests geslaagd');
