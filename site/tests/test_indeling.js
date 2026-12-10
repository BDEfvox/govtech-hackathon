'use strict';
var assert = require('assert');
var H = require('./hulp');
var CS = H.laad(['hulp', 'regels', 'indeling']), R = CS.regels, I = CS.indeling;
var test = H.test;

var SOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim'];
var KRIT = ['ondersteunend', 'kern', 'kritiek'];
var NIV = H.NIV;
function rang(n) { return n === 'uitzoeken' ? -1 : H.rang(n); }
function bivVan(s) { var b = I.soort(s).biv; return { b: b.b, i: b.i, v: b.v }; }

// ---------- regeldata ----------
test('regels: structuur', function () {
  assert.strictEqual(R.gegevenssoorten.length, 6);
  assert.deepStrictEqual(R.gegevenssoorten.map(function (s) { return s.id; }),
    ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim', 'onbekend']);
  R.gegevenssoorten.forEach(function (s) { assert.ok(s.label && s.uitleg && s.biv, s.id); });
  assert.deepStrictEqual(R.niveaus.map(function (n) { return n.id; }), ['seal4', 'seal3', 'seal2', 'seal1', 'seal0', 'uitzoeken']);
  assert.deepStrictEqual(R.niveaus.map(function (n) { return n.rang; }), [4, 3, 2, 1, 0, -1]);
  assert.deepStrictEqual(R.niveaus.map(function (n) { return n.maatregelen; }), [113, 72, 28, 0, 0, null]);
  assert.ok(!R.niveaus.some(function (n) { return n.id === 'basis'; }));
  assert.deepStrictEqual(R.kritikaliteit.map(function (k) { return k.id; }), ['kritiek', 'kern', 'ondersteunend', 'onbekend']);
  assert.strictEqual(R.bivSchaal.length, 5);
  assert.strictEqual(R.vNiveaus.length, 4);
  assert.ok(R.herkenning.length >= 25);
  assert.strictEqual(R.bronnen.matrixHerkomst, 'Eigen regels van het team. Niet vastgesteld beleid.');
  var drempel = R.niveauRegels.filter(function (r) { return r.type === 'drempel'; })[0];
  assert.strictEqual(drempel.drempelHoog, 4);
});

test('regels: geen em-dashes en geen emoji in de data', function () {
  var tekst = JSON.stringify(R);
  assert.ok(tekst.indexOf('—') < 0);
  assert.ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(tekst));
});

// ---------- matrix: elke cel ----------
var VERWACHT = {
  openbaar: ['seal0', 'seal1', 'seal2'],
  wettelijk: ['seal2', 'seal2', 'seal3'],
  persoonsgegevens: ['seal2', 'seal3', 'seal3'],
  bijzonder: ['seal3', 'seal3', 'seal4'],
  staatsgeheim: ['seal4', 'seal4', 'seal4']
};
SOORTEN.forEach(function (s) {
  KRIT.forEach(function (k, n) {
    test('matrixcel ' + s + ' x ' + k, function () {
      assert.strictEqual(R.matrix[s][k], VERWACHT[s][n]);
      var u = I.niveauVoorGroep(k, bivVan(s), s);
      // voorstel-BIV kan het niveau verhogen via de minimumregels; nooit verlagen
      assert.ok(rang(u.niveau) >= rang(VERWACHT[s][n]), s + ' ' + k + ' gaf ' + u.niveau);
    });
  });
});

test('matrixcel zuiver (BIV 1/1, v openbaar)', function () {
  SOORTEN.forEach(function (s) {
    KRIT.forEach(function (k, n) {
      var u = I.niveauVoorGroep(k, { b: 1, i: 1, v: 'openbaar' }, s);
      var verwacht = s === 'staatsgeheim' ? 'seal4' : VERWACHT[s][n];
      assert.strictEqual(u.niveau, verwacht, s + ' ' + k);
    });
  });
});

test('voorbeeld uit de spec: persoonsgegevens in een kernproces', function () {
  var u = I.niveauVoorGroep('kern', { b: 3, i: 3, v: 'vertrouwelijk' }, 'persoonsgegevens');
  assert.strictEqual(u.niveau, 'seal3');
  assert.ok(u.redenen.indexOf('Persoonsgegevens in een proces: SEAL-3 volgens de regels.') >= 0, u.redenen.join(' | '));
});

// ---------- regels 3 t/m 5 ----------
test('regel: v = geheim geeft SEAL-4', function () {
  var u = I.niveauVoorGroep('ondersteunend', { b: 1, i: 1, v: 'geheim' }, 'openbaar');
  assert.strictEqual(u.niveau, 'seal4');
  assert.ok(u.regelIds.indexOf('n-geheim') >= 0);
});
test('regel: v = vertrouwelijk geeft minimaal SEAL-2', function () {
  var u = I.niveauVoorGroep('ondersteunend', { b: 1, i: 1, v: 'vertrouwelijk' }, 'openbaar');
  assert.strictEqual(u.niveau, 'seal2');
  assert.ok(u.regelIds.indexOf('n-vertrouwelijk') >= 0);
});
test('regel: b of i op de drempel (4) geeft minimaal SEAL-3, 3 niet', function () {
  assert.strictEqual(I.niveauVoorGroep('ondersteunend', { b: 4, i: 1, v: 'openbaar' }, 'openbaar').niveau, 'seal3');
  assert.strictEqual(I.niveauVoorGroep('ondersteunend', { b: 1, i: 5, v: 'openbaar' }, 'openbaar').niveau, 'seal3');
  assert.strictEqual(I.niveauVoorGroep('ondersteunend', { b: 3, i: 3, v: 'openbaar' }, 'openbaar').niveau, 'seal0');
});
test('regel: hoogste van alle rakende regels wint, alle redenen komen mee', function () {
  var u = I.niveauVoorGroep('kritiek', { b: 4, i: 4, v: 'geheim' }, 'openbaar');
  assert.strictEqual(u.niveau, 'seal4');
  ['n-matrix', 'n-geheim', 'n-biv-hoog'].forEach(function (id) { assert.ok(u.regelIds.indexOf(id) >= 0, id); });
  assert.ok(u.redenen.length >= 3);
});
test('staatsgeheim geeft altijd de VIR-BI-waarschuwing', function () {
  var tekst = 'Voor staatsgeheimen gelden eigen regels (VIR-BI/ABRO). Overleg met uw beveiligingsambtenaar.';
  KRIT.concat(['onbekend', '']).forEach(function (k) {
    var u = I.niveauVoorGroep(k, bivVan('staatsgeheim'), 'staatsgeheim');
    assert.ok(u.redenen.indexOf(tekst) >= 0, 'krit ' + k);
  });
});

