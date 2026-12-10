'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'indeling', 'sjabloon-teksten', 'sjabloon', 'leren'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.sjabloon;
var n = 0;
function test(naam, fn) { try { fn(); n++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.stack)); process.exitCode = 1; } }

function maak(aantalHoog, aantalLaag) {
  var kol = [], i;
  for (i = 0; i < aantalHoog; i++) kol.push({ id: 'h' + i, naam: 'Diagnose' + i, soort: 'bijzonder' });
  for (i = 0; i < aantalLaag; i++) kol.push({ id: 'l' + i, naam: 'Info' + i, soort: 'openbaar' });
  return { aankoop: { naam: 'Zaak', organisatie: 'Gemeente X', kritikaliteit: 'kern', tender: 'anders', tenderAnders: 'Test' }, kolommen: kol, verplaatsingen: {} };
}
function niveaus(st) { return S.compartimenten(st).map(function (c) { return c.niveau + ':' + c.kolommen.length; }); }

test('adviesregel', function () {
  assert.strictEqual(S.adviesVoor(1, 501), 'buiten');
  assert.strictEqual(S.adviesVoor(10, 20), 'perceel');
  assert.strictEqual(S.adviesVoor(6, 1000), 'perceel');
  var st = maak(1, 500);
  var adv = S.splitsAdvies(st);
  assert.strictEqual(adv.totaal, 501); assert.strictEqual(adv.advies, 'buiten');
  assert.strictEqual(S.splitsAdvies(maak(10, 10)).advies, 'hoogste');
  assert.strictEqual(S.splitsAdvies(maak(8, 12)).advies, 'perceel');
  assert.strictEqual(S.splitsAdvies(maak(0, 5)), null);
});

test('optie a, b, c en wisselen', function () {
  var st = maak(2, 20), basis = niveaus(st);
  assert.ok(basis.length >= 2);
  S.kiesSplits(st, 'buiten');
  assert.strictEqual(Object.keys(st.buiten).length, 2);
  assert.strictEqual(S.compartimenten(st).length, basis.length - 1);
  assert.strictEqual(S.buitenKolommen(st).length, 2);
  S.kiesSplits(st, 'hoogste');
  assert.strictEqual(Object.keys(st.buiten).length, 0);
  var cs = S.compartimenten(st);
  assert.strictEqual(cs.length, 1);
  assert.strictEqual(cs[0].kolommen.length, 22);
  Object.keys(st.verplaatsingen).forEach(function (k) { assert.strictEqual(st.verplaatsingen[k].reden, 'Eén contract op het hoogste niveau.'); });
  assert.strictEqual(S.splitsAdvies(st).hoogste, cs[0].niveau);
  S.kiesSplits(st, 'perceel');
  assert.deepStrictEqual(st.verplaatsingen, {});
  assert.deepStrictEqual(niveaus(st), basis);
});

test('tender bevat elk perceel en niet uitbesteed', function () {
  var st = maak(10, 10);
  var d = S.tender(st);
  assert.ok(/^tender-.*\.doc$/.test(d.bestandsnaam));
  S.compartimenten(st).forEach(function (c) { assert.ok(d.html.indexOf(CS.regels.niveaus.filter(function (x) { return x.id === c.niveau; })[0].label) > -1); });
  assert.strictEqual((d.html.match(/Perceel \d+:/g) || []).length >= 4, true);
  var st2 = maak(2, 20); S.kiesSplits(st2, 'buiten');
  var d2 = S.tender(st2);
  assert.ok(d2.html.indexOf('Niet uitbesteed') > -1 && d2.html.indexOf('Diagnose0') > -1);
});

test('leren: rechtmatigheid komt terug, tender-specifiek niet', function () {
  CS.leren.wis();
  var st = maak(0, 5);
  var c = S.compartimenten(st)[0];
  var e0 = S.eisen(st, c)[0];
  assert.ok(e0 && !e0.geleerd);
  assert.strictEqual(CS.leren.registreer('tender', { eisId: e0.id, niveau: c.niveau, tekst: 'Alleen hier' }), false);
  assert.strictEqual(S.eisen(maak(0, 5), c)[0].geleerd, undefined);
  assert.strictEqual(CS.leren.registreer('rechtmatigheid', { eisId: e0.id, niveau: c.niveau, tekst: 'Nieuwe wettelijke tekst', datum: '2026-12-01' }), true);
  var nieuw = maak(0, 5);
  var e1 = S.eisen(nieuw, c)[0];
  assert.strictEqual(e1.geleerd, true);
  assert.strictEqual(e1.tekst, 'Nieuwe wettelijke tekst');
  assert.ok(e1.motivering.feiten.indexOf('Eerder aangepast om rechtmatigheid op 2026-12-01.') > -1);
  nieuw.aanpassingen = {}; nieuw.aanpassingen[c.niveau] = {}; nieuw.aanpassingen[c.niveau][e0.id] = { tekst: 'Eigen' };
  var e2 = S.eisen(nieuw, c)[0];
  assert.strictEqual(e2.tekst, 'Eigen'); assert.ok(!e2.geleerd);
  assert.ok(JSON.parse(CS.leren.exporteer()).aanpassingen.length === 1);
  CS.leren.wis();
});

