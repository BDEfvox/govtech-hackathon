// Draai met: node tests/test_lezer.js   (maak eerst fixtures: python3 tests/maak_fixtures.py)
var assert = require('assert');
var fs = require('fs');
var path = require('path');
require('../js/lezer.js');
var L = globalThis.CS.lezer;
var DIR = path.join(__dirname, 'fixtures');

function bestand(naam, nieuweNaam) {
  return new File([fs.readFileSync(path.join(DIR, naam))], nieuweNaam || naam);
}
function lees(naam) { return L.leesKoppen(bestand(naam)); }
async function fout(naam, deel, nieuweNaam) {
  try { await L.leesKoppen(bestand(naam, nieuweNaam)); }
  catch (e) { assert(e instanceof Error); assert(e.message.indexOf(deel) >= 0, naam + ': ' + e.message); return; }
  assert.fail(naam + ' had een fout moeten geven');
}
function geenGeheim(res) { assert(!/GEHEIM/.test(JSON.stringify(res)), 'gegevens lekken naar resultaat'); }
function heeft(res, deel) { return res.waarschuwingen.some(function (w) { return w.indexOf(deel) >= 0; }); }

var tests = [];
function test(naam, f) { tests.push([naam, f]); }

test('xlsx: bladen, lege rijen/kolommen, rich text, entiteiten, privacy', async function () {
  var r = await lees('meerdere.xlsx');
  assert.strictEqual(r.soort, 'xlsx'); assert.strictEqual(r.bestandsnaam, 'meerdere.xlsx');
  assert.deepStrictEqual(r.bladen.map(function (b) { return b.naam; }), ['Klanten', 'Medewerkers', 'Leeg', 'Getallen', 'Verborgen']);
  assert.deepStrictEqual(r.bladen[0].kolommen, ['', 'Burger & Service <nr>', '', 'Geboortedatum', 'Naam', 'E-mailadres', 'Naam']);
  assert.deepStrictEqual(r.bladen[1].kolommen, ['IBAN', 'Salaris', 'Afdeling']);
  assert.deepStrictEqual(r.bladen[2].kolommen, []);
  assert.deepStrictEqual(r.bladen[3].kolommen, ['1', '2', '3']);
  assert.deepStrictEqual(r.bladen[4].kolommen, ['Geheimkolom']);
  assert(heeft(r, 'Naam'), 'dubbele kolomnaam');
  assert(heeft(r, '"Leeg" is leeg'));
  assert(heeft(r, 'alleen uit getallen'));
  assert(heeft(r, 'verborgen'));
  geenGeheim(r);
  assert(!/GEHEIM|5000/.test(JSON.stringify(r)));
});

test('xlsx: inline strings, str, rich text zonder rPh', async function () {
  var r = await lees('inline.xlsx');
  assert.deepStrictEqual(r.bladen[0].kolommen, ['Kenteken', 'Adres', 'Postcode']);
  assert.deepStrictEqual(r.waarschuwingen, []);
  geenGeheim(r);
});

test('xlsx: groot blad wordt niet helemaal uitgepakt', async function () {
  var grootte = fs.statSync(path.join(DIR, 'groot.xlsx')).size;
  var r = await lees('groot.xlsx');
  assert.deepStrictEqual(r.bladen[0].kolommen, ['BSN', 'Naam', 'Adres']);
  var s = L._statistiek;
  console.log('   groot.xlsx: bestand ' + grootte + ' B, gelezen ' + s.gelezenBytes + ' B, uitgepakt ' + s.uitgepaktBytes + ' B');
  assert(s.uitgepaktBytes < 1024 * 1024, 'te veel uitgepakt: ' + s.uitgepaktBytes);
  assert(s.gelezenBytes < grootte / 2, 'te veel gelezen: ' + s.gelezenBytes);
  geenGeheim(r);
});

test('csv: puntkomma, komma, tab, bladnaam', async function () {
  var r = await lees('puntkomma.csv');
  assert.strictEqual(r.soort, 'csv');
  assert.deepStrictEqual(r.bladen, [{ naam: 'puntkomma', kolommen: ['BSN', 'Naam', 'Adres'] }]);
  assert.deepStrictEqual((await lees('komma.csv')).bladen[0].kolommen, ['bsn', 'naam', 'adres']);
  assert.deepStrictEqual((await lees('tab.csv')).bladen[0].kolommen, ['a', 'b', 'c']);
  geenGeheim(r);
});

test('csv: aanhalingstekens, regeleinde in kop, dubbele quotes', async function () {
  var r = await lees('quotes.csv');
  assert.deepStrictEqual(r.bladen[0].kolommen, ['Naam', 'Adres; straat', 'Kop met\nregeleinde', 'Zeg "hoi"']);
  geenGeheim(r);
});

test('csv: BOM, windows-1252, lege beginregels', async function () {
  assert.deepStrictEqual((await lees('bom.csv')).bladen[0].kolommen, ['Café', 'Straße']);
  assert.deepStrictEqual((await lees('latin1.csv')).bladen[0].kolommen, ['Gemeente', 'Woonplaats', 'Café']);
  assert.deepStrictEqual((await lees('leeg-begin.csv')).bladen[0].kolommen, ['Kolom1', 'Kolom2']);
});

test('csv: waarschuwingen (getallen, dubbel, > 500 kolommen)', async function () {
  assert(heeft(await lees('getallen.csv'), 'alleen uit getallen'));
  assert(heeft(await lees('dubbel.csv'), 'vaker voorkomen'));
  var r = await lees('breed.csv');
  assert.strictEqual(r.bladen[0].kolommen.length, 500);
  assert(heeft(r, 'meer dan 500'));
});

test('csv: leest alleen het begin van een groot bestand', async function () {
  var r = await lees('grote.csv');
  assert.deepStrictEqual(r.bladen[0].kolommen, ['Kop1', 'Kop2']);
  assert(L._statistiek.gelezenBytes <= 65536, 'meer dan 64 KB gelezen: ' + L._statistiek.gelezenBytes);
  geenGeheim(r);
});

test('csv: leeg bestand', async function () { await fout('niet-leeg.csv', 'leeg'); });

test('fouten: xls, wachtwoord, kapot, extensie', async function () {
  await fout('oud.xls', '.xlsx of .csv');
  await fout('versleuteld.xlsx', 'wachtwoord');
  await fout('kapot.xlsx', 'geen geldig bestand');
  await fout('tekst.xlsx', 'geen geldig bestand');
  await fout('afgekapt.xlsx', 'geen geldig bestand');
  await fout('document.pdf', 'niet ondersteund');
});

test('fouten: geen bestand / zonder naam', async function () {
  try { await L.leesKoppen(null); assert.fail(); } catch (e) { assert(/geen geldig bestand/.test(e.message)); }
  try { await L.leesKoppen(new Blob(['a'])); assert.fail(); } catch (e) { assert(/geen geldig bestand/.test(e.message)); }
});

test('API-vorm', function () {
  assert.deepStrictEqual(L.ondersteund, ['.xlsx', '.csv']);
  assert.strictEqual(typeof L.leesKoppen, 'function');
});

(async function () {
  var mislukt = 0;
  for (var i = 0; i < tests.length; i++) {
    try { await tests[i][1](); console.log('ok   ' + tests[i][0]); }
    catch (e) { mislukt++; console.log('FOUT ' + tests[i][0] + '\n     ' + (e && e.stack || e)); }
  }
  console.log(mislukt ? mislukt + ' test(s) mislukt' : 'Alle ' + tests.length + ' tests geslaagd');
  process.exit(mislukt ? 1 : 0);
})();
