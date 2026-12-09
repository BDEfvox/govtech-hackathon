(function (root) {
  var CS = root.CS = root.CS || {};

  // Alleen data. Geen logica. De functies die deze regels uitvoeren staan in indeling.js.
  // Alle waarden hieronder zijn VOORBEELDWAARDEN van het team. Geen vastgesteld beleid.

  CS.regels = {
    status: 'voorbeeld',
    versie: '0.2',
    statusTekst: 'Voorbeeldregels. Vervang deze door de regels van uw eigen organisatie.',

    // Volgorde streng naar mild. Wordt gebruikt bij gelijke treffers in de herkenning.
    strengheid: ['staatsgeheim', 'bijzonder', 'persoonsgegevens', 'wettelijk', 'openbaar'],

    gegevenssoorten: [
      {
        id: 'openbaar',
        label: 'Openbare gegevens',
        kort: 'Openbare gegevens',
        uitleg: 'Gegevens die iedereen mag zien en gebruiken.',
        voorbeelden: 'raadsstukken, open data, adressen uit de BAG',
        biv: { b: 2, i: 2, v: 'openbaar' }
      },
      {
        id: 'wettelijk',
        label: 'Door wet- en regelgeving gebonden gegevens',
        kort: 'Wettelijk beperkte gegevens',
        uitleg: 'Gegevens die niet over personen gaan, maar die u op grond van een wet of regel geheim moet houden of niet overal mag delen.',
        voorbeelden: 'fiscale gegevens, offertes en tarieven in een aanbesteding, beveiligingsinformatie, wachtwoorden',
        biv: { b: 3, i: 3, v: 'vertrouwelijk' }
      },
      {
        id: 'persoonsgegevens',
        label: 'Persoonsgegevens',
        kort: 'Persoonsgegevens',
        uitleg: 'Gegevens waarmee u een persoon kunt herkennen. De AVG is van toepassing.',
        voorbeelden: 'naam, adres, BSN, e-mailadres, telefoonnummer',
        biv: { b: 3, i: 3, v: 'vertrouwelijk' }
      },
      {
        id: 'bijzonder',
        label: 'Bijzondere persoonsgegevens',
        kort: 'Bijzondere persoonsgegevens',
        uitleg: 'Zeer gevoelige gegevens over een persoon. De AVG geeft hiervoor extra regels. Strafrechtelijke gegevens vallen formeel onder artikel 10 van de AVG. Wij delen ze hier wel bij in.',
        voorbeelden: 'gezondheid, religie, etnische afkomst, vakbondslidmaatschap, biometrie, strafrechtelijke gegevens',
        biv: { b: 3, i: 4, v: 'vertrouwelijk' }
      },
      {
        id: 'staatsgeheim',
        label: 'Staatsgeheimen',
        kort: 'Staatsgeheimen',
        uitleg: 'Gegevens met een rubricering als staatsgeheim. Hiervoor gelden eigen regels.',
        voorbeelden: 'informatie met de rubricering Stg. Geheim of Stg. Zeer Geheim',
        biv: { b: 4, i: 4, v: 'geheim' }
      },
      {
        id: 'onbekend',
        label: 'Nog onbekend',
        kort: 'Gegevens van een nog onbekend soort',
        uitleg: 'U weet nog niet om welk soort gegevens het gaat. Zoek dit eerst uit. Gok niet.',
        voorbeelden: '',
        biv: { b: null, i: null, v: 'onbekend' }
      }
    ],

    kritikaliteit: [
      {
        id: 'kritiek',
        label: 'Kritiek',
        proces: 'een kritiek proces',
        uitleg: 'Het proces is formeel als kritiek aangewezen. Of: bij uitval van 72 uur zijn de gevolgen ernstig en is er geen betrouwbare noodoplossing.'
      },
      {
        id: 'kern',
        label: 'Kern',
        proces: 'een kernproces',
        uitleg: 'Het proces is een belangrijke taak van uw organisatie. De gevolgen van uitval zijn tijdelijk op te vangen.'
      },
      {
        id: 'ondersteunend',
        label: 'Ondersteunend',
        proces: 'een ondersteunend proces',
        uitleg: 'Het proces helpt vooral bij sturing, planning of beheer. De hoofdtaak kan voorlopig doorgaan.'
      },
      {
        id: 'onbekend',
        label: 'Onbekend',
        proces: 'een proces met onbekende kritikaliteit',
        uitleg: 'De gevolgen van uitval zijn nog onduidelijk. Laat dit eerst uitzoeken door de procesverantwoordelijke.'
      }
    ],

    bivSchaal: [
      { score: 1, label: 'Verwaarloosbaar / laag' },
      { score: 2, label: 'Gering / beperkt' },
      { score: 3, label: 'Gemiddeld / merkbaar' },
      { score: 4, label: 'Kritiek / hoog' },
      { score: 5, label: 'Catastrofaal / zeer hoog' }
    ],

    vNiveaus: [
      {
        id: 'openbaar',
        label: 'Openbaar',
        uitleg: 'Deze gegevens mogen publiek gedeeld worden zonder onacceptabele risico\'s. Voor persoonsgegevens is altijd een grondslag nodig.'
      },
      {
        id: 'vertrouwelijk',
        label: 'Vertrouwelijk',
        uitleg: 'Deze gegevens mogen niet openbaar zijn, bijvoorbeeld door wetgeving, privacy of mogelijke schade. Persoonsgegevens zijn in beginsel minimaal vertrouwelijk.'
      },
      {
        id: 'geheim',
        label: 'Geheim',
        uitleg: 'Dit is de hoogste bescherming. Denk aan een formele geheimhouding, of aan zeer gevoelige gegevens waarbij verspreiding kan leiden tot onomkeerbare schade of levensgevaar.'
      },
      {
        id: 'onbekend',
        label: 'Weet ik niet',
        uitleg: 'U weet het nog niet. Zoek het eerst uit. Gok niet.'
      }
    ],

    niveaus: [
      {
        id: 'seal4', label: 'SEAL-4', naam: 'Volledige digitale soevereiniteit',
        uitleg: 'Alle onderdelen van de dienst, ook beheer en technologie, staan onder Europese zeggenschap en controle.',
        maatregelen: 113, rang: 4
      },
      {
        id: 'seal3', label: 'SEAL-3', naam: 'Digitale weerbaarheid',
        uitleg: 'De dienst blijft werken en onder uw controle, ook bij verstoringen of druk van buiten de EU.',
        maatregelen: 72, rang: 3
      },
      {
        id: 'seal2', label: 'SEAL-2', naam: 'Datasoevereiniteit',
        uitleg: 'De gegevens worden in de EU opgeslagen en verwerkt en blijven onder uw regie.',
        maatregelen: 28, rang: 2
      },
      {
        id: 'seal1', label: 'SEAL-1', naam: 'Juridische soevereiniteit',
        uitleg: 'Het recht van de EU geldt formeel voor de overeenkomst. Er zijn verder geen extra maatregelen nodig.',
        maatregelen: 0, rang: 1
      },
      {
        id: 'seal0', label: 'SEAL-0', naam: 'Geen soevereiniteit',
        uitleg: 'Er zijn geen eisen aan de plaats van de gegevens of aan het recht dat geldt.',
        maatregelen: 0, rang: 0
      },
      {
        id: 'uitzoeken', label: 'Eerst uitzoeken', naam: 'Nog niet in te delen',
        uitleg: 'Er ontbreekt nog informatie. Zoek dit eerst uit, voordat u een niveau kiest.',
        maatregelen: null, rang: -1
      }
    ],

    // Eigen voorbeeldmatrix van het team: soort gegevens x kritikaliteit van het proces.
    matrix: {
      openbaar:         { ondersteunend: 'seal0', kern: 'seal1', kritiek: 'seal2' },
      wettelijk:        { ondersteunend: 'seal2', kern: 'seal2', kritiek: 'seal3' },
      persoonsgegevens: { ondersteunend: 'seal2', kern: 'seal3', kritiek: 'seal3' },
      bijzonder:        { ondersteunend: 'seal3', kern: 'seal3', kritiek: 'seal4' },
      staatsgeheim:     { ondersteunend: 'seal4', kern: 'seal4', kritiek: 'seal4' }
    },

    // Declaratief. De functie voert de regels uit; de uitkomst is het HOOGSTE niveau van alle regels
    // die raken. Alle redenen van rakende regels worden meegegeven.
    // type 'ontbreekt': gaat vóór alles (uitzoeken).
    // type 'matrix': zoekt soort x kritikaliteit op in `matrix`.
    // type 'als': raakt als alle velden in `als` gelijk zijn (velden: v, soort).
    // type 'drempel': raakt als b of i gelijk is aan of hoger dan `drempelHoog`.
    // type 'melding': geeft altijd een extra reden als `als` raakt, ook bij 'uitzoeken'.
    // Plaatshouders in `reden`: {soort} {proces} {niveau} {waarde} {drempel}.
    niveauRegels: [
      {
        id: 'n-uitzoeken', type: 'ontbreekt', niveau: 'uitzoeken',
        teksten: {
          soort: 'Het soort gegevens is nog onbekend. Zoek dit eerst uit.',
          v: 'De vertrouwelijkheid is nog onbekend. Zoek dit eerst uit.',
          b: 'De beschikbaarheid (B) is nog niet ingevuld. Zoek dit eerst uit.',
          i: 'De integriteit (I) is nog niet ingevuld. Zoek dit eerst uit.',
          kritikaliteit: 'De kritikaliteit van het proces is nog onbekend. Zoek dit eerst uit.'
        }
      },
      {
        id: 'n-matrix', type: 'matrix',
        reden: '{soort} in {proces}: {niveau} volgens de voorbeeldmatrix.'
      },
      {
        id: 'n-geheim', type: 'als', als: { v: 'geheim' }, niveau: 'seal4',
        reden: 'De vertrouwelijkheid is geheim: {niveau}.'
      },
      {
        id: 'n-vertrouwelijk', type: 'als', als: { v: 'vertrouwelijk' }, niveau: 'seal2',
        reden: 'De vertrouwelijkheid is vertrouwelijk: minimaal {niveau}.'
      },
      {
        id: 'n-biv-hoog', type: 'drempel', drempelHoog: 4, niveau: 'seal3',
        reden: 'Beschikbaarheid of integriteit is {drempel} of hoger (hoogste score {waarde}): minimaal {niveau}.'
      },
      {
        id: 'n-staatsgeheim', type: 'melding', als: { soort: 'staatsgeheim' },
        reden: 'Voor staatsgeheimen gelden eigen regels (VIR-BI/ABRO). Overleg met uw beveiligingsambtenaar.'
      }
    ],

    // Uitzonderingen op de herkenning: hele kolomnamen of woorddelen die de catalogus te streng of te mild indeelt.
    // namen = de hele kolomnaam (na normaliseren), woorden = een los woorddeel van de kolomnaam.
    herkenningUitzonderingen: [
      { id: 'u-zaak-openbaar', soort: 'openbaar',
        namen: ['zaaknummer', 'zaak nummer', 'zaaktype', 'zaak type', 'behandelaar', 'afdeling', 'documentnummer', 'document nummer', 'titel', 'documenttype', 'document type', 'vergaderdatum', 'publicatiedatum', 'bestandsformaat', 'raadscommissie', 'naam product', 'naam afdeling', 'productnaam', 'afdelingsnaam', 'zaakstatus', 'case number', 'meldingstype', 'evenementnaam', 'taal'],
        reden: 'Dit is een gewoon administratief gegeven over een zaak, document of vergadering. Het is op zichzelf geen persoonsgegeven.' },
      { id: 'u-letsel', soort: 'bijzonder', woorden: ['letsel', 'letselbeschrijving', 'arts', 'huisarts', 'specialist', 'zorgdossier', 'medisch', 'medische', 'religious', 'bloeddruk', 'dx'],
        reden: 'Letsel en artsen wijzen op gezondheidsgegevens. Dat zijn bijzondere persoonsgegevens.' },
      { id: 'u-sleutel', soort: 'persoonsgegevens', namen: ['geheime sleutel', 'geheimesleutel', 'secret key', 'private key'],
        reden: 'Een geheime sleutel is beveiligingsinformatie en geen wettelijk beperkt gegeven. Wij delen hem bij de persoonsgegevens in, zodat hij minstens zo streng wordt behandeld.' }
    ],
    // Woorden die van "naam" een samenstelling maken die niet over een persoon gaat (naam product, naam afdeling).
    naamKwalificeerders: ['product', 'afdeling', 'dienst', 'project', 'applicatie', 'systeem', 'bestand', 'document', 'zaaktype', 'regeling', 'vergadering', 'commissie', 'locatie', 'gebouw', 'team', 'taak', 'rapport', 'formulier', 'dataset', 'tabel', 'kolom', 'veld', 'software'],

    // Vangnet: algemene woorden voor als de catalogus niets vindt. Strengste soorten bovenaan.
    herkenning: [
      { id: 'h-staatsgeheim', soort: 'staatsgeheim', patronen: ['staatsgeheim', 'stg', 'gerubriceerd', 'classified'],
        reden: 'Dit woord wijst op gerubriceerde informatie.' },
      { id: 'h-gezondheid', soort: 'bijzonder', patronen: ['diagnose', 'diagnosis', 'medicatie', 'medication', 'gezondheid', 'health', 'ziekte', 'allergie', 'handicap', 'psy', 'psychologisch', 'psychisch', 'psychiatrisch', 'med hist', 'medische historie', 'medisch'],
        reden: 'Gezondheidsgegevens zijn bijzondere persoonsgegevens.' },
      { id: 'h-religie', soort: 'bijzonder', patronen: ['religie', 'religion', 'geloof', 'godsdienst', 'levensovertuiging'],
        reden: 'Religie of levensovertuiging is een bijzonder persoonsgegeven.' },
      { id: 'h-etnisch', soort: 'bijzonder', patronen: ['etnisch', 'etniciteit', 'ethnicity', 'ethnic', 'ras', 'race'],
        reden: 'Ras of etnische afkomst is een bijzonder persoonsgegeven.' },
      { id: 'h-politiek', soort: 'bijzonder', patronen: ['politieke voorkeur', 'politieke opvatting', 'partijlidmaatschap', 'political'],
        reden: 'Politieke opvattingen zijn bijzondere persoonsgegevens.' },
      { id: 'h-vakbond', soort: 'bijzonder', patronen: ['vakbond', 'vakbondslidmaatschap', 'trade union', 'union membership'],
        reden: 'Lidmaatschap van een vakbond is een bijzonder persoonsgegeven.' },
      { id: 'h-seksueel', soort: 'bijzonder', patronen: ['seksuele gerichtheid', 'seksuele geaardheid', 'geaardheid', 'sexual orientation'],
        reden: 'Seksuele gerichtheid is een bijzonder persoonsgegeven.' },
      { id: 'h-biometrisch', soort: 'bijzonder', patronen: ['biometrisch', 'biometrie', 'biometric', 'vingerafdruk', 'fingerprint', 'dna', 'genetisch', 'genetic'],
        reden: 'Biometrische en genetische gegevens zijn bijzondere persoonsgegevens.' },
      { id: 'h-strafrecht', soort: 'bijzonder', patronen: ['strafblad', 'strafrechtelijk', 'veroordeling', 'criminal record', 'crim record', 'conviction'],
        reden: 'Strafrechtelijke gegevens delen wij bij de bijzondere persoonsgegevens in.' },
      { id: 'h-bsn', soort: 'persoonsgegevens', patronen: ['bsn', 'b s n', 'burgerservicenummer', 'sofinummer', 'social security number', 'ssn'],
        reden: 'Het BSN is een persoonsgegeven.' },
      { id: 'h-geboorte', soort: 'persoonsgegevens', patronen: ['geboortedatum', 'geboorte datum', 'geb dat', 'geb datum', 'gebdat', 'birth date', 'birthdate', 'date of birth', 'dob'],
        reden: 'Een geboortedatum is een persoonsgegeven.' },
      { id: 'h-naam', soort: 'persoonsgegevens', patronen: ['naam', 'voornaam', 'achternaam', 'name', 'first name', 'last name', 'surname', 'full name', 'fname', 'lname', 'f name', 'l name'],
        reden: 'De naam van een persoon is een persoonsgegeven.' },
      { id: 'h-adres', soort: 'persoonsgegevens', patronen: ['adres', 'address', 'straat', 'huisnummer', 'street', 'woonplaats'],
        reden: 'Een adres is een persoonsgegeven.' },
      { id: 'h-postcode', soort: 'persoonsgegevens', patronen: ['postcode', 'zipcode', 'zip code', 'postal code'],
        reden: 'Een postcode is samen met andere gegevens een persoonsgegeven.' },
      { id: 'h-email', soort: 'persoonsgegevens', patronen: ['email', 'e mail', 'mailadres'],
        reden: 'Een e-mailadres is een persoonsgegeven.' },
      { id: 'h-telefoon', soort: 'persoonsgegevens', patronen: ['telefoon', 'telefoonnummer', 'mobiel', 'phone', 'telephone', 'gsm'],
        reden: 'Een telefoonnummer is een persoonsgegeven.' },
      { id: 'h-iban', soort: 'persoonsgegevens', patronen: ['iban', 'bankrekening', 'rekeningnummer'],
        reden: 'Een bankrekeningnummer is een persoonsgegeven.' },
      { id: 'h-kenteken', soort: 'persoonsgegevens', patronen: ['kenteken', 'license plate', 'licence plate'],
        reden: 'Een kenteken is te herleiden tot een persoon.' },
      { id: 'h-nationaliteit', soort: 'persoonsgegevens', patronen: ['nationaliteit', 'nationality'],
        reden: 'Nationaliteit is een persoonsgegeven.' },
      { id: 'h-geslacht', soort: 'persoonsgegevens', patronen: ['geslacht', 'gender'],
        reden: 'Geslacht is een persoonsgegeven.' },
      { id: 'h-salaris', soort: 'persoonsgegevens', patronen: ['salaris', 'loon', 'salary', 'wage'],
        reden: 'Een salaris hoort bij een persoon en is een persoonsgegeven.' },
      { id: 'h-ip', soort: 'persoonsgegevens', patronen: ['ip adres', 'ip address', 'ip addr', 'ipaddr'],
        reden: 'Een IP-adres is een persoonsgegeven.' },
      { id: 'h-beveiliging', soort: 'wettelijk', patronen: ['wachtwoord', 'password', 'passwd', 'api key', 'secret', 'token'],
        reden: 'Inloggegevens en sleutels zijn beveiligingsinformatie, geen persoonsgegevens. De kring die erbij mag moet klein blijven.' },
      { id: 'h-sleutel', soort: 'wettelijk', patronen: ['wachtwoordhash', 'password hash', 'geheime sleutel', 'secret key', 'private key', 'privesleutel'],
        reden: 'Dit is beveiligingsinformatie, geen persoonsgegeven. Alleen een kleine kring mag erbij.' },
      { id: 'h-klant', soort: 'persoonsgegevens', patronen: ['cust id', 'customer id', 'klant id', 'klantnummer', 'klant nummer'],
        reden: 'Een klantnummer is te herleiden tot een persoon.' },
      { id: 'h-zakelijk', soort: 'wettelijk', patronen: ['bedrijfsnaam', 'leveranciersnaam', 'leverancier', 'bedrijf', 'crediteur', 'vendor', 'supplier', 'company name', 'factuurnummer', 'factuur', 'invoice', 'bedrag', 'amount'],
        reden: 'Dit gaat over een bedrijf of een betaling, niet over een persoon. Het is zakelijke informatie met een beperkte kring.' },
      { id: 'h-webadres', soort: 'openbaar', patronen: ['url', 'webadres', 'hyperlink', 'website'],
        reden: 'Een webadres is geen persoonsgegeven.' },
      { id: 'h-afbeelding', soort: 'openbaar', patronen: ['afbeelding', 'image', 'logo'],
        reden: 'Een afbeelding zonder persoon is geen persoonsgegeven.' },
      { id: 'h-locatie', soort: 'openbaar', patronen: ['locatie', 'location'],
        reden: 'Een plaats zonder persoon is geen persoonsgegeven. Hoort er een persoon bij, kies dan persoonsgegevens.' },
      { id: 'h-aanbesteding', soort: 'wettelijk', patronen: ['offerte', 'tarief', 'inschrijfprijs', 'bid price', 'contractwaarde'],
        reden: 'Prijzen uit een aanbesteding zijn bedrijfsvertrouwelijk.' },
      { id: 'h-fiscaal', soort: 'wettelijk', patronen: ['belastingaanslag', 'fiscaal', 'aanslag', 'tax assessment'],
        reden: 'Fiscale gegevens vallen onder een wettelijke geheimhouding.' },
      { id: 'h-handelsregister', soort: 'openbaar', patronen: ['kvk', 'kamer van koophandel', 'handelsregister', 'btw nummer'],
        reden: 'Het KvK-nummer staat in het openbare Handelsregister.' },
      { id: 'h-plaats', soort: 'openbaar', patronen: ['gemeentenaam', 'plaatsnaam', 'straatnaam', 'provincienaam'],
        reden: 'Een plaats- of straatnaam is openbaar.' },
      { id: 'h-openbaar', soort: 'openbaar', patronen: ['raadsstuk', 'raadsbesluit', 'open data', 'publicatie', 'publication'],
        reden: 'Dit woord wijst op openbare informatie.' }
    ],

    // Classificatietoets (beta), openbare bron: toets.yaml van OneGov #3. Alleen data; CS.indeling.profiel voert dit uit.
    toets: {
      status: 'beta',
      bron: 'Classificatietoets proces- en dataclassificatie (beta, stap 0 t/m 4), gemeente Amsterdam',
      aggregatie: 'max',
      proceskritikaliteit: ['kritiek', 'kern', 'ondersteunend', 'onbekend'],
      // Hoe elke soort gegevens de V-vragen beantwoordt. Dit is een eigen vertaling van het team, geen onderdeel van de toets.
      vAntwoorden: {
        openbaar:         { ja: ['V8'], nee: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'] },
        wettelijk:        { ja: ['V6'] },
        persoonsgegevens: { ja: ['V5'] },
        bijzonder:        { ja: ['V5'] },
        staatsgeheim:     { ja: ['V1'] }
      },
      // Beslisregels uit de toets, van hoog naar laag. De eerste regel die raakt, bepaalt het niveau.
      beslisregels: [
        { niveau: 'geheim', alsEenJa: ['V1', 'V2', 'V3', 'V7'], tekst: 'Een van V1, V2, V3 of V7 is ja.' },
        { niveau: 'vertrouwelijk', alsEenJa: ['V4', 'V5', 'V6'], tekst: 'Een van V4, V5 of V6 is ja.' },
        { niveau: 'openbaar', alsAlleNee: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'], enJa: ['V8'], tekst: 'V1 tot en met V7 zijn nee en V8 is ja.' },
        { niveau: 'onbekend', anders: true, tekst: 'Anders: eerst uitzoeken.' }
      ],
      vLabels: { openbaar: 'Openbaar', vertrouwelijk: 'Vertrouwelijk', geheim: 'Geheim', onbekend: 'Onbekend' },
      kritLabels: { kritiek: 'Kritiek', kern: 'Kern', ondersteunend: 'Ondersteunend', onbekend: 'Onbekend' },
      // SVB-ATLAS: profiel A, B en C hoort indicatief bij SEAL-2, SEAL-3 en SEAL-4.
      svbProfiel: { seal2: 'A', seal3: 'B', seal4: 'C' }
    },

    // Voorbeeldwaarden voor de voorgestelde extra eisen.
    voorstellen: { status: 'voorbeeld', kenmerk: 3, perKeerTender: 2, perKeerGroep: 1, drempel: 0, maximum: 8 },

    splitsing: { status: 'voorbeeld', kleinAantal: 5, kleinAandeel: 0.02, grootAandeel: 0.5 },

    // Vaste tabel: wet -> officiele tekst. De wet wordt herkend aan het begin van de ondergrens.
    wetLinks: {
      'AVG': 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
      'UAVG': 'https://wetten.overheid.nl/BWBR0040940',
      'Aanbestedingswet 2012': 'https://wetten.overheid.nl/BWBR0032203',
      'Archiefwet': 'https://wetten.overheid.nl/BWBR0007376',
      'Woo': 'https://wetten.overheid.nl/BWBR0045754',
      'Wet open overheid': 'https://wetten.overheid.nl/BWBR0045754',
      'Data Act': 'https://eur-lex.europa.eu/eli/reg/2023/2854/oj',
      'NIS2': 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj'
    },

    bronnen: {
      euCsf: {
        id: 'eu-csf',
        label: 'EU Cloud Sovereignty Framework, versie 1.2.1',
        uitleg: 'Bron van de niveaus SEAL-0 tot en met SEAL-4 en hun namen.'
      },
      toets: {
        id: 'toets',
        label: 'Classificatietoets proces- en dataclassificatie (beta), gemeente Amsterdam en VNG',
        uitleg: 'Bron van de kritikaliteit van het proces en van de schaal voor B, I en V. De toets is nog in ontwikkeling.'
      },
      svb: {
        id: 'svb',
        label: 'SVB-maatregelenbibliotheek (concept)',
        uitleg: 'Bron van het aantal maatregelen per niveau: SEAL-2 28, SEAL-3 72, SEAL-4 113.'
      },
      lijst: ['euCsf', 'toets', 'svb'],
      matrixHerkomst: 'Eigen voorbeeldmatrix van het team. Niet vastgesteld beleid.'
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
