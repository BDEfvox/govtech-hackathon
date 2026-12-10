// Een aftekening geldt voor de tekst zoals die in het contract komt, met ingevulde waarden (js/aftekenen.js).
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'contractopmaak', 'eisenrapport', 'aftekenen', 'open-plekken']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var FX = require('./fixtures/meetbaar-testdata.json');
var P = CS.openPlekken, R = CS.eisenRapport, AF = CS.aftekenen, T = CS.tenderNiveau;
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
function staat(naam) { return { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: naam }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }], openPlekken: { keuzes: { leveringsmodel: 'saas' } } }; }
function eis(st, id) { return R.selectie(st).eisen.filter(function (e) { return e.id === id; })[0]; }
function lid(st, id) { var s = R.selectie(st); return eis(st, id).tekst.map(function (p, i) { return P.vul(eis(st, id), i, p, st, s.niveau, R.vulIn); }).join(' '); }
function af(st, id) { return AF.status(st, eis(st, id)).ok; }
function niveau(st, n) { T.wisKeuze(st); T.kies(st, n, 'Onderbouwing voor deze test, lang genoeg om te tellen.', 'Tester'); return R.selectie(st).niveau.eis === n; }
globalThis.fetch = function () { return Promise.resolve({ ok: true, status: 200, text: function () { return Promise.resolve(JSON.stringify(FX)); } }); };

(async function () {
  var st = staat('Aftekenen en waarden');
  AF.inloggen(st, 'Mr. J. de Vries');
  await P.start(st);
  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'akkoord' });
  is('aftekenen met ingevulde waarde', AF.aftekenen(st, 'beschikbaarheid').ok && af(st, 'beschikbaarheid') && lid(st, 'beschikbaarheid').indexOf('97,3%') >= 0);
  // Rechtstreeks in de state, zodat vervalAftekeningen niet meehelpt: de sleutel zelf moet dit zien.
  var oo = st.openPlekken.oordelen['voorstel:beschikbaarheid'], oud = oo.status;
  oo.status = 'andere-waarde'; oo.waarde = '96,1%';
  is('andere waarde: niet meer afgetekend', !af(st, 'beschikbaarheid') && !AF.klaar(st));
  oo.status = oud; oo.waarde = '97,3%';
  is('zelfde tekst terug: weer geldig', af(st, 'beschikbaarheid'));
  var run = st.openPlekken.run; delete st.openPlekken.run;
  is('opnieuw zoeken (waarde weg): niet meer afgetekend', !af(st, 'beschikbaarheid'));
  st.openPlekken.run = run;
  oo.status = 'andere-waarde'; oo.waarde = '3 uur';
  AF.aftekenen(st, 'beschikbaarheid');
  oo.waarde = '5 uur';
  is('andere waarde in de bijlage: niet meer afgetekend', !af(st, 'beschikbaarheid'));

  var st2 = staat('Aftekenen en niveau');
  AF.inloggen(st2, 'Mr. J. de Vries');
  is('niveau 3 gezet', niveau(st2, 3));
  var drie = lid(st2, 'beschikbaarheid'), ruw = JSON.stringify(eis(st2, 'beschikbaarheid').tekst);
  AF.aftekenen(st2, 'beschikbaarheid');
  is('niveau 4 gezet', niveau(st2, 4));
  is('standaardwaarde verandert, ruwe tekst niet', lid(st2, 'beschikbaarheid') !== drie && JSON.stringify(eis(st2, 'beschikbaarheid').tekst) === ruw);
  is('SEAL-3 naar SEAL-4: niet meer afgetekend', !af(st2, 'beschikbaarheid') && AF.status(st2, eis(st2, 'beschikbaarheid')).vervallen);

  var st3 = staat('Aftekenen en herladen');
  AF.inloggen(st3, 'Mr. J. de Vries');
  var vast = R.selectie(st3).eisen.filter(function (e) { return !/\[(INVULLEN|CONTROLEREN)|\{\{/.test(e.tekst.join(' ')); })[0];
  AF.aftekenen(st3, vast.id);
  AF.aftekenenAlle(st3, true);
  var terug = JSON.parse(JSON.stringify(st3)); delete terug.eisAanpassingen;
  is('eis zonder open plekken blijft na herladen afgetekend', af(terug, vast.id));
  is('alles blijft na herladen afgetekend', AF.klaar(terug));

  // Na een oordeel tekent het scherm ook het aftekenpaneel en de downloads opnieuw (met een nagemaakt element).
  var st4 = staat('Aftekenen en hertekenen'), vakken = {};
  ['.op-vak', '.er-rapportvak', '.er-aftekenvak', '.er-downloadvak'].forEach(function (k) { vakken[k] = { innerHTML: '', querySelectorAll: function () { return []; } }; });
  R.koppel({ addEventListener: function () {}, querySelector: function (k) { return vakken[k] || null; } }, st4, { state: st4, bewaar: function () {} });
  AF.inloggen(st4, 'Mr. J. de Vries');
  await P.start(st4);
  AF.aftekenenAlle(st4, true);
  vakken['.er-aftekenvak'].innerHTML = vakken['.er-downloadvak'].innerHTML = 'oud';
  await P.oordeel(st4, 'voorstel:beschikbaarheid', { oordeel: 'akkoord' });
  is('na een oordeel: aftekenpaneel opnieuw getekend', vakken['.er-aftekenvak'].innerHTML.indexOf('Nog ') >= 0 && vakken['.er-aftekenvak'].innerHTML.indexOf('U kunt de tender downloaden') < 0);
  is('na een oordeel: downloads weer op slot', vakken['.er-downloadvak'].innerHTML.indexOf('aft-slot') >= 0);

  console.log(fout ? fout + ' MISLUKT' : 'alle tests geslaagd');
  process.exit(fout ? 1 : 0);
})();
