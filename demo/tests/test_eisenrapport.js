// Eisenset en rapport op de site van 9 december (js/eisenrapport.js): bron per eis, reden per afvaller, bijlagen, Word.
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'docx', 'eisenrapport']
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
['Bron:', 'Eisen die voor deze tender niet gelden', 'Bijlage A', 'Bijlage B', 'Bijlage C', 'Bijlage D', 'Welke oplossingen passen', 'Gemeente Den Haag', 'Demo:'].forEach(function (t) {
  is('rapport bevat "' + t + '"', h.indexOf(t) >= 0);
});
is('Word-bestand is een zip', (function () { var b = CS.eisenRapport.docxBytes(st); return b && b[0] === 0x50 && b[1] === 0x4b; })());
is('huisstijl Den Haag', CS.eisenRapport.huisstijl(st).kleur === '1160A0');
var a = CS.eisenRapport.selectie(st), b = CS.eisenRapport.selectie(st);
is('deterministisch', JSON.stringify(a.ruw) === JSON.stringify(b.ruw));
is('vijf casussen, waaronder Den Haag en Amsterdam', CS.casussen.length === 5 && CS.casussen.some(function (c) { return c.organisatie === 'Amsterdam'; }) && CS.casussen[0].organisatie === 'Den Haag');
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
if (fout) { console.log(fout + ' test(s) mislukt'); process.exit(1); } else console.log('alle tests geslaagd');
