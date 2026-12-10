'use strict';
// De site is voor ambtenaren die niet technisch zijn: alleen de richtlijnen zijn invoer. De rest volgt uit de tekst,
// de tendersoort en de vaste regels, en komt in gewone taal ter bevestiging terug.
var assert = require('assert');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'aanbevelingen', 'vergelijkbare-tenders', 'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning', 'matrix-regels', 'matrix', 'niveau', 'casussen', 'app', 'geheugen',
  'schermen-a', 'schermen-b'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS;
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
function scherm(id) { return CS.schermen.filter(function (x) { return x.id === id; })[0]; }
function start(tekst, tender) {
  var s = CS.nieuweState();
  s.aankoop.organisatie = 'Gemeente Test'; s.aankoop.organisatieGroep = 'gemeente'; s.aankoop.bestuurslaag = 'gemeente';
  s.aankoop.richtlijnen = tekst || ''; s.aankoop.tender = tender || '';
  return s;
}
// Alleen wat standaard zichtbaar is: de inhoud van ingeklapte blokken (details) valt af, behalve de titel.
function zichtbaar(html) {
  return html.replace(/<details[\s\S]*?<\/details>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
}
var VAKTERMEN = [/SOV-/, /\bBIV\b/, /kolomkop/i, /schema/i, /\bCSV\b/, /JSON/i, /compartiment/i, /\bhash\b/i, /saas =/i, /kolomnamen/i];
function geenVaktermen(tekst, waar) {
  VAKTERMEN.forEach(function (re) { assert.ok(!re.test(tekst), waar + ': vakterm ' + re); });
}
var TEKST = 'Wij zoeken een zaaksysteem voor het afhandelen van vergunningaanvragen. Het systeem bevat het BSN en het adres van aanvragers.';

test('tendersoort-voorstel uit de tekst (vaste woordherkenning), met "Neem over" en zonder voorstel bij een onduidelijke tekst', function () {
  var cases = [
    [TEKST, 'ict-zaak'],
    ['Schoonmaak van onze kantoren, drie keer per week.', 'fac-schoonmaak'],
    ['Catering voor het bedrijfsrestaurant.', 'fac-catering'],
    ['Een penetratietest en beveiligingsaudit.', 'ict-pentest']
  ];
  cases.forEach(function (c) { var t = CS.tenderVoorstel(c[0]); assert.ok(t && t.id === c[1], c[0] + ' -> ' + (t && t.id)); });
  assert.strictEqual(CS.tenderVoorstel('Wij willen graag iets nieuws.'), null);
  assert.strictEqual(CS.tenderVoorstel(''), null);
  var h = scherm('aankoop').render(start(TEKST, ''));
  assert.ok(/data-tender-voorstel="ict-zaak"/.test(h) && h.indexOf('Neem over') >= 0, 'voorstel met knop');
  assert.ok(h.indexOf('<select class="keuze" id="aankoop-tender">') >= 0, 'de tendersoort blijft een keuzelijst');
  assert.ok(scherm('aankoop').render(start(TEKST, 'ict-zaak')).indexOf('Neem over') < 0, 'geen voorstel als de keuze al gelijk is');
});

test('de gegevens volgen uit tendersoort en richtlijnen, met vinkjes die uit kunnen', function () {
  var s = start(TEKST, 'ict-zaak');
  var l = CS.afgeleideGegevens(s);
  assert.ok(l.length >= 3, 'meerdere gegevens: ' + l.length);
  assert.ok(l.some(function (g) { return /Burgerservicenummer/.test(g.naam); }), 'het BSN uit de tekst');
  assert.ok(l.some(function (g) { return g.soort === 'persoonsgegevens'; }));
  var h = scherm('aanleveren').render(s);
  assert.strictEqual((h.match(/<input type="checkbox" data-gegeven="[^"]+" checked>/g) || []).length, l.length, 'elk gegeven een aangevinkt vinkje');
  s.gegevensUit = [l[0].sleutel];
  assert.strictEqual(CS.afgeleideGegevens(s).length, l.length - 1, 'uitgezet gegeven telt niet mee');
  assert.strictEqual(scherm('aanleveren').valideer(s).length, 0);
  assert.strictEqual(s.kolommen.length, l.length - 1);
  assert.ok(s.kolommen.every(function (k) { return k.soort && k.soort !== 'onbekend'; }));
});

test('Controle wordt overgeslagen als niets onbekend is, en blijft een van de vijf stappen', function () {
  var s = start(TEKST, 'ict-zaak');
  assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
  var c = scherm('gegevens');
  assert.strictEqual(c.vanzelfOverslaan(s), true, 'niets onbekend: overslaan');
  assert.strictEqual(s.gegevensBevestigd, true);
  assert.ok(!c.overslaan(s), 'geen echte overslag: de stappenbalk houdt vijf stappen');
  var alle = CS.schermen.filter(function (x) { return x.inVoortgang !== false; }).map(function (x) { return x.kort; });
  assert.deepStrictEqual(alle.filter(function (k) { return k !== 'Start'; }), ['Uitbesteding', 'Gegevens', 'Controle', 'Indeling', 'Resultaat']);
  s.kolommen[0].soort = 'onbekend';
  assert.strictEqual(c.vanzelfOverslaan(s), false, 'met iets onbekends blijft Controle staan');
});

test('oude bewaarde state: tekst uit beschrijven, woorden en document komt in de richtlijnen als die leeg zijn', function () {
  ['beschrijven', 'woorden', 'document'].forEach(function (w) {
    var s = CS.nieuweState(); s.invoer.wijze = w; s.invoer.tekst = 'Salarisadministratie uitbesteden.';
    CS.migreerState(s);
    assert.strictEqual(s.aankoop.richtlijnen, 'Salarisadministratie uitbesteden.', w);
  });
  var s = CS.nieuweState(); s.aankoop.richtlijnen = 'Eigen tekst'; s.invoer.tekst = 'Oude tekst';
  CS.migreerState(s);
  assert.strictEqual(s.aankoop.richtlijnen, 'Eigen tekst', 'bestaande richtlijnen blijven staan');
  var t = CS.nieuweState(); t.invoer.tekst = 'Oude tekst'; t.invoer.wijze = 'woorden';
  scherm('aankoop').render(t);
  assert.ok(scherm('aankoop').render(t).indexOf('Oude tekst</textarea>') >= 0, 'de tekst staat in het ene vak van stap 1');
  t.aankoop.richtlijnen = ''; scherm('aankoop').render(t);
  assert.strictEqual(t.aankoop.richtlijnen, '', 'een bewust leeggemaakt vak blijft leeg');
});

test('geen vaktermen in wat standaard zichtbaar is op stap 1 en 2', function () {
  var s1 = start(TEKST, 'ict-zaak');
  var h1 = scherm('aankoop').render(s1), h2 = scherm('aanleveren').render(s1);
  geenVaktermen(zichtbaar(h1), 'stap 1'); geenVaktermen(zichtbaar(h2), 'stap 2');
  geenVaktermen(scherm('aanleveren').titel + ' ' + scherm('aankoop').titel, 'titels');
  assert.ok(zichtbaar(h2).indexOf('Hoe wilt u het aanleveren') < 0 && zichtbaar(h2).indexOf('Zet om') < 0, 'geen aanlevermanier en geen Zet om open');
  assert.ok(!/<textarea/.test(h2.replace(/<details[\s\S]*<\/details>/, '')), 'geen tweede tekstvak open');
  assert.ok(zichtbaar(h1).indexOf('Richtlijnen voor deze tender') >= 0 && h1.indexOf('Word- of PDF-bestand') >= 0 && h1.indexOf('id="aanbevelingen-woorden"') >= 0);
  // Alles blijft bereikbaar in het ene blok Meer.
  var meer = (h2.match(/<details class="uitklap meer"/g) || []).length;
  assert.strictEqual(meer, 1, 'één blok Meer op stap 2');
  assert.ok(/name="invoer-wijze"/.test(h2) && /id="invoer-wijze-vragen"/.test(h2) && /id="invoer-wijze-bestand"/.test(h2), 'vragen en bestand blijven bereikbaar');
});

test('doorloop met alleen richtlijnen: niveau-voorstel en eisen, zonder verdere invoer', function () {
  var s = start(TEKST, 'ict-zaak');
  assert.deepStrictEqual(scherm('aankoop').valideer(s), []);
  assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
  assert.strictEqual(scherm('gegevens').vanzelfOverslaan(s), true);
  var ind = scherm('indeling'), html = ind.render(s);
  assert.ok(/SEAL-?\s?[0-4]/.test(html), 'een niveau-voorstel');
  assert.ok(/^seal[0-4]$/.test(s.zelf.voorstel), 'voorstel in de state: ' + s.zelf.voorstel);
  assert.ok(CS.niveau.bevestig(s));
  assert.deepStrictEqual(ind.valideer(s), []);
  var res = scherm('resultaat').render(s);
  assert.ok(/data-eis="/.test(res) || /<strong>/.test(res), 'eisen op het resultaat');
  var r = CS.niveau.selecteer(s);
  assert.ok(r.gekozen.length > 5, 'eisen gekozen: ' + r.gekozen.length);
  assert.ok(res.indexOf('Wij zoeken een zaaksysteem') >= 0 || JSON.stringify(s.aankoop).indexOf('zaaksysteem') > 0, 'richtlijnen blijven in de state');
});

test('andere bronnen in Meer gaan voor: een eigen bestand vervangt de afgeleide lijst', function () {
  var s = start(TEKST, 'ict-zaak');
  scherm('aanleveren').valideer(s);
  var afgeleid = s.kolommen.length;
  s.invoer.wijze = 'bestand'; s.bron = 'computer'; s.aanlevering = 'bestand';
  s.bestand = { bestandsnaam: 'x.xlsx', soort: 'xlsx', bladen: [{ naam: 'Blad1', kolommen: ['Voornaam', 'Achternaam'] }] };
  scherm('aanleveren').valideer(s);
  assert.deepStrictEqual(s.kolommen.map(function (k) { return k.naam; }), ['Voornaam', 'Achternaam']);
  var h = scherm('aanleveren').render(s);
  assert.ok(h.indexOf('data-gegeven=') < 0 && /<details class="uitklap meer"[^>]* open/.test(h), 'lijst weg, Meer open');
  assert.ok(afgeleid > 0);
});

console.log(n + ' tests geslaagd');