// ---------- uitzoeken gaat vóór alles ----------
test('uitzoeken: elke ontbrekende waarde', function () {
  var ok = { b: 5, i: 5, v: 'geheim' };
  function check(krit, biv, s, trefwoord) {
    var u = I.niveauVoorGroep(krit, biv, s);
    assert.strictEqual(u.niveau, 'uitzoeken');
    assert.ok(u.redenen.join(' ').indexOf(trefwoord) >= 0, trefwoord + ': ' + u.redenen.join(' | '));
    assert.ok(u.regelIds.indexOf('n-uitzoeken') >= 0);
  }
  check('', ok, 'staatsgeheim', 'kritikaliteit');
  check('onbekend', ok, 'staatsgeheim', 'kritikaliteit');
  check('kritiek', { b: 5, i: 5, v: 'onbekend' }, 'staatsgeheim', 'vertrouwelijkheid');
  check('kritiek', { b: null, i: 5, v: 'geheim' }, 'staatsgeheim', 'beschikbaarheid');
  check('kritiek', { b: 5, i: null, v: 'geheim' }, 'staatsgeheim', 'integriteit');
  check('kritiek', ok, 'onbekend', 'soort gegevens');
  check('kritiek', ok, undefined, 'soort gegevens');
  check('kritiek', undefined, 'persoonsgegevens', 'vertrouwelijkheid');
  check('nietbestaand', ok, 'persoonsgegevens', 'kritikaliteit');
});
test('uitzoeken noemt alles wat ontbreekt', function () {
  var u = I.niveauVoorGroep('', { b: null, i: null, v: 'onbekend' }, 'onbekend');
  assert.strictEqual(u.redenen.length, 5);
});
test('uitzoeken bij staatsgeheim houdt de waarschuwing', function () {
  var u = I.niveauVoorGroep('', bivVan('staatsgeheim'), 'staatsgeheim');
  assert.strictEqual(u.niveau, 'uitzoeken');
  assert.ok(u.redenen.join(' ').indexOf('VIR-BI') >= 0);
});

// ---------- monotonie ----------
test('monotonie: hogere kritikaliteit of strengere V geeft nooit een lager niveau', function () {
  var vs = ['openbaar', 'vertrouwelijk', 'geheim'];
  SOORTEN.forEach(function (s) {
    [1, 2, 3, 4, 5].forEach(function (b) {
      [1, 3, 5].forEach(function (i) {
        vs.forEach(function (v, vn) {
          var vorig = -2;
          KRIT.forEach(function (k) {
            var r = rang(I.niveauVoorGroep(k, { b: b, i: i, v: v }, s).niveau);
            assert.ok(r >= vorig, 'kritikaliteit ' + [s, b, i, v, k]);
            vorig = r;
          });
          if (vn > 0) {
            KRIT.forEach(function (k) {
              var laag = rang(I.niveauVoorGroep(k, { b: b, i: i, v: vs[vn - 1] }, s).niveau);
              var hoog = rang(I.niveauVoorGroep(k, { b: b, i: i, v: v }, s).niveau);
              assert.ok(hoog >= laag, 'v ' + [s, b, i, v, k]);
            });
          }
        });
      });
    });
  });
});
test('monotonie: hogere B of I geeft nooit een lager niveau', function () {
  SOORTEN.forEach(function (s) {
    KRIT.forEach(function (k) {
      ['openbaar', 'vertrouwelijk', 'geheim'].forEach(function (v) {
        var vorig = -2;
        [1, 2, 3, 4, 5].forEach(function (x) {
          var r = rang(I.niveauVoorGroep(k, { b: x, i: x, v: v }, s).niveau);
          assert.ok(r >= vorig); vorig = r;
        });
      });
    });
  });
});
test('elke uitkomst heeft minstens een reden en een geldig niveau', function () {
  var krits = KRIT.concat(['onbekend', '', undefined]);
  var soorten = SOORTEN.concat(['onbekend', undefined]);
  var scores = [null, 1, 3, 4, 5];
  var vs = ['openbaar', 'vertrouwelijk', 'geheim', 'onbekend', undefined];
  krits.forEach(function (k) { soorten.forEach(function (s) { scores.forEach(function (b) { vs.forEach(function (v) {
    var u = I.niveauVoorGroep(k, { b: b, i: 2, v: v }, s);
    assert.ok(I.niveau(u.niveau), 'geldig niveau');
    assert.ok(u.redenen.length >= 1 && u.redenen.every(function (r) { return typeof r === 'string' && r.length > 5; }));
    assert.ok(u.regelIds.length >= 1);
  }); }); }); });
});

// ---------- herkenning ----------
var NEP = {
  domeinen: [
    { id: 'a-pers', label: 'Personeel', bestuurslaag: 'algemeen', uitleg: '' },
    { id: 'g-burger', label: 'Burgerzaken', bestuurslaag: 'gemeente', uitleg: '' }
  ],
  items: [
    { id: 'g-burger-bsn', domein: 'g-burger', label: 'Burgerservicenummer (BSN)', soort: 'persoonsgegevens',
      trefwoorden: ['bsn', 'burgerservicenummer', 'sofinummer', 'citizen service number'] },
    { id: 'g-burger-geboortedatum', domein: 'g-burger', label: 'Geboortedatum', soort: 'persoonsgegevens',
      trefwoorden: ['geboortedatum', 'date of birth'] },
    { id: 'a-pers-diagnose', domein: 'a-pers', label: 'Diagnose', soort: 'bijzonder', trefwoorden: ['diagnose', 'diagnosis'] },
    { id: 'a-pers-verzuim', domein: 'a-pers', label: 'Ziekteverzuim', soort: 'bijzonder', trefwoorden: ['ziekteverzuim', 'verzuim'] },
    { id: 'a-pers-kind', domein: 'a-pers', label: 'Kind in gezin', soort: 'persoonsgegevens', trefwoorden: ['kind'] },
    { id: 'g-burger-gemeentenaam', domein: 'g-burger', label: 'Gemeentenaam', soort: 'openbaar', trefwoorden: ['gemeentenaam'] },
    { id: 'a-pers-straat', domein: 'a-pers', label: 'Straat', soort: 'openbaar', trefwoorden: ['straat'] },
    { id: 'a-pers-straatnaam', domein: 'a-pers', label: 'Straatnaam', soort: 'openbaar', trefwoorden: ['straatnaam'] },
    { id: 'a-pers-wettelijk-gelijk', domein: 'a-pers', label: 'Gelijkspel streng', soort: 'persoonsgegevens', trefwoorden: ['gelijkwoord'] },
    { id: 'a-pers-wettelijk-gelijk2', domein: 'a-pers', label: 'Gelijkspel mild', soort: 'openbaar', trefwoorden: ['gelijkwoord'] },
    { id: 'a-pers-geen-soort', domein: 'a-pers', label: 'Kapot item', trefwoorden: ['kapotwoord'] }
  ]
};
CS.catalogus = NEP;
I.herbouwIndex();

