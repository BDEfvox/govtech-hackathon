// Keuzelijst in de demo: alleen inkoop met gegevens of ICT (besluit Octavian 10 dec 2026).
global.CS = {};
['tendersoorten', 'alleen-ict', 'casussen'].forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MIS  ' + naam); } }
var ids = CS.tendersoorten.map(function (t) { return t.id; });
is('volledige lijst blijft bewaard (107)', CS.tendersoortenAlle.length === 107);
is('geen schoonmaak, catering, groen of bouw', ['fac-schoonmaak', 'fac-catering', 'fys-groen', 'fys-bouw', 'inh-interim', 'prov-ov'].every(function (i) { return ids.indexOf(i) < 0; }));
is('alle ICT-soorten blijven', CS.tendersoortenAlle.filter(function (t) { return /^ict-/.test(t.id); }).every(function (t) { return ids.indexOf(t.id) >= 0; }));
is('inhuur ICT, salaris, WOZ, camera blijven', ['inh-ict', 'inh-salaris', 'fys-woz', 'vei-camera', 'prov-gis'].every(function (i) { return ids.indexOf(i) >= 0; }));
is('elk voorbeeld staat in de lijst', CS.casussen.every(function (c) { return ids.indexOf(c.tender) >= 0; }));
console.log(ids.length + ' van 107 soorten in de keuzelijst');
if (fout) { console.log(fout + ' test(s) mislukt'); process.exit(1); } else console.log('alle tests geslaagd');
