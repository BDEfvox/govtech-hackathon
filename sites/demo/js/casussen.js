(function (root) {
  var CS = root.CS = root.CS || {};

  // Vier voorbeeldcasussen op basis van de openbare cases van OneGov #3 (cases/*.md, GovTechNL).
  // De kolomnamen zijn een eigen, plausibele aanname van het team. Het zijn geen echte bestanden van de organisaties.
  // `kritikaliteit` volgt de classificatietoets (kritiek, kern, ondersteunend).
  CS.casussen = [
    {
      id: 'zaaksysteem',
      titel: 'Nieuw zaaksysteem',
      organisatie: 'Den Haag',
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-zaak',
      kritikaliteit: 'kern',
      bron: 'zaaksysteem',
      kort: 'Een middelgrote gemeente koopt een zaaksysteem. Dit is het uitgangspunt van de uitdaging.',
      herkomst: 'Aanname op basis van de uitdaging "Van beleid naar inkooptafel".',
      kolommen: ['zaaknummer', 'zaaktype', 'status', 'behandelaar', 'initiator_naam', 'bsn', 'geboortedatum',
        'adres', 'postcode', 'e-mailadres', 'telefoonnummer', 'iban', 'toelichting_aanvrager', 'bijlage', 'locatie', 'afdeling']
    },
    {
      id: 'ministerie',
      titel: 'Kantoorautomatisering voor een ministerie',
      organisatie: 'Ministerie van Binnenlandse Zaken en Koninkrijksrelaties',
      organisatieGroep: 'ministerie',
      bestuurslaag: 'rijk',
      tender: 'ict-m365',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Een ministerie koopt mail, documenten en samenwerken in de cloud in (Microsoft 365 of gelijkwaardig). Zonder mail en documenten ligt het werk stil.',
      herkomst: 'Eigen voorbeeld van het team; geen echte aanbesteding van het ministerie. Gekozen omdat er veel vergelijkbare tenders op TenderNed staan. Kolommen zijn een aanname.',
      kolommen: ['medewerker_id', 'gebruikersnaam', 'achternaam', 'e-mailadres', 'functie', 'afdeling', 'mailbox', 'documentnaam',
        'vertrouwelijkheid', 'gedeeld_met', 'laatste_login', 'ip_adres', 'telefoonnummer', 'logbestand']
    },
    {
      id: 'bag',
      titel: 'BAG-applicatie als dienst',
      organisatie: 'Purmerend',
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-saas',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Een kleine, enkelvoudige aanbesteding: een BAG-applicatie voor vier gemeenten. Vooral openbare registergegevens.',
      herkomst: 'TenderNed TN-569372, gemeente Purmerend. Kolommen zijn een aanname.',
      kolommen: ['bag_id', 'nummeraanduiding', 'straatnaam', 'huisnummer', 'postcode', 'woonplaats', 'pandstatus', 'gebruiksdoel',
        'oppervlakte', 'bouwjaar', 'x_coordinaat', 'y_coordinaat', 'gebruikersnaam', 'wachtwoordhash', 'ip_addr', 'mutatiedatum']
    },
    {
      id: 'forensisch',
      titel: 'Forensische geneeskunde bij een GGD',
      organisatie: 'GGD (anoniem voorbeeld)',
      organisatieGroep: '',
      bestuurslaag: 'gemeente',
      tender: 'soc-ggd',
      kritikaliteit: 'kritiek',
      bron: 'maatwerk',
      kort: 'Een toepassing voor lijkschouw en medische arrestantenzorg. Zeer gevoelige gegevens, weinig gebruikers.',
      herkomst: 'Geanonimiseerde case van het DACC (GGD forensische geneeskunde). Kolommen zijn een aanname.',
      kolommen: ['dossiernummer', 'achternaam', 'voornaam', 'geboortedatum', 'bsn', 'arrestantnummer', 'diagnose', 'letselbeschrijving',
        'sectieverslag', 'medicatie', 'psy_beoordeling', 'med_hist', 'tijdstip_onderzoek', 'arts', 'politiebureau']
    },
    {
      id: 'standaardsoftware',
      titel: 'Standaardsoftware via een reseller',
      organisatie: 'GGD Hollands Noorden',
      organisatieGroep: '',
      bestuurslaag: 'gemeente',
      tender: 'ict-werkplek',
      scope: 'standaardsoftware',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Een inkoop van licenties, niet van een dienst. Veel eisen voor SEAL-niveaus zijn dan niet van toepassing.',
      herkomst: 'TenderNed TN-580905, GGD Hollands Noorden. Kolommen zijn een aanname.',
      kolommen: ['productnaam', 'licentienummer', 'geheime_sleutel', 'aantal_licenties', 'leveranciersnaam', 'contractwaarde', 'inschrijfprijs',
        'factuurnummer', 'bedrag', 'gebruiker_naam', 'e-mailadres', 'looptijd']
    },
    {
      id: 'hent',
      titel: 'Hosting en applicatiebeheer',
      organisatie: 'Amsterdam',
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-beheer',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Hosting en technisch beheer van 126 applicaties van de gemeente. De leverancier bewaart en beheert productiegegevens.',
      herkomst: 'TenderNed TN-534511, gemeente Amsterdam. Kolommen zijn een aanname.',
      kolommen: ['applicatie', 'servernaam', 'omgeving', 'bsn', 'achternaam', 'adres', 'zorgindicatie', 'backup_locatie',
        'beheerder', 'ip_adres', 'wachtwoordhash', 'logbestand', 'beschikbaarheid_sla']
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