function maak500() {
  var kol = [], verpl = {}, i, niv = [['seal4', 4], ['seal3', 3], ['seal2', 200], ['seal1', 293]];
  niv.forEach(function (x) { for (i = 0; i < x[1]; i++) { var id = x[0] + '-' + i; kol.push({ id: id, naam: id, soort: 'openbaar' }); verpl[id] = { niveau: x[0], reden: 'Test.' }; } });
  return { aankoop: { naam: 'Groot', organisatie: 'Gemeente X', kritikaliteit: 'ondersteunend', tender: 'anders', tenderAnders: 'Test' }, kolommen: kol, verplaatsingen: verpl };
}
test('500 gegevens: gevoelige buiten, rest in percelen', function () {
  var st = maak500();
  var per = {}; S.compartimenten(st).forEach(function (c) { per[c.niveau] = (per[c.niveau] || 0) + c.kolommen.length; });
  var adv = S.splitsAdvies(st);
  assert.strictEqual(adv.totaal, 500);
  assert.strictEqual(adv.advies, 'buiten');
  assert.strictEqual(adv.n, adv.buitenNiveaus.reduce(function (m, k) { return m + (per[k] || 0); }, 0));
  assert.strictEqual(adv.n, 7, JSON.stringify(per));
  assert.deepStrictEqual(adv.buitenNiveaus.slice().sort(), ['seal3', 'seal4']);
  ['buiten', 'perceel', 'hoogste', 'meerdere'].forEach(function (k) { assert.ok(adv.opties[k].contracten >= 1); });
  assert.strictEqual(adv.opties.meerdere.leveranciers, adv.opties.perceel.contracten);
  S.kiesSplits(st, 'buiten');
  assert.strictEqual(S.buitenKolommen(st).length, adv.n);
  assert.deepStrictEqual(niveaus(st), ['seal2:200', 'seal1:293']);
  S.kiesSplits(st, 'meerdere');
  assert.strictEqual(S.buitenKolommen(st).length, 0);
  assert.ok(/eigen leverancier/.test(S.splitsTekst(st)));
});

test('afgevallen: elke weggevallen eis heeft een reden en alles is verantwoord', function () {
  var st = maak(0, 5), c = S.compartimenten(st)[0];
  var uit = S.afgevallen(st, c), erin = S.eisen(st, c);
  assert.strictEqual(uit.length + erin.length, CS.sjabloonTeksten.artikelen.length);
  uit.forEach(function (x) { assert.ok(x.id && x.titel && x.reden && x.reden.length > 10, x.id); });
  var st2 = maak(5, 0), c2 = S.compartimenten(st2)[0];
  assert.ok(S.afgevallen(st2, c2).length < uit.length || c2.niveau !== c.niveau);
  var hoog = S.afgevallen(st2, { niveau: 'seal4', soorten: ['bijzonder'], kolommen: [] });
  var laag = S.afgevallen(st, { niveau: 'seal1', soorten: ['openbaar'], kolommen: [] });
  assert.ok(laag.some(function (x) { return x.reden.length > 0; }));
  assert.ok(hoog.every(function (x) { return x.reden; }));
  assert.deepStrictEqual(S.afgevallen(st, { niveau: 'uitzoeken' }), []);
  assert.ok(S.tender(st).html.indexOf('Weggevallen eisen') > -1 && S.motivering(st, c).html.indexOf('Weggevallen eisen') > -1);
});

test('svbOverzicht: gedekt en niet gedekt met reden', function () {
  var st = maak(5, 0), c = { niveau: 'seal4', soorten: ['bijzonder'], kolommen: [] };
  var o = S.svbOverzicht(st, c);
  assert.strictEqual(o.totaal, 113);
  assert.strictEqual(o.opgenomen.length + o.nietOpgenomen.length, 113);
  assert.ok(o.opgenomen.length > 0);
  o.nietOpgenomen.forEach(function (x) { assert.ok(x.reden, x.id); });
  var o2 = S.svbOverzicht(st, { niveau: 'seal1', soorten: [], kolommen: [] });
  assert.strictEqual(o2.opgenomen.length, 0);
  assert.ok(o2.nietOpgenomen.length === 113 && o2.nietOpgenomen.every(function (x) { return /vanaf|SEAL/.test(x.reden); }));
});

test('wettelijke ondergrens kan niet vervallen', function () {
  var st = maak(5, 0), c = S.compartimenten(st)[0];
  var wet = S.eisen(st, c).filter(function (e) { return e.wettelijk; });
  assert.ok(wet.length > 0);
  assert.ok(S.eisen(st, c).slice(0, wet.length).every(function (e) { return e.wettelijk; }), 'wettelijke eisen eerst');
  st.aanpassingen = {}; st.aanpassingen[c.niveau] = {};
  st.aanpassingen[c.niveau][wet[0].id] = { vervallen: true };
  var na = S.eisen(st, c).filter(function (e) { return e.id === wet[0].id; })[0];
  assert.ok(!na.vervallen && na.nr);
  var gewoon = S.eisen(maak(5, 0), c).filter(function (e) { return !e.wettelijk; })[0];
  st.aanpassingen[c.niveau][gewoon.id] = { vervallen: true, onderbouwing: 'Reden X' };
  var g = S.eisen(st, c).filter(function (e) { return e.id === gewoon.id; })[0];
  assert.ok(g.vervallen && g.onderbouwing === 'Reden X');
  var md = S.motivering(st, c).html;
  assert.ok(md.indexOf('Wettelijke ondergrens') > -1 && md.indexOf('Reden X') > -1);
  assert.ok(S.pve(st, c).html.indexOf('Wettelijke ondergrens') > -1);
});

console.log(n + ' tests geslaagd');