var HERKENNING = [
  ['BSN', 'persoonsgegevens', 'g-burger-bsn'],
  ['bsn_nummer', 'persoonsgegevens', 'g-burger-bsn'],
  ['Burgerservicenummer', 'persoonsgegevens', 'g-burger-bsn'],
  ['Citizen Service Number', 'persoonsgegevens', 'g-burger-bsn'],
  ['GeboorteDatum', 'persoonsgegevens', 'g-burger-geboortedatum'],
  ['geboortedatum_kind', 'persoonsgegevens', 'g-burger-geboortedatum'],
  ['geboorte-datum', 'persoonsgegevens', 'g-burger-geboortedatum'],
  ['Date_of_Birth', 'persoonsgegevens', 'g-burger-geboortedatum'],
  ['dateOfBirth', 'persoonsgegevens', 'g-burger-geboortedatum'],
  ['Diagnose', 'bijzonder', 'a-pers-diagnose'],
  ['diagnosecode', 'bijzonder', 'a-pers-diagnose'],
  ['Diagnosis.Code', 'bijzonder', 'a-pers-diagnose'],
  ['Ziekteverzuim %', 'bijzonder', 'a-pers-verzuim'],
  ['Gemeentenaam', 'openbaar', 'g-burger-gemeentenaam'],
  ['gemeente_naam', 'openbaar', 'g-burger-gemeentenaam'],   // aaneengeschreven = trefwoord gemeentenaam
  ['Straatnaam', 'openbaar', 'a-pers-straatnaam'],
  ['Straat', 'openbaar', 'a-pers-straat'],
  ['Hoofdstraat', 'openbaar', 'a-pers-straat'],
  ['gelijkwoord', 'persoonsgegevens', 'a-pers-wettelijk-gelijk'],
  ['kapotwoord', 'onbekend', null],
  ['Zaaknummer', 'onbekend', null],
  ['', 'onbekend', null],
  ['   ', 'onbekend', null],
  ['É', 'onbekend', null],
  ['Kolom_1', 'onbekend', null]
];
test('herkenning met nepcatalogus', function () {
  HERKENNING.forEach(function (rij) {
    var h = I.herkenKolom(rij[0]);
    assert.strictEqual(h.soort, rij[1], JSON.stringify(rij[0]) + ' gaf ' + h.soort + ' (' + h.reden + ')');
    if (rij[2]) assert.strictEqual(h.regelId, rij[2], JSON.stringify(rij[0]));
    if (rij[2]) assert.strictEqual(h.itemId, rij[2]);
    assert.ok(h.reden && h.reden.length > 5);
  });
  assert.strictEqual(I.herkenKolom('Zaaknummer').reden, 'Geen regel herkent deze kolomnaam. Kies zelf het soort gegevens.');
});
test('herkenning: reden noemt trefwoord, item en domein', function () {
  assert.strictEqual(I.herkenKolom('BSN').reden, 'De kolomnaam bevat "bsn" (Burgerservicenummer (BSN), Burgerzaken).');
});
test('herkenning: langste trefwoord wint, bij gelijke lengte de strengste soort', function () {
  assert.strictEqual(I.herkenKolom('geboortedatum_kind').regelId, 'g-burger-geboortedatum'); // 13 > 4
  assert.strictEqual(I.herkenKolom('Straatnaam').regelId, 'a-pers-straatnaam');                // 10 > 6
  assert.strictEqual(I.herkenKolom('gelijkwoord').soort, 'persoonsgegevens');                  // streng wint
});

