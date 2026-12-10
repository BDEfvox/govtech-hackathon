'use strict';
// Toetst de herkenning van kolomnamen tegen tests/herkenning-gelabeld.csv.
// Faalt bij een onderclassificatie: een lager niveau dan verwacht (onbekend telt niet als laag niveau, dat leidt tot uitzoeken).
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var H = require('./hulp');
var I = H.laad(['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'indeling']).indeling;
var test = H.test;
// Rang voor gevoeligheid. Wettelijk en persoonsgegevens hebben dezelfde B, I en V en tellen dus gelijk.
var RANG = { openbaar: 0, wettelijk: 1, persoonsgegevens: 1, bijzonder: 2, staatsgeheim: 3 };

function csv(tekst) {
  return tekst.split(/\r?\n/).slice(1).filter(Boolean).map(function (r) {
    var i = r.lastIndexOf(',');
    return { naam: r.slice(0, i), verwacht: r.slice(i + 1).trim() };
  });
}

test('kolomnaamherkenning zonder onderclassificaties tegen herkenning-gelabeld.csv', function () {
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
    var x = soorten[s];
    totaal += x.tp + x.fn; goed += x.tp;
  });
  assert.strictEqual(onder.length, 0, 'onderclassificaties: ' + onder.join('; '));
});

H.klaar('test_herkenning');
