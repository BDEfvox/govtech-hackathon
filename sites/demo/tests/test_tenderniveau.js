// SEAL-niveau voor de tender uit de matrix K x D (js/tenderniveau.js).
global.CS = {};
require('../js/matrix-regels.js'); require('../js/matrix.js'); var tn = require('../js/tenderniveau.js');
var fout = 0;
function is(naam, a, b) { if (a === b) console.log('ok   ' + naam); else { fout++; console.log('MIS  ' + naam + ': ' + a + ' != ' + b); } }
var zaak = { aankoop: { tender: 'ict-zaak' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }, { naam: 'zaaknummer' }] };
is('zaaksysteem met BSN: SEAL 3', tn.voorstel(zaak).eis, 3);
is('zaaksysteem zonder BSN: SEAL 2', tn.voorstel({ aankoop: { tender: 'ict-zaak' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'zaaknummer' }] }).eis, 2);
is('catering openbaar: ondergrens 2', tn.voorstel({ aankoop: { tender: 'fac-catering' }, groepen: { openbaar: {} }, kolommen: [] }).eis, 2);
is('staatsgeheim: SEAL 4', tn.voorstel({ aankoop: { tender: 'fac-catering' }, groepen: { staatsgeheim: {} }, kolommen: [] }).eis, 4);
is('html noemt niveau', /SEAL-niveau voor deze tender: 3/.test(tn.html(zaak)), true);
// Derde laag V (vervangbaarheid): antwoord kan alleen verhogen; V3 = minstens SEAL-3, V4 = streef 4.
function zonder(v) { return tn.voorstel({ aankoop: { tender: 'ict-zaak', vAntwoord: v }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'zaaknummer' }] }); }
is('V onbekend: zaaksysteem zonder BSN blijft 2', zonder(0).eis, 2);
is('V1 verlaagt niet', zonder(1).eis, 2);
is('V3: SEAL 3', zonder(3).eis, 3);
is('V3: V in uitkomst', zonder(3).V, 3);
is('V4: streef 4', zonder(4).streef, 4);
is('V4: bepalend V', zonder(4).bepalend, 'V');
if (fout) { console.log(fout + ' test(s) mislukt'); process.exit(1); } else console.log('alle tests geslaagd');