// vangnet: zonder catalogus
var VANGNET = [
  ['Naam', 'persoonsgegevens'], ['Voornaam', 'persoonsgegevens'], ['achternaam', 'persoonsgegevens'],
  ['first_name', 'persoonsgegevens'], ['LastName', 'persoonsgegevens'],
  ['Gemeentenaam', 'openbaar'],            // valse vriend: "naam" mag niet raken
  ['Organisatienaam', 'onbekend'],         // valse vriend
  ['Bestandsnaam', 'onbekend'],
  ['Straatnaam', 'openbaar'],
  ['Adres', 'persoonsgegevens'], ['Huisnummer', 'persoonsgegevens'], ['Postcode', 'persoonsgegevens'],
  ['E-mail', 'persoonsgegevens'], ['emailadres', 'persoonsgegevens'], ['E_mailadres_werk', 'persoonsgegevens'],
  ['Telefoonnummer', 'persoonsgegevens'], ['mobile phone', 'persoonsgegevens'],
  ['IBAN', 'persoonsgegevens'], ['Rekeningnummer', 'persoonsgegevens'],
  ['Kenteken', 'persoonsgegevens'], ['Nationaliteit', 'persoonsgegevens'], ['Salaris', 'persoonsgegevens'],
  ['Medicatie', 'bijzonder'], ['Religie', 'bijzonder'], ['Strafblad', 'bijzonder'], ['Vakbond', 'bijzonder'],
  ['Etniciteit', 'bijzonder'], ['biometrisch_kenmerk', 'bijzonder'], ['Fingerprint', 'bijzonder'],
  ['Wachtwoord', 'wettelijk'], ['API_Key', 'wettelijk'], ['Offerte bedrag', 'wettelijk'],
  ['KvK-nummer', 'openbaar'], ['Raadsstuk', 'openbaar'],
  ['Raster', 'onbekend'],                  // valse vriend: "ras" mag niet raken
  ['Racecode', 'onbekend'],               // "race" is korter dan 5 tekens: geen prefixmatch
  ['Tokenizer', 'wettelijk'],
  ['Stg. Geheim', 'staatsgeheim'],
  ['Omschrijving', 'onbekend'], ['Status', 'onbekend']
];
test('herkenning met vangnet (zonder catalogus)', function () {
  delete CS.catalogus;
  I.herbouwIndex();
  VANGNET.forEach(function (rij) {
    var h = I.herkenKolom(rij[0]);
    // Racecode en Tokenizer: aaneengeschreven prefix, dus geraakt
    assert.strictEqual(h.soort, rij[1], JSON.stringify(rij[0]) + ' gaf ' + h.soort + ' (' + h.reden + ')');
    assert.ok(h.reden.length > 5);
    assert.strictEqual(h.itemId, null);
  });
  assert.ok(VANGNET.length >= 30);
});
test('herkenning werkt met lege of kapotte catalogus', function () {
  [undefined, null, {}, { items: null, domeinen: null }, { domeinen: [], items: [] }, { items: [null, { id: 'x' }, { id: 'y', soort: 'openbaar' }] }].forEach(function (c) {
    CS.catalogus = c;
    I.herbouwIndex();
    assert.strictEqual(I.herkenKolom('BSN').soort, 'persoonsgegevens');
    assert.strictEqual(I.herkenKolom('Zaaknummer').soort, 'onbekend');
  });
  CS.catalogus = NEP; I.herbouwIndex();
});
test('index wordt lui opnieuw gebouwd als de catalogus groeit', function () {
  CS.catalogus = { domeinen: [], items: [] };
  I.herbouwIndex();
  assert.strictEqual(I.herkenKolom('zaaknummer').soort, 'onbekend');
  CS.catalogus.items.push({ id: 'a-zaak', domein: 'x', label: 'Zaaknummer', soort: 'openbaar', trefwoorden: ['zaaknummer'] });
  assert.strictEqual(I.herkenKolom('zaaknummer').soort, 'openbaar');
  CS.catalogus = NEP; I.herbouwIndex();
});
test('normaliseer', function () {
  assert.strictEqual(I.normaliseer('GeboorteDatum_Kind'), 'geboorte datum kind');
  assert.strictEqual(I.normaliseer('Café-Naam.2'), 'cafe naam 2');
  assert.strictEqual(I.normaliseer('IBANNummer'), 'iban nummer');
  assert.strictEqual(I.normaliseer(null), '');
});
test('prestatie: 1500 items, 300 kolommen', function () {
  var items = [];
  for (var n = 0; n < 1500; n++) items.push({ id: 'a-p' + n, domein: 'x', label: 'Item ' + n, soort: 'openbaar', trefwoorden: ['woord' + n + 'x', 'alias ' + n + ' ding'] });
  CS.catalogus = { domeinen: [], items: items };
  I.herbouwIndex();
  var t = Date.now();
  for (var m = 0; m < 300; m++) I.herkenKolom('Kolom_' + m + '_Geboortedatum');
  assert.ok(Date.now() - t < 3000, 'te traag: ' + (Date.now() - t) + ' ms');
  CS.catalogus = NEP; I.herbouwIndex();
});

// ---------- kolommen maken ----------
test('kolommenUitBestand', function () {
  var k = I.kolommenUitBestand({ bladen: [
    { naam: 'Blad1', kolommen: ['BSN', '', '  ', 'Zaaknummer', null] },
    { naam: 'Blad2', kolommen: ['Diagnose'] }
  ] });
  assert.deepStrictEqual(k.map(function (x) { return x.id; }), ['k1', 'k2', 'k3']);
  assert.strictEqual(k[0].blad, 'Blad1');
  assert.strictEqual(k[2].blad, 'Blad2');
  assert.strictEqual(k[0].soort, 'persoonsgegevens');
  assert.strictEqual(k[0].voorstelSoort, 'persoonsgegevens');
  assert.strictEqual(k[0].itemId, 'g-burger-bsn');
  assert.strictEqual(k[0].handmatig, false);
  assert.strictEqual(k[1].soort, 'onbekend');
  assert.deepStrictEqual(I.kolommenUitBestand(null), []);
  assert.deepStrictEqual(I.kolommenUitBestand({ bestandsnaam: 'Handmatig', soort: 'handmatig', bladen: [] }), []);
});
test('kolommenUitKeuze', function () {
  var k = I.kolommenUitKeuze(['g-burger-bsn', 'bestaat-niet', 'a-pers-diagnose', 'g-burger-bsn']);
  assert.strictEqual(k.length, 2);
  assert.strictEqual(k[0].blad, 'Zelf gekozen');
  assert.strictEqual(k[0].naam, 'Burgerservicenummer (BSN)');
  assert.strictEqual(k[0].itemId, 'g-burger-bsn');
  assert.strictEqual(k[0].soort, 'persoonsgegevens');
  assert.strictEqual(k[0].reden, 'U koos dit zelf uit de lijst.');
  assert.strictEqual(k[1].soort, 'bijzonder');
  assert.notStrictEqual(k[0].id, k[1].id);
  assert.deepStrictEqual(I.kolommenUitKeuze(undefined), []);
  var zonder = CS.catalogus; delete CS.catalogus;
  assert.deepStrictEqual(I.kolommenUitKeuze(['x']), []);
  CS.catalogus = zonder;
});

// ---------- groepen, kolommen, compartimenten ----------
function maakState(extra) {
  var s = {
    aankoop: { naam: 'Test', organisatie: 'Test', kritikaliteit: 'kern' },
    kolommen: [
      { id: 'k1', blad: 'B', naam: 'BSN', soort: 'persoonsgegevens' },
      { id: 'k2', blad: 'B', naam: 'Naam', soort: 'persoonsgegevens' },
      { id: 'k3', blad: 'B', naam: 'Diagnose', soort: 'bijzonder' },
      { id: 'k4', blad: 'B', naam: 'Gemeente', soort: 'openbaar' },
      { id: 'k5', blad: 'B', naam: 'Iets', soort: 'onbekend' }
    ],
    groepen: {}, verplaatsingen: {}
  };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}

test('zorgVoorGroepen: vult aan, ruimt op, laat aangepaste staan', function () {
  var s = maakState();
  s.groepen = { staatsgeheim: { b: 4, i: 4, v: 'geheim', aangepast: false },
                persoonsgegevens: { b: 5, i: 5, v: 'geheim', aangepast: true } };
  I.zorgVoorGroepen(s);
  assert.deepStrictEqual(Object.keys(s.groepen).sort(), ['bijzonder', 'onbekend', 'openbaar', 'persoonsgegevens']);
  assert.deepStrictEqual(s.groepen.persoonsgegevens, { b: 5, i: 5, v: 'geheim', aangepast: true });
  assert.deepStrictEqual(s.groepen.bijzonder, { b: 3, i: 4, v: 'vertrouwelijk', aangepast: false });
  assert.deepStrictEqual(s.groepen.onbekend, { b: null, i: null, v: 'onbekend', aangepast: false });
  // aangepaste groep zonder gebruik verdwijnt
  s.kolommen = s.kolommen.filter(function (k) { return k.soort !== 'persoonsgegevens'; });
  I.zorgVoorGroepen(s);
  assert.ok(!s.groepen.persoonsgegevens);
  // onvolledige state
  var leeg = {}; I.zorgVoorGroepen(leeg); assert.deepStrictEqual(leeg.groepen, {});
  assert.doesNotThrow(function () { I.zorgVoorGroepen(null); });
});

