'use strict';
// De bediening is weer vijf stappen (Uitbesteding, Gegevens, Controle, Indeling, Resultaat), één route.
// Het SEAL-niveau volgt automatisch uit de tender: tendersoort + soort organisatie via de kalibratietabel van seal-formule.yaml
// naar CS.sealformule.bereken (gelijk aan seal-formule/bereken.py); de gegevens mogen de factor gegevens alleen verhogen.
var assert = require('assert');
var path = require('path');
var cp = require('child_process');
var fs = require('fs');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning', 'matrix-regels', 'matrix', 'niveau', 'ons-systeem', 'casussen', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, N = CS.niveau, I = CS.indeling;
var FORMULE = path.join(__dirname, '..', '..', 'seal-formule');
if (!fs.existsSync(path.join(FORMULE, 'bereken.py'))) { console.log('seal-formule/bereken.py ontbreekt'); process.exit(1); }

var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
// Terugval: zonder CS.matrix rekent de site met formule v3. Deze tests dekken die terugval; de matrix zelf staat in test_matrix.js.
var MATRIX = CS.matrix;
function terugval(naam, f) { test('terugval formule v3: ' + naam, function () { CS.matrix = undefined; try { f(); } finally { CS.matrix = MATRIX; } }); }
function scherm(id) { return CS.schermen.filter(function (x) { return x.id === id; })[0]; }
function casus(id) { return CS.casussen.filter(function (x) { return x.id === id; })[0]; }

// ---------- bereken.py met de kalibratie-invoer (zoals kalibreer.py die samenstelt) ----------
var K = CS.sealformuleRegels.kalibratie;
var PY = [
  'import sys, json, yaml',
  'sys.path.insert(0, sys.argv[1])',
  'from bereken import bereken',
  'Y = yaml.safe_load(open(sys.argv[1] + "/seal-formule.yaml", encoding="utf-8"))["kalibratie"]',
  'uit = []',
  'for x in json.load(sys.stdin):',
  '    taak, tijd, vt, geg, scope = Y["per_tendersoort"][x["tender"]]',
  '    ex = Y["bereik_uit_soort_organisatie"]',
  '    bereik = ex["exact"].get(x["soort"], ex["standaard"])',
  '    og = 3 if x["tender"] in Y["ondergrens_per_tendersoort"] else 0',
  '    if taak == 4: bereik, tijd = max(bereik, 3), max(tijd, 3)',
  '    geg = max(geg, x["gegevens_min"]) if x["gegevens_min"] is not None else geg',
  '    r = bereken(taak, bereik, tijd, vt, geg, og, 0, scope=scope)',
  '    uit.append({"streef": r["streefniveau"], "eis": r["eisniveau"], "per_doel": r["per_doel"], "invoer": r["invoer"]})',
  'print(json.dumps(uit))'
].join('\n');
function python(rijen) {
  return JSON.parse(cp.execFileSync('python3', ['-c', PY, FORMULE], { input: JSON.stringify(rijen), encoding: 'utf-8' }));
}

var ORG = { gemeente: 'Gemeente', ministerie: 'Rijk', provincie: 'Provincie', samenwerking: 'Gemeenschappelijke regeling / uitvoeringsorganisatie', '': '' };
function stateVoor(tender, groep, kolommen) {
  var s = CS.nieuweState();
  s.aankoop.tender = tender; s.aankoop.organisatie = 'Test'; s.aankoop.organisatieGroep = groep;
  s.kolommen = kolommen ? I.kolommenUitBestand({ bladen: [{ naam: 'Test', kolommen: kolommen }] }) : [];
  return s;
}

var SOORTEN = Object.keys(K.per_tendersoort);

