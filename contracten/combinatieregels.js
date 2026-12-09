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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-4 voor de combinatie, met opslag en sleutels in NL."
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
        "conclusie": "Minimaal SEAL-3 voor de combinatie, met opslag en sleutels in NL."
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
  if (typeof module !== "undefined" && module.exports) { module.exports = { veldgroepen: CS.veldgroepen, combinatieregels: CS.combinatieregels }; }
})(typeof window !== "undefined" ? window : globalThis);
