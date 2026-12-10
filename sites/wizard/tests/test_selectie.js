'use strict';
// CS.selectie: pariteit met contracten/regels/selecteer.py en CSV/JSON-export van de eisenset.
var assert = require('assert');
var cp = require('child_process');
var H = require('./hulp');

var CS = H.laad(['sjabloon-teksten', 'selectieregels', 'selectie', 'casussen']);
var S = CS.selectie;
var test = H.test;

/* ---- Pariteit met contracten/regels/selecteer.py ---- */
(function () {
  var REGELS = H.regelsMap();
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
  function casus(id) { var c = H.casus(id); assert.ok(c && c.selectie, id + ' heeft selectie-invoer'); return c; }
  function draai(c) {
    var s = c.selectie;
    return S.selecteer({ niveau: s.niveau, tender: s.tender, scope: s.scope, omvang: s.applicaties, veldgroepen: s.veldgroepen, datasoorten: s.datasoorten });
  }
  function ids(l) { return l.map(function (x) { return x.id; }); }

  test('regels in js zijn dezelfde 147 eisen als in eisen.yaml', function () {
    assert.strictEqual(CS.selectieregels.eisen.length, py['aantal-eisen']);
    assert.strictEqual(CS.selectieregels.eisen.length, 147);
  });

  var VERWACHT = { 'bag': ['bag-purmerend', 2, 72], 'standaardsoftware': ['ggd-hn', 2, 68], 'hosting-amsterdam': ['amsterdam-hent', 3, 79] };
  Object.keys(VERWACHT).forEach(function (id) {
    var sleutel = VERWACHT[id][0];
    test(id + ': gelijk aan selecteer.py (SEAL-' + VERWACHT[id][1] + ', ' + VERWACHT[id][2] + ' eisen)', function () {
      var r = draai(casus(id)), p = py[sleutel];
      assert.strictEqual(casus(id).selectie.niveau, p.niveau);
      assert.deepStrictEqual(ids(r.gekozen), p.gekozen);
      assert.strictEqual(r.gekozen.length, VERWACHT[id][2]);
      assert.deepStrictEqual(r.afvallers.map(function (a) { return [a.id, a.regel, a.reden, a.zichtbaar, a.kern]; }), p.afvallers);
      assert.deepStrictEqual(r.gekozen.map(function (e) { return [e.id, e.kern, e.kern_reden, e.open_vraag, e.vorm, e.verband, e.letop, e.opmerking]; }), p.details);
      assert.deepStrictEqual(S.svbIds(r.gekozen), p.svb);
      r.afvallers.forEach(function (a) { assert.ok(a.reden && a.reden.length > 15, a.id + ' heeft reden'); });
      assert.strictEqual(r.gekozen.length + r.afvallers.length, 147);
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
})();

/* ---- Export van de eisenset (CSV, JSON en SVB per bestemming) ---- */
(function () {
  function casusSelectie(id) {
    var c = H.casus(id), s = c.selectie;
    var app = s.applicaties, r = S.selecteer({ niveau: s.niveau, tender: s.tender, scope: s.scope, veldgroepen: s.veldgroepen, datasoorten: s.datasoorten, omvang: !app ? '' : (app >= 20 ? 'groot' : (app >= 2 ? 'middel' : 'klein')) });
    r.niveau = s.niveau; return r;
  }
  var CASUSSEN = { bag: [casusSelectie('bag'), 72], ggd: [casusSelectie('standaardsoftware'), 68], ams: [casusSelectie('hosting-amsterdam'), 79] };
  var r = CASUSSEN.bag[0];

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

  test('aantallen gekozen eisen 72/79/68 voor de drie casussen', function () {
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
})();

H.klaar('test_selectie');
