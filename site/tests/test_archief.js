'use strict';
var assert = require('assert');
var path = require('path');
var root = path.join(__dirname, '..');
['hulp', 'regels', 'indeling', 'app', 'geheugen'].forEach(function (f) { require(path.join(root, 'js', f + '.js')); });
var CS = globalThis.CS, G = CS.geheugen;
var tests = [];
function test(naam, fn) { tests.push([naam, fn]); }

function maak(org, naam, kols) {
  var s = CS.nieuweState();
  s.aankoop.organisatie = org; s.aankoop.naam = naam; s.aankoop.tender = 'ict-saas';
  s.kolommen = (kols || ['bsn', 'naam']).map(function (n, i) { return { id: 'k' + i, naam: n, blad: 'B', soort: 'persoonsgegevens', voorstelSoort: 'persoonsgegevens' }; });
  s.verplaatsingen = { k0: { niveau: 'seal3', reden: 'test' } };
  s.stap = 'resultaat';
  return s;
}

test('opslaan en lijst per organisatie', function () {
  G.bewaarTender(maak('Gemeente Een', 'Zaaksysteem'));
  G.bewaarTender(maak('Gemeente Een', 'Personeel'));
  G.bewaarTender(maak('Waterschap Twee', 'Peilbeheer'));
  assert.strictEqual(G.tenders('Gemeente Een').length, 2);
  assert.strictEqual(G.tenders('Waterschap Twee').length, 1);
  assert.strictEqual(G.tenders('Onbekend').length, 0);
  assert.strictEqual(G.tenders('Gemeente Een', 'zaak').length, 1, 'zoeken op titel');
  assert.strictEqual(G.tenders('Gemeente Een', 'bestaatniet').length, 0);
});

test('dezelfde tender bijwerken maakt geen dubbel item', function () {
  var s = maak('Gemeente Drie', 'Eén'); G.bewaarTender(s); s.aankoop.naam = 'Eén gewijzigd'; G.bewaarTender(s);
  var l = G.tenders('Gemeente Drie'); assert.strictEqual(l.length, 1); assert.strictEqual(l[0].titel, 'Eén gewijzigd');
});

test('openen herstelt de state', function () {
  var s = maak('Gemeente Vier', 'Herstel'); G.bewaarTender(s);
  var id = G.tenders('Gemeente Vier')[0].id;
  var r = G.laadTender('Gemeente Vier', id);
  assert.strictEqual(r.aankoop.naam, 'Herstel'); assert.strictEqual(r.kolommen.length, 2);
  assert.strictEqual(r.verplaatsingen.k0.niveau, 'seal3');
  assert.strictEqual(G.laadTender('Gemeente Vier', 'nee'), null);
});

test('kopie is een nieuwe tender', function () {
  var org = 'Gemeente Vijf'; G.bewaarTender(maak(org, 'Origineel'));
  var id = G.tenders(org)[0].id, nieuw = G.kopieerTender(org, id);
  assert.ok(nieuw && nieuw !== id);
  var l = G.tenders(org); assert.strictEqual(l.length, 2);
  assert.ok(l.some(function (t) { return t.titel === 'Kopie van Origineel' && t.id === nieuw; }));
  assert.strictEqual(G.laadTender(org, nieuw).tenderId, nieuw);
});

test('export en import in een schone omgeving', function () {
  var org = 'Gemeente Zes'; G.bewaarTender(maak(org, 'A')); G.bewaarTender(maak(org, 'B'));
  var tekst = G.exporteerTenders(org);
  G.verwijderTender(org, G.tenders(org)[0].id); G.verwijderTender(org, G.tenders(org)[0].id);
  assert.strictEqual(G.tenders(org).length, 0);
  var r = G.importeerTenders(tekst);
  assert.ok(r.ok); assert.strictEqual(r.aantal, 2); assert.strictEqual(r.organisatie, org);
  assert.strictEqual(G.tenders(org).length, 2);
  assert.strictEqual(G.importeerTenders(tekst).aantal, 2); assert.strictEqual(G.tenders(org).length, 2, 'geen dubbelen');
  assert.strictEqual(G.importeerTenders('geen json').ok, false);
  assert.strictEqual(G.importeerTenders('{"soort":"cs-archief","organisatie":"X","tenders":[{"id":1}]}').aantal, 0);
});

