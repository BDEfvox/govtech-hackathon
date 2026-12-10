// De ambtenaar kan K (kritikaliteit) onder "Uitgangspunten aanpassen" verhogen, nooit verlagen.
global.CS = {}; global.window = global;
['regels', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau',
  'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'indeling', 'kantoor-voorbeeld', 'eisenrapport', 'schermen-a', 'app']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var tn = CS.tenderNiveau, fout = 0;
function is(naam, a, b) { if (a === b) console.log('ok   ' + naam); else { fout++; console.log('MIS  ' + naam + ': ' + a + ' != ' + b); } }
function zaak(k) { return { aankoop: { tender: 'ict-zaak', kVerhoging: k }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'zaaknummer' }] }; }

var basis = tn.voorstel(zaak(null));
is('tabel ict-zaak: K2 D2 SEAL-2', [basis.K, basis.D, basis.eis].join(), '2,2,2');
var drie = tn.voorstel(zaak(3));
is('K3: SEAL-3', drie.eis, 3);
is('K3: K en tabel-K', [drie.K, drie.kTabel, drie.kVerhoogd].join(), '3,2,true');
is('K3: K bepaalt', drie.bepalend, 'K');
is('K3: reden', drie.redenen.indexOf('K-AMBTENAAR: de ambtenaar verhoogde K van K2 naar K3 ("Tot een dag").') >= 0, true);
var vier = tn.voorstel(zaak(4));
is('K4: eis 3', vier.eis, 3);
is('K4: streef 4', vier.streef, 4);
[1, 2].forEach(function (k) {
  is('K' + k + ' (niet hoger dan de tabel) verandert niets', JSON.stringify(tn.voorstel(zaak(k))), JSON.stringify(basis));
});
is('html noemt de verhoging', tn.html(zaak(3)).indexOf('Uw tender: kritikaliteit K3 (door u verhoogd; de soort tender geeft K2) en gegevens D2.') >= 0, true);
is('html zonder verhoging', tn.html(zaak(null)).indexOf('door u verhoogd'), -1);

// De eisenselectie en het rapport volgen het nieuwe niveau.
var voor = CS.eisenRapport.selectie(zaak(null)), na = CS.eisenRapport.selectie(zaak(3));
is('selectie op SEAL-3', na.niveau.eis, 3);
is('selectie verandert', na.eisen.map(function (e) { return e.id; }).join() !== voor.eisen.map(function (e) { return e.id; }).join(), true);
is('rapport krijgt de reden', na.niveau.uitleg.join(' ').indexOf('U hebt de kritikaliteit verhoogd van K2 naar K3') >= 0, true);
is('rapport (Waarom dit niveau) noemt de reden', /Waarom dit niveau<\/h2><ul>.*?kritikaliteit verhoogd van K2 naar K3.*?<\/ul>/.test(CS.eisenRapport.html(zaak(3))), true);

// Andere soort of voorbeeld: alleen een verhoging boven de nieuwe tabel-K blijft.
var s = zaak(3); tn.zorgKVerhoging(s); is('verhoging boven de tabel blijft', s.aankoop.kVerhoging, 3);
s = zaak(2); tn.zorgKVerhoging(s); is('verhoging gelijk aan de tabel vervalt', s.aankoop.kVerhoging, null);
s = zaak(4); s.aankoop.tender = 'fac-catering'; tn.zorgKVerhoging(s); is('naar inkoop zonder ICT: keuze vervalt', s.aankoop.kVerhoging, null);
var vb = {}; CS.laadVoorbeeld(vb, 'zaaksysteem');
var k = tn.voorstel(vb).kTabel;
vb.aankoop.kVerhoging = k; CS.laadVoorbeeld(vb, 'zaaksysteem');
is('voorbeeld opnieuw laden wist een te lage keuze', vb.aankoop.kVerhoging, null);
is('nieuwe state heeft het veld', CS.nieuweState().aankoop.kVerhoging, null);
// Bewaren en herstellen (sessie): een geldig getal blijft, iets anders wordt null.
[[3, 3], [7, null], ['3', null]].forEach(function (p) {
  global.sessionStorage = { getItem: function () { return JSON.stringify({ versie: 2, state: { aankoop: { tender: 'ict-zaak', kVerhoging: p[0] } } }); } };
  CS.app.state = CS.nieuweState();
  try { CS.app.start(); } catch (e) { /* zonder DOM; de state is dan al hersteld */ }
  is('herstellen van ' + JSON.stringify(p[0]), CS.app.state.aankoop.kVerhoging, p[1]);
});
if (fout) { console.log(fout + ' test(s) mislukt'); process.exit(1); } else console.log('alle tests geslaagd');
