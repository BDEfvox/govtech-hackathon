// Aftekenen per eis door een jurist (js/aftekenen.js) en het wijzigingslog in js/eisenrapport.js.
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'eisenrapport', 'aftekenen']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
var ER = CS.eisenRapport, AF = CS.aftekenen;
var st = { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: 'Aftekentest ' + Math.random() }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }] };
var s = ER.selectie(st), e1 = s.eisen[0], e2 = s.eisen[1];
is('zonder aftekening niet klaar', !AF.klaar(st) && AF.overzicht(st).open.length === s.eisen.length);
is('aftekenen zonder login mislukt', !AF.aftekenen(st, e1.id).ok);
is('inloggen zonder naam mislukt', !AF.inloggen(st, ' ').ok);
is('inloggen lukt', AF.inloggen(st, 'Mr. J. de Vries', 'inkoopjurist').ok);
is('aftekenen één eis', AF.aftekenen(st, e1.id).ok && AF.status(st, e1).ok && AF.overzicht(st).klaar === 1);
is('eisHtml toont naam jurist', /Afgetekend door Mr\. J\. de Vries/.test(AF.eisHtml(st, e1)));
is('alles aftekenen zonder bevestiging mislukt', !AF.aftekenenAlle(st, false).ok);
is('alles aftekenen met bevestiging', AF.aftekenenAlle(st, true).ok && AF.klaar(st));
var ok = ER.wijzigen(st, e2.id, 'Nieuwe tekst lid 1\nLid 2', 'tender', 'Afspraak met afdeling');
var e2n = ER.selectie(st).eisen.filter(function (x) { return x.id === e2.id; })[0];
is('wijzigen laat aftekening vervallen', ok.ok && !AF.status(st, e2n).ok && !AF.klaar(st));
var log = ER.aanpassingen(st).log;
is('log bevat afgetekend, gewijzigd, vervallen', ['afgetekend', 'gewijzigd', 'aftekening vervallen'].every(function (a) { return log.some(function (x) { return x.actie === a; }); }));
is('wijziging door ingelogde jurist staat op naam', log.filter(function (x) { return x.actie === 'gewijzigd'; })[0].wie === 'Mr. J. de Vries');
is('opnieuw aftekenen maakt klaar', AF.aftekenen(st, e2.id).ok && AF.klaar(st));
var csv = AF.logCsv(st);
is('log-CSV heeft kop en status per eis', /^tijd;wie;rol;actie/.test(csv) && /afgetekend door/.test(csv));
ER.apLog(st, 'gewijzigd', '=cmd', '+1', '@SUM(A1)'); ER.apLog(st, 'gewijzigd', '-2', '\tx', '\rx');
var csv2 = AF.logCsv(st);
is('log-CSV: geen cel die als formule start', [";'=cmd;", ";'+1;", ";'@SUM(A1)", ";'-2;", ";'\tx;", ';"\'\rx"'].every(function (c) { return csv2.indexOf(c) >= 0; }));
var b = ER.blok(st);
is('blok toont kloof nu/straks', /Nu en straks/.test(b) && /loopholes/.test(b));
is('blok toont paneel en downloads', /Aftekenen door de jurist/.test(b) && /id="er-downloads"/.test(b));
is('intrekken van aftekening', AF.intrekken(st, e1.id).ok && !AF.status(st, e1).ok && ER.aanpassingen(st).log.some(function (x) { return x.actie === 'aftekening ingetrokken'; }));
is('paneel heeft geen knop om alles tegelijk af te tekenen', !/af-alles/.test(AF.paneelHtml(st)));
AF.uitloggen(st);
is('uitloggen', !st.jurist);
console.log(fout ? fout + ' MISLUKT' : 'alle tests geslaagd');
process.exit(fout ? 1 : 0);
