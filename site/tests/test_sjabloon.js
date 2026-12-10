'use strict';
var assert = require('assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var H = require('./hulp');

var CS = H.laad('sjabloon');
var S = CS.sjabloon;
var test = H.test;
var ECHTE_REGELS = CS.regels;
var ECHTE_TEKSTEN = CS.sjabloonTeksten;
var echteTeksten = !!process.env.ECHTE_TEKSTEN || process.argv.indexOf('--echt') > -1;

function metData(regels, teksten, fn) {
  var oudR = CS.regels, oudT = CS.sjabloonTeksten;
  if (regels !== undefined) CS.regels = regels;
  if (teksten !== undefined) CS.sjabloonTeksten = teksten;
  try { return fn(); } finally { CS.regels = oudR; CS.sjabloonTeksten = oudT; }
}

/* ---- Basis: sjabloon, plaatshouders, escaping, bijlagen en Word-uitvoer ---- */
(function () {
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
  var gevaar = '<script>alert(1)</script>';
  var kolommen = [
    { id: 'k1', blad: 'Blad1', naam: 'BSN', soort: 'persoonsgegevens' },
    { id: 'k2', blad: 'Blad1', naam: gevaar, soort: 'persoonsgegevens' },
    { id: 'k3', blad: 'Zelf gekozen', naam: 'Website', soort: 'openbaar' }
  ];
  var state = {
    aankoop: { naam: 'Zaaksysteem Één & "Co" <b>', organisatie: 'Gemeente Test <i>', kritikaliteit: 'kern' },
    groepen: { persoonsgegevens: { b: 3, i: 3, v: 'vertrouwelijk', aangepast: true }, openbaar: { b: 2, i: 2, v: 'openbaar', aangepast: true } },
    verplaatsingen: { k3: { niveau: 'seal3', reden: 'Wens van de CISO <img src=x>' } },
    kolommen: kolommen
  };
  function entry(k, berekend, handmatig, redenen) { return { kolom: k, berekend: berekend, handmatig: !!handmatig, redenen: redenen || ['Reden voor ' + k.naam] }; }
  var comp3 = { niveau: 'seal3', info: { id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 },
    kolommen: [entry(kolommen[0], 'seal3'), entry(kolommen[1], 'seal3'), entry(kolommen[2], 'seal0', true, ['Gewone reden'])], soorten: ['persoonsgegevens', 'openbaar'] };
  function kopjes(html, tag) { return (html.match(new RegExp('<' + tag + '>[^]*?</' + tag + '>', 'g')) || []).map(function (s) { return s.replace(/<[^>]+>/g, ''); }); }
  function metNep(fn) { return metData(ECHTE_REGELS, nep, fn); }

  test('artikelselectie per niveau en soort', function () {
    metNep(function () {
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
  });

  test('hoofdstukken, nummering en volgorde', function () {
    metNep(function () {
      var v = S.maak(state, comp3).voorbeeldHtml;
      var h2 = kopjes(v, 'h2'), h3 = kopjes(v, 'h3');
      assert(h2.indexOf('Algemeen') > -1 && h2.indexOf('Soevereiniteit') > -1 && h2.indexOf('Privacy') > -1);
      assert(h2.indexOf('Algemeen') < h2.indexOf('Soevereiniteit') && h2.indexOf('Soevereiniteit') < h2.indexOf('Privacy'));
      assert.deepStrictEqual(h3.slice(0, 3), ['Artikel 1 Definities', 'Artikel 2 Jurisdictie', 'Artikel 3 Persoonsgegevens verwerken']);
      assert(v.indexOf('<p>1.1 ') > -1 && v.indexOf('<p>1.2 ') > -1 && v.indexOf('<p>2.1 ') > -1);
      assert.deepStrictEqual(h2.filter(function (x) { return /^Bijlage/.test(x); }).map(function (x) { return x.split(':')[0]; }), ['Bijlage A', 'Bijlage B', 'Bijlage C', 'Bijlage D']);
      assert(v.indexOf('Bijlage C: Gegevens in dit contract') > -1 && v.indexOf('Bijlage D: Verantwoording van de indeling') > -1);
    });
  });

  test('plaatshouders en INVULLEN-markering', function () {
    metNep(function () {
      var d = S.maak(state, comp3);
      assert(/op \d{1,2} (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december) \d{4}/.test(d.voorbeeldHtml), 'datum');
      assert(d.voorbeeldHtml.indexOf('niveau SEAL-3 (Digitale weerbaarheid)') > -1);
      assert(d.voorbeeldHtml.indexOf('72 maatregelen') > -1 && d.voorbeeldHtml.indexOf('SVB-maatregelenbibliotheek (concept, nog niet vastgesteld)') > -1);
      assert(d.voorbeeldHtml.indexOf('Gegevens: BSN, ') > -1 && d.voorbeeldHtml.indexOf(' en Website.') > -1);
      assert(d.voorbeeldHtml.indexOf('<mark>[INVULLEN: onbekend]</mark>') > -1, 'onbekende plaatshouder');
      assert(d.voorbeeldHtml.indexOf('<mark>[INVULLEN: opdrachtnemer]</mark>') > -1);
      assert(d.html.indexOf('<mark style="background:yellow') > -1);
      assert(d.html.indexOf('{{') < 0 && d.voorbeeldHtml.indexOf('{{') < 0);
      [d.html, d.voorbeeldHtml].forEach(function (h) {
        var alle = (h.match(/\[INVULLEN:/g) || []).length, gemarkeerd = (h.match(/<mark[^>]*>\[INVULLEN:/g) || []).length;
        assert.strictEqual(alle, gemarkeerd);
      });
      var leeg = S.maak({ aankoop: {}, groepen: {} }, comp3);
      assert(leeg.voorbeeldHtml.indexOf('[INVULLEN: opdrachtgever]') > -1 && leeg.voorbeeldHtml.indexOf('[INVULLEN: aankoop]') > -1);
    });
  });

  test('maatregelen-alinea', function () {
    metNep(function () {
      var c1 = { niveau: 'seal1', info: { label: 'SEAL-1', maatregelen: 0 }, kolommen: [entry(kolommen[2], 'seal1')], soorten: ['openbaar'] };
      var v = S.maak(state, c1).voorbeeldHtml;
      assert(v.indexOf('Op dit niveau gelden alleen de wettelijke eisen.') > -1);
      assert(v.indexOf('worden als eisen in het Programma van Eisen toegevoegd') < 0);
    });
  });

  test('escaping', function () {
    metNep(function () {
      var docs = [S.maak(state, comp3), S.verantwoording(Object.assign({}, state)), S.maak(state, { niveau: 'uitzoeken', kolommen: [entry(kolommen[1], 'uitzoeken', false, ['Ontbreekt: ' + gevaar])], soorten: [] })];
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
      var oud = CS.sjabloonTeksten;
      CS.sjabloonTeksten = Object.assign({}, nep, { artikelen: [{ titel: '<u>t</u>', niveaus: ['seal3'], leden: ['<b>vet</b> {{aankoop}}'] }] });
      var h = S.maak(state, comp3).html;
      assert(h.indexOf('<u>') < 0 && h.indexOf('<b>vet') < 0 && h.indexOf('&lt;b&gt;vet&lt;/b&gt;') > -1);
      CS.sjabloonTeksten = oud;
    });
  });

  test('bestandsnaam en slug', function () {
    metNep(function () {
      assert.strictEqual(S.maak(state, comp3).bestandsnaam, 'contractsjabloon-seal3-zaaksysteem-een-co-b.doc');
      var s = function (n) { return S.maak({ aankoop: { naam: n }, groepen: {} }, comp3).bestandsnaam; };
      assert.strictEqual(s(''), 'contractsjabloon-seal3-uitbesteding.doc');
      assert.strictEqual(s('   !!! '), 'contractsjabloon-seal3-uitbesteding.doc');
      assert.strictEqual(s('Café Zoë, Ringweg'), 'contractsjabloon-seal3-cafe-zoe-ringweg.doc');
      var lang = S.slug('a'.repeat(30) + ' ' + 'b'.repeat(30));
      assert(lang.length <= 40 && !/-$/.test(lang));
      assert.strictEqual(S.verantwoording(state).bestandsnaam, 'verantwoording-zaaksysteem-een-co-b.doc');
    });
  });

  test('documentstructuur voor Word', function () {
    metNep(function () {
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
  });

  test('uitzoeken-document', function () {
    metNep(function () {
      var cu = { niveau: 'uitzoeken', info: { label: 'Eerst uitzoeken' }, kolommen: [entry(kolommen[0], 'uitzoeken', false, ['De kritikaliteit ontbreekt.'])], soorten: ['persoonsgegevens'] };
      var d = S.maak(state, cu);
      assert(/Eerst uitzoeken/.test(d.titel) && /^eerst-uitzoeken-/.test(d.bestandsnaam));
      assert(d.voorbeeldHtml.indexOf('De kritikaliteit ontbreekt.') > -1 && d.voorbeeldHtml.indexOf('BSN') > -1);
      assert(d.html.indexOf('Artikel 1') < 0 && d.voorbeeldHtml.indexOf('Slot en ondertekening') < 0);
    });
  });

  test('disclaimer in elk document', function () {
    metNep(function () {
      var cu = { niveau: 'uitzoeken', kolommen: [], soorten: [] };
      var orig = CS.indeling.compartimenten;
      CS.indeling.compartimenten = function () { return [comp3, cu]; };
      [S.maak(state, comp3), S.maak(state, cu), S.verantwoording(state)].forEach(function (d) {
        [d.html, d.voorbeeldHtml].forEach(function (h) {
          assert(h.indexOf('Geen juridisch advies') > -1 && h.indexOf('Nog niet getoetst door een jurist') > -1);
          assert(h.indexOf('conceptstempel') > -1);
        });
      });
      CS.indeling.compartimenten = orig;
      var oud = CS.sjabloonTeksten; delete CS.sjabloonTeksten;
      var z = S.maak(state, comp3);
      assert(z.html.indexOf('Geen juridisch advies') > -1);
      CS.sjabloonTeksten = oud;
    });
  });

  test('gegenereerde bijlagen bevatten alle kolommen', function () {
    metNep(function () {
      var d = S.maak(state, comp3);
      var i1 = d.voorbeeldHtml.indexOf('Gegevens in dit contract</h2>'), i2 = d.voorbeeldHtml.indexOf('Verantwoording van de indeling</h2>');
      assert(i1 > 0 && i2 > i1);
      var b1 = d.voorbeeldHtml.slice(i1, i2), b2 = d.voorbeeldHtml.slice(i2);
      ['BSN', '&lt;script&gt;alert(1)&lt;/script&gt;', 'Website'].forEach(function (n) { assert(b1.indexOf(n) > -1, 'bijlage C mist ' + n); assert(b2.indexOf(n) > -1, 'bijlage D mist ' + n); });
      assert(b1.indexOf('Zelf gekozen') > -1 && b1.indexOf('Blad1') > -1 && b1.indexOf('Vertrouwelijk') > -1);
      assert(b2.indexOf('Wens van de CISO') > -1 && b2.indexOf('Gewone reden') > -1 && b2.indexOf('SEAL-0') > -1);
    });
  });

  test('verantwoording-document', function () {
    metNep(function () {
      var orig = CS.indeling.compartimenten;
      CS.indeling.compartimenten = function () { return [comp3, { niveau: 'uitzoeken', kolommen: [entry({ id: 'k9', naam: 'Onbekende kolom', soort: 'onbekend' }, 'uitzoeken', false, ['Soort onbekend.'])], soorten: ['onbekend'] }]; };
      var d = S.verantwoording({ aankoop: { naam: 'X', organisatie: 'Org', kritikaliteit: 'onbekend' }, groepen: {}, verplaatsingen: { k3: { reden: 'Wens CISO' } } });
      CS.indeling.compartimenten = orig;
      ['Kenmerken', 'Matrix en regels', 'Handmatige wijzigingen', 'Nog uit te zoeken', 'Bronnen', 'Onbekende kolom', 'Website', 'Bron X', 'kritikaliteit van het proces is nog niet vastgesteld'].forEach(function (s) { assert(d.voorbeeldHtml.indexOf(s) > -1, 'mist ' + s); });
      assert(d.html.indexOf('xmlns:w=') > -1);
    });
  });

  test('laadt zonder DOM; download alleen bij aanroep', function () {
    metNep(function () {
      assert.strictEqual(typeof globalThis.document, 'undefined');
      assert.throws(function () { S.download(state, comp3); });
    });
  });

  test('schrijft voorbeelddocument', function () {
    metNep(function () {
      var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-sjabloon-'));
      try {
        var d = S.maak(state, comp3);
        var bestand = path.join(dir, 'voorbeeld-seal3.doc');
        fs.writeFileSync(bestand, '\ufeff' + d.html);
        assert(fs.statSync(bestand).size > 2000);
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  if (echteTeksten) {
    test('rooktest met echte CS.sjabloonTeksten', function () {
      assert(CS.sjabloonTeksten && Array.isArray(CS.sjabloonTeksten.artikelen) && CS.sjabloonTeksten.artikelen.length > 0);
      var tel = {};
      H.NIV.forEach(function (n) {
        var c = { niveau: n, info: CS.regels.niveaus && CS.regels.niveaus.filter(function (x) { return x.id === n; })[0], soorten: ['persoonsgegevens', 'bijzonder'], kolommen: kolommen.map(function (k) { return entry(k, n); }) };
        var d = S.maak(state, c);
        assert(d.html.indexOf('Geen juridisch advies') > -1 && d.html.indexOf('{{') < 0, n + ' plaatshouder over');
        assert(d.voorbeeldHtml.indexOf('<script>') < 0);
        tel[n] = (d.voorbeeldHtml.match(/<h3>Artikel /g) || []).length;
        var onbekend = d.voorbeeldHtml.match(/\[INVULLEN: (opdrachtgever|aankoop|niveau|niveaunaam|gegevens|aantalMaatregelen|datum)\]/);
        assert(!onbekend, 'bekende plaatshouder niet gevuld: ' + (onbekend && onbekend[0]));
      });
      var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-sjabloon-echt-'));
      try {
        fs.writeFileSync(path.join(dir, 'voorbeeld-seal3-echt.doc'), '\ufeff' + S.maak(state, { niveau: 'seal3', info: { label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 }, soorten: ['persoonsgegevens'], kolommen: kolommen.map(function (k) { return entry(k, 'seal3'); }) }).html);
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  }
})();

/* ---- Eisen en motivering op minimale voorbeelddata ---- */
(function () {
  var gevaar = '<script>alert(1)</script>';
  var mockRegels = {
    versie: '0.1', status: 'voorbeeld',
    niveaus: [{ id: 'seal2', label: 'SEAL-2', naam: 'Datasoevereiniteit', maatregelen: 28 }, { id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid', maatregelen: 72 }],
    gegevenssoorten: [{ id: 'persoonsgegevens', label: 'Persoonsgegevens' }], matrix: {}
  };
  var mockTeksten = {
    disclaimer: 'Concept.',
    artikelen: [
      { id: 'a1', titel: 'Definities', hoofdstuk: 'Algemeen', niveaus: ['seal2', 'seal3'], leden: ['Lid een voor {{opdrachtgever}}.', 'Lid twee.'], toelichting: 'Uitleg A1', bron: 'Bron A1' },
      { id: 'a2', titel: 'Alleen SEAL-3', hoofdstuk: 'Algemeen', niveaus: ['seal3'], leden: ['Streng ' + gevaar], toelichting: gevaar },
      { id: 'a3', titel: 'Met motivering', hoofdstuk: 'Privacy', niveaus: ['seal3'], alsSoort: ['persoonsgegevens'], leden: ['Verwerk.'],
        motivering: { grondslag: 'AVG art. 28', feiten: 'Feit voor {{opdrachtgever}}.', afweging: 'Afweging uit data.', conclusie: 'Dus verplicht.' } }
    ]
  };
  var kol = function (n, r) { return { kolom: { naam: n, soort: 'persoonsgegevens', blad: 'B' }, redenen: r }; };
  var comp3 = { niveau: 'seal3', soorten: ['persoonsgegevens'], kolommen: [kol('BSN', ['Reden een', 'Reden twee']), kol('Naam', ['Reden een'])] };
  var comp2 = { niveau: 'seal2', soorten: [], kolommen: [kol('X', [])] };
  var state = function (a) { return { aankoop: { naam: 'Zaak', organisatie: 'Gemeente ' + gevaar }, aanpassingen: a || {} }; };
  function metEisen(fn) { return metData(mockRegels, mockTeksten, fn); }

  test('eisen per niveau', function () {
    metEisen(function () {
      assert.deepStrictEqual(S.eisen(state(), comp3).map(function (e) { return e.id; }), ['a1', 'a2', 'a3']);
      assert.deepStrictEqual(S.eisen(state(), comp2).map(function (e) { return e.id; }), ['a1']);
      var e = S.eisen(state(), comp3)[0];
      assert.strictEqual(e.nr, 'E-01'); assert(e.tekst.indexOf('Lid twee.') > -1 && !e.aangepast);
    });
  });

  test('motivering zonder veld', function () {
    metEisen(function () {
      var m = S.eisen(state(), comp3)[0].motivering;
      assert.strictEqual(m.grondslag, 'Bron A1');
      assert(m.feiten.indexOf('2 gegevens') > -1 && m.feiten.indexOf('Niveau: SEAL-3') > -1);
      assert(m.overweging.indexOf('Uitleg A1') > -1 && m.overweging.indexOf('Reden een') > -1);
      assert.strictEqual((m.overweging.match(/Reden een/g) || []).length, 1);
      assert.strictEqual(m.conclusie, 'Daarom geldt deze eis voor SEAL-3.');
      assert.strictEqual(S.eisen(state(), comp3)[1].motivering.grondslag, 'Geen bron opgegeven');
    });
  });

  test('motivering met veld', function () {
    metEisen(function () {
      var m = S.eisen(state(), comp3)[2].motivering;
      assert.strictEqual(m.grondslag, 'AVG art. 28');
      assert(m.feiten.indexOf('Feit voor Gemeente') === 0 && m.feiten.indexOf('2 gegevens') > -1);
      assert(m.overweging.indexOf('Afweging uit data.') === 0);
      assert.strictEqual(m.conclusie, 'Dus verplicht.');
    });
  });

  test('aanpassing en vervallen', function () {
    metEisen(function () {
      var st = state({ seal3: { a1: { tekst: 'Nieuwe tekst', motivering: 'Eigen motivering' }, a2: { vervallen: true } } });
      var l = S.eisen(st, comp3);
      assert(l[0].aangepast && l[0].tekst === 'Nieuwe tekst' && l[0].motiveringVrij === 'Eigen motivering');
      assert(l[1].vervallen && l[1].aangepast && l[1].nr === '');
      assert.strictEqual(l[2].nr, 'E-02');
      assert(S.eisen(st, comp2)[0].aangepast === false);
      var pve = S.pve(st, comp3).html;
      assert(pve.indexOf('Nieuwe tekst') > -1 && pve.indexOf('Alleen SEAL-3') < 0 && pve.indexOf('E-02') > -1);
      var mot = S.motivering(st, comp3).html;
      assert(mot.indexOf('Alleen SEAL-3') > -1 && mot.indexOf('Vervallen') > -1 && mot.indexOf('Eigen motivering') > -1);
      assert(mot.indexOf('Aangepast door de jurist: ja') > -1 && mot.indexOf('Gemaakt op') > -1);
      assert(S.maak(st, comp3).html.indexOf('Nieuwe tekst') > -1 && S.maak(st, comp3).html.indexOf('Alleen SEAL-3') < 0);
      assert(/^programma-van-eisen-seal3-zaak\.doc$/.test(S.pve(st, comp3).bestandsnaam));
      assert(/^motivering-seal3-zaak\.doc$/.test(S.motivering(st, comp3).bestandsnaam));
    });
  });

  test('eisen: escaping', function () {
    metEisen(function () {
      [S.pve(state(), comp3), S.motivering(state(), comp3)].forEach(function (d) {
        assert(d.html.indexOf(gevaar) < 0 && d.voorbeeldHtml.indexOf(gevaar) < 0 && d.html.indexOf('&lt;script&gt;') > -1);
      });
    });
  });

  test('peildatum', function () {
    metEisen(function () {
      CS.sjabloonTeksten.peildatum = '1 maart 2026';
      try {
        assert(S.motivering(state(), comp3).html.indexOf('Peildatum van de bronnen: 1 maart 2026') > -1);
      } finally {
        delete CS.sjabloonTeksten.peildatum;
      }
    });
  });
})();

/* ---- Splitsadvies, tenderdocument, leren, afgevallen eisen, SVB-overzicht en wettelijke ondergrens ---- */
(function () {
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
})();

/* ---- Verfijningen, voorstellen en toegevoegde eisen ---- */
(function () {
  function maak(kenmerken, toegevoegd) {
    return {
      aankoop: { naam: 'Zaak', organisatie: 'Gemeente X', kritikaliteit: 'kern', tender: 'ict-saas', kenmerken: kenmerken || [] },
      kolommen: [{ id: 'l0', naam: 'Info', soort: 'openbaar' }], verplaatsingen: {},
      aanpassingen: toegevoegd ? { toegevoegd: toegevoegd } : {}
    };
  }
  var EIS = 'ict-escrow';
  function ids(st) { return S.voorstellen(st).map(function (v) { return v.id; }); }
  function eisIds(st) { return S.compartimenten(st).reduce(function (a, c) { return a.concat(S.eisen(st, c).map(function (e) { return e.id; })); }, []); }

  test('zonder kenmerk of leren: geen voorstel voor de eis', function () {
    CS.leren.wisToevoegingen();
    assert.ok(ids(maak()).indexOf(EIS) < 0);
  });

  test('kenmerk geeft kandidaat met score 3', function () {
    CS.leren.wisToevoegingen();
    var v = S.voorstellen(maak(['ict-g-broncode'])).filter(function (x) { return x.id === EIS; })[0];
    assert.ok(v); assert.strictEqual(v.score, 3); assert.ok(/Kenmerk/.test(v.reden));
  });

  test('twee eerdere toevoegingen komen bovenaan, score 0 niet getoond', function () {
    CS.leren.wisToevoegingen();
    CS.leren.registreerToevoeging({ organisatie: 'Gemeente X', tender: 'ict-saas', groep: 'ICT', eisId: 'ict-iot-wifi' });
    CS.leren.registreerToevoeging({ organisatie: 'Gemeente X', tender: 'ict-saas', groep: 'ICT', eisId: 'ict-iot-wifi' });
    CS.leren.registreerToevoeging({ organisatie: 'Andere', tender: 'ict-saas', groep: 'ICT', eisId: 'woo-publicatie' });
    var l = S.voorstellen(maak(['ict-g-broncode']));
    assert.strictEqual(l[0].id, 'ict-iot-wifi'); assert.strictEqual(l[0].score, 4);
    assert.ok(/2 keer/.test(l[0].reden));
    assert.strictEqual(l[1].id, EIS);
    l.forEach(function (v) { assert.ok(v.score > 0); });
    assert.ok(l.length <= 8);
    assert.deepStrictEqual(CS.leren.tellingen('Gemeente X', 'ict-saas', 'ICT')['ict-iot-wifi'], { tender: 2, groep: 0 });
    assert.ok(JSON.parse(CS.leren.exporteer()).toevoegingen.length === 3);
    CS.leren.wisToevoegingen();
  });

  test('toegevoegde eis staat in eisen, pve en motivering', function () {
    CS.leren.wisToevoegingen();
    var st = maak(['ict-g-broncode']);
    assert.ok(eisIds(st).indexOf(EIS) < 0);
    st = maak(['ict-g-broncode'], [EIS]);
    assert.ok(eisIds(st).indexOf(EIS) >= 0);
    var c = S.compartimenten(st)[0];
    var titel = CS.sjabloonTeksten.artikelen.filter(function (a) { return a.id === EIS; })[0].titel;
    assert.ok(S.pve(st, c).voorbeeldHtml.indexOf(titel) >= 0);
    var m = S.motivering(st, c).voorbeeldHtml;
    assert.ok(m.indexOf(titel) >= 0); assert.ok(/Kenmerk/.test(m));
    assert.ok(S.maak(st, c).voorbeeldHtml.indexOf(titel) >= 0);
    assert.ok(S.afgevallen(st, c).every(function (x) { return x.id !== EIS; }));
  });

  test('wettelijke ondergrens ongewijzigd', function () {
    var a = maak(), b = maak(['ict-g-broncode'], [EIS]);
    function wet(st) { var c = S.compartimenten(st)[0]; return S.eisen(st, c).filter(function (e) { return e.wettelijk; }).map(function (e) { return e.id + e.ondergrens; }); }
    assert.deepStrictEqual(wet(b), wet(a));
    assert.strictEqual(S.compartimenten(a)[0].niveau, S.compartimenten(b)[0].niveau);
    var basis = eisIds(a);
    basis.forEach(function (id) { assert.ok(eisIds(b).indexOf(id) >= 0); });
  });

  test('alle kenmerk-eisen verwijzen naar bestaande artikel-id\'s', function () {
    var ok = {};
    CS.sjabloonTeksten.artikelen.forEach(function (a) { ok[a.id] = 1; });
    var V = CS.verfijningen, alle = V.algemeen.slice(), seen = {};
    Object.keys(V.perGroep).forEach(function (g) { alle = alle.concat(V.perGroep[g]); });
    Object.keys(V.perTender).forEach(function (g) { alle = alle.concat(V.perTender[g]); });
    alle.forEach(function (k) {
      assert.ok(!seen[k.id], 'dubbel id ' + k.id); seen[k.id] = 1;
      (k.eisen || []).forEach(function (e) { assert.ok(ok[e], k.id + ' verwijst naar onbekende eis ' + e); });
    });
    var groepen = {}, tid = {};
    CS.tendersoorten.forEach(function (t) { groepen[t.groep] = 1; tid[t.id] = 1; });
    assert.strictEqual(Object.keys(groepen).length, 8);
    Object.keys(groepen).forEach(function (g) { var l = V.perGroep[g]; assert.ok(l && l.length >= 4 && l.length <= 8, g); });
    Object.keys(V.perTender).forEach(function (t) { assert.ok(tid[t], 'onbekende tender ' + t); assert.ok(V.perTender[t].length >= 3 && V.perTender[t].length <= 6, t); });
    assert.ok(Object.keys(V.perTender).length >= 15);
  });
})();

/* ---- Wet-links, toch opnemen, aftekenen per eis en bronnenlijst ---- */
(function () {
  function maak() {
    return {
      aankoop: { naam: 'Zaak', organisatie: 'Gemeente X', kritikaliteit: 'kern', tender: 'ict-saas', kenmerken: [] },
      kolommen: [{ id: 'l0', naam: 'Info', soort: 'persoonsgegevens' }], verplaatsingen: {}, aanpassingen: {},
      aftekenaar: { naam: 'A. Jansen', functie: 'Jurist' }, aftekeningen: {}
    };
  }
  function comp(st) { return S.compartimenten(st).filter(function (c) { return c.niveau !== 'uitzoeken'; })[0]; }

  test('wetLink-herkenning aan het begin van de ondergrens', function () {
    var L = CS.regels.wetLinks;
    assert.strictEqual(L['AVG'], 'https://eur-lex.europa.eu/eli/reg/2016/679/oj');
    assert.strictEqual(L['UAVG'], 'https://wetten.overheid.nl/BWBR0040940');
    assert.strictEqual(S.wetVan('AVG art. 32').url, L['AVG']);
    assert.strictEqual(S.wetVan('UAVG art. 46').naam, 'UAVG');
    assert.strictEqual(S.wetVan('UAVG art. 46').url, L['UAVG']);
    assert.strictEqual(S.wetVan('Aanbestedingswet 2012 art. 2.76').url, L['Aanbestedingswet 2012']);
    assert.strictEqual(S.wetVan('Archiefwet 1995 art. 3 en 12').url, 'https://wetten.overheid.nl/BWBR0007376');
    assert.strictEqual(S.wetVan('Data Act art. 23 t/m 25').url, L['Data Act']);
    assert.strictEqual(S.wetVan('NIS2-richtlijn art. 21').url, L['NIS2']);
    var onbekend = S.wetVan('Wmo 2015 art. 2.3.1 en 2.3.2');
    assert.strictEqual(onbekend.url, ''); assert.strictEqual(onbekend.naam, 'Wmo 2015');
    assert.strictEqual(S.wetVan('AVGX art. 1').url, '', 'geen deelwoord-treffer');
    var meer = S.wetBronnen('Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272');
    assert.strictEqual(meer.length, 2); assert.strictEqual(meer[0].url, '');
    assert.strictEqual(S.wettelijkRegel({ wettelijk: true, ondergrens: 'AVG art. 32' }), 'Wettelijk: AVG art. 32. Bron: AVG');
  });

  test('toch opnemen komt in eisen, pve en motivering; weghalen kan', function () {
    var st = maak(), c = comp(st);
    var uit = S.afgevallen(st, c).filter(function (x) { return !/ontbreekt/.test(x.reden); });
    assert.ok(uit.length > 0);
    var id = uit[0].id;
    assert.ok(S.eisen(st, c).every(function (e) { return e.id !== id; }));
    S.opnemen(st, c, id, 'Omdat het hier nodig is.');
    var e = S.eisen(st, c).filter(function (x) { return x.id === id; })[0];
    assert.ok(e && e.opgenomen && e.nr, 'eis staat in de lijst');
    assert.ok(S.afgevallen(st, c).every(function (x) { return x.id !== id; }));
    assert.ok(S.pve(st, c).html.indexOf(e.titel) > -1);
    var mot = S.motivering(st, c).html;
    assert.ok(mot.indexOf(e.titel) > -1 && mot.indexOf('Omdat het hier nodig is') > -1);
    assert.ok(S.maak(st, c).html.length > 0);
    S.weghalen(st, c, id);
    assert.ok(S.eisen(st, c).every(function (x) { return x.id !== id; }));
    assert.ok(S.afgevallen(st, c).some(function (x) { return x.id === id; }));
  });

  test('aftekenen maakt kenmerk van 16 hex-tekens', function () {
    var st = maak(), c = comp(st), nu = new Date('2026-12-09T10:00:00.000Z');
    var e0 = S.eisen(st, c).filter(function (e) { return !e.vervallen; })[0];
    return S.aftekenen(st, c, [e0.id], nu).then(function (n) {
      assert.strictEqual(n, 1);
      var e = S.eisen(st, c).filter(function (x) { return x.id === e0.id; })[0];
      assert.ok(e.afgetekend && /^[0-9a-f]{16}$/.test(e.afgetekend.kenmerk));
      assert.strictEqual(e.afgetekend.naam, 'A. Jansen'); assert.strictEqual(e.afgetekend.functie, 'Jurist');
      assert.strictEqual(e.afgetekend.tijdstip, '2026-12-09T10:00:00.000Z');
      return S.kenmerkVan([e.id, e.tekst, 'A. Jansen', e.afgetekend.tijdstip].join('|')).then(function (k) { assert.strictEqual(k, e.afgetekend.kenmerk); });
    });
  });

  test('kenmerk vervalt bij wijziging van de eistekst', function () {
    var st = maak(), c = comp(st);
    var e0 = S.eisen(st, c).filter(function (e) { return !e.vervallen && !e.wettelijk; })[0];
    return S.aftekenen(st, c, [e0.id]).then(function () {
      assert.ok(S.eisen(st, c).filter(function (x) { return x.id === e0.id; })[0].afgetekend);
      st.aanpassingen[c.niveau] = {}; st.aanpassingen[c.niveau][e0.id] = { tekst: 'Een andere tekst.', onderbouwing: 'x' };
      var na = S.eisen(st, c).filter(function (x) { return x.id === e0.id; })[0];
      assert.strictEqual(na.tekst, 'Een andere tekst.');
      assert.ok(!na.afgetekend, 'aftekening vervallen');
      assert.ok(S.pve(st, c).html.indexOf('Afgetekend door') < 0);
    });
  });

  test('alles aftekenen: pve en motivering tonen aftekening en ondertekeningsblok', function () {
    var st = maak(), c = comp(st);
    return S.aftekenen(st, c, null).then(function (n) {
      assert.ok(n > 0);
      assert.ok(S.eisen(st, c).filter(function (e) { return !e.vervallen; }).every(function (e) { return e.afgetekend; }));
      return Promise.all([S.documentKenmerk(st, c, 'pve'), S.documentKenmerk(st, c, 'motivering')]);
    }).then(function (k) {
      assert.ok(/^[0-9a-f]{16}$/.test(k[0]) && /^[0-9a-f]{16}$/.test(k[1]) && k[0] !== k[1]);
      var p = S.pve(st, c).html, m = S.motivering(st, c).html;
      [p, m].forEach(function (h, i) {
        assert.ok(h.indexOf('Afgetekend door A. Jansen, Jurist, ') > -1 && h.indexOf('kenmerk ') > -1);
        assert.ok(h.indexOf('Ondertekening') > -1 && h.indexOf('Naam: A. Jansen') > -1 && h.indexOf('Functie: Jurist') > -1 && h.indexOf('Datum: ') > -1);
        assert.ok(h.indexOf('Kenmerk: ' + k[i]) > -1);
      });
    });
  });

  test('bronnenlijst bevat alleen gebruikte bronnen', function () {
    var st = maak(), c = comp(st);
    var l = S.bronnen(st, [c]);
    assert.ok(l.length > 0);
    l.forEach(function (b, i) { assert.strictEqual(b.nr, i + 1); assert.ok(b.label); });
    var urls = l.map(function (b) { return b.url; }).filter(Boolean);
    assert.strictEqual(new Set(urls).size, urls.length, 'geen dubbele bronnen');
    var gebruikt = S.eisen(st, c).filter(function (e) { return !e.vervallen; });
    var tekst = gebruikt.map(function (e) { return e.bron + ' ' + e.ondergrens; }).join(' ');
    assert.ok(/AVG/.test(tekst));
    assert.ok(l.some(function (b) { return /^https:\/\/eur-lex\.europa\.eu\/eli\/reg\/2016\/679/.test(b.url); }));
    assert.strictEqual(S.bronnen(st, []).length, 0);
    assert.ok(!l.some(function (b) { return b.id === 'bio' || b.id === 'arbit'; }) || /BIO|ARBIT/.test(tekst));
    assert.ok(l.every(function (b) { return !b.url || /^https?:\/\//.test(b.url); }));
  });
})();

/* ---- Contractopties, gecombineerd document, aftekenaar en documentkenmerk ---- */
(function () {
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
})();

H.klaar('test_sjabloon');
