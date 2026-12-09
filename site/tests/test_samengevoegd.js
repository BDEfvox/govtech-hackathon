'use strict';
// Gegevensstap: "Beschrijven, plakken of Word/PDF uploaden" is één wijze en de standaard; "Bestand of database" kent geen plakvak meer;
// oude bewaarde state met wijze 'woorden' of 'document' opent in de samengevoegde wijze met behoud van de tekst.
var assert = require('assert');
var path = require('path');
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS;
var n = 0, fouten = 0;
function test(naam, f) { try { f(); n++; console.log('ok   ' + naam); } catch (e) { fouten++; console.log('FOUT ' + naam + ': ' + e.message); } }
function scherm(id) { return CS.schermen.filter(function (x) { return x.id === id; })[0]; }
function state(extra) {
  var s = CS.nieuweState();
  s.aankoop.tender = 'ict-saas'; s.aankoop.organisatie = 'Gemeente Test';
  for (var k in (extra || {})) s[k] = extra[k];
  return s;
}
function wijzen(h) { var m = h.match(/name="invoer-wijze" id="invoer-wijze-([a-z]+)"/g) || []; return m.map(function (x) { return x.replace(/.*invoer-wijze-/, '').replace('"', ''); }); }

test('de samengevoegde wijze staat eerst, vragen beantwoorden komt daarna; woorden en document bestaan niet meer als aparte wijze', function () {
  var h = scherm('aanleveren').render(state());
  assert.deepStrictEqual(wijzen(h), ['beschrijven', 'vragen', 'bestand']);
  assert.ok(h.indexOf('Beschrijven, plakken of Word/PDF uploaden') >= 0);
  assert.ok(h.indexOf('In eigen woorden beschrijven</span>') < 0 && h.indexOf('Word, PDF of plakken') < 0);
});

test('zonder keuze is de samengevoegde wijze de standaard, met één vak en het uploaden van Word of PDF', function () {
  var h = scherm('aanleveren').render(state());
  assert.ok(/id="invoer-wijze-beschrijven"[^>]* checked/.test(h), 'standaard aangevinkt');
  assert.ok(!/id="invoer-wijze-vragen"[^>]* checked/.test(h));
  assert.strictEqual((h.match(/<textarea/g) || []).length, 1, 'één vak');
  assert.ok(h.indexOf('id="invoer-tekst"') >= 0 && h.indexOf('type="file" id="invoer-document"') >= 0);
  assert.ok(h.indexOf('id="aanbevelingen-woorden"') >= 0, 'aanbevelingen uit vergelijkbare tenders onder het vak');
  assert.ok(h.indexOf('id="invoer-formulier"') < 0, 'de vragen verschijnen pas na het omzetten');
});

test('Bestand of database: geen plakvak en geen "liever plakken", ook niet bij een database', function () {
  ['computer', 'sqlserver', 'oracle'].forEach(function (bron) {
    var s = state({ bron: bron, aanlevering: 'bestand' }); s.invoer.wijze = 'bestand';
    var h = scherm('aanleveren').render(s);
    assert.ok(h.indexOf('id="aanleveren-plak"') < 0, bron + ' plakvak');
    assert.ok(h.indexOf('Liever plakken') < 0 && h.indexOf('Plak hier uw kolomnamen') < 0, bron + ' tekst');
    assert.ok(h.indexOf('id="aanleveren-bestand"') >= 0, bron + ' bestand kiezen');
  });
});

test('oude state met wijze woorden: opent in de samengevoegde wijze met de tekst behouden', function () {
  var s = state(); s.invoer.wijze = 'woorden'; s.invoer.tekst = 'Wij besteden de salarisadministratie uit.';
  var h = scherm('aanleveren').render(s);
  assert.strictEqual(s.invoer.wijze, 'beschrijven');
  assert.ok(/id="invoer-wijze-beschrijven"[^>]* checked/.test(h));
  assert.ok(h.indexOf('Wij besteden de salarisadministratie uit.') >= 0, 'tekst staat in het vak');
});

test('oude state met wijze document: opent in de samengevoegde wijze (met tekst en omgezette antwoorden)', function () {
  var s = state(); s.invoer.wijze = 'document'; s.invoer.tekst = 'Uit een bestek geplakt.'; s.invoer.omgezet = true; s.invoer.waarden = { omschrijving: 'Salaris', persoonsgegevens: true };
  var h = scherm('aanleveren').render(s);
  assert.strictEqual(s.invoer.wijze, 'beschrijven');
  assert.ok(h.indexOf('Uit een bestek geplakt.') >= 0);
  assert.ok(h.indexOf('id="invoer-formulier"') >= 0, 'omgezette antwoorden blijven zichtbaar');
});

test('valideren op de samengevoegde wijze vraagt om tekst of bestand', function () {
  var s = state(); s.invoer.wijze = 'document';
  var f = scherm('aanleveren').valideer(s);
  assert.strictEqual(f.length, 1); assert.strictEqual(f[0].veldId, 'invoer-tekst');
  var leeg = scherm('aanleveren').valideer(state());
  assert.strictEqual(leeg[0].veldId, 'invoer-tekst', 'standaard wijze valideert op het vak');
});

console.log(fouten ? fouten + ' fouten' : n + ' tests geslaagd');
process.exit(fouten ? 1 : 0);