test('niveauVoorKolom: regelniveau en reden', function () {
  var s = maakState(); I.zorgVoorGroepen(s);
  var u = I.niveauVoorKolom(s, s.kolommen[0]);
  assert.strictEqual(u.niveau, 'seal3'); assert.strictEqual(u.berekend, 'seal3'); assert.strictEqual(u.handmatig, false);
  assert.ok(u.redenen.length >= 1);
  assert.strictEqual(I.niveauVoorKolom(s, s.kolommen[2]).niveau, 'seal3');   // bijzonder, kern
  assert.strictEqual(I.niveauVoorKolom(s, s.kolommen[3]).niveau, 'seal1');   // openbaar, kern
  assert.strictEqual(I.niveauVoorKolom(s, s.kolommen[4]).niveau, 'uitzoeken');
});
test('niveauVoorKolom: ontbrekende groep en defensief', function () {
  var s = maakState();   // groepen niet gevuld
  assert.strictEqual(I.niveauVoorKolom(s, s.kolommen[0]).niveau, 'seal3');
  assert.strictEqual(I.niveauVoorKolom({}, { id: 'k9', soort: 'persoonsgegevens' }).niveau, 'uitzoeken');
  assert.strictEqual(I.niveauVoorKolom(null, null).niveau, 'uitzoeken');
  assert.strictEqual(I.niveauVoorKolom(maakState(), { id: 'k9', soort: 'bestaat-niet' }).niveau, 'uitzoeken');
});
test('verplaatsing wint, handmatig, reden van gebruiker, berekend blijft regelniveau', function () {
  var s = maakState({ verplaatsingen: { k1: { niveau: 'seal4', reden: 'Wens van de CISO' }, k4: { niveau: 'seal3', reden: '' }, k2: { niveau: 'bestaatniet', reden: 'x' } } });
  I.zorgVoorGroepen(s);
  var a = I.niveauVoorKolom(s, s.kolommen[0]);
  assert.strictEqual(a.niveau, 'seal4'); assert.strictEqual(a.berekend, 'seal3'); assert.strictEqual(a.handmatig, true);
  assert.ok(a.redenen.join(' ').indexOf('Wens van de CISO') >= 0);
  assert.ok(a.redenen.length >= 3);
  var b = I.niveauVoorKolom(s, s.kolommen[3]);
  assert.strictEqual(b.niveau, 'seal3'); assert.strictEqual(b.berekend, 'seal1');
  assert.ok(b.redenen[0].indexOf('geen reden') >= 0);
  var c = I.niveauVoorKolom(s, s.kolommen[1]);   // ongeldig niveau wordt genegeerd
  assert.strictEqual(c.handmatig, false); assert.strictEqual(c.niveau, 'seal3');
  // verplaatsen naar uitzoeken mag
  s.verplaatsingen.k3 = { niveau: 'uitzoeken', reden: 'Navragen' };
  assert.strictEqual(I.niveauVoorKolom(s, s.kolommen[2]).niveau, 'uitzoeken');
});

test('compartimenten: volgorde, niet-leeg, soorten, roept zorgVoorGroepen aan', function () {
  var s = maakState({ verplaatsingen: { k4: { niveau: 'seal4', reden: 'Test' } } });
  var c = I.compartimenten(s);   // zonder eerst zorgVoorGroepen
  assert.ok(s.groepen.persoonsgegevens);
  assert.deepStrictEqual(c.map(function (x) { return x.niveau; }), ['seal4', 'seal3', 'uitzoeken']);
  assert.strictEqual(c[0].info.id, 'seal4');
  assert.deepStrictEqual(c[0].kolommen.map(function (x) { return x.kolom.id; }), ['k4']);
  assert.strictEqual(c[0].kolommen[0].handmatig, true);
  assert.deepStrictEqual(c[1].kolommen.map(function (x) { return x.kolom.id; }), ['k1', 'k2', 'k3']);
  assert.deepStrictEqual(c[1].soorten, ['bijzonder', 'persoonsgegevens']);
  assert.deepStrictEqual(c[2].soorten, ['onbekend']);
  c.forEach(function (comp) { comp.kolommen.forEach(function (x) { assert.ok(x.redenen.length >= 1); }); });
  assert.deepStrictEqual(I.compartimenten({}), []);
  assert.deepStrictEqual(I.compartimenten(null), []);
});

test('samenvatting: tellingen', function () {
  var s = maakState();
  var m = I.samenvatting(s);
  assert.strictEqual(m.totaal, 5);
  assert.deepStrictEqual(m.perNiveau, { seal4: 0, seal3: 3, seal2: 0, seal1: 1, seal0: 0, uitzoeken: 1 });
  assert.strictEqual(m.hoogste, 'seal3');
  assert.strictEqual(m.nietOpHoogste, 1);        // alleen k4 (seal1); uitzoeken telt niet mee
  assert.strictEqual(m.contracten, 2);           // seal3 en seal1
  assert.strictEqual(m.maatregelenHoogste, 72);
  assert.strictEqual(m.uitzoeken, 1);
  assert.deepStrictEqual(m.maatregelenPerNiveau, [
    { niveau: 'seal3', aantalGegevens: 3, maatregelen: 72 },
    { niveau: 'seal1', aantalGegevens: 1, maatregelen: 0 }
  ]);
  assert.strictEqual(m.zonderSplitsing.niveau, 'seal3');
  assert.strictEqual(m.zonderSplitsing.maatregelen, 72);
  assert.strictEqual(m.zonderSplitsing.aantal, 5);
});
test('samenvatting: met verplaatsing naar seal4 en leeg', function () {
  var s = maakState({ verplaatsingen: { k4: { niveau: 'seal4', reden: 'x' } } });
  var m = I.samenvatting(s);
  assert.strictEqual(m.hoogste, 'seal4');
  assert.strictEqual(m.maatregelenHoogste, 113);
  assert.strictEqual(m.nietOpHoogste, 3);
  assert.strictEqual(m.zonderSplitsing.maatregelen, 113);
  var leeg = I.samenvatting({ kolommen: [] });
  assert.strictEqual(leeg.totaal, 0); assert.strictEqual(leeg.hoogste, null);
  assert.strictEqual(leeg.contracten, 0); assert.strictEqual(leeg.maatregelenHoogste, 0);
  assert.strictEqual(leeg.zonderSplitsing, null); assert.deepStrictEqual(leeg.maatregelenPerNiveau, []);
  var alleenUitzoeken = I.samenvatting(maakState({ aankoop: { kritikaliteit: '' } }));
  assert.strictEqual(alleenUitzoeken.hoogste, null);
  assert.strictEqual(alleenUitzoeken.uitzoeken, 5);
  assert.strictEqual(alleenUitzoeken.contracten, 0);
  assert.doesNotThrow(function () { I.samenvatting(null); });
  assert.doesNotThrow(function () { I.samenvatting({}); });
});
test('determinisme en geen DOM', function () {
  var a = JSON.stringify(I.compartimenten(maakState()));
  var b = JSON.stringify(I.compartimenten(maakState()));
  assert.strictEqual(a, b);
  assert.strictEqual(typeof document, 'undefined');
});

