'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler'].forEach(function (f) {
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
  await test('structuur komt uit de yaml: alle tendersoorten, geldige velden', function () {
    assert.ok(TI.status === 'voorlopig');
    assert.ok(TI.algemeen.length >= 1);
    assert.strictEqual(CS.tendersoorten.length, 107);
    var ids = {};
    CS.tendersoorten.forEach(function (t) {
      var v = TI.velden(t.id);
      assert.ok(v.length >= 4 && v.length <= 8, t.id + ': ' + v.length);
      var seen = {};
      v.forEach(function (x) { assert.ok(!seen[x.id], 'dubbel ' + x.id + ' bij ' + t.id); seen[x.id] = 1; });
    });
    Object.keys(TI.perTender).forEach(function (id) { assert.ok(CS.tendersoorten.some(function (t) { return t.id === id; }), id); });
    alle.forEach(function (v) {
      ids[v.id] = 1;
      assert.ok(['tekst', 'getal', 'keuze', 'janee'].indexOf(v.type) >= 0, v.id);
      assert.ok(v.label, v.id);
      if (v.type === 'keuze') assert.ok(v.opties && v.opties.length, v.id);
    });
  });

  await test('yaml is de enige bron: vragen en lichte route komen overeen', function () {
    var yamlPad = path.join(__dirname, '..', '..', 'contracten', 'regels', 'invoer-per-tendersoort.yaml');
    if (!fs.existsSync(yamlPad)) { console.log('INFO: yaml niet gevonden, vergelijking overgeslagen'); return; }
    var tekst = fs.readFileSync(yamlPad, 'utf8');
    var licht = (tekst.match(/^  lichte_route: true$/mg) || []).length;
    assert.strictEqual(TI.lichteTenders().length, licht);
    var aantalSoorten = (tekst.match(/^- id: /mg) || []).length;
    assert.strictEqual(aantalSoorten, CS.tendersoorten.length);
  });

  await test('elk veld-gegeven verwijst naar bestaande veldgroep of soort', function () {
    var vg = {}, so = {};
    CS.veldgroepen.forEach(function (g) { vg[g.id] = 1; });
    CS.regels.gegevenssoorten.forEach(function (s) { so[s.id] = 1; });
    alle.forEach(function (v) {
      (v.gegevens || []).forEach(function (gg) {
        assert.ok(gg.soort || gg.veldgroep, v.id);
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
          var w = {}; w[v.id] = true;
          var uit = TI.naarKolommen(t.id, w);
          assert.ok(uit.some(function (k) { return I.kolomGroepen(k).indexOf(g.id) >= 0; }), g.id + ' via ' + v.id);
          gevonden = true;
        });
      });
      if (!gevonden) console.log('INFO: geen veld voor veldgroep ' + g.id);
    });
  });

  await test('alleen openbare antwoorden geeft het laagste niveau', function () {
    var w = { omschrijving: 'Schoonmaak van twee kantoren', persoonsgegevens: false };
    var r = hoogste('fac-schoonmaak', w);
    assert.ok(r.kols.length > 0);
    r.kols.forEach(function (k) { assert.strictEqual(k.soort, 'openbaar', k.naam); });
    var laagste = Math.min.apply(null, CS.regels.gegevenssoorten.filter(function (s) { return s.id !== 'onbekend'; }).map(function (s) {
      var st = { aankoop: { kritikaliteit: 'kern' }, verplaatsingen: {}, kolommen: [{ id: 'k1', naam: 'X', soort: s.id }] };
      return NIV.indexOf(I.niveauVoorKolom(st, st.kolommen[0]).niveau);
    }));
    assert.strictEqual(r.max, laagste);
  });

  await test('BSN en kinderen geven minstens het niveau van een persoonsgegevens-kolom', function () {
    var w = { omschrijving: 'Inschrijving', persoonsgegevens: true, bsn: true };
    var r = hoogste('soc-wmo', w);
    assert.ok(r.kols.some(function (k) { return I.kolomGroepen(k).indexOf('bsn') >= 0; }));
    var st = { aankoop: { kritikaliteit: 'kern' }, verplaatsingen: {}, kolommen: [{ id: 'k1', naam: 'X', soort: 'persoonsgegevens' }] };
    assert.ok(r.max >= NIV.indexOf(I.niveauVoorKolom(st, st.kolommen[0]).niveau));
  });

  await test('validatie gooit onbekende velden en verkeerde types weg', function () {
    var velden = TI.velden('ict-saas');
    var w = V.valideer({ omschrijving: 'Zaaksysteem', applicaties: '25', omvang: 'bestaat-niet', persoonsgegevens: 'ja', onbekend: 'x', authenticatie: true, __proto__: { nis2: true }, constructor: 'x' }, velden);
    assert.deepStrictEqual(w, { omschrijving: 'Zaaksysteem', authenticatie: true });
    assert.deepStrictEqual(V.valideer({ applicaties: 25, omvang: 'saas', persoonsgegevens: false }, velden), { applicaties: 25, omvang: 'saas', persoonsgegevens: false });
    assert.deepStrictEqual(V.valideer(['x'], velden), {});
    assert.deepStrictEqual(V.valideer(null, velden), {});
  });

  await test('trefwoord-terugval herkent soorten gegevens', async function () {
    delete globalThis.claude;
    var r = await V.vertaal('Cliënten geven hun naam, e-mailadres en BSN op.', TI.velden('soc-wmo'));
    assert.strictEqual(r.bron, 'trefwoorden');
    assert.strictEqual(r.waarden.bsn, true);
    assert.strictEqual(r.waarden.persoonsgegevens, true);
    assert.ok(/Cliënten/.test(r.waarden.omschrijving));
  });

  await test('taalmodel: antwoord wordt gevalideerd, null en fout geven terugval', async function () {
    var velden = TI.velden('ict-saas');
    globalThis.claude = { use: async function () { return { json: async function () { return { applicaties: 12, omschrijving: 'Zaaksysteem', rommel: 1, omvang: 'nooit' }; } }; } };
    var r = await V.vertaal('x', velden);
    assert.strictEqual(r.bron, 'taalmodel');
    assert.deepStrictEqual(r.waarden, { applicaties: 12, omschrijving: 'Zaaksysteem' });
    globalThis.claude = { use: async function () { return null; } };
    assert.strictEqual((await V.vertaal('We kopen saas in', velden)).bron, 'trefwoorden');
    globalThis.claude = { use: async function () { throw new Error('stuk'); } };
    assert.strictEqual((await V.vertaal('We kopen saas in', velden)).bron, 'trefwoorden');
    delete globalThis.claude;
  });

  console.log(aantal + ' tests geslaagd');
})();