test('de kalibratietabel in de site is die uit de yaml (' + SOORTEN.length + ' tendersoorten)', function () {
  var y = JSON.parse(cp.execFileSync('python3', ['-c', 'import yaml,json,sys;print(json.dumps(yaml.safe_load(open(sys.argv[1]+"/seal-formule.yaml",encoding="utf-8"))["kalibratie"]))', FORMULE], { encoding: 'utf-8' }));
  assert.strictEqual(SOORTEN.length, Object.keys(y.per_tendersoort).length);
  SOORTEN.forEach(function (t) {
    var w = y.per_tendersoort[t], k = K.per_tendersoort[t];
    assert.deepStrictEqual([k.taak, k.tijd, k.vervangtijd, k.gegevens, k.scope], w, t);
  });
  assert.deepStrictEqual(K.bereik_uit_soort_organisatie, y.bereik_uit_soort_organisatie);
  assert.deepStrictEqual(K.ondergrens_per_tendersoort, y.ondergrens_per_tendersoort);
  Object.keys(ORG).forEach(function (g) { if (g) assert.strictEqual(N.soortOrganisatie(g), ORG[g]); });
});

terugval('voorstel = bereken.py met de kalibratie-invoer, voor alle tendersoorten van de tabel en vier soorten organisatie', function () {
  var rijen = [], states = [];
  SOORTEN.forEach(function (t) {
    Object.keys(ORG).forEach(function (g) {
      rijen.push({ tender: t, soort: ORG[g], gegevens_min: null });
      states.push(stateVoor(t, g, null));
    });
  });
  var py = python(rijen);
  states.forEach(function (st, i) {
    var v = N.voorstel(st), p = py[i], naam = rijen[i].tender + ' / ' + (rijen[i].soort || 'standaard');
    assert.strictEqual(v.bron, 'formule', naam);
    assert.strictEqual(v.niveau, p.streef, naam + ': streefniveau');
    assert.strictEqual(v.uitkomst.eisniveau, p.eis, naam + ': eisniveau');
    assert.deepStrictEqual(v.uitkomst.per_doel, p.per_doel, naam + ': per doel');
    assert.deepStrictEqual(v.uitkomst.invoer.scope, p.invoer.scope);
  });
  assert.ok(SOORTEN.length >= 8 && rijen.length >= 8);
});

terugval('de aangeleverde gegevens verhogen de factor gegevens, ze verlagen nooit', function () {
  var hoog = ['bsn', 'achternaam', 'geboortedatum', 'diagnose', 'medicatie', 'letselbeschrijving'];
  var open = ['gebouwnaam', 'oppervlakte', 'bouwjaar'];
  var proef = [['ict-web', 'gemeente'], ['ict-gis', 'gemeente'], ['ict-saas', 'gemeente'], ['ict-dms', 'provincie'], ['ict-bi', 'ministerie'], ['ict-datacenter', 'gemeente']];
  var rijen = [], states = [], verwachtG = [];
  proef.forEach(function (x) {
    [hoog, open].forEach(function (kol) {
      var st = stateVoor(x[0], x[1], kol), g = N.gegevensHoogste(st);
      rijen.push({ tender: x[0], soort: ORG[x[1]], gegevens_min: g.klasse });
      states.push(st); verwachtG.push(Math.max(K.per_tendersoort[x[0]].gegevens, g.klasse == null ? 0 : g.klasse));
    });
  });
  var py = python(rijen), verhoogd = 0;
  states.forEach(function (st, i) {
    var v = N.voorstel(st);
    assert.strictEqual(v.uitkomst.invoer.gegevens, verwachtG[i]);
    assert.ok(v.uitkomst.invoer.gegevens >= K.per_tendersoort[rijen[i].tender].gegevens, 'nooit lager dan de tabel');
    assert.strictEqual(v.niveau, py[i].streef);
    if (v.uitkomst.invoer.gegevens > K.per_tendersoort[rijen[i].tender].gegevens) { verhoogd++; assert.ok(v.redenen.some(function (t) { return /verhogen de factor gegevens/.test(t); })); }
  });
  assert.ok(verhoogd >= 3, 'minstens drie voorbeelden waar de gegevens de factor verhogen: ' + verhoogd);
});

terugval('gegevens uit de indeling (met kruisbesmetting en combinaties) wegen mee in de factor gegevens', function () {
  var a = stateVoor('ict-web', 'gemeente', ['postcode', 'huisnummer', 'achternaam', 'geboortedatum']);
  var g = N.gegevensHoogste(a);
  assert.ok(g.klasse >= 2, 'combinatie van gegevens: klasse ' + g.klasse);
  assert.ok(N.voorstel(a).uitkomst.invoer.gegevens >= g.klasse);
});

