'use strict';
// Gedeelde testhulp voor site/tests/: modules laden, testloper en veelgebruikte state-bouwers.
var fs = require('fs');
var path = require('path');

var SITE_DIR = path.join(__dirname, '..');
var JS_DIR = path.join(SITE_DIR, 'js');
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];

var SETS = {
  indeling: ['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling'],
  sjabloon: ['hulp', 'regels', 'indeling', 'sjabloon-teksten', 'sjabloon', 'tendersoorten', 'verfijningen', 'leren'],
  wizard: [
    'hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk',
    'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
    'aanbevelingen', 'vergelijkbare-tenders', 'sjabloon-teksten', 'sjabloon',
    'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning',
    'matrix-regels', 'matrix', 'niveau', 'ons-systeem', 'casussen', 'app', 'geheugen',
    'schermen-a', 'schermen-b'
  ]
};

function laad(namen, opties) {
  var lijst = typeof namen === 'string' ? (SETS[namen] || [namen]) : namen;
  var optioneel = (opties && opties.optioneel) || [];
  lijst.forEach(function (naam) {
    var bestand = /\.js$/.test(naam) ? naam : naam + '.js';
    var pad = path.join(JS_DIR, bestand);
    if (optioneel.indexOf(naam) >= 0 && !fs.existsSync(pad)) return;
    require(pad);
  });
  return globalThis.CS;
}

var geslaagd = 0;
var mislukt = 0;
var keten = Promise.resolve();
var heeftAsync = false;

function meldFout(naam, err) {
  mislukt++;
  console.error('MISLUKT: ' + naam + '\n  ' + (err && (err.stack || err.message || err)));
  process.exitCode = 1;
}

function test(naam, fn) {
  if (heeftAsync) {
    keten = keten.then(function () {
      return Promise.resolve().then(fn).then(
        function () { geslaagd++; },
        function (err) { meldFout(naam, err); }
      );
    });
    return keten;
  }
  try {
    var res = fn();
    if (res && typeof res.then === 'function') {
      heeftAsync = true;
      keten = keten.then(function () {
        return res.then(
          function () { geslaagd++; },
          function (err) { meldFout(naam, err); }
        );
      });
      return keten;
    }
    geslaagd++;
  } catch (err) {
    meldFout(naam, err);
  }
  return Promise.resolve();
}

function klaar(label) {
  var toon = function () {
    var voor = label ? label + ': ' : '';
    console.log(voor + geslaagd + ' tests geslaagd' + (mislukt ? ', ' + mislukt + ' mislukt' : ''));
    if (mislukt) process.exitCode = 1;
  };
  return heeftAsync ? keten.then(toon) : toon();
}

function rang(n) { return NIV.indexOf(n); }

function scherm(id) {
  var CS = globalThis.CS || {};
  return (CS.schermen || []).filter(function (x) { return x.id === id; })[0];
}

function casus(id) {
  var CS = globalThis.CS || {};
  return (CS.casussen || []).filter(function (x) { return x.id === id; })[0];
}

function maakState(opties) {
  var o = opties || {};
  var CS = globalThis.CS || {};
  var s = typeof CS.nieuweState === 'function'
    ? CS.nieuweState()
    : { aankoop: { naam: '', organisatie: '', kritikaliteit: 'kern', tender: '', kenmerken: [] }, kolommen: [], verplaatsingen: {}, aanpassingen: {} };
  if (o.naam !== undefined) s.aankoop.naam = o.naam;
  if (o.organisatie !== undefined) s.aankoop.organisatie = o.organisatie;
  if (o.organisatieGroep !== undefined) s.aankoop.organisatieGroep = o.organisatieGroep;
  if (o.bestuurslaag !== undefined) s.aankoop.bestuurslaag = o.bestuurslaag;
  if (o.kritikaliteit !== undefined) s.aankoop.kritikaliteit = o.kritikaliteit;
  if (o.tender !== undefined) s.aankoop.tender = o.tender;
  if (o.tenderAnders !== undefined) s.aankoop.tenderAnders = o.tenderAnders;
  if (o.richtlijnen !== undefined) s.aankoop.richtlijnen = o.richtlijnen;
  if (o.kenmerken !== undefined) s.aankoop.kenmerken = o.kenmerken;
  if (o.kolommen !== undefined) s.kolommen = o.kolommen;
  if (o.extra) {
    Object.keys(o.extra).forEach(function (k) { s[k] = o.extra[k]; });
  }
  return s;
}

function maakKolomState(namen, opties) {
  var o = opties || {};
  var soort = o.soort || 'onbekend';
  var s = {
    aankoop: { kritikaliteit: o.kritikaliteit || 'kern' },
    kolommen: namen.map(function (n, i) {
      return { id: 'k' + (i + 1), naam: n, itemId: null, soort: soort, regelId: null, reden: '', handmatig: false };
    }),
    verplaatsingen: {}
  };
  if (o.groepen) s.groepen = o.groepen;
  if (o.extra) {
    Object.keys(o.extra).forEach(function (k) { s[k] = o.extra[k]; });
  }
  return s;
}

function regelsMap() {
  if (process.env.REGELS_MAP) return process.env.REGELS_MAP;
  var lokaal = path.join(SITE_DIR, '..', 'contracten', 'regels');
  return fs.existsSync(path.join(lokaal, 'selecteer.py')) ? lokaal : '/mnt/project-files/contracten/regels';
}

module.exports = {
  SITE_DIR: SITE_DIR,
  JS_DIR: JS_DIR,
  NIV: NIV,
  SETS: SETS,
  laad: laad,
  test: test,
  klaar: klaar,
  rang: rang,
  scherm: scherm,
  casus: casus,
  maakState: maakState,
  maakKolomState: maakKolomState,
  regelsMap: regelsMap
};
