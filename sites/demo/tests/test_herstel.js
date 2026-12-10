// Herladen: CS.app.bewaar() (sessionStorage, JSON) -> CS.herstelState. Wat de gebruiker koos komt terug,
// het SEAL-niveau blijft gelijk en kapotte waarden worden de standaardwaarde.
global.CS = {}; global.window = global;
var opslag = {};
global.sessionStorage = { getItem: function (k) { return k in opslag ? opslag[k] : null; }, setItem: function (k, v) { opslag[k] = String(v); }, removeItem: function (k) { delete opslag[k]; } };
['regels', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau',
  'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'indeling', 'eisenrapport', 'aftekenen', 'app', 'schermen-a']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
function gelijk(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function herlaad(state) {
  CS.app.state = state; CS.app.bewaar();
  var p = JSON.parse(opslag['cs-wizard']);
  return CS.herstelState(p.state);
}

// 1. Elk veld komt terug.
var st = CS.nieuweState();
st.stap = 'resultaat'; st.verst = 'resultaat';
Object.assign(st.aankoop, { naam: 'Proef', tender: 'anders', tenderAnders: 'Drones', cpv: '72000000 IT-diensten', kenmerken: ['a'],
  bScores: { B3: 4, B4: 2, B7: 5 }, vAntwoord: 3, kritikaliteitGekozen: true, kritikaliteit: 'kritiek' });
Object.assign(st, {
  casus: 'zaaksysteem', bron: 'computer', plakTekst: 'Naam\nBSN', snelRoute: true, tenderId: 't-123',
  niveauKeuze: { niveau: 2, reden: 'Een onderbouwing van genoeg tekens', wie: 'A. Jansen', datum: '2026-12-10' },
  jurist: { naam: 'J. de Vries', functie: 'jurist', rol: 'jurist', methode: 'demo-login', sinds: '2026-12-10T10:00:00Z' },
  splitsKeuze: 'buiten', splitsLog: { verpl: { k2: null }, buiten: ['k1'] }, buiten: { k1: true },
  tenderspecifiek: { sleutel: 'abc', bron: 'live', uitkomst: { eisen: [{ id: 'ts-1', titel: 'x' }] }, besluiten: { 'ts-1': { status: 'aangenomen' } } },
  openPlekken: { oordelen: { v1: { status: 'goedgekeurd', waarde: '4 uur' } }, keuzes: { leveringsmodel: 'saas' }, run: { afdruk: 'a', clausules: [], voorstellen: [] } }
});
var na = herlaad(JSON.parse(JSON.stringify(st)));
['naam', 'tender', 'tenderAnders', 'cpv', 'kenmerken', 'bScores', 'vAntwoord', 'kritikaliteitGekozen', 'kritikaliteit'].forEach(function (k) {
  is('aankoop.' + k, gelijk(na.aankoop[k], st.aankoop[k]));
});
Object.keys(st).filter(function (k) { return k !== 'aankoop'; }).forEach(function (k) { is(k, gelijk(na[k], st[k])); });

// 2. B-antwoorden en V verhogen het niveau; dat blijft na herladen gelijk.
function voorbeeld(id) { var s = CS.nieuweState(); CS.laadVoorbeeld(s, id); CS.indeling.zorgVoorGroepen(s); return s; }
function niveau(s) { var e = CS.tenderNiveau.effectief(s); return [e.niveau, e.voorgesteld, e.afwijkt, CS.tenderNiveau.voorstel(s).K]; }
[['B-antwoorden', { bScores: { B3: 5, B4: 5, B7: 5 } }], ['vervangbaarheid', { vAntwoord: 4 }]].forEach(function (g) {
  var hoger = false;
  CS.casussen.forEach(function (c) {
    var zonder = voorbeeld(c.id), met = voorbeeld(c.id);
    Object.assign(met.aankoop, g[1]);
    var v = niveau(met), z = niveau(zonder), w = CS.tenderNiveau.voorstel(met), wz = CS.tenderNiveau.voorstel(zonder);
    if (v[0] <= z[0] && v[3] <= z[3] && w.streef <= wz.streef) return;
    hoger = true;
    var n = herlaad(met);
    is(g[0] + ', ' + c.id + ': niveau, K en streef gelijk na herladen (' + v[0] + '/K' + v[3] + ', zonder ' + z[0] + '/K' + z[3] + ')', gelijk(niveau(n), v) && CS.tenderNiveau.voorstel(n).streef === w.streef);
  });
  is(g[0] + ': minstens een voorbeeld gaat omhoog', hoger);
});
var kz = voorbeeld('zaaksysteem');
is('ander niveau kiezen', CS.tenderNiveau.kies(kz, 2, 'Geen BSN in dit zaaksysteem, wij bewaren dat zelf', 'A. Jansen').ok);
var kn = herlaad(kz);
is('gekozen niveau blijft na herladen', CS.tenderNiveau.effectief(kn).afwijkt && gelijk(niveau(kn), niveau(kz)));

// 3. Kapotte waarden: standaardwaarde, geen crash.
var basis = CS.nieuweState();
[null, undefined, 'x', 7, []].forEach(function (r) { is('ruw ' + JSON.stringify(r), gelijk(CS.herstelState(r), basis)); });
var k = CS.herstelState({ aankoop: null, casus: 5, niveauKeuze: { niveau: '3', reden: 'x', wie: 'y' }, jurist: { naam: '' }, tenderspecifiek: [], openPlekken: [], snelRoute: 'ja', splitsKeuze: 'raar', splitsLog: 'x', buiten: [] });
is('kapotte velden: alles standaard', gelijk(k, basis));
var a = CS.herstelState({ aankoop: { naam: 3, kenmerken: 'x', bScores: 'x', vAntwoord: 'abc', kritikaliteitGekozen: 'ja' } }).aankoop;
is('kapotte aankoop: alles standaard', gelijk(a, basis.aankoop));
is('B-score buiten 1-5 valt weg', gelijk(CS.herstelState({ aankoop: { bScores: { B3: 9, B4: 2, x: 1 } } }).aankoop.bScores, { B4: 2 }));
is('niveauKeuze buiten 0-4 valt weg', !CS.herstelState({ niveauKeuze: { niveau: 9, reden: 'x', wie: 'y' } }).niveauKeuze);
is('tenderspecifiek zonder eisen wordt null', CS.herstelState({ tenderspecifiek: { uitkomst: {} } }).tenderspecifiek === null);
var o = CS.herstelState({ openPlekken: { oordelen: 'x', keuzes: [], run: { afdruk: 'x' } } }).openPlekken;
is('kapotte openPlekken opgeschoond', gelijk(o, {}));
try { CS.tenderNiveau.effectief(k); is('effectief op hersteld kapot', true); } catch (e) { is('effectief op hersteld kapot: ' + e.message, false); }
if (fout) { console.log(fout + ' test(s) MISLUKT'); process.exit(1); } else console.log('alle tests geslaagd');
