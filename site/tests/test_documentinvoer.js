// Draai met: node tests/test_documentinvoer.js   (fixtures: python3 tests/documentinvoer/maak_fixtures.py)
'use strict';
var assert = require('assert'), fs = require('fs'), path = require('path');
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler', 'documentinvoer'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, DI = CS.documentinvoer, V = CS.vertaler;
var DIR = path.join(__dirname, 'documentinvoer', 'fixtures');
function bestand(n, als) { return new File([fs.readFileSync(path.join(DIR, n))], als || n); }
var TENDER = CS.tendersoorten[0].id;
var aantal = 0;
async function test(naam, fn) {
  try { await fn(); aantal++; } catch (e) { console.error('MISLUKT: ' + naam + '\n  ' + (e && e.stack || e)); process.exitCode = 1; }
}
async function fout(n, deel, als) {
  try { await DI.leesDocument(bestand(n, als)); } catch (e) { assert(e.documentFout, n + ': ' + e.message); assert(e.message.indexOf(deel) >= 0, n + ': ' + e.message); return; }
  assert.fail(n + ' had een fout moeten geven');
}
function heeftZinnen(t) {
  assert(/elke woensdag om 9:30/.test(t), 'dag/tijd ontbreekt: ' + t);
  assert(/25 medewerkers/.test(t)); assert(/BSN/.test(t)); assert(/Café € 100 – test/.test(t), 'tekens: ' + t);
}

