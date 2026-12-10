'use strict';
// Toetst de herkenning van kolomnamen tegen tests/herkenning-gelabeld.csv.
// Faalt bij een onderclassificatie: een lager niveau dan verwacht (onbekend telt niet als laag niveau, dat leidt tot uitzoeken).
var assert = require('assert');
var fs = require('fs');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'indeling'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var I = globalThis.CS.indeling;
// Rang voor gevoeligheid. Wettelijk en persoonsgegevens hebben dezelfde B, I en V en tellen dus gelijk.
var RANG = { openbaar: 0, wettelijk: 1, persoonsgegevens: 1, bijzonder: 2, staatsgeheim: 3 };

function csv(tekst) {
  return tekst.split(/\r?\n/).slice(1).filter(Boolean).map(function (r) {
    var i = r.lastIndexOf(',');
    return { naam: r.slice(0, i), verwacht: r.slice(i + 1).trim() };
  });
}
var rijen = csv(fs.readFileSync(path.join(__dirname, 'herkenning-gelabeld.csv'), 'utf8'));
assert.ok(rijen.length >= 200, 'minstens 200 kolomnamen, nu ' + rijen.length);

var soorten = {}, onder = [], fout = [];
function tel(s) { return soorten[s] || (soorten[s] = { tp: 0, fp: 0, fn: 0 }); }
rijen.forEach(function (r) {
  assert.ok(RANG[r.verwacht] !== undefined, 'onbekende verwachte soort: ' + r.verwacht);
  var h = I.herkenKolom(r.naam), g = h.soort;
  if (g === r.verwacht) tel(g).tp++;
  else {
    tel(r.verwacht).fn++;
    if (g !== 'onbekend') tel(g).fp++;
    fout.push(r.naam + ': verwacht ' + r.verwacht + ', kreeg ' + g);
    if (g !== 'onbekend' && RANG[g] < RANG[r.verwacht]) onder.push(r.naam + ': verwacht ' + r.verwacht + ', kreeg ' + g);
  }
});
var totaal = 0, goed = 0;
Object.keys(soorten).forEach(function (s) {
  var x = soorten[s], p = x.tp + x.fp ? x.tp / (x.tp + x.fp) : 1, rc = x.tp + x.fn ? x.tp / (x.tp + x.fn) : 1;
  totaal += x.tp + x.fn; goed += x.tp;
  console.log(s + ': precisie ' + p.toFixed(2) + ', recall ' + rc.toFixed(2) + ' (n=' + (x.tp + x.fn) + ')');
});
console.log('totaal ' + rijen.length + ' kolomnamen, goed ' + goed + ', onderclassificaties ' + onder.length);
fout.forEach(function (f) { console.log('  fout: ' + f); });
assert.strictEqual(onder.length, 0, 'onderclassificaties: ' + onder.join('; '));
console.log('test_herkenning geslaagd');
