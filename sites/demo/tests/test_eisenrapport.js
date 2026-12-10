// Eisenset en rapport op de site van 9 december (js/eisenrapport.js): bron per eis, reden per afvaller, bijlagen, Word.
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'contractopmaak', 'eisenrapport']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MIS  ' + naam); } }
var st = { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: 'Nieuw zaaksysteem' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }] };
var s = CS.eisenRapport.selectie(st);
is('zaaksysteem Den Haag: SEAL 3', s.niveau.eis === 3);
is('gerichte set: niet alle 141 eisen', s.eisen.length > 0 && s.eisen.length < 141);
is('gekozen + afgevallen = 141', s.eisen.length + s.alleAfvallers.length === 141);
is('elke gekozen eis heeft een bron', s.eisen.every(function (e) { return String(e.bron).trim(); }));
is('elke afgevallen eis heeft een reden', s.alleAfvallers.every(function (a) { return String(a.reden || '').trim(); }));
var h = CS.eisenRapport.html(st, false);
['Bron:', 'Eisen uit de database die niet zijn gekozen', 'Verantwoording I.', 'Verantwoording II.', 'Verantwoording III.', 'Verantwoording IV.', 'Welke oplossingen passen', 'Gemeente Den Haag', 'Demo:'].forEach(function (t) {
  is('rapport bevat "' + t + '"', h.indexOf(t) >= 0);
});
is('Word-bestand is een zip', (function () { var b = CS.eisenRapport.docxBytes(st); return b && b[0] === 0x50 && b[1] === 0x4b; })());
is('huisstijl Den Haag', CS.eisenRapport.huisstijl(st).kleur === '238541' && CS.eisenRapport.huisstijl(st).font === 'Georgia' && CS.eisenRapport.huisstijl(st).fontKop === 'Arial');
// Huisstijl in de demo = officiele waarden met bron in database/huisstijlen.json.
var HSDB = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', '..', 'database', 'huisstijlen.json'), 'utf8'));
is('huisstijl gelijk aan database/huisstijlen.json (kleur, letter) met bron per waarde', Object.keys(HSDB).every(function (n) {
  var org = n === 'Rijksoverheid' ? 'Ministerie van BZK' : n, h = CS.eisenRapport.huisstijl({ aankoop: { organisatie: org, organisatieGroep: n === 'Rijksoverheid' ? 'ministerie' : 'gemeente' } }), d = HSDB[n];
  return h.naam === n && h.kleur === d.kleur && h.kleur2 === d.kleur2 && h.font === d.font && h.fontKop === d.font_kop && d.bron_per_waarde.kleur.bron && d.bron_per_waarde.font.bron && /^logos\/.+\.svg$/.test(d.logo) && d.bron_per_waarde.logo.url;
}));
var a = CS.eisenRapport.selectie(st), b = CS.eisenRapport.selectie(st);
is('deterministisch', JSON.stringify(a.ruw) === JSON.stringify(b.ruw));
is('zes casussen, waaronder Den Haag, een ministerie en Amsterdam', CS.casussen.length === 6 && CS.casussen.some(function (c) { return c.organisatieGroep === 'ministerie'; }) && CS.casussen.some(function (c) { return c.organisatie === 'Amsterdam'; }) && CS.casussen[0].organisatie === 'Den Haag');
// Knelpunten gebruikerstest 30 (K1, K2, K5) en huisstijlen van Zakelijk.
var schoon = { aankoop: { tender: 'fac-schoonmaak', organisatie: 'Rotterdam', organisatieGroep: 'gemeente' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'Naam' }] };
var ss = CS.eisenRapport.selectie(schoon);
is('schoonmaak: geen ICT-dienst', ss.geenIct === true);
is('schoonmaak: geen CLOUD Act, sleutelbeheer of percelen', !ss.eisen.some(function (e) { return /buitenlandse-bevelen|versleuteling|percelen|ict-exit/.test(e.id); }));
is('schoonmaak: wel AVG en algemene eisen', ss.eisen.some(function (e) { return e.id === 'verwerkersrelatie'; }) && ss.eisen.some(function (e) { return e.id === 'voorwerp'; }));
is('schoonmaak: gekozen + afgevallen = 141', ss.eisen.length + ss.alleAfvallers.length === 141);
is('schoonmaak: rapport zegt geen SEAL-niveau', CS.eisenRapport.html(schoon).indexOf('Geen SEAL-niveau nodig') >= 0);
is('schoonmaak met BSN is wel ICT-relevant', !CS.eisenRapport.selectie({ aankoop: schoon.aankoop, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'BSN' }] }).geenIct);
is('bron zonder interne bestandsnamen', h.indexOf('redteam') < 0 && h.indexOf('.md') < 0);
is('bron: eigen afleiding in gewone taal', CS.eisenRapport.bronTekst('redteam 9 dec 2026 (contracten-A, eisen.md); AVG art. 28') === 'AVG art. 28; eigen afleiding projectteam, december 2026');
is('huisstijl Rotterdam', CS.eisenRapport.huisstijl(schoon).naam === 'Rotterdam');
is('ministerie krijgt Rijksoverheid en ARBIT', (function () { var hs = CS.eisenRapport.huisstijl({ aankoop: { organisatie: 'Ministerie van Justitie en Veiligheid', organisatieGroep: 'ministerie' } }); return hs.naam === 'Rijksoverheid' && /ARBIT-2022/.test(hs.voorwaarden) && /Staat der Nederlanden/.test(hs.partij); })());
is('"Den haag gemeente" krijgt huisstijl Den Haag', CS.eisenRapport.huisstijl({ aankoop: { organisatie: 'Den haag gemeente', organisatieGroep: 'gemeente' } }).naam === 'Den Haag');
is('provincie krijgt voorvoegsel', CS.eisenRapport.opdrachtgever({ aankoop: { organisatie: 'Noord-Holland', organisatieGroep: 'provincie' } }) === 'Provincie Noord-Holland');
// Eisendatabase (PR 51) als bron: zelfde eisen, K/D gelijk aan de matrix, openbare bron per eis.
var dbIds = CS.eisendatabase.eisen.map(function (e) { return e.id; }).sort().join(',');
is('eisendatabase heeft dezelfde 141 eisen als de selectieregels', dbIds === CS.selectieregels.eisen.map(function (e) { return e.id; }).sort().join(','));
is('K en SEAL per tendersoort in database = matrix', CS.eisendatabase.tendersoorten.every(function (t) { var v = CS.matrix.voorstel({ tender: t.id, datasoorten: [] }); return v.K === t.k && v.eis === t.seal_eis; }));
is('elke gekozen eis heeft een openbare bron uit de database', s.eisen.every(function (e) { return CS.eisenRapport.bronnenVan(e.id, e.bron).some(function (b) { return !/eigen afleiding/.test(b.tekst); }); }));
is('rapport linkt naar bronnen', /<a href="https:\/\/[^"]+"[^>]*>AVG/.test(h));
is('Den Haag: partijzin uit de database', /artikel 10:3 Algemene wet bestuursrecht/.test(CS.eisenRapport.huisstijl(st).partij));
(function () {
  var fs = require('fs'), pad = require('path').join(__dirname, '..', '..', 'wizard', 'js', 'eisendatabase.js');
  if (fs.existsSync(pad)) is('sites/demo/js/eisendatabase.js gelijk aan sites/wizard/js/eisendatabase.js', fs.readFileSync(pad, 'utf8') === fs.readFileSync(require('path').join(__dirname, '..', 'js', 'eisendatabase.js'), 'utf8'));
})();
// Jury: twee voorbeelden op hetzelfde niveau met een andere set (BAG en GGD-HN, zoals contracten/casussen/ggd-hn.md).
var ggd = CS.eisenRapport.selectie({ aankoop: { tender: 'ict-werkplek', scope: 'standaardsoftware', organisatie: 'GGD Hollands Noorden' }, groepen: { persoonsgegevens: {} }, kolommen: [] });
var bag = CS.eisenRapport.selectie({ aankoop: { tender: 'ict-saas', organisatie: 'Purmerend', organisatieGroep: 'gemeente' }, groepen: { persoonsgegevens: {}, openbaar: {} }, kolommen: [] });
is('GGD-HN standaardsoftware: SEAL 2 en 62 eisen (gelijk aan selecteer.py)', ggd.niveau.eis === 2 && ggd.eisen.length === 62);
is('BAG en GGD-HN: zelfde niveau, andere set', bag.niveau.eis === 2 && bag.eisen.map(function (e) { return e.id; }).join() !== ggd.eisen.map(function (e) { return e.id; }).join());
// Contracttekst: geen open invulvelden {{...}} en contractbijlagen zonder nummer ervoor (vraag Octavian: "waar komt bijlage 4 vandaan").
var vol = CS.eisenRapport.html(st, true);
is('contracttekst zonder {{...}}', vol.indexOf('{{') < 0 && vol.indexOf('SEAL-3 (Technological Sovereignty)') >= 0);
is('contractbijlagen A-F niet genummerd', /class="r-eisen r-artikelen r-bijlagen"/.test(vol) && !/Artikel \d+: Bijlage A/.test(vol));