terugval('een tendersoort zonder kalibratie geeft het hoogste niveau van de gegevens als voorstel; zonder alles geen voorstel', function () {
  var st = stateVoor('soc-ggd', 'gemeente', ['dossiernummer', 'bsn', 'diagnose']);
  var v = N.voorstel(st);
  assert.strictEqual(v.bron, 'gegevens');
  assert.strictEqual('seal' + v.niveau, I.samenvatting(st).hoogste);
  var leeg = N.voorstel(stateVoor('anders', '', null));
  assert.strictEqual(leeg.niveau, null);
});

// ---------- de vijf stappen ----------
function stappen(state) {
  return CS.schermen.slice().sort(function (a, b) { return (a.volgorde || 0) - (b.volgorde || 0); }).filter(function (s) {
    return s.inVoortgang !== false && !(typeof s.overslaan === 'function' && s.overslaan(state) === true);
  }).map(function (s) { return s.kort; });
}
var VIJF = ['Uitbesteding', 'Gegevens', 'Controle', 'Indeling', 'Resultaat'];

test('precies vijf stappen met de namen en de volgorde van vroeger, ook voor een tendersoort met lichte route en na "Ik weet het niveau al"', function () {
  assert.deepStrictEqual(stappen(CS.nieuweState()), VIJF);
  var licht = stateVoor('fys-bouw', 'gemeente', null);
  assert.deepStrictEqual(stappen(licht), VIJF);
  var zelf = CS.nieuweState(); zelf.ingang = 'zelf';
  assert.deepStrictEqual(stappen(zelf).length, 2, 'de code voor de oude ingang blijft bestaan, maar wordt niet meer aangeboden');
});

test('niet meer te zien: de ingangen, scope en omvang, de vragenlijst van de formule', function () {
  var s = CS.nieuweState();
  var html = scherm('aankoop').render(s);
  assert.ok(!/Ik weet het niveau|SEAL-formule|Hoe wilt u het niveau bepalen|zelf-scope|zelf-omvang|zelf-niveau|fq-/.test(html), 'stap Uitbesteding');
  assert.strictEqual(s.ingang, 'gegevens');
  var st = stateVoor('ict-saas', 'gemeente', ['postcode', 'achternaam']);
  var ind = scherm('indeling').render(st);
  assert.ok(!/voorstel-scope|voorstel-omvang|voorstel-tender2|Tweede tendersoort|Onderbouwing|fq-|Omvang|Scope/.test(ind), 'stap Indeling heeft geen extra vragen');
  assert.ok(/Voorstel: SEAL-\d/.test(ind) && /Waarom dit niveau/.test(ind) && /data-niveau-actie="bevestig"/.test(ind));
  var oud = CS.nieuweState(); oud.ingang = 'zelf';
  scherm('aankoop').render(oud);
  assert.strictEqual(oud.ingang, 'gegevens', 'een oude sessie met "zelf" gaat terug naar de ene route');
});

test('stap Indeling: één knop bevestigt het voorstel, of de ambtenaar kiest zelf een ander niveau', function () {
  var st = stateVoor('ict-saas', 'gemeente', ['postcode', 'achternaam']);
  var ind = scherm('indeling');
  ind.render(st);
  var voorstel = st.zelf.voorstel;
  assert.ok(/^seal[0-4]$/.test(voorstel));
  assert.strictEqual(typeof ind.geenVolgende, 'function');
  assert.strictEqual(ind.geenVolgende(st), true, 'eigen knoppen in plaats van Volgende');
  assert.ok(ind.valideer(st).length > 0, 'zonder keuze niet verder');
  assert.ok(N.bevestig(st)); assert.strictEqual(st.zelf.niveau, voorstel); assert.deepStrictEqual(ind.valideer(st), []);
  var ander = voorstel === 'seal4' ? 'seal3' : 'seal4';
  assert.ok(N.kies(st, ander)); assert.strictEqual(st.zelf.niveau, ander); assert.strictEqual(st.zelf.bevestigd, true);
  var r = scherm('resultaat').render(st);
  assert.ok(new RegExp('door u gekozen; het voorstel was ' + voorstel.replace('seal', 'SEAL-')).test(r));
  assert.ok(!N.kies(st, 'seal9'));
  // andere gegevens geven een nieuw voorstel: de bevestiging vervalt
  st.kolommen = I.kolommenUitBestand({ bladen: [{ naam: 'Test', kolommen: ['bsn', 'diagnose', 'achternaam'] }] });
  st.aankoop.tender = 'ict-web';
  ind.render(st);
  if (st.zelf.voorstel !== voorstel) assert.strictEqual(st.zelf.bevestigd, false, 'nieuw voorstel: bevestiging vervalt');
});

