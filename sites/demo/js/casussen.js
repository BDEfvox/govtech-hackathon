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
      richtlijnen: 'Voorbeeld: het zaaksysteem moet koppelen met de BRP en met Suwinet, zodat behandelaars gegevens niet overtypen. Inwoners volgen hun zaak dag en nacht online en loggen in met DigiD. Afgesloten zaken worden volgens de Archiefwet overgebracht of vernietigd, met een selectielijst per zaaktype. Een storing in de publieke dienstverlening moet de leverancier binnen één uur aan onze servicedesk melden. Formulieren en berichten aan inwoners moeten in begrijpelijke taal en toegankelijk zijn.',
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
      richtlijnen: 'Voorbeeld: medewerkers moeten mail en documenten ook kunnen gebruiken als de verbinding met de cloud een dag wegvalt; lokale kopieën van lopende stukken zijn nodig. Documenten met de markering Departementaal Vertrouwelijk mogen niet buiten de eigen omgeving worden gedeeld. Na vertrek van een medewerker blijven mail en documenten zeven jaar bewaard voor de Archiefwet. De leverancier meldt elke wijziging aan de verwerking van gegevens in de cloud vooraf, met een termijn waarin wij bezwaar kunnen maken.',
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
      richtlijnen: 'Voorbeeld: de applicatie bedient vier gemeenten met gescheiden bevoegdheden per gemeente. Mutaties moeten binnen vier werkdagen in de Landelijke Voorziening BAG staan en foutmeldingen van die voorziening komen als werkvoorraad terug. De applicatie koppelt met onze WOZ-administratie en het geografisch informatiesysteem. Nieuwe versies van de landelijke berichtenstandaard moeten vóór de ingangsdatum zijn doorgevoerd en door ons getest kunnen worden.',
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
      richtlijnen: 'Voorbeeld: forensisch artsen werken ook \'s nachts en op locatie, bijvoorbeeld in een politiecellencomplex met slecht bereik. Zij moeten daar zonder verbinding kunnen registreren en later veilig synchroniseren. Foto\'s van letsel mogen nooit in de fotobibliotheek van het toestel komen. Per dossier moet achteraf te zien zijn wie het heeft ingezien, en een rapportage voor justitie moet na ondertekening niet meer ongemerkt te wijzigen zijn.',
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
      richtlijnen: 'Voorbeeld: wij kopen licenties voor kantoorsoftware via een reseller voor ongeveer 600 medewerkers. Het aantal licenties moet per kwartaal omhoog en omlaag kunnen, omdat wij in drukke periodes tijdelijke krachten inzetten. De reseller meldt prijswijzigingen en het einde van ondersteuning van een versie minstens zes maanden vooraf. Wij willen elk kwartaal een overzicht van gebruikte en ongebruikte licenties.',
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
      richtlijnen: 'Voorbeeld: de 126 applicaties worden in groepen overgezet, zonder onderbreking van uitkeringen en vergunningen. De leverancier plant onderhoud niet rond de uitbetaaldata van de bijstand of in de weken voor verkiezingen. Per applicatie willen wij maandelijks de kosten en het energieverbruik zien. Applicaties die wij uitfaseren, moeten binnen een maand uit het beheer en de prijs kunnen.',
      kolommen: ['applicatie', 'servernaam', 'omgeving', 'bsn', 'achternaam', 'adres', 'zorgindicatie', 'backup_locatie',
        'beheerder', 'ip_adres', 'wachtwoordhash', 'logbestand', 'beschikbaarheid_sla']
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
