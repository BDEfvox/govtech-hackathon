'use strict';
// Samengevoegde wizardtests: gegevensroute, vijf stappen, niet-technische invoer, samengevoegde gegevensstap en lichte route.
var assert = require('assert');
var path = require('path');
var cp = require('child_process');
var fs = require('fs');
var H = require('./hulp');

var CS = H.laad('wizard');
var I = CS.indeling, N = CS.niveau, TI = CS.tenderinvoer;
var test = H.test, scherm = H.scherm, casus = H.casus;
var MATRIX = CS.matrix;

function metTerugvalFormule(fn) {
  CS.matrix = undefined;
  try { return fn(); } finally { CS.matrix = MATRIX; }
}

/* ---- Gegevensroute: pariteit met selecteer.py en SVB-aantallen ---- */
(function () {
  var REGELS = H.regelsMap();
  var PY = [
    'import sys, json, yaml',
    'sys.path.insert(0, sys.argv[1])',
    'import selecteer as S',
    'c = yaml.safe_load(open(sys.argv[1] + "/casussen.yaml", encoding="utf-8"))',
    'titel = {e["id"]: e["titel"] for e in S.laad()[0]}',
    'uit = {}',
    'for k in ("bag-purmerend", "ggd-hn", "amsterdam-hent"):',
    '    x = c[k]; g, a = S.selecteer(x["niveau"], x["tendersoort"], x["scope"])',
    '    uit[k] = {"niveau": x["niveau"], "titels": [titel[e["id"]] for e in g], "regels": sorted({e["regel"] for e in a if e["zichtbaar"]})}',
    'print(json.dumps(uit))'
  ].join('\n');
  var py;
  try { py = JSON.parse(cp.execFileSync('python3', ['-c', PY, REGELS], { encoding: 'utf-8' })); }
  catch (e) { console.log('selecteer.py niet aan te roepen (' + REGELS + '): ' + (e.message || e).split('\n')[0]); process.exit(1); }

  function titels(html) {
    var d = /<h2 class="tussenkop">Eisen<\/h2><details[^>]*><summary>[^<]*<\/summary><ul class="lijst">(.*?)<\/ul><\/details>/.exec(html);
    assert.ok(d, 'eisenlijst op het resultaat');
    return (d[1].match(/<strong>.*?<\/strong>/g) || []).map(function (x) { return x.replace(/<\/?strong>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); });
  }
  function begin(c) {
    var s = CS.nieuweState();
    CS.laadCasus(s, c);
    s.verplaatsingen = {}; s.aanpassingen = {};
    return s;
  }
  function doorloop(c, state) {
    var ind = scherm('indeling');
    var html = ind.render(state);
    var voorstel = state.zelf.voorstel;
    assert.ok(ind.valideer(state).length > 0, 'zonder bevestiging geen verder');
    assert.ok(N.kies(state, 'seal' + c.selectie.niveau) || N.verlaag(state, 'seal' + c.selectie.niveau, 'De casus kiest bewust lager.', 'tender'));
    assert.deepStrictEqual(ind.valideer(state), []);
    return { voorstel: voorstel, voorstelHtml: html, resultaat: scherm('resultaat').render(state) };
  }

  var CASUS = { 'bag': ['bag-purmerend', 66, 28], 'standaardsoftware': ['ggd-hn', 62, 28], 'hosting-amsterdam': ['amsterdam-hent', 73, 72] };
  Object.keys(CASUS).forEach(function (id) {
    var c = casus(id), p = py[CASUS[id][0]];
    test(id + ': voorstel uit de formule, daarna ' + CASUS[id][1] + ' eisen gelijk aan selecteer.py', function () {
      var state = begin(c), r = doorloop(c, state);
      assert.ok(/^seal[0-4]$/.test(r.voorstel), 'voorstel is één niveau: ' + r.voorstel);
      assert.ok(/Voorstel: SEAL-\d/.test(r.voorstelHtml));
      assert.strictEqual(p.niveau, c.selectie.niveau);
      var t = titels(r.resultaat);
      assert.strictEqual(t.length, CASUS[id][1]);
      assert.deepStrictEqual(t.slice().sort(), p.titels.map(function (x) { return x.replace(/&/g, '&'); }).sort());
      assert.ok(new RegExp('SEAL-' + c.selectie.niveau + ': ' + CASUS[id][1] + ' eisen').test(r.resultaat));
    });
    test(id + ': Word-downloads voor één contract, geen R-TENDER; R-NIVEAU in één ingeklapte groep', function () {
      var r = doorloop(c, begin(c)).resultaat;
      assert.ok(/data-actie="alles"/.test(r) && /data-actie="download"/.test(r), 'Word-downloads');
      assert.strictEqual((r.match(/data-actie="download"/g) || []).length, 1, 'één contract op het bevestigde niveau');
      assert.ok(!/kaartenrij/.test(r), 'geen sjablonen per kolom');
      assert.strictEqual((r.match(/pas vanaf een ander niveau/g) || []).length, 1);
      assert.ok(!/<details class="uitklap" open><summary>\d+ eisen? gelden? pas/.test(r), 'groep is ingeklapt');
      assert.ok(!/andere tendersoort|tendersoort/i.test(r.split('SVB-maatregelen')[0].split('Weggevallen eisen')[1] || ''), 'R-TENDER niet getoond');
      if (p.regels.indexOf('R-SCOPE') >= 0) assert.ok(/Vervalt: /.test(r), 'scope-afvallers met reden');
    });
    test(id + ': resultaat toont ' + CASUS[id][2] + ' SVB-maatregelen met bestemming', function () {
      var r = doorloop(c, begin(c)).resultaat;
      assert.ok(new RegExp(CASUS[id][2] + ' maatregelen uit de SVB-bibliotheek').test(r));
      assert.ok(/Opgenomen als eis: /.test(r) && /Niet opgenomen: /.test(r));
    });
  });

  test('SVB-aantallen 28, 72 en 113 op SEAL-2, 3 en 4; geen maatregelen op SEAL-0 en 1', function () {
    var c = casus('bag');
    [[2, 28], [3, 72], [4, 113]].forEach(function (x) {
      var s = begin(c); scherm('indeling').render(s);
      s.zelf.niveau = 'seal' + x[0]; s.zelf.bevestigd = true; s.zelf.scopes = ['saas']; s.zelf.omvang = 'klein';
      var h = scherm('resultaat').render(s), m = /(\d+) maatregelen uit de SVB-bibliotheek[^.]*\. (\d+) opgenomen in uw eisen, (\d+) niet opgenomen/.exec(h);
      assert.ok(m, 'SEAL-' + x[0]);
      assert.strictEqual(Number(m[1]), x[1]);
      assert.strictEqual(Number(m[2]) + Number(m[3]), x[1], 'opgenomen + niet opgenomen = totaal');
    });
    var s0 = begin(c); scherm('indeling').render(s0); s0.zelf.niveau = 'seal1'; s0.zelf.scopes = ['saas'];
    assert.ok(/geen maatregelen uit de SVB-bibliotheek/.test(scherm('resultaat').render(s0)));
  });

  test('onbekende tendersoort: de matrix rekent K4 met twijfel (eis 3, streef 4); bij een aangevinkte D4 wint die', function () {
    var s = begin(casus('hosting-amsterdam')); s.aankoop.tender = 'anders';
    scherm('indeling').render(s);
    var v = N.voorstel(s);
    assert.strictEqual(v.bron, 'matrix'); assert.strictEqual(v.K, 4); assert.strictEqual(v.twijfel, true);
    assert.ok(v.niveau >= 3 && v.streef === 4, 'eis ' + v.niveau + ' streef ' + v.streef);
    assert.strictEqual(s.zelf.voorstel, 'seal' + v.niveau);
  });

  test('zonder kalibratie voor de tendersoort is het voorstel het hoogste niveau van de gegevens; zonder gegevens geen voorstel (terugval formule v3)', function () {
    metTerugvalFormule(function () {
      var s = begin(casus('hosting-amsterdam')); s.aankoop.tender = 'anders';
      scherm('indeling').render(s);
      assert.strictEqual(s.zelf.voorstel, I.samenvatting(s).hoogste);
      var leeg = begin(casus('bag')); leeg.aankoop.tender = 'anders'; leeg.kolommen = [];
      var h = scherm('indeling').render(leeg);
      assert.strictEqual(leeg.zelf.voorstel, '');
      assert.ok(/nog geen niveau voorstellen/.test(h));
    });
  });

  test('"Ik weet het niveau al" blijft in de code; de lichte route staat uit tenzij CS.lichteRouteActief', function () {
    var licht = H.maakState({ tender: 'fys-bouw', organisatie: 'Gemeente Test' });
    assert.strictEqual(!!scherm('indeling').overslaan(licht), false, 'lichte route staat uit');
    CS.lichteRouteActief = true; assert.strictEqual(scherm('indeling').overslaan(licht), true); CS.lichteRouteActief = false;
    var zelf = H.maakState({ extra: { ingang: 'zelf', zelf: { niveau: 'profielB', scope: 'saas', omvang: 'klein' } } });
    assert.strictEqual(scherm('indeling').overslaan(zelf), true);
    assert.ok(/SEAL-3: \d+ eisen voor het hele systeem/.test(scherm('resultaat').render(zelf)));
  });
})();

