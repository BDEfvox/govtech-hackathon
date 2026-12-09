(function (root) {
  var CS = root.CS = root.CS || {};
  // Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
  // Assume breach: classificatie van gegevenscombinaties op risico voor de burger. Alleen data, geen logica.
  // status 'gevonden' = onderbouwd door de genoemde openbare bron, 'afgeleid' = eigen redenering, nog te verifieren.
  CS.veldgroepen = [
  {
    "id": "bsn",
    "naam": "BSN",
    "label": "wettelijk identificatienummer (art. 46 UAVG)",
    "datasoort": "identificatienummer",
    "trefwoorden": [
      "bsn",
      "burgerservicenummer",
      "sofinummer"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "naam",
    "naam": "Naam",
    "trefwoorden": [
      "naam",
      "achternaam",
      "voornaam",
      "voorletters"
    ],
    "losSeal": "seal1"
  },
  {
    "id": "geboortedatum",
    "naam": "Geboortedatum",
    "trefwoorden": [
      "geboortedatum",
      "geboorte",
      "leeftijd"
    ],
    "losSeal": "seal1"
  },
  {
    "id": "adres",
    "naam": "Woonadres",
    "trefwoorden": [
      "adres",
      "straat",
      "huisnummer",
      "postcode",
      "woonplaats"
    ],
    "losSeal": "seal2"
  },
  {
    "id": "telefoon",
    "naam": "Telefoonnummer",
    "trefwoorden": [
      "telefoon",
      "mobiel",
      "gsm"
    ],
    "losSeal": "seal1"
  },
  {
    "id": "email",
    "naam": "E-mailadres",
    "trefwoorden": [
      "email",
      "e-mail",
      "mailadres"
    ],
    "losSeal": "seal1"
  },
  {
    "id": "iban",
    "naam": "Bankrekening (IBAN)",
    "trefwoorden": [
      "iban",
      "rekeningnummer",
      "bankrekening"
    ],
    "losSeal": "seal2"
  },
  {
    "id": "idDoc",
    "naam": "Identiteitsdocument/paspoortnummer",
    "trefwoorden": [
      "paspoort",
      "identiteitskaart",
      "documentnummer",
      "rijbewijs",
      "idkaart"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "idKopie",
    "naam": "Kopie/scan identiteitsbewijs",
    "trefwoorden": [
      "scan id",
      "kopie id",
      "idkopie",
      "legitimatie"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "biometrie",
    "naam": "Biometrie (foto, vingerafdruk, gezicht)",
    "trefwoorden": [
      "biometr",
      "vingerafdruk",
      "gezichtsfoto",
      "pasfoto",
      "stem"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "gezondheid",
    "naam": "Gezondheidsgegevens",
    "trefwoorden": [
      "gezondheid",
      "diagnose",
      "medisch",
      "medicatie",
      "zorg",
      "verzuim"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "inkomen",
    "naam": "Inkomen/vermogen/schulden",
    "trefwoorden": [
      "inkomen",
      "salaris",
      "vermogen",
      "schuld",
      "toeslag",
      "uitkering",
      "bijstand"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "authenticatie",
    "naam": "Inlog en authenticatie",
    "trefwoorden": [
      "wachtwoord",
      "password",
      "inlog",
      "token",
      "pincode",
      "digid",
      "mfa",
      "sms-code"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "locatie",
    "naam": "Locatie en bewegingen",
    "trefwoorden": [
      "locatie",
      "gps",
      "gebied",
      "kenteken",
      "cameratoezicht",
      "wifi-tracking"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "strafrecht",
    "naam": "Strafrechtelijke gegevens",
    "trefwoorden": [
      "strafblad",
      "veroordeling",
      "verdachte",
      "proces-verbaal",
      "justitie"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "kinderen",
    "naam": "Gegevens van minderjarigen",
    "trefwoorden": [
      "kind",
      "minderjarig",
      "leerling",
      "school",
      "jeugdzorg"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "bijzonder",
    "naam": "Overige bijzondere gegevens (herkomst, religie, seksualiteit, politiek)",
    "trefwoorden": [
      "religie",
      "ras",
      "etnisch",
      "seksueel",
      "politiek",
      "vakbond",
      "levensbeschouwing"
    ],
    "losSeal": "seal4"
  },
  {
    "id": "werkgever",
    "naam": "Werkgever/functie",
    "trefwoorden": [
      "werkgever",
      "functie",
      "afdeling",
      "personeelsnummer"
    ],
    "losSeal": "seal1"
  },
  {
    "id": "familie",
    "naam": "Gezins- en familierelaties",
    "trefwoorden": [
      "partner",
      "ouder",
      "echtgeno",
      "familie",
      "moeder",
      "vader"
    ],
    "losSeal": "seal2"
  },
  {
    "id": "kluis",
    "naam": "Handtekening/ondertekening (gemachtigde)",
    "trefwoorden": [
      "handtekening",
      "machtiging",
      "volmacht",
      "mandaat"
    ],
    "losSeal": "seal3"
  },
  {
    "id": "verzekering",
    "naam": "Polis-/klantnummers",
    "trefwoorden": [
      "polis",
      "klantnummer",
      "relatienummer",
      "zaaknummer",
      "dossiernummer"
    ],
    "losSeal": "seal2"
  }
];
  CS.combinatieregels = [
  {
    "id": "bsn-geboorte-naam",
    "groepen": [
      "bsn",
      "naam",
      "geboortedatum"
    ],
    "naam": "Identiteitsmisbruik op naam van de burger",
    "schade": "Aanvragen van krediet, abonnementen of toeslagen op naam van de burger; schulden en fraudesignalering bij het slachtoffer.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "AP en RvIG waarschuwen dat BSN met naam en geboortedatum voldoende is voor identiteitsfraude bij instanties die op deze gegevens vertrouwen.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Het burgerservicenummer is bedoeld als sleutel waarmee overheidsorganen gegevens over dezelfde persoon betrouwbaar aan elkaar koppelen. Daarom mag het alleen worden gebruikt waar een wet dat toestaat. Naam en geboortedatum zijn daarentegen gegevens die veel mensen over u kennen. Elk van de drie is afzonderlijk beperkt schadelijk. Samen vormen ze echter de kern van wat veel instanties gebruiken om vast te stellen wie iemand is. Komt de combinatie in verkeerde handen, dan kan een derde zich bij instanties die hierop vertrouwen voordoen als u. Voor u betekent dat: schulden, abonnementen of aanvragen op uw naam, een onterechte registratie als wanbetaler of fraudeur en maanden werk om dit recht te zetten. Die schade is moeilijk te herstellen, omdat een BSN niet zomaar kan worden vervangen. Daarom krijgt de combinatie het hoogste niveau (SEAL-4), ook als de losse velden lager scoren. De AVG vraagt in artikel 32 om beveiliging die past bij het risico voor de betrokkene, en artikel 46 UAVG beperkt het gebruik van het BSN. Op rijksoverheid.nl staat dat het BSN strikt persoonlijk is en dat misbruik ervan identiteitsfraude kan opleveren. De precieze combinatie BSN, naam en geboortedatum is in de geraadpleegde bronnen niet letterlijk genoemd; dit is een eigen afleiding en moet nog juridisch worden getoetst."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://www.rijksoverheid.nl/onderwerpen/persoonsgegevens/burgerservicenummer-bsn",
      "https://rvig.nl/sites/default/files/2024-09/Folder%20Identiteitsfraude.pdf",
      "https://zoek.officielebekendmakingen.nl/stb-2007-288.pdf"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: BSN strikt persoonlijk en bekend als fraudemiddel (rijksoverheid); Wabb-gebruiksbeperkingen gezien. Combinatie BSN+naam+geboortedatum in geen enkele bron gevonden. AP- en RvIG-URL dood; feiten-tekst noemt AP/RvIG zonder bron."
  },
  {
    "id": "bsn-idkopie",
    "groepen": [
      "bsn",
      "idKopie"
    ],
    "naam": "Volledige identiteitsovername",
    "schade": "Een scan met BSN laat een derde zich overtuigend voordoen; schade is moeilijk terug te draaien.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Combinatie van foto, documentnummer en BSN is de zwaarste identificatieset.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Een kopie van een identiteitsbewijs bevat naam, geboortedatum, documentnummer, pasfoto en vaak het BSN. Het is bedoeld als bewijs dat u bent wie u zegt te zijn. Wie een kopie met BSN in handen krijgt, heeft daarmee in feite uw bewijs van identiteit, zonder dat u dat kunt intrekken zoals een wachtwoord. Voor u betekent dat het risico dat anderen op uw naam abonnementen, leningen of rekeningen afsluiten, en dat u daar later aan moet bewijzen dat u het niet was. Een identiteitskopie leeft bovendien lang: het gelekte bestand blijft jaren bruikbaar. De RvIG en rijksoverheid.nl waarschuwen dat kopieen van identiteitsbewijzen misbruikt kunnen worden en adviseren BSN en pasfoto af te schermen en een kopie te voorzien van een vermelding van doel en datum. Omdat de schade groot is en vaak niet te herstellen, ligt de combinatie op SEAL-4. Het zwaarst weegt dat het bewijs de burger zelf is, niet een systeem: u kunt niet 'nieuw' worden. Dit uitgangspunt volgt uit het risicogerichte beveiligingsprincipe van AVG artikel 32 en het proportionaliteitsbeginsel; de combinatie zelf is een eigen afleiding op basis van de RvIG-folder en moet nog worden getoetst."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://rvig.nl/sites/default/files/2024-09/Folder%20Identiteitsfraude.pdf",
      "https://www.rijksoverheid.nl/themas/onderwijs/hoger-onderwijs/vraag-en-antwoord/identiteitsfraude/wat-doe-ik-bij-mogelijke-identiteitsfraude"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: RvIG-folder: ID-kopie wordt misbruikt, een kopie is geen geldig ID; BSN niet genoemd. Zwaarste-set-claim (BSN+foto+documentnummer) niet onderbouwd."
  },
  {
    "id": "naam-iban-tel",
    "groepen": [
      "naam",
      "iban",
      "telefoon"
    ],
    "naam": "Betaalfraude en bankhelpdeskfraude",
    "schade": "Geloofwaardige telefonische oplichting met rekeninggegevens; direct financieel verlies.",
    "minSeal": "seal3",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Fraudehelpdesk en CBS melden hoge aantallen slachtoffers van bankhelpdeskfraude; kennis van IBAN verhoogt geloofwaardigheid.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Wie uw naam, rekeningnummer en telefoonnummer kent, kan u bellen alsof hij van uw bank of een andere vertrouwde instantie is, en daarbij echt klinkende details noemen. Het is die geloofwaardigheid die oplichting succesvol maakt: u denkt dat alleen uw bank deze gegevens heeft. Elk van de drie gegevens is afzonderlijk algemeen bekend of weinig schadelijk, maar samen geven ze een aanvaller een overtuigend verhaal. De Fraudehelpdesk en banken melden jaarlijks grote bedragen aan schade door bankhelpdeskfraude, waarbij slachtoffers worden verleid tot overboeken of het delen van codes. Voor slachtoffers gaat het vaak om grote bedragen, soms uit spaargeld, en om schaamte en stress. Daarom krijgt deze combinatie SEAL-3: de schade is groot en komt snel, maar is in veel gevallen beperkt tot geld en door de bank gedeeltelijk te vergoeden, in tegenstelling tot identiteitsovername of medische blootstelling. Dit is risicogericht beveiligen zoals bedoeld in AVG artikel 32. De combinatie is op de websites van de Fraudehelpdesk en het CBS terug te vinden als kenmerk van deze fraudevorm, zij het niet als formele classificatie."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://fraudehelpdesk.nl/wp-content/uploads/2025/02/Persbericht10022025final.pdf",
      "https://www.cbs.nl/nl-nl/longread/rapportages/2025/online-veiligheid-en-criminaliteit-2024/4-online-oplichting-en-fraude"
    ],
    "status": "gevonden",
    "gecontroleerd": "2026-12-09: Fraudehelpdesk persbericht (feb 2025): bankhelpdeskfraude, oplichter kent persoonsgegevens en rekeningnummer; financiele schade gemeld. CBS 2024: bankspoofing 11,7% van phishingslachtoffers."
  },
  {
    "id": "email-authenticatie",
    "groepen": [
      "email",
      "authenticatie"
    ],
    "naam": "Accountovername",
    "schade": "Overname van accounts, ook van andere diensten via wachtwoordherstel en hergebruikte wachtwoorden.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "NCSC wijst op hergebruik van inloggegevens en de domino-effecten van een gelekt account.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Een e-mailadres is bij veel diensten tegelijk uw gebruikersnaam en de plek waar een wachtwoordherstel naartoe gaat. Authenticatiegegevens zijn de sleutels: wachtwoorden, tokens, herstelcodes. Komen beide samen in verkeerde handen, dan kan een derde niet alleen inloggen op die ene dienst, maar via wachtwoordherstel ook op andere diensten waar u hetzelfde adres of hetzelfde wachtwoord gebruikt. Veel mensen hergebruiken wachtwoorden, waardoor een lek bij een kleine dienst gevolgen kan hebben bij uw bank, overheid of werkgever. Het NCSC wijst op de risico's van hergebruik van inloggegevens en van het niet gebruiken van meerdere inlogstappen. Voor u betekent een accountovername: toegang tot uw post, bestanden en betalingen, misbruik van uw naam richting contacten en het verlies van toegang tot uw eigen accounts. Dit hoogste niveau (SEAL-4) volgt uit de verspreiding van de schade over andere organisaties, waardoor ook een lek bij een organisatie met weinig gevoelige data grote gevolgen kan hebben. Authenticatiegegevens worden daarom nooit in leesbare vorm bewaard, ook niet bij een bewerker, en nooit buiten de EU verwerkt. Grondslag is AVG artikel 32 (passende beveiliging, waaronder pseudonimisering en versleuteling)."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://www.rijksoverheid.nl/actueel/nieuws/2025/11/12/nederlanders-zetten-online-de-deur-open-voor-criminelen-driekwart-gebruikers-stelt-geen-tweestapsverificatie-in-voor-e-mail"
    ],
    "status": "gevonden",
    "gecontroleerd": "2026-12-09: Rijksoverheid nov 2025: met toegang tot mailbox kunnen criminelen wachtwoorden van gekoppelde accounts wijzigen; 25% gebruikt 2FA op e-mail. NCSC-homepage niet gebruikt (geen inhoud)."
  },
  {
    "id": "authenticatie-tel",
    "groepen": [
      "authenticatie",
      "telefoon"
    ],
    "naam": "Omzeilen van tweede factor",
    "schade": "Onderscheppen of omzetten van sms-codes en herstelprocedures; overname van DigiD-achtige toegang.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Een telefoonnummer is vaak herstelkanaal voor accounts; samen met inloggegevens ontstaat volledige toegang.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Veel diensten sturen een eenmalige code per sms of bellen u terug om vast te stellen dat u het zelf bent. Het telefoonnummer is daarmee een onderdeel van de beveiliging geworden en niet alleen een contactgegeven. Wie authenticatiegegevens en het telefoonnummer samen kent, staat dichter bij het overnemen van een account, omdat een tweede factor die via dat nummer loopt, kwetsbaarder is dan een factor die op uw eigen apparaat blijft. Voor u betekent het risico dat iemand anders toegang krijgt tot uw bank, uw overheidsaccount of uw e-mail, en dat u dat pas merkt als er al schade is. Het NCSC en andere beveiligingsorganisaties raden aan sms-codes waar mogelijk te vervangen door sterkere methoden. Omdat de volgende stap vaak een heel ander systeem is (zoals een DigiD-achtige toegang of een bankaccount), kan de schade verder reiken dan de organisatie die lekt. Daarom SEAL-4. De combinatie is een eigen afleiding uit het algemene advies over tweede factoren en moet nog door een deskundige worden getoetst. De juridische grondslag is AVG artikel 32 (beveiliging passend bij het risico)."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://www.ncsc.nl/binaries/ncsc/documenten/factsheets/2019/juni/01/factsheet-gebruik-tweefactorauthenticatie/Factsheet_Gebruik+tweefactorauthenticatie+v1.2_mrt23_NL.pdf"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: NCSC-factsheet: 2FA veiliger dan alleen wachtwoord. SMS-codes en onderschepping worden niet genoemd: kernclaim niet gesteund."
  },
  {
    "id": "gezondheid-naam",
    "groepen": [
      "gezondheid",
      "naam"
    ],
    "naam": "Blootstelling van medische gegevens",
    "schade": "Stigma, chantage, discriminatie bij verzekering of werk; niet herstelbaar na openbaarmaking.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Gezondheid is bijzonder persoonsgegeven (AVG art. 9); een naam maakt het herleidbaar.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Gezondheidsgegevens zijn bijzondere persoonsgegevens (AVG artikel 9). Het zijn gegevens die u niet kunt veranderen en waarvan openbaarmaking u kan raken in uw werk, uw verzekering, uw relaties en uw eigen gevoel van veiligheid. Zonder naam zijn zulke gegevens veel minder gevaarlijk: ze zijn dan niet aan een persoon te koppelen. Met naam wordt het een dossier over u. Voor u betekent een lek dat anderen van uw diagnose, medicatie of verzuim kunnen weten. Dat kan leiden tot stigma, chantage, benadeling door een werkgever of verzekeraar en schaamte. Eenmaal openbaar kan dit niet meer worden teruggedraaid. De AVG geeft deze gegevens een zwaardere bescherming, en de AP wijst er in zijn toezicht op zorg herhaaldelijk op dat beveiliging in de zorg op orde moet zijn. Daarom SEAL-4 voor de combinatie, ook als de gezondheidsgegevens zelf in een pseudoniem zijn opgeslagen: de sleutel waarmee de naam terug te vinden is, moet apart en hoger beveiligd zijn. Deze uitwerking van het risico is een eigen afleiding op basis van AVG artikel 9 en 32."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bereikbaar, AVG-identiteit bevestigd (2016/679). Artikel 9 niet zichtbaar in opgehaalde tekst. Wetten-URL (BWBR0040940) gaf veiligheidscontrole, verwijderd."
  },
  {
    "id": "gezondheid-bsn",
    "groepen": [
      "gezondheid",
      "bsn"
    ],
    "naam": "Medisch dossier gekoppeld aan identiteit",
    "schade": "Koppeling van zorgdossiers aan de identiteit maakt misbruik en verkeerde zorgverlening mogelijk.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "BSN in de zorg is wettelijk beperkt; combinatie verhoogt impact aanzienlijk.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "In de zorg wordt het BSN wettelijk gebruikt om dossiers aan de juiste persoon te koppelen. Dat maakt het BSN daar tegelijk de sleutel tot het medisch dossier. Komt een bestand met gezondheidsgegevens en BSN in verkeerde handen, dan kan het aan elk ander bestand met dat BSN worden gekoppeld, ook zonder dat uw naam erin staat. Voor u betekent dat een groter risico dan een losse naam: het dossier kan niet alleen worden gelezen, maar ook worden verbonden met uw financiele, juridische en overheidsgegevens. Verkeerde of valse koppelingen kunnen leiden tot verkeerde zorg of verkeerde beslissingen. Omdat het BSN een wettelijk beperkt identificatiemiddel is (art. 46 UAVG en de Wet aanvullende bepalingen verwerking persoonsgegevens in de zorg) en gezondheidsgegevens bijzonder zijn (AVG artikel 9), is een lek van beide samen een van de zwaarste vormen van schade. SEAL-4, met koppelsleutel in Nederland. Het precieze risico van deze combinatie is een eigen afleiding en moet worden getoetst door een jurist met zorgkennis."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://zoek.officielebekendmakingen.nl/stb-2007-288.pdf",
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: Wabb (Stb 2007 288) art. 1d, 10, 11: BSN-gebruik beperkt tot wettelijk aangewezen gebruikers. Zorg wordt niet specifiek genoemd."
  },
  {
    "id": "strafrecht-naam",
    "groepen": [
      "strafrecht",
      "naam"
    ],
    "naam": "Reputatie- en veiligheidsschade",
    "schade": "Blootstelling van strafrechtelijke gegevens leidt tot stigma, bedreiging en verlies van werk.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Strafrechtelijke gegevens vallen onder AVG art. 10 en UAVG art. 32.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Strafrechtelijke gegevens krijgen in de AVG een eigen, strenge regeling (artikel 10), uitgewerkt in de UAVG. De reden is dat zulke gegevens iemand blijvend kunnen stigmatiseren, ook als de zaak is afgedaan of de verdenking onterecht was. Zonder naam is een strafzaak anoniem; met naam is het een label op een persoon. Voor u betekent een lek dat buren, collega's, werkgevers of kwaadwillenden uw justitiele verleden of een onterechte verdenking kunnen kennen. Dat kan leiden tot verlies van werk, bedreiging, afpersing en uitsluiting uit gemeenschappen. Het kan bovendien leiden tot geweld jegens verdachten, getuigen en slachtoffers. De schade is in de praktijk niet terug te draaien, omdat informatie online blijft circuleren. Daarom SEAL-4, ook voor dossiers die nog maar kort geleden zijn aangelegd. Dit is een eigen afleiding op basis van de regels voor strafrechtelijke gegevens in de AVG en UAVG; de classificatie moet nog worden getoetst door een jurist."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bevestigd; art. 10 AVG niet zichtbaar. UAVG-verwijzing niet te openen (veiligheidscontrole), verwijderd."
  },
  {
    "id": "biometrie-naam",
    "groepen": [
      "biometrie",
      "naam"
    ],
    "naam": "Onomkeerbare biometrische compromittering",
    "schade": "Biometrie kan niet worden vervangen; permanente impersonatie en deepfake-risico.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Biometrie voor identificatie is bijzonder persoonsgegeven (AVG art. 9).",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Biometrische gegevens, zoals een gezichtsfoto, vingerafdruk of stem, zijn uniek voor u. In tegenstelling tot een wachtwoord kunt u ze niet vervangen na een lek. De AVG behandelt biometrie voor identificatie als bijzondere persoonsgegevens (artikel 9). Zonder naam is een foto of vingerafdruk een los kenmerk; met naam wordt het een bewijsmiddel dat aan u gekoppeld is. Voor u betekent een lek dat anderen met uw gezicht of stem kunnen proberen systemen te misleiden die op biometrie vertrouwen, en dat uw gezicht kan worden gebruikt in nagemaakte beelden of geluidsopnames. Dat risico neemt toe met de ontwikkeling van technieken om beeld en geluid na te maken. De schade is blijvend, omdat het kenmerk niet kan worden ingetrokken. Daarom SEAL-4: bewaar biometrie bij voorkeur niet, of alleen als niet-omkeerbaar sjabloon, en bewaar het gescheiden van de naam. Dit is een eigen afleiding op basis van AVG artikel 9 en 32; het risico van nagemaakte beelden is in de literatuur breed beschreven maar hier niet aan een enkele bron gebonden."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bevestigd; art. 9 (biometrie) niet zichtbaar in opgehaalde tekst."
  },
  {
    "id": "adres-locatie-kind",
    "groepen": [
      "kinderen",
      "adres",
      "locatie"
    ],
    "naam": "Fysieke veiligheid van kinderen",
    "schade": "Kennis van waar een kind woont en verblijft schept risico op stalking of ontvoering.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Minderjarigen verdienen specifieke bescherming (AVG overweging 38).",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Kinderen zijn een kwetsbare groep en krijgen in de AVG extra aandacht (overweging 38). Het woonadres van een kind in combinatie met waar het zich regelmatig bevindt, zoals school of sportclub, geeft een goed beeld van wanneer en waar het te vinden is. Voor het kind en de ouders betekent een lek een risico op stalking, intimidatie of erger, en op ongewenst contact van volwassenen. Voor kinderen in een onveilige thuissituatie, zoals na een scheiding of bij een beschermde woonplek, kan een lek levensbedreigend zijn. Ook zonder kwade opzet kan zulke informatie het gevoel van veiligheid van het gezin aantasten. De schade is fysiek en emotioneel en kan niet worden hersteld door een correctie achteraf. Daarom SEAL-4, ook als het adres en de locatie los van elkaar bij verschillende afdelingen staan: de combinatie moet gescheiden worden gehouden. Dit is een eigen afleiding op basis van het risicobeginsel van AVG artikel 32 en de extra bescherming van kinderen; de combinatie is niet aan een specifieke bron ontleend."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bevestigd; overweging 38 niet zichtbaar. Bron steunt kinderbescherming niet inhoudelijk; schade-claim is eigen redenering."
  },
  {
    "id": "adres-familie-locatie",
    "groepen": [
      "adres",
      "familie",
      "locatie"
    ],
    "naam": "Stalking en bedreiging",
    "schade": "Opsporen van personen, vooral bij beschermde adressen of huiselijk geweld.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Adres en bewegingspatroon samen maken fysieke bedreiging mogelijk.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Het woonadres, de gezinsrelaties en de plekken waar iemand komt maken samen duidelijk waar een persoon te vinden is en wie bij hem hoort. Voor mensen die bescherming nodig hebben, zoals slachtoffers van huiselijk geweld, getuigen of mensen met een beschermd adres, kan dat gevaarlijk zijn. Het gevaar is dat een ex-partner of een ander met slechte bedoelingen iemand weer kan opsporen. Ook voor andere burgers kan het een gevoel van onveiligheid geven, bijvoorbeeld als bedreigingen gericht worden op familieleden. Voor u betekent een lek een kans op stalking, bedreiging of fysiek geweld. Zulke schade is niet te herstellen met een nieuw wachtwoord of een schadevergoeding. Daarom SEAL-4, met in het bijzonder een strikte scheiding tussen adresgegevens en bewegings- of familiegegevens. De combinatie is een eigen afleiding op basis van AVG artikel 32 (risico voor rechten en vrijheden) en is niet aan een specifieke bron ontleend; de uitwerking moet nog worden getoetst door een deskundige op het gebied van veiligheid."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bevestigd; stalking/bedreiging-claim staat niet in de bron. Eigen redenering."
  },
  {
    "id": "inkomen-iban-naam",
    "groepen": [
      "inkomen",
      "iban",
      "naam"
    ],
    "naam": "Gerichte financiele uitbuiting",
    "schade": "Gerichte oplichting en afpersing op basis van vermogenspositie.",
    "minSeal": "seal3",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Financiele data maakt oplichting gerichter en geloofwaardiger.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Inkomen, vermogen of schulden zeggen veel over iemands kwetsbaarheid en draagkracht. Met een naam en rekeningnummer erbij is het een profiel van een bepaald persoon. Dat kan door oplichters worden gebruikt om iemand gericht te benaderen: wie weinig heeft en schulden, is vatbaar voor 'snelle' leningen; wie veel heeft, voor beleggingsfraude of afpersing. Voor u betekent een lek het risico op gerichte oplichting, het verlies van uw spaargeld en schaamte over uw financiele situatie, ook als er geen fraude plaatsvindt. Gegevens over inkomen, toeslagen of uitkeringen zijn bovendien vaak onderdeel van overheidsdossiers, waardoor misbruik ook uw positie bij de overheid kan raken. Dit niveau (SEAL-3) is lager dan voor identiteit of gezondheid, omdat de schade doorgaans financieel is en gedeeltelijk te beperken door bank en melding, maar het blijft hoog. Het is een eigen afleiding op basis van AVG artikel 32; de combinatie is niet aan een specifieke bron ontleend en moet nog worden getoetst."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://fraudehelpdesk.nl/wp-content/uploads/2025/02/Persbericht10022025final.pdf",
      "https://www.cbs.nl/nl-nl/longread/rapportages/2025/online-veiligheid-en-criminaliteit-2024/4-online-oplichting-en-fraude"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: Persbericht: oplichter kent persoonsgegevens en rekeningnummer. Selectie op vermogenspositie niet gezien in bronnen."
  },
  {
    "id": "werkgever-email-naam",
    "groepen": [
      "werkgever",
      "email",
      "naam"
    ],
    "naam": "Gerichte phishing en CEO-fraude",
    "schade": "Spearphishing richting collega's en leidinggevenden met betalingsopdrachten.",
    "minSeal": "seal3",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "NCSC beschrijft gerichte phishing als hoofdvector voor compromittering van organisaties.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Als iemand weet voor wie u werkt, wat uw functie is en wat uw e-mailadres is, kan hij berichten sturen die lijken te komen van een collega, leidinggevende of leverancier. Dat maakt phishing veel overtuigender dan een algemeen bericht. Het NCSC beschrijft gerichte phishing als een veelvoorkomende manier om binnen te komen bij organisaties. Voor u betekent het risico dat u wordt verleid om geld over te maken, inloggegevens te geven of een bijlage te openen, vaak met het idee dat u de organisatie helpt. U kunt daar zelf op worden aangesproken, terwijl de oorzaak bij een lek elders lag. Voor de organisatie betekent het mogelijk grote financiele schade en een verdere inbraak. Dit niveau (SEAL-3) weerspiegelt dat de schade groot kan zijn, maar dat de gegevens zelf minder gevoelig zijn dan identiteits- of gezondheidsgegevens en dat organisaties zich er met training en controles op kunnen voorbereiden. De classificatie is een eigen afleiding op basis van de NCSC-informatie en AVG artikel 32."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://www.enisa.europa.eu/sites/default/files/2026-09/ENISA%20Threat%20Landscape%202026_Final.pdf"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: ENISA TL 2026 p.11: phishing 77,8% van social-engineering-intrusies; p.38/40: BEC genoemd. CEO-fraude niet gezien. NCSC-claim uit feiten niet bevestigd (homepage zonder phishinginhoud)."
  },
  {
    "id": "bijzonder-naam",
    "groepen": [
      "bijzonder",
      "naam"
    ],
    "naam": "Discriminatie en vervolging",
    "schade": "Herleidbare informatie over herkomst, religie of overtuiging kan tot discriminatie of vervolging leiden.",
    "minSeal": "seal4",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "AVG art. 9 verbiedt verwerking, behoudens uitzonderingen; impact bij lek is zeer ernstig.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Gegevens over ras of etnische afkomst, politieke opvattingen, godsdienst, vakbondslidmaatschap of seksuele gerichtheid zijn bijzondere persoonsgegevens: AVG artikel 9 verbiedt de verwerking ervan, behoudens uitzonderingen. De reden is de geschiedenis van discriminatie en vervolging op basis van zulke kenmerken. Zonder naam zijn het statistieken; met naam zijn het uitspraken over een persoon. Voor u betekent een lek dat anderen kunnen weten wat u zelf privé houdt. Dat kan leiden tot discriminatie bij werk of huisvesting, uitsluiting, bedreiging, geweld of, in andere landen of onder andere omstandigheden, vervolging. De schade is persoonlijk en onomkeerbaar: iemand die zijn overtuiging of geaardheid niet heeft gedeeld, kan dat niet ongedaan maken. Daarom SEAL-4, ook voor losse gegevens die indirect iets zeggen over zulke kenmerken, zoals achternamen of postcodes in combinatie met andere data. Dit is een eigen afleiding op basis van AVG artikel 9 en 32; de indirecte afleiding van kenmerken is een risico dat nader moet worden onderzocht."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://eur-lex.europa.eu/eli/reg/2016/679/oj/nld"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: EUR-Lex bevestigd; art. 9 niet zichtbaar. Eerdere status gevonden was niet onderbouwd, nu afgeleid."
  },
  {
    "id": "volmacht-bsn-idKopie",
    "groepen": [
      "kluis",
      "bsn",
      "naam"
    ],
    "naam": "Misbruik van machtigingen",
    "schade": "Handtekeningen met identiteit maken valse volmachten en transacties mogelijk.",
    "minSeal": "seal3",
    "motivering": {
      "grondslag": "AVG art. 5 lid 1 f en art. 32 (passende beveiliging naar risico); assume-breach uitgangspunt.",
      "feiten": "Handtekening met BSN en naam is voldoende voor documentvervalsing.",
      "afweging": "Elk veld afzonderlijk heeft beperkte schade; de combinatie maakt de aanvaller direct handelingsbekwaam. Schade is voor de burger vaak niet herstelbaar.",
      "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL.",
      "uitgebreid": "Een handtekening in combinatie met naam en BSN is wat nodig is om namens iemand op te treden: een machtiging, een volmacht of een formulier. Voor u betekent een lek het risico dat een derde stukken opstelt die lijken uit te gaan van u, bijvoorbeeld om een overeenkomst aan te gaan, gegevens op te vragen of een overdracht te laten verlopen. Omdat handtekeningen weinig worden gecontroleerd en machtigingen vaak als bewijs worden gezien, kan zo'n document lang geloofd worden voordat de misleiding blijkt. U kunt dan worden geconfronteerd met verplichtingen die u nooit bent aangegaan en moet bewijzen dat het niet uw handtekening of uw wil was. De RvIG en rijksoverheid.nl beschrijven misbruik van kopieen van identiteitsbewijzen en noemen handtekeningen niet specifiek; deze combinatie is daarom een eigen afleiding. SEAL-3 past omdat de schade doorgaans beperkt is tot de betreffende transactie en te betwisten is, maar de combinatie blijft kwetsbaar voor identiteitsmisbruik. De grondslag is AVG artikel 32."
    },
    "ontwerpregel": "Een kritieke combinatie wordt nooit samen buiten EU/NL verwerkt of opgeslagen. Buiten de EU alleen gepseudonimiseerd of losgekoppeld, zodat de sleutel in NL blijft.",
    "bronnen": [
      "https://www.rijksoverheid.nl/themas/onderwijs/hoger-onderwijs/vraag-en-antwoord/identiteitsfraude/wat-doe-ik-bij-mogelijke-identiteitsfraude",
      "https://rvig.nl/sites/default/files/2024-09/Folder%20Identiteitsfraude.pdf"
    ],
    "status": "afgeleid",
    "gecontroleerd": "2026-12-09: RvIG-folder en rijksoverheid: ID-kopie misbruik en abonnementen op naam; handtekening/volmacht niet genoemd. Combinatie BSN+naam+handtekening niet gevonden."
  }
];
  // Aanname: twee organisaties lekken allebei. Concept, status per rij eerlijk aangegeven.
  CS.kruisbesmetting = {
  "aanname": "Twee organisaties, bijvoorbeeld twee ministeries of een gemeente en een zorgverlener, lekken allebei hun gegevens. Een kwaadwillende kan beide bestanden samenvoegen. Wat in elk bestand afzonderlijk beperkt schadelijk is, kan na samenvoeging een volledig profiel van de burger opleveren. Het risico zit dus niet alleen in wat een organisatie bewaart, maar in de sleutel waarmee bestanden aan elkaar passen.",
  "algemeneRegel": "Geen gedeelde koppelsleutels of pseudoniemen tussen organisaties: elke organisatie gebruikt een eigen pseudoniem per burger, afgeleid met een sleutel die alleen die organisatie (of een Nederlandse vertrouwde partij) kent. Een koppelsleutel verlaat nooit de EU, bij voorkeur nooit Nederland. Koppeling tussen organisaties loopt via een wettelijk aangewezen tussenpartij en alleen waar een wettelijke grondslag bestaat.",
  "sleutels": [
    {
      "id": "bsn",
      "naam": "BSN",
      "minSeal": "seal4",
      "gebruikRisico": "Is bedoeld als sleutel om overheidsgegevens aan elkaar te koppelen; wie twee gelekte bestanden met BSN heeft, kan ze zonder moeite samenvoegen tot een profiel van de burger.",
      "ontwerpregel": "BSN alleen waar een wet het toestaat; nooit als gedeeld veld tussen organisaties in bestanden die buiten de eigen omgeving komen. Gebruik per organisatie een eigen afgeleid pseudoniem (bijvoorbeeld via de BSN-koppelregister-aanpak met polymorfe pseudonimisering). BSN-sleutelbeheer in Nederland.",
      "status": "gevonden",
      "bron": [
        "https://logius.nl/sites/default/files/public/bestanden/diensten/eIDAS/Documentatie_Informatie%20privacyvriendelijk%20BSN.pdf"
      ],
      "bronOpmerking": "Logius-document: BSN is 'de sleutel tot gepersonaliseerde dienstverlening' en mag alleen aan organen voor hun wettelijke taak; BSNk geeft pseudoniemen die alleen de dienstverlener kan lezen. Dat het ontwerp 'per organisatie' hoort, is eigen afleiding."
    },
    {
      "id": "naam+geboortedatum",
      "naam": "Naam + geboortedatum",
      "minSeal": "seal3",
      "gebruikRisico": "Zonder BSN is dit de meest gebruikte reserve-sleutel; bestanden zijn er met enige onzekerheid mee te koppelen, vooral bij zeldzame namen.",
      "ontwerpregel": "Niet als koppelveld tussen organisaties; bewaar geboortedatum zo grof als mogelijk (jaar of leeftijdsklasse) waar het doel dat toelaat.",
      "status": "afgeleid",
      "bron": [
        "https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679"
      ],
      "bronOpmerking": "Dataminimalisatie (AVG art. 5 lid 1 c) en art. 25; koppelbaarheid van deze combinatie is eigen redenering."
    },
    {
      "id": "adres",
      "naam": "Woonadres",
      "minSeal": "seal3",
      "gebruikRisico": "Adres is bij veel organisaties aanwezig en verbindt bestanden op huishoudniveau, ook zonder naam.",
      "ontwerpregel": "Adres in een tweede organisatie alleen via eigen pseudoniem of grof (wijk); niet gedeeld tussen organisaties zonder wettelijke koppeling.",
      "status": "afgeleid",
      "bron": [],
      "bronOpmerking": "Eigen redenering; geen specifieke bron."
    },
    {
      "id": "kenteken",
      "naam": "Kenteken",
      "minSeal": "seal3",
      "gebruikRisico": "Een kenteken is aan een persoon en aan bewegingen te koppelen en kruist bestanden van parkeren, handhaving en verkeer.",
      "ontwerpregel": "Kenteken per organisatie pseudonimiseren; geen gedeelde kentekenregisters tussen organisaties zonder wettelijke grondslag; sleutel in NL.",
      "status": "afgeleid",
      "bron": [],
      "bronOpmerking": "Eigen redenering; geen specifieke bron."
    },
    {
      "id": "email",
      "naam": "E-mailadres",
      "minSeal": "seal2",
      "gebruikRisico": "Mensen gebruiken hetzelfde adres bij veel diensten; het verbindt bestanden en dient als doel van wachtwoordherstel.",
      "ontwerpregel": "Niet als koppelveld; waar mogelijk een eigen alias per organisatie.",
      "status": "afgeleid",
      "bron": [
        "https://www.ncsc.nl"
      ],
      "bronOpmerking": "NCSC wijst algemeen op risico's van hergebruik van inloggegevens; koppeling tussen bestanden is eigen redenering."
    },
    {
      "id": "telefoon",
      "naam": "Telefoonnummer",
      "minSeal": "seal2",
      "gebruikRisico": "Verbindt bestanden en wordt gebruikt voor sms-verificatie.",
      "ontwerpregel": "Niet als koppelveld; niet delen tussen organisaties zonder grondslag.",
      "status": "afgeleid",
      "bron": [],
      "bronOpmerking": "Eigen redenering; geen specifieke bron."
    },
    {
      "id": "iban",
      "naam": "Bankrekening (IBAN)",
      "minSeal": "seal3",
      "gebruikRisico": "Verbindt betalingen en dossiers over organisaties heen en wordt gebruikt bij betaalfraude.",
      "ontwerpregel": "IBAN per organisatie versleuteld of gepseudonimiseerd bewaren; geen gedeelde sleutel; sleutel in NL.",
      "status": "afgeleid",
      "bron": [],
      "bronOpmerking": "Eigen redenering; geen specifieke bron."
    }
  ],
  "pseudoniem": {
    "regel": "Pseudoniem per organisatie, niet per systeem of project dat toevallig dezelfde sleutel hergebruikt. Elke organisatie heeft een eigen sleutel; sleutels worden niet gedeeld en niet in dezelfde omgeving bewaard als de gegevens.",
    "motivering": "AVG artikel 4 lid 5 definieert pseudonimisering als verwerking waarbij de gegevens niet meer aan een persoon zijn toe te schrijven zonder aanvullende informatie, die apart wordt bewaard. Artikelen 25 en 32 vragen om pseudonimisering als passende maatregel. Gebruiken twee organisaties hetzelfde pseudoniem, dan is die aanvullende informatie bij een lek niet meer nodig: de bestanden passen op elkaar. ENISA beschrijft in het rapport over geavanceerde pseudonimisering dat deterministische pseudoniemen koppelbaarheid tussen records behouden en dat domeinspecifieke pseudoniemen onkoppelbaarheid tussen domeinen kunnen geven.",
    "status": "gevonden",
    "bron": [
      "https://www.enisa.europa.eu/sites/default/files/publications/ENISA%20Report%20-%20Data%20Pseudonymisation%20-%20Advanced%20Techniques%20and%20Use%20Cases.pdf",
      "https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679"
    ],
    "bronOpmerking": "ENISA-passage (par. 2.2 en 3.1) geopend en bevestigd. AVG-artikelen niet geopend (eur-lex gaf robots-fout); inhoud uit eigen kennis, nog te verifieren."
  },
  "buitenEU": {
    "regel": "Een koppelsleutel of de sleutel tot een pseudoniem verlaat nooit de EU; kritieke sleutels blijven in Nederland. Bestanden buiten de EU bevatten uitsluitend pseudoniemen waarmee zonder die sleutel niets te doen is.",
    "motivering": "Alleen de organisatie met de sleutel kan een pseudoniem terugvoeren naar de persoon. Staat de sleutel buiten de EU, dan kan een buitenlandse autoriteit of aanvaller de sleutel en de gegevens samen bemachtigen, en vervalt het effect van pseudonimisering. Dit past bij AVG hoofdstuk V (doorgifte) en het uitgangspunt van de opdrachtgever dat gegevens in het buitenland 'alleen data' moeten zijn, zonder koppeling naar een persoon.",
    "status": "afgeleid",
    "bron": [
      "https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679"
    ],
    "bronOpmerking": "Eigen ontwerpredenering; AVG-tekst niet geopend."
  }
};
  if (typeof module !== "undefined" && module.exports) { module.exports = { veldgroepen: CS.veldgroepen, combinatieregels: CS.combinatieregels, kruisbesmetting: CS.kruisbesmetting }; }
})(typeof window !== "undefined" ? window : globalThis);
