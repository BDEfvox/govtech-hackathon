'use strict';
// CS.matrix (site/js/matrix.js) geeft dezelfde uitkomsten als seal-formule/matrix.py.
// De verwachtingen komen uit matrix.py (python3 site/tests/maak_matrix_verwachtingen.py) en staan in matrix-verwachtingen.json.
var assert = require('assert');
var path = require('path');
var fs = require('fs');
['hulp', 'tendersoorten', 'matrix-regels', 'matrix'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CS = globalThis.CS, M = CS.matrix;
var V = JSON.parse(fs.readFileSync(path.join(__dirname, 'matrix-verwachtingen.json'), 'utf-8'));
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }

test('seal(): alle combinaties K, D, ATLAS, verzwaring en vervangtijd (' + V.seal.length + ') geven dezelfde eis en streef als matrix.py', function () {
  V.seal.forEach(function (r) {
    var s = M.seal(r.K, r.D, { atlas_profiel: r.atlas, verzwaring: r.verzwaring, vervangtijd_band: r.vervangtijd });
    var naam = JSON.stringify(r);
    assert.strictEqual(s.eis, r.eis, naam + ' eis');
    assert.strictEqual(s.streef, r.streef, naam + ' streef');
  });
});

test('K uit de toets: stap 0, B, vervangtijd en formeel (' + V.k.length + ') gelijk aan matrix.py', function () {
  V.k.forEach(function (r) {
    assert.strictEqual(M.kUitToets(r.stap0, { B3: r.b, B4: r.b, B7: r.b }, r.vervangtijd, r.formeel), r.K, JSON.stringify(r));
  });
});

test('D uit de toets: V-antwoorden en opties (' + V.d.length + ') gelijk aan matrix.py', function () {
  V.d.forEach(function (r) { assert.strictEqual(M.dUitToets(r.v, r.opties), r.D, JSON.stringify(r)); });
});

test('voorstel() voor alle ' + CS.tendersoorten.length + ' tendersoorten met zes datasoort-combinaties (' + V.voorstel.length + ') gelijk aan matrix.py', function () {
  assert.strictEqual(V.voorstel.length, CS.tendersoorten.length * 6);
  V.voorstel.forEach(function (r) {
    var v = M.voorstel({ tender: r.tender, datasoorten: r.datasoorten, organisatieGroep: 'gemeente' });
    var naam = r.tender + ' + ' + r.datasoorten.join(',');
    assert.strictEqual(v.K, r.K, naam + ' K'); assert.strictEqual(v.D, r.D, naam + ' D');
    assert.strictEqual(v.eis, r.eis, naam + ' eis'); assert.strictEqual(v.streef, r.streef, naam + ' streef');
    assert.strictEqual(v.twijfel, false);
  });
});

test('elke tendersoort staat in de tabel en een onbekende tender is K4 met twijfel', function () {
  CS.tendersoorten.forEach(function (t) { assert.ok(CS.matrixRegels.soorten[t.id], t.id); });
  assert.strictEqual(Object.keys(CS.matrixRegels.soorten).length, CS.tendersoorten.length);
  var v = M.voorstel({ tender: 'bestaat-niet', datasoorten: [] });
  assert.strictEqual(v.K, 4); assert.strictEqual(v.twijfel, true); assert.strictEqual(v.eis, 3); assert.strictEqual(v.streef, 4);
  assert.ok(v.redenen.some(function (r) { return /K-S0-onbekend/.test(r); }));
});

test('voorbeelden: ict-zaak + persoonsgegevens, fac-catering, ict-burgerzaken + identificatienummer, soc-ggd + bijzonder', function () {
  var a = M.voorstel({ tender: 'ict-zaak', datasoorten: ['persoonsgegevens'] });
  assert.deepStrictEqual([a.K, a.D, a.eis], [2, 2, 2]);
  var b = M.voorstel({ tender: 'fac-catering', datasoorten: [] });
  assert.strictEqual(b.eis, 2); assert.strictEqual(b.bepalend, 'vloer');
  assert.ok(b.uitleg.indexOf('Een ondergrens van niveau 2 geldt altijd.') >= 0);
  var c = M.voorstel({ tender: 'ict-burgerzaken', datasoorten: ['identificatienummer'] });
  assert.strictEqual(c.eis, 3);
  var d = M.voorstel({ tender: 'soc-ggd', datasoorten: ['bijzonder'] });
  assert.strictEqual(d.eis, 3);
});