test('verwijderen haalt één item weg', function () {
  var org = 'Gemeente Zeven'; G.bewaarTender(maak(org, 'A')); G.bewaarTender(maak(org, 'B'));
  var l = G.tenders(org); G.verwijderTender(org, l[0].id);
  var rest = G.tenders(org); assert.strictEqual(rest.length, 1); assert.strictEqual(rest[0].id, l[1].id);
});

function metTendersoorten(fn) {
  var oud = CS.tendersoorten;
  CS.tendersoorten = [{ id: 'ict-saas', label: 'Software als dienst (SaaS)' }];
  try { fn(); } finally { CS.tendersoorten = oud; }
}
function datumNl() { var d = new Date().toISOString().slice(0, 10).split('-'); return d[2] + '-' + d[1] + '-' + d[0]; }

test('archieftitel: tendersoort plus datum, zonder eigen naam', function () {
  metTendersoorten(function () {
    var org = 'Gemeente Acht'; G.bewaarTender(maak(org, ''));
    assert.strictEqual(G.tenders(org)[0].titel, 'Software als dienst (SaaS) ' + datumNl());
  });
});

test('archieftitel: eigen naam komt erachter', function () {
  metTendersoorten(function () {
    var org = 'Gemeente Negen'; G.bewaarTender(maak(org, 'Zaaksysteem 2027'));
    assert.strictEqual(G.tenders(org)[0].titel, 'Software als dienst (SaaS) ' + datumNl() + ' - Zaaksysteem 2027');
    assert.strictEqual(G.tenders(org, 'zaaksysteem').length, 1, 'zoeken op eigen naam');
    assert.strictEqual(G.tenders(org, 'software').length, 1, 'zoeken op tendersoort');
  });
});

test('archieftitel: onbekende tendersoort valt terug op de eigen naam (oud gedrag)', function () {
  var org = 'Gemeente Tien'; var s = maak(org, 'Eigen naam'); s.aankoop.tender = 'bestaat-niet'; G.bewaarTender(s);
  assert.strictEqual(G.tenders(org)[0].titel, 'Eigen naam');
});

test('bestaande bewaarde items blijven leesbaar', function () {
  var org = 'Gemeente Elf'; var s = maak(org, 'Oude naam'); s.aankoop.tender = 'bestaat-niet'; G.bewaarTender(s);
  var raw = JSON.parse(G.exporteerTenders(org));
  assert.strictEqual(raw.tenders[0].titel, 'Oude naam');
  raw.organisatie = 'Gemeente Twaalf'; raw.tenders[0].id = 'oud1';
  G.importeerTenders(JSON.stringify(raw));
  var l = G.tenders('Gemeente Twaalf');
  assert.strictEqual(l.length, 1); assert.strictEqual(l[0].titel, 'Oude naam');
  assert.ok(G.laadTender('Gemeente Twaalf', 'oud1'));
  metTendersoorten(function () { assert.strictEqual(G.tenders('Gemeente Twaalf')[0].titel, 'Oude naam'); });
});

test('kopie met nieuwe titel gebruikt de eigen naam, niet de hele titel', function () {
  metTendersoorten(function () {
    var org = 'Gemeente Dertien'; G.bewaarTender(maak(org, 'Basis'));
    var nieuw = G.kopieerTender(org, G.tenders(org)[0].id);
    assert.strictEqual(G.laadTender(org, nieuw).aankoop.naam, 'Kopie van Basis');
  });
});

var fout = 0;
tests.forEach(function (t) { try { t[1](); console.log('ok   ' + t[0]); } catch (e) { fout++; console.log('FOUT ' + t[0] + ': ' + e.message); } });
console.log(fout ? fout + ' fouten' : 'geen fouten');
process.exit(fout ? 1 : 0);
