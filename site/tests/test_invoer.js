'use strict';
var assert = require('assert');
var path = require('path');
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, TI = CS.tenderinvoer, V = CS.vertaler, I = CS.indeling;
var aantal = 0;
function test(naam, fn) {
  var p;
  try { p = fn(); } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.message)); process.exitCode = 1; return Promise.resolve(); }
  return Promise.resolve(p).then(function () { aantal++; }, function (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.message)); process.exitCode = 1; });
}
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
function hoogste(tender, waarden) {
  var kols = TI.naarKolommen(tender, waarden).map(function (k, i) { k.id = 'k' + (i + 1); return k; });
  var s = { aankoop: { kritikaliteit: 'kern' }, kolommen: kols, verplaatsingen: {} };
  var max = -1;
  kols.forEach(function (k) { max = Math.max(max, NIV.indexOf(I.niveauVoorKolom(s, k).niveau)); });
  return { max: max, kols: kols };
}
var alle = [].concat(TI.algemeen);
Object.keys(TI.perGroep).forEach(function (g) { alle = alle.concat(TI.perGroep[g]); });
Object.keys(TI.perTender).forEach(function (g) { alle = alle.concat(TI.perTender[g]); });

(async function () {
  await test('aantallen en structuur', function () {
    assert.ok(TI.status === 'voorlopig');
    assert.ok(TI.algemeen.length >= 8);
    var groepen = {};
    CS.tendersoorten.forEach(function (t) { groepen[t.groep] = 1; });
    assert.strictEqual(Object.keys(groepen).length, 8);
    Object.keys(groepen).forEach(function (g) {
      var n = (TI.perGroep[g] || []).length;
      assert.ok(n >= 3 && n <= 6, g + ': ' + n);
    });
    assert.ok(Object.keys(TI.perTender).length >= 15);
    var ids = {};
    Object.keys(TI.perTender).forEach(function (id) { assert.ok(CS.tendersoorten.some(function (t) { return t.id === id; }), id); });
    alle.forEach(function (v) {
      assert.ok(!ids[v.id], 'dubbel id ' + v.id); ids[v.id] = 1;
      assert.ok(['tekst', 'getal', 'keuze', 'janee'].indexOf(v.type) >= 0, v.id);
      if (v.type === 'keuze') assert.ok(v.opties && v.opties.length, v.id);
      if (v.alsId) assert.ok(alle.some(function (x) { return x.id === v.alsId; }), v.id);
    });
  });

  await test('elk veld-gegeven verwijst naar bestaande veldgroep of soort', function () {
    var vg = {}, so = {};
    CS.veldgroepen.forEach(function (g) { vg[g.id] = 1; });
    CS.regels.gegevenssoorten.forEach(function (s) { so[s.id] = 1; });
    alle.forEach(function (v) {
      (v.gegevens || []).forEach(function (gg) {
        assert.ok(gg.naam || gg.veldgroep, v.id);
        if (gg.veldgroep) assert.ok(vg[gg.veldgroep], v.id + ': ' + gg.veldgroep);
        else assert.ok(so[gg.soort], v.id + ': ' + gg.soort);
      });
    });
  });

  await test('veldgroep-kolommen worden door de combinatieregels herkend', function () {
    CS.veldgroepen.forEach(function (g) {
      var gevonden = false;
      CS.tendersoorten.forEach(function (t) {
        TI.velden(t.id).forEach(function (v) {
          if (!(v.gegevens || []).some(function (gg) { return gg.veldgroep === g.id; })) return;
          var w = { pg: true }; w[v.id] = true;
          var uit = TI.naarKolommen(t.id, w);
          assert.ok(uit.some(function (k) { return I.kolomGroepen(k).indexOf(g.id) >= 0; }), g.id + ' via ' + v.id);
          gevonden = true;
        });
      });
      if (!gevonden) console.log('INFO: geen veld voor veldgroep ' + g.id);
    });
  });

  await test('ruimtehuur zonder persoonsgegevens geeft het laagste niveau', function () {
    var w = { wat: 'Een zaal huren', vaak: 'Elke week', wanneer: 'elke vrijdag om 14:00', mensen: 25, pg: false, 'pg-bsn': true, 'pg-naam': true, 'inr-reservering': true };
    var r = hoogste('fac-inrichting', w);
    assert.ok(r.kols.length > 0);
    r.kols.forEach(function (k) { assert.strictEqual(k.soort, 'openbaar', k.naam); });
    var laagste = Math.min.apply(null, CS.regels.gegevenssoorten.filter(function (s) { return s.id !== 'onbekend'; }).map(function (s) {
      var st = { aankoop: { kritikaliteit: 'kern' }, verplaatsingen: {}, kolommen: [{ id: 'k1', naam: 'X', soort: s.id }] };
      return NIV.indexOf(I.niveauVoorKolom(st, st.kolommen[0]).niveau);
    }));
    assert.strictEqual(r.max, laagste);
  });

  await test('BSN, naam en geboortedatum geeft minstens het niveau van de combinatieregel', function () {
    var regel = CS.combinatieregels.filter(function (x) { return x.id === 'bsn-geboorte-naam'; })[0];
    var w = { wat: 'Inschrijving', pg: true, 'pg-bsn': true, 'pg-naam': true, 'soc-geboorte': true };
    var r = hoogste('soc-wmo', w);
    assert.ok(r.max >= NIV.indexOf(regel.minSeal), 'niveau ' + r.max);
    var s = { aankoop: { kritikaliteit: 'kern' }, kolommen: r.kols, verplaatsingen: {} };
    assert.ok(I.combinaties(s).some(function (c) { return c.regel.id === 'bsn-geboorte-naam'; }));
  });

  await test('validatie gooit onbekende velden en verkeerde types weg', function () {
    var velden = TI.velden('fac-inrichting');
    var w = V.valideer({ wat: 'Zaal', mensen: '25', vaak: 'Elke eeuw', pg: 'ja', wanneer: 12, onbekend: 'x', 'pg-bsn': true, __proto__: { pg: true }, constructor: 'x' }, velden);
    assert.deepStrictEqual(w, { wat: 'Zaal', 'pg-bsn': true });
    assert.deepStrictEqual(V.valideer({ mensen: 25, vaak: 'Elke week', pg: false, 'inr-opp': -3 }, velden), { mensen: 25, vaak: 'Elke week', pg: false });
    assert.deepStrictEqual(V.valideer(['x'], velden), {});
    assert.deepStrictEqual(V.valideer(null, velden), {});
  });

  await test('trefwoord-terugval haalt dag, tijd en aantal uit een zin', async function () {
    delete globalThis.claude;
    var zin = 'Wij huren elke vrijdag om 14:00 een ruimte voor 25 mensen.';
    var r = await V.vertaal(zin, TI.velden('fac-inrichting'));
    assert.strictEqual(r.bron, 'trefwoorden');
    assert.ok(/elke vrijdag/.test(r.waarden.wanneer), r.waarden.wanneer);
    assert.ok(/14:00/.test(r.waarden.wanneer));
    assert.strictEqual(r.waarden.mensen, 25);
    assert.strictEqual(r.waarden.vaak, 'Elke week');
    assert.ok(!r.waarden.pg);
  });

  await test('trefwoord-terugval herkent soorten gegevens', async function () {
    var r = await V.vertaal('Deelnemers geven hun naam, e-mailadres en BSN op.', TI.velden('fac-inrichting'));
    assert.strictEqual(r.waarden.pg, true);
    assert.strictEqual(r.waarden['pg-naam'], true);
    assert.strictEqual(r.waarden['pg-bsn'], true);
    assert.strictEqual(r.waarden['pg-contact'], true);
  });

  await test('taalmodel: antwoord wordt gevalideerd, null en fout geven terugval', async function () {
    var velden = TI.velden('fac-inrichting');
    globalThis.claude = { use: async function () { return { json: async function () { return { mensen: 12, wat: 'Zaal', rommel: 1, vaak: 'nooit' }; } }; } };
    var r = await V.vertaal('x', velden);
    assert.strictEqual(r.bron, 'taalmodel');
    assert.deepStrictEqual(r.waarden, { mensen: 12, wat: 'Zaal' });
    globalThis.claude = { use: async function () { return null; } };
    assert.strictEqual((await V.vertaal('elke vrijdag', velden)).bron, 'trefwoorden');
    globalThis.claude = { use: async function () { throw new Error('stuk'); } };
    assert.strictEqual((await V.vertaal('elke vrijdag', velden)).bron, 'trefwoorden');
    delete globalThis.claude;
  });

  console.log(aantal + ' tests geslaagd');
})();
