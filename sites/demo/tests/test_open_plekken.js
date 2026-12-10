// Open plekken invullen uit bronnen (js/open-plekken.js). Alle serverantwoorden zijn gestubd; zie fixtures/meetbaar-testdata.json (testdata).
global.CS = {};
['tendersoorten', 'organisaties', 'casussen', 'matrix-regels', 'matrix', 'tenderniveau', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'eisendatabase', 'docx', 'contractopmaak', 'eisenrapport', 'open-plekken-opname', 'open-plekken']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var FX = require('./fixtures/meetbaar-testdata.json');
var P = CS.openPlekken, R = CS.eisenRapport;
var fout = 0;
function is(naam, ok) { if (ok) console.log('ok   ' + naam); else { fout++; console.log('MIS  ' + naam); } }
function staat() { return { aankoop: { tender: 'ict-zaak', organisatie: 'Den Haag', organisatieGroep: 'gemeente', naam: 'Nieuw zaaksysteem' }, groepen: { persoonsgegevens: {} }, kolommen: [{ naam: 'bsn' }], openPlekken: { keuzes: { leveringsmodel: 'saas' } } }; }
var verzoeken = [];
function antwoord(status, body) { return Promise.resolve({ ok: status < 300, status: status, text: function () { return Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body)); } }); }
function stubGoed() { globalThis.fetch = function (url, o) { verzoeken.push({ url: url, body: o.body ? JSON.parse(o.body) : null, headers: o.headers }); return antwoord(200, JSON.parse(JSON.stringify(FX))); }; }
function tekst(st) { return R.html(st, true); }
function artikel(h, id) { var a = h.indexOf('id="r-art-' + id + '"'), b = h.indexOf('<div class="r-artikel"', a + 1); return h.slice(a, b < 0 ? undefined : b); }
function docx(st) { return Buffer.from(R.docxBytes(st, 'schoon')).toString('utf8'); }
function zonderDatum(h) { return h.replace(/\d{1,2} [a-z]+ 20\d\d/g, 'D'); }

