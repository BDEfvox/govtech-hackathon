// Tenderspecifieke eisen (js/tenderspecifiek.js): verzoek en sleutel, volgorde, besluiten, exports, aftekenen, opname en fouten.
// De fixture is testdata (mock: true), geen uitvoer van een taalmodel.
global.CS = {}; global.window = global;
['regels', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau',
  'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'contractopmaak', 'indeling', 'tenderspecifiek-opnames', 'tenderspecifiek', 'eisenrapport', 'aftekenen', 'app', 'schermen-a', 'sjabloon-teksten', 'sjabloon', 'schermen-b']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var fixture = require('./fixtures/tenderspecifiek.json');
var TS = CS.tenderspecifiek, ER = CS.eisenRapport, AF = CS.aftekenen;
var fout = 0;
// Zonder draaiende app: die gooit anders antwoorden weg die niet bij haar eigen state horen.
CS.app.state = null;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MISLUKT  ' + naam); } }
function voorbeeld(id) { var st = CS.nieuweState(); CS.laadVoorbeeld(st, id || 'zaaksysteem'); CS.indeling.zorgVoorGroepen(st);
  // Lege aanpassingen (apWis bestaat op main niet meer); daarna bewaren zodat oude localStorage niet terugkomt.
  st.eisAanpassingen = { weg: [], toegevoegd: [], gewijzigd: [], opgenomen: [], afgetekend: {}, log: [] }; ER.apBewaar(st); return st; }
var verzoeken = [];
function stub(status, data) {
  global.fetch = function (url, o) {
    verzoeken.push({ url: url, body: JSON.parse(o.body), headers: o.headers });
    if (status === 0) return Promise.reject(new TypeError('netwerk weg'));
    return Promise.resolve({ ok: status === 200, status: status, json: function () { return Promise.resolve(JSON.parse(JSON.stringify(data))); } });
  };
}
function gedownload(st) {
  var t = Buffer.from(ER.docxBytes(st, 'motivering')).toString('utf8');
  var s = ER.selectie(st);
  return { word: t, schoon: Buffer.from(ER.docxBytes(st, 'schoon')).toString('utf8'), csv: CS.selectie.exportCsv(s.ruw, {}), json: CS.selectie.exportJson(s.ruw, {}) };
}

(async function () {
  is('elk voorbeeld heeft een contexttekst van 3 tot 6 zinnen die met "Voorbeeld:" begint', CS.casussen.every(function (c) {
    var n = String(c.richtlijnen).split(/[.!?](\s|$)/).filter(function (z) { return z && z.trim(); }).length;
    return /^Voorbeeld: /.test(c.richtlijnen) && n >= 3 && n <= 6;
  }));
  is('elk voorbeeld vindt in een schone sessie zijn opname, die niet verouderd is', CS.casussen.every(function (c) {
    var x = voorbeeld(c.id);
    return TS.toonOpname(x).ok && x.tenderspecifiek.uitkomst.eisen.length > 0 && !TS.verouderd(x) && TS.voorstellen(x).length === CS.tsOpnames[c.id].uitkomst.eisen.length;
  }));
  var st = voorbeeld();
  is('voorbeeld laden vult de context en onthoudt de casus', st.aankoop.richtlijnen === CS.casussen[0].richtlijnen && st.casus === 'zaaksysteem');
  var body = TS.invoer(st).body, vast = ER.selectie(st);
  is('verzoek volgens contract', body.tendersoort === 'ict-zaak' && body.niveau.eis === 3 && body.niveau.streef === 4 && body.max === 5 && body.organisatie === 'Gemeente Den Haag' &&
    body.gekozen.length === vast.eisen.length && body.context.length >= 20 && body.tendersoortLabel.length > 0);
  var k = TS.sleutel(st);
  var anders = function (wijzig) { var x = voorbeeld(); wijzig(x); return TS.sleutel(x); };
  is('sleutel is stabiel', k && k === TS.sleutel(voorbeeld()));
  is('sleutel verandert bij andere context', k !== anders(function (x) { x.aankoop.richtlijnen += ' En nog iets.'; }));
  is('sleutel verandert bij ander niveau', k !== anders(function (x) { CS.tenderNiveau.kies(x, 2, 'Geen BSN in dit zaaksysteem, wij bewaren dat zelf', 'A. Jansen'); }));
  is('sleutel verandert bij andere soort tender', k !== anders(function (x) { x.aankoop.tender = 'ict-saas'; }));
  is('sleutel verandert bij andere gekozen eisen', k !== anders(function (x) {
    var s0 = ER.selectie(x), vrij = s0.eisen.filter(function (e) { return !ER.volgtUitSeal(e, s0.niveau.eis); })[0];
    ER.weghalen(x, vrij.id, 'tender', 'Past niet bij deze opdracht');
  }));
  is('sleutel verandert bij andere organisatie', k !== anders(function (x) { x.aankoop.organisatie = voorbeeld('ministerie').aankoop.organisatie; }));
  var eigen = function (tekst) { return anders(function (x) { x.aankoop.tender = 'anders'; x.aankoop.tenderAnders = tekst; }); };
  is('sleutel verandert bij ander onderwerp', eigen('Drones') !== eigen('Catering'));
  is('zelf toegevoegde eisen (extra-N) gaan niet naar de API', k === anders(function (x) { ER.toevoegen(x, 'Extra eis', 'tender', 'reden'); }));
  is('sleutel negeert de volgorde van de ids', TS.sleutelVan(body) === TS.sleutelVan(Object.assign({}, body, { gekozen: body.gekozen.slice().reverse() })));

  stub(200, fixture);
  var leeg = voorbeeld(); leeg.aankoop.richtlijnen = 'te kort';
  TS.naScherm('aankoop', 'indeling', leeg);
  is('geen verzoek zonder context', TS.start(leeg) === null && verzoeken.length === 0 && /vul bij Uitbesteding context in/.test(TS.vakHtml(leeg)));
  var zonder = voorbeeld(); zonder.kolommen = [];
  is('geen verzoek zonder gegevens', TS.start(zonder) === null && verzoeken.length === 0);

  var p = TS.start(st);
  is('status "worden opgesteld" zolang het loopt', /Tenderspecifieke eisen worden opgesteld/.test(TS.statusHtml(st)));
  TS.naScherm('indeling', 'resultaat', st);
  is('geen tweede verzoek terwijl het loopt', verzoeken.length === 1);
  await p;
  is('verzoek naar de live API, zonder sleutel in de kop', verzoeken[0].url === 'https://ons-systeem.goals-app.workers.dev/api/tenderspecifiek' && Object.keys(verzoeken[0].headers).join() === 'Content-Type');
  is('uitkomst in de state', st.tenderspecifiek.bron === 'live' && st.tenderspecifiek.sleutel === k && st.tenderspecifiek.uitkomst.eisen.length === 4);
  TS.naScherm('indeling', 'resultaat', st);
  is('geen nieuw verzoek als er een uitkomst is', verzoeken.length === 1);
  is('na opslaan en herladen blijft alles staan', (function () {
    var opslag = {}; global.sessionStorage = { getItem: function (x) { return opslag[x] || null; }, setItem: function (x, v) { opslag[x] = v; }, removeItem: function () {} };
    CS.app.state = st; CS.app.bewaar();
    var ruw = JSON.parse(opslag['cs-wizard']).state;
    CS.app.state = null; delete global.sessionStorage;
    var basis = CS.nieuweState();
    return !!ruw.tenderspecifiek && 'tenderspecifiek' in basis && 'casus' in basis && 'richtlijnen' in basis.aankoop && 'scope' in basis.aankoop && ruw.aankoop.richtlijnen === st.aankoop.richtlijnen;
  })());

  var rij = TS.volgorde(TS.voorstellen(st)).map(function (r) { return r.id; }).join();
  is('volgorde: gevlagd eerst, dan oplopend op kans (' + rij + ')', rij === 'ts-3,ts-2,ts-4,ts-1');
  var vak = TS.vakHtml(st);
  is('kaarten: Metis-kans, vlaglabels, vinkje, niet opgenomen, verbruik, testbalk', /Metis: 72%/.test(vak) && /Controleer: mogelijk een maas/.test(vak) && /Metis gaf geen oordeel/.test(vak) &&
    /letterlijk gecontroleerd/.test(vak) && /Niet opgenomen \(1\)/.test(vak) && /testmodel/.test(vak) && /Testdata \(mock\)/.test(vak) && /Dit zijn voorstellen: u beslist\./.test(vak));
  is('uitvoer van het model is ontsnapt en alleen http(s) wordt een link', vak.indexOf('<script>') < 0 && vak.indexOf('javascript:') < 0);
  is('rapport op het scherm heeft het kopje en "4 voorstellen niet beoordeeld"', ER.html(st, false, { knoppen: true }).indexOf('id="ts-vak"') > 0 && /4 voorstellen niet beoordeeld/.test(ER.html(st, false)));
  var d0 = gedownload(st);
  is('open voorstellen staan niet in rapport, Word, CSV of JSON', ER.html(st, false).indexOf('TESTDATA') < 0 && d0.word.indexOf('TESTDATA') < 0 && d0.schoon.indexOf('TESTDATA') < 0 &&
    d0.csv.indexOf('TESTDATA') < 0 && d0.json.indexOf('TESTDATA') < 0 && /voorstellen niet beoordeeld/.test(d0.word) && !/voorstellen niet beoordeeld/.test(d0.schoon));
  // Basis zonder tenderspecifieke eisen: aantal vaste eisen van dit voorbeeld (hangt van de database af, niet hard vastzetten).
  var nVast = ER.selectie(st, { zonderTs: true }).eisen.length;
  var n0 = AF.overzicht(st).totaal;
  is('open voorstellen hoeven niet afgetekend', n0 === nVast);

  var docId = TS.voorstellen(st)[0].docId;
  is('aannemen', TS.aannemen(st, 'ts-1').ok && st.tenderspecifiek.besluiten['ts-1'].status === 'aangenomen' && /^ts-[0-9a-f]{6}-1$/.test(docId));
  is('leeg wijzigen geweigerd', !TS.wijzigen(st, 'ts-2', '  \n ').ok);
  is('verwijderen met reden', TS.verwijderen(st, 'ts-3', 'doet de archivaris').ok && st.tenderspecifiek.besluiten['ts-3'].reden === 'doet de archivaris');
  is('verwijderen zonder reden mag', TS.verwijderen(st, 'ts-4').ok);
  is('terugdraaien zet op open', TS.terug(st, 'ts-4').ok && st.tenderspecifiek.besluiten['ts-4'].status === 'open' && TS.openAantal(st) === 2);
  var d1 = gedownload(st), h1 = ER.html(st, false);
  is('alleen de aangenomen eis in het rapport, onder het kopje, met bron, citaat en Metis-kans', /<h3>Tenderspecifieke eisen<\/h3>/.test(h1) && h1.indexOf('TESTDATA koppeling') > 0 &&
    h1.indexOf('testcitaat uit de bron') > 0 && h1.indexOf('Testbron, paragraaf 1') > 0 && /Metis-kans:<\/strong> 91%/.test(h1) && h1.indexOf('TESTDATA melden') < 0 && h1.indexOf('TESTDATA archivering') < 0);
  is('aangenomen eis in Word, CSV en JSON', ['word', 'schoon', 'csv', 'json'].every(function (x) { return d1[x].indexOf('TESTDATA koppeling') >= 0 && d1[x].indexOf('TESTDATA melden') < 0 && d1[x].indexOf('TESTDATA archivering') < 0; }));
  is('CSV en Word met motivering noemen bron, citaat en Metis-kans', /testcitaat uit de bron/.test(d1.csv) && /91%/.test(d1.csv) && /testcitaat uit de bron/.test(d1.word) && /91%/.test(d1.word));
  var nDb = (CS.eisendatabase && CS.eisendatabase.eisen ? CS.eisendatabase.eisen.length : null);
  var mB = /bibliotheek van (\d+) vallen/.exec(h1), mD = /De database heeft (\d+) eisen/.exec(h1);
  is('aantallen: bibliotheek blijft gelijk aan de database, plus 1 tenderspecifiek', !!mB && !!mD && mB[1] === mD[1] && (nDb == null || Number(mB[1]) === nDb) && /1 tenderspecifiek/.test(h1));
  is('vaste invoer verandert niet door aannemen', !TS.verouderd(st) && TS.invoer(st).body.gekozen.every(function (id) { return !/^ts-/.test(id); }));
  is('aangenomen artikel heeft geen knoppen Wijzig of Verwijder van de vaste eisen', ER.html(st, false, { knoppen: true }).indexOf('id="er-r-' + docId) < 0);

  var kort1 = ER.kortRapportHtml(st);
  is('kort rapport: aangenomen eis met herkomst, niet de open of verwijderde, met regel over open voorstellen', kort1.indexOf('TESTDATA koppeling') > 0 &&
    /voorstel van een taalmodel, aangenomen; testdata \(mock\)/.test(kort1) && kort1.indexOf('TESTDATA melden') < 0 && kort1.indexOf('TESTDATA archivering') < 0 && /2 voorstellen niet beoordeeld/.test(kort1));
  var pr = ER.printHtml(st);
  is('printen zonder aftekening laat de tenderspecifieke eis weg en zegt dat', pr.indexOf('<article') === 0 && pr.indexOf('TESTDATA koppeling') < 0 && pr.indexOf('id="r-art-' + docId) < 0 &&
    /Niet in deze afdruk: 1 tenderspecifieke eis zonder aftekening/.test(pr));

  AF.inloggen(st, 'Mr. J. de Vries');
  var o1 = AF.overzicht(st);
  is('aangenomen eis moet apart afgetekend worden', o1.totaal === nVast + 1 && o1.open.some(function (e) { return e.id === docId; }));
  ER.selectie(st).eisen.forEach(function (e) { if (e.id !== docId) AF.aftekenen(st, e.id); });
  is('zonder die aftekening niet klaar voor download', !AF.klaar(st));
  is('met aftekening klaar', AF.aftekenen(st, docId).ok && AF.klaar(st));
  is('na aftekening print het gewone rapport, met de eis', ER.printHtml(st) === '' && ER.html(st, false).indexOf('TESTDATA koppeling') > 0);
  var e1 = TS.voorstellen(st)[0].e;
  var origineel = [e1.tekst, e1.meetwaarde && 'Meetwaarde: ' + e1.meetwaarde, e1.bewijs && 'Bewijs: ' + String(e1.bewijs).replace(/[.\s]+$/, '') + '.' + (e1.moment ? ' Moment: ' + e1.moment + '.' : '')].filter(Boolean).join('\n');
  var nLog = ER.aanpassingen(st).log.length;
  is('opslaan zonder wijziging laat de aftekening staan', TS.wijzigen(st, 'ts-1', origineel).ok && AF.klaar(st) && ER.aanpassingen(st).log.length === nLog);
  is('wijzigen laat de aftekening vervallen', TS.wijzigen(st, 'ts-1', 'De leverancier koppelt met BRP en Suwinet.').ok && !AF.klaar(st));
  var vak2 = TS.vakHtml(st);
  is('label "gewijzigd door u" met uitleg over de Metis-kans', /gewijzigd door u/.test(vak2) && /de Metis-kans gold voor de oorspronkelijke tekst/.test(vak2));
  is('gewijzigde tekst in het rapport', ER.html(st, false).indexOf('koppelt met BRP en Suwinet') > 0);
  is('log noemt aannemen en verwijderen', ER.wijzigingslog(st).some(function (x) { return x.wat === 'Voorstel aangenomen'; }) && ER.wijzigingslog(st).some(function (x) { return x.wat === 'Voorstel verwijderd'; }));

  st.aankoop.richtlijnen += ' Ook koppelen met de WOZ.';
  is('verouderd na andere invoer, met knop', TS.verouderd(st) && /Uw invoer is gewijzigd sinds deze eisen zijn opgesteld/.test(TS.vakHtml(st)) && /Opnieuw opstellen/.test(TS.vakHtml(st)));
  is('verouderde uitkomst start niet vanzelf opnieuw', TS.start(st) === null && verzoeken.length === 1);
  AF.aftekenen(st, docId);
  var voor = ER.aanpassingen(st).log.length, herstart = TS.start(st, { opnieuw: true });
  var knoppen = TS.vakHtml(st).match(/data-actie="ts-(aannemen|terug|wijzig|verwijder)"[^>]*>/g) || [];
  is('tijdens opnieuw opstellen zijn de knoppen van de voorstellen uit', knoppen.length > 0 && knoppen.every(function (x) { return / disabled>$/.test(x); }));
  await herstart;
  var gelogd = ER.aanpassingen(st).log.slice(voor);
  is('opnieuw opstellen logt wat vervalt', gelogd.some(function (x) { return x.actie === 'aftekening vervallen' && x.eisId === docId; }) && gelogd.some(function (x) { return x.actie === 'Besluit vervallen'; }));
  is('na het antwoord zijn de knoppen weer aan', !/ disabled>/.test(TS.vakHtml(st)));
  is('opnieuw opstellen vervangt uitkomst en besluiten', verzoeken.length === 2 && !TS.verouderd(st) && TS.openAantal(st) === 4 && AF.overzicht(st).totaal === nVast);

  // Fouten en opname.
  TS._reset(); delete CS.tsOpnames.zaaksysteem;
  stub(503, { fout: 'GreenPT is niet ingesteld', code: 'geen-sleutel' });
  var f = voorbeeld(); await TS.start(f);
  is('503: eerlijke melding met knop, geen uitkomst', /Live AI niet bereikbaar: GreenPT is niet ingesteld/.test(TS.vakHtml(f)) && /Opnieuw proberen/.test(TS.statusHtml(f)) && !f.tenderspecifiek);
  f.stap = 'resultaat';
  var boven = TS.statusHtml(f), bijKopje = TS.vakHtml(f);
  is('resultaat: foutmelding één keer, bij het kopje; bovenaan één regel met link', !/Live AI niet bereikbaar/.test(boven) && !/ts-opnieuw/.test(boven) && /data-actie="ts-naar"/.test(boven) &&
    (boven.match(/<p/g) || []).length === 1 && bijKopje.split('Live AI niet bereikbaar').length === 2);
  f.stap = 'indeling';
  is('op Niveau (zonder kopje) staat de hele melding bovenaan', /Live AI niet bereikbaar/.test(TS.statusHtml(f)));
  is('zonder opname geen opnameknop', !/Toon opname/.test(TS.vakHtml(f)));
  var n1 = verzoeken.length; TS.naScherm('indeling', 'resultaat', f);
  is('na een fout niet vanzelf opnieuw', verzoeken.length === n1);
  TS._reset(); stub(0); var g = voorbeeld(); await TS.start(g);
  is('netwerkfout', /Live AI niet bereikbaar: geen verbinding/.test(TS.vakHtml(g)));
  TS._reset(); stub(502, null); var g2 = voorbeeld(); await TS.start(g2);
  is('502 zonder bericht', /Live AI niet bereikbaar: de online dienst of het taalmodel gaf een fout \(502\)/.test(TS.vakHtml(g2)));

  CS.tsOpnames.zaaksysteem = { opgenomen: '2026-12-10T09:00:00Z', invoer: TS.invoer(voorbeeld()).body, uitkomst: Object.assign({}, fixture, { mock: false }) };
  is('opnameknop bij een voorbeeld met opname', /Toon opname van 10 december 2026/.test(TS.vakHtml(g2)));
  is('opname tonen met duidelijke balk', TS.toonOpname(g2).ok && /Opname van een eerdere live run \(10 december 2026\) voor dit voorbeeld; geen live run\./.test(TS.vakHtml(g2)) && !TS.verouderd(g2) && g2.tenderspecifiek.bron === 'opname');
  TS.aannemen(g2, 'ts-1');
  is('document zegt dat de eis uit een opname komt', /uit een opname van een eerdere live run/.test(ER.html(g2, false)));
  TS._reset(); stub(429, { fout: 'Te veel aanvragen. Probeer het over 5 minuten opnieuw.', code: 'te_veel_verzoeken' });
  var l = voorbeeld(); await TS.start(l);
  is('429: eerlijke melding, met de opname als terugval', /te veel verzoeken: Te veel aanvragen/.test(TS.vakHtml(l)) && /Toon opname van 10 december 2026/.test(TS.vakHtml(l)) && TS.toonOpname(l).ok);

  TS._reset(); stub(200, { eisen: [null, 'x', { id: '__proto__', titel: 'Heel', tekst: 'Een eis.', stappen: [null], metis: { vragen: [null] } }, { id: '__proto__', titel: 'Tweede', tekst: 'Nog een.', metis: null }], afgevallen: [null] });
  var kap = voorbeeld(); await TS.start(kap);
  is('kapot antwoord: scherm en rapport vallen niet, eigen unieke ids', (function () {
    try {
      var ids = TS.voorstellen(kap).map(function (r) { return r.id; }).join();
      TS.aannemen(kap, 'ts-1');
      TS.vakHtml(kap); TS.statusHtml(kap); ER.html(kap, false, { knoppen: true }); ER.kortRapportHtml(kap); ER.printHtml(kap); gedownload(kap);
      return ids === 'ts-1,ts-2' && TS.openAantal(kap) === 1;
    } catch (x) { console.log(x); return false; }
  })());

  delete CS.tsOpnames.ministerie;
  var m = voorbeeld('ministerie');
  is('geen opname voor een ander voorbeeld', TS.opnameVan(m) === null);

  // Een ander voorbeeld laden terwijl een verzoek loopt: het antwoord hoort er niet meer bij.
  TS._reset(); stub(200, fixture);
  var w = voorbeeld(), loopt = TS.start(w); CS.laadVoorbeeld(w, 'ministerie'); await loopt;
  is('antwoord voor een vorige tender wordt weggegooid', !w.tenderspecifiek);

  global.location = { search: '?api=http%3A%2F%2F127.0.0.1%3A9999%2F' };
  is('?api= kiest een ander adres', TS.apiAdres() === 'http://127.0.0.1:9999');
  is('alleen https of de eigen machine als adres', ['javascript:alert(1)', 'http://evil.example', 'http://localhost.evil.example', 'http://localhost:1@evil.example'].every(function (a) {
    global.location = { search: '?api=' + encodeURIComponent(a) };
    return TS.apiAdres() === 'https://ons-systeem.goals-app.workers.dev';
  }));
  global.location = { search: '?api=https%3A%2F%2Fander.example' };
  TS._reset(); stub(200, Object.assign({}, fixture, { mock: false }));
  var ad = voorbeeld(); await TS.start(ad); TS.aannemen(ad, 'ts-1');
  delete global.location;
  ad.stap = 'resultaat';
  var balk = 'Antwoord van een ander adres: https://ander.example';
  is('ander adres: balk op het scherm en in de herkomst', ad.tenderspecifiek.api === 'https://ander.example' && TS.statusHtml(ad).indexOf(balk) >= 0 && TS.vakHtml(ad).indexOf(balk) >= 0 &&
    ER.html(ad, false).indexOf(balk) >= 0 && gedownload(ad).csv.indexOf(balk) >= 0);

  var r = voorbeeld(); r.stap = 'resultaat';
  var scherm = CS.schermen.filter(function (x) { return x.id === 'resultaat'; })[0].render(r);
  var nKnop = (scherm.match(/data-actie="download" data-niveau=/g) || []).length;
  is('bij de sjablonen per perceel staat dat tenderspecifieke eisen in het hoofdcontract staan', nKnop > 0 && scherm.split('Tenderspecifieke eisen staan in het hoofdcontract.').length - 1 === nKnop);

  console.log(fout ? fout + ' MISLUKT' : 'alle tests geslaagd');
  process.exit(fout ? 1 : 0);
})().catch(function (e) { console.log(e); process.exit(1); });
