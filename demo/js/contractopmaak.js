(function (root) {
  var CS = root.CS = root.CS || {};

  // Opmaak van het contract per organisatie, nagebouwd naar echte, openbare conceptovereenkomsten op TenderNed.
  // Alleen de vorm (voorblad, kop, aanhef, overwegingen, ondertekening, paraaf) komt uit die stukken; de eisen niet.
  // Namen van echte ondertekenaars zijn bewust weggelaten. Geen logo's (hergebruik niet toegestaan).
  var TN = 'https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/';
  var BRON = {
    'Den Haag': { label: 'Concept Overeenkomst e-depot, gemeente Den Haag (aanbesteding 210162) en Overeenkomst Nieuw Haags Bibliotheeksysteem (210078)', url: TN + '247525/documenten/7560759/content' },
    'Amsterdam': { label: 'Model Raamcontract Recovery Audit, gemeente Amsterdam, versie 1.0 van 16 december 2021 (bijlage 1, TenderNed 258801)', url: TN + '258801/documenten/7403053/content' },
    'Rijksoverheid': { label: 'Concept Dienstverleningsovereenkomst ARVODI-2025, ministerie van BZK, Re-design CSO (bijlage A, TenderNed 449423, november 2026)', url: TN + '449423/documenten/15274791/content' }
  };

  function p(t, b) { return { soort: 'p', runs: [{ t: t, b: !!b }] }; }
  function kop(t) { return { soort: 'h2', runs: [{ t: t }] }; }
  function li(t) { return { soort: 'li', runs: [{ t: t }] }; }
  function cel(t, b) { return { runs: [{ t: String(t), b: !!b }] }; }
  function teken(links, rechts) {
    var n = Math.max(links.length, rechts.length), rijen = [];
    for (var i = 0; i < n; i++) rijen.push([cel(links[i] || '', i === 0), cel(rechts[i] || '', i === 0)]);
    return { soort: 'tabel', rand: false, rijen: rijen };
  }

  // ctx: { wie, kort, naam, datum, kenmerk, niveauZin, voorwaarden, kleur, demoRegel }
  var OPMAAK = {
    'Den Haag': function (c) {
      return {
        kopLinks: 'Gemeente Den Haag', kopRegel2: 'Overeenkomst ' + c.naam + ' · kenmerk ' + c.kenmerk,
        voetregels: ['Paraaf Opdrachtgever: ……………            Paraaf Leverancier: ……………', c.demoRegel],
        voor: [
          { soort: 'voorblad', voor: 2400, runs: [{ t: 'Concept Overeenkomst', b: true, sz: 28, kleur: c.kleur }] },
          { soort: 'voorblad', runs: [{ t: c.naam, b: true, sz: 28, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: 'Looptijd: 4 jaar, met tweemaal een verlengoptie van 12 maanden', sz: 28, kleur: '333333' }] },
          { soort: 'voorblad', voor: 600, runs: [{ b: true, t: 'Gemeente Den Haag', sz: 28, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: '-', sz: 28, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: '[in te vullen door Leverancier]', sz: 28, kleur: '333333' }] },
          { soort: 'voorblad', voor: 600, runs: [{ t: 'Kenmerk ' + c.kenmerk + ' · ' + c.datum, sz: 18, kleur: '555555' }] },
          { soort: 'pagina' },
          kop('ONDERGETEKENDEN'),
          p('1. De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [naam en functie ondertekenaar], daartoe aangewezen door de burgemeester op grond van artikel 171 Gemeentewet en artikel 10:3 Algemene wet bestuursrecht, hierna te noemen: "Opdrachtgever";'),
          p('en'),
          p('2. [in te vullen door Leverancier: volledige statutaire naam], statutair gevestigd te [plaats], ingeschreven bij de Kamer van Koophandel onder nummer [KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [naam en functie], hierna te noemen: "Leverancier";'),
          p('hierna gezamenlijk te noemen: "Partijen",'),
          kop('OVERWEGENDE DAT'),
          li('Opdrachtgever een Europese aanbesteding heeft gehouden voor ' + c.naam + ' en de opdracht aan Leverancier heeft gegund;'),
          li(c.niveauZin),
          li('op deze overeenkomst van toepassing zijn: ' + c.voorwaarden + ';'),
          li('Partijen in deze overeenkomst vastleggen onder welke voorwaarden Leverancier de dienst levert;'),
          kop('KOMEN HET VOLGENDE OVEREEN')
        ],
        na: [
          kop('ONDERTEKENING'),
          p('Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,'),
          teken(['Gemeente Den Haag', 'Den Haag, ' + c.datum, '', '', '……………………………………', '[naam en functie ondertekenaar]'],
                ['Leverancier', '[plaats], [datum]', '', '', '……………………………………', '[naam en functie ondertekenaar]'])
        ]
      };
    },
    'Amsterdam': function (c) {
      return {
        kopLinks: 'Gemeente Amsterdam', kopRegel2: 'Versie 1.0 · Datum ' + c.datum + ' · Raamcontract ' + c.naam,
        voetregels: ['Paraaf Gemeente: ……………            Paraaf Contractant: ……………', c.demoRegel],
        voor: [
          { soort: 'voorblad', voor: 2400, runs: [{ t: 'Raamcontract', b: true, sz: 42, kleur: c.kleur }] },
          { soort: 'voorblad', runs: [{ t: c.naam, b: true, sz: 28, kleur: '202020' }] },
          { soort: 'voorblad', voor: 600, runs: [{ t: 'Gemeente Amsterdam · kenmerk ' + c.kenmerk, sz: 21, kleur: '202020' }] },
          { soort: 'voorblad', runs: [{ t: 'Versie 1.0 · ' + c.datum, sz: 18, kleur: '555555' }] },
          { soort: 'pagina' },
          kop('PARTIJEN'),
          p('1. Gemeente Amsterdam, in deze vertegenwoordigd door [naam en functie ondertekenaar] van de gemeente Amsterdam, gevestigd te 1011 PN Amsterdam aan de Amstel 1, hierna te noemen: de Gemeente,'),
          p('en'),
          p('2. [in te vullen door Contractant: volledige naam], statutair gevestigd te [adres], ingeschreven in de Kamer van Koophandel onder nummer [KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [naam en functie], hierna te noemen: de Contractant.'),
          p('Bestaat de Contractant uit een combinatie van bedrijven, dan zijn alle tot deze combinatie behorende partijen hoofdelijk aansprakelijk voor alle uit dit Raamcontract voortvloeiende verplichtingen. Een nieuwe onderaannemer inschakelen kan alleen met schriftelijke toestemming van de Gemeente.'),
          kop('NEMEN HET VOLGENDE IN AANMERKING'),
          li('a. De doelstelling, context, voorschriften en eisen bij de uitvoering van de opdracht zijn vastgelegd in de aanbestedingsleidraad met kenmerk ' + c.kenmerk + ';'),
          li('b. ' + c.niveauZin),
          li('c. De Gemeente wenst naar aanleiding van de gunning dit Raamcontract met de Contractant te sluiten;'),
          li('d. Dit Raamcontract legt de wederzijdse rechten en verplichtingen tussen partijen vast, zoals die bij de uitvoering van de opdracht gelden. Van toepassing zijn: ' + c.voorwaarden + '.'),
          kop('EN KOMEN DAAROM OVEREEN')
        ],
        na: [
          kop('ONDERTEKENING'),
          p('Aldus in tweevoud opgemaakt en ondertekend te Amsterdam op ' + c.datum + '.'),
          teken(['Namens de Gemeente', '', '', '_______________________', '[naam en functie ondertekenaar]'],
                ['Namens Contractant', '', '', '_______________________', '[naam en functie ondertekenaar]'])
        ]
      };
    },
    'Rijksoverheid': function (c) {
      var min = /^ministerie/i.test(c.wie) ? c.wie.replace(/^Ministerie/, 'het ministerie') : 'het ministerie';
      return {
        kopLinks: c.wie, kopRegel2: 'Kenmerk: ' + c.kenmerk,
        voetregels: ['Paraaf Opdrachtgever: ……………            Paraaf Opdrachtnemer: ……………', c.demoRegel],
        voor: [
          { soort: 'voorblad', voor: 2000, runs: [{ t: 'Concept Dienstverleningsovereenkomst op basis van de ARVODI-2025', b: true, sz: 32, kleur: c.kleur }] },
          { soort: 'voorblad', voor: 400, runs: [{ b: true, t: 'tussen', sz: 32, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: min, sz: 32, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: 'en', sz: 32, kleur: '333333' }] },
          { soort: 'voorblad', runs: [{ b: true, t: '[Opdrachtnemer]', sz: 32, kleur: '333333' }] },
          { soort: 'voorblad', voor: 400, runs: [{ b: true, t: 'inzake ' + c.naam + ' met kenmerk ' + c.kenmerk, sz: 32, kleur: '333333' }] },
          { soort: 'pagina' },
          p('Contractnummer: ' + c.kenmerk),
          p('NAW-gegevens Opdrachtnemer, IBAN, KvK-nummer: [in te vullen door Opdrachtnemer]'),
          kop('De ondergetekenden:'),
          p('1. De Staat der Nederlanden, waarvan de zetel is gevestigd te Den Haag, hierbij vertegenwoordigd door de minister van ' + min.replace(/^het ministerie van\s*/i, '') + ', namens deze, [naam en functie ondertekenaar], hierna te noemen: Opdrachtgever,'),
          p('en'),
          p('2. [in te vullen door Opdrachtnemer: volledige naam en rechtsvorm], (statutair) gevestigd te [plaats], hierbij vertegenwoordigd door [naam en functie], hierna te noemen: Opdrachtnemer.'),
          p('Hierna gezamenlijk te noemen: de Partijen.'),
          kop('OVERWEGENDE DAT:'),
          li('Opdrachtgever behoefte heeft aan ' + c.naam + ';'),
          li(c.niveauZin),
          li('Opdrachtnemer zich in voldoende mate op de hoogte heeft gesteld van wat Opdrachtgever met de opdracht wil bereiken;'),
          li('Partijen de daaruit voortvloeiende rechtsverhouding schriftelijk wensen vast te leggen in een Overeenkomst;'),
          kop('KOMEN OVEREEN:'),
          p('In deze Overeenkomst wordt een aantal begrippen met een beginhoofdletter gebruikt. De betekenis daarvan staat in artikel 1 van de ARVODI-2025. Van toepassing zijn: ' + c.voorwaarden + '.')
        ],
        na: [
          kop('Ondertekening'),
          p('Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,'),
          teken(['Plaats: Den Haag', 'Datum: ' + c.datum, 'De minister van ' + min.replace(/^het ministerie van\s*/i, '') + ',', 'namens deze,', '', '……………………………………', '[naam en functie ondertekenaar]'],
                ['Plaats: [plaats]', 'Datum: [datum]', '[naam Opdrachtnemer],', 'namens deze,', '', '……………………………………', '[naam en functie gevolmachtigde]'])
        ]
      };
    }
  };

  function voor(sleutel, ctx) { var f = OPMAAK[sleutel]; if (!f) return null; var r = f(ctx); r.bron = BRON[sleutel]; return r; }
  // Kenmerk: vast per organisatie en tender, zodat Word en rapport hetzelfde tonen.
  function kenmerk(kort, naam, jaar) {
    var h = 0, s = String(kort) + '|' + String(naam);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return 'DEMO-' + jaar + '-' + String(h % 100000).padStart(5, '0');
  }

  CS.contractOpmaak = { voor: voor, kenmerk: kenmerk, BRON: BRON, organisaties: Object.keys(OPMAAK) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
