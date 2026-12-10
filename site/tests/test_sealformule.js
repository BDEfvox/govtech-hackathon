'use strict';
// js/sealformule.js moet exact dezelfde uitkomst geven als seal-formule/bereken.py (fixtures uit tools/maak_sealformule_fixtures.py).
var assert = require('assert');
var path = require('path');
var fs = require('fs');
var H = require('./hulp');
var F = H.laad(['sealformule']).sealformule;
var test = H.test;
var data = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'sealformule.json'), 'utf-8'));

test('versie en aantal combinaties in fixture', function () {
  assert.strictEqual(F.VERSIE, data.versie, 'versie gelijk');
  assert.ok(data.gevallen.length >= 300, 'minstens 300 combinaties');
});

test('sealformule.js geeft exact dezelfde uitkomsten als bereken.py', function () {
  var fouten = 0, fout = 0, ok = 0;
  data.gevallen.forEach(function (g, i) {
    var js, err = null;
    try { js = F.bereken(JSON.parse(JSON.stringify(g.invoer))); } catch (e) { err = e.message; }
    try {
      if (g.fout !== null) { assert.strictEqual(err, g.fout, 'foutmelding'); fout++; }
      else { assert.strictEqual(err, null, 'geen fout verwacht: ' + err); assert.deepStrictEqual(JSON.parse(JSON.stringify(js)), g.uitkomst); ok++; }
    } catch (e) {
      fouten++;
      if (fouten <= 5) console.error('MISLUKT: geval ' + i + ' (' + g.bron + ') ' + JSON.stringify(g.invoer) + '\n  ' + String(e.message).split('\n').slice(0, 6).join('\n  '));
    }
  });
  data.scope_van.forEach(function (s) {
    if (F.scopeVan(s.host, s.toegang, s.licentie) !== s.scope) { fouten++; console.error('MISLUKT: scope_van ' + JSON.stringify(s)); }
  });
  assert.strictEqual(fouten, 0, fouten + ' verschillen met bereken.py');
});

H.klaar('test_sealformule');
