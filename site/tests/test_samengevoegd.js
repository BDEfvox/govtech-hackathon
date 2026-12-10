'use strict';
// Gegevensstap: "Beschrijven, plakken of Word/PDF uploaden" is één wijze en de standaard; "Bestand of database" kent geen plakvak meer;
// oude bewaarde state met wijze 'woorden' of 'document' opent in de samengevoegde wijze met behoud van de tekst.
var assert = require('assert');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach(function (f) {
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

test('zonder keuze volgen de gegevens uit de tender: vinkjes, geen tweede vak; het uploaden en de aanbevelingen staan bij de richtlijnen', function () {
  var h = scherm('aanleveren').render(state());
  assert.ok(!/name="invoer-wijze"[^>]* checked/.test(h), 'geen aanlevermanier gekozen');
  assert.ok(/data-gegeven="[^"]+" checked/.test(h), 'gegevens als vinkjes');
  var open = h.replace(/<details[\s\S]*<\/details>/, '');
  assert.ok(open.indexOf('<textarea') < 0 && open.indexOf('type="file"') < 0 && open.indexOf('name="invoer-wijze"') < 0, 'buiten Meer geen vak of keuze');
  assert.ok(h.indexOf('id="invoer-formulier"') < 0, 'de vragen verschijnen pas na het omzetten');
  var a = scherm('aankoop').render(state());
  assert.ok(a.indexOf('id="aanbevelingen-woorden"') >= 0 && a.indexOf('type="file" id="aankoop-document"') >= 0, 'aanbevelingen en uploaden bij het vak Richtlijnen');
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
  assert.strictEqual(s.aankoop.richtlijnen, 'Wij besteden de salarisadministratie uit.', 'tekst staat ook in de richtlijnen');
});

test('oude state met wijze document: opent in de samengevoegde wijze (met tekst en omgezette antwoorden)', function () {
  var s = state(); s.invoer.wijze = 'document'; s.invoer.tekst = 'Uit een bestek geplakt.'; s.invoer.omgezet = true; s.invoer.waarden = { omschrijving: 'Salaris', persoonsgegevens: true };
  var h = scherm('aanleveren').render(s);
  assert.strictEqual(s.invoer.wijze, 'beschrijven');
  assert.ok(h.indexOf('Uit een bestek geplakt.') >= 0);
  assert.ok(h.indexOf('id="invoer-formulier"') >= 0, 'omgezette antwoorden blijven zichtbaar');
});

test('valideren: de gegevens volgen uit de tender; zonder tender en tekst vraagt de stap om een keuze in Meer', function () {
  var s = state(); s.invoer.wijze = 'document';
  var f = scherm('aanleveren').valideer(s);
  assert.deepStrictEqual(f, [], 'de gegevens van de tendersoort zijn genoeg');
  assert.ok(s.kolommen.length > 0);
  var leeg = state(); leeg.aankoop.tender = 'anders';
  assert.strictEqual(scherm('aanleveren').valideer(leeg)[0].veldId, 'gegevens-meer');
  var tekst = state(); tekst.aankoop.tender = 'anders'; tekst.invoer.wijze = 'beschrijven';
  assert.strictEqual(scherm('aanleveren').valideer(tekst)[0].veldId, 'invoer-tekst', 'wie in Meer beschrijven koos, valideert op dat vak');
});

console.log(fouten ? fouten + ' fouten' : n + ' tests geslaagd');
process.exit(fouten ? 1 : 0);
