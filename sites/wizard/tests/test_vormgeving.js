// Vormgeving van de wizard, zonder browser: schil, stylesheets, lettertype, contrast en de losse versie in dist/.
// Draaien vanuit sites/wizard/: node tests/test_vormgeving.js
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var H = require('./hulp');

var root = H.SITE_DIR;
var STIJLEN = ['stijl.css', 'stijl-formulier.css', 'stijl-inhoud.css', 'stijl-paneel.css'];
var ID_LIJST = ['titel', 'voortgang', 'stapinfo', 'bevestiging', 'fouten', 'scherm', 'knoppen', 'regelstatus',
  'opnieuw-link', 'archief-link', 'merk-link', 'naar-boven', 'inhoud'];

var ok = 0, fouten = [];
function is(w, tekst) { if (w) ok++; else fouten.push(tekst); return !!w; }
function bestaat(naam) { return fs.existsSync(path.join(root, naam)); }
// Een ontbrekend bestand telt als fout en geeft null, zodat de overige controles doorgaan.
function lees(naam) {
  if (!is(bestaat(naam), naam + ': bestand ontbreekt')) return null;
  return fs.readFileSync(path.join(root, naam), 'utf8').replace(/\r\n/g, '\n');
}

// Commentaar eruit; met ookTekst ook alles tussen aanhalingstekens. Regelnummers blijven gelijk.
function schoon(css, ookTekst) {
  return css.replace(/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g, function (m) {
    if (m.charAt(0) === '/') return m.replace(/[^\n]/g, '');
    return ookTekst ? '""' : m;
  });
}
function regelVan(tekst, positie) { return tekst.slice(0, positie).split('\n').length; }
function treffers(tekst, patroon) {
  var uit = [], m;
  while ((m = patroon.exec(tekst))) uit.push(m);
  return uit;
}

var css = {};
STIJLEN.forEach(function (naam) { css[naam] = lees(naam); });
var html = lees('index.html');
var htmlZonderCommentaar = html === null ? null : html.replace(/<!--[\s\S]*?-->/g, '');

