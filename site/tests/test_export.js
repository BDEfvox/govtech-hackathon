'use strict';
// Export van de eisenset (CSV/JSON) van de selectie-routes: pure functies, geen DOM.
var assert = require('assert');
var path = require('path');
['sjabloon-teksten', 'selectieregels', 'selectie', 'casussen'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.selectie;
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }

// Zelfde invoer als de casussen van de site (zoals test_gegevensroute.js: omvang uit het aantal applicaties).
function casus(id) {
  var c = CS.casussen.filter(function (x) { return x.id === id; })[0], s = c.selectie;
  var app = s.applicaties, r = S.selecteer({ niveau: s.niveau, tender: s.tender, scope: s.scope, veldgroepen: s.veldgroepen, datasoorten: s.datasoorten, omvang: !app ? '' : (app >= 20 ? 'groot' : (app >= 2 ? 'middel' : 'klein')) });
  r.niveau = s.niveau; return r;
}
var CASUSSEN = { bag: [casus('bag'), 66], ggd: [casus('standaardsoftware'), 62], ams: [casus('hosting-amsterdam'), 73] };
var r = CASUSSEN.bag[0];

// CSV eenvoudig parsen (RFC 4180, aanhalingstekens, komma's en regeleinden in velden).
function parseCsv(t) {
  var rijen = [], rij = [], v = '', q = false, i;
  for (i = 0; i < t.length; i++) {
    var c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { v += '"'; i++; } else if (c === '"') q = false; else v += c; }
    else if (c === '"') q = true;
    else if (c === ',') { rij.push(v); v = ''; }
    else if (c === '\r') { /* overslaan */ }
    else if (c === '\n') { rij.push(v); rijen.push(rij); rij = []; v = ''; }
    else v += c;
  }
  return rijen;
}

test('kolommen: id, eis, bron, regel, reden, vorm, letop, kern, opmerking', function () {
  var rijen = parseCsv(S.exportCsv(r));
  assert.deepStrictEqual(rijen[0], ['id', 'eis', 'bron', 'regel', 'reden', 'vorm', 'letop', 'kern', 'opmerking']);
  rijen.forEach(function (x) { assert.strictEqual(x.length, 9); });
  assert.ok(rijen.slice(1).some(function (x) { return x[5]; }), 'vorm gevuld');
  assert.strictEqual(rijen.length, 1 + r.gekozen.length + r.afvallers.length);
});
test('afvallers staan in de export, met regel en reden', function () {
  var rijen = parseCsv(S.exportCsv(r)).slice(1);
  var af = rijen.filter(function (x) { return x[3] !== 'gekozen'; });
  assert.strictEqual(af.length, r.afvallers.length);
  assert.ok(af.length > 0 && af.every(function (x) { return /^R-/.test(x[3]) && x[4]; }));
  assert.strictEqual(rijen.filter(function (x) { return x[3] === 'gekozen'; }).length, r.gekozen.length);
});
test('CSV-escaping: komma, aanhalingsteken en regeleinde', function () {
  var nep = { gekozen: [{ id: 'a', titel: 'Eis, met "komma"', bron: 'B', reden: 'regel1\nregel2' }], afvallers: [] };
  var t = S.exportCsv(nep);
  assert.ok(t.indexOf('"Eis, met ""komma"""') > 0);
  var rijen = parseCsv(t);
  assert.deepStrictEqual(rijen[1], ['a', 'Eis, met "komma"', 'B', 'gekozen', 'regel1\nregel2', '', '', 'false', '']);
});
test('JSON is parsebaar en bevat gekozen en afvallers', function () {
  var j = JSON.parse(S.exportJson(r, { voorstel: 'seal3' }));
  assert.strictEqual(j.eisen.length, r.gekozen.length + r.afvallers.length);
  assert.deepStrictEqual(Object.keys(j.eisen[0]), ['id', 'eis', 'bron', 'regel', 'reden', 'vorm', 'letop', 'kern', 'opmerking']);
  assert.strictEqual(j.niveau, 2); assert.strictEqual(j.voorstel, 'seal3');
});
test('onderbouwing gaat mee in CSV en JSON, alleen als ingevuld', function () {
  var o = { onderbouwing: 'Gegevens zijn openbaar, "lager" kan.', voorstel: 'seal3' };
  assert.strictEqual(JSON.parse(S.exportJson(r, o)).onderbouwing, o.onderbouwing);
  var laatste = parseCsv(S.exportCsv(r, o)).pop();
  assert.deepStrictEqual([laatste[0], laatste[3], laatste[4]], ['ONDERBOUWING', 'onderbouwing', o.onderbouwing]);
  assert.strictEqual(JSON.parse(S.exportJson(r)).onderbouwing, '');
  assert.ok(parseCsv(S.exportCsv(r)).every(function (x) { return x[0] !== 'ONDERBOUWING'; }));
});
test('aantallen gekozen eisen 66/73/62 voor de drie casussen', function () {
  Object.keys(CASUSSEN).forEach(function (k) {
    var rr = CASUSSEN[k][0];
    assert.strictEqual(rr.gekozen.length, CASUSSEN[k][1], k);
    assert.strictEqual(JSON.parse(S.exportJson(rr)).aantallen.gekozen, CASUSSEN[k][1]);
  });
});
test('SVB 28/72/113 uitgesplitst per bestemming', function () {
  var ms = CS.sjabloonTeksten.svbMaatregelen;
  [[2, 28], [3, 72], [4, 113]].forEach(function (x) {
    var b = S.svbPerBestemming(ms, x[0]), som = 0;
    Object.keys(b.perBestemming).forEach(function (k) { som += b.perBestemming[k]; });
    assert.strictEqual(b.totaal, x[1]); assert.strictEqual(som, x[1]);
  });
  assert.strictEqual(S.svbPerBestemming(ms, 4).perBestemming['eigen-organisatie'], 26);
});
console.log(n + ' tests geslaagd');