test('D gaat alleen omhoog: openbare gegevens verlagen de tabel-D niet', function () {
  var v = M.voorstel({ tender: 'soc-jeugd', datasoorten: ['openbaar'] });
  assert.strictEqual(v.D, 3);
  var w = M.voorstel({ tender: 'fac-catering', datasoorten: ['staatsgeheim'] });
  assert.strictEqual(w.D, 4); assert.strictEqual(w.eis, 4);
});

test('uitleg: hooguit vier zinnen in gewone taal, zonder vakletters', function () {
  CS.tendersoorten.forEach(function (t) {
    ['openbaar', 'persoonsgegevens', 'identificatienummer', 'bijzonder', 'staatsgeheim'].forEach(function (g) {
      var v = M.voorstel({ tender: t.id, datasoorten: [g] });
      assert.ok(v.uitleg.length >= 2 && v.uitleg.length <= 4, t.id + ' ' + v.uitleg.length);
      assert.ok(Array.isArray(v.redenen) && v.redenen.length > 0 && ['K', 'D', 'beide', 'vloer', 'verzwaring', 'atlas'].indexOf(v.bepalend) >= 0);
      v.uitleg.forEach(function (z) { assert.ok(!/\b(K[1-4]|D[1-4]|B[1-7]|ATLAS|SEAL)\b/.test(z), z); });
    });
  });
});

test('tabel(): 4x4 met eis en streef; K4 geeft eis 3 en streef 4', function () {
  var t = M.tabel();
  assert.strictEqual(t.rijen.length, 4); assert.strictEqual(t.kolommen.length, 4);
  t.rijen.forEach(function (r) { assert.strictEqual(r.cellen.length, 4); });
  assert.deepStrictEqual(t.rijen[3].cellen.map(function (c) { return [c.eis, c.streef]; }), [[3, 4], [3, 4], [3, 4], [4, 4]]);
  assert.deepStrictEqual(t.rijen[0].cellen.map(function (c) { return c.eis; }), [2, 2, 3, 4]);
});

test('niveau.js: voorstel uit de matrix, kies nooit onder seal2 of onder het voorstel, verlaag alleen met reden', function () {
  ['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'niveau']
    .forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
  var N = CS.niveau;
  var st = { aankoop: { tender: 'ict-burgerzaken', organisatieGroep: 'gemeente' }, kolommen: [], zelf: {} };
  var v = N.zorg(st);
  assert.strictEqual(v.bron, 'matrix'); assert.strictEqual(v.niveau, 3); assert.ok(v.streef >= 3 && v.uitleg.length > 0);
  assert.strictEqual(st.zelf.voorstel, 'seal3');
  assert.strictEqual(N.kies(st, 'seal1'), false); assert.strictEqual(N.kies(st, 'seal2'), false);
  assert.strictEqual(N.kies(st, 'seal4'), true); assert.strictEqual(st.zelf.niveau, 'seal4'); assert.strictEqual(st.zelf.afwijking, null);
  assert.strictEqual(N.verlaag(st, 'seal2', '', 'tender'), false);
  assert.strictEqual(N.verlaag(st, 'seal2', 'Geen BSN in dit systeem.', 'nietbestaand'), false);
  assert.strictEqual(N.verlaag(st, 'seal1', 'reden', 'tender'), false);
  assert.strictEqual(N.verlaag(st, 'seal2', 'Geen BSN in dit systeem.', 'tender'), true);
  assert.deepStrictEqual(st.zelf.afwijking, { van: 'seal3', naar: 'seal2', reden: 'Geen BSN in dit systeem.', soort: 'tender', status: 'bij Kantoor' });
  assert.strictEqual(st.zelf.niveau, 'seal2');
});

test('herkenning: CS.herkenning.tender is puur en CS.tenderVoorstel blijft als alias werken', function () {
  require(path.join(__dirname, '..', 'js', 'herkenning.js'));
  assert.strictEqual(CS.herkenning.tender('Schoonmaak van onze kantoren, drie keer per week.').id, 'fac-schoonmaak');
  assert.strictEqual(CS.herkenning.tender('Wij willen graag iets nieuws.'), null);
  assert.strictEqual(CS.tenderVoorstel('Catering voor het bedrijfsrestaurant.').id, 'fac-catering');
});

console.log(n + ' tests geslaagd');