// 1. Schil: stylesheets.
if (html !== null) {
  var geladen = (htmlZonderCommentaar.match(/<link\b[^>]*>/gi) || [])
    .filter(function (t) { return /rel\s*=\s*["']stylesheet["']/i.test(t); })
    .map(function (t) { var m = t.match(/href\s*=\s*["']([^"']*)["']/i); return m ? m[1] : '(zonder href)'; });
  is(geladen.join(', ') === STIJLEN.join(', '),
    'index.html: verwacht de stylesheets ' + STIJLEN.join(', ') + ' in deze volgorde, gevonden: ' + (geladen.join(', ') || 'geen'));
}
['index.html', 'ambtenaar.html', 'bouw.py'].forEach(function (naam) {
  var tekst = naam === 'index.html' ? html : lees(naam);
  if (tekst === null) return;
  var i = tekst.indexOf('stijl-extra.css');
  is(i < 0, naam + ':' + regelVan(tekst, i) + ': verwijst nog naar stijl-extra.css');
});

// 2. Schil: vaste onderdelen.
if (html !== null) {
  ID_LIJST.forEach(function (id) {
    var n = treffers(htmlZonderCommentaar, new RegExp('\\sid\\s*=\\s*["\']' + id + '["\']', 'g')).length;
    is(n === 1, 'index.html: id "' + id + '" komt ' + n + ' keer voor, verwacht precies 1 (js/app.js hangt hieraan)');
  });
  var koppen = (htmlZonderCommentaar.match(/<h1[\s>]/gi) || []).length;
  is(koppen === 1, 'index.html: ' + koppen + ' keer <h1, verwacht precies 1');
  is(/class\s*=\s*["'](?:[^"']*\s)?skiplink(?:\s[^"']*)?["']/.test(htmlZonderCommentaar), 'index.html: geen skiplink (class="skiplink")');
  is(/<html\b[^>]*\slang\s*=\s*["']nl["']/i.test(htmlZonderCommentaar), 'index.html: <html heeft geen lang="nl"');
  is(htmlZonderCommentaar.indexOf('Geen officiële website van de overheid') >= 0,
    'index.html: de tekst "Geen officiële website van de overheid" ontbreekt');
}

// 3. Ontwerpwaarden: elke gebruikte var(--naam) is gedefinieerd.
var wortelBlokken = css['stijl.css'] === null ? [] :
  treffers(schoon(css['stijl.css'], false), /:root\s*\{((?:"[^"]*"|'[^']*'|[^{}"'])*)\}/g).map(function (m) { return m[1]; });
is(wortelBlokken.length > 0, 'stijl.css: geen :root-blok gevonden');
// Alleen na { of ; (of aan het begin) is het een declaratie; zo telt een klasse als .melding--fout:hover niet mee.
function declaraties(tekst) {
  return treffers(tekst, /(?:^|[{;])\s*(--[\w-]+)\s*:/g).map(function (m) { return m[1]; });
}
var inWortel = {};
wortelBlokken.forEach(function (b) { declaraties(schoon(b, true)).forEach(function (n) { inWortel[n] = true; }); });
STIJLEN.forEach(function (naam) {
  if (css[naam] === null) return;
  var kaal = schoon(css[naam], true), eigen = {}, onbekend = {};
  declaraties(kaal).forEach(function (n) { eigen[n] = true; });
  treffers(kaal, /var\(\s*(--[\w-]+)/g).forEach(function (m) {
    if (!inWortel[m[1]] && !eigen[m[1]] && !onbekend[m[1]]) onbekend[m[1]] = regelVan(kaal, m.index);
  });
  var lijst = Object.keys(onbekend).map(function (n) { return n + ' (regel ' + onbekend[n] + ')'; });
  is(!lijst.length, naam + ': onbekende ontwerpwaarde(n): ' + lijst.join(', '));
});

// 4. Opbouw: accolades in balans.
STIJLEN.forEach(function (naam) {
  if (css[naam] === null) return;
  var kaal = schoon(css[naam], true), open = [], teveel = 0;
  treffers(kaal, /[{}]/g).forEach(function (m) {
    if (m[0] === '{') open.push(m.index);
    else if (!open.pop() && !teveel) teveel = regelVan(kaal, m.index);
  });
  is(!teveel, naam + ':' + teveel + ': een } zonder bijbehorende {');
  is(!open.length, naam + ':' + regelVan(kaal, open[open.length - 1]) + ': { wordt niet gesloten (' + open.length + ' open)');
});

// 5. Geen verzoeken naar buiten.
STIJLEN.forEach(function (naam) {
  if (css[naam] === null) return;
  var tekst = schoon(css[naam], false);
  var extern = treffers(tekst, /url\(\s*["']?\s*(?:https?:|\/\/)/gi);
  is(!extern.length, naam + ': url( naar buiten op regel ' + extern.map(function (m) { return regelVan(tekst, m.index); }).join(', '));
  var kaal = schoon(css[naam], true), i = kaal.search(/@import\b/i);
  is(i < 0, naam + ':' + regelVan(kaal, i) + ': @import is niet toegestaan');
});
if (html !== null) {
  var buiten = (htmlZonderCommentaar.match(/<(?:link|script)\b[^>]*>/gi) || [])
    .filter(function (t) { return /\s(?:href|src)\s*=\s*["']?\s*(?:http|\/\/)/i.test(t); });
  is(!buiten.length, 'index.html: <link of <script met een adres naar buiten: ' + buiten.join(' '));
}

// 6. Lettertype.
if (css['stijl.css'] !== null) {
  var verwijzingen = [];
  (schoon(css['stijl.css'], false).match(/@font-face\s*\{[^}]*\}/g) || []).forEach(function (blok) {
    treffers(blok, /url\(\s*["']?(lettertypen\/[^"')]+)/g).forEach(function (m) { verwijzingen.push(m[1]); });
  });
  is(verwijzingen.length > 0, 'stijl.css: geen @font-face met url("lettertypen/...") gevonden');
  verwijzingen.forEach(function (v) { is(bestaat(v), 'stijl.css: @font-face verwijst naar ' + v + ', dat bestand ontbreekt'); });
}
is(bestaat('lettertypen/OFL.txt'), 'lettertypen/OFL.txt ontbreekt (licentie van het lettertype)');

// 7. Contrast volgens WCAG 2.1.
var waarden = {};
if (wortelBlokken.length) {
  // Alleen het eerste :root-blok: latere staan in een @media en gelden niet overal.
  treffers(wortelBlokken[0], /(?:^|;)\s*(--[\w-]+)\s*:\s*((?:"[^"]*"|'[^']*'|[^;"'])*)/g)
    .forEach(function (m) { waarden[m[1]] = m[2].trim(); });
}
// Geeft [r, g, b] of een tekst met de reden waarom er geen kleur uit komt.
function kleur(naam) {
  var w = naam, gezien = {};
  while (w.indexOf('--') === 0 || /^var\(/.test(w)) {
    var n = w.indexOf('--') === 0 ? w : (w.match(/^var\(\s*(--[\w-]+)\s*\)$/) || [])[1];
    if (!n) return 'de waarde "' + w + '" is niet te volgen';
    if (!Object.prototype.hasOwnProperty.call(waarden, n)) return n + ' staat niet in :root';
    if (gezien[n]) return n + ' verwijst naar zichzelf';
    gezien[n] = true;
    w = waarden[n];
  }
  var h = (w.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i) || [])[1];
  if (!h) return 'de waarde "' + w + '" is geen hex-kleur';
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
}
function luminantie(rgb) {
  var k = rgb.map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
}
function paar(voor, achter, minimum) {
  var a = kleur(voor), b = kleur(achter), omschrijving = 'stijl.css: contrast ' + voor + ' op ' + achter;
  if (typeof a === 'string' || typeof b === 'string') {
    is(false, omschrijving + ' niet te bepalen: ' + (typeof a === 'string' ? a : b));
    return;
  }
  var l = [luminantie(a), luminantie(b)].sort(function (x, y) { return y - x; });
  var v = (l[0] + 0.05) / (l[1] + 0.05);
  is(v >= minimum, omschrijving + ' is ' + (Math.floor(v * 100) / 100) + ':1, minstens ' + minimum + ':1 nodig');
}
paar('--tekst', '#ffffff', 4.5);
paar('--tekst-zacht', '#ffffff', 4.5);
paar('--tekst-zacht', '--vlak', 4.5);
paar('--link', '#ffffff', 4.5);
['--vlak', '--tint-info', '--tint-waarschuwing', '--tint-bevestiging', '--tint-fout']
  .forEach(function (achter) { paar('--link-alt', achter, 4.5); });
['--knop', '--knop-hover', '--logoblauw'].forEach(function (achter) { paar('#ffffff', achter, 4.5); });
paar('--rand-invoer', '#ffffff', 3);

// 8 en 9. De losse versie. dist/ is bouwuitvoer en staat niet in git: deze controles draaien alleen
// als de pagina gebouwd is (python3 sites/wizard/bouw.py). De CI bouwt eerst en draait dan deze test.
var dist = bestaat('dist/index.html') ? lees('dist/index.html') : null;
if (dist === null) console.log('dist/index.html is niet gebouwd; de controles op de losse versie zijn overgeslagen.');
if (dist !== null) {
  ['<link rel="stylesheet"', '<script src=', 'url("lettertypen/'].forEach(function (verboden) {
    var i = dist.indexOf(verboden);
    is(i < 0, 'dist/index.html:' + regelVan(dist, i) + ': bevat nog ' + verboden);
  });
  is(dist.indexOf('data:font/woff2;base64,') >= 0, 'dist/index.html: het lettertype is niet ingesloten (data:font/woff2;base64, ontbreekt)');

  var MARKERING = 'url(LETTERTYPE)';
  var distGemerkt = dist.replace(/url\("data:font\/woff2;base64,[^"]*"\)/g, MARKERING);
  STIJLEN.forEach(function (naam) {
    if (css[naam] === null) return;
    // Zoals bouw.py: lettertype vervangen, </style onschadelijk maken en tussen <style> zetten.
    var bron = css[naam].replace(/url\("lettertypen\/[^"]+\.woff2"\)/g, MARKERING).split('</style').join('<\\/style');
    is(distGemerkt.indexOf('<style>\n' + bron + '\n</style>') >= 0,
      'dist/index.html is verouderd: draai python3 sites/wizard/bouw.py (' + naam + ' wijkt af)');
  });
}

H.test('vormgeving: alle ' + ok + ' controles geslaagd', function () {
  assert.strictEqual(fouten.length, 0, fouten.join('\n  '));
});
H.klaar('test_vormgeving');