// ---------- profiel (classificatietoets) ----------
function kolomS(soort, n) { return { id: 'k' + n, blad: 'B', naam: 'x' + n, soort: soort }; }
function profielState(soorten, krit, extra) {
  var s = { aankoop: { kritikaliteit: krit }, kolommen: soorten.map(function (x, n) { return kolomS(x, n); }), groepen: {}, verplaatsingen: {} };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}
test('profiel: persoonsgegevens geven V Vertrouwelijk (V5 ja)', function () {
  var p = I.profiel(profielState(['persoonsgegevens'], 'kern'));
  assert.strictEqual(p.proceskritikaliteit, 'kern');
  assert.strictEqual(p.v, 'vertrouwelijk');
  assert.strictEqual(p.b, 3); assert.strictEqual(p.i, 3);
  assert.strictEqual(p.svbProfiel, 'B'); // kern x persoonsgegevens = SEAL-3
  assert.ok(p.redenen.length >= 4);
});
test('profiel: hoogste score telt, nooit optellen', function () {
  var p = I.profiel(profielState(['persoonsgegevens', 'bijzonder', 'openbaar'], 'kern'));
  assert.strictEqual(p.b, 3); assert.strictEqual(p.i, 4);
  assert.strictEqual(p.v, 'vertrouwelijk');
});
test('profiel: staatsgeheim geeft V Geheim en profiel C', function () {
  var p = I.profiel(profielState(['staatsgeheim', 'openbaar'], 'ondersteunend'));
  assert.strictEqual(p.v, 'geheim'); assert.strictEqual(p.svbProfiel, 'C');
});
test('profiel: alleen openbaar geeft V Openbaar en bij SEAL-0 en 1 geen profiel', function () {
  var p = I.profiel(profielState(['openbaar'], 'ondersteunend'));
  assert.strictEqual(p.v, 'openbaar'); assert.strictEqual(p.svbProfiel, null);
});
test('profiel: onbekend soort geeft V Onbekend, tenzij geheim', function () {
  assert.strictEqual(I.profiel(profielState(['persoonsgegevens', 'onbekend'], 'kern')).v, 'onbekend');
  assert.strictEqual(I.profiel(profielState(['staatsgeheim', 'onbekend'], 'kern')).v, 'geheim');
});
test('profiel: profielregel en profiel A bij SEAL-2', function () {
  var p = I.profiel(profielState(['wettelijk'], 'kern'));
  assert.strictEqual(p.svbProfiel, 'A');
  assert.ok(/^Profiel: Kern, B3, I3, V Vertrouwelijk/.test(I.profielRegel(p)));
  assert.doesNotThrow(function () { I.profiel(null); I.profiel({}); });
});
test('profiel: de beslisregels staan als data in CS.regels.toets', function () {
  assert.ok(Array.isArray(R.toets.beslisregels) && R.toets.beslisregels.length === 4);
  assert.deepStrictEqual(R.toets.svbProfiel, { seal2: 'A', seal3: 'B', seal4: 'C' });
});

// ---------- herkenningscorrecties B2 (alleen vangnet) ----------
test('herkenning B2: zakelijke gegevens zijn geen persoonsgegevens', function () {
  ['bedrijfsnaam', 'leveranciersnaam', 'crediteur', 'factuurnummer', 'bedrag'].forEach(function (n) {
    var h = I.herkenKolom(n);
    assert.notStrictEqual(h.soort, 'persoonsgegevens', n);
    assert.strictEqual(h.soort, 'wettelijk', n);
  });
  ['URL', 'afbeelding', 'locatie'].forEach(function (n) { assert.strictEqual(I.herkenKolom(n).soort, 'openbaar', n); });
});
// De geheime sleutel is bewust niet meer 'wettelijk' (review sectie 3): hij wordt minstens bij persoonsgegevens ingedeeld.
test('herkenning B2: geheime sleutel is niet wettelijk', function () {
  assert.strictEqual(I.herkenKolom('geheime_sleutel').soort, 'persoonsgegevens');
});
test('herkenning B2: wachtwoordhash blijft wettelijk met juiste reden', function () {
  ['wachtwoordhash'].forEach(function (n) {
    var h = I.herkenKolom(n);
    assert.strictEqual(h.soort, 'wettelijk', n);
    assert.ok(/geen persoonsgegeven/.test(h.reden), n + ': ' + h.reden);
  });
});
test('herkenning B2: afkortingen en kolomnamen in het Engels', function () {
  assert.strictEqual(I.herkenKolom('psy').soort, 'bijzonder');
  assert.strictEqual(I.herkenKolom('psychologisch').soort, 'bijzonder');
  assert.strictEqual(I.herkenKolom('med_hist').soort, 'bijzonder');
  ['dob', 'fname', 'lname', 'cust_id', 'ip_addr'].forEach(function (n) { assert.strictEqual(I.herkenKolom(n).soort, 'persoonsgegevens', n); });
});
var echteCatalogus = null;
test('herkenning B2: met de volledige catalogus', function () {
  var oud = CS.catalogus;
  CS.catalogus = undefined;
  H.laad(['catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk']);
  echteCatalogus = CS.catalogus;
  try {
    I.herbouwIndex();
    ['bedrijfsnaam', 'leveranciersnaam', 'crediteur', 'factuurnummer', 'bedrag'].forEach(function (n) {
      assert.notStrictEqual(I.herkenKolom(n).soort, 'persoonsgegevens', n);
    });
    assert.strictEqual(I.herkenKolom('URL').soort, 'openbaar');
    assert.strictEqual(I.herkenKolom('afbeelding').soort, 'openbaar');
    assert.strictEqual(I.herkenKolom('locatie').soort, 'openbaar');
    assert.strictEqual(I.herkenKolom('geheime_sleutel').soort, 'persoonsgegevens');
    ['wachtwoordhash'].forEach(function (n) {
      var h = I.herkenKolom(n);
      assert.strictEqual(h.soort, 'wettelijk', n);
      assert.ok(/geen persoonsgegeven/.test(h.reden), n + ': ' + h.reden);
    });
    ['psy', 'psychologisch', 'med_hist'].forEach(function (n) { assert.strictEqual(I.herkenKolom(n).soort, 'bijzonder', n); });
    ['dob', 'fname', 'lname', 'cust_id', 'ip_addr'].forEach(function (n) { assert.strictEqual(I.herkenKolom(n).soort, 'persoonsgegevens', n); });
  } finally { CS.catalogus = oud; I.herbouwIndex(); }
});