// Contractopmaak naar echte conceptovereenkomsten (TenderNed): Den Haag, Amsterdam, Rijk.
['Den Haag', 'Amsterdam', 'Rotterdam', 'Purmerend', 'Rijksoverheid'].forEach(function (n) {
  var o = CS.contractOpmaak.voor(n, { wie: 'Ministerie van BZK', kort: n, naam: 'X', datum: '1 januari 2027', kleur: '000000', kenmerk: 'K', niveauZin: 'z;', voorwaarden: 'v', demoRegel: 'd' });
  is('contractopmaak ' + n + ': voorblad, aanhef, ondertekening en TenderNed-bron', o && o.voor.length > 5 && o.na.length >= 2 && /tenderned\.nl/.test(o.bron.url) && o.voetregels.some(function (v) { return /Paraaf/.test(v); }));
});
is('geen opmaak voor onbekende organisatie', CS.contractOpmaak.voor('Onbekend', {}) === null);
is('kenmerk vast per tender', CS.contractOpmaak.kenmerk('Den Haag', 'X', 2026) === CS.contractOpmaak.kenmerk('Den Haag', 'X', 2026));
if (fout) { console.log(fout + ' test(s) mislukt'); process.exit(1); } else console.log('alle tests geslaagd');

// Zetspiegel van het Word-contract gelijk aan database/huisstijlen.json (gemeten in echte TenderNed-stukken).
(function () {
  var db = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', '..', 'database', 'huisstijlen.json'), 'utf8'));
  Object.keys(db).forEach(function (org) {
    var z = db[org].zetspiegel, src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'eisenrapport.js'), 'utf8');
    var m = JSON.parse(src.match(/var ZET = (\{.*\});/)[1])[org];
    if (!z || !m || m.grootte !== z.grootte_pt || m.regel !== z.regel_pt || m.na !== z.na_pt || m.marge.boven !== z.marge_cm.boven) { console.log('MISLUKT zetspiegel ' + org); process.exitCode = 1; }
  });
  console.log('zetspiegel gelijk aan database');
})();
