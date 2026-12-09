'use strict';
// CS.selectie moet hetzelfde geven als contracten/regels/selecteer.py (de referentie-implementatie).
var assert = require('assert');
var path = require('path');
var fs = require('fs');
var cp = require('child_process');
['selectieregels', 'selectie', 'casussen'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.selectie;
var REGELS = process.env.REGELS_MAP || (fs.existsSync(path.join(__dirname, '..', '..', 'contracten', 'regels', 'selecteer.py')) ? path.join(__dirname, '..', '..', 'contracten', 'regels') : '/mnt/project-files/contracten/regels');

var PY = [
  'import sys, json, yaml',
  'sys.path.insert(0, sys.argv[1])',
  'import selecteer as S',
  'c = yaml.safe_load(open(sys.argv[1] + "/casussen.yaml", encoding="utf-8"))',
  'uit = {}',
  'for k in ("bag-purmerend", "ggd-hn", "amsterdam-hent"):',
  '    x = c[k]; g, a = S.selecteer(x["niveau"], x["tendersoort"], x["scope"])',
  '    uit[k] = {"niveau": x["niveau"], "gekozen": [e["id"] for e in g], "afvallers": [[e["id"], e["regel"], e["reden"], e["zichtbaar"], e["kern"]] for e in a],',
  '              "details": [[e["id"], e["kern"], e["kern_reden"], e["open_vraag"], e["vorm"], e["verband"], e["letop"], e["opmerking"]] for e in g],',
  '              "svb": sorted({m for e in S.laad()[0] if e["id"] in {y["id"] for y in g} for m in e["svb"]})}',
  'per = {}',
  'for n in range(5):',
  '    g, a = S.selecteer(n, "ict-saas", {"omvang": ["saas"]})',
  '    per[n] = {"gekozen": len(g), "svb": len({m for e in S.laad()[0] if e["id"] in {y["id"] for y in g} for m in e["svb"]})}',
  'uit["per-niveau"] = per; uit["aantal-eisen"] = len(S.laad()[0])',
  'print(json.dumps(uit))'
].join('\n');

var py;
try {
  py = JSON.parse(cp.execFileSync('python3', ['-c', PY, REGELS], { encoding: 'utf-8' }));
} catch (e) {
  console.log('selecteer.py niet aan te roepen (' + REGELS + '): ' + (e.message || e).split('\n')[0]);
  process.exit(1);
}
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
function casus(id) { var c = CS.casussen.filter(function (x) { return x.id === id; })[0]; assert.ok(c && c.selectie, id + ' heeft selectie-invoer'); return c; }
function draai(c) {
  var s = c.selectie;
  return S.selecteer({ niveau: s.niveau, tender: s.tender, scope: s.scope, omvang: s.applicaties, veldgroepen: s.veldgroepen, datasoorten: s.datasoorten });
}
function ids(l) { return l.map(function (x) { return x.id; }); }

test('regels in js zijn dezelfde 141 eisen als in eisen.yaml', function () {
  assert.strictEqual(CS.selectieregels.eisen.length, py['aantal-eisen']);
  assert.strictEqual(CS.selectieregels.eisen.length, 141);
});

var VERWACHT = { 'bag': ['bag-purmerend', 2, 66], 'standaardsoftware': ['ggd-hn', 2, 62], 'hosting-amsterdam': ['amsterdam-hent', 3, 73] };
Object.keys(VERWACHT).forEach(function (id) {
  var sleutel = VERWACHT[id][0];
  test(id + ': gelijk aan selecteer.py (SEAL-' + VERWACHT[id][1] + ', ' + VERWACHT[id][2] + ' eisen)', function () {
    var r = draai(casus(id)), p = py[sleutel];
    assert.strictEqual(casus(id).selectie.niveau, p.niveau);
    assert.deepStrictEqual(ids(r.gekozen), p.gekozen);
    assert.strictEqual(r.gekozen.length, VERWACHT[id][2]);
    assert.deepStrictEqual(r.afvallers.map(function (a) { return [a.id, a.regel, a.reden, a.zichtbaar, a.kern]; }), p.afvallers)
    assert.deepStrictEqual(r.gekozen.map(function (e) { return [e.id, e.kern, e.kern_reden, e.open_vraag, e.vorm, e.verband, e.letop, e.opmerking]; }), p.details);
    assert.deepStrictEqual(S.svbIds(r.gekozen), p.svb);
    r.afvallers.forEach(function (a) { assert.ok(a.reden && a.reden.length > 15, a.id + ' heeft reden'); });
    assert.strictEqual(r.gekozen.length + r.afvallers.length, 141);
  });
});

test('zelfde niveau, andere scope: andere eisenset', function () {
  var bag = draai(casus('bag')), ggd = draai(casus('standaardsoftware'));
  assert.strictEqual(casus('bag').selectie.niveau, casus('standaardsoftware').selectie.niveau);
  var a = ids(bag.gekozen), b = ids(ggd.gekozen);
  assert.notDeepStrictEqual(a, b);
  assert.ok(a.some(function (x) { return b.indexOf(x) < 0; }) && b.some(function (x) { return a.indexOf(x) < 0; }), 'beide hebben eisen die de ander niet heeft');
  var saas = S.selecteer({ niveau: 3, tender: 'ict-saas', scope: 'saas' }), advies = S.selecteer({ niveau: 3, tender: 'ict-saas', scope: 'advies' });
  assert.ok(ids(saas.gekozen).length > ids(advies.gekozen).length);
  assert.ok(advies.afvallers.some(function (x) { return x.regel === 'R-SCOPE'; }));
});

test('aantal SVB-maatregelen per niveau zoals de regels geven (gelijk aan selecteer.py)', function () {
  var vorige = -1;
  for (var niv = 0; niv < 5; niv++) {
    var r = S.selecteer({ niveau: niv, tender: 'ict-saas', scope: 'saas' }), p = py['per-niveau'][niv];
    assert.strictEqual(r.gekozen.length, p.gekozen, 'eisen op SEAL-' + niv);
    assert.strictEqual(S.svbAantal(r.gekozen), p.svb, 'SVB op SEAL-' + niv);
    assert.ok(S.svbAantal(r.gekozen) >= vorige || niv < 2, 'SVB groeit met het niveau vanaf SEAL-2');
    vorige = S.svbAantal(r.gekozen);
    console.log('  SEAL-' + niv + ': ' + r.gekozen.length + ' eisen, ' + p.svb + ' SVB-maatregelen');
  }
});

test('profiel A, B en C geven exact SEAL-2, SEAL-3 en SEAL-4', function () {
  assert.strictEqual(S.niveauVan('profielA'), 2); assert.strictEqual(S.niveauVan('profielB'), 3); assert.strictEqual(S.niveauVan('profielC'), 4);
  assert.strictEqual(S.niveauVan('A'), 2); assert.strictEqual(S.niveauVan('seal0'), 0); assert.strictEqual(S.niveauVan('seal4'), 4);
  assert.strictEqual(S.niveauVan(''), null); assert.strictEqual(S.niveauVan('seal5'), null);
});

test('onbekende scope geeft een fout; omvangklasse werkt als getal en als naam', function () {
  assert.throws(function () { S.selecteer({ niveau: 2, scope: 'onzin' }); });
  var a = S.selecteer({ niveau: 3, scope: 'hosting', omvang: 'groot' }), b = S.selecteer({ niveau: 3, scope: 'hosting', omvang: 20 });
  assert.deepStrictEqual(ids(a.gekozen), ids(b.gekozen));
  assert.strictEqual(a.klasse, 'groot');
});

console.log(n + ' tests geslaagd');
