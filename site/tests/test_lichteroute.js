'use strict';
// Lichte route voor kleine tenders: komt uit contracten/regels/invoer-per-tendersoort.yaml (lichte_route: true).
var assert = require('assert');
var path = require('path');
var fs = require('fs');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, TI = CS.tenderinvoer, I = CS.indeling;
// De site biedt de lichte route niet meer aan (altijd vijf stappen); de code blijft en wordt hier expliciet aangezet.
CS.lichteRouteActief = true;
var tests = [];
function test(naam, fn) { tests.push([naam, fn]); }

var yamlPad = path.join(__dirname, '..', '..', 'contracten', 'regels', 'invoer-per-tendersoort.yaml');
var yamlTekst = fs.existsSync(yamlPad) ? fs.readFileSync(yamlPad, 'utf8') : null;
// Uit de yaml: id's met lichte_route: true (blokken beginnen met "- id: ").
function lichteUitYaml() {
  var uit = [];
  yamlTekst.split(/^- id: /m).slice(1).forEach(function (blok) {
    if (/^  lichte_route: true$/m.test(blok)) uit.push(blok.split('\n')[0].trim());
  });
  return uit;
}
function stateVoor(tender, extra) {
  var s = CS.nieuweState();
  s.aankoop.tender = tender; s.aankoop.organisatie = 'Gemeente Test';
  for (var k in (extra || {})) s[k] = extra[k];
  return s;
}
function scherm(id) { return CS.schermen.filter(function (x) { return x.id === id; })[0]; }

test('lichte tendersoorten zijn precies die uit de yaml', function () {
  assert.ok(yamlTekst, 'yaml niet gevonden');
  var verwacht = lichteUitYaml().sort();
  assert.ok(verwacht.length >= 20);
  assert.deepStrictEqual(TI.lichteTenders().slice().sort(), verwacht);
  verwacht.forEach(function (id) { assert.strictEqual(TI.lichteRoute(id).licht, true, id); });
});

test('zware tendersoort en onbekende invoer geven geen lichte route', function () {
  ['ict-saas', 'ict-maatwerk', '', undefined, 'bestaat-niet', '__proto__', 'constructor'].forEach(function (id) {
    var r = TI.lichteRoute(id);
    assert.strictEqual(r.licht, false, String(id)); assert.strictEqual(r.reden, '');
  });
});

test('de reden noemt de tendersoort en de yaml-grond (SEAL-0 of 1)', function () {
  var r = TI.lichteRoute('fys-bouw');
  var label = CS.tendersoorten.filter(function (t) { return t.id === 'fys-bouw'; })[0].label;
  assert.ok(r.reden.indexOf(label) >= 0, r.reden);
  assert.ok(/SEAL-0 of 1/.test(r.reden), r.reden);
  assert.ok(/maximaal 5 vragen/.test(r.reden), r.reden);
});

test('lichte route: hooguit 5 korte vragen, geen database, geen bestandsvraag', function () {
  TI.lichteTenders().forEach(function (id) {
    var v = TI.velden(id);
    assert.ok(v.length >= 1 && v.length <= 5, id + ': ' + v.length);
    v.forEach(function (x) { assert.ok(x.label && x.label.length > 0, id + ' ' + x.id); });
  });
});

test('uitkomst is deterministisch en onafhankelijk van een taalmodel', function () {
  var calls = 0;
  globalThis.claude = { use: async function () { calls++; throw new Error('mag niet'); } };
  try {
    var w = { omschrijving: 'Schoonmaak', persoonsgegevens: true };
    var a = JSON.stringify(TI.naarKolommen('fac-schoonmaak', w));
    var b = JSON.stringify(TI.naarKolommen('fac-schoonmaak', w));
    assert.strictEqual(a, b); assert.strictEqual(calls, 0);
    assert.strictEqual(TI.lichteRoute('fac-schoonmaak').reden, TI.lichteRoute('fac-schoonmaak').reden);
  } finally { delete globalThis.claude; }
});

test('antwoorden geven kolommen: persoonsgegevens ja geeft persoonsgegevens, nee geeft openbaar', function () {
  var ja = TI.naarKolommen('fac-catering', { omschrijving: 'Lunch', persoonsgegevens: true });
  assert.ok(ja.some(function (k) { return k.soort === 'persoonsgegevens'; }));
  var nee = TI.naarKolommen('fac-catering', { omschrijving: 'Lunch', persoonsgegevens: false });
  assert.ok(nee.length > 0); nee.forEach(function (k) { assert.strictEqual(k.soort, 'openbaar'); });
  assert.deepStrictEqual(TI.naarKolommen('fac-catering', {}), []);
});

test('lichte route slaat controle en indeling over, zwaar niet', function () {
  var licht = stateVoor('fys-bouw'), zwaar = stateVoor('ict-saas');
  assert.strictEqual(CS.lichteRoute(licht), true);
  assert.strictEqual(CS.lichteRoute(zwaar), false);
  ['gegevens', 'indeling'].forEach(function (id) {
    assert.strictEqual(scherm(id).overslaan(licht), true, id);
    assert.strictEqual(scherm(id).overslaan(zwaar), false, id);
  });
  assert.ok(!scherm('aanleveren').overslaan(licht), 'aanleveren blijft voor de korte vragen');
  assert.strictEqual(scherm('aanleveren').overslaan(stateVoor('fys-bouw', { ingang: 'zelf' })), true);
});

test('aanleveren in lichte route toont de reden en alleen de vragen', function () {
  var s = stateVoor('inh-advies');
  var h = scherm('aanleveren').render(s);
  assert.ok(h.indexOf('id="lichte-route"') >= 0);
  assert.ok(h.indexOf(TI.lichteRoute('inh-advies').reden.slice(0, 30)) >= 0);
  assert.ok(h.indexOf('invoer-formulier') >= 0);
  assert.ok(h.indexOf('name="invoer-wijze"') < 0, 'geen keuze tussen aanlevermanieren');
  var z = scherm('aanleveren').render(stateVoor('ict-saas'));
  assert.ok(z.indexOf('id="lichte-route"') < 0);
  assert.ok(z.indexOf('invoer-wijze-beschrijven') >= 0, 'zware route biedt de samengevoegde wijze: beschrijven, plakken of Word/PDF uploaden');
});

test('valideer: zonder antwoorden blokkeert, met antwoorden bevestigt de gegevens', function () {
  var s = stateVoor('fys-bouw');
  assert.ok(scherm('aanleveren').valideer(s).length > 0);
  s.invoer.waarden = { omschrijving: 'Renovatie', persoonsgegevens: false };
  s.kolommen = TI.naarKolommen('fys-bouw', s.invoer.waarden);
  assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
  assert.strictEqual(s.gegevensBevestigd, true);
});

var fout = 0;
(async function () {
  for (var i = 0; i < tests.length; i++) {
    try { await tests[i][1](); console.log('ok   ' + tests[i][0]); } catch (e) { fout++; console.log('FOUT ' + tests[i][0] + ': ' + e.message); }
  }
  console.log(fout ? fout + ' fouten' : tests.length + ' tests geslaagd');
  process.exit(fout ? 1 : 0);
})();
