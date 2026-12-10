// Downloads: slot tot de aftekening (ook bij "log" in de tendernaam), CSV zonder formules, Wijzig met de sjabloontekst.
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'eisenrapport', 'aftekenen']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
var ER = CS.eisenRapport;
var st = { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: 'Security Operations Center en logmonitoring, Catalogus en invullen' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }] };

var lijst = ER.downloads(st), blok = ER.blok(st);
function opSlot(i) { return new RegExp('data-actie="er-dl" data-i="' + i + '" aria-disabled="true"').test(blok); }
var VRIJ = ['invullen', 'invullen-csv', 'wijzigingslog', 'wijzigingslog-csv'];
is('knoppen: alleen invulpunten en log zijn vrij', lijst.every(function (x, i) { return opSlot(i) === (VRIJ.indexOf(x.id) < 0); }));

// Klikken: een geblokkeerde download toont de foutregel en maakt geen bestand.
var klik, melding = { textContent: '', hidden: true }, gemaakt = 0;
global.claude = { use: function () { gemaakt++; return { then: function () {} }; } };
ER.koppel({ addEventListener: function (soort, f) { if (soort === 'click') klik = f; }, querySelector: function (q) { return q === '.er-dl-fout' ? melding : null; } }, st, null);
function klikOp(id) {
  var i = lijst.map(function (x) { return x.id; }).indexOf(id), voor = gemaakt;
  var knop = { getAttribute: function (n) { return n === 'data-actie' ? 'er-dl' : String(i); }, closest: function (q) { return q === '[data-actie^="er-"]' ? knop : null; } };
  klik({ target: knop, preventDefault: function () {} });
  return gemaakt > voor;
}
is('Word-download geblokkeerd zolang niet is afgetekend', !klikOp('schoon') && !klikOp('motivering') && !klikOp('rapport') && !melding.hidden && /niet afgetekend/.test(melding.textContent));
is('invulpunten en log wel te downloaden', VRIJ.every(klikOp));

var csv = CS.selectie.exportCsv({ gekozen: [{ id: '=1+1', titel: '+31', reden: '@som', bron: '-2', opmerking: '\tx' }], afvallers: [] });
is('eisenset-CSV: geen cel begint als formule', csv.indexOf("'=1+1") >= 0 && csv.indexOf("'+31") >= 0 && csv.indexOf("'@som") >= 0 && csv.indexOf("'-2") >= 0 && csv.indexOf("'\tx") >= 0);
var e = ER.selectie(st).eisen[0];
ER.wijzigen(st, e.id, 'Andere tekst', 'tender', '=HYPERLINK("http://example.org";"klik") als toelichting', '@iemand');
var log = ER.downloads(st).filter(function (x) { return x.id === 'wijzigingslog-csv'; })[0].tekst;
is('wijzigingslog-CSV: geen cel begint als formule', log.indexOf("'@iemand") >= 0 && !/(^|;|\n)"?[=@]/.test(log));

var metPlek = ER.selectie(st).eisen.filter(function (x) { return x.tekst.join('').indexOf('{{opdrachtgever}}') >= 0 && !x.aangepast; })[0];
var scherm = ER.html(st, false, { knoppen: true }), vanaf = scherm.indexOf('id="er-r-' + metPlek.id + '-tekst" rows');
is('Wijzig vult de sjabloontekst, niet de ingevulde tekst', vanaf > 0 && scherm.slice(vanaf, scherm.indexOf('</textarea>', vanaf)).indexOf('{{opdrachtgever}}') >= 0);

console.log(fout ? fout + ' MISLUKT' : 'alle tests geslaagd');
process.exit(fout ? 1 : 0);
