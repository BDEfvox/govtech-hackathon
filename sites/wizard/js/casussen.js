(function (root) {
  var CS = root.CS = root.CS || {};

  // Vier voorbeeldcasussen op basis van de openbare cases van OneGov #3 (cases/*.md, GovTechNL).
  // De kolomnamen zijn een eigen, plausibele aanname van het team. Het zijn geen echte bestanden van de organisaties.
  // `kritikaliteit` volgt de classificatietoets (kritiek, kern, ondersteunend).
  CS.casussen = [
    {
      id: 'denhaag-edepot-openbaar',
      titel: 'Den Haag: e-depot voor openbare raadsstukken',
      organisatie: "Den Haag ('s-Gravenhage)",
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-dms',
      kritikaliteit: 'ondersteunend',
      bron: 'leverancier',
      kort: 'Zelfde onderwerp, andere gegevens, dus andere eisen: dit e-depot bewaart alleen openbare stukken en vraagt daarom weinig.',
      herkomst: 'Demo met twee tenders over hetzelfde onderwerp. Kolommen zijn een aanname.',
      kolommen: ['documentnummer', 'titel', 'vergaderdatum', 'raadscommissie', 'documenttype', 'publicatiedatum', 'bestandsformaat']
    },
    {
      id: 'denhaag-edepot-burgerdossiers',
      titel: 'Den Haag: e-depot voor dossiers van inwoners',
      organisatie: "Den Haag ('s-Gravenhage)",
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-dms',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Zelfde onderwerp, andere gegevens, dus andere eisen: dit e-depot bewaart dossiers van inwoners en vraagt daarom veel meer.',
      herkomst: 'Demo met twee tenders over hetzelfde onderwerp. Kolommen zijn een aanname.',
      kolommen: ['dossiernummer', 'zaaktype', 'besluit', 'bsn', 'achternaam', 'geboortedatum', 'adres', 'telefoonnummer',
        'medische_indicatie', 'iban']
    },
    {
      id: 'zaaksysteem',
      titel: 'Nieuw zaaksysteem',
      organisatie: 'Amersfoort',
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
        'oppervlakte', 'bouwjaar', 'x_coordinaat', 'y_coordinaat', 'gebruikersnaam', 'wachtwoordhash', 'ip_addr', 'mutatiedatum'],
      // Invoer voor de ingang "Ik weet het niveau al". Niveau is een aanname (DACC-matrix kan anders uitvallen); zie contracten/regels/casussen.yaml.
      selectie: { niveau: 2, tender: 'ict-saas', scope: ['saas'], applicaties: 1, organisaties: 4, veldgroepen: ['naam', 'email'], datasoorten: ['openbaar'] }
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
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Een inkoop van licenties, niet van een dienst. Veel eisen voor SEAL-niveaus zijn dan niet van toepassing.',
      herkomst: 'TenderNed TN-580905, GGD Hollands Noorden. Kolommen zijn een aanname.',
      kolommen: ['productnaam', 'licentienummer', 'geheime_sleutel', 'aantal_licenties', 'leveranciersnaam', 'contractwaarde', 'inschrijfprijs',
        'factuurnummer', 'bedrag', 'gebruiker_naam', 'e-mailadres', 'afdeling', 'looptijd'],
      // Aanname: SEAL-2, gelijk aan de BAG-casus, zodat alleen de scope verschilt. Aantal applicaties onbekend, dus geen omvangtoets.
      selectie: { niveau: 2, tender: 'ict-werkplek', scope: ['standaardsoftware'], applicaties: null, organisaties: 1, veldgroepen: [], datasoorten: ['persoonsgegevens'] }
    },
    {
      id: 'hosting-amsterdam',
      titel: 'Hosting 126 applicaties Amsterdam',
      organisatie: 'Amsterdam',
      organisatieGroep: 'gemeente',
      bestuurslaag: 'gemeente',
      tender: 'ict-datacenter',
      kritikaliteit: 'kritiek',
      bron: 'maatwerk',
      kort: 'Een grote inkoop: hosting en technisch applicatiebeheer van 126 applicaties, met bijzondere persoonsgegevens.',
      herkomst: 'TenderNed TN-534511, gemeente Amsterdam (Hosting en Technisch Applicatiebeheer). Aanname: de kolommen zijn een voorbeeld van wat in zo\'n landschap voorkomt; de aanbesteding geeft ze niet.',
      kolommen: ['bsn', 'achternaam', 'voornaam', 'geboortedatum', 'straat', 'huisnummer', 'postcode', 'woonplaats', 'diagnose', 'zorgverlener',
        'applicatienaam', 'servernaam', 'beheerder', 'incidentnummer'],
      // Aanname: SEAL-3 (hoogste voor de hostinglaag), 126 applicaties, bsn en gezondheid. Tendersoort ook ict-beheer; de site kent per tender een soort.
      selectie: { niveau: 3, tender: ['ict-datacenter', 'ict-beheer'], scope: ['hosting', 'beheer'], applicaties: 126, organisaties: 1, veldgroepen: ['bsn', 'gezondheid', 'naam', 'adres'], datasoorten: [] }
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