// ---------- de drie casussen ----------
var CASUS = { 'bag': 66, 'hosting-amsterdam': 73, 'standaardsoftware': 62 };
Object.keys(CASUS).forEach(function (id) {
  test(id + ': de flow geeft op het casusniveau SEAL-' + casus(id).selectie.niveau + ' precies ' + CASUS[id] + ' eisen, uit CS.selectie.selecteer', function () {
    var c = casus(id), st = CS.nieuweState();
    CS.laadCasus(st, c);
    assert.deepStrictEqual(stappen(st), VIJF);
    scherm('indeling').render(st);
    assert.ok(/^seal[0-4]$/.test(st.zelf.voorstel), 'voorstel ' + st.zelf.voorstel);
    // de matrix kan hoger uitkomen dan het casusniveau; lager kiezen kan alleen met reden (verlaag)
    assert.ok(N.kies(st, 'seal' + c.selectie.niveau) || N.verlaag(st, 'seal' + c.selectie.niveau, 'De casus kiest bewust lager.', 'tender'));
    var html = scherm('resultaat').render(st);
    var s = c.selectie;
    var flow = N.selecteer(st);
    assert.strictEqual(flow.gekozen.length, CASUS[id]);
    assert.ok(new RegExp('SEAL-' + s.niveau + ': ' + CASUS[id] + ' eisen').test(html));
  });
});

test('resultaat: Word-downloads en Ons systeem terug, weggevallen eisen ingeklapt, CSV en JSON als extra knoppen', function () {
  var c = casus('bag'), st = CS.nieuweState();
  CS.laadCasus(st, c); scherm('indeling').render(st); N.verlaag(st, 'seal2', 'De casus kiest bewust lager.', 'tender');
  var h = scherm('resultaat').render(st);
  ['alles', 'tender', 'pve', 'motivering', 'download', 'verantwoording'].forEach(function (a) { assert.ok(new RegExp('data-actie="' + a + '"').test(h), a); });
  assert.ok(/data-export="csv"/.test(h) && /data-export="json"/.test(h));
  assert.ok(/id="os-sectie"/.test(h), 'Ons systeem');
  assert.ok(!/<details class="uitklap" open><summary>\d+ eisen? vall?en? af/.test(h), 'weggevallen eisen ingeklapt');
  assert.ok(/Weggevallen eisen/.test(h) && /Vervalt: /.test(h));
  var comps = CS.sjabloon.compartimenten(st);
  assert.strictEqual(comps.length, 1); assert.strictEqual(comps[0].niveau, 'seal2');
});

test('het vak Richtlijnen voor deze tender is zichtbaar ongeacht de tendersoort', function () {
  [{ tender: '' }, { tender: 'anders' }, { tender: CS.tendersoorten[0].id }].forEach(function (a) {
    var html = scherm('aankoop').render({ aankoop: Object.assign({ naam: '', organisatie: '' }, a, { richtlijnen: 'Alleen EU-hosting.' }) });
    var m = html.match(/<textarea[^>]*id="aankoop-richtlijnen"[^>]*>([^<]*)<\/textarea>/);
    assert.ok(m && m[1] === 'Alleen EU-hosting.' && /rows="\d+"/.test(m[0]));
    assert.ok(html.indexOf('Richtlijnen voor deze tender') > -1);
    assert.ok(!/id="aankoop-richtlijnen"[^>]*hidden/.test(html));
  });
});

console.log(n + ' tests geslaagd');
