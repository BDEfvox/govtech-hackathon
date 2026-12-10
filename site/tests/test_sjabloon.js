'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var CS = globalThis.CS = globalThis.CS || {};

function laad(f) { var p = path.join(root, 'js', f); if (fs.existsSync(p)) { require(p); return true; } return false; }
laad('hulp.js'); laad('regels.js'); laad('indeling.js');
var echteTeksten = !!process.env.ECHTE_TEKSTEN || process.argv.indexOf('--echt') > -1;

// stubs als regels/indeling ontbreken
if (!CS.regels) {
  CS.regels = {
    status: 'voorbeeld', versie: '0.1', statusTekst: 'Voorbeeldregels.',
    gegevenssoorten: [{ id: 'persoonsgegevens', label: 'Persoonsgegevens' }, { id: 'openbaar', label: 'Openbare gegevens' }, { id: 'onbekend', label: 'Nog onbekend' }],
    vNiveaus: [{ id: 'vertrouwelijk', label: 'Vertrouwelijk' }, { id: 'openbaar', label: 'Openbaar' }, { id: 'onbekend', label: 'Weet ik niet' }],
    niveaus: [{ id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 }, { id: 'seal2', label: 'SEAL-2', naam: 'Datasoevereiniteit', maatregelen: 28 },
      { id: 'seal1', label: 'SEAL-1', naam: 'Juridische soevereiniteit', maatregelen: 0 }, { id: 'seal0', label: 'SEAL-0', naam: 'Geen soevereiniteit', maatregelen: 0 }],
    matrix: { persoonsgegevens: { ondersteunend: 'seal2', kern: 'seal3', kritiek: 'seal3' }, openbaar: { ondersteunend: 'seal0', kern: 'seal1', kritiek: 'seal2' } },
    niveauRegels: [{ id: 'n-onbekend', reden: 'Ontbreekt er iets, dan eerst uitzoeken.' }]
  };
}
// nep-teksten (altijd eigen, zodat de tests deterministisch zijn)
var nep = {
  status: 'concept', disclaimer: 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.',
  bronnen: [{ id: 'x', label: 'Bron X', url: 'https://example.org/x' }],
  overeenkomst: { titel: 'Overeenkomst uitbesteding {{aankoop}}', aanhef: ['{{opdrachtgever}} en [INVULLEN: opdrachtnemer] sluiten deze overeenkomst op {{datum}}.'], overwegingen: ['Overweging een.', 'Overweging twee.'], slot: ['Aldus overeengekomen.'] },
  artikelen: [
    { id: 'a1', titel: 'Definities', hoofdstuk: 'Algemeen', niveaus: ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'], leden: ['Lid een voor {{opdrachtgever}}.', 'Lid twee, niveau {{niveau}} ({{niveaunaam}}).'], toelichting: 'Uitleg A1', bron: 'Bron A1' },
    { id: 'a2', titel: 'Jurisdictie', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2', 'seal3'], alsSoort: null, leden: ['Nederlands recht. Gegevens: {{gegevens}}. Kenmerk: {{onbekend}}.'], toelichting: 'Uitleg A2' },
    { id: 'a3', titel: 'Bijzondere gegevens', hoofdstuk: 'Algemeen', niveaus: ['seal3'], alsSoort: ['bijzonder'], leden: ['Alleen bij bijzondere gegevens.'] },
    { id: 'a4', titel: 'Persoonsgegevens verwerken', hoofdstuk: 'Privacy', niveaus: ['seal3', 'seal4'], alsSoort: ['persoonsgegevens', 'bijzonder'], leden: ['Verwerkersregels.'], bron: 'AVG' },
    { id: 'a5', titel: 'Alleen SEAL-4', niveaus: ['seal4'], leden: ['Zeer streng.'] }
  ],
  bijlagen: [
    { id: 'b1', titel: 'Exitplan', niveaus: ['seal2', 'seal3', 'seal4'], inhoud: ['Exit binnen [INVULLEN: aantal] maanden.'], toelichting: 'Uitleg exit' },
    { id: 'b2', titel: 'Verwerkersovereenkomst', niveaus: ['seal3'], alsSoort: ['persoonsgegevens'], inhoud: ['Kern.'] },
    { id: 'b3', titel: 'Alleen basis', niveaus: ['seal1'], inhoud: ['x'] }
  ]
};
CS.sjabloonTeksten = nep;
require(path.join(root, 'js', 'sjabloon.js'));
var S = CS.sjabloon;

var gevaar = '<script>alert(1)</script>';
var state = {
  aankoop: { naam: 'Zaaksysteem Één & "Co" <b>', organisatie: 'Gemeente Test <i>', kritikaliteit: 'kern' },
  groepen: { persoonsgegevens: { b: 3, i: 3, v: 'vertrouwelijk', aangepast: true }, openbaar: { b: 2, i: 2, v: 'openbaar', aangepast: true } },
  verplaatsingen: { k3: { niveau: 'seal3', reden: 'Wens van de CISO <img src=x>' } }
};
var kolommen = [
  { id: 'k1', blad: 'Blad1', naam: 'BSN', soort: 'persoonsgegevens' },
  { id: 'k2', blad: 'Blad1', naam: gevaar, soort: 'persoonsgegevens' },
  { id: 'k3', blad: 'Zelf gekozen', naam: 'Website', soort: 'openbaar' }
];
function entry(k, berekend, handmatig, redenen) { return { kolom: k, berekend: berekend, handmatig: !!handmatig, redenen: redenen || ['Reden voor ' + k.naam] }; }
state.kolommen = kolommen; // zoals in de echte state; anders ruimt indeling.js de groepen op
var comp3 = { niveau: 'seal3', info: { id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 },
  kolommen: [entry(kolommen[0], 'seal3'), entry(kolommen[1], 'seal3'), entry(kolommen[2], 'seal0', true, ['Gewone reden'])], soorten: ['persoonsgegevens', 'openbaar'] };

var tests = [];
function test(n, f) { tests.push([n, f]); }
function kopjes(html, tag) { return (html.match(new RegExp('<' + tag + '>[^]*?</' + tag + '>', 'g')) || []).map(function (s) { return s.replace(/<[^>]+>/g, ''); }); }

test('artikelselectie per niveau en soort', function () {
  var h = S.maak(state, comp3).html;
  assert(h.indexOf('Definities') > -1 && h.indexOf('Jurisdictie') > -1 && h.indexOf('Persoonsgegevens verwerken') > -1);
  assert(h.indexOf('Bijzondere gegevens') < 0, 'bijzonder niet aanwezig');
  assert(h.indexOf('Alleen SEAL-4') < 0);
  assert(h.indexOf('Exitplan') > -1 && h.indexOf('Verwerkersovereenkomst') > -1 && h.indexOf('Alleen basis') < 0);
  var c2 = { niveau: 'seal2', info: { label: 'SEAL-2' }, kolommen: [entry(kolommen[2], 'seal2')], soorten: ['openbaar'] };
  var h2 = S.maak(state, c2).html;
  assert(h2.indexOf('Persoonsgegevens verwerken') < 0 && h2.indexOf('Verwerkersovereenkomst') < 0 && h2.indexOf('Jurisdictie') > -1);
  var c4 = { niveau: 'seal4', kolommen: [entry(kolommen[0], 'seal4')], soorten: ['persoonsgegevens'] };
  var h4 = S.maak(state, c4).html;
  assert(h4.indexOf('Alleen SEAL-4') > -1 && h4.indexOf('Jurisdictie') < 0);
  var cb = { niveau: 'seal3', kolommen: [entry({ naam: 'Bijz', soort: 'bijzonder' }, 'seal3')], soorten: ['bijzonder'] };
  assert(S.maak(state, cb).html.indexOf('Bijzondere gegevens') > -1);
});

test('hoofdstukken, nummering en volgorde', function () {
  var v = S.maak(state, comp3).voorbeeldHtml;
  var h2 = kopjes(v, 'h2'), h3 = kopjes(v, 'h3');
  assert(h2.indexOf('Algemeen') > -1 && h2.indexOf('Soevereiniteit') > -1 && h2.indexOf('Privacy') > -1);
  assert(h2.indexOf('Algemeen') < h2.indexOf('Soevereiniteit') && h2.indexOf('Soevereiniteit') < h2.indexOf('Privacy'));
  assert.deepStrictEqual(h3.slice(0, 3), ['Artikel 1 Definities', 'Artikel 2 Jurisdictie', 'Artikel 3 Persoonsgegevens verwerken']);
  assert(v.indexOf('<p>1.1 ') > -1 && v.indexOf('<p>1.2 ') > -1 && v.indexOf('<p>2.1 ') > -1);
  assert.deepStrictEqual(h2.filter(function (x) { return /^Bijlage/.test(x); }).map(function (x) { return x.split(':')[0]; }), ['Bijlage A', 'Bijlage B', 'Bijlage C', 'Bijlage D']);
  assert(v.indexOf('Bijlage C: Gegevens in dit contract') > -1 && v.indexOf('Bijlage D: Verantwoording van de indeling') > -1);
});

test('plaatshouders en INVULLEN-markering', function () {
  var d = S.maak(state, comp3);
  assert(/op \d{1,2} (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december) \d{4}/.test(d.voorbeeldHtml), 'datum');
  assert(d.voorbeeldHtml.indexOf('niveau SEAL-3 (Digitale weerbaarheid)') > -1);
  assert(d.voorbeeldHtml.indexOf('72 maatregelen') > -1 && d.voorbeeldHtml.indexOf('SVB-maatregelenbibliotheek (concept, nog niet vastgesteld)') > -1);
  assert(d.voorbeeldHtml.indexOf('Gegevens: BSN, ') > -1 && d.voorbeeldHtml.indexOf(' en Website.') > -1);
  assert(d.voorbeeldHtml.indexOf('<mark>[INVULLEN: onbekend]</mark>') > -1, 'onbekende plaatshouder');
  assert(d.voorbeeldHtml.indexOf('<mark>[INVULLEN: opdrachtnemer]</mark>') > -1);
  assert(d.html.indexOf('<mark style="background:yellow') > -1);
  assert(d.html.indexOf('{{') < 0 && d.voorbeeldHtml.indexOf('{{') < 0);
  // elke INVULLEN is gemarkeerd
  [d.html, d.voorbeeldHtml].forEach(function (h) {
    var alle = (h.match(/\[INVULLEN:/g) || []).length, gemarkeerd = (h.match(/<mark[^>]*>\[INVULLEN:/g) || []).length;
    assert.strictEqual(alle, gemarkeerd);
  });
  var leeg = S.maak({ aankoop: {}, groepen: {} }, comp3);
  assert(leeg.voorbeeldHtml.indexOf('[INVULLEN: opdrachtgever]') > -1 && leeg.voorbeeldHtml.indexOf('[INVULLEN: aankoop]') > -1);
});

test('maatregelen-alinea', function () {
  var c1 = { niveau: 'seal1', info: { label: 'SEAL-1', maatregelen: 0 }, kolommen: [entry(kolommen[2], 'seal1')], soorten: ['openbaar'] };
  var v = S.maak(state, c1).voorbeeldHtml;
  assert(v.indexOf('Op dit niveau gelden alleen de wettelijke eisen.') > -1);
  assert(v.indexOf('worden als eisen in het Programma van Eisen toegevoegd') < 0);
});

test('escaping', function () {
  var docs = [S.maak(state, comp3), S.verantwoording(Object.assign({}, state)), S.maak(state, { niveau: 'uitzoeken', kolommen: [entry(kolommen[1], 'uitzoeken', false, ['Ontbreekt: ' + gevaar])], soorten: [] })];
  CS.indeling = CS.indeling || {};
  var orig = CS.indeling.compartimenten;
  CS.indeling.compartimenten = function () { return [comp3]; };
  docs.push(S.verantwoording(state));
  CS.indeling.compartimenten = orig;
  docs.forEach(function (d) {
    [d.html, d.voorbeeldHtml, d.titel].forEach(function (h) {
      if (h === d.titel) return;
      assert(h.indexOf('<script>') < 0 && h.indexOf('<img src=x>') < 0 && h.indexOf('<b>') < 0 && h.indexOf('<i>') < 0, 'onge-escaped');
    });
  });
  assert(docs[0].html.indexOf('&lt;script&gt;alert(1)&lt;/script&gt;') > -1);
  assert(docs[0].html.indexOf('Wens van de CISO &lt;img src=x&gt;') > -1);
  assert(docs[0].html.indexOf('Gemeente Test &lt;i&gt;') > -1);
  assert(docs[0].html.indexOf('<title>') > -1 && docs[0].html.indexOf('<title>Overeenkomst uitbesteding Zaaksysteem Één &amp; &quot;Co&quot; &lt;b&gt;</title>') > -1);
  // teksten uit sjabloonTeksten worden ook ge-escaped
  var oud = CS.sjabloonTeksten;
  CS.sjabloonTeksten = Object.assign({}, nep, { artikelen: [{ titel: '<u>t</u>', niveaus: ['seal3'], leden: ['<b>vet</b> {{aankoop}}'] }] });
  var h = S.maak(state, comp3).html;
  assert(h.indexOf('<u>') < 0 && h.indexOf('<b>vet') < 0 && h.indexOf('&lt;b&gt;vet&lt;/b&gt;') > -1);
  CS.sjabloonTeksten = oud;
});

test('bestandsnaam en slug', function () {
  assert.strictEqual(S.maak(state, comp3).bestandsnaam, 'contractsjabloon-seal3-zaaksysteem-een-co-b.doc');
  var s = function (n) { return S.maak({ aankoop: { naam: n }, groepen: {} }, comp3).bestandsnaam; };
  assert.strictEqual(s(''), 'contractsjabloon-seal3-uitbesteding.doc');
  assert.strictEqual(s('   !!! '), 'contractsjabloon-seal3-uitbesteding.doc');
  assert.strictEqual(s('Café Zoë, Ringweg'), 'contractsjabloon-seal3-cafe-zoe-ringweg.doc');
  var lang = S.slug('a'.repeat(30) + ' ' + 'b'.repeat(30));
  assert(lang.length <= 40 && !/-$/.test(lang));
  assert.strictEqual(S.verantwoording(state).bestandsnaam, 'verantwoording-zaaksysteem-een-co-b.doc');
});

test('documentstructuur voor Word', function () {
  var d = S.maak(state, comp3);
  assert(d.html.indexOf('<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"') === 0);
  assert(/<meta charset="utf-8">/.test(d.html) && /@page/.test(d.html) && /Verdana/.test(d.html) && /10\.5pt/.test(d.html));
  assert(/<h1>/.test(d.html) && /<h2>/.test(d.html) && /<h3>/.test(d.html));
  assert(d.voorbeeldHtml.indexOf('<style') < 0 && d.voorbeeldHtml.indexOf('<html') < 0 && d.voorbeeldHtml.indexOf('<body') < 0);
  assert(d.voorbeeldHtml.indexOf('class="conceptstempel"') > -1);
  assert(d.voorbeeldHtml.indexOf('Toelichting voor de inkoper (verwijder dit vóór gebruik)') > -1);
  assert(d.voorbeeldHtml.indexOf('Bron: Bron A1') > -1);
  assert(d.voorbeeldHtml.indexOf('Regelversie') > -1 && d.voorbeeldHtml.indexOf(CS.regels.versie + ', status: ' + CS.regels.status) > -1);
  assert(d.titel === 'Overeenkomst uitbesteding Zaaksysteem Één & "Co" <b>');
});

test('uitzoeken-document', function () {
  var cu = { niveau: 'uitzoeken', info: { label: 'Eerst uitzoeken' }, kolommen: [entry(kolommen[0], 'uitzoeken', false, ['De kritikaliteit ontbreekt.'])], soorten: ['persoonsgegevens'] };
  var d = S.maak(state, cu);
  assert(/Eerst uitzoeken/.test(d.titel) && /^eerst-uitzoeken-/.test(d.bestandsnaam));
  assert(d.voorbeeldHtml.indexOf('De kritikaliteit ontbreekt.') > -1 && d.voorbeeldHtml.indexOf('BSN') > -1);
  assert(d.html.indexOf('Artikel 1') < 0 && d.voorbeeldHtml.indexOf('Slot en ondertekening') < 0);
});

test('disclaimer in elk document', function () {
  var cu = { niveau: 'uitzoeken', kolommen: [], soorten: [] };
  CS.indeling = CS.indeling || {};
  var orig = CS.indeling.compartimenten;
  CS.indeling.compartimenten = function () { return [comp3, cu]; };
  [S.maak(state, comp3), S.maak(state, cu), S.verantwoording(state)].forEach(function (d) {
    [d.html, d.voorbeeldHtml].forEach(function (h) {
      assert(h.indexOf('Geen juridisch advies') > -1 && h.indexOf('Nog niet getoetst door een jurist') > -1);
      assert(h.indexOf('conceptstempel') > -1);
    });
  });
  CS.indeling.compartimenten = orig;
  // ook zonder teksten
  var oud = CS.sjabloonTeksten; delete CS.sjabloonTeksten;
  var z = S.maak(state, comp3);
  assert(z.html.indexOf('Geen juridisch advies') > -1);
  CS.sjabloonTeksten = oud;
});

test('gegenereerde bijlagen bevatten alle kolommen', function () {
  var d = S.maak(state, comp3);
  var i1 = d.voorbeeldHtml.indexOf('Gegevens in dit contract</h2>'), i2 = d.voorbeeldHtml.indexOf('Verantwoording van de indeling</h2>');
  assert(i1 > 0 && i2 > i1);
  var b1 = d.voorbeeldHtml.slice(i1, i2), b2 = d.voorbeeldHtml.slice(i2);
  ['BSN', '&lt;script&gt;alert(1)&lt;/script&gt;', 'Website'].forEach(function (n) { assert(b1.indexOf(n) > -1, 'bijlage C mist ' + n); assert(b2.indexOf(n) > -1, 'bijlage D mist ' + n); });
  assert(b1.indexOf('Zelf gekozen') > -1 && b1.indexOf('Blad1') > -1 && b1.indexOf('Vertrouwelijk') > -1);
  assert(b2.indexOf('Wens van de CISO') > -1 && b2.indexOf('Gewone reden') > -1 && b2.indexOf('SEAL-0') > -1);
});

test('verantwoording-document', function () {
  CS.indeling = CS.indeling || {};
  var orig = CS.indeling.compartimenten;
  CS.indeling.compartimenten = function () { return [comp3, { niveau: 'uitzoeken', kolommen: [entry({ id: 'k9', naam: 'Onbekende kolom', soort: 'onbekend' }, 'uitzoeken', false, ['Soort onbekend.'])], soorten: ['onbekend'] }]; };
  var d = S.verantwoording({ aankoop: { naam: 'X', organisatie: 'Org', kritikaliteit: 'onbekend' }, groepen: {}, verplaatsingen: { k3: { reden: 'Wens CISO' } } });
  CS.indeling.compartimenten = orig;
  ['Kenmerken', 'Matrix en regels', 'Handmatige wijzigingen', 'Nog uit te zoeken', 'Bronnen', 'Onbekende kolom', 'Website', 'Bron X', 'kritikaliteit van het proces is nog niet vastgesteld'].forEach(function (s) { assert(d.voorbeeldHtml.indexOf(s) > -1, 'mist ' + s); });
  assert(d.html.indexOf('xmlns:w=') > -1);
});

test('laadt zonder DOM; download alleen bij aanroep', function () {
  assert.strictEqual(typeof globalThis.document, 'undefined');
  assert.throws(function () { S.download(state, comp3); });
});

// voorbeelddocument
test('schrijft voorbeelddocument', function () {
  var dir = path.join(__dirname, 'uitvoer');
  fs.mkdirSync(dir, { recursive: true });
  var d = S.maak(state, comp3);
  fs.writeFileSync(path.join(dir, 'voorbeeld-seal3.doc'), '﻿' + d.html);
  assert(fs.statSync(path.join(dir, 'voorbeeld-seal3.doc')).size > 2000);
});

// smoke tegen de echte teksten van agent H
if (echteTeksten) {
  test('rooktest met echte CS.sjabloonTeksten', function () {
    delete require.cache[require.resolve(path.join(root, 'js', 'sjabloon-teksten.js'))];
    CS.sjabloonTeksten = undefined;
    require(path.join(root, 'js', 'sjabloon-teksten.js'));
    assert(CS.sjabloonTeksten && Array.isArray(CS.sjabloonTeksten.artikelen) && CS.sjabloonTeksten.artikelen.length > 0);
    var tel = {};
    ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'].forEach(function (n) {
      var c = { niveau: n, info: CS.regels.niveaus && CS.regels.niveaus.filter(function (x) { return x.id === n; })[0], soorten: ['persoonsgegevens', 'bijzonder'], kolommen: kolommen.map(function (k) { return entry(k, n); }) };
      var d = S.maak(state, c);
      assert(d.html.indexOf('Geen juridisch advies') > -1 && d.html.indexOf('{{') < 0, n + ' plaatshouder over');
      assert(d.voorbeeldHtml.indexOf('<script>') < 0);
      tel[n] = (d.voorbeeldHtml.match(/<h3>Artikel /g) || []).length;
      var onbekend = d.voorbeeldHtml.match(/\[INVULLEN: (opdrachtgever|aankoop|niveau|niveaunaam|gegevens|aantalMaatregelen|datum)\]/);
      assert(!onbekend, 'bekende plaatshouder niet gevuld: ' + (onbekend && onbekend[0]));
    });
    console.log('  artikelen per niveau:', JSON.stringify(tel));
    var uit = path.join(__dirname, 'uitvoer');
    fs.writeFileSync(path.join(uit, 'voorbeeld-seal3-echt.doc'), '﻿' + S.maak(state, { niveau: 'seal3', info: { label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 }, soorten: ['persoonsgegevens'], kolommen: kolommen.map(function (k) { return entry(k, 'seal3'); }) }).html);
  });
}

var fout = 0;
tests.forEach(function (x) {
  try { x[1](); console.log('ok   ' + x[0]); } catch (e) { fout++; console.log('FOUT ' + x[0] + '\n     ' + (e && e.stack || e).toString().split('\n').slice(0, 4).join('\n     ')); }
});
console.log(fout ? fout + ' test(s) mislukt' : 'alle ' + tests.length + ' tests geslaagd');
process.exit(fout ? 1 : 0);
