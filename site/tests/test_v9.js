'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'indeling', 'sjabloon-teksten', 'sjabloon', 'tendersoorten', 'verfijningen', 'leren'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.sjabloon;
var n = 0;
function test(naam, fn) { try { fn(); n++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.stack)); process.exitCode = 1; } }

function maak(kenmerken, toegevoegd) {
  return {
    aankoop: { naam: 'Zaak', organisatie: 'Gemeente X', kritikaliteit: 'kern', tender: 'ict-saas', kenmerken: kenmerken || [] },
    kolommen: [{ id: 'l0', naam: 'Info', soort: 'openbaar' }], verplaatsingen: {},
    aanpassingen: toegevoegd ? { toegevoegd: toegevoegd } : {}
  };
}
var EIS = 'ict-escrow';
function ids(st) { return S.voorstellen(st).map(function (v) { return v.id; }); }
function eisIds(st) { return S.compartimenten(st).reduce(function (a, c) { return a.concat(S.eisen(st, c).map(function (e) { return e.id; })); }, []); }

test('zonder kenmerk of leren: geen voorstel voor de eis', function () {
  CS.leren.wisToevoegingen();
  assert.ok(ids(maak()).indexOf(EIS) < 0);
});

test('kenmerk geeft kandidaat met score 3', function () {
  CS.leren.wisToevoegingen();
  var v = S.voorstellen(maak(['ict-g-broncode'])).filter(function (x) { return x.id === EIS; })[0];
  assert.ok(v); assert.strictEqual(v.score, 3); assert.ok(/Kenmerk/.test(v.reden));
});

test('twee eerdere toevoegingen komen bovenaan, score 0 niet getoond', function () {
  CS.leren.wisToevoegingen();
  CS.leren.registreerToevoeging({ organisatie: 'Gemeente X', tender: 'ict-saas', groep: 'ICT', eisId: 'ict-iot-wifi' });
  CS.leren.registreerToevoeging({ organisatie: 'Gemeente X', tender: 'ict-saas', groep: 'ICT', eisId: 'ict-iot-wifi' });
  CS.leren.registreerToevoeging({ organisatie: 'Andere', tender: 'ict-saas', groep: 'ICT', eisId: 'woo-publicatie' });
  var l = S.voorstellen(maak(['ict-g-broncode']));
  assert.strictEqual(l[0].id, 'ict-iot-wifi'); assert.strictEqual(l[0].score, 4);
  assert.ok(/2 keer/.test(l[0].reden));
  assert.strictEqual(l[1].id, EIS);
  l.forEach(function (v) { assert.ok(v.score > 0); });
  assert.ok(l.length <= 8);
  assert.deepStrictEqual(CS.leren.tellingen('Gemeente X', 'ict-saas', 'ICT')['ict-iot-wifi'], { tender: 2, groep: 0 });
  assert.ok(JSON.parse(CS.leren.exporteer()).toevoegingen.length === 3);
});

test('toegevoegde eis staat in eisen, pve en motivering', function () {
  CS.leren.wisToevoegingen();
  var st = maak(['ict-g-broncode']);
  assert.ok(eisIds(st).indexOf(EIS) < 0);
  st = maak(['ict-g-broncode'], [EIS]);
  assert.ok(eisIds(st).indexOf(EIS) >= 0);
  var c = S.compartimenten(st)[0];
  var titel = CS.sjabloonTeksten.artikelen.filter(function (a) { return a.id === EIS; })[0].titel;
  assert.ok(S.pve(st, c).voorbeeldHtml.indexOf(titel) >= 0);
  var m = S.motivering(st, c).voorbeeldHtml;
  assert.ok(m.indexOf(titel) >= 0); assert.ok(/Kenmerk/.test(m));
  assert.ok(S.maak(st, c).voorbeeldHtml.indexOf(titel) >= 0);
  assert.ok(S.afgevallen(st, c).every(function (x) { return x.id !== EIS; }));
});

test('wettelijke ondergrens ongewijzigd', function () {
  var a = maak(), b = maak(['ict-g-broncode'], [EIS]);
  function wet(st) { var c = S.compartimenten(st)[0]; return S.eisen(st, c).filter(function (e) { return e.wettelijk; }).map(function (e) { return e.id + e.ondergrens; }); }
  assert.deepStrictEqual(wet(b), wet(a));
  assert.strictEqual(S.compartimenten(a)[0].niveau, S.compartimenten(b)[0].niveau);
  var basis = eisIds(a);
  basis.forEach(function (id) { assert.ok(eisIds(b).indexOf(id) >= 0); });
});

test('alle kenmerk-eisen verwijzen naar bestaande artikel-id\'s', function () {
  var ok = {};
  CS.sjabloonTeksten.artikelen.forEach(function (a) { ok[a.id] = 1; });
  var V = CS.verfijningen, alle = V.algemeen.slice(), seen = {};
  Object.keys(V.perGroep).forEach(function (g) { alle = alle.concat(V.perGroep[g]); });
  Object.keys(V.perTender).forEach(function (g) { alle = alle.concat(V.perTender[g]); });
  alle.forEach(function (k) {
    assert.ok(!seen[k.id], 'dubbel id ' + k.id); seen[k.id] = 1;
    (k.eisen || []).forEach(function (e) { assert.ok(ok[e], k.id + ' verwijst naar onbekende eis ' + e); });
  });
  var groepen = {}, tid = {};
  CS.tendersoorten.forEach(function (t) { groepen[t.groep] = 1; tid[t.id] = 1; });
  assert.strictEqual(Object.keys(groepen).length, 8);
  Object.keys(groepen).forEach(function (g) { var l = V.perGroep[g]; assert.ok(l && l.length >= 4 && l.length <= 8, g); });
  Object.keys(V.perTender).forEach(function (t) { assert.ok(tid[t], 'onbekende tender ' + t); assert.ok(V.perTender[t].length >= 3 && V.perTender[t].length <= 6, t); });
  assert.ok(Object.keys(V.perTender).length >= 15);
  console.log('kenmerken: algemeen ' + V.algemeen.length + ', groep ' + (alle.length - V.algemeen.length - Object.keys(V.perTender).reduce(function (s, t) { return s + V.perTender[t].length; }, 0)) + ', tender ' + Object.keys(V.perTender).reduce(function (s, t) { return s + V.perTender[t].length; }, 0));
});

console.log('test_v9: ' + n + ' geslaagd');