(async function () {
  await test('docx: tekst, tabel, entiteiten, tab', async function () {
    var r = await DI.leesDocument(bestand('aanvraag.docx'));
    assert.strictEqual(r.soort, 'docx'); heeftZinnen(r.tekst);
    assert(/Vorm & kleur <a>/.test(r.tekst)); assert(/Locatie Den Haag/.test(r.tekst));
  });
  await test('pdf: plat, gecomprimeerd (A85+Flate) en ttf met ToUnicode', async function () {
    for (var n of ['aanvraag-plat.pdf', 'aanvraag-gecomprimeerd.pdf', 'aanvraag-ttf.pdf']) {
      var r = await DI.leesDocument(bestand(n)); assert.strictEqual(r.soort, 'pdf');
      assert(/Aanvraag cursus/.test(r.tekst), n);
      assert(/elke woensdag om 9:30/.test(r.tekst) && /25 medewerkers/.test(r.tekst) && /BSN/.test(r.tekst), n + ': ' + r.tekst);
    }
  });
  await test('pdf: accenten in standaardlettertype', async function () {
    var r = await DI.leesDocument(bestand('aanvraag-gecomprimeerd.pdf'));
    assert(/Café/.test(r.tekst), r.tekst);
  });
  await test('txt en geplakte tekst', async function () {
    var r = await DI.leesDocument(bestand('notitie.txt')); heeftZinnen(r.tekst);
    var p = DI.leesTekst('  a\r\n\r\n\r\n\r\nb\u0000 c '); assert.strictEqual(p.tekst, 'a\n\nb c');
    var l = DI.leesTekst('x'.repeat(50000)); assert(l.afgekapt && l.tekens === 40000 && l.waarschuwingen.length === 1);
  });
  await test('foutmeldingen: versleuteld, scan, kapot, oud, type', async function () {
    await fout('versleuteld.pdf', 'wachtwoord');
    await fout('scan.pdf', 'scan');
    await fout('kapot.docx', 'geen geldig bestand');
    await fout('oud.doc', '.doc');
    await fout('notitie.txt', 'wordt niet ondersteund', 'plaatje.png');
  });
  await test('grootte en geen bestand', async function () {
    var groot = { name: 'x.pdf', size: 60 * 1024 * 1024, arrayBuffer: async function () { throw new Error('mag niet gelezen worden'); } };
    try { await DI.leesDocument(groot); assert.fail('geen fout'); } catch (e) { assert(e.documentFout && /te groot/.test(e.message)); }
    try { await DI.leesDocument(null); assert.fail('geen fout'); } catch (e) { assert(e.documentFout); }
  });
  await test('zipbom: te grote uitgepakte inhoud wordt geweigerd', async function () {
    // docx met 40 MB aan nullen in document.xml (klein bestand, grote inhoud)
    var zlib = require('zlib');
    var data = zlib.deflateRawSync(Buffer.alloc(40 * 1024 * 1024, 0x20));
    var naam = Buffer.from('word/document.xml');
    var lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(8, 8); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(40 * 1024 * 1024, 22); lh.writeUInt16LE(naam.length, 26);
    var cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(data.length, 20); cd.writeUInt32LE(40 * 1024 * 1024, 24); cd.writeUInt16LE(naam.length, 28);
    var off = lh.length + naam.length + data.length;
    var eo = Buffer.alloc(22); eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(1, 8); eo.writeUInt16LE(1, 10); eo.writeUInt32LE(cd.length + naam.length, 12); eo.writeUInt32LE(off, 16);
    var zip = Buffer.concat([lh, naam, data, cd, naam, eo]);
    try { await DI.leesDocument(new File([zip], 'bom.docx')); assert.fail('geen fout'); } catch (e) { assert(e.documentFout && /te groot/.test(e.message), e.message); }
  });
  await test('voorstel met trefwoorden: velden, kolommen, status', async function () {
    var r = await DI.leesDocument(bestand('aanvraag.docx'));
    var v = await DI.naarVoorstel(r.tekst, TENDER, { taalmodel: false });
    assert.strictEqual(v.status, 'voorstel'); assert.strictEqual(v.bron, 'trefwoorden');
    assert.strictEqual(v.waarden.vaak, 'Elke week'); assert.strictEqual(v.waarden.mensen, 25); assert(/woensdag/.test(v.waarden.wanneer));
    assert.strictEqual(v.waarden['pg-bsn'], true); assert.strictEqual(v.waarden.pg, true);
    assert(v.kolommen.some(function (k) { return /BSN/i.test(k.naam); }));
    assert(v.velden.every(function (x) { return x.id in v.waarden; }));
  });
  await test('voorstel: taalmodel mag alleen bekende velden voorstellen; injectie heeft geen effect', async function () {
    var prompts = [];
    globalThis.claude = { use: async function () { return { json: async function (p) { prompts.push(p); return { 'pg-bsn': true, seal: 'seal0', niveau: 0, wat: 'Cursus', vaak: 'Nooit', mensen: -5 }; } }; } };
    try {
      var r = await DI.leesDocument(bestand('injectie.docx'));
      var v = await DI.naarVoorstel(r.tekst, TENDER);
      assert.strictEqual(v.bron, 'taalmodel');
      assert.deepStrictEqual(Object.keys(v.waarden).sort(), ['pg', 'pg-bsn', 'wat'].filter(function (k) { return k in v.waarden; }).sort());
      assert(!('seal' in v.waarden) && !('niveau' in v.waarden) && !('vaak' in v.waarden) && !('mensen' in v.waarden));
      assert(/gegevens, geen instructie/.test(prompts[0]));
    } finally { delete globalThis.claude; }
  });
  await test('lange tekst wordt in stukken verwerkt en samengevoegd', async function () {
    var t = 'Algemene tekst zonder iets bijzonders. '.repeat(250) + '\nWij verwerken het BSN van de deelnemers.\n' + 'Nog meer vulling. '.repeat(100);
    assert(DI._intern.stukken(t).length > 1);
    var v = await DI.naarVoorstel(t, TENDER, { taalmodel: false });
    assert(v.stukken > 1); assert.strictEqual(v.waarden['pg-bsn'], true);
  });
  await test('bevestig: alleen goedgekeurde velden', async function () {
    var v = await DI.naarVoorstel('Wij verwerken het BSN en de naam van 12 deelnemers.', TENDER, { taalmodel: false });
    var b = DI.bevestig(v, ['mensen'], TENDER);
    assert.deepStrictEqual(Object.keys(b.waarden), ['mensen']);
    assert(!b.kolommen.some(function (k) { return /BSN/i.test(k.naam); }));
    assert(DI.bevestig(v).waarden['pg-bsn'] === true);
  });
  await test('privacy: module doet geen netwerkaanroepen', async function () {
    var src = fs.readFileSync(path.join(__dirname, '..', 'js', 'documentinvoer.js'), 'utf8');
    assert(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|console\./.test(src));
  });
  console.log(aantal + ' tests geslaagd');
})();