/* ---- Vijf stappen en kalibratie tegenover seal-formule/bereken.py ---- */
(function () {
  var FORMULE = path.join(H.SITE_DIR, '..', 'seal-formule');
  if (!fs.existsSync(path.join(FORMULE, 'bereken.py'))) { console.log('seal-formule/bereken.py ontbreekt'); process.exit(1); }

  var K = CS.sealformuleRegels.kalibratie;
  var PY = [
    'import sys, json, yaml',
    'sys.path.insert(0, sys.argv[1])',
    'from bereken import bereken',
    'Y = yaml.safe_load(open(sys.argv[1] + "/seal-formule.yaml", encoding="utf-8"))["kalibratie"]',
    'uit = []',
    'for x in json.load(sys.stdin):',
    '    taak, tijd, vt, geg, scope = Y["per_tendersoort"][x["tender"]]',
    '    ex = Y["bereik_uit_soort_organisatie"]',
    '    bereik = ex["exact"].get(x["soort"], ex["standaard"])',
    '    og = 3 if x["tender"] in Y["ondergrens_per_tendersoort"] else 0',
    '    if taak == 4: bereik, tijd = max(bereik, 3), max(tijd, 3)',
    '    geg = max(geg, x["gegevens_min"]) if x["gegevens_min"] is not None else geg',
    '    r = bereken(taak, bereik, tijd, vt, geg, og, 0, scope=scope)',
    '    uit.append({"streef": r["streefniveau"], "eis": r["eisniveau"], "per_doel": r["per_doel"], "invoer": r["invoer"]})',
    'print(json.dumps(uit))'
  ].join('\n');
  function python(rijen) {
    return JSON.parse(cp.execFileSync('python3', ['-c', PY, FORMULE], { input: JSON.stringify(rijen), encoding: 'utf-8' }));
  }

  var ORG = { gemeente: 'Gemeente', ministerie: 'Rijk', provincie: 'Provincie', samenwerking: 'Gemeenschappelijke regeling / uitvoeringsorganisatie', '': '' };
  function stateVoor(tender, groep, kolommen) {
    return H.maakState({
      tender: tender, organisatie: 'Test', organisatieGroep: groep,
      kolommen: kolommen ? I.kolommenUitBestand({ bladen: [{ naam: 'Test', kolommen: kolommen }] }) : []
    });
  }
  var SOORTEN = Object.keys(K.per_tendersoort);

  test('de kalibratietabel in de site is die uit de yaml (' + SOORTEN.length + ' tendersoorten)', function () {
    var y = JSON.parse(cp.execFileSync('python3', ['-c', 'import yaml,json,sys;print(json.dumps(yaml.safe_load(open(sys.argv[1]+"/seal-formule.yaml",encoding="utf-8"))["kalibratie"]))', FORMULE], { encoding: 'utf-8' }));
    assert.strictEqual(SOORTEN.length, Object.keys(y.per_tendersoort).length);
    SOORTEN.forEach(function (t) {
      var w = y.per_tendersoort[t], k = K.per_tendersoort[t];
      assert.deepStrictEqual([k.taak, k.tijd, k.vervangtijd, k.gegevens, k.scope], w, t);
    });
    assert.deepStrictEqual(K.bereik_uit_soort_organisatie, y.bereik_uit_soort_organisatie);
    assert.deepStrictEqual(K.ondergrens_per_tendersoort, y.ondergrens_per_tendersoort);
    Object.keys(ORG).forEach(function (g) { if (g) assert.strictEqual(N.soortOrganisatie(g), ORG[g]); });
  });

  test('terugval formule v3: voorstel = bereken.py met de kalibratie-invoer, voor alle tendersoorten van de tabel en vier soorten organisatie', function () {
    metTerugvalFormule(function () {
      var rijen = [], states = [];
      SOORTEN.forEach(function (t) {
        Object.keys(ORG).forEach(function (g) {
          rijen.push({ tender: t, soort: ORG[g], gegevens_min: null });
          states.push(stateVoor(t, g, null));
        });
      });
      var py = python(rijen);
      states.forEach(function (st, i) {
        var v = N.voorstel(st), p = py[i], naam = rijen[i].tender + ' / ' + (rijen[i].soort || 'standaard');
        assert.strictEqual(v.bron, 'formule', naam);
        assert.strictEqual(v.niveau, p.streef, naam + ': streefniveau');
        assert.strictEqual(v.uitkomst.eisniveau, p.eis, naam + ': eisniveau');
        assert.deepStrictEqual(v.uitkomst.per_doel, p.per_doel, naam + ': per doel');
        assert.deepStrictEqual(v.uitkomst.invoer.scope, p.invoer.scope);
      });
      assert.ok(SOORTEN.length >= 8 && rijen.length >= 8);
    });
  });

  test('terugval formule v3: de aangeleverde gegevens verhogen de factor gegevens, ze verlagen nooit', function () {
    metTerugvalFormule(function () {
      var hoog = ['bsn', 'achternaam', 'geboortedatum', 'diagnose', 'medicatie', 'letselbeschrijving'];
      var open = ['gebouwnaam', 'oppervlakte', 'bouwjaar'];
      var proef = [['ict-web', 'gemeente'], ['ict-gis', 'gemeente'], ['ict-saas', 'gemeente'], ['ict-dms', 'provincie'], ['ict-bi', 'ministerie'], ['ict-datacenter', 'gemeente']];
      var rijen = [], states = [], verwachtG = [];
      proef.forEach(function (x) {
        [hoog, open].forEach(function (kol) {
          var st = stateVoor(x[0], x[1], kol), g = N.gegevensHoogste(st);
          rijen.push({ tender: x[0], soort: ORG[x[1]], gegevens_min: g.klasse });
          states.push(st); verwachtG.push(Math.max(K.per_tendersoort[x[0]].gegevens, g.klasse == null ? 0 : g.klasse));
        });
      });
      var py = python(rijen), verhoogd = 0;
      states.forEach(function (st, i) {
        var v = N.voorstel(st);
        assert.strictEqual(v.uitkomst.invoer.gegevens, verwachtG[i]);
        assert.ok(v.uitkomst.invoer.gegevens >= K.per_tendersoort[rijen[i].tender].gegevens, 'nooit lager dan de tabel');
        assert.strictEqual(v.niveau, py[i].streef);
        if (v.uitkomst.invoer.gegevens > K.per_tendersoort[rijen[i].tender].gegevens) { verhoogd++; assert.ok(v.redenen.some(function (t) { return /verhogen de factor gegevens/.test(t); })); }
      });
      assert.ok(verhoogd >= 3, 'minstens drie voorbeelden waar de gegevens de factor verhogen: ' + verhoogd);
    });
  });

  test('terugval formule v3: gegevens uit de indeling (met kruisbesmetting en combinaties) wegen mee in de factor gegevens', function () {
    metTerugvalFormule(function () {
      var a = stateVoor('ict-web', 'gemeente', ['postcode', 'huisnummer', 'achternaam', 'geboortedatum']);
      var g = N.gegevensHoogste(a);
      assert.ok(g.klasse >= 2, 'combinatie van gegevens: klasse ' + g.klasse);
      assert.ok(N.voorstel(a).uitkomst.invoer.gegevens >= g.klasse);
    });
  });

  test('terugval formule v3: een tendersoort zonder kalibratie geeft het hoogste niveau van de gegevens als voorstel; zonder alles geen voorstel', function () {
    metTerugvalFormule(function () {
      var st = stateVoor('soc-ggd', 'gemeente', ['dossiernummer', 'bsn', 'diagnose']);
      var v = N.voorstel(st);
      assert.strictEqual(v.bron, 'gegevens');
      assert.strictEqual('seal' + v.niveau, I.samenvatting(st).hoogste);
      var leeg = N.voorstel(stateVoor('anders', '', null));
      assert.strictEqual(leeg.niveau, null);
    });
  });

  function stappen(state) {
    return CS.schermen.slice().sort(function (a, b) { return (a.volgorde || 0) - (b.volgorde || 0); }).filter(function (s) {
      return s.inVoortgang !== false && !(typeof s.overslaan === 'function' && s.overslaan(state) === true);
    }).map(function (s) { return s.kort; });
  }
  var VIJF = ['Uitbesteding', 'Gegevens', 'Controle', 'Indeling', 'Resultaat'];

  test('precies vijf stappen met de namen en de volgorde van vroeger, ook voor een tendersoort met lichte route en na "Ik weet het niveau al"', function () {
    assert.deepStrictEqual(stappen(CS.nieuweState()), VIJF);
    var licht = stateVoor('fys-bouw', 'gemeente', null);
    assert.deepStrictEqual(stappen(licht), VIJF);
    var zelf = CS.nieuweState(); zelf.ingang = 'zelf';
    assert.deepStrictEqual(stappen(zelf).length, 2, 'de code voor de oude ingang blijft bestaan, maar wordt niet meer aangeboden');
  });

  test('niet meer te zien: de ingangen, scope en omvang, de vragenlijst van de formule', function () {
    var s = CS.nieuweState();
    var html = scherm('aankoop').render(s);
    assert.ok(!/Ik weet het niveau|SEAL-formule|Hoe wilt u het niveau bepalen|zelf-scope|zelf-omvang|zelf-niveau|fq-/.test(html), 'stap Uitbesteding');
    assert.strictEqual(s.ingang, 'gegevens');
    var st = stateVoor('ict-saas', 'gemeente', ['postcode', 'achternaam']);
    var ind = scherm('indeling').render(st);
    assert.ok(!/voorstel-scope|voorstel-omvang|voorstel-tender2|Tweede tendersoort|Onderbouwing|fq-|Omvang|Scope/.test(ind), 'stap Indeling heeft geen extra vragen');
    assert.ok(/Voorstel: SEAL-\d/.test(ind) && /Waarom dit niveau/.test(ind) && /data-niveau-actie="bevestig"/.test(ind));
    var oud = CS.nieuweState(); oud.ingang = 'zelf';
    scherm('aankoop').render(oud);
    assert.strictEqual(oud.ingang, 'gegevens', 'een oude sessie met "zelf" gaat terug naar de ene route');
  });

  test('stap Indeling: één knop bevestigt het voorstel, of de ambtenaar kiest zelf een ander niveau', function () {
    var st = stateVoor('ict-saas', 'gemeente', ['postcode', 'achternaam']);
    var ind = scherm('indeling');
    ind.render(st);
    var voorstel = st.zelf.voorstel;
    assert.ok(/^seal[0-4]$/.test(voorstel));
    assert.strictEqual(typeof ind.geenVolgende, 'function');
    assert.strictEqual(ind.geenVolgende(st), true, 'eigen knoppen in plaats van Volgende');
    assert.ok(ind.valideer(st).length > 0, 'zonder keuze niet verder');
    assert.ok(N.bevestig(st)); assert.strictEqual(st.zelf.niveau, voorstel); assert.deepStrictEqual(ind.valideer(st), []);
    var ander = voorstel === 'seal4' ? 'seal3' : 'seal4';
    assert.ok(N.kies(st, ander)); assert.strictEqual(st.zelf.niveau, ander); assert.strictEqual(st.zelf.bevestigd, true);
    var r = scherm('resultaat').render(st);
    assert.ok(new RegExp('door u gekozen; het voorstel was ' + voorstel.replace('seal', 'SEAL-')).test(r));
    assert.ok(!N.kies(st, 'seal9'));
    st.kolommen = I.kolommenUitBestand({ bladen: [{ naam: 'Test', kolommen: ['bsn', 'diagnose', 'achternaam'] }] });
    st.aankoop.tender = 'ict-web';
    ind.render(st);
    if (st.zelf.voorstel !== voorstel) assert.strictEqual(st.zelf.bevestigd, false, 'nieuw voorstel: bevestiging vervalt');
  });

  var CASUS = { 'bag': 66, 'hosting-amsterdam': 73, 'standaardsoftware': 62 };
  Object.keys(CASUS).forEach(function (id) {
    test(id + ': de flow geeft op het casusniveau SEAL-' + casus(id).selectie.niveau + ' precies ' + CASUS[id] + ' eisen, uit CS.selectie.selecteer', function () {
      var c = casus(id), st = CS.nieuweState();
      CS.laadCasus(st, c);
      assert.deepStrictEqual(stappen(st), VIJF);
      scherm('indeling').render(st);
      assert.ok(/^seal[0-4]$/.test(st.zelf.voorstel), 'voorstel ' + st.zelf.voorstel);
      assert.ok(N.kies(st, 'seal' + c.selectie.niveau) || N.verlaag(st, 'seal' + c.selectie.niveau, 'De casus kiest bewust lager.', 'tender'));
      var html = scherm('resultaat').render(st);
      var s = c.selectie;
      var flow = N.selecteer(st);
      assert.strictEqual(flow.gekozen.length, CASUS[id]);
      assert.ok(new RegExp('SEAL-' + s.niveau + ': ' + CASUS[id] + ' eisen').test(html));
    });
  });

  test('resultaat: Word-downloads en Ons systeem terug, weggevallen eisen ingeklapt, CSV en JSON als extra knoppen', function () {
    var c = casus('bag'), st = CS.nieuweState();
    CS.laadCasus(st, c); scherm('indeling').render(st); N.verlaag(st, 'seal2', 'De casus kiest bewust lager.', 'tender');
    var h = scherm('resultaat').render(st);
    ['alles', 'tender', 'pve', 'motivering', 'download', 'verantwoording'].forEach(function (a) { assert.ok(new RegExp('data-actie="' + a + '"').test(h), a); });
    assert.ok(/data-export="csv"/.test(h) && /data-export="json"/.test(h));
    assert.ok(/id="os-sectie"/.test(h), 'Ons systeem');
    assert.ok(!/<details class="uitklap" open><summary>\d+ eisen? vall?en? af/.test(h), 'weggevallen eisen ingeklapt');
    assert.ok(/Weggevallen eisen/.test(h) && /Vervalt: /.test(h));
    var comps = CS.sjabloon.compartimenten(st);
    assert.strictEqual(comps.length, 1); assert.strictEqual(comps[0].niveau, 'seal2');
  });

  test('het vak Richtlijnen voor deze tender is zichtbaar ongeacht de tendersoort', function () {
    [{ tender: '' }, { tender: 'anders' }, { tender: CS.tendersoorten[0].id }].forEach(function (a) {
      var html = scherm('aankoop').render({ aankoop: Object.assign({ naam: '', organisatie: '' }, a, { richtlijnen: 'Alleen EU-hosting.' }) });
      var m = html.match(/<textarea[^>]*id="aankoop-richtlijnen"[^>]*>([^<]*)<\/textarea>/);
      assert.ok(m && m[1] === 'Alleen EU-hosting.' && /rows="\d+"/.test(m[0]));
      assert.ok(html.indexOf('Richtlijnen voor deze tender') > -1);
      assert.ok(!/id="aankoop-richtlijnen"[^>]*hidden/.test(html));
    });
  });
})();

