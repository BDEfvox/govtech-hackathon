// Workflowstap 7 (aanpassen met reden) en de regel van stap 5 (SEAL-eis wint van functionele eis) in js/eisenrapport.js.
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'kantoor-voorbeeld', 'eisenrapport']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
var ER = CS.eisenRapport;
function nieuw() { return { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: 'Test ' + Math.random() }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }] }; }
var st = nieuw(), s0 = ER.selectie(st), n0 = s0.eisen.length;
var seal = s0.eisen.filter(function (e) { return ER.volgtUitSeal(e, s0.niveau.eis); })[0];
var vrij = s0.eisen.filter(function (e) { return !ER.volgtUitSeal(e, s0.niveau.eis); })[0];
is('er zijn SEAL-eisen en vrije eisen', !!seal && !!vrij);
// reden verplicht
is('weghalen zonder soort mislukt', !ER.weghalen(st, vrij.id, '', 'x').ok);
is('weghalen zonder toelichting mislukt', !ER.weghalen(st, vrij.id, 'tender', '  ').ok);
is('toevoegen zonder tekst mislukt', !ER.toevoegen(st, '', 'tender', 'x').ok);
is('toevoegen zonder toelichting mislukt', !ER.toevoegen(st, 'Een eis', 'tender', '').ok);
is('niets veranderd na mislukte pogingen', ER.selectie(st).eisen.length === n0);
// stap 5
var r = ER.weghalen(st, seal.id, 'tender', 'Past niet');
is('SEAL-eis niet weg met "Alleen voor deze tender"', !r.ok && /SEAL-/.test(r.fout));
is('SEAL-eis wel weg met "Fout in het systeem"', ER.weghalen(st, seal.id, 'systeem', 'Eis klopt niet voor dit niveau', 'Jansen').ok);
is('vrije eis weg met "tender"', ER.weghalen(st, vrij.id, 'tender', 'Doen wij zelf').ok);
is('dubbel weghalen mislukt', !ER.weghalen(st, vrij.id, 'tender', 'nog eens').ok);
var t1 = ER.toevoegen(st, 'De leverancier levert elk kwartaal een rapportage.', 'tender', 'Gewenst door afdeling');
is('toevoegen lukt', t1.ok);
var s1 = ER.selectie(st);
is('aantal eisen: -2 +1', s1.eisen.length === n0 - 1);
is('weggehaalde eisen staan in de afvallers met reden', s1.alleAfvallers.some(function (a) { return a.id === vrij.id && /Doen wij zelf/.test(a.reden); }));
is('geselecteerde eis ontbreekt in gekozen', !s1.ruw.gekozen.some(function (g) { return g.id === vrij.id; }) && s1.ruw.gekozen.some(function (g) { return /extra-1/.test(g.id); }));
// rapport
var h = ER.html(st, false);
is('rapport: hoofdstuk Aanpassingen met reden', h.indexOf('Aanpassingen met reden') >= 0);
is('rapport: leeg veld wie wordt ambtenaar', /Door: ambtenaar/.test(h));
is('rapport: ingevulde naam staat erin', h.indexOf('Jansen') >= 0);
is('rapport: voorstel voor het Kantoor apart', h.indexOf('Voorstel voor het Kantoor (concept)') >= 0);
is('rapport: Kantoor-voorstel bevat alleen systeemfout', (function () { var d = h.split('Voorstel voor het Kantoor (concept)')[1]; return d.indexOf(seal.titel) >= 0 && d.indexOf(vrij.titel) < 0; })());
// Kantoor: concept, met voorbeelddata (js/kantoor-voorbeeld.js). Status bij het voorstel; eerdere besluiten alleen op het scherm.
is('rapport: Kantoor-voorbeeld gelabeld als voorbeeld', h.indexOf(CS.kantoorVoorbeeld.LABEL) >= 0 && h.indexOf('in behandeling') >= 0);
is('rapport (print): geen verzonnen besluiten', h.indexOf('Zo beslist het Kantoor') < 0);
is('scherm: verzonnen besluiten uitklapbaar en niet in print', /<details class="print-verberg"><summary>Zo beslist het Kantoor/.test(ER.html(st, false, { knoppen: true })));
is('Word-html: geen verzonnen besluiten', ER.html(st, true).indexOf('Zo beslist het Kantoor') < 0);
is('zonder systeemvoorstel geen Kantoor-blok', ER.html(nieuw(), false, { knoppen: true }).indexOf(CS.kantoorVoorbeeld.LABEL) < 0);
is('rapport zonder knoppen bevat geen Weghalen-knop', h.indexOf('data-actie="er-weg"') < 0);
is('weggehaald staat in de afvallerslijst', h.indexOf('Weggehaald door de organisatie') >= 0);
var hk = ER.html(st, false, { knoppen: true });
is('scherm: knoppen Wijzig en Verwijder per eis en Eis toevoegen', hk.indexOf('>Wijzig<') >= 0 && hk.indexOf('>Verwijder<') >= 0 && hk.indexOf('Eis verwijderen') >= 0 && hk.indexOf('Eis toevoegen') >= 0);
is('scherm: SEAL-regel kort bij de knop', hk.indexOf('wint van een functionele eis') >= 0);
is('Word-html bevat geen knoppen', ER.html(st, true).indexOf('<button') < 0 && ER.html(st, true).indexOf('De leverancier levert elk kwartaal') >= 0);
is('Word-bestand is een zip', (function () { var b = ER.docxBytes(st); return b && b[0] === 0x50 && b[1] === 0x4b; })());
var csv = CS.selectie.exportCsv(s1.ruw), json = CS.selectie.exportJson(s1.ruw);
is('CSV bevat weggehaalde eis en toegevoegde eis', csv.indexOf('Doen wij zelf') >= 0 && csv.indexOf('extra-1') >= 0);
is('JSON bevat Kantoor-voorstel', json.indexOf('Voorstel voor het Kantoor') >= 0);
// bewaren en terugzetten
delete st.eisAanpassingen;
is('bewaard en teruggelezen (zelfde tender)', ER.aanpassingen(st).weg.length === 2 && ER.aanpassingen(st).toegevoegd.length === 1);
is('terugzetten', ER.terugzetten(st, vrij.id) && ER.selectie(st).eisen.length === n0);
is('andere tender krijgt geen aanpassingen', ER.aanpassingen(nieuw()).weg.length === 0);
// Wijzigen en opnemen uit "Misschien relevant" (wens Octavian 10 dec).
(function () {
  var t = nieuw(), s1 = ER.selectie(t), e1 = s1.eisen[3];
  is('wijzigen zonder reden mislukt', !ER.wijzigen(t, e1.id, 'Nieuwe tekst.', '', '', '').ok);
  is('wijzigen met reden lukt', ER.wijzigen(t, e1.id, 'Lid een.\nLid twee.', 'tender', 'Bij deze tender korter.', 'Test').ok);
  var e2 = ER.selectie(t).eisen.filter(function (x) { return x.id === e1.id; })[0];
  is('gewijzigde tekst heeft 2 leden en staat als aangepast', e2 && e2.tekst.length === 2 && !!e2.aangepast);
  var mr = ER.misschienRelevant(t, ER.selectie(t));
  is('misschien relevant heeft kandidaten', mr.length > 0);
  var n1 = ER.selectie(t).eisen.length;
  is('opnemen lukt', ER.opnemen(t, mr[0].id).ok);
  is('opgenomen eis staat in het contract', ER.selectie(t).eisen.length === n1 + 1);
  is('terugzetten haalt opgenomen eis weg', ER.terugzetten(t, mr[0].id) && ER.selectie(t).eisen.length === n1);
})();
console.log(fout ? 'MISLUKT: ' + fout : 'Alles ok');
process.exit(fout ? 1 : 0);