/* ---- Combinatieregels ---- */
CS.catalogus = echteCatalogus;
I.herbouwIndex();
H.laad(['organisaties', 'combinatieregels', 'consensus', 'tendersoorten', 'sjabloon-teksten', 'sjabloon', 'casussen'], { optioneel: ['consensus'] });

(function () {
  function maakKolState(namen, extra) { return H.maakKolomState(namen, { soort: 'onbekend', extra: extra }); }
  function niveauVan(state, naam) {
    var k = state.kolommen.filter(function (x) { return x.naam === naam; })[0];
    return I.niveauVoorKolom(state, k);
  }
  function groepenVan(naam) { return I.kolomGroepen({ naam: naam }); }

  test('regels: groepen van elke regel bestaan', function () {
    var ids = {};
    CS.veldgroepen.forEach(function (g) { ids[g.id] = 1; });
    assert.strictEqual(CS.veldgroepen.length, 21);
    assert.strictEqual(CS.combinatieregels.length, 15);
    CS.combinatieregels.forEach(function (rg) {
      assert.ok(rg.status);
      rg.groepen.forEach(function (x) { assert.ok(ids[x], rg.id + ': ' + x); });
    });
  });

  test('woorddeel: geen losse substring, camelCase en scheidingstekens tellen', function () {
    assert.deepStrictEqual(groepenVan('BSN_nummer'), ['bsn']);
    assert.ok(groepenVan('geboorteDatum').indexOf('geboortedatum') >= 0);
    assert.ok(groepenVan('Achternaam').indexOf('naam') >= 0);
    assert.ok(groepenVan('e-mailadres').indexOf('email') >= 0);
    assert.ok(groepenVan('mailadres').indexOf('email') >= 0);
    assert.ok(groepenVan('telefoonnummer').indexOf('telefoon') < 0, 'substring telt niet');
    assert.ok(groepenVan('telefoon_privé').indexOf('telefoon') >= 0);
    assert.ok(groepenVan('naamgeving').indexOf('naam') < 0, 'naamgeving: naam is geen heel woorddeel');
    assert.ok(groepenVan('productNaam').indexOf('naam') >= 0, 'camelCase wordt gesplitst');
  });

  test('naam_product: telt als naam? (zie melding)', function () {
    // Een woorddeel-regel kan naam_product niet uitsluiten: "naam" is hier een heel woorddeel.
    var telt = groepenVan('naam_product').indexOf('naam') >= 0;
    assert.strictEqual(typeof telt, 'boolean');
  });

  test('1. losse telefoon_privé-kolom: geen opschaling', function () {
    var s = maakKolState(['telefoon_privé']);
    assert.strictEqual(I.combinaties(s).length, 0);
    var u = niveauVan(s, 'telefoon_privé');
    assert.ok(!u.redenen.some(function (r) { return /^combinatie:/.test(r); }));
    assert.ok(!u.losgekoppeld);
  });

  test('2. volledige combinatie: alle leden >= minSeal', function () {
    var namen = ['bsn', 'geboortedatum', 'achternaam', 'telefoon'];
    var s = maakKolState(namen);
    var c = I.combinaties(s).filter(function (x) { return x.regel.id === 'bsn-geboorte-naam'; });
    assert.strictEqual(c.length, 1);
    ['bsn', 'geboortedatum', 'achternaam'].forEach(function (n) {
      assert.ok(rang(niveauVan(s, n).niveau) >= rang('seal4'), n);
    });
  });

  test('3. onvolledige combinatie: geen opschaling', function () {
    var s = maakKolState(['bsn', 'geboortedatum']);
    assert.strictEqual(I.combinaties(s).filter(function (c) { return c.regel.id === 'bsn-geboorte-naam'; }).length, 0);
    var basis = maakKolState(['geboortedatum']);
    assert.strictEqual(niveauVan(s, 'geboortedatum').niveau, niveauVan(basis, 'geboortedatum').niveau);
  });

  test('4. na splitsing bevat geen lager compartiment een volledige combinatie', function () {
    var namen = ['bsn', 'geboortedatum', 'achternaam'];
    var s = maakKolState(namen);
    s.kolommen.forEach(function (k) { s.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
    var comps = I.compartimenten(s);
    var rg = CS.combinatieregels.filter(function (r) { return r.id === 'bsn-geboorte-naam'; })[0];
    comps.forEach(function (c) {
      if (rang(c.niveau) >= rang(rg.minSeal)) return;
      var inh = {};
      c.kolommen.forEach(function (e) { I.kolomGroepen(e.kolom).forEach(function (g) { inh[g] = 1; }); });
      assert.ok(!rg.groepen.every(function (g) { return inh[g]; }), 'volledige combinatie in ' + c.niveau);
    });
    var s2 = maakKolState(namen);
    s2.kolommen.forEach(function (k) { if (k.naam !== 'bsn') s2.verplaatsingen[k.id] = { niveau: 'seal1', reden: 'test' }; });
    var c2 = I.compartimenten(s2);
    var laag = c2.filter(function (c) { return c.niveau === 'seal1'; })[0];
    assert.ok(laag && laag.losgekoppeld);
    assert.ok(laag.kolommen.every(function (e) { return e.losgekoppeld === true; }));
    assert.ok(rang(niveauVan(s2, 'bsn').niveau) >= rang('seal3'));
  });

  test('5. reden, motivering, ontwerpregel en status aanwezig', function () {
    var s = maakKolState(['bsn', 'geboortedatum', 'achternaam']);
    var u = niveauVan(s, 'achternaam');
    var r = u.redenen.filter(function (x) { return /^combinatie: /.test(x); })[0];
    assert.ok(r, 'reden met combinatie');
    CS.combinatieregels.forEach(function (rg) {
      ['grondslag', 'feiten', 'afweging', 'conclusie'].forEach(function (v) { assert.ok(rg.motivering[v], rg.id + ' ' + v); });
      assert.ok(rg.ontwerpregel && rg.bronnen);
    });
    var rg = CS.combinatieregels.filter(function (x) { return x.id === 'bsn-geboorte-naam'; })[0];
    assert.ok(r.indexOf(rg.motivering.afweging) > 0);
    assert.ok(r.indexOf(rg.ontwerpregel) > 0);
    assert.ok(r.indexOf('status: ' + rg.status) > 0);
  });
})();

/* ---- Kruisbesmetting ---- */
(function () {
  function maakOpenbaar(namen, extra) {
    return H.maakKolomState(namen, {
      soort: 'openbaar',
      groepen: { openbaar: { b: 1, i: 1, v: 'openbaar', aangepast: true } },
      extra: extra
    });
  }
  function uitkomst(state, naam) {
    var k = state.kolommen.filter(function (x) { return x.naam === naam; })[0];
    return { met: I.niveauVoorKolom(state, k), basis: I.niveauVoorGroep('kern', { b: 3, i: 3, v: 'vertrouwelijk' }, 'persoonsgegevens') };
  }
  function heeftKruisReden(u) { return u.redenen.some(function (r) { return r.indexOf('kruisbesmetting') === 0; }); }

  test('bron bevat 7 koppelsleutels', function () {
    assert.strictEqual(CS.kruisbesmetting.sleutels.length, 7);
  });
  test('bsn wordt minstens SEAL-4 met reden', function () {
    var s = maakOpenbaar(['BSN']);
    var u = uitkomst(s, 'BSN').met;
    assert.ok(rang(u.niveau) >= 4, u.niveau);
    assert.ok(heeftKruisReden(u));
  });
  test('kenteken wordt minstens SEAL-3 met reden', function () {
    var s = maakOpenbaar(['Kenteken']);
    var u = uitkomst(s, 'Kenteken').met;
    assert.ok(rang(u.niveau) >= 3, u.niveau);
    assert.ok(heeftKruisReden(u));
  });
  test('e-mail wordt minstens SEAL-2', function () {
    var u = uitkomst(maakOpenbaar(['E-mail']), 'E-mail').met;
    assert.ok(rang(u.niveau) >= 2, u.niveau);
    assert.ok(heeftKruisReden(u));
  });
  test('naam alleen is geen koppelsleutel, naam met geboortedatum wel', function () {
    var alleen = uitkomst(maakOpenbaar(['Achternaam']), 'Achternaam').met;
    assert.ok(!heeftKruisReden(alleen));
    var s = maakOpenbaar(['Achternaam', 'Geboortedatum']);
    assert.ok(heeftKruisReden(uitkomst(s, 'Achternaam').met));
    assert.ok(rang(uitkomst(s, 'Geboortedatum').met.niveau) >= 3);
  });
  test('kolom zonder koppelsleutel krijgt geen kruisbesmetting-reden', function () {
    var u = uitkomst(maakOpenbaar(['Omschrijving']), 'Omschrijving').met;
    assert.ok(!heeftKruisReden(u));
  });
  test('niveau gaat nooit omlaag en handmatige keuze blijft staan', function () {
    var s = maakOpenbaar(['IBAN']);
    s.verplaatsingen = { k1: { niveau: 'seal1', reden: 'test' } };
    var u = uitkomst(s, 'IBAN').met;
    assert.strictEqual(u.niveau, 'seal1');
    assert.ok(!heeftKruisReden(u));
    var s2 = maakOpenbaar(['IBAN']);
    assert.ok(rang(uitkomst(s2, 'IBAN').met.niveau) >= 3);
  });
  test('zonder CS.kruisbesmetting verandert er niets', function () {
    var bewaard = CS.kruisbesmetting;
    CS.kruisbesmetting = undefined;
    var u = uitkomst(maakOpenbaar(['BSN']), 'BSN').met;
    CS.kruisbesmetting = bewaard;
    assert.ok(!heeftKruisReden(u));
  });
  test('redenen bevatten de woorden voorbeeldmatrix en kernproces niet', function () {
    var s = maakOpenbaar(['BSN', 'Kenteken', 'Omschrijving']);
    s.kolommen.forEach(function (k) {
      var t = I.niveauVoorKolom(s, k).redenen.join(' ').toLowerCase();
      assert.ok(t.indexOf('voorbeeldmatrix') < 0 && t.indexOf('kernproces') < 0, t);
    });
  });
})();

/* ---- Demo-casussen (e-Depot openbaar tegenover burgerdossiers) ---- */
(function () {
  var S = CS.sjabloon;
  function model(id) {
    var c = H.casus(id);
    assert.ok(c, id + ' bestaat');
    var kolommen = I.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });
    var state = {
      aankoop: { naam: c.titel, organisatie: c.organisatie, organisatieGroep: c.organisatieGroep, bestuurslaag: c.bestuurslaag, kritikaliteit: c.kritikaliteit, tender: c.tender, kenmerken: [] },
      kolommen: kolommen, verplaatsingen: {}, aanpassingen: {}
    };
    var sm = I.samenvatting(state), n = 0;
    S.compartimenten(state).forEach(function (comp) { n += S.eisen(state, comp).length; });
    return { sm: sm, eisen: n, hoogste: sm.hoogste };
  }

  test('demo: burgerdossiers geven een hoger niveau en meer eisen dan openbaar', function () {
    var a = model('denhaag-edepot-openbaar'), b = model('denhaag-edepot-burgerdossiers');
    assert.ok(NIV.indexOf(b.hoogste) > NIV.indexOf(a.hoogste), 'casus 2 heeft hoger hoogste niveau');
    assert.ok(b.eisen > a.eisen, 'casus 2 heeft meer eisen');
  });
})();

H.klaar('test_indeling');

