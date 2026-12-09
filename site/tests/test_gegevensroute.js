'use strict';
// De gegevensroute eindigt in dezelfde selectie als "Ik weet het niveau al": één niveau per systeem (voorstel, bevestigd),
// daarna CS.selectie.selecteer. Voor de drie casussen geeft de site-flow dezelfde eisen als contracten/regels/selecteer.py.
var assert = require('assert');
var path = require('path');
var cp = require('child_process');
var fs = require('fs');
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'casussen', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, I = CS.indeling;
var REGELS = process.env.REGELS_MAP || (fs.existsSync(path.join(__dirname, '..', '..', 'contracten', 'regels', 'selecteer.py')) ? path.join(__dirname, '..', '..', 'contracten', 'regels') : '/mnt/project-files/contracten/regels');

var PY = [
  'import sys, json, yaml',
  'sys.path.insert(0, sys.argv[1])',
  'import selecteer as S',
  'c = yaml.safe_load(open(sys.argv[1] + "/casussen.yaml", encoding="utf-8"))',
  'titel = {e["id"]: e["titel"] for e in S.laad()[0]}',
  'uit = {}',
  'for k in ("bag-purmerend", "ggd-hn", "amsterdam-hent"):',
  '    x = c[k]; g, a = S.selecteer(x["niveau"], x["tendersoort"], x["scope"])',
  '    uit[k] = {"niveau": x["niveau"], "titels": [titel[e["id"]] for e in g], "regels": sorted({e["regel"] for e in a if e["zichtbaar"]})}',
  'print(json.dumps(uit))'
].join('\n');
var py;
try { py = JSON.parse(cp.execFileSync('python3', ['-c', PY, REGELS], { encoding: 'utf-8' })); }
catch (e) { console.log('selecteer.py niet aan te roepen (' + REGELS + '): ' + (e.message || e).split('\n')[0]); process.exit(1); }

var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
function scherm(id) { return CS.schermen.filter(function (x) { return x.id === id; })[0]; }
function casus(id) { return CS.casussen.filter(function (x) { return x.id === id; })[0]; }
function klasse(app) { return !app ? '' : (app >= 20 ? 'groot' : (app >= 2 ? 'middel' : 'klein')); }
function titels(html) {
  var d = /<h2 class="tussenkop">Eisen<\/h2><details[^>]*><summary>[^<]*<\/summary><ul class="lijst">(.*?)<\/ul><\/details>/.exec(html);
  assert.ok(d, 'eisenlijst op het resultaat');
  return (d[1].match(/<strong>.*?<\/strong>/g) || []).map(function (x) { return x.replace(/<\/?strong>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); });
}

// Zoals de site: aankoop en kolommen uit de casus, gegevensroute (geen lichte route, niet "zelf").
function begin(c) {
  var s = CS.nieuweState();
  s.ingang = 'gegevens';
  s.aankoop.naam = c.titel; s.aankoop.organisatie = c.organisatie; s.aankoop.organisatieGroep = c.organisatieGroep;
  s.aankoop.bestuurslaag = c.bestuurslaag; s.aankoop.kritikaliteit = c.kritikaliteit; s.aankoop.tender = Array.isArray(c.selectie.tender) ? c.selectie.tender[0] : c.selectie.tender;
  s.kolommen = I.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });
  s.verplaatsingen = {}; s.aanpassingen = {};
  return s;
}
// De gebruiker bevestigt het voorstel, of kiest zelf het niveau van de casus (de casussen zijn aannames).
function doorloop(c, state) {
  var ind = scherm('indeling');
  var html = ind.render(state);
  var voorstel = state.zelf.voorstel;
  assert.ok(ind.valideer(state).length > 0, 'zonder bevestiging geen verder');
  state.zelf.niveau = 'seal' + c.selectie.niveau;
  state.zelf.bevestigd = true;
  state.zelf.scopes = c.selectie.scope.slice(); state.zelf.scope = state.zelf.scopes[0];
  state.zelf.omvang = klasse(c.selectie.applicaties);
  if (Array.isArray(c.selectie.tender)) state.zelf.tender2 = c.selectie.tender[1];
  assert.deepStrictEqual(ind.valideer(state), []);
  return { voorstel: voorstel, voorstelHtml: html, resultaat: scherm('resultaat').render(state) };
}

