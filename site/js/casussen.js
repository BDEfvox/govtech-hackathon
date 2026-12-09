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
      tender: 'ict-m365',
      kritikaliteit: 'kern',
      bron: 'leverancier',
      kort: 'Een inkoop van licenties, niet van een dienst. Veel eisen voor SEAL-niveaus zijn dan niet van toepassing.',
      herkomst: 'TenderNed TN-580905, GGD Hollands Noorden. Kolommen zijn een aanname.',
      kolommen: ['productnaam', 'licentienummer', 'geheime_sleutel', 'aantal_licenties', 'leveranciersnaam', 'contractwaarde', 'inschrijfprijs',
        'factuurnummer', 'bedrag', 'gebruiker_naam', 'e-mailadres', 'afdeling', 'looptijd']
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
