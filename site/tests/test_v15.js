'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'indeling', 'sjabloon-teksten', 'sjabloon', 'tendersoorten', 'verfijningen', 'leren'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.sjabloon;
var gedaan = 0, tests = [];
function test(naam, fn) { tests.push([naam, fn]); }

function maak() {
  var kol = [];
  ['bijzonder', 'bijzonder', 'persoonsgegevens', 'persoonsgegevens', 'persoonsgegevens', 'openbaar', 'openbaar', 'openbaar'].forEach(function (s, i) { kol.push({ id: 'k' + i, naam: 'Veld ' + i, soort: s }); });
  var st = {
    aankoop: { naam: 'Zaak', organisatie: 'Gemeente X', kritikaliteit: 'kern', tender: 'ict-saas', kenmerken: [] },
    kolommen: kol, verplaatsingen: {}, aanpassingen: {}, aftekeningen: {}, aftekenaar: { naam: 'A. Jansen', functie: 'Jurist' }
  };
  CS.indeling.zorgVoorGroepen(st);
  return st;
}
function percelen(st) { return S.compartimenten(st).filter(function (c) { return c.niveau !== 'uitzoeken'; }); }

test('twee contractopties geven de verwachte compartimenten', function () {
  var st = maak();
  var adv = S.splitsAdvies(st);
  assert.ok(adv, 'er zijn meerdere niveaus');
  assert.ok(['hoogste', 'perceel'].indexOf(S.contractAdvies(st)) >= 0);
  S.kiesContract(st, 'perceel');
  var meer = percelen(st);
  assert.ok(meer.length >= 2, 'meerdere niveaus: meerdere compartimenten');
  assert.strictEqual(st.splitsKeuze, 'perceel');
  S.kiesContract(st, 'hoogste');
  var een = percelen(st);
  assert.strictEqual(een.length, 1, 'hoogste niveau: één compartiment');
  assert.strictEqual(een[0].niveau, adv.hoogste);
  assert.strictEqual(een[0].kolommen.length, st.kolommen.length);
  S.kiesContract(st, 'perceel');
  assert.strictEqual(percelen(st).length, meer.length, 'terugwisselen herstelt de indeling');
});

test('zuinigste keuze volgt regels.splitsing', function () {
  var st = maak();
  var oud = CS.regels.splitsing.grootAandeel;
  CS.regels.splitsing.grootAandeel = 0.01;
  assert.strictEqual(S.contractAdvies(st), 'hoogste');
  CS.regels.splitsing.grootAandeel = 2;
  assert.strictEqual(S.contractAdvies(st), 'perceel');
  CS.regels.splitsing.grootAandeel = oud;
});

test('gecombineerd document bevat de drie delen', function () {
  var st = maak();
  S.kiesContract(st, 'perceel');
  var d = S.alles(st);
  assert.ok(/^alles-/.test(d.bestandsnaam));
  assert.ok(/Inhoudsopgave/.test(d.html));
  assert.ok(/Deel 1[^<]*Programma van Eisen/.test(d.html));
  assert.ok(/Deel 2[^<]*Motivering per eis/.test(d.html));
  assert.ok(/Deel 3[^<]*Contractsjabloon/.test(d.html));
  var n = percelen(st).length;
  assert.strictEqual((d.html.match(/id="pve-seal/g) || []).length, n);
  assert.strictEqual((d.html.match(/id="contract-seal/g) || []).length, n);
  assert.ok(d.html.indexOf('Programma van Eisen') < d.html.indexOf('Motivering per eis'));
});

test('functie Anders bewaart vrije tekst', function () {
  var st = maak();
  assert.strictEqual(S.functies.length, 9);
  assert.ok(S.functies.indexOf('Privacy officer / FG') >= 0);
  S.zetAftekenaar(st, ' Eva ', 'anders', ' Datakwartiermaker ');
  assert.strictEqual(st.aftekenaar.keuze, 'anders');
  assert.strictEqual(st.aftekenaar.anders, 'Datakwartiermaker');
  assert.strictEqual(st.aftekenaar.functie, 'Datakwartiermaker');
  assert.strictEqual(st.aftekenaar.naam, 'Eva');
  S.zetAftekenaar(st, 'Eva', 'CISO', 'rest');
  assert.strictEqual(st.aftekenaar.functie, 'CISO');
  assert.strictEqual(st.aftekenaar.anders, '');
});

test('documentkenmerk verandert bij gewijzigde eis', async function () {
  var st = maak();
  S.kiesContract(st, 'perceel');
  var c = percelen(st)[0];
  var k1 = await S.documentKenmerkAlles(st);
  assert.ok(/^[0-9a-f]{16}$/.test(k1));
  assert.strictEqual(await S.documentKenmerkAlles(st), k1, 'stabiel zolang niets verandert');
  var e = S.eisen(st, c).filter(function (x) { return !x.wettelijk; })[0];
  st.aanpassingen[c.niveau] = {}; st.aanpassingen[c.niveau][e.id] = { tekst: 'Een andere tekst.', onderbouwing: 'Reden.' };
  var k2 = await S.documentKenmerkAlles(st);
  assert.notStrictEqual(k2, k1);
  var a = await S.documentAftekenen(st, new Date('2026-12-09T10:00:00Z'));
  assert.ok(/^[0-9a-f]{16}$/.test(a.kenmerk));
  assert.strictEqual(st.documentAftekening.naam, 'A. Jansen');
  assert.ok(S.alles(st).html.indexOf(a.kenmerk) >= 0, 'kenmerk staat in het document');
  // Per eis aftekenen blijft werken, ook voor een vervallen eis.
  var vervalt = S.eisen(st, c).filter(function (x) { return !x.wettelijk; })[1];
  st.aanpassingen[c.niveau][vervalt.id] = { vervallen: true, onderbouwing: 'Reden.' };
  var n = await S.aftekenen(st, c, [vervalt.id]);
  assert.strictEqual(n, 1);
});

test('weggevallen eis heeft beide redenregels', function () {
  var st = maak();
  S.kiesContract(st, 'perceel');
  var c = percelen(st)[0];
  var uit = S.afgevallen(st, c);
  assert.ok(uit.length > 0);
  uit.forEach(function (x) {
    assert.ok(x.reden && x.reden.length > 3, 'reden: ' + x.id);
    assert.ok(x.toch && x.toch.length > 3, 'toch-tekst: ' + x.id);
  });
});

(async function () {
  for (var i = 0; i < tests.length; i++) {
    try { await tests[i][1](); gedaan++; } catch (e) { console.error('MISLUKT: ' + tests[i][0] + '\n  ' + (e && e.stack)); process.exitCode = 1; }
  }
  console.log('test_v15: ' + gedaan + ' van ' + tests.length + ' geslaagd');
})();
