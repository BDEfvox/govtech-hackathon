'use strict';
// js/sealformule.js moet exact dezelfde uitkomst geven als seal-formule/bereken.py (fixtures uit tools/maak_sealformule_fixtures.py).
var assert = require('assert');
var path = require('path');
var fs = require('fs');
var F = require(path.join(__dirname, '..', 'js', 'sealformule.js'));
var data = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'sealformule.json'), 'utf-8'));
assert.strictEqual(F.VERSIE, data.versie, 'versie gelijk');
assert.ok(data.gevallen.length >= 300, 'minstens 300 combinaties');

var fouten = 0, fout = 0, ok = 0;
data.gevallen.forEach(function (g, i) {
  var js, err = null;
  try { js = F.bereken(JSON.parse(JSON.stringify(g.invoer))); } catch (e) { err = e.message; }
  try {
    if (g.fout !== null) { assert.strictEqual(err, g.fout, 'foutmelding'); fout++; }
    else { assert.strictEqual(err, null, 'geen fout verwacht: ' + err); assert.deepStrictEqual(JSON.parse(JSON.stringify(js)), g.uitkomst); ok++; }
  } catch (e) {
    fouten++;
    if (fouten <= 5) console.log('MISLUKT: geval ' + i + ' (' + g.bron + ') ' + JSON.stringify(g.invoer) + '\n  ' + String(e.message).split('\n').slice(0, 6).join('\n  '));
  }
});
data.scope_van.forEach(function (s) {
  if (F.scopeVan(s.host, s.toegang, s.licentie) !== s.scope) { fouten++; console.log('MISLUKT: scope_van ' + JSON.stringify(s)); }
});
console.log('vergeleken: ' + data.gevallen.length + ' invoercombinaties (' + ok + ' uitkomsten, ' + fout + ' foutmeldingen), ' + data.scope_van.length + ' scope-combinaties');
if (fouten) { console.log('MISLUKT: ' + fouten + ' verschillen met bereken.py'); process.exit(1); }
console.log('ok: sealformule.js geeft exact dezelfde uitkomst als bereken.py');
