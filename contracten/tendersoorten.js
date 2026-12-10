(function (root) {
  var CS = root.CS = root.CS || {};
  // Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
  // Gegenereerd uit generator/tenders.py. Alleen data, geen logica.
  CS.tendersoorten = [
    {
      "id": "ict-saas",
      "label": "Software als dienst (SaaS)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "E-mail en documentbeheer",
        "Klantcontact/KCC",
        "Financiele administratie"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-subverwerkers",
        "ict-beschikbaarheid",
        "ict-ai-geen-training",
        "ict-open-standaarden",
        "ict-toegankelijkheid",
        "ict-soc-meldplicht",
        "ict-leverancier-supply",
        "arch-bewaren-vernietigen",
        "accountant-controle",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-modelhosting-eu",
        "ict-step-in",
        "ict-product-einde-ondersteuning",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-iaas",
      "label": "Cloudhosting (IaaS en PaaS)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "E-mail en documentbeheer",
        "IAM en logbestanden",
        "Financiele administratie"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-subverwerkers",
        "ict-beschikbaarheid",
        "ict-soc-meldplicht",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-step-in",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-m365",
      "label": "Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "E-mail en documentbeheer",
        "Personeelsdossier (HRM/salaris, verzuim)",
        "IAM en logbestanden"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-subverwerkers",
        "ict-ai-geen-training",
        "ict-soc-meldplicht",
        "arch-bewaren-vernietigen",
        "woo-publicatie",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-modelhosting-eu",
        "ict-product-einde-ondersteuning",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-zaak",
      "label": "Zaaksysteem en workflow",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Klachten en bezwaarschriften",
        "Omgevingsvergunningen (Omgevingswet / DSO)",
        "Woo-dossiers (verzoeken en besluiten)"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-beschikbaarheid",
        "ict-escrow",
        "ict-open-standaarden",
        "ict-toegankelijkheid",
        "arch-bewaren-vernietigen",
        "woo-publicatie",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-step-in",
        "ict-product-einde-ondersteuning"
      ]
    },
    {
      "id": "ict-dms",
      "label": "Documentbeheer en e-depot",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Archief en e-depot",
        "E-mail en documentbeheer",
        "Woo-dossiers (verzoeken en besluiten)"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-beschikbaarheid",
        "ict-escrow",
        "ict-open-standaarden",
        "arch-bewaren-vernietigen",
        "woo-publicatie",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-step-in",
        "ict-product-einde-ondersteuning"
      ]
    },
    {
      "id": "ict-burgerzaken",
      "label": "Applicatie burgerzaken (BRP, reisdocumenten, burgerlijke stand)",
      "groep": "ICT",
      "seal": "seal3",
      "datasoorten": [
        "BRP-persoonslijst (Basisregistratie Personen)",
        "Reisdocumenten- en rijbewijsaanvragen (incl. pasfoto)",
        "Burgerlijke stand (akten geboorte, huwelijk, overlijden)",
        "Verstrekkingsbeperking / geheim adres BRP"
      ],
      "extra": [
        "ict-escrow",
        "ict-toegankelijkheid",
        "ict-datakwaliteit-terugmelden",
        "basisregistratie-bsn",
        "brp-verstrekkingsbeperking",
        "reisdocument-biometrie",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-step-in",
        "ict-product-einde-ondersteuning",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-bi",
      "label": "Data-, analyse- en BI-platform",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)",
        "Financiele administratie",
        "Open data (afvalkalender, dienstregeling, begroting)"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-subverwerkers",
        "ict-open-standaarden",
        "open-data-hergebruik",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-toegangslogging",
        "ict-modelhosting-eu",
        "ict-product-einde-ondersteuning"
      ]
    },
    {
      "id": "ict-iam",
      "label": "Identiteits- en toegangsbeheer",
      "groep": "ICT",
      "seal": "seal3",
      "datasoorten": [
        "IAM en logbestanden",
        "DigiD authenticatiegegevens (Logius)",
        "eHerkenning / Mijn Overheid Berichtenbox"
      ],
      "extra": [
        "ict-soc-meldplicht",
        "basisregistratie-bsn",
        "rijk-digid-betrouwbaarheid",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-step-in",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-soc",
      "label": "Security Operations Center en logmonitoring",
      "groep": "ICT",
      "seal": "seal3",
      "datasoorten": [
        "IAM en logbestanden",
        "E-mail en documentbeheer"
      ],
      "extra": [
        "ict-subverwerkers",
        "ict-pentest-kader",
        "ict-soc-meldplicht",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-step-in",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-pentest",
      "label": "Penetratietests en beveiligingsaudits",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "IAM en logbestanden"
      ],
      "extra": [
        "ict-pentest-kader"
      ]
    },
    {
      "id": "ict-integratie",
      "label": "Integratieplatform en koppelingen (ESB, API-gateway)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Klantcontact/KCC",
        "Suwinet-gegevens (UWV, SVB, Belastingdienst via Suwinet-Inkijk)",
        "BRP-persoonslijst (Basisregistratie Personen)"
      ],
      "extra": [
        "ict-beschikbaarheid",
        "ict-escrow",
        "ict-open-standaarden",
        "ict-datakwaliteit-terugmelden",
        "suwinet-toegang",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-toegangslogging",
        "ict-product-einde-ondersteuning"
      ]
    },
    {
      "id": "ict-ai",
      "label": "AI-toepassingen en taalmodellen",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Klantcontact/KCC",
        "Woo-dossiers (verzoeken en besluiten)",
        "E-mail en documentbeheer"
      ],
      "extra": [
        "soc-geautomatiseerd-besluit",
        "ict-exit-data-act",
        "ict-subverwerkers",
        "ict-ai-toezicht",
        "ict-ai-geen-training",
        "woo-publicatie",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-toegangslogging",
        "ict-modelhosting-eu"
      ]
    },
    {
      "id": "ict-werkplek",
      "label": "Werkplekken en eindgebruikersapparatuur (inclusief beheer)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "IAM en logbestanden",
        "E-mail en documentbeheer"
      ],
      "extra": [
        "ict-ai-geen-training",
        "ict-soc-meldplicht",
        "ict-leverancier-supply",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-modelhosting-eu",
        "ict-product-einde-ondersteuning",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-contact",
      "label": "Telefonie en contactcentrumplatform",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Klantcontact/KCC",
        "Klachten en bezwaarschriften"
      ],
      "extra": [
        "ict-subverwerkers",
        "ict-beschikbaarheid",
        "ict-toegankelijkheid",
        "klacht-bezwaar-doorgeven",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-modelhosting-eu",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-web",
      "label": "Website, intranet en contentbeheer",
      "groep": "ICT",
      "seal": "seal1",
      "datasoorten": [
        "Open data (afvalkalender, dienstregeling, begroting)",
        "Klantcontact/KCC"
      ],
      "extra": [
        "ict-beschikbaarheid",
        "ict-open-standaarden",
        "ict-toegankelijkheid",
        "open-data-hergebruik"
      ]
    },
    {
      "id": "ict-maatwerk",
      "label": "Softwareontwikkeling op maat",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Financiele administratie",
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "ict-escrow",
        "ict-leverancier-supply",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-toegangslogging",
        "ict-product-einde-ondersteuning"
      ]
    },
    {
      "id": "ict-beheer",
      "label": "Applicatiebeheer en onderhoud",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Financiele administratie",
        "Personeelsdossier (HRM/salaris, verzuim)",
        "Klantcontact/KCC"
      ],
      "extra": [
        "ict-ai-geen-training",
        "ict-escrow",
        "ict-leverancier-supply",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-modelhosting-eu",
        "ict-step-in"
      ]
    },
    {
      "id": "ict-datacenter",
      "label": "Datacenter en colocatie",
      "groep": "ICT",
      "seal": "seal3",
      "datasoorten": [
        "IAM en logbestanden",
        "E-mail en documentbeheer"
      ],
      "extra": [
        "ict-exit-data-act",
        "ict-beschikbaarheid",
        "ict-ai-geen-training",
        "ict-soc-meldplicht",
        "ict-telemetrie-uitgaand",
        "ict-geen-uitschakeling",
        "ict-noodtoegang-support",
        "ict-toegangslogging",
        "ict-sleutels-hsm",
        "ict-modelhosting-eu",
        "ict-step-in",
        "ict-technische-zelfstandigheid",
        "ict-geen-achterdeur"
      ]
    },
    {
      "id": "ict-netwerk",
      "label": "Netwerk, WAN en connectiviteit",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "IAM en logbestanden"
      ],
      "extra": [
        "ict-beschikbaarheid"
      ]
    },
    {
      "id": "ict-gis",
      "label": "Geo-informatiesysteem en kaartviewers",
      "groep": "ICT",
      "seal": "seal1",
      "datasoorten": [
        "BAG (Basisregistratie Adressen en Gebouwen)",
        "BGT / BRT / BRK-kadaster",
        "Kadaster / BRK (Basisregistratie Kadaster)",
        "Open data (afvalkalender, dienstregeling, begroting)"
      ],
      "extra": [
        "ict-open-standaarden",
        "ict-datakwaliteit-terugmelden",
        "open-data-hergebruik"
      ]
    },
    {
      "id": "ict-iot",
      "label": "Sensornetwerken en smart city (IoT)",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Wifi-/sensor-tracking openbare ruimte",
        "Cameratoezicht (openbare ruimte)",
        "Meldingen openbare ruimte"
      ],
      "extra": [
        "ict-iot-wifi",
        "ict-leverancier-supply"
      ]
    },
    {
      "id": "ict-tenderplatform",
      "label": "Aanbestedingsplatform en contractmanagement",
      "groep": "ICT",
      "seal": "seal2",
      "datasoorten": [
        "Aanbestedingsdossiers",
        "Inkoop- en aanbestedingsdossiers",
        "Financiele administratie"
      ],
      "extra": []
    },
    {
      "id": "soc-wmo",
      "label": "Maatwerkvoorzieningen Wmo (huishoudelijke hulp, begeleiding)",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Wmo-dossier (maatwerkvoorzieningen)",
        "Wijkteam-/sociaal-teamdossier"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim",
        "soc-istandaarden",
        "soc-rechtmatigheid",
        "klacht-bezwaar-doorgeven"
      ]
    },
    {
      "id": "soc-jeugd",
      "label": "Jeugdhulp (ambulant, pleegzorg, residentieel)",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Jeugdhulpdossier (Jeugdwet)",
        "Wijkteam-/sociaal-teamdossier"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim",
        "soc-istandaarden",
        "soc-rechtmatigheid"
      ]
    },
    {
      "id": "soc-beschermd",
      "label": "Beschermd wonen en maatschappelijke opvang",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Beschermd wonen / maatschappelijke opvang",
        "Wmo-dossier (maatwerkvoorzieningen)"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim",
        "soc-istandaarden",
        "soc-rechtmatigheid",
        "soc-vervoer-chauffeur"
      ]
    },
    {
      "id": "soc-schuld",
      "label": "Schuldhulpverlening",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Schuldhulpverleningsdossier",
        "Invordering en kwijtschelding"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-beroepsgeheim",
        "soc-schuld-gegevens"
      ]
    },
    {
      "id": "soc-reintegratie",
      "label": "Re-integratie en arbeidsparticipatie (Participatiewet)",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Bijstandsdossier (Participatiewet)",
        "Inburgering en participatiedossier"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-rechtmatigheid",
        "soc-geautomatiseerd-besluit",
        "basisregistratie-bsn",
        "suwinet-toegang"
      ]
    },
    {
      "id": "soc-inburgering",
      "label": "Inburgeringsonderwijs en maatschappelijke begeleiding",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Inburgering en participatiedossier",
        "Naturalisatie- en nationaliteitsdossier"
      ],
      "extra": []
    },
    {
      "id": "soc-leerlingenvervoer",
      "label": "Leerlingenvervoer",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Leerlingenvervoer",
        "Jeugdhulpdossier (Jeugdwet)"
      ],
      "extra": [
        "soc-vervoer-chauffeur",
        "wagen-zero-emissie"
      ]
    },
    {
      "id": "soc-wmo-vervoer",
      "label": "Collectief vraagafhankelijk vervoer (Wmo-vervoer)",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Wmo-dossier (maatwerkvoorzieningen)",
        "Leerlingenvervoer"
      ],
      "extra": [
        "soc-continuiteit-zorg",
        "soc-istandaarden",
        "soc-vervoer-chauffeur",
        "wagen-zero-emissie"
      ]
    },
    {
      "id": "soc-veilig-thuis",
      "label": "Advies- en meldpunt huiselijk geweld en kindermishandeling",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Veilig Thuis-meldingen (huiselijk geweld/kindermishandeling)",
        "Persoonsgerichte aanpak / zorg- en veiligheidshuis"
      ],
      "extra": [
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim",
        "brp-verstrekkingsbeperking"
      ]
    },
    {
      "id": "soc-jgz",
      "label": "Jeugdgezondheidszorg",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "JGZ-dossier (jeugdgezondheidszorg)",
        "Infectieziektemeldingen en vaccinatieregistratie (GGD)"
      ],
      "extra": [
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim"
      ]
    },
    {
      "id": "soc-ggd",
      "label": "GGD-taken en infectieziektebestrijding",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Infectieziektemeldingen en vaccinatieregistratie (GGD)",
        "RIVM vaccinatiegegevens (Praeventis, COVID)",
        "Patientendossier (WGBO)"
      ],
      "extra": [
        "soc-bewaartermijn-dossier",
        "soc-beroepsgeheim",
        "crisis-24-7"
      ]
    },
    {
      "id": "soc-hulpmiddelen",
      "label": "Hulpmiddelen en woningaanpassingen",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Wmo-dossier (maatwerkvoorzieningen)"
      ],
      "extra": [
        "soc-istandaarden",
        "soc-rechtmatigheid"
      ]
    },
    {
      "id": "soc-fraude",
      "label": "Handhaving en fraudeonderzoek sociaal domein (data-analyse)",
      "groep": "Sociaal domein en zorg",
      "seal": "seal3",
      "datasoorten": [
        "Fraude- en handhavingsonderzoek sociaal domein",
        "Suwinet-gegevens (UWV, SVB, Belastingdienst via Suwinet-Inkijk)",
        "Bijstandsdossier (Participatiewet)"
      ],
      "extra": [
        "soc-geautomatiseerd-besluit",
        "ict-ai-toezicht",
        "suwinet-toegang"
      ]
    },
    {
      "id": "soc-clientondersteuning",
      "label": "Onafhankelijke cliëntondersteuning",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Wmo-dossier (maatwerkvoorzieningen)",
        "Wijkteam-/sociaal-teamdossier"
      ],
      "extra": [
        "soc-beroepsgeheim"
      ]
    },
    {
      "id": "soc-kinderopvang",
      "label": "Toezicht en registratie kinderopvang",
      "groep": "Sociaal domein en zorg",
      "seal": "seal2",
      "datasoorten": [
        "Kinderopvang (LRK) en toezicht",
        "BSN-voorziening"
      ],
      "extra": [
        "basisregistratie-bsn",
        "beveiliging-vog"
      ]
    },
    {
      "id": "fys-bouw",
      "label": "Utiliteitsbouw en renovatie (UAV 2012)",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Bouwtekeningen van vitale/gevoelige objecten",
        "Financiele administratie"
      ],
      "extra": [
        "bouw-uav-2012",
        "bouw-ketenaansprakelijkheid",
        "mvi-duurzaamheid",
        "social-return"
      ]
    },
    {
      "id": "fys-gww",
      "label": "Grond-, weg- en waterbouw (UAV-GC)",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "BGT / BRT / BRK-kadaster",
        "Basisregistratie Ondergrond (BRO)",
        "Bodeminformatie / milieuvergunningen"
      ],
      "extra": [
        "bouw-uav-2012",
        "bouw-ketenaansprakelijkheid",
        "mvi-duurzaamheid",
        "social-return",
        "ws-dijk-aanbesteding"
      ]
    },
    {
      "id": "fys-onderhoud-openbare-ruimte",
      "label": "Beheer en onderhoud openbare ruimte",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Meldingen openbare ruimte",
        "BGT / BRT / BRK-kadaster"
      ],
      "extra": [
        "klacht-bezwaar-doorgeven",
        "bouw-ketenaansprakelijkheid",
        "social-return"
      ]
    },
    {
      "id": "fys-afval",
      "label": "Afvalinzameling en -verwerking",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Gemeentelijke belastingen (OZB, afval, rioolheffing) aanslagen",
        "Meldingen openbare ruimte"
      ],
      "extra": [
        "mvi-duurzaamheid",
        "social-return",
        "cao-naleving",
        "wagen-zero-emissie"
      ]
    },
    {
      "id": "fys-riolering",
      "label": "Riolering en watersystemen",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Basisregistratie Ondergrond (BRO)",
        "BGT / BRT / BRK-kadaster"
      ],
      "extra": [
        "bouw-uav-2012"
      ]
    },
    {
      "id": "fys-energie",
      "label": "Energietransitie en warmtenetten",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "BAG (Basisregistratie Adressen en Gebouwen)",
        "Financiele administratie"
      ],
      "extra": [
        "mvi-duurzaamheid"
      ]
    },
    {
      "id": "fys-vastgoed",
      "label": "Vastgoedonderhoud en facility services gebouwen",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Bouwtekeningen van vitale/gevoelige objecten",
        "Financiele administratie"
      ],
      "extra": [
        "bouw-uav-2012",
        "mvi-duurzaamheid"
      ]
    },
    {
      "id": "fys-ontwerp",
      "label": "Architect, ontwerp en ingenieursdiensten",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Bouwtekeningen van vitale/gevoelige objecten",
        "BGT / BRT / BRK-kadaster"
      ],
      "extra": []
    },
    {
      "id": "fys-verlichting",
      "label": "Openbare verlichting",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "BGT / BRT / BRK-kadaster",
        "Meldingen openbare ruimte"
      ],
      "extra": [
        "bouw-uav-2012"
      ]
    },
    {
      "id": "fys-groen",
      "label": "Groenbeheer en bomen",
      "groep": "Fysiek domein en bouw",
      "seal": "seal0",
      "datasoorten": [
        "BGT / BRT / BRK-kadaster",
        "Meldingen openbare ruimte"
      ],
      "extra": [
        "bouw-ketenaansprakelijkheid",
        "social-return",
        "cao-naleving"
      ]
    },
    {
      "id": "fys-bodemsanering",
      "label": "Bodemonderzoek en -sanering",
      "groep": "Fysiek domein en bouw",
      "seal": "seal1",
      "datasoorten": [
        "Bodeminformatie / milieuvergunningen",
        "Basisregistratie Ondergrond (BRO)"
      ],
      "extra": []
    },
    {
      "id": "fys-verkeer",
      "label": "Verkeersmanagement en verkeersregelinstallaties",
      "groep": "Fysiek domein en bouw",
      "seal": "seal2",
      "datasoorten": [
        "Wifi-/sensor-tracking openbare ruimte",
        "Cameratoezicht (openbare ruimte)",
        "Parkeervergunningen en kentekens"
      ],
      "extra": [
        "ict-iot-wifi",
        "parkeren-kenteken"
      ]
    },
    {
      "id": "fys-vergunningen",
      "label": "Uitbesteding vergunningverlening en toezicht (omgevingsdienst)",
      "groep": "Fysiek domein en bouw",
      "seal": "seal2",
      "datasoorten": [
        "Omgevingsvergunningen (Omgevingswet / DSO)",
        "Bodeminformatie / milieuvergunningen",
        "APV-handhaving en vergunningen (evenementen, horeca)"
      ],
      "extra": [
        "klacht-bezwaar-doorgeven",
        "bibob-geheimhouding"
      ]
    },
    {
      "id": "fys-parkeren",
      "label": "Parkeerbeheer en parkeerhandhaving",
      "groep": "Fysiek domein en bouw",
      "seal": "seal2",
      "datasoorten": [
        "Parkeervergunningen en kentekens",
        "Cameratoezicht (openbare ruimte)"
      ],
      "extra": [
        "klacht-bezwaar-doorgeven",
        "cam-gemeentewet",
        "boa-bevoegdheden",
        "parkeren-kenteken"
      ]
    },
    {
      "id": "fys-woz",
      "label": "Taxatie WOZ en gemeentelijke belastingen",
      "groep": "Fysiek domein en bouw",
      "seal": "seal2",
      "datasoorten": [
        "WOZ-waarde en objectgegevens",
        "Gemeentelijke belastingen (OZB, afval, rioolheffing) aanslagen",
        "BAG (Basisregistratie Adressen en Gebouwen)"
      ],
      "extra": [
        "ict-datakwaliteit-terugmelden",
        "ws-heffing-gegevens"
      ]
    },
    {
      "id": "fac-schoonmaak",
      "label": "Schoonmaak",
      "groep": "Facilitair",
      "seal": "seal0",
      "datasoorten": [
        "Financiele administratie"
      ],
      "extra": [
        "bouw-ketenaansprakelijkheid",
        "social-return",
        "cao-naleving",
        "beveiliging-vog"
      ]
    },
    {
      "id": "fac-catering",
      "label": "Catering en bedrijfsrestaurant",
      "groep": "Facilitair",
      "seal": "seal0",
      "datasoorten": [
        "Financiele administratie"
      ],
      "extra": [
        "mvi-duurzaamheid",
        "social-return",
        "cao-naleving"
      ]
    },
    {
      "id": "fac-beveiliging",
      "label": "Bewaking, receptie en toegangscontrole gebouwen",
      "groep": "Facilitair",
      "seal": "seal2",
      "datasoorten": [
        "Cameratoezicht (openbare ruimte)",
        "IAM en logbestanden"
      ],
      "extra": [
        "cam-gemeentewet",
        "bouw-ketenaansprakelijkheid",
        "cao-naleving",
        "beveiliging-vog"
      ]
    },
    {
      "id": "fac-inrichting",
      "label": "Kantoormeubilair en inrichting",
      "groep": "Facilitair",
      "seal": "seal0",
      "datasoorten": [
        "Financiele administratie"
      ],
      "extra": [
        "mvi-duurzaamheid"
      ]
    },
    {
      "id": "fac-print",
      "label": "Printen, scannen en postverwerking",
      "groep": "Facilitair",
      "seal": "seal2",
      "datasoorten": [
        "E-mail en documentbeheer",
        "Archief en e-depot"
      ],
      "extra": [
        "arch-bewaren-vernietigen"
      ]
    },
    {
      "id": "fac-wagenpark",
      "label": "Wagenpark en mobiliteit",
      "groep": "Facilitair",
      "seal": "seal1",
      "datasoorten": [
        "Financiele administratie",
        "RDW kentekenregister"
      ],
      "extra": [
        "mvi-duurzaamheid",
        "wagen-zero-emissie"
      ]
    },
    {
      "id": "fac-drukwerk",
      "label": "Communicatie, drukwerk en campagnes",
      "groep": "Facilitair",
      "seal": "seal0",
      "datasoorten": [
        "Open data (afvalkalender, dienstregeling, begroting)"
      ],
      "extra": [
        "open-data-hergebruik"
      ]
    },
    {
      "id": "fac-opleiding",
      "label": "Opleidingen en trainingen",
      "groep": "Facilitair",
      "seal": "seal1",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": []
    },
    {
      "id": "fac-reizen",
      "label": "Dienstreizen en evenementen",
      "groep": "Facilitair",
      "seal": "seal1",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)",
        "Financiele administratie"
      ],
      "extra": []
    },
    {
      "id": "inh-interim",
      "label": "Interim-professionals en zzp (raamovereenkomst)",
      "groep": "Inhuur en advies",
      "seal": "seal1",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "inhuur-dba",
        "inhuur-waadi",
        "inhuur-tarieven"
      ]
    },
    {
      "id": "inh-detachering",
      "label": "Detachering en uitzendkrachten",
      "groep": "Inhuur en advies",
      "seal": "seal1",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "bouw-ketenaansprakelijkheid",
        "inhuur-dba",
        "inhuur-waadi",
        "inhuur-tarieven"
      ]
    },
    {
      "id": "inh-ict",
      "label": "ICT-inhuur (programmeurs, architecten, testers)",
      "groep": "Inhuur en advies",
      "seal": "seal2",
      "datasoorten": [
        "IAM en logbestanden",
        "E-mail en documentbeheer"
      ],
      "extra": [
        "beveiliging-vog",
        "inhuur-dba",
        "inhuur-tarieven"
      ]
    },
    {
      "id": "inh-advies",
      "label": "Organisatie- en managementadvies",
      "groep": "Inhuur en advies",
      "seal": "seal1",
      "datasoorten": [
        "Financiele administratie",
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "inhuur-dba",
        "inhuur-tarieven",
        "inhuur-onafhankelijk"
      ]
    },
    {
      "id": "inh-juridisch",
      "label": "Juridisch advies en procesvertegenwoordiging",
      "groep": "Inhuur en advies",
      "seal": "seal2",
      "datasoorten": [
        "Klachten en bezwaarschriften",
        "Woo-dossiers (verzoeken en besluiten)"
      ],
      "extra": [
        "woo-publicatie",
        "inhuur-dba",
        "inhuur-onafhankelijk"
      ]
    },
    {
      "id": "inh-accountant",
      "label": "Accountantscontrole en financiele audit",
      "groep": "Inhuur en advies",
      "seal": "seal2",
      "datasoorten": [
        "Financiele administratie",
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "inhuur-onafhankelijk",
        "accountant-controle"
      ]
    },
    {
      "id": "inh-onderzoek",
      "label": "Onderzoek, evaluatie en beleidsadvies",
      "groep": "Inhuur en advies",
      "seal": "seal1",
      "datasoorten": [
        "Burgerpeilingen / panels",
        "Open data (afvalkalender, dienstregeling, begroting)"
      ],
      "extra": [
        "open-data-hergebruik",
        "rijk-statistiek-microdata",
        "inhuur-onafhankelijk"
      ]
    },
    {
      "id": "inh-salaris",
      "label": "Salaris- en personeelsadministratie",
      "groep": "Inhuur en advies",
      "seal": "seal3",
      "datasoorten": [
        "Personeelsdossier (HRM/salaris, verzuim)",
        "Fiscale gegevens burgers (aangifte IB, vermogen)"
      ],
      "extra": [
        "ict-subverwerkers",
        "basisregistratie-bsn",
        "rijk-geheimhouding-belasting",
        "rijk-pdirekt-personeel",
        "accountant-controle"
      ]
    },
    {
      "id": "inh-projectbureau",
      "label": "Projectbureau en programmamanagement",
      "groep": "Inhuur en advies",
      "seal": "seal1",
      "datasoorten": [
        "Financiele administratie"
      ],
      "extra": []
    },
    {
      "id": "vei-camera",
      "label": "Cameratoezicht openbare ruimte",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "Cameratoezicht (openbare ruimte)"
      ],
      "extra": [
        "ict-ai-toezicht",
        "ict-iot-wifi",
        "cam-gemeentewet"
      ]
    },
    {
      "id": "vei-boa",
      "label": "Handhavingssysteem en BOA-uitrusting (bodycams, bonnen)",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "BOA-registraties en handhavingsbonnen",
        "APV-handhaving en vergunningen (evenementen, horeca)"
      ],
      "extra": [
        "boa-bevoegdheden",
        "politiegegevens-verwerker"
      ]
    },
    {
      "id": "vei-crisis",
      "label": "Crisisbeheersing en meldkamersystemen",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "Crisisbeheersing en rampenbestrijding",
        "NCC / crisisdata"
      ],
      "extra": [
        "politiegegevens-verwerker",
        "crisis-24-7"
      ]
    },
    {
      "id": "vei-bibob",
      "label": "Bibob-screening en integriteitsonderzoek",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "Bibob-onderzoeken",
        "Landelijk Bibob-bureau adviezen",
        "KvK Handelsregister"
      ],
      "extra": [
        "bibob-geheimhouding"
      ]
    },
    {
      "id": "vei-persoonsgericht",
      "label": "Persoonsgerichte aanpak en zorg- en veiligheidshuis (casusregie)",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "Persoonsgerichte aanpak / zorg- en veiligheidshuis",
        "Radicalisering/religieuze informatie (rapportages gemeenten)"
      ],
      "extra": [
        "brp-verstrekkingsbeperking",
        "politiegegevens-verwerker"
      ]
    },
    {
      "id": "vei-anpr",
      "label": "Kentekenherkenning (ANPR)",
      "groep": "Veiligheid en handhaving",
      "seal": "seal3",
      "datasoorten": [
        "Parkeervergunningen en kentekens",
        "Cameratoezicht (openbare ruimte)",
        "RDW kentekenregister"
      ],
      "extra": [
        "ict-iot-wifi",
        "cam-gemeentewet",
        "parkeren-kenteken"
      ]
    },
    {
      "id": "vei-brandweer",
      "label": "Brandweermaterieel en -systemen",
      "groep": "Veiligheid en handhaving",
      "seal": "seal2",
      "datasoorten": [
        "Crisisbeheersing en rampenbestrijding"
      ],
      "extra": [
        "crisis-24-7"
      ]
    },
    {
      "id": "vei-evenementen",
      "label": "Evenementen- en horecavergunningen met toezicht",
      "groep": "Veiligheid en handhaving",
      "seal": "seal2",
      "datasoorten": [
        "APV-handhaving en vergunningen (evenementen, horeca)"
      ],
      "extra": [
        "bibob-geheimhouding"
      ]
    },
    {
      "id": "rijk-pdirekt",
      "label": "HR- en salarisdienstverlening Rijk",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "P-Direkt personeelsdossier Rijksoverheid",
        "Personeelsdossier (HRM/salaris, verzuim)"
      ],
      "extra": [
        "rijk-pdirekt-personeel"
      ]
    },
    {
      "id": "rijk-reisdocumenten",
      "label": "Productie en uitgifte van reisdocumenten",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Reisdocumenten- en rijbewijsaanvragen (incl. pasfoto)",
        "Consulaire gegevens en paspoorten buitenland"
      ],
      "extra": [
        "brp-verstrekkingsbeperking",
        "reisdocument-biometrie"
      ]
    },
    {
      "id": "rijk-defensie",
      "label": "Defensie-ICT en operationele systemen",
      "groep": "Rijk-specifiek",
      "seal": "seal4",
      "datasoorten": [
        "Defensie operationele informatie",
        "Defensie personeelsdossier (militair en burger)",
        "Gerubriceerde Rijksinformatie (algemeen VIR-BI)"
      ],
      "extra": [
        "rijk-vir-bi",
        "rijk-wiv",
        "rijk-exportcontrole"
      ]
    },
    {
      "id": "rijk-gerubriceerd",
      "label": "Gerubriceerde informatieverwerking (VIR-BI)",
      "groep": "Rijk-specifiek",
      "seal": "seal4",
      "datasoorten": [
        "Gerubriceerde Rijksinformatie (algemeen VIR-BI)",
        "Ministerraadstukken en geheimhouding"
      ],
      "extra": [
        "rijk-vir-bi"
      ]
    },
    {
      "id": "rijk-justitie",
      "label": "Justitieketen-ICT (OM, DJI, reclassering)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "OM-zaaksysteem en strafdossiers",
        "Gevangeniswezen (DJI) gedetineerdendossier",
        "Reclasseringsdossier",
        "Slachtoffergegevens (OM/Slachtofferloket)",
        "Justitiele en strafvorderlijke gegevens (Justitiele documentatie)"
      ],
      "extra": [
        "politiegegevens-verwerker"
      ]
    },
    {
      "id": "rijk-belasting",
      "label": "Belastingdienst, toeslagen en fraudesignalering",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Fiscale gegevens burgers (aangifte IB, vermogen)",
        "Toeslagendossier (Awir: zorg-, huur-, kinderopvangtoeslag)",
        "Fraude Signalering Voorziening (FSV) Belastingdienst",
        "FIOD-opsporingsdossiers"
      ],
      "extra": [
        "soc-geautomatiseerd-besluit",
        "ict-ai-toezicht",
        "rijk-geheimhouding-belasting"
      ]
    },
    {
      "id": "rijk-uitkeringen",
      "label": "Uitkeringsuitvoering (UWV, SVB)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "UWV uitkeringen (WW, WIA, Ziektewet)",
        "SVB (AOW, Kinderbijslag)",
        "Suwinet-gegevens (UWV, SVB, Belastingdienst via Suwinet-Inkijk)"
      ],
      "extra": [
        "soc-geautomatiseerd-besluit",
        "suwinet-toegang"
      ]
    },
    {
      "id": "rijk-logius",
      "label": "Digitale identiteit en overheidsvoorzieningen (DigiD, eHerkenning)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "DigiD authenticatiegegevens (Logius)",
        "eHerkenning / Mijn Overheid Berichtenbox",
        "BSN-voorziening"
      ],
      "extra": [
        "basisregistratie-bsn",
        "rijk-digid-betrouwbaarheid"
      ]
    },
    {
      "id": "rijk-douane",
      "label": "Douane en goederenstromen",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Douane-aangiften en goederenstromen",
        "EZK exportcontrole en dual-use"
      ],
      "extra": [
        "rijk-exportcontrole"
      ]
    },
    {
      "id": "rijk-vreemdelingen",
      "label": "Vreemdelingen- en asielketen (IND, COA)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Vreemdelingendossier (IND)",
        "COA-bewonersregistratie asielzoekerscentra",
        "Naturalisatie- en nationaliteitsdossier"
      ],
      "extra": []
    },
    {
      "id": "rijk-statistiek",
      "label": "Statistiek en onderzoeksdata (CBS, WODC)",
      "groep": "Rijk-specifiek",
      "seal": "seal2",
      "datasoorten": [
        "CBS microdata (CBS Microdata Services)",
        "WODC onderzoeksdata"
      ],
      "extra": [
        "rijk-statistiek-microdata"
      ]
    },
    {
      "id": "rijk-subsidies",
      "label": "Subsidie-uitvoering Rijk (RVO)",
      "groep": "Rijk-specifiek",
      "seal": "seal2",
      "datasoorten": [
        "Subsidies RVO en landbouwgegevens",
        "Subsidies en subsidieaanvragen"
      ],
      "extra": [
        "subsidie-awb"
      ]
    },
    {
      "id": "rijk-diplomatie",
      "label": "Diplomatiek berichtenverkeer",
      "groep": "Rijk-specifiek",
      "seal": "seal4",
      "datasoorten": [
        "BZ diplomatieke berichten",
        "Consulaire gegevens en paspoorten buitenland"
      ],
      "extra": [
        "rijk-vir-bi",
        "diplomatiek-onschendbaar"
      ]
    },
    {
      "id": "rijk-inlichtingen",
      "label": "Inlichtingen- en veiligheidsdiensten",
      "groep": "Rijk-specifiek",
      "seal": "seal4",
      "datasoorten": [
        "AIVD/MIVD inlichtingenproduct",
        "NCTV-dreigingsinformatie en terrorismelijst"
      ],
      "extra": [
        "rijk-vir-bi",
        "rijk-wiv"
      ]
    },
    {
      "id": "rijk-rws-ot",
      "label": "Operationele technologie waterstaat (sluizen, kunstwerken)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Vitale infrastructuur Rijkswaterstaat (sluizen, waterkeringen, SCADA)"
      ],
      "extra": [
        "ict-soc-meldplicht",
        "ws-ot-beveiliging",
        "ws-waterkering-gegevens"
      ]
    },
    {
      "id": "rijk-kamerstukken",
      "label": "Informatievoorziening Kamerstukken en Ministerraad",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Kamerstukken",
        "Ministerraadstukken en geheimhouding"
      ],
      "extra": [
        "arch-bewaren-vernietigen",
        "rijk-vir-bi"
      ]
    },
    {
      "id": "rijk-rijksmail",
      "label": "Rijksbrede e-mail en kantoorautomatisering",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "Rijks-e-mail en Microsoft 365 (SLM Rijk)",
        "E-mail en documentbeheer"
      ],
      "extra": []
    },
    {
      "id": "rijk-onderwijs",
      "label": "Studiefinanciering en onderwijsregistratie (DUO)",
      "groep": "Rijk-specifiek",
      "seal": "seal3",
      "datasoorten": [
        "DUO studiefinanciering en diploma's",
        "BSN-voorziening"
      ],
      "extra": [
        "basisregistratie-bsn"
      ]
    },
    {
      "id": "prov-ov",
      "label": "Concessie openbaar vervoer",
      "groep": "Provincie en waterschap",
      "seal": "seal1",
      "datasoorten": [
        "Open data (afvalkalender, dienstregeling, begroting)",
        "Financiele administratie"
      ],
      "extra": [
        "open-data-hergebruik",
        "wagen-zero-emissie",
        "ov-concessie"
      ]
    },
    {
      "id": "prov-wegen",
      "label": "Provinciale wegen en kunstwerken",
      "groep": "Provincie en waterschap",
      "seal": "seal1",
      "datasoorten": [
        "BGT / BRT / BRK-kadaster",
        "Basisregistratie Ondergrond (BRO)"
      ],
      "extra": [
        "ws-waterkering-gegevens",
        "ws-dijk-aanbesteding"
      ]
    },
    {
      "id": "prov-natuur",
      "label": "Natuurbeheer en stikstofmaatregelen",
      "groep": "Provincie en waterschap",
      "seal": "seal1",
      "datasoorten": [
        "Subsidies RVO en landbouwgegevens",
        "Bodeminformatie / milieuvergunningen"
      ],
      "extra": [
        "subsidie-awb"
      ]
    },
    {
      "id": "prov-subsidies",
      "label": "Subsidieverlening en -beheer",
      "groep": "Provincie en waterschap",
      "seal": "seal2",
      "datasoorten": [
        "Subsidies en subsidieaanvragen",
        "Subsidies RVO en landbouwgegevens"
      ],
      "extra": [
        "subsidie-awb"
      ]
    },
    {
      "id": "prov-omgeving",
      "label": "Omgevingsdienst en vergunningverlening",
      "groep": "Provincie en waterschap",
      "seal": "seal2",
      "datasoorten": [
        "Omgevingsvergunningen (Omgevingswet / DSO)",
        "Bodeminformatie / milieuvergunningen"
      ],
      "extra": []
    },
    {
      "id": "prov-gis",
      "label": "Geo-informatie en ruimtelijke data provincie",
      "groep": "Provincie en waterschap",
      "seal": "seal1",
      "datasoorten": [
        "BGT / BRT / BRK-kadaster",
        "Basisregistratie Ondergrond (BRO)",
        "Kadaster / BRK (Basisregistratie Kadaster)"
      ],
      "extra": []
    },
    {
      "id": "ws-keringen",
      "label": "Waterkeringen en dijkversterking",
      "groep": "Provincie en waterschap",
      "seal": "seal3",
      "datasoorten": [
        "Vitale infrastructuur Rijkswaterstaat (sluizen, waterkeringen, SCADA)",
        "Basisregistratie Ondergrond (BRO)"
      ],
      "extra": [
        "crisis-24-7",
        "ws-ot-beveiliging",
        "ws-waterkering-gegevens",
        "ws-dijk-aanbesteding"
      ]
    },
    {
      "id": "ws-zuivering",
      "label": "Afvalwaterzuivering (RWZI) en procesautomatisering",
      "groep": "Provincie en waterschap",
      "seal": "seal3",
      "datasoorten": [
        "Vitale infrastructuur Rijkswaterstaat (sluizen, waterkeringen, SCADA)"
      ],
      "extra": [
        "ws-ot-beveiliging"
      ]
    },
    {
      "id": "ws-scada",
      "label": "SCADA en telemetrie waterbeheer",
      "groep": "Provincie en waterschap",
      "seal": "seal3",
      "datasoorten": [
        "Vitale infrastructuur Rijkswaterstaat (sluizen, waterkeringen, SCADA)"
      ],
      "extra": [
        "ict-soc-meldplicht",
        "crisis-24-7",
        "ws-ot-beveiliging"
      ]
    },
    {
      "id": "ws-belasting",
      "label": "Waterschapsbelastingen en heffing",
      "groep": "Provincie en waterschap",
      "seal": "seal2",
      "datasoorten": [
        "Gemeentelijke belastingen (OZB, afval, rioolheffing) aanslagen",
        "WOZ-waarde en objectgegevens",
        "Kadaster / BRK (Basisregistratie Kadaster)",
        "Invordering en kwijtschelding"
      ],
      "extra": [
        "ict-datakwaliteit-terugmelden",
        "rijk-geheimhouding-belasting",
        "accountant-controle",
        "ws-heffing-gegevens"
      ]
    },
    {
      "id": "ws-peilbeheer",
      "label": "Peilbeheer en sensoren",
      "groep": "Provincie en waterschap",
      "seal": "seal2",
      "datasoorten": [
        "Basisregistratie Ondergrond (BRO)",
        "Wifi-/sensor-tracking openbare ruimte"
      ],
      "extra": [
        "ict-iot-wifi",
        "ws-ot-beveiliging"
      ]
    }
  ];
  if (typeof module !== "undefined" && module.exports) { module.exports = CS.tendersoorten; }
})(typeof window !== "undefined" ? window : globalThis);
