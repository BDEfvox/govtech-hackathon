// De zes voorbeeldzaken van de werkbank: drie dossiers met vier wijzigingen van ambtenaren, en twee signalen
// van Wetwacht. Alles wordt met de publieke functies van de kern opgebouwd; hier staan alleen de
// voorbeeldgegevens (namen, redenen, tijdstippen). Namen en redenen zijn verzonnen.
// De zaken komen bovenop het Kantoor dat er al is; er wordt niets besloten. Is het Kantoor nog helemaal leeg,
// dan begint het met het voorbeeld-Kantoor van de kern (een als voorbeeld gemerkte jurist keurde de bibliotheek goed).
// Eén gewoon script, zodat het scherm (ook via file://) en doorloop.mjs (in Node) dezelfde opbouw gebruiken.
(function (root) {
  'use strict';

  var DOSSIERS = ['voorbeeld-zaaksysteem', 'voorbeeld-bag', 'voorbeeld-ggd'];
  var SIGNAALKOP = 'VS-voorbeeld-';

  // In wetwacht/demo koppelt het signaal over de Aanbestedingswet negen eisen; hier staat er één, zodat het
  // voorbeeld bij zes zaken blijft. Het signaal over de Archiefwet is een voorbeeld in dezelfde vorm.
  var SIGNALEN = [
    { id: SIGNAALKOP + 'archiefwet', titel: 'Archiefwet 1995 (voorbeeldsignaal)', vindplaats: 'wetten.overheid.nl, BWBR0007376', datum: '2026-12-01',
      eisIds: ['arch-bewaren-vernietigen'],
      samenvatting: 'Voorbeeld in de vorm van Wetwacht, niet uit de Wetwacht-demo: nieuwe toestand van de Archiefwet 1995 (BWBR0007376).' },
    { id: SIGNAALKOP + 'aanbestedingswet', titel: 'Aanbestedingswet 2012 (voorbeeldsignaal)', vindplaats: 'wetten.overheid.nl, BWBR0032203', datum: '2026-11-06',
      eisIds: ['combinatievorming'],
      samenvatting: 'Voorbeeld naar de Wetwacht-demo: nieuwe toestand van Aanbestedingswet 2012 (BWBR0032203) met geldigheid vanaf 2026-11-06.' },
  ];

  function kopie(x) { return JSON.parse(JSON.stringify(x)); }
  function door(wie, rol, wanneer) { return { wie: wie, rol: rol, wanneer: wanneer }; }

  /** Hoort deze zaak bij de voorbeelden? */
  function isVoorbeeld(zaak) {
    var h = zaak.herkomst;
    return h.van === 'voorbeeld' || DOSSIERS.indexOf(h.dossierId) >= 0 || String(h.signaalId || '').indexOf(SIGNAALKOP) === 0;
  }

  /**
   * Zet de voorbeeldzaken bij in een Kantoor.
   * @param {object} Kern      Het publieke oppervlak van de kern.
   * @param {object} bestaand  Het Kantoor tot nu toe (mag leeg zijn).
   * @param {string} nu        Tijdstip voor het voorbeeld-Kantoor, als dat nodig is.
   * @returns {{kantoor: object, dossiers: object[]}}
   */
  function bouw(Kern, bestaand, nu) {
    var kantoor = bestaand && bestaand.zaken.length ? bestaand : Kern.voorbeeldKantoor(nu);
    var voorbeelden = {};
    Kern.naslag().voorbeelden.forEach(function (v) { voorbeelden[v.id] = kopie(v.invoer); });
    // In het derde dossier weet de ambtenaar één antwoord niet: dat houdt de poort dicht, ook na het besluit.
    voorbeelden['ggd-forensisch'].gegevens.levensgevaar = 'weet-ik-niet';

    var smit = 'L. Smit (voorbeeld)', bakker = 'R. Bakker (voorbeeld)', visser = 'N. Visser (voorbeeld)';
    function begin(invoer, wie, wanneer, id) {
      return Kern.beginDossier(invoer, door(wie, 'ambtenaar', wanneer), { id: id, bibliotheekstand: kantoor.bibliotheek });
    }
    function stuur(dossier, wie, wanneer) {
      var r = Kern.stuurNaarKantoor(kantoor, { dossier: dossier, door: door(wie, 'ambtenaar', wanneer) });
      kantoor = r.kantoor;
      return r.dossier;
    }

    var d1 = begin(voorbeelden.zaaksysteem, smit, '2026-12-08T08:30:00.000Z', DOSSIERS[0]);
    var d2 = begin(voorbeelden.bag, bakker, '2026-12-08T09:10:00.000Z', DOSSIERS[1]);
    var d3 = begin(voorbeelden['ggd-forensisch'], visser, '2026-12-08T10:00:00.000Z', DOSSIERS[2]);

    // 1. Een eis erbij.
    d1 = Kern.pasWijzigingToe(d1, { soort: 'toevoegen', redenSoort: 'tenderspecifiek',
      reden: 'Onze gemeente brengt afgesloten zaken over naar het regionale e-depot. Zonder koppeling moet dat met de hand.',
      door: door(smit, 'ambtenaar', '2026-12-09T13:10:00.000Z'),
      eis: { titel: 'Koppeling met het e-depot', hoofdstuk: 'Specifiek voor deze tendersoort', bron: 'Archiefwet 1995 art. 3',
        tekst: ['Leverancier levert een koppeling waarmee afgesloten zaken met hun metagegevens naar het e-depot van Opdrachtgever gaan.',
          'De koppeling werkt binnen [INVULLEN: aantal] maanden na de start van de overeenkomst.'] } });
    d1 = stuur(d1, smit, '2026-12-09T13:12:00.000Z');

    // 2. Een kern-eis eraf: die blijft staan tot het Kantoor beslist.
    d2 = Kern.pasWijzigingToe(d2, { soort: 'weghalen', redenSoort: 'tenderspecifiek', eisId: 'bewijs-actueel',
      reden: 'De module bevat vooral openbare adressen en gebouwen. Elk jaar opnieuw bewijs vragen is voor deze kleine opdracht te zwaar.',
      door: door(bakker, 'ambtenaar', '2026-12-09T15:40:00.000Z') });
    d2 = stuur(d2, bakker, '2026-12-09T15:41:00.000Z');

    // 3. Een lager niveau dan de regels geven.
    d3 = Kern.pasWijzigingToe(d3, { soort: 'niveau', redenSoort: 'tenderspecifiek', naar: d3.niveau.eis - 1,
      reden: 'De applicatie bewaart alleen planningsgegevens; de medische dossiers staan in een ander systeem.',
      door: door(visser, 'ambtenaar', '2026-12-10T07:20:00.000Z') });
    d3 = stuur(d3, visser, '2026-12-10T07:22:00.000Z');

    // 4. Een gewone eis eraf, alleen voor deze tender: ter kennisname.
    d1 = Kern.pasWijzigingToe(d1, { soort: 'weghalen', redenSoort: 'tenderspecifiek', eisId: 'telemetrie',
      reden: 'Dit zaaksysteem draait in ons eigen rekencentrum en stuurt geen telemetrie naar de leverancier.',
      door: door(smit, 'ambtenaar', '2026-12-10T07:30:00.000Z') });
    d1 = stuur(d1, smit, '2026-12-10T07:31:00.000Z');

    // 5 en 6. Twee signalen van Wetwacht.
    kantoor = Kern.stuurNaarKantoor(kantoor, { signalen: kopie(SIGNALEN), wanneer: '2026-12-10T08:00:00.000Z' }).kantoor;

    return { kantoor: kantoor, dossiers: [d1, d2, d3] };
  }

  root.WerkbankOpbouw = { bouw: bouw, isVoorbeeld: isVoorbeeld, dossiers: DOSSIERS, signalen: SIGNALEN };
})(typeof globalThis !== 'undefined' ? globalThis : this);
