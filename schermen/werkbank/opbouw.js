// De voorbeeldwachtrij van de werkbank: drie dossiers, drie wijzigingen van ambtenaren en drie signalen
// van Wetwacht. Alles wordt met de publieke functies van de kern opgebouwd; hier staan alleen de
// voorbeeldgegevens (namen, redenen, tijdstippen). Namen en redenen zijn verzonnen.
// Eén gewoon script, zodat het scherm (ook via file://) en doorloop.mjs (in Node) dezelfde opbouw gebruiken.
(function (root) {
  'use strict';

  // Twee signalen komen uit wetwacht/demo/voorstellen.json (met de eisen die Wetwacht eraan koppelde).
  // Het derde is een voorbeeld in dezelfde vorm, omdat de demo geen signaal heeft dat één eis raakt.
  var SIGNALEN = [
    { id: 'VS-af7b5831bd06', titel: 'Aanbestedingswet 2012', vindplaats: 'wetten.overheid.nl, BWBR0032203', datum: '2026-11-06',
      url: 'http://wetten.overheid.nl/id/BWBR0032203/2026-11-06/0',
      eisIds: ['bijlage-a', 'combinatievorming', 'europese-jurisdictie-uitsluiting', 'ict-open-standaarden', 'inhuur-tarieven', 'marktconsultatie', 'percelen-datacompartiment', 'social-return', 'voorwerp'],
      samenvatting: 'Nieuwe toestand van Aanbestedingswet 2012 (BWBR0032203) met geldigheid vanaf 2026-11-06.' },
    { id: 'VS-5f825af8af0d', titel: 'Rechtbank Midden-Nederland, 26-06-2026', vindplaats: 'ECLI:NL:RBMNE:2026:4009', datum: '2026-12-03',
      url: 'https://uitspraken.rechtspraak.nl/details?id=ECLI:NL:RBMNE:2026:4009',
      eisIds: ['bijlage-a', 'combinatievorming', 'europese-jurisdictie-uitsluiting', 'ict-open-standaarden', 'inhuur-tarieven', 'marktconsultatie', 'percelen-datacompartiment', 'social-return', 'voorwerp'],
      samenvatting: 'Kort geding. Aanbesteding. Artikel 2.32 Aw. Niet aannemelijk dat de mededinging om technische redenen ontbreekt. Vorderingen worden toegewezen.' },
    { id: 'VS-voorbeeld-archiefwet', titel: 'Archiefwet 1995 (voorbeeldsignaal)', vindplaats: 'wetten.overheid.nl, BWBR0007376', datum: '2026-12-01',
      url: '',
      eisIds: ['arch-bewaren-vernietigen'],
      samenvatting: 'Voorbeeld in de vorm van Wetwacht, niet uit de Wetwacht-demo: nieuwe toestand van de Archiefwet 1995 (BWBR0007376).' },
  ];

  var EERDER = { wie: 'J. Voorbeeld (voorbeeld)', rol: 'kantoor', functie: 'jurist van het Kantoor' };

  function kopie(x) { return JSON.parse(JSON.stringify(x)); }
  function door(wie, rol, wanneer) { return { wie: wie, rol: rol, wanneer: wanneer }; }

  /**
   * Bouwt de beginstand met de kern: een Kantoor met negen zaken (drie eerder besloten, zes open) en drie dossiers.
   * @param {object} Kern  Het publieke oppervlak van de kern.
   * @returns {{kantoor: object, dossiers: object[], signalen: object[]}}
   */
  function bouw(Kern) {
    var voorbeelden = {};
    Kern.naslag().voorbeelden.forEach(function (v) { voorbeelden[v.id] = kopie(v.invoer); });
    // In het derde dossier weet de ambtenaar één antwoord niet: dat houdt de poort dicht, ook na het besluit.
    voorbeelden['ggd-forensisch'].gegevens.levensgevaar = 'weet-ik-niet';

    var smit = 'L. Smit (voorbeeld)', bakker = 'R. Bakker (voorbeeld)', visser = 'N. Visser (voorbeeld)';
    var kantoor = null, r;

    // 8 december: de dossiers beginnen en gaan voor de eerste toets naar het Kantoor.
    var d1 = Kern.beginDossier(voorbeelden.zaaksysteem, door(smit, 'ambtenaar', '2026-12-08T08:30:00.000Z'), { id: 'zaaksysteem-voorbeeld' });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d1, door: door(smit, 'ambtenaar', '2026-12-08T08:35:00.000Z') }); kantoor = r.kantoor; d1 = r.dossier;
    var d2 = Kern.beginDossier(voorbeelden.bag, door(bakker, 'ambtenaar', '2026-12-08T09:10:00.000Z'), { id: 'bag-purmerend' });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d2, door: door(bakker, 'ambtenaar', '2026-12-08T09:15:00.000Z') }); kantoor = r.kantoor; d2 = r.dossier;
    var d3 = Kern.beginDossier(voorbeelden['ggd-forensisch'], door(visser, 'ambtenaar', '2026-12-08T10:00:00.000Z'), { id: 'forensisch-ggd' });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d3, door: door(visser, 'ambtenaar', '2026-12-08T10:05:00.000Z') }); kantoor = r.kantoor; d3 = r.dossier;

    // Het Kantoor verklaarde de eisen uit de bibliotheek eerder rechtmatig; die zaken staan onder "Afgehandeld".
    kantoor.zaken.filter(function (z) { return z.status === 'open'; }).forEach(function (z, i) {
      kantoor = Kern.besluitKantoor(kantoor, z.id, { uitkomst: 'goedgekeurd', reden: 'Voorbeeld: de eisen zijn getoetst en rechtmatig bevonden.',
        door: { wie: EERDER.wie, rol: EERDER.rol, functie: EERDER.functie, wanneer: '2026-12-08T13:0' + i + ':00.000Z' } });
    });
    d1 = Kern.verwerkBesluiten(d1, kantoor, '2026-12-08T13:30:00.000Z');
    d2 = Kern.verwerkBesluiten(d2, kantoor, '2026-12-08T13:30:00.000Z');
    d3 = Kern.verwerkBesluiten(d3, kantoor, '2026-12-08T13:30:00.000Z');

    // 9 december: een ambtenaar voegt een eis toe.
    d1 = Kern.pasWijzigingToe(d1, { soort: 'toevoegen', redenSoort: 'tenderspecifiek',
      reden: 'Onze gemeente brengt afgesloten zaken over naar het regionale e-depot. Zonder koppeling moet dat met de hand.',
      door: door(smit, 'ambtenaar', '2026-12-09T13:10:00.000Z'),
      eis: { titel: 'Koppeling met het e-depot', hoofdstuk: 'Specifiek voor deze tendersoort', bron: 'Archiefwet 1995 art. 3',
        tekst: ['Leverancier levert een koppeling waarmee afgesloten zaken met hun metagegevens naar het e-depot van Opdrachtgever gaan.',
          'De koppeling werkt binnen [INVULLEN: aantal] maanden na de start van de overeenkomst.'] } });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d1, door: door(smit, 'ambtenaar', '2026-12-09T13:12:00.000Z') }); kantoor = r.kantoor; d1 = r.dossier;

    // 9 december: een ambtenaar wil een kern-eis weghalen; die blijft staan tot het Kantoor beslist.
    d2 = Kern.pasWijzigingToe(d2, { soort: 'weghalen', redenSoort: 'tenderspecifiek', eisId: 'bewijs-actueel',
      reden: 'De module bevat vooral openbare adressen en gebouwen. Elk jaar opnieuw bewijs vragen is voor deze kleine opdracht te zwaar.',
      door: door(bakker, 'ambtenaar', '2026-12-09T15:40:00.000Z') });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d2, door: door(bakker, 'ambtenaar', '2026-12-09T15:41:00.000Z') }); kantoor = r.kantoor; d2 = r.dossier;

    // 10 december, vroeg: Wetwacht meldt drie signalen.
    kantoor = Kern.stuurNaarKantoor(kantoor, { signalen: SIGNALEN.map(function (s) {
      return { id: s.id, titel: s.titel, vindplaats: s.vindplaats, datum: s.datum, eisIds: s.eisIds.slice(), samenvatting: s.samenvatting };
    }), wanneer: '2026-12-10T06:00:00.000Z' }).kantoor;

    // 10 december: een ambtenaar haalt een eis weg en meldt het als fout in het systeem.
    d3 = Kern.pasWijzigingToe(d3, { soort: 'weghalen', redenSoort: 'fout-in-systeem', eisId: 'percelen-datacompartiment',
      reden: 'Wij kopen één applicatie. Een eis over percelen past daar niet bij; volgens ons hoort deze eis niet bij een opdracht van één applicatie.',
      door: door(visser, 'ambtenaar', '2026-12-10T07:20:00.000Z') });
    r = Kern.stuurNaarKantoor(kantoor, { dossier: d3, door: door(visser, 'ambtenaar', '2026-12-10T07:22:00.000Z') }); kantoor = r.kantoor; d3 = r.dossier;

    return { kantoor: kantoor, dossiers: [d1, d2, d3], signalen: kopie(SIGNALEN) };
  }

  root.WerkbankOpbouw = { bouw: bouw, signalen: SIGNALEN };
})(typeof globalThis !== 'undefined' ? globalThis : this);
