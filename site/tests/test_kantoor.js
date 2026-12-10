'use strict';
// Terugkoppeling naar het Kantoor: pure functies in js/kantoor.js.
var assert = require('assert');
var path = require('path');
require(path.join(__dirname, '..', 'js', 'hulp.js'));
require(path.join(__dirname, '..', 'js', 'kantoor.js'));
var K = globalThis.CS.kantoor;
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
var CTX = { tendersoort: 'ict-saas', organisatie: 'Gemeente Test', sealNiveau: 3 };
function weg(w, extra) { return K.weghalen(w, Object.assign({ eisId: 'e1', titel: 'Eis een', keuze: 'tender', toelichting: 'Past niet bij deze tender.', context: CTX }, extra || {}), { nu: '2026-01-01T10:00:00Z' }); }

test('weghalen zonder keuze wordt niet opgeslagen', function () {
  var r = weg([], { keuze: '' });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0); assert.ok(/Kies eerst/.test(r.fout));
});
test('weghalen met onbekende keuze wordt niet opgeslagen', function () {
  assert.strictEqual(weg([], { keuze: 'anders' }).ok, false);
});
test('weghalen zonder toelichting wordt niet opgeslagen', function () {
  var r = weg([], { toelichting: '   ' });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0);
});
test('wettelijke eis is niet weg te halen', function () {
  var r = weg([], { wettelijk: true });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 0);
});
test('weghalen legt alle velden vast', function () {
  var r = weg([]);
  assert.strictEqual(r.ok, true);
  var x = r.wachtrij[0];
  assert.strictEqual(x.eisId, 'e1'); assert.strictEqual(x.plusmin, '-'); assert.strictEqual(x.keuze, 'tender');
  assert.strictEqual(x.toelichting, 'Past niet bij deze tender.'); assert.strictEqual(x.tendersoort, 'ict-saas');
  assert.strictEqual(x.organisatie, 'Gemeente Test'); assert.strictEqual(x.sealNiveau, 3);
  assert.strictEqual(x.tijdstip, '2026-01-01T10:00:00Z'); assert.strictEqual(x.status, 'bij het Kantoor');
});
test('dezelfde eis twee keer weghalen mag niet', function () {
  var r = weg(weg([]).wachtrij);
  assert.strictEqual(r.ok, false); assert.strictEqual(r.wachtrij.length, 1);
});
test('toevoegen vraagt titel, tekst, keuze en toelichting', function () {
  var basis = { titel: 'Eigen eis', tekst: 'De leverancier doet X.', keuze: 'systeemfout', toelichting: 'Ontbreekt in het systeem.', context: CTX };
  ['titel', 'tekst', 'keuze', 'toelichting'].forEach(function (veld) {
    var inv = Object.assign({}, basis); inv[veld] = '';
    assert.strictEqual(K.toevoegen([], inv).ok, false, veld);
  });
  var r = K.toevoegen([], basis);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.wachtrij[0].plusmin, '+'); assert.strictEqual(r.wachtrij[0].eisId, null);
  assert.strictEqual(r.wachtrij[0].nieuweEis.titel, 'Eigen eis');
});
test('de invoerlijst wordt niet veranderd (puur)', function () {
  var w = []; var r = weg(w);
  assert.strictEqual(w.length, 0); assert.strictEqual(r.wachtrij.length, 1);
});
test('blokkade alleen bij een toegevoegde eis; weghalen blokkeert niet', function () {
  assert.strictEqual(K.magDownloaden([]).mag, true);
  assert.strictEqual(K.magDownloaden(weg([]).wachtrij).mag, true);
  assert.strictEqual(K.aantal(weg([]).wachtrij), 1);
  var plus = K.toevoegen([], { titel: 'T', tekst: 'X', keuze: 'tender', toelichting: 'Nodig.', context: CTX });
  var m = K.magDownloaden(plus.wachtrij);
  assert.strictEqual(m.mag, false); assert.ok(m.reden.length > 10); assert.strictEqual(m.aantal, 1);
  assert.strictEqual(K.magDownloaden(K.terugzetten(plus.wachtrij, plus.wijziging.id).wachtrij).mag, true);
});
test('terugzetten haalt de blokkade weer weg', function () {
  var r = weg([]);
  var t = K.terugzetten(r.wachtrij, r.wijziging.id);
  assert.strictEqual(t.ok, true); assert.strictEqual(t.wachtrij.length, 0);
  assert.strictEqual(K.magDownloaden(t.wachtrij).mag, true);
  assert.strictEqual(K.terugzetten(r.wachtrij, 'w-99').ok, false);
});
test('weggehaald vindt de eis in de wachtrij', function () {
  var w = weg([]).wachtrij;
  assert.ok(K.weggehaald(w, 'e1')); assert.strictEqual(K.weggehaald(w, 'e2'), null);
});
test('export is parsebare JSON met alle wijzigingen', function () {
  var w = weg([]).wachtrij;
  w = K.toevoegen(w, { titel: 'T', tekst: 'X', keuze: 'tender', toelichting: 'Nodig.', context: CTX }).wachtrij;
  var d = JSON.parse(K.exportJson(w, CTX));
  assert.strictEqual(d.soort, 'terugkoppeling voor het Kantoor'); assert.strictEqual(d.aantal, 2);
  assert.strictEqual(d.wijzigingen.length, 2); assert.strictEqual(d.organisatie, 'Gemeente Test');
  assert.deepStrictEqual(JSON.parse(K.exportJson([], CTX)).wijzigingen, []);
});
test('state-hulp leest en schrijft state.aanpassingen.kantoor', function () {
  var s = {};
  assert.deepStrictEqual(K.vanState(s), []);
  K.zetInState(s, weg([]).wachtrij);
  assert.strictEqual(K.vanState(s).length, 1);
});
// Gevolgen van weghalen voor de downloads (Word, CSV, JSON).
['sjabloon-teksten', 'selectieregels', 'selectie', 'sjabloon'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CSx = globalThis.CS;
var COMP = { niveau: 'seal3', info: { id: 'seal3', label: 'SEAL-3', naam: 'x', maatregelen: 72 }, kolommen: [], soorten: ['persoonsgegevens'] };
function dlState(w) { var s = { aankoop: { naam: 'T', organisatie: 'O', tender: 'ict-saas' }, aanpassingen: {} }; if (w) K.zetInState(s, w); return s; }
function selectie() { return CSx.selectie.selecteer({ niveau: 3, tender: ['ict-saas'], scope: ['saas'] }); }
function titelVan(id) { return CSx.sjabloonTeksten.artikelen.filter(function (a) { return a.id === id; })[0].titel; }
test('weggehaalde eis staat niet meer als geldende eis in het Word-sjabloon', function () {
  var w = weg([], { eisId: 'begrippen', titel: 'Begrippen' }).wachtrij;
  var voor = CSx.sjabloon.maak(dlState(), COMP).html, na = CSx.sjabloon.maak(dlState(w), COMP).html;
  assert.ok(voor.indexOf('<h3>Artikel 1 ' + titelVan('begrippen') + '</h3>') >= 0 || /<h3>[^<]*Begrippen<\/h3>/.test(voor));
  assert.ok(!/<h3>[^<]*Begrippen<\/h3>/.test(na));
  assert.ok(!CSx.sjabloon.eisen(dlState(w), COMP).some(function (e) { return e.id === 'begrippen' && !e.vervallen; }));
});
test('weggehaalde eis staat in CSV en JSON als afvaller met regel weggehaald en de reden van de ambtenaar', function () {
  var w = weg([], { eisId: 'begrippen', titel: 'Begrippen' }).wachtrij, r = selectie();
  var rij = JSON.parse(CSx.selectie.exportJson(r, { kantoor: w })).eisen.filter(function (e) { return e.id === 'begrippen'; });
  assert.strictEqual(rij.length, 1); assert.strictEqual(rij[0].regel, 'weggehaald');
  assert.strictEqual(rij[0].reden, 'Alleen voor deze tender: Past niet bij deze tender.');
  assert.ok(/^begrippen,.*,weggehaald,Alleen voor deze tender: Past niet bij deze tender\.,/m.test(CSx.selectie.exportCsv(r, { kantoor: w })));
  assert.strictEqual(JSON.parse(CSx.selectie.exportJson(r, { kantoor: w })).aantallen.gekozen, r.gekozen.length - 1);
  assert.ok(JSON.parse(CSx.selectie.exportJson(r, {})).eisen.some(function (e) { return e.id === 'begrippen' && e.regel === 'gekozen'; }));
});
test('een wettelijke eis blijft staan, ook als hij in de wachtrij staat', function () {
  var r = selectie(), wet = r.gekozen.filter(function (e) { return e.wettelijk_altijd; })[0];
  var w = [{ soort: 'weghalen', eisId: wet.id, keuze: 'tender', keuzeTekst: 'Alleen voor deze tender', toelichting: 'x', status: K.STATUS }];
  assert.ok(JSON.parse(CSx.selectie.exportJson(r, { kantoor: w })).eisen.some(function (e) { return e.id === wet.id && e.regel === 'gekozen'; }));
});

// ---- koppeling met de status uit Wetwacht (js/kantoor-status.js) ----
var TOEV = { keuze: 'systeemfout', toelichting: 'Ontbreekt.', titel: 'Nieuwe eis', tekst: 'Tekst.', context: CTX };
function toe(w) { return K.toevoegen(w || [], TOEV, { nu: '2026-01-02T10:00:00Z' }); }
function stat(s) { return { eisen: {}, terugkoppelingen: { '2026-01-02T10:00:00Z#w-1': { status: s } } }; }
test('open voorstel voor een eis: de eis toont de regel over wijziging door het Kantoor', function () {
  var st = { eisen: { e1: { open: { wet: 1, ambtenaar: 0 }, besluiten: [] }, e2: { open: { wet: 0, ambtenaar: 0 }, besluiten: [] } }, terugkoppelingen: {} };
  assert.strictEqual(K.eisOpen('e1', st), true); assert.strictEqual(K.eisOpen('e2', st), false); assert.strictEqual(K.eisOpen('e3', st), false);
  assert.strictEqual(K.eisOpen('e1', { eisen: { e1: { open: { wet: 0, ambtenaar: 2 } } } }), true);
  var src = require('fs').readFileSync(path.join(__dirname, '..', 'js', 'schermen-b.js'), 'utf8');
  assert.ok(src.indexOf('Deze eis is nog onderhevig aan wijziging door het Kantoor.') > 0 && /K\.eisOpen\(e\.id\)/.test(src));
});
test('een goedgekeurde toegevoegde eis blokkeert het downloaden niet meer', function () {
  var w = toe().wachtrij;
  assert.strictEqual(K.magDownloaden(w, { eisen: {}, terugkoppelingen: {} }).mag, false);
  assert.strictEqual(K.magDownloaden(w, stat('open')).mag, false);
  assert.strictEqual(K.magDownloaden(w, stat('goedgekeurd')).mag, true);
});
test('een afgekeurde toegevoegde eis blijft het downloaden blokkeren', function () {
  var r = K.magDownloaden(toe().wachtrij, stat('afgekeurd'));
  assert.strictEqual(r.mag, false); assert.strictEqual(r.aantal, 1);
});
test('een goedgekeurde eis laat een tweede, nog open eis wel blokkeren', function () {
  var w = toe().wachtrij; w = K.toevoegen(w, TOEV, { nu: '2026-01-03T10:00:00Z' }).wachtrij;
  var r = K.magDownloaden(w, stat('goedgekeurd'));
  assert.strictEqual(r.mag, false); assert.strictEqual(r.aantal, 1);
});
test('de richtlijnen voor de tender staan in de export en in de selectie-export', function () {
  var ctx = Object.assign({}, CTX, { richtlijnen: '  Alleen EU-hosting.  ' });
  assert.strictEqual(JSON.parse(K.exportJson([], ctx)).richtlijnen, 'Alleen EU-hosting.');
  assert.strictEqual(JSON.parse(K.exportJson([], CTX)).richtlijnen, '');
  assert.strictEqual(JSON.parse(CSx.selectie.exportJson(selectie(), { richtlijnen: 'Alleen EU-hosting.' })).richtlijnen, 'Alleen EU-hosting.');
});
test('exportJson uit de site wordt door het Python-commando van Wetwacht aanvaard', function () {
  var cp = require('child_process'), fs = require('fs'), os = require('os');
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wetwacht-'));
  var w = weg([]).wachtrij; w = K.toevoegen(w, TOEV, { nu: '2026-01-02T10:00:00Z' }).wachtrij;
  w = w.map(function (x) { return x.eisId === 'e1' ? Object.assign({}, x, { eisId: 'voorwerp' }) : x; });
  var f = path.join(dir, 'tk.json');
  fs.writeFileSync(f, K.exportJson(w, Object.assign({}, CTX, { richtlijnen: 'Test' })));
  var env = Object.assign({}, process.env, { WETWACHT_DATA: dir });
  var uit = cp.spawnSync('python3', ['-m', 'wetwacht', 'terugkoppeling', f], { cwd: path.join(__dirname, '..', '..'), env: env, encoding: 'utf-8' });
  assert.strictEqual(uit.status, 0, uit.stdout + uit.stderr);
  var v = JSON.parse(fs.readFileSync(path.join(dir, 'voorstellen.json'), 'utf8'));
  var ids = Object.keys(v); assert.strictEqual(ids.length, 2);
  ids.forEach(function (i) { assert.strictEqual(v[i].status, 'open'); assert.strictEqual(v[i].herkomst, 'ambtenaar'); assert.strictEqual(v[i].richtlijnen, 'Test'); });
  fs.rmSync(dir, { recursive: true, force: true });
});
console.log(n + ' tests geslaagd');
