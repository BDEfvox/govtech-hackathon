// De zes voorbeelden (#voorbeeld=...) zoals de demo ze laadt, met kolomherkenning: niveau en aantal eisen staan vast.
// Met de Kantoor-voorbeelddata geladen: die mag geen niveau of aantal veranderen.
// GGD-HN sluit aan op contracten/regels/selecteer.py (SEAL-2, 62 eisen).
global.CS = {}; global.window = global;
['regels', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau',
  'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'indeling', 'kantoor-voorbeeld', 'eisenrapport', 'schermen-a']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
var verwacht = { zaaksysteem: [3, 72], ministerie: [3, 70], forensisch: [3, 63], bag: [2, 68], standaardsoftware: [2, 62], hent: [3, 71] };
is('zes voorbeelden', CS.casussen.length === 6);
Object.keys(verwacht).forEach(function (id) {
  var st = {};
  var geladen = CS.laadVoorbeeld(st, id);
  CS.indeling.zorgVoorGroepen(st);
  var s = CS.eisenRapport.selectie(st);
  is(id + ': SEAL ' + verwacht[id][0] + ' en ' + verwacht[id][1] + ' eisen (nu ' + s.niveau.eis + ' en ' + s.eisen.length + ')', geladen && s.niveau.eis === verwacht[id][0] && s.eisen.length === verwacht[id][1]);
});
// Ander niveau kiezen: verplichte onderbouwing en naam; eisenselectie volgt het gekozen niveau; wettelijk-altijd-eisen blijven.
var tn = CS.tenderNiveau, vorig;
var zs = {}; CS.laadVoorbeeld(zs, 'zaaksysteem'); CS.indeling.zorgVoorGroepen(zs);
var basis = CS.eisenRapport.selectie(zs);
is('zonder keuze: voorgesteld is gekozen', !basis.niveau.afwijkt && basis.niveau.voorgesteld === 3);
is('keuze zonder onderbouwing geweigerd', !tn.kies(zs, 2, '', 'A. Jansen').ok && !zs.niveauKeuze);
is('keuze met 19 tekens geweigerd', !tn.kies(zs, 2, '1234567890123456789', 'A. Jansen').ok);
is('keuze zonder naam geweigerd', !tn.kies(zs, 2, 'Geen BSN in dit zaaksysteem, wij bewaren dat zelf', '').ok);
is('zelfde als voorstel geweigerd', !tn.kies(zs, 3, 'Geen BSN in dit zaaksysteem, wij bewaren dat zelf', 'A. Jansen').ok);
is('keuze met onderbouwing en naam aanvaard', tn.kies(zs, 2, 'Geen BSN in dit zaaksysteem, wij bewaren dat zelf', 'A. Jansen').ok);
var ander = CS.eisenRapport.selectie(zs);
is('selectie gebruikt gekozen niveau 2', ander.niveau.eis === 2 && ander.niveau.voorgesteld === 3 && ander.niveau.afwijkt && ander.eisen.length < basis.eisen.length);
var wet = basis.eisen.filter(function (e) { return e.wettelijk; }).map(function (e) { return e.id; });
is('wettelijk-altijd-eisen blijven (' + wet.length + ')', wet.length > 0 && wet.every(function (id) { return ander.eisen.some(function (e) { return e.id === id; }); }));
var rap = CS.eisenRapport.html(zs, false);
is('rapport toont voorgesteld, gekozen, onderbouwing en wie', /Voorgesteld niveau: SEAL-3/.test(rap) && /Gekozen niveau: SEAL-2/.test(rap) && rap.indexOf('wij bewaren dat zelf') >= 0 && rap.indexOf('A. Jansen') >= 0);
is('Word toont de keuze', rap && CS.eisenRapport.docxBytes(zs)[0] === 0x50 && /Gekozen niveau/.test(CS.eisenRapport.html(zs, true)));
is('niveaublok toont knop en keuze', /Ander niveau kiezen/.test(tn.html(zs)) && /Gekozen niveau: SEAL-2/.test(tn.html(zs)));
is('csv toont onderbouwing', /ONDERBOUWING/.test(CS.selectie.exportCsv(ander.ruw, { onderbouwing: tn.keuzeTekst(zs) })) && /Voorgesteld niveau: SEAL-3/.test(tn.keuzeTekst(zs)));
tn.wisKeuze(zs);
is('terug naar voorstel', CS.eisenRapport.selectie(zs).niveau.eis === 3);
// Vloer SEAL-2: geen niveau en geen reden in het rapport zegt dat een eis 'geldt tot en met SEAL-0 of SEAL-1'.
is('vloer 2: geen voorbeeld onder SEAL-2, geen reden "tot en met SEAL-0/1"', CS.casussen.every(function (c) {
  var st = {}; CS.laadVoorbeeld(st, c.id); CS.indeling.zorgVoorGroepen(st);
  var s = CS.eisenRapport.selectie(st);
  return s.niveau.eis >= 2 && s.alleAfvallers.every(function (a) { return !/tot en met SEAL-[01]\b/.test(a.reden || ''); });
}));
// Voorbeeldlink na een oefenronde: een eis weghalen als 'fout in het systeem' blijft bewaard onder dezelfde sleutel;
// apWis (zoals app.js doet bij #voorbeeld=) zet het voorbeeld terug op 72.
(function () {
  var opslag = {}; global.localStorage = { getItem: function (k) { return k in opslag ? opslag[k] : null; }, setItem: function (k, v) { opslag[k] = String(v); } };
  var a = {}; CS.laadVoorbeeld(a, 'zaaksysteem'); CS.indeling.zorgVoorGroepen(a);
  var e = CS.eisenRapport.selectie(a).eisen[0];
  var weg = CS.eisenRapport.weghalen(a, e.id, 'systeem', 'Oefenronde Kantoor', 'Test');
  var b = {}; CS.laadVoorbeeld(b, 'zaaksysteem'); CS.indeling.zorgVoorGroepen(b);
  var zonderWis = CS.eisenRapport.selectie(b).eisen.length;
  var c = {}; CS.laadVoorbeeld(c, 'zaaksysteem'); CS.indeling.zorgVoorGroepen(c); CS.eisenRapport.apWis(c);
  var d = {}; CS.laadVoorbeeld(d, 'zaaksysteem'); CS.indeling.zorgVoorGroepen(d);
  is('voorbeeldlink na oefenronde: zonder wissen 71, met apWis weer 72 (ook bij opnieuw laden)', weg.ok && zonderWis === 71 && CS.eisenRapport.selectie(c).eisen.length === 72 && CS.eisenRapport.selectie(d).eisen.length === 72);
  delete global.localStorage;
})();
if (fout) { console.log(fout + ' test(s) MISLUKT'); process.exit(1); } else console.log('alle tests geslaagd');