var CASUS = { 'bag': ['bag-purmerend', 66, 28], 'standaardsoftware': ['ggd-hn', 62, 28], 'hosting-amsterdam': ['amsterdam-hent', 73, 72] };
Object.keys(CASUS).forEach(function (id) {
  var c = casus(id), p = py[CASUS[id][0]];
  test(id + ': voorstel = hoogste niveau, daarna ' + CASUS[id][1] + ' eisen gelijk aan selecteer.py', function () {
    var state = begin(c), r = doorloop(c, state);
    assert.ok(/^seal[0-4]$/.test(r.voorstel), 'voorstel is één niveau: ' + r.voorstel);
    assert.strictEqual(r.voorstel, I.samenvatting(state).hoogste, 'voorstel = hoogste van de kolommen');
    assert.ok(/Voorstel: SEAL-\d/.test(r.voorstelHtml));
    assert.strictEqual(p.niveau, c.selectie.niveau);
    var t = titels(r.resultaat);
    assert.strictEqual(t.length, CASUS[id][1]);
    assert.deepStrictEqual(t.slice().sort(), p.titels.map(function (x) { return x.replace(/&/g, '&'); }).sort());
    assert.ok(new RegExp('SEAL-' + c.selectie.niveau + ': ' + CASUS[id][1] + ' eisen').test(r.resultaat));
  });
  test(id + ': geen contract per kolom en geen R-TENDER; R-NIVEAU in één ingeklapte groep', function () {
    var r = doorloop(c, begin(c)).resultaat;
    assert.ok(!/Download|data-actie="alles"|kaartenrij/.test(r), 'geen sjablonen per kolom');
    assert.strictEqual((r.match(/pas vanaf een ander niveau/g) || []).length, 1);
    assert.ok(!/<details class="uitklap" open><summary>\d+ eisen? gelden? pas/.test(r), 'groep is ingeklapt');
    assert.ok(!/andere tendersoort|tendersoort/i.test(r.split('SVB-maatregelen')[0].split('Weggevallen eisen')[1] || ''), 'R-TENDER niet getoond');
    if (p.regels.indexOf('R-SCOPE') >= 0) assert.ok(/Vervalt: /.test(r), 'scope-afvallers met reden');
  });
  test(id + ': resultaat toont ' + CASUS[id][2] + ' SVB-maatregelen met bestemming', function () {
    var r = doorloop(c, begin(c)).resultaat;
    assert.ok(new RegExp(CASUS[id][2] + ' maatregelen uit de SVB-bibliotheek').test(r));
    assert.ok(/Opgenomen als eis: /.test(r) && /Niet opgenomen: /.test(r));
  });
});

test('SVB-aantallen 28, 72 en 113 op SEAL-2, 3 en 4; geen maatregelen op SEAL-0 en 1', function () {
  var c = casus('bag');
  [[2, 28], [3, 72], [4, 113]].forEach(function (x) {
    var s = begin(c); scherm('indeling').render(s);
    s.zelf.niveau = 'seal' + x[0]; s.zelf.bevestigd = true; s.zelf.scopes = ['saas']; s.zelf.omvang = 'klein';
    var h = scherm('resultaat').render(s), m = /(\d+) maatregelen uit de SVB-bibliotheek[^.]*\. (\d+) opgenomen in uw eisen, (\d+) niet opgenomen/.exec(h);
    assert.ok(m, 'SEAL-' + x[0]);
    assert.strictEqual(Number(m[1]), x[1]);
    assert.strictEqual(Number(m[2]) + Number(m[3]), x[1], 'opgenomen + niet opgenomen = totaal');
  });
  var s0 = begin(c); scherm('indeling').render(s0); s0.zelf.niveau = 'seal1'; s0.zelf.scopes = ['saas'];
  assert.ok(/geen maatregelen uit de SVB-bibliotheek/.test(scherm('resultaat').render(s0)));
});

test('het voorstel is het hoogste niveau; zonder gegevens geen voorstel', function () {
  var s = begin(casus('hosting-amsterdam'));
  scherm('indeling').render(s);
  assert.strictEqual(s.zelf.voorstel, I.samenvatting(s).hoogste);
  var leeg = begin(casus('bag')); leeg.kolommen = [];
  var h = scherm('indeling').render(leeg);
  assert.strictEqual(leeg.zelf.voorstel, '');
  assert.ok(/nog geen niveau voorstellen/.test(h));
});

test('de lichte route en "Ik weet het niveau al" blijven ongemoeid', function () {
  var licht = CS.nieuweState(); licht.aankoop.tender = 'fys-bouw'; licht.aankoop.organisatie = 'Gemeente Test';
  assert.strictEqual(scherm('indeling').overslaan(licht), true);
  var zelf = CS.nieuweState(); zelf.ingang = 'zelf'; zelf.zelf = { niveau: 'profielB', scope: 'saas', omvang: 'klein' };
  assert.strictEqual(scherm('indeling').overslaan(zelf), true);
  assert.ok(/SEAL-3: \d+ eisen voor het hele systeem/.test(scherm('resultaat').render(zelf)));
});

console.log(n + ' tests geslaagd');
