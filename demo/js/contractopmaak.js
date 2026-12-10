(function (root) {
  var CS = root.CS = root.CS || {};

  // Opmaak van het contract per organisatie, nagebouwd naar echte, openbare conceptovereenkomsten op TenderNed.
  // Alleen de vorm (voorblad, kop, aanhef, overwegingen, ondertekening, paraaf) komt uit die stukken; de eisen niet.
  // Namen van echte ondertekenaars zijn bewust weggelaten. Logo staat één keer groot op het voorblad (eisenrapport.js).
  var TN = 'https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/';
  // Eén sjabloon voor iedereen (uniformiteit, wens Octavian 10 dec): de opbouw van de Concept Overeenkomst e-depot Den Haag
  // (bijlage 4, aanbesteding 210162, TenderNed). Per organisatie verschillen alleen logo, kleur, letter, partij en plaats.
  var EDEPOT = { label: 'Concept Overeenkomst e-depot, gemeente Den Haag (bijlage 4, aanbesteding 210162, TenderNed)', url: TN + '247525/documenten/7560759/content' };
  var ORG = {
    'Den Haag': { plaats: 'Den Haag', afdeling: '[directie]', partij: 'De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe aangewezen door de Burgemeester van Den Haag krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,' },
    'Amsterdam': { plaats: 'Amsterdam', afdeling: '[directie]', partij: 'De gemeente Amsterdam, zetelende te 1011 PN Amsterdam aan de Amstel 1, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Amsterdam krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,' },
    'Rotterdam': { plaats: 'Rotterdam', afdeling: '[cluster]', partij: 'De gemeente Rotterdam, zetelende te 3011 AD Rotterdam aan de Coolsingel 40, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Rotterdam krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,' },
    'Purmerend': { plaats: 'Purmerend', afdeling: '[afdeling]', partij: 'De gemeente Purmerend, zetelende te 1441 DM Purmerend aan de Purmersteenweg 42, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Purmerend krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,' },
    'Rijksoverheid': { plaats: 'Den Haag', afdeling: '[directie]', rijk: true }
  };
  var BRON = {}; Object.keys(ORG).forEach(function (k) { BRON[k] = EDEPOT; });

  function p(t, b) { return { soort: 'p', runs: [{ t: t, b: !!b }] }; }
  function vet(t) { return { soort: 'p', runs: [{ t: t, b: true }] }; }
  function lid(nr, t) { return { soort: 'lid', nr: nr, runs: [{ t: t }] }; }
  function midden(t, b, sz, voor) { return { soort: 'voorblad', voor: voor || 0, runs: [{ t: t, b: !!b, sz: sz, kleur: '000000' }] }; }
  function cel(t, b) { return { runs: [{ t: String(t), b: !!b }] }; }
  function teken(links, rechts) {
    var n = Math.max(links.length, rechts.length), rijen = [];
    for (var i = 0; i < n; i++) rijen.push([cel(links[i] || '', i === 0), cel(rechts[i] || '', i === 0)]);
    return { soort: 'tabel', rand: false, rijen: rijen };
  }

  // ctx: { wie, kort, naam, datum, kenmerk, niveauZin, voorwaarden, kleur, demoRegel, titelSz, tekstSz }
  function eDepot(sleutel, c) {
    var o = ORG[sleutel], wie = c.wie || sleutel, T = c.titelSz || 28, G = c.tekstSz || 18, jaar = new Date().getFullYear();
    var partij = o.rijk
      ? 'De Staat der Nederlanden, waarvan de zetel is gevestigd te Den Haag, te dezen vertegenwoordigd door de ' + String(wie).replace(/^(het\s+)?ministerie van/i, 'Minister van') + ', namens deze [functie, naam], krachtens het Mandaatbesluit van het ' + String(wie).replace(/^Ministerie/, 'ministerie') + ', hierna te noemen: Opdrachtgever,'
      : o.partij;
    return {
      kopLinks: wie, kopRegel2: 'Overeenkomst ' + c.naam + ' · kenmerk ' + c.kenmerk,
      voetregels: ['Overeenkomst ' + c.naam, 'Paraaf Opdrachtgever: ……………            Paraaf Leverancier: ……………', c.demoRegel],
      voor: [
        midden('Concept Overeenkomst ' + c.naam, true, T, 600),
        midden(o.afdeling, true, T, 300), midden('[' + (jaar + 1) + '-' + (jaar + 5) + ']', true, T),
        midden(wie, true, T, 300), midden('-', true, T, 120), midden('[Leverancier]', true, T, 120),
        { soort: 'pagina' },
        midden('OVEREENKOMST', true, G), midden(c.naam, true, G), midden('Kenmerk ' + c.kenmerk, false, G),
        vet('ONDERGETEKENDEN,'),
        lid('1.', partij),
        lid('2.', '[volledige statutaire naam Leverancier], statutair gevestigd te [plaats] en kantoor houdende aan de [straat], [postcode] te [plaats], ingeschreven in het handelsregister onder nummer [KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [functie, naam], hierna te noemen: Leverancier,'),
        p('Hierna gezamenlijk te noemen: Partijen en elk afzonderlijk: Partij,'),
        vet('OVERWEGENDE DAT:'),
        lid('1.', 'Opdrachtgever behoefte heeft aan ' + c.naam + ';'),
        lid('2.', c.niveauZin),
        lid('3.', 'Opdrachtgever, om te kunnen voorzien in voornoemde behoefte, een Europese openbare aanbestedingsprocedure ' + c.naam + ' met kenmerk ' + c.kenmerk + ' heeft gepubliceerd en partijen heeft uitgenodigd tot het doen van een inschrijving;'),
        lid('4.', 'Leverancier op [datum] een Inschrijving heeft gedaan met kenmerk [kenmerk];'),
        lid('5.', 'Leverancier middels het indienen van de Inschrijving kenbaar heeft gemaakt in staat en bereid te zijn de opdracht uit te voeren conform de door Opdrachtgever gestelde eisen en voorwaarden, zoals opgenomen in de Aanbestedingsdocumenten en onderhavige Overeenkomst;'),
        lid('6.', 'Opdrachtgever uitgegaan is van het criterium van de beste prijs-kwaliteitverhouding;'),
        lid('7.', 'op deze Overeenkomst van toepassing zijn: ' + c.voorwaarden + ';'),
        lid('8.', 'Partijen thans een Overeenkomst wensen aan te gaan, waarin is vastgelegd het raamwerk voor de contractuele voorwaarden die van toepassing zijn op de door Leverancier gedurende de looptijd van de Overeenkomst te verrichten ICT Prestaties.'),
        vet('VERKLAREN TE ZIJN OVEREENGEKOMEN ALS VOLGT:')
      ],
      na: [
        p('Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,'),
        teken([wie, o.plaats + ', [datum]', '', '', '[functienaam ondertekenaar]', '[naam ondertekenaar]'],
              ['Leverancier', '[Plaats], [datum]', '', '', '[naam Leverancier]', '[functie en naam ondertekenaar]'])
      ]
    };
  }

  function voor(sleutel, ctx) { if (!ORG[sleutel]) return null; var r = eDepot(sleutel, ctx || {}); r.bron = BRON[sleutel]; return r; }
  // Kenmerk: vast per organisatie en tender, zodat Word en rapport hetzelfde tonen.
  function kenmerk(kort, naam, jaar) {
    var h = 0, s = String(kort) + '|' + String(naam);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return 'DEMO-' + jaar + '-' + String(h % 100000).padStart(5, '0');
  }

  CS.contractOpmaak = { voor: voor, kenmerk: kenmerk, BRON: BRON, organisaties: Object.keys(ORG) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
