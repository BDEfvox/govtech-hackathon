'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'indeling', 'sjabloon-teksten', 'sjabloon', 'tendersoorten', 'verfijningen', 'leren'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, S = CS.sjabloon;
var gedaan = 0, tests = [];
function test(naam, fn) { tests.push([naam, fn]); }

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
  // Alleen bronnen die in de eisen voorkomen: zonder eisen is de lijst leeg.
  assert.strictEqual(S.bronnen(st, []).length, 0);
  assert.ok(!l.some(function (b) { return b.id === 'bio' || b.id === 'arbit'; }) || /BIO|ARBIT/.test(tekst));
  assert.ok(l.every(function (b) { return !b.url || /^https?:\/\//.test(b.url); }));
});

(async function () {
  for (var i = 0; i < tests.length; i++) {
    try { await tests[i][1](); gedaan++; } catch (e) { console.error('MISLUKT: ' + tests[i][0] + '\n  ' + (e && e.stack)); process.exitCode = 1; }
  }
  console.log('test_v12: ' + gedaan + ' van ' + tests.length + ' geslaagd');
})();