(async function () {
  is('fixture is als testdata gemarkeerd', /^TESTDATA/.test(FX._testdata));
  var st = staat(), CSOP = CS.openPlekken;
  CS.openPlekken = null; var zonderModule = zonderDatum(tekst(st)); CS.openPlekken = CSOP;
  is('zonder run is het rapport gelijk aan een rapport zonder dit paneel', zonderDatum(tekst(st)) === zonderModule);

  stubGoed();
  await P.start(st);
  var body = verzoeken[0].body, s = R.selectie(st);
  is('aanvraag gaat naar de live Worker', verzoeken[0].url === 'https://ons-systeem.goals-app.workers.dev/api/meetbaar');
  is('aanvraag: niveau en eis-ids van de demo-selectie', body.casus.selectie.niveau === s.niveau.eis && body.gekozen.join() === s.eisen.map(function (e) { return e.id; }).join());
  is('aanvraag: bestuurslaag, leveringsmodel, persoonsgegevens', body.casus.bestuurslaag === 'gemeente' && body.casus.func.leveringsmodel === 'saas' && body.casus.func.persoonsgegevens === true);
  is('geen sleutel in de browser: alleen content-type als header', verzoeken.every(function (v) { return Object.keys(v.headers).join() === (v.body ? 'content-type' : ''); }) && Object.keys(body).join() === 'casus,gekozen');
  is('daarna de Metis-ronde over de clausules', /\/api\/meetbaar\/mb_testdata\/metis-clausules$/.test(verzoeken[1].url));
  var paneel = P.html(st);
  ['Open plekken invullen uit bronnen', '97,3 procent', 'Testbron A', 'art. 1', 'https://example.org/testbron', 'Twijfel of de waarde past', 'Alternatieven (1)', 'Akkoord', 'Andere waarde', 'Afwijzen', 'Mogelijk niet toetsbaar', 'standaardwaarde zonder bron', '99,8%', 'MOCK'].forEach(function (t) {
    is('paneel toont "' + t + '"', paneel.indexOf(t) >= 0);
  });
  is('paneel toont geen Metis-percentages', !/Metis: \d|Metis-kans|81%|40%/.test(paneel));
  is('geen punt tussen de naam en de stand', !/<summary>[^<]* · (voorstel|akkoord|afgewezen|andere waarde|geen waarde)/.test(paneel) && /<summary>[^<]* voorstel: /.test(paneel));
  is('zonder oordelen blijft de contracttekst gelijk aan nu', zonderDatum(tekst(st)) === zonderModule);

  R.aanpassingen(st).afgetekend.beschikbaarheid = { door: 'Testjurist', tekst: '' };
  var verzoek = verzoeken.length;
  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'afgewezen', reden: 'past niet' });
  is('oordeel gaat naar het oordeel-eindpunt', /\/voorstellen\/voorstel%3Abeschikbaarheid\/oordeel$/.test(verzoeken[verzoek].url) && verzoeken[verzoek].body.oordeel === 'afgewezen' && verzoeken[verzoek].body.door === 'ambtenaar');
  is('afwijzen laat de standaard staan', zonderDatum(tekst(st)) === zonderModule);

  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'akkoord' });
  var h = tekst(st);
  is('nieuwe waarde: aftekening van de jurist op dat artikel vervalt', !R.aanpassingen(st).afgetekend.beschikbaarheid && R.aanpassingen(st).log.some(function (x) { return x.actie === 'aftekening vervallen'; }));
  is('akkoord vervangt de standaard in de contracttekst', artikel(h, 'beschikbaarheid').indexOf('ten minste 97,3% per maand') >= 0 && artikel(h, 'beschikbaarheid').indexOf('99,8%') < 0 && artikel(zonderModule, 'beschikbaarheid').indexOf('99,8%') >= 0);
  is('ook in bijlage C', h.indexOf('Beschikbaarheid: 97,3%.') >= 0);
  is('de andere plekken houden hun standaard', h.indexOf('boete van 5% van de maandvergoeding per 0,1 procentpunt') >= 0);
  is('met korte bronvermelding', /op-bron">Waarde uit bronnen: „97,3%”[^<]*<a href="https:\/\/example\.org\/testbron"/.test(h));
  is('geen markeringen of bijlage in de tekst', !/[\u0001\u0002]/.test(h) && h.indexOf('Bijlage: waarden uit bronnen') < 0);
  is('ook in Word', docx(st).indexOf('97,3%') >= 0 && docx(st).indexOf('Testbron A') >= 0);
  is('ook op het scherm en dus in print', R.html(st, false, { knoppen: true }).indexOf('ten minste 97,3% per maand') >= 0);

  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'andere-waarde', alternatief: 0 });
  is('alternatief kiezen: waarde en bron van het alternatief', tekst(st).indexOf('ten minste 96,1% per maand') >= 0 && tekst(st).indexOf('Testbron B') >= 0);
  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'andere-waarde', waarde: '98,7', reden: 'eigen BIA' });
  is('eigen waarde: eenheid aangevuld, zonder bron benoemd', tekst(st).indexOf('ten minste 98,7% per maand') >= 0 && R.html(st, false).indexOf('eigen waarde van ambtenaar, zonder bron') >= 0);
  is('schone tender: geen naam, reden of waarde zonder bron', tekst(st).indexOf('eigen waarde van') < 0 && tekst(st).indexOf('eigen BIA') < 0 && docx(st).indexOf('eigen BIA') < 0);
  await P.oordeel(st, 'voorstel:storingsdienst', { oordeel: 'akkoord' });
  is('bijlage-c met afwijkend label op de server wordt toch gekoppeld', tekst(st).indexOf('Storingsdienst: werkdagen van 07.07 tot 17.17 uur.') >= 0);

  // Eenheid past niet: niet in de tekst, wel in de bijlage.
  await P.oordeel(st, 'voorstel:beschikbaarheid', { oordeel: 'andere-waarde', waarde: '3 uur', reden: 'test' });
  h = tekst(st);
  is('niet te koppelen waarde komt in de bijlage', R.html(st, false).indexOf('Bijlage: waarden uit bronnen') >= 0 && R.html(st, false).indexOf('>3 uur<') >= 0 && artikel(h, 'beschikbaarheid').indexOf('ten minste 99,8% per maand') >= 0);
  is('bijlage in Word met motivering, niet in de schone tender', Buffer.from(R.docxBytes(st, 'motivering')).toString('utf8').indexOf('Bijlage: waarden uit bronnen') >= 0 && docx(st).indexOf('Bijlage: waarden uit bronnen') < 0 && h.indexOf('Neem ze zelf over') < 0);

  var bewaard = JSON.parse(JSON.stringify(st));
  is('alles staat in state.openPlekken en overleeft opslaan', tekst(bewaard) === h);
  bewaard.aankoop.tender = 'ict-saas';
  is('andere tender: oude waarden niet meer in de tekst', tekst(bewaard).indexOf('07.07') < 0);

  // Server weigert het oordeel: niets verandert.
  var voor = tekst(st);
  globalThis.fetch = function () { return antwoord(500, 'kapot'); };
  await P.oordeel(st, 'voorstel:storingsdienst', { oordeel: 'afgewezen', reden: 'x' });
  is('mislukt oordeel verandert de tekst niet en wordt gemeld', tekst(st) === voor && P.html(st).indexOf('Uw oordeel is niet opgeslagen') >= 0);

  // Oudere bibliotheek op de server: onbekende eisen weglaten en noemen.
  var st3 = staat(), bodies = [], eerste = R.selectie(st3).eisen[0], tweede = R.selectie(st3).eisen[1];
  globalThis.fetch = function (url, o) {
    if (/metis-clausules$/.test(url)) return antwoord(200, FX);
    var b = JSON.parse(o.body); bodies.push(b);
    var weg = [eerste.id, tweede.id].filter(function (id) { return b.gekozen.indexOf(id) >= 0; });
    return weg.length ? antwoord(400, { code: 'onbekende_clausule', fout: 'Onbekende clausule: ' + weg[0] + (weg.length > 1 ? ' (en nog 1)' : '') + '. De bibliotheek van dit systeem is van peildatum 2026-12-09.' }) : antwoord(200, FX);
  };
  await P.start(st3);
  is('onbekende eisen: opnieuw zonder die eisen', bodies.length === 3 && bodies[2].gekozen.length === bodies[0].gekozen.length - 2 && st3.openPlekken.run.onbekend.length === 2);
  is('onbekende eisen: het paneel noemt ze', P.html(st3).indexOf('kent 2 eisen nog niet') >= 0 && P.html(st3).indexOf(eerste.titel) >= 0);

  var gevallen = [
    ['netwerkfout', function () { return Promise.reject(new TypeError('Failed to fetch')); }, 'Failed to fetch'],
    ['503', function () { return antwoord(503, { code: 'geen_provider', fout: 'Geen sleutel ingesteld.' }); }, 'Geen sleutel ingesteld.'],
    ['502', function () { return antwoord(502, '<html>Bad gateway</html>'); }, 'status 502']
  ];
  for (var i = 0; i < gevallen.length; i++) {
    var st2 = staat(), n = 0, f = gevallen[i][1];
    globalThis.fetch = function () { n++; return f(); };
    await P.start(st2);
    var ph = P.html(st2);
    is(gevallen[i][0] + ': eerlijke melding met reden', ph.indexOf('Live AI niet bereikbaar: ') >= 0 && ph.indexOf(gevallen[i][2]) >= 0);
    is(gevallen[i][0] + ': geen stille terugval, geen herhaling, wel de knop Toon opname', n === 1 && !st2.openPlekken.run && ph.indexOf('Toon opname') >= 0 && ph.indexOf('Opname van een eerdere') < 0);
    is(gevallen[i][0] + ': contracttekst blijft gelijk', zonderDatum(tekst(st2)) === zonderModule);
  }
  // 429: eerlijke melding en toch de knop Toon opname.
  var st429 = staat();
  globalThis.fetch = function () { return antwoord(429, { code: 'te_veel_verzoeken', fout: 'Wacht een minuut.' }); };
  await P.start(st429);
  is('429: eerlijke melding en knop Toon opname', /te veel verzoeken/.test(P.html(st429)) && P.html(st429).indexOf('Wacht een minuut.') >= 0 && P.html(st429).indexOf('Toon opname') >= 0 && P.html(st429).indexOf('niet bereikbaar') < 0);

  // Time-out: het verzoek wordt afgebroken.
  var stTijd = staat();
  globalThis.fetch = function (url, o) { return new Promise(function (ja, nee) { o.signal.addEventListener('abort', function () { nee(new Error('aborted')); }); }); };
  P.timeoutMs = 20;
  await P.start(stTijd);
  delete P.timeoutMs;
  is('time-out: afgebroken met melding en knop Toon opname', /Live AI niet bereikbaar: geen antwoord van .* binnen 1 seconden/.test(P.html(stTijd)) && P.html(stTijd).indexOf('Toon opname') >= 0);

  // Tellers van de server komen nooit als HTML in het paneel, ook niet uit een eerder bewaarde run.
  var stX = staat(), kwaad = JSON.parse(JSON.stringify(FX)), x = '<img src=x onerror=alert(1)>';
  kwaad.metisVoortgang = { gedaan: x, totaal: x, klaar: false }; kwaad.ai = { fouten: x }; kwaad.metis = { fouten: x };
  globalThis.fetch = function () { return antwoord(200, kwaad); };
  await P.start(stX);
  is('tellers van de server worden getallen', P.html(stX).indexOf(x) < 0 && stX.openPlekken.run.voortgang.totaal === 0 && stX.openPlekken.run.fouten.chat === 0);
  stX.openPlekken.run.fouten = { chat: x, metis: 1 }; stX.openPlekken.run.voortgang = { gedaan: x, totaal: x };
  is('ook een bewaarde run met tekst als teller is veilig', P.html(stX).indexOf(x) < 0);

  // Een andere keuze of andere gegevens: de invulling hoort niet meer bij de aanvraag.
  var stK = staat(); stubGoed(); await P.start(stK); await P.oordeel(stK, 'voorstel:beschikbaarheid', { oordeel: 'akkoord' });
  stK.openPlekken.keuzes.leveringsmodel = 'on-premise';
  is('ander leveringsmodel: waarde niet meer in de tekst', tekst(stK).indexOf('97,3%') < 0 && P.html(stK).indexOf('keuzes of gegevens zijn veranderd') >= 0);
  stK.openPlekken.keuzes.leveringsmodel = 'saas';
  is('terug naar de oude keuze: waarde weer in de tekst', tekst(stK).indexOf('97,3%') >= 0);
  stK.groepen.bijzonder = {};
  var andereSoorten = CS.tenderNiveau.soorten(stK).indexOf('bijzonder') >= 0;
  is('andere gegevenssoorten: waarde niet meer in de tekst', andereSoorten && tekst(stK).indexOf('97,3%') < 0);

  globalThis.location = { search: '?api=http%3A%2F%2Flocalhost%3A8795%2F' };
  is('?api= overschrijft het adres', P.apiBasis() === 'http://localhost:8795');
  globalThis.location = { search: '?api=javascript:alert(1)' };
  is('?api= alleen http(s)', P.apiBasis() === 'https://ons-systeem.goals-app.workers.dev');

  console.log(fout ? fout + ' mislukt' : 'alles ok');
  process.exit(fout ? 1 : 0);
})();