/* ---- Niet-technische invoer: richtlijnen, afgeleide gegevens en geen vaktermen ---- */
(function () {
  function start(tekst, tender) {
    return H.maakState({
      organisatie: 'Gemeente Test', organisatieGroep: 'gemeente', bestuurslaag: 'gemeente',
      richtlijnen: tekst || '', tender: tender || ''
    });
  }
  function zichtbaar(html) {
    return html.replace(/<details[\s\S]*?<\/details>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  }
  var VAKTERMEN = [/SOV-/, /\bBIV\b/, /kolomkop/i, /schema/i, /\bCSV\b/, /JSON/i, /compartiment/i, /\bhash\b/i, /saas =/i, /kolomnamen/i];
  function geenVaktermen(tekst, waar) {
    VAKTERMEN.forEach(function (re) { assert.ok(!re.test(tekst), waar + ': vakterm ' + re); });
  }
  var TEKST = 'Wij zoeken een zaaksysteem voor het afhandelen van vergunningaanvragen. Het systeem bevat het BSN en het adres van aanvragers.';

  test('tendersoort-voorstel uit de tekst (vaste woordherkenning), met "Neem over" en zonder voorstel bij een onduidelijke tekst', function () {
    var cases = [
      [TEKST, 'ict-zaak'],
      ['Schoonmaak van onze kantoren, drie keer per week.', 'fac-schoonmaak'],
      ['Catering voor het bedrijfsrestaurant.', 'fac-catering'],
      ['Een penetratietest en beveiligingsaudit.', 'ict-pentest']
    ];
    cases.forEach(function (c) { var t = CS.tenderVoorstel(c[0]); assert.ok(t && t.id === c[1], c[0] + ' -> ' + (t && t.id)); });
    assert.strictEqual(CS.tenderVoorstel('Wij willen graag iets nieuws.'), null);
    assert.strictEqual(CS.tenderVoorstel(''), null);
    var h = scherm('aankoop').render(start(TEKST, ''));
    assert.ok(/data-tender-voorstel="ict-zaak"/.test(h) && h.indexOf('Neem over') >= 0, 'voorstel met knop');
    assert.ok(h.indexOf('<select class="keuze" id="aankoop-tender">') >= 0, 'de tendersoort blijft een keuzelijst');
    assert.ok(scherm('aankoop').render(start(TEKST, 'ict-zaak')).indexOf('Neem over') < 0, 'geen voorstel als de keuze al gelijk is');
  });

  test('de gegevens volgen uit tendersoort en richtlijnen, met vinkjes die uit kunnen', function () {
    var s = start(TEKST, 'ict-zaak');
    var l = CS.afgeleideGegevens(s);
    assert.ok(l.length >= 3, 'meerdere gegevens: ' + l.length);
    assert.ok(l.some(function (g) { return /Burgerservicenummer/.test(g.naam); }), 'het BSN uit de tekst');
    assert.ok(l.some(function (g) { return g.soort === 'persoonsgegevens'; }));
    var h = scherm('aanleveren').render(s);
    assert.strictEqual((h.match(/<input type="checkbox" data-gegeven="[^"]+" checked>/g) || []).length, l.length, 'elk gegeven een aangevinkt vinkje');
    s.gegevensUit = [l[0].sleutel];
    assert.strictEqual(CS.afgeleideGegevens(s).length, l.length - 1, 'uitgezet gegeven telt niet mee');
    assert.strictEqual(scherm('aanleveren').valideer(s).length, 0);
    assert.strictEqual(s.kolommen.length, l.length - 1);
    assert.ok(s.kolommen.every(function (k) { return k.soort && k.soort !== 'onbekend'; }));
  });

  test('Controle wordt overgeslagen als niets onbekend is, en blijft een van de vijf stappen', function () {
    var s = start(TEKST, 'ict-zaak');
    assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
    var c = scherm('gegevens');
    assert.strictEqual(c.vanzelfOverslaan(s), true, 'niets onbekend: overslaan');
    assert.strictEqual(s.gegevensBevestigd, true);
    assert.ok(!c.overslaan(s), 'geen echte overslag: de stappenbalk houdt vijf stappen');
    var alle = CS.schermen.filter(function (x) { return x.inVoortgang !== false; }).map(function (x) { return x.kort; });
    assert.deepStrictEqual(alle.filter(function (k) { return k !== 'Start'; }), ['Uitbesteding', 'Gegevens', 'Controle', 'Indeling', 'Resultaat']);
    s.kolommen[0].soort = 'onbekend';
    assert.strictEqual(c.vanzelfOverslaan(s), false, 'met iets onbekends blijft Controle staan');
  });

  test('oude bewaarde state: tekst uit beschrijven, woorden en document komt in de richtlijnen als die leeg zijn', function () {
    ['beschrijven', 'woorden', 'document'].forEach(function (w) {
      var s = CS.nieuweState(); s.invoer.wijze = w; s.invoer.tekst = 'Salarisadministratie uitbesteden.';
      CS.migreerState(s);
      assert.strictEqual(s.aankoop.richtlijnen, 'Salarisadministratie uitbesteden.', w);
    });
    var s = CS.nieuweState(); s.aankoop.richtlijnen = 'Eigen tekst'; s.invoer.tekst = 'Oude tekst';
    CS.migreerState(s);
    assert.strictEqual(s.aankoop.richtlijnen, 'Eigen tekst', 'bestaande richtlijnen blijven staan');
    var t = CS.nieuweState(); t.invoer.tekst = 'Oude tekst'; t.invoer.wijze = 'woorden';
    scherm('aankoop').render(t);
    assert.ok(scherm('aankoop').render(t).indexOf('Oude tekst</textarea>') >= 0, 'de tekst staat in het ene vak van stap 1');
    t.aankoop.richtlijnen = ''; scherm('aankoop').render(t);
    assert.strictEqual(t.aankoop.richtlijnen, '', 'een bewust leeggemaakt vak blijft leeg');
  });

  test('geen vaktermen in wat standaard zichtbaar is op stap 1 en 2', function () {
    var s1 = start(TEKST, 'ict-zaak');
    var h1 = scherm('aankoop').render(s1), h2 = scherm('aanleveren').render(s1);
    geenVaktermen(zichtbaar(h1), 'stap 1'); geenVaktermen(zichtbaar(h2), 'stap 2');
    geenVaktermen(scherm('aanleveren').titel + ' ' + scherm('aankoop').titel, 'titels');
    assert.ok(zichtbaar(h2).indexOf('Hoe wilt u het aanleveren') < 0 && zichtbaar(h2).indexOf('Zet om') < 0, 'geen aanlevermanier en geen Zet om open');
    assert.ok(!/<textarea/.test(h2.replace(/<details[\s\S]*<\/details>/, '')), 'geen tweede tekstvak open');
    assert.ok(zichtbaar(h1).indexOf('Richtlijnen voor deze tender') >= 0 && h1.indexOf('Word- of PDF-bestand') >= 0 && h1.indexOf('id="aanbevelingen-woorden"') >= 0);
    var meer = (h2.match(/<details class="uitklap meer"/g) || []).length;
    assert.strictEqual(meer, 1, 'één blok Meer op stap 2');
    assert.ok(/name="invoer-wijze"/.test(h2) && /id="invoer-wijze-vragen"/.test(h2) && /id="invoer-wijze-bestand"/.test(h2), 'vragen en bestand blijven bereikbaar');
  });

  test('doorloop met alleen richtlijnen: niveau-voorstel en eisen, zonder verdere invoer', function () {
    var s = start(TEKST, 'ict-zaak');
    assert.deepStrictEqual(scherm('aankoop').valideer(s), []);
    assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
    assert.strictEqual(scherm('gegevens').vanzelfOverslaan(s), true);
    var ind = scherm('indeling'), html = ind.render(s);
    assert.ok(/SEAL-?\s?[0-4]/.test(html), 'een niveau-voorstel');
    assert.ok(/^seal[0-4]$/.test(s.zelf.voorstel), 'voorstel in de state: ' + s.zelf.voorstel);
    assert.ok(N.bevestig(s));
    assert.deepStrictEqual(ind.valideer(s), []);
    var res = scherm('resultaat').render(s);
    assert.ok(/data-eis="/.test(res) || /<strong>/.test(res), 'eisen op het resultaat');
    var r = N.selecteer(s);
    assert.ok(r.gekozen.length > 5, 'eisen gekozen: ' + r.gekozen.length);
    assert.ok(res.indexOf('Wij zoeken een zaaksysteem') >= 0 || JSON.stringify(s.aankoop).indexOf('zaaksysteem') > 0, 'richtlijnen blijven in de state');
  });

  test('andere bronnen in Meer gaan voor: een eigen bestand vervangt de afgeleide lijst', function () {
    var s = start(TEKST, 'ict-zaak');
    scherm('aanleveren').valideer(s);
    var afgeleid = s.kolommen.length;
    s.invoer.wijze = 'bestand'; s.bron = 'computer'; s.aanlevering = 'bestand';
    s.bestand = { bestandsnaam: 'x.xlsx', soort: 'xlsx', bladen: [{ naam: 'Blad1', kolommen: ['Voornaam', 'Achternaam'] }] };
    scherm('aanleveren').valideer(s);
    assert.deepStrictEqual(s.kolommen.map(function (k) { return k.naam; }), ['Voornaam', 'Achternaam']);
    var h = scherm('aanleveren').render(s);
    assert.ok(h.indexOf('data-gegeven=') < 0 && /<details class="uitklap meer"[^>]* open/.test(h), 'lijst weg, Meer open');
    assert.ok(afgeleid > 0);
  });
})();

/* ---- Samengevoegde gegevensstap en migratie van oude invoerwijzen ---- */
(function () {
  function state(extra) {
    return H.maakState({ tender: 'ict-saas', organisatie: 'Gemeente Test', extra: extra });
  }
  function wijzen(h) { var m = h.match(/name="invoer-wijze" id="invoer-wijze-([a-z]+)"/g) || []; return m.map(function (x) { return x.replace(/.*invoer-wijze-/, '').replace('"', ''); }); }

  test('de samengevoegde wijze staat eerst, vragen beantwoorden komt daarna; woorden en document bestaan niet meer als aparte wijze', function () {
    var h = scherm('aanleveren').render(state());
    assert.deepStrictEqual(wijzen(h), ['beschrijven', 'vragen', 'bestand']);
    assert.ok(h.indexOf('Beschrijven, plakken of Word/PDF uploaden') >= 0);
    assert.ok(h.indexOf('In eigen woorden beschrijven</span>') < 0 && h.indexOf('Word, PDF of plakken') < 0);
  });

  test('zonder keuze volgen de gegevens uit de tender: vinkjes, geen tweede vak; het uploaden en de aanbevelingen staan bij de richtlijnen', function () {
    var h = scherm('aanleveren').render(state());
    assert.ok(!/name="invoer-wijze"[^>]* checked/.test(h), 'geen aanlevermanier gekozen');
    assert.ok(/data-gegeven="[^"]+" checked/.test(h), 'gegevens als vinkjes');
    var open = h.replace(/<details[\s\S]*<\/details>/, '');
    assert.ok(open.indexOf('<textarea') < 0 && open.indexOf('type="file"') < 0 && open.indexOf('name="invoer-wijze"') < 0, 'buiten Meer geen vak of keuze');
    assert.ok(h.indexOf('id="invoer-formulier"') < 0, 'de vragen verschijnen pas na het omzetten');
    var a = scherm('aankoop').render(state());
    assert.ok(a.indexOf('id="aanbevelingen-woorden"') >= 0 && a.indexOf('type="file" id="aankoop-document"') >= 0, 'aanbevelingen en uploaden bij het vak Richtlijnen');
  });

  test('Bestand of database: geen plakvak en geen "liever plakken", ook niet bij een database', function () {
    ['computer', 'sqlserver', 'oracle'].forEach(function (bron) {
      var s = state({ bron: bron, aanlevering: 'bestand' }); s.invoer.wijze = 'bestand';
      var h = scherm('aanleveren').render(s);
      assert.ok(h.indexOf('id="aanleveren-plak"') < 0, bron + ' plakvak');
      assert.ok(h.indexOf('Liever plakken') < 0 && h.indexOf('Plak hier uw kolomnamen') < 0, bron + ' tekst');
      assert.ok(h.indexOf('id="aanleveren-bestand"') >= 0, bron + ' bestand kiezen');
    });
  });

  test('oude state met wijze woorden: opent in de samengevoegde wijze met de tekst behouden', function () {
    var s = state(); s.invoer.wijze = 'woorden'; s.invoer.tekst = 'Wij besteden de salarisadministratie uit.';
    var h = scherm('aanleveren').render(s);
    assert.strictEqual(s.invoer.wijze, 'beschrijven');
    assert.ok(/id="invoer-wijze-beschrijven"[^>]* checked/.test(h));
    assert.ok(h.indexOf('Wij besteden de salarisadministratie uit.') >= 0, 'tekst staat in het vak');
    assert.strictEqual(s.aankoop.richtlijnen, 'Wij besteden de salarisadministratie uit.', 'tekst staat ook in de richtlijnen');
  });

  test('oude state met wijze document: opent in de samengevoegde wijze (met tekst en omgezette antwoorden)', function () {
    var s = state(); s.invoer.wijze = 'document'; s.invoer.tekst = 'Uit een bestek geplakt.'; s.invoer.omgezet = true; s.invoer.waarden = { omschrijving: 'Salaris', persoonsgegevens: true };
    var h = scherm('aanleveren').render(s);
    assert.strictEqual(s.invoer.wijze, 'beschrijven');
    assert.ok(h.indexOf('Uit een bestek geplakt.') >= 0);
    assert.ok(h.indexOf('id="invoer-formulier"') >= 0, 'omgezette antwoorden blijven zichtbaar');
  });

  test('valideren: de gegevens volgen uit de tender; zonder tender en tekst vraagt de stap om een keuze in Meer', function () {
    var s = state(); s.invoer.wijze = 'document';
    var f = scherm('aanleveren').valideer(s);
    assert.deepStrictEqual(f, [], 'de gegevens van de tendersoort zijn genoeg');
    assert.ok(s.kolommen.length > 0);
    var leeg = state(); leeg.aankoop.tender = 'anders';
    assert.strictEqual(scherm('aanleveren').valideer(leeg)[0].veldId, 'gegevens-meer');
    var tekst = state(); tekst.aankoop.tender = 'anders'; tekst.invoer.wijze = 'beschrijven';
    assert.strictEqual(scherm('aanleveren').valideer(tekst)[0].veldId, 'invoer-tekst', 'wie in Meer beschrijven koos, valideert op dat vak');
  });
})();

/* ---- Lichte route (uitgeschakelde vlag CS.lichteRouteActief) ---- */
(function () {
  var yamlPad = path.join(H.SITE_DIR, '..', 'contracten', 'regels', 'invoer-per-tendersoort.yaml');
  var yamlTekst = fs.existsSync(yamlPad) ? fs.readFileSync(yamlPad, 'utf8') : null;
  function lichteUitYaml() {
    var uit = [];
    yamlTekst.split(/^- id: /m).slice(1).forEach(function (blok) {
      if (/^  lichte_route: true$/m.test(blok)) uit.push(blok.split('\n')[0].trim());
    });
    return uit;
  }
  function stateVoor(tender, extra) {
    return H.maakState({ tender: tender, organisatie: 'Gemeente Test', extra: extra });
  }
  function metLichteRoute(fn) {
    CS.lichteRouteActief = true;
    try { return fn(); } finally { CS.lichteRouteActief = false; }
  }

  test('lichte tendersoorten zijn precies die uit de yaml', function () {
    metLichteRoute(function () {
      assert.ok(yamlTekst, 'yaml niet gevonden');
      var verwacht = lichteUitYaml().sort();
      assert.ok(verwacht.length >= 20);
      assert.deepStrictEqual(TI.lichteTenders().slice().sort(), verwacht);
      verwacht.forEach(function (id) { assert.strictEqual(TI.lichteRoute(id).licht, true, id); });
    });
  });

  test('zware tendersoort en onbekende invoer geven geen lichte route', function () {
    metLichteRoute(function () {
      ['ict-saas', 'ict-maatwerk', '', undefined, 'bestaat-niet', '__proto__', 'constructor'].forEach(function (id) {
        var r = TI.lichteRoute(id);
        assert.strictEqual(r.licht, false, String(id)); assert.strictEqual(r.reden, '');
      });
    });
  });

  test('de reden noemt de tendersoort en de yaml-grond (SEAL-0 of 1)', function () {
    metLichteRoute(function () {
      var r = TI.lichteRoute('fys-bouw');
      var label = CS.tendersoorten.filter(function (t) { return t.id === 'fys-bouw'; })[0].label;
      assert.ok(r.reden.indexOf(label) >= 0, r.reden);
      assert.ok(/SEAL-0 of 1/.test(r.reden), r.reden);
      assert.ok(/maximaal 5 vragen/.test(r.reden), r.reden);
    });
  });

  test('lichte route: hooguit 5 korte vragen, geen database, geen bestandsvraag', function () {
    metLichteRoute(function () {
      TI.lichteTenders().forEach(function (id) {
        var v = TI.velden(id);
        assert.ok(v.length >= 1 && v.length <= 5, id + ': ' + v.length);
        v.forEach(function (x) { assert.ok(x.label && x.label.length > 0, id + ' ' + x.id); });
      });
    });
  });

  test('uitkomst is deterministisch en onafhankelijk van een taalmodel', function () {
    metLichteRoute(function () {
      var calls = 0;
      globalThis.claude = { use: async function () { calls++; throw new Error('mag niet'); } };
      try {
        var w = { omschrijving: 'Schoonmaak', persoonsgegevens: true };
        var a = JSON.stringify(TI.naarKolommen('fac-schoonmaak', w));
        var b = JSON.stringify(TI.naarKolommen('fac-schoonmaak', w));
        assert.strictEqual(a, b); assert.strictEqual(calls, 0);
        assert.strictEqual(TI.lichteRoute('fac-schoonmaak').reden, TI.lichteRoute('fac-schoonmaak').reden);
      } finally { delete globalThis.claude; }
    });
  });

  test('antwoorden geven kolommen: persoonsgegevens ja geeft persoonsgegevens, nee geeft openbaar', function () {
    metLichteRoute(function () {
      var ja = TI.naarKolommen('fac-catering', { omschrijving: 'Lunch', persoonsgegevens: true });
      assert.ok(ja.some(function (k) { return k.soort === 'persoonsgegevens'; }));
      var nee = TI.naarKolommen('fac-catering', { omschrijving: 'Lunch', persoonsgegevens: false });
      assert.ok(nee.length > 0); nee.forEach(function (k) { assert.strictEqual(k.soort, 'openbaar'); });
      assert.deepStrictEqual(TI.naarKolommen('fac-catering', {}), []);
    });
  });

  test('lichte route slaat controle en indeling over, zwaar niet', function () {
    metLichteRoute(function () {
      var licht = stateVoor('fys-bouw'), zwaar = stateVoor('ict-saas');
      assert.strictEqual(CS.lichteRoute(licht), true);
      assert.strictEqual(CS.lichteRoute(zwaar), false);
      ['gegevens', 'indeling'].forEach(function (id) {
        assert.strictEqual(scherm(id).overslaan(licht), true, id);
        assert.strictEqual(scherm(id).overslaan(zwaar), false, id);
      });
      assert.ok(!scherm('aanleveren').overslaan(licht), 'aanleveren blijft voor de korte vragen');
      assert.strictEqual(scherm('aanleveren').overslaan(stateVoor('fys-bouw', { ingang: 'zelf' })), true);
    });
  });

  test('aanleveren in lichte route toont de reden en alleen de vragen', function () {
    metLichteRoute(function () {
      var s = stateVoor('inh-advies');
      var h = scherm('aanleveren').render(s);
      assert.ok(h.indexOf('id="lichte-route"') >= 0);
      assert.ok(h.indexOf(TI.lichteRoute('inh-advies').reden.slice(0, 30)) >= 0);
      assert.ok(h.indexOf('invoer-formulier') >= 0);
      assert.ok(h.indexOf('name="invoer-wijze"') < 0, 'geen keuze tussen aanlevermanieren');
      var z = scherm('aanleveren').render(stateVoor('ict-saas'));
      assert.ok(z.indexOf('id="lichte-route"') < 0);
      assert.ok(z.indexOf('invoer-wijze-beschrijven') >= 0, 'zware route biedt de samengevoegde wijze: beschrijven, plakken of Word/PDF uploaden');
    });
  });

  test('valideer: zonder antwoorden blokkeert, met antwoorden bevestigt de gegevens', function () {
    metLichteRoute(function () {
      var s = stateVoor('fys-bouw');
      assert.ok(scherm('aanleveren').valideer(s).length > 0);
      s.invoer.waarden = { omschrijving: 'Renovatie', persoonsgegevens: false };
      s.kolommen = TI.naarKolommen('fys-bouw', s.invoer.waarden);
      assert.deepStrictEqual(scherm('aanleveren').valideer(s), []);
      assert.strictEqual(s.gegevensBevestigd, true);
    });
  });
})();

H.klaar('test_wizard');
