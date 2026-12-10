// Eenvoudige site: scherm, afdruk en Word tonen dezelfde eisen; niveau nooit onder 2; verlagen alleen met reden via het Kantoor.
global.window = global;
['organisaties', 'tendersoorten', 'herkenning', 'matrix-regels', 'matrix', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'smart', 'docx', 'eenvoudig']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var T = CS.eenvoudig._test, fout = 0, ok = 0;
function is(w, tekst) { if (w) ok++; else { fout++; console.log('MISLUKT: ' + tekst); } }
function staat(x) { var s = { stap: 1, org: '', naam: '', richtlijnen: '', bestand: '', tender: '', tenderHand: false, gegevens: {}, gegevensHand: false, niveauOk: false, afwijking: null, weg: {}, toe: [], aftekenaar: 'A', functie: '' }; Object.keys(x).forEach(function (k) { s[k] = x[k]; }); T.S = s; }
function telLi(html) { var n = 0; html.split('<ol class="r-eisen">').slice(1).forEach(function (d) { var m = d.split('</ol>')[0].match(/<li>/g); n += m ? m.length : 0; }); return n; }

staat({ org: T.VOORBEELD.org, naam: T.VOORBEELD.naam, richtlijnen: T.VOORBEELD.richtlijnen });
is(T.tender() === 'ict-zaak', 'voorbeeld herkent zaaksysteem (' + T.tender() + ')');
is(T.gegevensIds().indexOf('identificatienummer') >= 0, 'BSN herkend');
var v = T.voorstel();
is(v && v.eis >= 2, 'voorstel minstens 2');
var n0 = T.eisenlijst().eisen.length;
is(telLi(T.rapportHtml(false)) === n0 && telLi(T.rapportHtml(true)) === n0, 'scherm, afdruk en Word: ' + n0 + ' eisen');
is(T.botsingen().length >= 1, 'Microsoft in richtlijnen geeft melding');

// Weghalen met reden: één minder, overal gelijk, ligt bij het Kantoor.
var l = T.eisenlijst(), weg = l.eisen.filter(function (e) { return !e.wettelijk; })[0];
T.S.weg[weg.id] = { reden: 'test', soort: 'tender' };
is(T.eisenlijst().eisen.length === n0 - 1, 'weghalen telt');
is(telLi(T.rapportHtml(true)) === n0 - 1, 'Word volgt weghalen');
is(T.bijKantoor().length === 1, 'weghalen ligt bij het Kantoor');
// Wettelijk verplichte eis kan niet weg.
var wet = l.eisen.filter(function (e) { return e.wettelijk; })[0];
if (wet) { T.S.weg[wet.id] = { reden: 'x', soort: 'tender' }; is(T.eisenlijst().eisen.length === n0 - 1, 'wettelijke eis blijft staan'); delete T.S.weg[wet.id]; }
// Toevoegen komt in afdruk en Word.
T.S.toe.push({ titel: 'Eigen eis', tekst: 'Doe iets', reden: 'nodig', soort: 'tender' });
is(telLi(T.rapportHtml(true)) === n0 && T.bijKantoor().length === 2, 'toegevoegde eis in Word en bij het Kantoor');

// Verlagen: eisen blijven van het voorstel tot het Kantoor beslist.
T.S.afwijking = { naar: 2, reden: 'test', soort: 'tender' };
is(T.niveau().eis === v.eis, 'verlaging geldt pas na het Kantoor');
is(T.bijKantoor().length === 3, 'verlaging ligt bij het Kantoor');
// Verhogen geldt direct.
T.S.afwijking = { naar: 4, reden: '', soort: 'tender' };
is(T.niveau().eis === 4, 'verhogen geldt direct');

// Catering: ondergrens 2.
staat({ org: 'Utrecht (gemeente)', richtlijnen: 'Catering en kantinediensten voor het stadhuis, lunch en koffie.' });
is(T.tender() === 'fac-catering', 'catering herkend (' + T.tender() + ')');
is(T.voorstel().eis === 2, 'catering op ondergrens 2');
// GGD met gezondheidsgegevens: minstens 3.
staat({ org: 'GGD', tender: 'soc-ggd', tenderHand: true, richtlijnen: 'Dossiers met medische gegevens van patienten.' });
is(T.voorstel().eis >= 3, 'GGD met gezondheid minstens 3');

console.log(ok + ' geslaagd, ' + fout + ' mislukt');
process.exit(fout ? 1 : 0);
