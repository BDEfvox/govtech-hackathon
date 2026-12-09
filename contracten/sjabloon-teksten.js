(function (root) {
  var CS = root.CS = root.CS || {};
  // Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
  // Gegenereerd uit de eisenmatrix (bronnenoverzicht-aanbestedingscontracten.xlsx). Alleen data, geen logica.
  CS.sjabloonTeksten = {
    "status": "concept",
    "disclaimer": "Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.",
    "bronnen": [
      {
        "id": "esb",
        "label": "Aanbestedingsleidraad ESB versie 1.3, gemeente Hilversum (integratieplatform, GIBIT 2025 van toepassing)",
        "url": "",
        "geraadpleegd": "gelezen (bestand van Octavian)",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "dh-leidraad",
        "label": "Aanbestedingsleidraad E-Depot Den Haag, kenmerk 210162 (20 december 2021)",
        "url": "https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7413962/content",
        "geraadpleegd": "samenvatting gelezen",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "dh-edepot",
        "label": "Concept Overeenkomst e-depot Den Haag (aanbesteding 210162)",
        "url": "https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7560759/content",
        "geraadpleegd": "samenvatting gelezen",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "dh-bieb",
        "label": "Overeenkomst Nieuw Haags Bibliotheeksysteem, kenmerk 210078",
        "url": "https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/233644/documenten/6921901/content",
        "geraadpleegd": "samenvatting gelezen",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "dh-voorwaarden",
        "label": "Gemeente Den Haag, Algemene inkoopvoorwaarden (GIBIT 2023 voor alle ICT-opdrachten)",
        "url": "https://www.denhaag.nl/nl/ondernemen/zaken-doen-met-de-gemeente/algemene-inkoopvoorwaarden/",
        "geraadpleegd": "samenvatting gelezen",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "gibit",
        "label": "GIBIT 2025, Gemeentelijke Inkoopvoorwaarden bij IT (VNG)",
        "url": "https://vng.nl/projecten/gibit",
        "geraadpleegd": "samenvatting gelezen via kopie gemeente Amersfoort (art. 1 t/m 28); art. 29 t/m 32 alleen titel",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "arbit",
        "label": "ARBIT-2022, Algemene Rijksvoorwaarden bij IT-overeenkomsten",
        "url": "https://zoek.officielebekendmakingen.nl/stcrt-2022-22806-n1.pdf",
        "geraadpleegd": "alleen op naam",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "vng-vwo",
        "label": "VNG Standaard Verwerkersovereenkomst Gemeenten",
        "url": "https://vng.nl",
        "geraadpleegd": "alleen op naam (genoemd in ESB eis 52)",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "avg",
        "label": "Algemene verordening gegevensbescherming, Verordening (EU) 2016/679",
        "url": "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
        "geraadpleegd": "bekend; niet opnieuw geraadpleegd",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "ecsf",
        "label": "EU Cloud Sovereignty Framework (Europese Commissie), SEAL-niveaus 0 t/m 4 en doelen SOV-1 t/m SOV-8",
        "url": "https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en",
        "geraadpleegd": "gelezen via tabblad SEAL in beschermingsniveau-per-datasoort.xlsx",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "cloudbeleid",
        "label": "Rijksoverheid, Strengere regels voor het gebruik van clouddiensten (3 juli 2026)",
        "url": "https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid",
        "geraadpleegd": "samenvatting gelezen",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "data-act",
        "label": "Data Act, Verordening (EU) 2023/2854, hoofdstuk VI (overstappen)",
        "url": "https://eur-lex.europa.eu/eli/reg/2023/2854/oj",
        "geraadpleegd": "alleen op naam",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "bio",
        "label": "Baseline Informatiebeveiliging Overheid (BIO)",
        "url": "https://www.bio-overheid.nl",
        "geraadpleegd": "alleen op naam (genoemd in ESB eis 56)",
        "gecontroleerdOp": "2026-12-09"
      },
      {
        "id": "aw",
        "label": "Aanbestedingswet 2012, art. 1.10 (proportionaliteit), 2.86 en 2.87 (uitsluitingsgronden)",
        "url": "https://wetten.overheid.nl/BWBR0032203",
        "geraadpleegd": "bekend; niet opnieuw geraadpleegd (2.86/2.87 genoemd in ESB)",
        "gecontroleerdOp": "2026-12-09"
      }
    ],
    "overeenkomst": {
      "titel": "Overeenkomst {{aankoop}}",
      "aanhef": [
        "ONDERGETEKENDEN:",
        "1. {{opdrachtgever}}, gevestigd te [INVULLEN: adres], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Opdrachtgever;",
        "2. [INVULLEN: statutaire naam Leverancier], gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Leverancier;"
      ],
      "overwegingen": [
        "Opdrachtgever heeft een aanbesteding gehouden voor {{aankoop}} en de opdracht aan Leverancier gegund.",
        "De gegevens in bijlage A zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}}) van het EU Cloud Sovereignty Framework.",
        "Partijen leggen in deze overeenkomst vast onder welke voorwaarden Leverancier de dienst levert."
      ],
      "slot": [
        "Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,",
        "[INVULLEN: plaats, datum]    [INVULLEN: plaats, datum]",
        "Opdrachtgever: [INVULLEN: naam en functie]    Leverancier: [INVULLEN: naam en functie]"
      ]
    },
    "peildatum": "2026-12-09",
    "artikelen": [
      {
        "id": "voorwerp",
        "titel": "Voorwerp van de overeenkomst",
        "hoofdstuk": "Algemeen",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert aan {{opdrachtgever}} de dienst {{aankoop}}, zoals beschreven in het Programma van Eisen en de Inschrijving.",
          "Deze overeenkomst geldt voor de gegevens die in bijlage A staan. Die gegevens zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}})."
        ],
        "toelichting": "Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan één datacompartiment, zodat duurdere eisen alleen gelden waar ze nodig zijn.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10",
        "status": "gevonden (lid 1); afgeleid (lid 2)",
        "motivering": {
          "grondslag": "Art. 1.10 Aanbestedingswet 2012: eisen staan in verhouding tot het voorwerp van de opdracht. Voorbeeld: art. 2 Haagse conceptovereenkomst e-depot (gelezen als samenvatting).",
          "feiten": "Elk contract moet zeggen wat er wordt geleverd. Zonder koppeling aan de gegevens in bijlage A is niet te zien welk SEAL-niveau geldt.",
          "afweging": "Lid 1 is gewoon contractgebruik en kost niets extra. Lid 2 is eigen afleiding: het koppelt het contract aan één datacompartiment. Zo gelden dure eisen alleen waar ze nodig zijn. Dat is de kern van proportionaliteit.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat hij zelf het niveau begrenst."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat onduidelijk is wat er geleverd wordt en voor welke gegevens strengere eisen gelden.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "rangorde",
        "titel": "Rangorde van documenten",
        "hoofdstuk": "Algemeen",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Bij tegenstrijdigheid geldt deze volgorde: (1) deze overeenkomst met bijlagen, (2) de Nota(s) van Inlichtingen, (3) de Aanbestedingsleidraad met het Programma van Eisen, (4) de verwerkersovereenkomst, (5) de algemene voorwaarden uit artikel \"Toepasselijke voorwaarden\", (6) de Inschrijving.",
          "In afwijking van lid 1 gaat de verwerkersovereenkomst voor waar het de verwerking van persoonsgegevens betreft."
        ],
        "toelichting": "Zonder rangorde is onduidelijk welke tekst wint. Haagse en Hilversumse stukken gebruiken deze opzet.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 2.5; ESB eis 52 (voorrang verwerkersovereenkomst)",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Geen wettelijke plicht. Het is gebruikelijk in Haagse en Hilversumse stukken (ESB eis 52 geeft de verwerkersovereenkomst voorrang).",
          "feiten": "Een aanbesteding heeft veel stukken: leidraad, nota van inlichtingen, inschrijving, voorwaarden. Ze kunnen elkaar tegenspreken.",
          "afweging": "Een vaste volgorde voorkomt discussie achteraf. Het kost de leverancier niets. De uitzondering voor persoonsgegevens volgt uit art. 28 AVG: de verwerkersovereenkomst moet leidend zijn voor die verwerking.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat hij geen last legt maar duidelijkheid geeft."
        },
        "vorm": "contract",
        "verband": "Dekt het risico van tegenstrijdige documenten, waardoor algemene voorwaarden van de leverancier de eisen terzijde schuiven.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "duur",
        "titel": "Duur",
        "hoofdstuk": "Algemeen",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "De overeenkomst gaat in op [INVULLEN: ingangsdatum] en duurt [INVULLEN: aantal jaren].",
          "{{opdrachtgever}} kan de overeenkomst [INVULLEN: aantal] keer verlengen met [INVULLEN: aantal maanden] maanden."
        ],
        "toelichting": "Een vaste looptijd met verlengopties is gebruikelijk; ESB noemt 3 jaar en 5 maanden met maximaal 5 keer 24 maanden.",
        "bron": "ESB par. 1.4; Den Haag conceptovereenkomst e-depot art. 3",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Geen wettelijke eis. Voorbeeld: ESB par. 1.4 en art. 3 Haagse conceptovereenkomst e-depot.",
          "feiten": "De looptijd en de verlengopties zijn een keuze van de opdrachtgever. Ze hangen af van de markt en van de investering van de leverancier.",
          "afweging": "De tekst laat de getallen open. Het artikel stelt geen eis aan de leverancier die met het SEAL-niveau samenhangt. Een te lange looptijd zou wel de overstap bemoeilijken; daarom blijft de keuze bij de opdrachtgever.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat alleen de opdrachtgever de duur bepaalt."
        },
        "vorm": "contract",
        "verband": "Dekt het risico van een onbepaalde looptijd of stilzwijgende verlenging zonder hernieuwde keuze.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "voorwaarden",
        "titel": "Toepasselijke voorwaarden",
        "hoofdstuk": "Algemeen",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Op deze overeenkomst zijn van toepassing: [INVULLEN: GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk)].",
          "Algemene voorwaarden van Leverancier zijn niet van toepassing.",
          "Op deze overeenkomst is Nederlands recht van toepassing. Geschillen worden voorgelegd aan de rechtbank [INVULLEN: arrondissement]."
        ],
        "toelichting": "Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst zelf blijft daardoor kort.",
        "bron": "ESB par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam)",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 (gemeenten) of ARBIT-2022 (Rijk). Rechtskeuze en bevoegde rechter: eigen invulling door de opdrachtgever.",
          "feiten": "De opdrachtgever wil een kort contract. De algemene voorwaarden regelen de standaardzaken. Algemene voorwaarden van de leverancier zouden die regels doorkruisen.",
          "afweging": "Het uitsluiten van leveranciersvoorwaarden is gebruikelijk bij overheidsopdrachten. Of GIBIT 2025 of ARBIT geldt, is een keuze van de jurist. Ik heb ARBIT alleen op naam gecontroleerd.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat alleen de eigen standaardvoorwaarden worden toegepast."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat leveranciersvoorwaarden de gestelde eisen in stilte overrulen.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "geen-persoonsgegevens",
        "titel": "Geen persoonsgegevens",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal0"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt onder deze overeenkomst alleen openbare gegevens en geen persoonsgegevens.",
          "Blijkt dat toch persoonsgegevens of vertrouwelijke gegevens worden verwerkt, dan meldt Leverancier dit direct en treden Partijen in overleg over een hoger niveau."
        ],
        "toelichting": "SEAL-0 betekent volledige controle door niet-EU-partijen. Dat is alleen te verantwoorden voor gegevens die toch al openbaar zijn.",
        "bron": "EU Cloud Sovereignty Framework, definitie SEAL-0",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, definitie SEAL-0. AVG is niet van toepassing zonder persoonsgegevens (art. 2 AVG).",
          "feiten": "Bij SEAL-0 staat de dienst onder volledige controle van niet-EU-partijen. Alleen openbare gegevens spelen een rol.",
          "afweging": "Dit niveau is alleen te verantwoorden als de gegevens al openbaar zijn. Daarom is een melding bij twijfel nodig. Dat de gegevens openbaar zijn, is een feit dat de opdrachtgever zelf moet vaststellen. Het artikel is eigen afleiding uit de definitie van SEAL-0.",
          "conclusie": "De eis is proportioneel: hij is licht en voorkomt dat gevoelige gegevens ongemerkt op dit niveau belanden."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat er toch persoonsgegevens in een opdracht belanden die daarvoor niet is ingericht.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inkopen zonder persoonsgegevens; bij andere tendersoorten gelden de eisen van een hoger niveau."
      },
      {
        "id": "verwerkersrelatie",
        "titel": "Verwerkersrelatie",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": [
          "persoonsgegevens",
          "bijzonder"
        ],
        "leden": [
          "Leverancier is verwerker in de zin van de AVG. Partijen sluiten de verwerkersovereenkomst in bijlage B.",
          "De verwerkersovereenkomst wordt tegelijk met deze overeenkomst ondertekend."
        ],
        "toelichting": "Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker.",
        "bron": "AVG art. 28 lid 3; ESB eis 52 en par. 2.7.8; GIBIT 2025 art. 31",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 28 lid 3 AVG: verwerking door een verwerker gaat op grond van een overeenkomst. Zie ook ESB eis 52 en GIBIT 2025 art. 31.",
          "feiten": "Vanaf niveau 1 gaat het om persoonsgegevens. De leverancier verwerkt die namens de opdrachtgever.",
          "afweging": "De wet laat hier geen keuze. Een verwerkersovereenkomst is verplicht, ongeacht het niveau. Het lage niveau maakt de plicht niet lichter.",
          "conclusie": "De eis is verplicht en daarmee proportioneel op alle niveaus vanaf 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de leverancier persoonsgegevens voor eigen doelen of zonder AVG-afspraken verwerkt.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3",
        "afvalredenNiveau": "Onder niveau 1 verwerkt de leverancier geen persoonsgegevens en is er geen verwerkersrelatie.",
        "afvalredenTender": ""
      },
      {
        "id": "doelbinding",
        "titel": "Gebruik van gegevens",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt de gegevens alleen voor de uitvoering van deze overeenkomst en volgens de schriftelijke instructies van {{opdrachtgever}}.",
          "Leverancier gebruikt de gegevens niet voor eigen doelen, waaronder het trainen van AI-modellen of productverbetering."
        ],
        "toelichting": "Lid 1 volgt de AVG en de Hilversumse eis. Lid 2 maakt dat concreet voor huidige clouddiensten.",
        "bron": "AVG art. 28 lid 3 onder a; ESB eis 53",
        "status": "gevonden (lid 1); afgeleid (lid 2)",
        "motivering": {
          "grondslag": "Art. 28 lid 3 onder a AVG (alleen op instructie) en ESB eis 53. Lid 2 is eigen afleiding.",
          "feiten": "Cloudaanbieders gebruiken gegevens soms voor productverbetering of voor het trainen van AI-modellen. Dat staat niet vanzelf in elke standaardvoorwaarde.",
          "afweging": "Lid 1 volgt de wet. Lid 2 maakt de wet concreet voor huidige diensten. Het kost een zorgvuldige leverancier niets, want hij mocht dit al niet. Het gebruik voor eigen doelen zou een nieuwe verwerkingsverantwoordelijke maken.",
          "conclusie": "De eis is proportioneel: hij herhaalt de wet en maakt hem controleerbaar."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens voor andere doelen dan de opdracht worden gebruikt.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03",
          "SVB-A-DS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3 onder a",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen persoonsgegevens waarvoor een gebruiksbeperking nodig is.",
        "afvalredenTender": ""
      },
      {
        "id": "geheimhouding",
        "titel": "Geheimhouding",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Partijen houden vertrouwelijke informatie geheim, tot [INVULLEN: aantal] jaar na het einde van de overeenkomst.",
          "Bij schending is Leverancier een boete verschuldigd van [INVULLEN: bedrag] per overtreding."
        ],
        "toelichting": "GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen.",
        "bron": "GIBIT 2025 art. 19",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 19 (twee jaar nawerking, boete 10.000 euro per overtreding). Termijn en bedrag blijven open.",
          "feiten": "Elke leverancier komt in aanraking met vertrouwelijke informatie, ook bij openbare gegevens (denk aan configuraties en beveiligingsgegevens).",
          "afweging": "Bij hogere niveaus kan een langere termijn passen. Dat is mijn eigen afleiding en geen eis uit een bron. De boete moet in verhouding staan tot de schade.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat termijn en boete per niveau kunnen worden gekozen."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat medewerkers van de leverancier gegevens delen of lekken.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "locatie-1",
        "titel": "Plaats van verwerking",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt de gegevens binnen de Europese Economische Ruimte (EER).",
          "Doorgifte buiten de EER mag alleen met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} en met de waarborgen van hoofdstuk V van de AVG."
        ],
        "toelichting": "De Hilversumse leidraad eist verwerking binnen de EER. Op niveau 1 blijft doorgifte met waarborgen mogelijk.",
        "bron": "ESB eis 53; AVG art. 44 t/m 46",
        "status": "gevonden",
        "motivering": {
          "grondslag": "ESB eis 53 (verwerking binnen de EER); art. 44 tot en met 46 AVG (doorgifte met waarborgen).",
          "feiten": "Het gaat om gegevens met lage impact. Verwerking buiten de EER kan voorkomen, bijvoorbeeld bij ondersteuning.",
          "afweging": "Op niveau 1 is doorgifte met waarborgen en toestemming genoeg. Een verbod op alle doorgifte zou veel aanbieders uitsluiten, terwijl de impact laag is. Dat zou niet proportioneel zijn.",
          "conclusie": "De eis is proportioneel: EER als regel, doorgifte alleen met toestemming en waarborgen."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat persoonsgegevens zonder passende waarborgen buiten de EER worden opgeslagen.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 44 t/m 46",
        "afvalredenNiveau": "Onder niveau 1 is er geen verwerking van persoonsgegevens die doorgifte buiten de EER regelt.",
        "afvalredenTender": ""
      },
      {
        "id": "locatie-2",
        "titel": "Plaats van verwerking",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier slaat de gegevens uitsluitend op en verwerkt ze uitsluitend binnen de EER. Dit geldt ook voor back-ups en beheer op afstand.",
          "Doorgifte buiten de EER is niet toegestaan.",
          "Leverancier vermeldt de fysieke locaties in bijlage D en meldt wijzigingen vooraf."
        ],
        "toelichting": "Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups en beheer binnen de EER blijven.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46; GIBIT 2025 kent geen artikel over de locatie van data (art. 25 betreft de Software Bill of Materials)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46. GIBIT 2025 art. 25 gaat over de Software Bill of Materials en niet over locatie van data; de locatie-eis is eigen afleiding.",
          "feiten": "Het gaat om gewone persoonsgegevens en vertrouwelijke bedrijfsvoering (niveau 2) of om bijzondere en strafrechtelijke gegevens en kritieke processen (niveau 3). Back-ups en beheer op afstand zijn de bekende lekken in een EER-eis.",
          "afweging": "Een eis die back-ups en beheer buiten beschouwing laat, zou de EU-rechtsgebieden uithollen. Daarom gelden ze mee. De EER is genoeg: een verbod op alles buiten de EU is pas nodig op niveau 4.",
          "conclusie": "De eis is proportioneel voor niveau 2 en 3, omdat hij strikt is waar de gegevens gevoelig zijn en niet verder gaat dan de EER."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens buiten de EER staan en daar onder een vreemd recht vallen.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-01",
          "SVB-B-DS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 volstaat de wettelijke doorgifteregeling van niveau 1 en is opslag uitsluitend binnen de EER niet vereist.",
        "afvalredenTender": ""
      },
      {
        "id": "locatie-4",
        "titel": "Plaats van verwerking",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier slaat alle gegevens, waaronder metagegevens, logbestanden, back-ups en ondersteuningsgegevens, uitsluitend op en verwerkt ze uitsluitend binnen de Europese Unie.",
          "Doorgifte of toegang van buiten de Europese Unie is niet toegestaan, ook niet tijdelijk of voor ondersteuning.",
          "Leverancier vermeldt de fysieke locaties in bijlage D. Een wijziging vereist vooraf schriftelijke toestemming."
        ],
        "toelichting": "SEAL-4 vraagt volledige EU-controle. Ook afgeleide gegevens zoals logs mogen dan de EU niet verlaten.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-3. Eigen afleiding.",
          "feiten": "Het gaat om zeer kritieke gegevens. Metagegevens, logbestanden en ondersteuningsgegevens kunnen zelf gevoelig zijn.",
          "afweging": "SEAL-4 vraagt volledige EU-controle. Daarom is ook tijdelijke toegang van buiten de EU uitgesloten. De Europese Commissie noemt dit niveau moeilijk haalbaar. De eis is dus zwaar en alleen te verdedigen als het risico dat echt rechtvaardigt.",
          "conclusie": "De eis is alleen proportioneel op niveau 4 en voor zeer kritieke gegevens."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens op een locatie buiten Nederland staan, buiten het bereik van Nederlands toezicht.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-DS-01",
          "SVB-B-DS-08",
          "SVB-C-DS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 4 is de volledige opslag en verwerking binnen de EU, inclusief metagegevens en back-ups, niet vereist.",
        "afvalredenTender": ""
      },
      {
        "id": "beveiliging-0",
        "titel": "Informatiebeveiliging",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal0"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier treft passende maatregelen om de beschikbaarheid en juistheid van de gegevens te beschermen."
        ],
        "toelichting": "Openbare gegevens hoeven niet geheim te blijven, maar moeten wel kloppen en bereikbaar zijn.",
        "bron": "GIBIT 2025 art. 32 (alleen titel gelezen)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 32 (alleen de titel is gelezen). Eigen afleiding.",
          "feiten": "Openbare gegevens hoeven niet geheim te blijven. Ze moeten wel kloppen en bereikbaar zijn.",
          "afweging": "Een ISO-certificaat zou hier te veel vragen. Een algemene zorgplicht volstaat voor gegevens zonder vertrouwelijkheid.",
          "conclusie": "De eis is proportioneel: licht en gericht op beschikbaarheid en juistheid."
        },
        "vorm": "pve",
        "verband": "Dekt het risico van basale beveiligingslekken bij gegevens met weinig gevoeligheid.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Valt af zodra er persoonsgegevens zijn; dan geldt het certificaat uit beveiliging-1."
      },
      {
        "id": "beveiliging-1",
        "titel": "Informatiebeveiliging",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier beschikt over een geldig ISO 27001-certificaat of vergelijkbaar bewijs, waarvan de reikwijdte de dienst omvat.",
          "Leverancier werkt jaarlijks kosteloos mee aan de toets op de Baseline Informatiebeveiliging Overheid en levert daarvoor bewijs aan.",
          "Leverancier zorgt dat personeel en ingeschakelde derden volgens dezelfde beveiligingseisen werken."
        ],
        "toelichting": "Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Ze maken beveiliging controleerbaar.",
        "bron": "ESB document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 32 AVG; ESB eis 54 en 56 en document 15 (ISO 27001); BIO.",
          "feiten": "Vanaf niveau 1 gaat het om persoonsgegevens. Een inbreuk kan mensen schaden. De opdrachtgever moet de beveiliging kunnen controleren.",
          "afweging": "Een certificaat en een jaarlijkse toets maken beveiliging controleerbaar. Veel aanbieders hebben ISO 27001 al, dus de last is beperkt. De BIO is door mij alleen op naam gecontroleerd.",
          "conclusie": "De eis is proportioneel vanaf niveau 1, omdat hij bewijs vraagt dat een goede aanbieder al heeft."
        },
        "vorm": "pve",
        "verband": "Dekt het risico van datalekken door onvoldoende technische en organisatorische beveiliging.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-01",
          "SVB-B-OS-02"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is een aantoonbaar beveiligingsmanagementsysteem niet vereist voor openbare gegevens.",
        "afvalredenTender": ""
      },
      {
        "id": "incidenten",
        "titel": "Beveiligingsincidenten",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt een beveiligingsincident direct, en uiterlijk binnen [INVULLEN: aantal] uur na ontdekking, aan de contactpersoon van {{opdrachtgever}}.",
          "De melding bevat de aard van het incident, de getroffen gegevens en de genomen maatregelen."
        ],
        "toelichting": "De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt.",
        "bron": "ESB eis 55; AVG art. 33 lid 2",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 33 lid 2 AVG (verwerker meldt zonder onredelijke vertraging); ESB eis 55.",
          "feiten": "De opdrachtgever moet een datalek binnen 72 uur melden aan de Autoriteit Persoonsgegevens. Dat lukt alleen als de leverancier snel meldt.",
          "afweging": "De wet verplicht de melding zonder vertraging. De termijn in uren blijft open voor de opdrachtgever. Een korte termijn is zwaarder voor de leverancier, maar nodig om de 72 uur te halen.",
          "conclusie": "De eis is proportioneel vanaf niveau 1, omdat hij uit de wet volgt."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een datalek te laat of niet bij de opdrachtgever komt, waardoor de meldtermijn van de AVG wordt gemist.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-OS-02",
          "SVB-A-OS-09",
          "SVB-C-OS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 33 lid 2",
        "afvalredenNiveau": "Onder niveau 1 is er geen datalek met persoonsgegevens dat gemeld moet worden.",
        "afvalredenTender": ""
      },
      {
        "id": "versleuteling-1",
        "titel": "Versleuteling",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier versleutelt de gegevens tijdens transport en opslag volgens de stand van de techniek."
        ],
        "toelichting": "Versleuteling is in de AVG als voorbeeld van een passende maatregel genoemd. Op niveau 1 is het de belangrijkste bescherming tegen toegang van buiten de EU.",
        "bron": "AVG art. 32 lid 1 onder a",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 32 lid 1 onder a AVG (versleuteling als voorbeeld van een passende maatregel).",
          "feiten": "Het gaat om gegevens met lage impact. Versleuteling beschermt tegen toegang van buiten.",
          "afweging": "Standaardversleuteling door de leverancier is genoeg. Eigen sleutelbeheer is hier niet nodig, want de impact is laag. Meer vragen zou duurder zijn dan het risico rechtvaardigt.",
          "conclusie": "De eis is proportioneel op niveau 1."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat onderschepte of gestolen gegevens direct leesbaar zijn.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-09"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 32 lid 1 onder a",
        "afvalredenNiveau": "Onder niveau 1 is er geen risico op persoonsgegevens dat versleuteling vraagt.",
        "afvalredenTender": "Valt af bij niveau 2 en hoger; daar geldt de versie met sleutelbeheer."
      },
      {
        "id": "versleuteling-2",
        "titel": "Versleuteling en sleutelbeheer",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier versleutelt de gegevens tijdens transport en opslag volgens de stand van de techniek.",
          "De sleutels worden beheerd door {{opdrachtgever}} of door een in de EER gevestigde partij die {{opdrachtgever}} aanwijst."
        ],
        "toelichting": "Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien.",
        "bron": "AVG art. 32 lid 1 onder a; EU Cloud Sovereignty Framework, SOV-3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Art. 32 lid 1 onder a AVG; EU Cloud Sovereignty Framework, SOV-3. Het sleutelbeheer is eigen afleiding.",
          "feiten": "Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Het gaat om gewone persoonsgegevens en vertrouwelijke bedrijfsvoering.",
          "afweging": "Eigen sleutelbeheer, of beheer door een EER-partij, beperkt wat niet-EU-partijen kunnen lezen. Het is minder zwaar dan een volledig EU-beheer en past bij de rest van niveau 2.",
          "conclusie": "De eis is proportioneel op niveau 2."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de leverancier of een derde de gegevens kan lezen, doordat de sleutel bij de leverancier ligt.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-09",
          "SVB-B-DS-02"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 geldt de lichtere variant zonder afspraken over sleutelbeheer.",
        "afvalredenTender": "Valt af bij niveau 3 en 4; daar geldt de versie met versleuteling tijdens verwerking."
      },
      {
        "id": "versleuteling-3",
        "titel": "Versleuteling en sleutelbeheer",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier versleutelt de gegevens tijdens transport, opslag en waar mogelijk tijdens verwerking.",
          "De sleutels zijn uitsluitend in beheer bij {{opdrachtgever}}, in een voorziening binnen de Europese Unie.",
          "Leverancier heeft geen toegang tot leesbare gegevens, behalve na toestemming van {{opdrachtgever}} per geval. Elke toegang wordt vastgelegd."
        ],
        "toelichting": "Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-3, SOV-3 en SOV-4. Eigen afleiding.",
          "feiten": "Het gaat om bijzondere of strafrechtelijke gegevens, kritieke processen of zeer kritieke gegevens. Misbruik door beheerders of onder dwang van een derde land is hier het risico.",
          "afweging": "Alleen met sleutels bij de opdrachtgever in de EU kan de leverancier technisch niet zelf bij de inhoud. Dat is zwaar. Het is nodig, want een belofte in het contract houdt een bevel van een derde land niet tegen. Versleuteling tijdens verwerking is \"waar mogelijk\": niet elke dienst kan dat nu.",
          "conclusie": "De eis is proportioneel op niveau 3 en 4."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een buitenlandse overheid of leverancier gegevens kan lezen: de sleutel blijft bij de opdrachtgever of in Nederland.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-02",
          "SVB-B-DS-04",
          "SVB-B-DS-10",
          "SVB-C-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is verzwaarde versleuteling en sleutelbeheer niet in verhouding tot het risico.",
        "afvalredenTender": "Valt af bij niveau 1 en 2; daar geldt een lichtere versie."
      },
      {
        "id": "backup",
        "titel": "Back-up en herstel",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier kan de dienst na een verstoring binnen [INVULLEN: aantal uur] hervatten, met een gegevensverlies van ten hoogste [INVULLEN: periode].",
          "Leverancier test het herstel jaarlijks en stuurt {{opdrachtgever}} het verslag."
        ],
        "toelichting": "Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test.",
        "bron": "AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet",
        "status": "gevonden",
        "motivering": {
          "grondslag": "ESB eis 67 (herstel binnen 4 uur, ten hoogste 1 werkdag verlies, jaarlijkse test). Getallen blijven open.",
          "feiten": "Elke dienst kan uitvallen. Ook openbare gegevens moeten na een storing terugkomen.",
          "afweging": "Het artikel vraagt geen vaste getallen. De opdrachtgever kiest per niveau en per dienst. Een jaarlijkse test is licht en geeft zekerheid.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat de zwaarte van de getallen vrij te kiezen is."
        },
        "vorm": "pve",
        "verband": "Dekt het risico van dataverlies door storing, ransomware of fout van de leverancier.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-02",
          "SVB-A-TS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 32 lid 1 onder c",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "personeel",
        "titel": "Personeel en beheer",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Beheer van de dienst gebeurt uitsluitend vanuit de Europese Unie, door personeel dat in dienst is van een in de Europese Unie gevestigde onderneming.",
          "Medewerkers met toegang tot de gegevens hebben een Verklaring Omtrent het Gedrag of vergelijkbare screening en een getekende geheimhoudingsverklaring."
        ],
        "toelichting": "Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3 en SOV-4",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-3 en SOV-4. Eigen afleiding. Zie ook art. 32 AVG (personeel op instructie).",
          "feiten": "Vanaf niveau 3 mag een niet-EU-partij hooguit marginale controle hebben. Beheerders met toegang zijn de grootste directe bron van invloed.",
          "afweging": "Beheer vanuit de EU door EU-personeel is dan nodig om de soevereiniteit echt te maken. Een VOG is zwaar, maar past bij bijzondere gegevens. De eis kost veel en beperkt het aantal aanbieders. Daarom geldt hij niet voor niveau 2.",
          "conclusie": "De eis is proportioneel op niveau 3 en 4."
        },
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat personeel met toegang tot gevoelige gegevens misbruik maakt of onder druk wordt gezet.",
        "letop": "kan-markt-beperken",
        "motivering_knockout": "Toegang tot gegevens op dit niveau zonder screening van personeel laat een kwaadwillende medewerker ongezien bij gevoelige gegevens; de eis geldt alleen voor wie werkelijk toegang heeft.",
        "svb": [
          "SVB-B-OS-11",
          "SVB-C-OS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is beheer uitsluitend vanuit de EU niet vereist.",
        "afvalredenTender": ""
      },
      {
        "id": "audit-1",
        "titel": "Controle",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier stuurt {{opdrachtgever}} jaarlijks een verklaring van een onafhankelijke deskundige over de beveiliging van de dienst."
        ],
        "toelichting": "De AVG eist dat de verwerker aantoont dat hij zijn verplichtingen nakomt. Op niveau 1 volstaat een verklaring van een derde.",
        "bron": "AVG art. 28 lid 3 onder h",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 28 lid 3 onder h AVG (de verwerker toont aan dat hij de verplichtingen naleeft).",
          "feiten": "Op niveau 1 gaat het om lage impact. Controle ter plaatse is zelden nodig.",
          "afweging": "Een verklaring van een onafhankelijke derde is genoeg. Dat is minder zwaar dan een recht op controle ter plaatse en past bij het risico.",
          "conclusie": "De eis is proportioneel op niveau 1."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de opdrachtgever niet kan controleren of de verwerker de afspraken naleeft.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-OS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3 onder h",
        "afvalredenNiveau": "Onder niveau 1 is er geen verwerker die een controle op persoonsgegevens moet toelaten.",
        "afvalredenTender": "Valt af bij niveau 2 en hoger; daar geldt het zwaardere auditrecht."
      },
      {
        "id": "audit-2",
        "titel": "Controle en audits",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "{{opdrachtgever}} mag de naleving van deze overeenkomst laten controleren door een onafhankelijke deskundige, na vooraankondiging.",
          "Leverancier werkt mee en geeft toegang tot de informatie en locaties die daarvoor nodig zijn.",
          "Leverancier stuurt daarnaast jaarlijks een verklaring van een onafhankelijke deskundige over de beveiliging van de dienst."
        ],
        "toelichting": "GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen.",
        "bron": "GIBIT 2025 art. 28; AVG art. 28 lid 3 onder h; EU Cloud Sovereignty Framework, SOV-7",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 28; art. 28 lid 3 onder h AVG; SOV-7 van het EU Cloud Sovereignty Framework.",
          "feiten": "Op niveau 2 en 3 moet de opdrachtgever de soevereiniteitsverklaring kunnen toetsen. Anders blijft het bij een belofte.",
          "afweging": "GIBIT geeft een controlerecht bij gerede twijfel. Een controle met vooraankondiging is minder zwaar dan zonder aankondiging. Het is nodig, want zonder toetsing is bijlage E niets waard.",
          "conclusie": "De eis is proportioneel op niveau 2 en 3."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat controle alleen op papier plaatsvindt, terwijl de werkelijke naleving niet wordt getoetst.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-OS-01",
          "SVB-B-OS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3 onder h",
        "afvalredenNiveau": "Onder niveau 2 volstaat een jaarverklaring van een deskundige.",
        "afvalredenTender": "Valt af bij niveau 1 en 4; daar geldt een lichtere of zwaardere variant."
      },
      {
        "id": "audit-4",
        "titel": "Controle en audits",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "{{opdrachtgever}} mag de naleving van deze overeenkomst [INVULLEN: aantal] keer per jaar laten controleren, ook zonder aanleiding en zonder vooraankondiging.",
          "Leverancier werkt mee en geeft toegang tot alle informatie, systemen en locaties, ook bij onderaannemers.",
          "Het beveiligingstoezicht (security operations) op de dienst vindt plaats binnen de Europese Unie."
        ],
        "toelichting": "Bij volledige soevereiniteit moet de opdrachtgever zelf kunnen vaststellen dat er geen afhankelijkheden buiten de EU zijn.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28. Eigen afleiding.",
          "feiten": "Bij zeer kritieke gegevens moet de opdrachtgever zelf kunnen zien dat er geen afhankelijkheden buiten de EU zijn.",
          "afweging": "Controle zonder aanleiding en zonder aankondiging, ook bij onderaannemers, is zwaar voor de leverancier. Het past alleen bij het hoogste niveau. Het beveiligingstoezicht binnen de EU volgt uit dezelfde lijn.",
          "conclusie": "De eis is alleen proportioneel op niveau 4."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een onafhankelijke toezichthouder of auditor geen toegang heeft tot de locatie en systemen.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-OS-01",
          "SVB-B-OS-06",
          "SVB-C-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3 onder h",
        "afvalredenNiveau": "Onder niveau 4 is een frequente, ook onaangekondigde controle niet in verhouding tot het risico.",
        "afvalredenTender": "Valt af bij niveau 1 tot en met 3; daar geldt een lichtere variant."
      },
      {
        "id": "beschikbaarheid",
        "titel": "Beschikbaarheid",
        "hoofdstuk": "Dienstverlening",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand. De service levels staan in bijlage C."
        ],
        "toelichting": "Hilversum eist 99,5 procent per maand.",
        "bron": "ESB eis 69",
        "status": "gevonden",
        "motivering": {
          "grondslag": "ESB eis 69 (99,5 procent per maand). Percentage blijft open.",
          "feiten": "Elke dienst heeft een afgesproken bereikbaarheid nodig. Het belang verschilt per proces.",
          "afweging": "De opdrachtgever kiest het percentage. Een hoger percentage kost meer. Het artikel dwingt dat niet af.",
          "conclusie": "De eis is proportioneel op elk niveau, omdat het percentage vrij te kiezen is."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de dienst uitvalt en de opdrachtgever zijn taak niet kan uitvoeren.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "helpdesk",
        "titel": "Ondersteuning en afspraken",
        "hoofdstuk": "Dienstverlening",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier heeft een Nederlandstalige helpdesk, bereikbaar op werkdagen van [INVULLEN: tijden], en een storingsdienst daarbuiten.",
          "Partijen leggen werkafspraken vast in een Dossier Afspraken en Procedures (DAP)."
        ],
        "toelichting": "Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst.",
        "bron": "ESB eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19",
        "status": "gevonden",
        "motivering": {
          "grondslag": "ESB eis 66 en 68; art. 19 Haagse conceptovereenkomst e-depot (DAP).",
          "feiten": "Gebruikers hebben hulp nodig bij storingen. Werkafspraken horen vastgelegd te zijn.",
          "afweging": "Een Nederlandstalige helpdesk is gebruikelijk bij gemeenten. De tijden blijven open. Een DAP is licht en voorkomt discussie.",
          "conclusie": "De eis is proportioneel op elk niveau."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat storingen of vragen niet binnen redelijke tijd worden opgepakt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "verzoeken",
        "titel": "Verzoeken van buitenlandse autoriteiten",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Krijgt Leverancier of een groepsmaatschappij een verzoek van een autoriteit buiten de EER om gegevens te verstrekken, dan meldt Leverancier dit vooraf aan {{opdrachtgever}}, voor zover de wet dat toelaat.",
          "Leverancier vecht het verzoek aan waar dat mogelijk is en verstrekt niet meer dan strikt verplicht."
        ],
        "toelichting": "De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. Deze eis maakt zichtbaar wanneer dat risico zich voordoet.",
        "bron": "AVG art. 48; EU Cloud Sovereignty Framework, SOV-2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Art. 48 AVG (bevel van een derde land alleen via een internationale overeenkomst); EU Cloud Sovereignty Framework, SOV-2. Eigen afleiding.",
          "feiten": "Een leverancier met een groepsmaatschappij buiten de EER kan een bevel krijgen om gegevens te geven, bijvoorbeeld van een Amerikaanse autoriteit.",
          "afweging": "De eis vraagt melding, aanvechten en niet meer geven dan verplicht. Dat is mild, want hij verbiedt niets. Hij maakt het risico zichtbaar. Dat past vanaf niveau 1, waar persoonsgegevens spelen. Een melding is niet altijd toegestaan; daarom staat er \"voor zover de wet dat toelaat\".",
          "conclusie": "De eis is proportioneel vanaf niveau 1, omdat hij weinig kost en het risico zichtbaar maakt."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat inzage- of verwijderverzoeken van betrokkenen niet binnen de AVG-termijn kunnen worden afgehandeld.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-04",
          "SVB-A-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 48",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen persoonsgegevens die een buitenlandse autoriteit kan opvragen.",
        "afvalredenTender": ""
      },
      {
        "id": "jurisdictie-2",
        "titel": "Blootstelling aan niet-EU-recht",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verklaart in bijlage E aan welke wetgeving van buiten de EER hij, zijn groep of zijn onderaannemers zijn onderworpen, en welke maatregelen hij daartegen heeft genomen.",
          "Leverancier vernieuwt de verklaring jaarlijks en bij elke wijziging."
        ],
        "toelichting": "Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-2. Eigen afleiding.",
          "feiten": "Op niveau 2 mogen afhankelijkheden van niet-EU-recht bestaan. De opdrachtgever moet ze wel kennen.",
          "afweging": "Een verklaring is licht en eerlijk. Een verbod op niet-EU-recht zou te zwaar zijn, want dat is pas het doel van niveau 3. Jaarlijkse vernieuwing houdt de verklaring actueel.",
          "conclusie": "De eis is proportioneel op niveau 2."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een niet-Europese overheid via haar eigen recht gegevens kan opeisen bij de leverancier.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-OS-05",
          "SVB-C-OS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een verklaring over niet-EU-recht niet nodig bij alleen openbare gegevens.",
        "afvalredenTender": "Valt af bij niveau 3 en 4; daar geldt de eis dat de leverancier in de EU is gevestigd."
      },
      {
        "id": "jurisdictie-3",
        "titel": "Zeggenschap en rechtsmacht",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier is gevestigd in de Europese Unie. De uiteindelijke zeggenschap over Leverancier ligt bij personen of ondernemingen in de Europese Unie.",
          "Leverancier is niet onderworpen aan wetgeving van buiten de Europese Unie op grond waarvan toegang tot de gegevens kan worden afgedwongen.",
          "Leverancier bevestigt dit in bijlage E en vernieuwt die verklaring jaarlijks en bij elke wijziging."
        ],
        "toelichting": "Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2. Eigen afleiding.",
          "feiten": "Bij bijzondere gegevens en kritieke processen moet een EU-partij de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht.",
          "afweging": "Een EU-vestiging alleen is niet genoeg. Een moederbedrijf buiten de EU kan toch toegang afdwingen. De eis is daardoor zwaar en beperkt de markt. Hij is nodig, want anders is de EU-locatie schijn.",
          "conclusie": "De eis is proportioneel op niveau 3 en 4."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een vreemde overheid via het recht van de leverancier, ook buiten de EER, toegang tot gegevens afdwingt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-OS-05",
          "SVB-A-OS-06",
          "SVB-C-OS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is een vestiging en zeggenschap binnen de EU niet vereist.",
        "afvalredenTender": "Valt af bij niveau 2; daar volstaat de verklaring over niet-EU-recht."
      },
      {
        "id": "zeggenschap",
        "titel": "Wijziging van zeggenschap",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt een voorgenomen wijziging van zeggenschap ten minste [INVULLEN: aantal] maanden vooraf.",
          "Komt de zeggenschap bij een partij buiten de Europese Unie te liggen, dan mag {{opdrachtgever}} de overeenkomst kosteloos ontbinden. Het exitplan in bijlage F is dan van toepassing."
        ],
        "toelichting": "Een overname kan het niveau van de dienst in één keer verlagen. De opdrachtgever moet dan weg kunnen.",
        "bron": "EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname). Eigen afleiding.",
          "feiten": "Een overname kan een leverancier van niveau 3 in een keer onder niet-EU-zeggenschap brengen.",
          "afweging": "Een melding vooraf en een recht op ontbinding laten de opdrachtgever weg kunnen, zonder dat hij schade lijdt. Dat is een gematigd middel. Het verbiedt de overname niet.",
          "conclusie": "De eis is proportioneel op niveau 3 en 4."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een niet-Europese eigenaar of moeder zeggenschap uitoefent over de dienst of de gegevens.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-OS-06",
          "SVB-B-OS-10",
          "SVB-C-OS-04",
          "SVB-C-OS-07",
          "SVB-B-TS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is een meldplicht bij overname niet in verhouding tot het risico.",
        "afvalredenTender": ""
      },
      {
        "id": "subverwerkers-1",
        "titel": "Subverwerkers en onderaannemers",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier schakelt alleen de subverwerkers in die in bijlage D staan.",
          "Leverancier meldt een wijziging ten minste [INVULLEN: aantal] dagen vooraf. {{opdrachtgever}} kan bezwaar maken.",
          "Leverancier legt subverwerkers dezelfde verplichtingen op en blijft volledig verantwoordelijk."
        ],
        "toelichting": "De AVG staat algemene toestemming met bezwaarrecht toe. Dat past bij lage impact.",
        "bron": "AVG art. 28 lid 2 en 4; ESB par. 2.7.6.3",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 28 lid 2 en 4 AVG (algemene toestemming met bezwaarrecht); ESB par. 2.7.6.3.",
          "feiten": "Het gaat om lage impact. De leverancier heeft vaak veel subverwerkers.",
          "afweging": "De wet staat algemene toestemming met bezwaarrecht toe. Toestemming per geval zou hier te zwaar zijn voor beide kanten.",
          "conclusie": "De eis is proportioneel op niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een onbekende onderaannemer ongemerkt met persoonsgegevens werkt.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 2 en 4",
        "afvalredenNiveau": "Onder niveau 1 is er geen subverwerker van persoonsgegevens.",
        "afvalredenTender": "Valt af bij niveau 2 en hoger; daar geldt de versie met onderaannemers en soevereiniteit."
      },
      {
        "id": "subverwerkers-2",
        "titel": "Subverwerkers en onderaannemers",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier schakelt alleen de subverwerkers en onderaannemers in die in bijlage D staan.",
          "Een nieuwe of andere subverwerker vereist vooraf schriftelijke toestemming van {{opdrachtgever}} per geval.",
          "Leverancier legt subverwerkers dezelfde verplichtingen op, waaronder de eisen aan plaats van verwerking en rechtsmacht, en blijft volledig verantwoordelijk."
        ],
        "toelichting": "De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt.",
        "bron": "AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Art. 28 lid 2 en 4 AVG; EU Cloud Sovereignty Framework, SOV-5. Toestemming per geval is eigen afleiding.",
          "feiten": "De keten bepaalt het werkelijke niveau. Een nieuwe subverwerker kan het niveau ongemerkt verlagen.",
          "afweging": "Toestemming per geval geeft de opdrachtgever controle. Het vertraagt de leverancier, maar het risico is hoger dan op niveau 1. De wet staat het toe: de opdrachtgever mag specifieke toestemming eisen.",
          "conclusie": "De eis is proportioneel op niveau 2, 3 en 4."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat onderaannemers dezelfde eisen niet naleven of buiten de EER gegevens verwerken.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03",
          "SVB-B-OS-05",
          "SVB-B-OS-09",
          "SVB-C-DS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 2 en 4",
        "afvalredenNiveau": "Onder niveau 2 geldt de lichtere variant met alleen subverwerkers.",
        "afvalredenTender": "Valt af bij niveau 1; daar geldt de lichtere variant."
      },
      {
        "id": "keten-3",
        "titel": "Inzicht in de keten",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert een overzicht van de softwareonderdelen en diensten van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst en de locatie van de gegevens.",
          "Leverancier werkt het overzicht bij elke wezenlijke wijziging bij."
        ],
        "toelichting": "GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien.",
        "bron": "GIBIT 2025 art. 25; EU Cloud Sovereignty Framework, SOV-5",
        "status": "gevonden (overzicht); afgeleid (niveau)",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 25 (Software Bill of Materials); SOV-5. Het niveau is eigen afleiding.",
          "feiten": "Op niveau 3 moet de opdrachtgever afhankelijkheden buiten de EU kunnen zien.",
          "afweging": "Een overzicht van onderdelen is werk, maar veel leveranciers hebben het al. Het is minder zwaar dan het verbod op afhankelijkheden van niveau 4.",
          "conclusie": "De eis is proportioneel op niveau 3."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de dienst steunt op een onderdeel waarvan de leverancier buiten Europees bereik valt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-OS-05",
          "SVB-B-OS-09",
          "SVB-A-TS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is een overzicht van softwareonderdelen en diensten van derden niet vereist.",
        "afvalredenTender": "Valt af bij niveau 4; daar geldt de zwaardere keteneis."
      },
      {
        "id": "keten-4",
        "titel": "Keten zonder kritieke afhankelijkheden buiten de EU",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert een overzicht van alle hardware, software en diensten van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst.",
          "De dienst heeft geen kritieke afhankelijkheden van partijen buiten de Europese Unie. Leverancier verklaart dit in bijlage E.",
          "De broncode van de dienst is open source, of is in bewaring gegeven (escrow) zodat {{opdrachtgever}} de dienst zelfstandig kan voortzetten."
        ],
        "toelichting": "Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar; vraag het alleen als het echt nodig is.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6. Eigen afleiding.",
          "feiten": "Het gaat om zeer kritieke gegevens. De hele keten, tot hardware, moet onder EU-zeggenschap staan.",
          "afweging": "Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar. Open source of escrow beschermt tegen uitval van de leverancier. De eis kan het aantal aanbieders tot bijna nul brengen. Vraag hem alleen als het echt nodig is.",
          "conclusie": "De eis is alleen proportioneel op niveau 4, en alleen met een duidelijke onderbouwing van het risico."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de volledige keten, tot en met onderleveranciers, onder niet-Europees recht valt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-C-OS-03",
          "SVB-C-OS-17",
          "SVB-C-DS-07",
          "SVB-B-OS-12"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 4 is een volledige ketenanalyse met kritieke afhankelijkheden niet in verhouding tot het risico.",
        "afvalredenTender": "Valt af bij niveau 1 tot en met 3."
      },
      {
        "id": "dataoverdracht",
        "titel": "Overdracht van gegevens",
        "hoofdstuk": "Exit",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier geeft {{opdrachtgever}} op elk moment kosteloos toegang tot de gegevens en levert op verzoek een kopie in een gangbaar, open bestandsformaat.",
          "Na het einde van de overeenkomst draagt Leverancier alle gegevens binnen [INVULLEN: termijn] kosteloos over."
        ],
        "toelichting": "Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos.",
        "bron": "ESB eis 12; GIBIT 2025 art. 22",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 22; ESB eis 12; Data Act hoofdstuk VI (alleen op naam gelezen).",
          "feiten": "Zonder eigen gegevens kan de opdrachtgever niet overstappen. Dat geldt ook bij openbare gegevens.",
          "afweging": "Kosteloze toegang en een open formaat zijn gewoon contractgebruik. Het artikel verbiedt de leverancier niets wat hij redelijk nodig heeft.",
          "conclusie": "De eis is proportioneel op elk niveau."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de opdrachtgever bij einde van de overeenkomst zijn gegevens niet of onbruikbaar terugkrijgt.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-06",
          "SVB-B-TS-09"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "exitplan-1",
        "titel": "Exitplan",
        "hoofdstuk": "Exit",
        "niveaus": [
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier heeft een exitplan (bijlage F) dat beschrijft hoe de dienstverlening doorgaat bij faillissement, overname of ontbinding van Leverancier of van een kritieke ketenpartner.",
          "Leverancier werkt bij het einde van de overeenkomst mee aan de overstap naar een andere leverancier of naar eigen beheer."
        ],
        "toelichting": "Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; Data Act hoofdstuk VI (alleen op naam)",
        "status": "gevonden",
        "motivering": {
          "grondslag": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026 (exitplan verplicht voor belangrijke clouddiensten); Data Act hoofdstuk VI (alleen op naam).",
          "feiten": "Bij niveau 1 en 2 spelen persoonsgegevens. Faillissement of overname van de leverancier kan de dienst stilzetten.",
          "afweging": "Een plan op papier is genoeg. Een jaarlijkse test is hier niet nodig. Ik heb de details van het rijksbeleid alleen als samenvatting gelezen.",
          "conclusie": "De eis is proportioneel op niveau 1 en 2."
        },
        "vorm": "pve",
        "verband": "Dekt het risico van afhankelijkheid van een leverancier zonder uitstapweg.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-01",
          "SVB-A-TS-04",
          "SVB-A-TS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is een exitplan niet nodig bij alleen openbare gegevens.",
        "afvalredenTender": "Valt af bij niveau 3 en 4; daar geldt het uitgebreide exitplan."
      },
      {
        "id": "exitplan-3",
        "titel": "Exitplan",
        "hoofdstuk": "Exit",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier heeft een exitplan (bijlage F) dat beschrijft hoe de dienstverlening doorgaat bij faillissement, overname of ontbinding van Leverancier of van een kritieke ketenpartner.",
          "Partijen testen het exitplan jaarlijks. Leverancier herstelt gebreken binnen [INVULLEN: termijn].",
          "Het exitplan maakt het mogelijk dat {{opdrachtgever}} de dienst binnen [INVULLEN: termijn] zelf of bij een andere leverancier in de Europese Unie voortzet."
        ],
        "toelichting": "Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4",
        "status": "gevonden (plan); afgeleid (test)",
        "motivering": {
          "grondslag": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; SOV-4. De jaarlijkse test is eigen afleiding.",
          "feiten": "Bij kritieke processen en zeer kritieke gegevens mag een overstap niet mislukken.",
          "afweging": "Een plan op papier is dan niet genoeg. Een test laat zien of overstappen echt kan. Het kost tijd van beide partijen, maar het risico van een mislukte overstap is groter.",
          "conclusie": "De eis is proportioneel op niveau 3 en 4."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat overstappen onmogelijk is door vendor lock-in of een leverancier die onder buitenlandse druk stopt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-TS-02",
          "SVB-B-TS-06",
          "SVB-C-TS-01",
          "SVB-C-TS-02",
          "SVB-C-TS-04"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 volstaat het eenvoudige exitplan.",
        "afvalredenTender": "Valt af bij niveau 1 en 2; daar geldt het eenvoudige exitplan."
      },
      {
        "id": "vernietiging",
        "titel": "Vernietiging van gegevens",
        "hoofdstuk": "Exit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Na de overdracht vernietigt Leverancier alle gegevens, ook in back-ups, binnen [INVULLEN: termijn] en bevestigt dit schriftelijk."
        ],
        "toelichting": "De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar.",
        "bron": "AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 28 lid 3 onder g AVG (teruggave of wissen); GIBIT 2025 art. 22.",
          "feiten": "Na het contract blijven gegevens bij de leverancier achter, ook in back-ups.",
          "afweging": "Wissen met een schriftelijke bevestiging volgt uit de wet en is licht. De termijn blijft open, zodat back-ups mee kunnen.",
          "conclusie": "De eis is proportioneel vanaf niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens na afloop bij de leverancier achterblijven.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3 onder g",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen persoonsgegevens die vernietigd moeten worden.",
        "afvalredenTender": ""
      },
      {
        "id": "prijs",
        "titel": "Prijs en facturering",
        "hoofdstuk": "Financieel en juridisch",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "De prijzen staan in het prijzenblad van de Inschrijving. Leverancier factureert [INVULLEN: moment en wijze]."
        ],
        "toelichting": "Vast onderdeel van elke overeenkomst.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 4 en 5",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Art. 4 en 5 Haagse conceptovereenkomst e-depot. Geen wettelijke eis.",
          "feiten": "Elke overeenkomst heeft prijs en facturering nodig.",
          "afweging": "Het artikel verwijst naar de Inschrijving en legt niets extra op.",
          "conclusie": "De eis is proportioneel op elk niveau."
        },
        "vorm": "contract",
        "verband": "Dekt het risico van onvoorziene kosten en prijsstijgingen tijdens de looptijd.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "aansprakelijkheid",
        "titel": "Aansprakelijkheid en verzekering",
        "hoofdstuk": "Financieel en juridisch",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Voor aansprakelijkheid gelden de algemene voorwaarden uit artikel \"Toepasselijke voorwaarden\", tenzij hier anders is bepaald: [INVULLEN: afwijking of \"geen\"].",
          "Leverancier is en blijft passend verzekerd en toont dit op verzoek aan."
        ],
        "toelichting": "GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens kan een hoger bedrag passen; dat is een keuze voor de jurist.",
        "bron": "GIBIT 2025 art. 17 en 18; ESB par. 3.6.1",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 17 en 18 (overige schade beperkt tot tweemaal de jaarvergoeding per gebeurtenis); ESB par. 3.6.1.",
          "feiten": "Bij gevoelige gegevens kan de schade veel groter zijn dan twee keer de jaarvergoeding.",
          "afweging": "De standaardgrens is een keuze van de voorwaarden. Een hogere grens bij gevoelige gegevens is denkbaar, maar kost de leverancier meer en maakt de prijs hoger. Dat oordeel laat ik aan de jurist. Het verzekeringsvereiste is gebruikelijk.",
          "conclusie": "De eis is proportioneel met de standaardgrens. Een hogere grens vraagt een eigen afweging."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat schade door een datalek of storing niet op de veroorzaker kan worden verhaald.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "beeindiging-0",
        "titel": "Opzegging en ontbinding",
        "hoofdstuk": "Financieel en juridisch",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel \"Toepasselijke voorwaarden\"."
        ],
        "toelichting": "Voor lage niveaus volstaan de standaardregels.",
        "bron": "GIBIT 2025 art. 27",
        "status": "gevonden",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 27.",
          "feiten": "Bij niveau 0 en 1 is de dienst niet de kern van een soevereiniteitsafspraak.",
          "afweging": "De standaardregels zijn genoeg. Extra ontbindingsgronden zouden de leverancier onnodig belasten.",
          "conclusie": "De eis is proportioneel op niveau 0 en 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een overeenkomst niet beeindigd kan worden bij wanprestatie.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Valt af bij niveau 2 en hoger; daar geldt de versie met het niveau als kern van het contract."
      },
      {
        "id": "beeindiging-2",
        "titel": "Opzegging en ontbinding",
        "hoofdstuk": "Financieel en juridisch",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel \"Toepasselijke voorwaarden\".",
          "{{opdrachtgever}} mag de overeenkomst daarnaast ontbinden als Leverancier een artikel uit het hoofdstuk Soevereiniteit of het artikel \"Plaats van verwerking\" niet nakomt, of als de verklaring in bijlage E onjuist blijkt."
        ],
        "toelichting": "De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen.",
        "bron": "GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (het niveau als kern van de opdracht). Eigen afleiding.",
          "feiten": "Vanaf niveau 2 is het niveau de reden voor het contract. Een onjuiste verklaring of een schending van de locatie-eis haalt die reden weg.",
          "afweging": "Zonder ontbindingsrecht heeft de opdrachtgever geen middel bij schending. De eis geldt alleen voor de kernartikelen, niet voor kleine fouten. Of dit in het gekozen kader werkt, is een vraag voor de jurist.",
          "conclusie": "De eis is proportioneel op niveau 2, 3 en 4."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de opdrachtgever niet kan stoppen bij een datalek, sanctie of wijziging van zeggenschap.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is het niveau nog niet de kern van het contract en volstaan de algemene voorwaarden.",
        "afvalredenTender": ""
      },
      {
        "id": "soc-continuiteit-zorg",
        "titel": "Continuïteit van zorg bij einde of overdracht",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Bij beëindiging van de overeenkomst blijft Leverancier de zorg of hulp voor lopende cliënten voortzetten tot een nieuwe aanbieder die heeft overgenomen, met een maximum van [INVULLEN: aantal] maanden.",
          "Leverancier draagt het cliëntdossier op verzoek van {{opdrachtgever}} of de nieuwe aanbieder over in een gangbaar formaat, voor zover de cliënt hiermee heeft ingestemd of een wettelijke grondslag bestaat."
        ],
        "toelichting": "Een cliënt mag niet zonder hulp vallen omdat een contract eindigt. De gemeente heeft een zorgplicht, dus de overdracht moet in het contract staan.",
        "bron": "Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wmo art. 6.1 en de precieze zorgplicht-artikelen.",
          "feiten": "Deze eis hoort bij 6 tendersoorten, zoals Maatwerkvoorzieningen Wmo, Jeugdhulp en Beschermd wonen en maatschappelijke opvang en 3 andere. Het gaat om gegevens zoals Wmo-dossier, Wijkteam-/sociaal-teamdossier, Jeugdhulpdossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 2 en 3. Een cliënt kan zonder hulp vallen als een aanbieder stopt of failliet gaat. De gemeente blijft dan verantwoordelijk. Het dossier moet mee kunnen naar de nieuwe aanbieder.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis kost de leverancier weinig extra werk en is nodig om de zorgplicht na te komen. Op niveau 0 speelt dit niet, want daar zijn geen cliëntgegevens. De maximumtermijn houdt de last beperkt. Op hogere niveaus is het dossier gevoeliger, maar de eis zelf blijft gelijk. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de gemeente de zorg niet mag laten stoppen."
        },
        "alsTender": [
          "soc-wmo",
          "soc-jeugd",
          "soc-beschermd",
          "soc-schuld",
          "soc-reintegratie",
          "soc-wmo-vervoer"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat zorg of hulp aan inwoners stokt als de leverancier uitvalt.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-01"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wmo 2015 art. 2.3.1 en 2.3.2; Jeugdwet art. 2.3",
        "afvalredenNiveau": "Onder niveau 1 is er geen cliëntenzorg om voort te zetten.",
        "afvalredenTender": "Alleen bij zorg en hulp aan cliënten (sociaal domein); anders is er geen zorgplicht."
      },
      {
        "id": "soc-bewaartermijn-dossier",
        "titel": "Bewaartermijn en vernietiging cliëntdossier",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier bewaart het dossier ten minste 20 jaar na de laatste wijziging, tenzij een andere wettelijke termijn geldt, en vernietigt het daarna aantoonbaar.",
          "Leverancier bewaart het dossier in een omgeving die voldoet aan het niveau uit artikel \"Voorwerp\"."
        ],
        "toelichting": "Hulpverleners moeten het dossier bewaren, ook als de overeenkomst eindigt. Dit bepaalt hoe lang de opslag en de exitregeling moeten werken.",
        "bron": "Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 6 tendersoorten, zoals Maatwerkvoorzieningen Wmo, Jeugdhulp en Beschermd wonen en maatschappelijke opvang en 3 andere. Het gaat om gegevens zoals Wmo-dossier, Wijkteam-/sociaal-teamdossier, Jeugdhulpdossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 3. Hulpverleners moeten dossiers lang bewaren. Als de overeenkomst eindigt, mag het dossier niet kwijtraken. Na de termijn moet het ook echt weg.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. Een vaste termijn van 20 jaar volgt uit de wet en is geen keuze van de gemeente. Daarom geldt de eis vanaf niveau 1, waar cliëntgegevens voorkomen. Het is geen zwaardere last dan de wet al oplegt. De eis voor aantoonbare vernietiging past bij de AVG. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen de wettelijke termijn overneemt."
        },
        "alsTender": [
          "soc-wmo",
          "soc-jeugd",
          "soc-beschermd",
          "soc-jgz",
          "soc-ggd",
          "soc-veilig-thuis"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat dossiers te vroeg worden vernietigd of onnodig lang bewaard worden.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-05"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Burgerlijk Wetboek art. 7:454 lid 3; AVG art. 5 lid 1 onder e",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen persoonlijke cliëntdossiers.",
        "afvalredenTender": "Alleen waar cliëntdossiers ontstaan; bij andere inkopen is er geen medisch of zorgdossier."
      },
      {
        "id": "soc-beroepsgeheim",
        "titel": "Beroepsgeheim en geheimhoudingsverklaring medewerkers",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier legt al zijn medewerkers en onderaannemers die met cliëntgegevens werken een geheimhoudingsplicht op die minstens zo ver gaat als het beroepsgeheim.",
          "Leverancier laat dit op verzoek zien met getekende verklaringen."
        ],
        "toelichting": "Hulpverleners hebben een wettelijk beroepsgeheim. Dat moet doorwerken naar de ICT-leverancier en andere ondersteuners.",
        "bron": "Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Maatwerkvoorzieningen Wmo, Jeugdhulp en Beschermd wonen en maatschappelijke opvang en 5 andere. Het gaat om gegevens zoals Wmo-dossier, Wijkteam-/sociaal-teamdossier, Jeugdhulpdossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 2 en 3. Medewerkers van de leverancier zien soms gegevens die onder het beroepsgeheim vallen. Een lek of onnodige inzage schaadt de cliënt direct.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. Een geheimhoudingsplicht is goedkoop voor de leverancier en een gangbare maatregel. De eis geldt vanaf niveau 1, omdat daar al cliëntgegevens staan. Het tonen van getekende verklaringen alleen op verzoek houdt de last laag. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij weinig kost en het wettelijke geheim beschermt."
        },
        "alsTender": [
          "soc-wmo",
          "soc-jeugd",
          "soc-beschermd",
          "soc-jgz",
          "soc-ggd",
          "soc-veilig-thuis",
          "soc-schuld",
          "soc-clientondersteuning"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat medewerkers van de leverancier het beroepsgeheim schenden.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen cliëntgegevens waarvoor beroepsgeheim geldt.",
        "afvalredenTender": "Alleen bij zorg en hulp; anders werkt niemand met beroepsgeheim."
      },
      {
        "id": "soc-istandaarden",
        "titel": "Berichtenverkeer volgens iStandaarden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt voor het berichtenverkeer met {{opdrachtgever}} de geldende iStandaarden (iWmo, iJw) in de door {{opdrachtgever}} aangegeven versie.",
          "Leverancier past binnen [INVULLEN: aantal] maanden een nieuwe versie van de standaard toe."
        ],
        "toelichting": "Gemeenten en aanbieders wisselen declaraties en toewijzingen uit via vaste berichtstandaarden. Zonder standaard is controle op rechtmatigheid niet mogelijk.",
        "bron": "iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wmo hoofdstuk 5 en de precieze iStandaarden-versie.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Maatwerkvoorzieningen Wmo, Jeugdhulp en Beschermd wonen en maatschappelijke opvang en 2 andere. Het gaat om gegevens zoals Wmo-dossier, Wijkteam-/sociaal-teamdossier, Jeugdhulpdossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 2 en 3. Zonder vaste berichtstandaard kan de gemeente declaraties en toewijzingen niet goed controleren. Handmatig werk geeft fouten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De standaarden zijn in de sector gewoon en brengen geen buitensporige kosten mee. De eis geldt vanaf niveau 1, waar het om gegevens van cliënten gaat. Eigen afleiding: de wet verplicht de standaard niet met naam in deze vorm; het is een keuze om rechtmatigheid te kunnen toetsen. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de sector de standaard al gebruikt en de gemeente haar controle nodig heeft."
        },
        "alsTender": [
          "soc-wmo",
          "soc-jeugd",
          "soc-beschermd",
          "soc-hulpmiddelen",
          "soc-wmo-vervoer"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens niet uitwisselbaar zijn met ketenpartners.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is er geen berichtenverkeer over Wmo of jeugdhulp.",
        "afvalredenTender": "Alleen bij Wmo en Jeugd; andere tendersoorten gebruiken deze standaarden niet."
      },
      {
        "id": "soc-rechtmatigheid",
        "titel": "Controle op rechtmatigheid en materiële controle",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "{{opdrachtgever}} mag achteraf controleren of de geleverde zorg of hulp past bij de toewijzing, ook met inzage in dossiers door een gerechtigde controleur.",
          "Bij onrechtmatige declaraties betaalt Leverancier het bedrag terug en vergoedt de controlekosten, naar de maatstaf van [INVULLEN: percentage]."
        ],
        "toelichting": "Gemeenten moeten kunnen aantonen dat uitgaven rechtmatig zijn. Dat vraagt om recht op controle in het contract.",
        "bron": "Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wmo art. 6.1 en Gemeentewet art. 213.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Maatwerkvoorzieningen Wmo, Jeugdhulp en Beschermd wonen en maatschappelijke opvang en 2 andere. Het gaat om gegevens zoals Wmo-dossier, Wijkteam-/sociaal-teamdossier, Jeugdhulpdossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 2 en 3. De gemeente moet kunnen laten zien dat zorggeld rechtmatig is besteed. Dat lukt alleen als zij achteraf mag controleren.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. Controle achteraf is de gewone manier om rechtmatigheid te toetsen. De eis geldt vanaf niveau 1. Inzage in dossiers gebeurt door een gerechtigde controleur, dus de privacy-inbreuk blijft beperkt. Eigen afleiding: de terugbetaling met controlekosten is een contractuele keuze, niet een wettelijke eis. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de controle beperkt en doelgericht blijft."
        },
        "alsTender": [
          "soc-wmo",
          "soc-jeugd",
          "soc-beschermd",
          "soc-hulpmiddelen",
          "soc-reintegratie"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat uitgaven niet controleerbaar zijn en rechtmatigheid wordt afgekeurd.",
        "letop": "geen",
        "svb": [
          "SVB-A-OS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is er geen toewijzing om achteraf te controleren.",
        "afvalredenTender": "Alleen bij zorg en hulp met toewijzing en declaratie."
      },
      {
        "id": "soc-geautomatiseerd-besluit",
        "titel": "Geen volledig geautomatiseerde besluiten over burgers",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert geen toepassing die zonder menselijke tussenkomst beslist over uitkeringen, hulp of handhaving.",
          "Bij risicomodellen en profilering legt Leverancier de werking uit, zodat {{opdrachtgever}} een besluit kan motiveren.",
          "Voor zulke toepassingen voert {{opdrachtgever}} vooraf een DPIA uit en Leverancier werkt daaraan mee."
        ],
        "toelichting": "De Toeslagenaffaire en SyRI laten zien wat er mis gaat met niet uit te leggen risicoscores. De AVG en de AI-verordening vragen menselijke tussenkomst en uitlegbaarheid.",
        "bron": "AVG art. 22 en 35; Verordening (EU) 2024/1689 (AI-verordening) art. 14 en 27; Awb art. 3:46",
        "status": "gevonden",
        "motivering": {
          "grondslag": "AVG art. 22 en 35; Verordening (EU) 2024/1689 (AI-verordening) art. 14 en 27; Awb art. 3:46. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Awb art. 3:46 en AI-verordening art. 27.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Handhaving en fraudeonderzoek sociaal domein, Belastingdienst, toeslagen en fraudesignalering en Re-integratie en arbeidsparticipatie en 2 andere. Het gaat om gegevens zoals Fraude- en handhavingsonderzoek sociaal domein, Suwinet-gegevens, Bijstandsdossier en Fiscale gegevens burgers. De tendersoorten hebben beschermingsniveau 2 en 3. Risicoscores kunnen burgers ten onrechte als fraudeur aanmerken. De Toeslagenaffaire laat zien hoe groot de schade is. Een besluit moet uit te leggen zijn.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2, omdat daar ook gevoelige gegevens worden gebruikt en besluiten kunnen volgen. Op lage niveaus is er geen besluitvorming over personen. De eis verbiedt niet alle automatisering, alleen besluiten zonder mens. Dat is de kern van de AVG. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen volledig automatische besluiten over personen uitsluit."
        },
        "alsTender": [
          "soc-fraude",
          "rijk-belasting",
          "soc-reintegratie",
          "ict-ai",
          "rijk-uitkeringen"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een systeem zonder menselijke toets een besluit over een inwoner neemt.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-07"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "AVG art. 22",
        "afvalredenNiveau": "Onder niveau 2 is er geen geautomatiseerd besluit met rechtsgevolg mogelijk bij openbare gegevens.",
        "afvalredenTender": "Alleen bij zorg, uitkeringen of handhaving waar besluiten over personen vallen."
      },
      {
        "id": "soc-schuld-gegevens",
        "titel": "Gegevensuitwisseling met schuldeisers",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier deelt gegevens met schuldeisers alleen voor zover de cliënt heeft ingestemd of een wettelijke grondslag bestaat.",
          "Leverancier registreert elke verstrekking in een logboek dat {{opdrachtgever}} kan inzien."
        ],
        "toelichting": "Bij schuldhulp gaat het om financiele gegevens van mensen in nood. Verstrekking aan derden moet beperkt en controleerbaar blijven.",
        "bron": "Wet gemeentelijke schuldhulpverlening art. 4 (inhoud schuldhulpverlening); AVG art. 6 en 7",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet gemeentelijke schuldhulpverlening art. 4 (inhoud schuldhulpverlening); AVG art. 6 en 7. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet gemeentelijke schuldhulpverlening art. 4.",
          "feiten": "Deze eis hoort bij 1 tendersoort, zoals Schuldhulpverlening. Het gaat om gegevens zoals Schuldhulpverleningsdossier en Invordering en kwijtschelding. De tendersoorten hebben beschermingsniveau 3. Bij schuldhulp gaat het om de financiën van mensen in nood. Delen met schuldeisers zonder grond kan de cliënt verder in de problemen brengen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2, omdat financiële gegevens van kwetsbare mensen bijzonder gevoelig zijn. Het logboek is een lichte maatregel. Eigen afleiding: de keuze voor een logboek volgt uit de verantwoordingsplicht van de AVG, niet uit de schuldhulpwet. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen beperkt en controleerbaar delen vraagt."
        },
        "alsTender": [
          "soc-schuld"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat schuldgegevens van inwoners onbevoegd worden gedeeld of misbruikt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "AVG art. 6 en 7; Wet gemeentelijke schuldhulpverlening art. 4",
        "afvalredenNiveau": "Onder niveau 2 is er geen uitwisseling met schuldeisers.",
        "afvalredenTender": "Alleen bij schuldhulpverlening."
      },
      {
        "id": "soc-vervoer-chauffeur",
        "titel": "Eisen aan chauffeurs en begeleiders in zorgvervoer",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Elke chauffeur en begeleider heeft een geldige Verklaring omtrent het gedrag (VOG) die niet ouder is dan [INVULLEN: aantal] maanden.",
          "Leverancier meldt een incident met een cliënt binnen 24 uur aan {{opdrachtgever}}."
        ],
        "toelichting": "Kwetsbare reizigers zijn afhankelijk van de chauffeur. De VOG is het standaard hulpmiddel om dit te toetsen.",
        "bron": "Wet justitiële en strafvorderlijke gegevens art. 28 (VOG); Wet personenvervoer 2000",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet justitiële en strafvorderlijke gegevens art. 28 (VOG); Wet personenvervoer 2000. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Wet personenvervoer 2000 (artikel niet genoemd).",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Leerlingenvervoer, Collectief vraagafhankelijk vervoer en Beschermd wonen en maatschappelijke opvang. Het gaat om gegevens zoals Leerlingenvervoer, Jeugdhulpdossier, Wmo-dossier en Beschermd wonen / maatschappelijke opvang. De tendersoorten hebben beschermingsniveau 2 en 3. Chauffeurs en begeleiders zijn alleen met kwetsbare reizigers, zoals kinderen en mensen met een beperking. Een onbetrouwbaar persoon kan veel schade doen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. Een VOG is een gangbaar en goedkoop middel. De eis geldt vanaf niveau 1, omdat daar al persoonsgegevens van reizigers staan. De termijn van de VOG is een invulveld, zodat de gemeente zelf kan wegen. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de VOG een standaardmiddel is voor werk met kwetsbare mensen."
        },
        "alsTender": [
          "soc-leerlingenvervoer",
          "soc-wmo-vervoer",
          "soc-beschermd"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat kwetsbare reizigers worden vervoerd door ongeschikte chauffeurs.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet justitiële en strafvorderlijke gegevens art. 28",
        "afvalredenNiveau": "Onder niveau 1 rijden er geen chauffeurs met cliënten.",
        "afvalredenTender": "Alleen bij vervoer van kwetsbare personen."
      },
      {
        "id": "ict-exit-data-act",
        "titel": "Overstappen naar een andere aanbieder",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier werkt mee aan overstap naar een andere aanbieder of eigen beheer en voert die uit binnen de wettelijke maximale termijn.",
          "Leverancier rekent voor het overstappen geen kosten die hoger zijn dan de werkelijke kosten, en vanaf 12 januari 2027 geen overstapkosten.",
          "Leverancier levert gegevens en digitale activa in een gangbaar, machineleesbaar formaat."
        ],
        "toelichting": "Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken.",
        "bron": "Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Software als dienst, Cloudhosting en Kantoorautomatisering en samenwerking en 5 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie en IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een klant kan vastzitten bij één aanbieder, zeker bij cloud. Overstappen kost dan veel tijd en geld. Dat geeft een afhankelijkheid.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 4. De eis geldt op alle niveaus, ook niveau 0, omdat lock-in bij elke clouddienst speelt. De Data Act geeft het recht al. Het contract werkt het alleen uit. Eigen afleiding: de datum 12 januari 2027 voor het verbod op overstapkosten komt uit de Data Act, maar is hier niet opnieuw gecontroleerd. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij het wettelijke recht uitwerkt."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-datacenter",
          "ict-bi",
          "ict-zaak",
          "ict-dms",
          "ict-ai"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat de opdrachtgever bij het overstappen naar een andere clouddienst wordt gehinderd (Data Act).",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-01",
          "SVB-B-TS-09",
          "SVB-A-TS-06"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Data Act art. 23 t/m 25",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij clouddiensten en andere dataverwerkingsdiensten waarvoor de Data Act geldt."
      },
      {
        "id": "ict-subverwerkers",
        "titel": "Subverwerkers en wijzigingen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt elke nieuwe subverwerker vooraf, ten minste [INVULLEN: aantal] dagen voor ingang.",
          "{{opdrachtgever}} kan bezwaar maken en de overeenkomst opzeggen als het bezwaar niet wordt weggenomen.",
          "Leverancier legt subverwerkers dezelfde verplichtingen op als in de verwerkersovereenkomst."
        ],
        "toelichting": "Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten.",
        "bron": "AVG art. 28 lid 2 en 4",
        "status": "gevonden",
        "motivering": {
          "grondslag": "AVG art. 28 lid 2 en 4. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Software als dienst, Cloudhosting en Kantoorautomatisering en samenwerking en 5 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie en IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een cloudleverancier schakelt vaak andere bedrijven in. De klant ziet dan niet meer wie bij de gegevens kan.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De AVG vraagt toestemming voor elke wijziging in de keten. De eis geldt vanaf niveau 1, waar persoonsgegevens voorkomen. Op niveau 0 gaat het niet om persoonsgegevens, dus geldt de AVG-plicht daar niet. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de AVG-regel voor de keten volgt."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-contact",
          "ict-bi",
          "ict-ai",
          "ict-soc",
          "inh-salaris"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een clouddienst ongemerkt onderaannemers gebruikt die persoonsgegevens zien.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03",
          "SVB-B-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 2 en 4",
        "afvalredenNiveau": "Onder niveau 1 is er geen subverwerker van persoonsgegevens.",
        "afvalredenTender": "Alleen bij diensten waarbij de leverancier zelf onderaannemers inzet."
      },
      {
        "id": "ict-beschikbaarheid",
        "titel": "Beschikbaarheid, herstel en servicecredits",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand, gemeten volgens bijlage \"Service levels\".",
          "Bij herstel na een storing geldt een hersteltijd van [INVULLEN: uren] en een herstelpunt van [INVULLEN: minuten].",
          "Bij onderschrijding betaalt Leverancier servicecredits volgens het schema in de bijlage."
        ],
        "toelichting": "Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar.",
        "bron": "GIBIT 2025 (service levels); NIS2-richtlijn (EU) 2022/2555 art. 21 lid 2 onder c (bedrijfscontinuïteit)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "GIBIT 2025 (service levels); NIS2-richtlijn (EU) 2022/2555 art. 21 lid 2 onder c (bedrijfscontinuïteit). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: GIBIT 2025 (artikel niet genoemd).",
          "feiten": "Deze eis hoort bij 9 tendersoorten, zoals Software als dienst, Cloudhosting en Zaaksysteem en workflow en 6 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie en IAM en logbestanden. De tendersoorten hebben beschermingsniveau 1, 2 en 3. Als de dienst uitvalt, ligt het werk stil. Zonder afgesproken hersteltijd is de leverancier moeilijk aan te spreken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1. Eigen afleiding: de hoogte van de service levels en credits is een keuze van de opdrachtgever. GIBIT en NIS2 noemen continuïteit, maar geen getallen. Daarom staan er invulvelden en geen vaste waarden. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de hoogte per dienst door de opdrachtgever wordt gekozen."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-zaak",
          "ict-dms",
          "ict-contact",
          "ict-web",
          "ict-netwerk",
          "ict-datacenter",
          "ict-integratie"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat een essentiele ICT-dienst uitvalt waar de NIS2-plicht op rust.",
        "letop": "alleen-nis2",
        "svb": [
          "SVB-A-TS-08",
          "SVB-A-TS-02"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "nis2",
          "voorwaardeTekst": "Alleen als de organisatie onder NIS2 (in Nederland de Cyberbeveiligingswet, in werking 15 augustus 2026) valt; NIS2 is een richtlijn en werkt via nationale wet."
        },
        "ondergrens": "NIS2-richtlijn art. 21 lid 2 onder c",
        "afvalredenNiveau": "Onder niveau 1 is hersteltijd bij verstoring niet van belang bij openbare gegevens.",
        "afvalredenTender": "Alleen bij ICT-diensten die continu draaien."
      },
      {
        "id": "ict-ai-toezicht",
        "titel": "Menselijk toezicht en transparantie bij AI",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert met elke AI-toepassing een gebruiksaanwijzing die beschrijft hoe menselijk toezicht wordt uitgeoefend, wat de beperkingen zijn en welke gegevens zijn gebruikt.",
          "Leverancier meldt een ernstig incident of een wezenlijke wijziging van het model binnen [INVULLEN: aantal] dagen.",
          "Voor hoog-risico toepassingen werkt Leverancier mee aan een beoordeling van de gevolgen voor grondrechten."
        ],
        "toelichting": "Overheden die AI inzetten hebben eigen verplichtingen, die alleen te vervullen zijn met medewerking van de leverancier.",
        "bron": "Verordening (EU) 2024/1689 (AI-verordening) art. 13, 14, 26 en 27",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Verordening (EU) 2024/1689 (AI-verordening) art. 13, 14, 26 en 27. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: AI-verordening art. 13, 14, 26 en 27 (toepassing per risicoklasse).",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals AI-toepassingen en taalmodellen, Handhaving en fraudeonderzoek sociaal domein en Belastingdienst, toeslagen en fraudesignalering en 1 andere. Het gaat om gegevens zoals Klantcontact/KCC, Woo-dossiers, E-mail en documentbeheer en Fraude- en handhavingsonderzoek sociaal domein. De tendersoorten hebben beschermingsniveau 2 en 3. Een AI-systeem kan verkeerde uitkomsten geven die een mens niet kan nalopen. De overheid moet kunnen uitleggen en ingrijpen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1, omdat AI ook bij lage gevoeligheid fouten kan maken. Een eis aan uitleg en toezicht kost de leverancier documentatie, geen grote ombouw. De AI-verordening verplicht gebruikers dit toch te doen. Zij kunnen dat alleen met medewerking van de leverancier. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de opdrachtgever haar wettelijke taak anders niet kan doen."
        },
        "alsTender": [
          "ict-ai",
          "soc-fraude",
          "rijk-belasting",
          "vei-camera"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een hoog-risico-AI-systeem zonder menselijk toezicht besluiten beinvloedt.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "hoog-risico-ai",
          "voorwaardeTekst": "Alleen bij een AI-toepassing met hoog risico in de zin van de AI-verordening."
        },
        "ondergrens": "AI-verordening art. 13, 14, 26 en 27",
        "afvalredenNiveau": "Onder niveau 1 is er geen AI-toepassing met risico voor personen.",
        "afvalredenTender": "Alleen bij inkoop met AI-toepassingen."
      },
      {
        "id": "ict-ai-geen-training",
        "titel": "Geen gebruik van onze gegevens om modellen te trainen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt prompts, uitvoer en gegevens van {{opdrachtgever}} niet om eigen of andermans modellen te trainen, te verbeteren of te evalueren.",
          "Leverancier bewaart prompts en uitvoer niet langer dan [INVULLEN: aantal] dagen en verwijdert ze daarna aantoonbaar."
        ],
        "toelichting": "Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel.",
        "bron": "AVG art. 5 lid 1 onder b en 28 lid 3 onder a",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "AVG art. 5 lid 1 onder b en 28 lid 3 onder a. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals AI-toepassingen en taalmodellen, Software als dienst en Kantoorautomatisering en samenwerking. Het gaat om gegevens zoals Klantcontact/KCC, Woo-dossiers, E-mail en documentbeheer en Financiele administratie. De tendersoorten hebben beschermingsniveau 2. Een leverancier kan invoer van de klant gebruiken om een model te trainen. Gegevens kunnen dan in andere uitkomsten terugkomen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1. Eigen afleiding: de AVG verbiedt hergebruik zonder opdracht van de verantwoordelijke, maar noemt training niet met name. De eis maakt dat duidelijk en kost de leverancier alleen het afzien van hergebruik. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen hergebruik uitsluit dat de AVG toch al beperkt."
        },
        "alsTender": [
          "ict-ai",
          "ict-saas",
          "ict-m365"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens van de opdrachtgever worden gebruikt om modellen van de leverancier te trainen.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-B-DS-07",
          "SVB-C-DS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 5 lid 1 onder b en 28 lid 3 onder a",
        "afvalredenNiveau": "Onder niveau 1 zijn er geen gegevens die voor training van modellen gevoelig zijn.",
        "afvalredenTender": "Alleen bij inkoop met AI of taalmodellen."
      },
      {
        "id": "ict-escrow",
        "titel": "Broncode-escrow en continuïteit",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier stort de broncode en documentatie bij een onafhankelijke escrow-agent en houdt die actueel bij elke nieuwe versie.",
          "Bij faillissement, beëindiging van de dienst of niet-nakoming mag {{opdrachtgever}} de broncode gebruiken om de dienst voort te zetten."
        ],
        "toelichting": "Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Den Haag conceptovereenkomst art. 16.",
          "feiten": "Deze eis hoort bij 6 tendersoorten, zoals Softwareontwikkeling op maat, Applicatiebeheer en onderhoud en Applicatie burgerzaken en 3 andere. Het gaat om gegevens zoals Financiele administratie, Personeelsdossier, Klantcontact/KCC en BRP-persoonslijst. De tendersoorten hebben beschermingsniveau 2 en 3. Als de leverancier failliet gaat of stopt, kan de dienst uitvallen. De klant kan dan niet verder zonder de broncode.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2, waar uitval echt schade geeft. Op lagere niveaus is een andere aanbieder snel te vinden. Een escrow kost geld, daarom past het niet bij elke inkoop. Eigen afleiding: het voorbeeld van Den Haag is een model, geen wet. De wet geeft alleen de algemene eis van redelijkheid en billijkheid. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen voor kritieke diensten geldt."
        },
        "alsTender": [
          "ict-maatwerk",
          "ict-beheer",
          "ict-burgerzaken",
          "ict-dms",
          "ict-zaak",
          "ict-integratie"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat maatwerksoftware onbruikbaar wordt als de leverancier stopt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-TS-06",
          "SVB-C-TS-04"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is broncode-escrow niet in verhouding tot het risico.",
        "afvalredenTender": "Alleen bij maatwerk of software waarvan de bedrijfsvoering afhangt."
      },
      {
        "id": "ict-open-standaarden",
        "titel": "Open standaarden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier ondersteunt de open standaarden van de pas-toe-of-leg-uit-lijst die voor deze dienst gelden en legt af te wijken uit.",
          "Koppelvlakken zijn gedocumenteerd en zonder extra licentiekosten te gebruiken."
        ],
        "toelichting": "Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel.",
        "bron": "Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Aanbestedingswet 2012 art. 2.76.",
          "feiten": "Deze eis hoort bij 7 tendersoorten, zoals Software als dienst, Zaaksysteem en workflow en Documentbeheer en e-depot en 4 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie en Klachten en bezwaarschriften. De tendersoorten hebben beschermingsniveau 1 en 2. Zonder open standaard zitten gegevens vast in één product. Dan is wisselen duur.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 4. De eis geldt op alle niveaus, omdat hij weinig kost en vooraf is te regelen. Eigen afleiding: de pas-toe-of-leg-uit-lijst is een beleidsregel. Het contract gebruikt haar als uitgangspunt, met de mogelijkheid om af te wijken met uitleg. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat afwijken met uitleg mag."
        },
        "alsTender": [
          "ict-saas",
          "ict-zaak",
          "ict-dms",
          "ict-integratie",
          "ict-web",
          "ict-gis",
          "ict-bi"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens vastzitten in een gesloten formaat.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-06",
          "SVB-B-TS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "aanbesteder",
          "voorwaardeTekst": "Bindt de aanbestedende dienst bij de aanbesteding, niet de leverancier in de overeenkomst."
        },
        "ondergrens": "Aanbestedingswet 2012 art. 2.76",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij ICT-inkoop waarvoor een open standaard op de pas-toe-of-leg-uit-lijst geldt."
      },
      {
        "id": "ict-toegankelijkheid",
        "titel": "Digitale toegankelijkheid",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "De dienst voldoet aan EN 301 549 (WCAG 2.1 niveau AA of hoger) voor zover de dienst voor burgers of medewerkers bestemd is.",
          "Leverancier levert een toegankelijkheidsverklaring en herstelt gebreken binnen [INVULLEN: aantal] dagen."
        ],
        "toelichting": "Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever.",
        "bron": "Besluit digitale toegankelijkheid overheid art. 2; Richtlijn (EU) 2016/2102",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Besluit digitale toegankelijkheid overheid art. 2; Richtlijn (EU) 2016/2102. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Website, intranet en contentbeheer, Software als dienst en Zaaksysteem en workflow en 2 andere. Het gaat om gegevens zoals Open data, Klantcontact/KCC, E-mail en documentbeheer en Financiele administratie. De tendersoorten hebben beschermingsniveau 1, 2 en 3. Mensen met een beperking kunnen een site of app niet gebruiken. De overheid moet die diensten voor iedereen toegankelijk maken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 4. De eis geldt op alle niveaus voor diensten die burgers of medewerkers gebruiken. Het is een wettelijke plicht van de opdrachtgever. De norm EN 301 549 is gangbaar bij leveranciers. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de wet de opdrachtgever dit al oplegt."
        },
        "alsTender": [
          "ict-web",
          "ict-saas",
          "ict-zaak",
          "ict-contact",
          "ict-burgerzaken"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat inwoners met een beperking de dienst niet kunnen gebruiken.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "digitale-dienst",
          "voorwaardeTekst": "Alleen voor digitale diensten en apps binnen het bereik van het Besluit digitale toegankelijkheid overheid."
        },
        "ondergrens": "Besluit digitale toegankelijkheid overheid art. 2",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij diensten die burgers of medewerkers zelf gebruiken."
      },
      {
        "id": "ict-pentest-kader",
        "titel": "Spelregels voor penetratietests",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier voert alleen tests uit binnen een schriftelijk afgesproken scope en periode en met toestemming van {{opdrachtgever}}.",
          "Leverancier meldt gevonden kwetsbaarheden direct en deelt ze niet met anderen. Alle verzamelde gegevens worden na afronding vernietigd.",
          "Medewerkers hebben een geheimhoudingsverklaring en waar nodig een VOG."
        ],
        "toelichting": "Een pentest geeft toegang tot gevoelige systemen. Duidelijke grenzen beschermen tegen schade en strafbaar handelen.",
        "bron": "Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: NIS2 art. 21 lid 2 onder f.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Penetratietests en beveiligingsaudits en Security Operations Center en logmonitoring. Het gaat om gegevens zoals IAM en logbestanden en E-mail en documentbeheer. De tendersoorten hebben beschermingsniveau 2 en 3. Een pentest geeft toegang tot echte systemen. Zonder grenzen kan er schade zijn, of een strafbaar feit.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1. Duidelijke afspraken over scope en toestemming kosten weinig. Eigen afleiding: de wetsverwijzingen laten zien waarom de grenzen nodig zijn. Ze schrijven geen vorm van contract voor. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij beide partijen beschermt tegen schade en strafbaarheid."
        },
        "alsTender": [
          "ict-pentest",
          "ict-soc"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een pentest buiten afspraken om schade of datalekken veroorzaakt.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-06"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wetboek van Strafrecht art. 138ab",
        "afvalredenNiveau": "Onder niveau 1 is een regeling voor penetratietests niet nodig bij openbare gegevens.",
        "afvalredenTender": "Alleen waar de leverancier of een derde beveiligingstests uitvoert."
      },
      {
        "id": "ict-soc-meldplicht",
        "titel": "Melden van incidenten en datalekken",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt een beveiligingsincident met gevolgen voor de dienst of de gegevens binnen 24 uur na ontdekking aan {{opdrachtgever}}.",
          "Leverancier levert alle gegevens die nodig zijn voor de melding aan de toezichthouder binnen 72 uur."
        ],
        "toelichting": "De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft.",
        "bron": "AVG art. 33 lid 2; NIS2-richtlijn art. 23",
        "status": "gevonden",
        "motivering": {
          "grondslag": "AVG art. 33 lid 2; NIS2-richtlijn art. 23. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: NIS2 art. 23 (toepassing op de opdrachtgever).",
          "feiten": "Deze eis hoort bij 9 tendersoorten, zoals Security Operations Center en logmonitoring, Software als dienst en Cloudhosting en 6 andere. Het gaat om gegevens zoals IAM en logbestanden, E-mail en documentbeheer, Klantcontact/KCC en Financiele administratie. De tendersoorten hebben beschermingsniveau 2 en 3. Bij een datalek loopt een termijn voor de opdrachtgever. Die kan alleen melden als de leverancier snel informeert.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1, waar persoonsgegevens voorkomen. De AVG verplicht de verwerker om direct te melden. De termijn voor de leverancier is een invulveld. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de opdrachtgever haar eigen meldplicht anders niet kan halen."
        },
        "alsTender": [
          "ict-soc",
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-datacenter",
          "ict-werkplek",
          "ict-iam",
          "ws-scada",
          "rijk-rws-ot"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat een aanval op de leverancier pas laat bij de opdrachtgever bekend wordt.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-OS-02",
          "SVB-A-OS-09",
          "SVB-C-OS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 33 lid 2",
        "afvalredenNiveau": "Onder niveau 1 is er geen incident met gevolgen voor gegevens of dienst dat gemeld moet worden.",
        "afvalredenTender": "Alleen bij ICT-diensten met gegevens of een netwerk van de opdrachtgever."
      },
      {
        "id": "ict-iot-wifi",
        "titel": "Sensoren en tracking in de openbare ruimte",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verzamelt geen gegevens die tot personen te herleiden zijn, tenzij {{opdrachtgever}} dat schriftelijk heeft vastgelegd en een DPIA is uitgevoerd.",
          "Leverancier anonimiseert gegevens bij de bron of zo snel mogelijk daarna en maakt de werking op verzoek inzichtelijk.",
          "Bewaartermijn van niet-geanonimiseerde gegevens is maximaal [INVULLEN: aantal] dagen."
        ],
        "toelichting": "Wifi- en sensortracking kan mensen volgen zonder dat zij het weten. De toezichthouder stelt strenge voorwaarden.",
        "bron": "Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c en 35",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c en 35. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Telecommunicatiewet art. 11.7a.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Sensornetwerken en smart city, Verkeersmanagement en verkeersregelinstallaties en Peilbeheer en sensoren en 2 andere. Het gaat om gegevens zoals Wifi-/sensor-tracking openbare ruimte, Cameratoezicht, Meldingen openbare ruimte en Parkeervergunningen en kentekens. De tendersoorten hebben beschermingsniveau 2 en 3. Sensoren en wifi-tracking kunnen mensen volgen zonder dat ze het weten. Dat raakt de privacy in de openbare ruimte.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2, omdat daar gegevens over personen kunnen voorkomen. Op lage niveaus gaat het om anonieme data. De eis vraagt dataminimalisatie en een DPIA. Dat zijn gangbare stappen. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de burger niet kan kiezen en de toezichthouder strenge regels stelt."
        },
        "alsTender": [
          "ict-iot",
          "fys-verkeer",
          "ws-peilbeheer",
          "vei-camera",
          "vei-anpr"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat sensoren of wifi-tracking personen volgen zonder passende beveiliging.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c",
        "afvalredenNiveau": "Onder niveau 2 zijn er geen herleidbare gegevens van sensoren.",
        "afvalredenTender": "Alleen bij sensoren, wifi-tracking en IoT in de openbare ruimte."
      },
      {
        "id": "ict-datakwaliteit-terugmelden",
        "titel": "Gegevens uit basisregistraties gebruiken en terugmelden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt gegevens uit basisregistraties uit de authentieke bron en maakt geen eigen kopie die kan afwijken.",
          "Leverancier ondersteunt het terugmelden van afwijkingen aan de bronhouder."
        ],
        "toelichting": "Overheden moeten uitgaan van de officiële gegevens en fouten terugmelden. Een eigen afwijkende kopie leidt tot discussie.",
        "bron": "Wet hergebruik van overheidsinformatie art. 3; Stelselcatalogus basisregistraties",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet hergebruik van overheidsinformatie art. 3; Stelselcatalogus basisregistraties. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet hergebruik art. 3 en Stelselcatalogus.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Geo-informatiesysteem en kaartviewers, Applicatie burgerzaken en Integratieplatform en koppelingen en 2 andere. Het gaat om gegevens zoals BAG, BGT / BRT / BRK-kadaster, Kadaster / BRK en Open data. De tendersoorten hebben beschermingsniveau 1, 2 en 3. Een eigen kopie van basisregistratiegegevens kan afwijken van de officiële bron. Dat geeft discussie en fouten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 2. De eis geldt op niveau 1 en 2. Op hogere niveaus gelden strengere eisen aan de eigen kopie, die elders in het contract staan. Eigen afleiding: de bron noemt alleen hergebruik. De plicht om terug te melden komt uit de basisregistratie-afspraken. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat terugmelden weinig werk is en de kwaliteit verbetert."
        },
        "alsTender": [
          "ict-gis",
          "ict-burgerzaken",
          "ict-integratie",
          "fys-woz",
          "ws-belasting"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat fouten in basisgegevens niet worden teruggemeld aan de bron.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet hergebruik van overheidsinformatie art. 3",
        "afvalredenNiveau": "Onder niveau 1 is er geen gebruik van basisregistraties dat terugmelding vraagt.",
        "afvalredenTender": "Alleen waar basisregistraties worden gebruikt."
      },
      {
        "id": "ict-leverancier-supply",
        "titel": "Productzekerheid en kwetsbaarhedenbeheer",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert beveiligingsupdates gedurende de hele levensduur van de dienst en meldt kwetsbaarheden met een ernstige score binnen [INVULLEN: aantal] dagen met een oplossing.",
          "Leverancier laat op verzoek een lijst van gebruikte componenten (SBOM) zien."
        ],
        "toelichting": "Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk.",
        "bron": "NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: NIS2 art. 21 lid 2 onder d en e.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Softwareontwikkeling op maat, Applicatiebeheer en onderhoud en Werkplekken en eindgebruikersapparatuur en 2 andere. Het gaat om gegevens zoals Financiele administratie, Personeelsdossier, Klantcontact/KCC en IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2. Een kwetsbaar onderdeel in de keten kan veel klanten raken. Zonder lijst van onderdelen weet de klant niet of hij geraakt wordt.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1. Een lijst van onderdelen en een termijn voor patches zijn gangbaar bij moderne leveranciers. Eigen afleiding: NIS2 noemt de toeleveringsketen, maar geeft geen vorm. De lijst van componenten is een keuze om dit uit te voeren. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij algemeen gebruikelijk en goed uitvoerbaar is."
        },
        "alsTender": [
          "ict-maatwerk",
          "ict-beheer",
          "ict-werkplek",
          "ict-iot",
          "ict-saas"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een aanval via de leveranciersketen de opdrachtgever bereikt.",
        "letop": "alleen-nis2",
        "svb": [
          "SVB-B-TS-04",
          "SVB-B-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "nis2",
          "voorwaardeTekst": "Alleen als de organisatie onder NIS2 (in Nederland de Cyberbeveiligingswet, in werking 15 augustus 2026) valt; NIS2 is een richtlijn en werkt via nationale wet."
        },
        "ondergrens": "NIS2-richtlijn art. 21 lid 2 onder d en e",
        "afvalredenNiveau": "Onder niveau 1 is beheer van kwetsbaarheden niet nodig bij openbare gegevens.",
        "afvalredenTender": "Alleen bij producten en diensten met software die updates nodig heeft."
      },
      {
        "id": "arch-bewaren-vernietigen",
        "titel": "Bewaren, vernietigen en overbrengen van archiefbescheiden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier bewaart archiefbescheiden volgens de selectielijst van {{opdrachtgever}} en vernietigt ze alleen op schriftelijke opdracht.",
          "Leverancier kan bescheiden op verzoek in een duurzaam formaat overbrengen naar de archiefbewaarplaats."
        ],
        "toelichting": "Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat.",
        "bron": "Archiefwet 1995 art. 3 en 12",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Archiefwet 1995 art. 3 en 12. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 6 tendersoorten, zoals Documentbeheer en e-depot, Zaaksysteem en workflow en Software als dienst en 3 andere. Het gaat om gegevens zoals Archief en e-depot, E-mail en documentbeheer, Woo-dossiers en Klachten en bezwaarschriften. De tendersoorten hebben beschermingsniveau 2 en 3. Een overheid moet haar archief goed, geordend en toegankelijk bewaren. In de cloud kan dat misgaan als er niets is afgesproken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 4. De eis geldt op alle niveaus, want ook bij lage gevoeligheid zijn overheidsstukken archiefbescheiden. De wet is niet afhankelijk van het niveau. De eis volgt de wet en voegt weinig toe. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij een wettelijke plicht overneemt."
        },
        "alsTender": [
          "ict-dms",
          "ict-zaak",
          "ict-saas",
          "fac-print",
          "ict-m365",
          "rijk-kamerstukken"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat archiefstukken in strijd met de Archiefwet worden bewaard of vernietigd.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-05"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Archiefwet 1995 art. 3 en 12",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inkopen die archiefbescheiden van de overheid verwerken."
      },
      {
        "id": "woo-publicatie",
        "titel": "Ondersteuning van actieve en passieve openbaarmaking",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier ondersteunt zoeken, selecteren en exporteren van documenten voor Woo-verzoeken en voor actieve openbaarmaking.",
          "Het systeem legt metadata vast zodat documenten met de wettelijke uitzonderingen te lakken zijn."
        ],
        "toelichting": "Overheden moeten besluiten en documenten openbaar maken. Het systeem moet dat in redelijke tijd mogelijk maken.",
        "bron": "Wet open overheid art. 2.1, 3.1 en 5.1",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet open overheid art. 2.1, 3.1 en 5.1. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Woo art. 3.1 en 5.1 (inhoud niet opnieuw gelezen).",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Documentbeheer en e-depot, Zaaksysteem en workflow en Kantoorautomatisering en samenwerking en 2 andere. Het gaat om gegevens zoals Archief en e-depot, E-mail en documentbeheer, Woo-dossiers en Klachten en bezwaarschriften. De tendersoorten hebben beschermingsniveau 2. Een overheid moet informatie openbaar maken en Woo-verzoeken beantwoorden. Een systeem dat dat niet ondersteunt, kost veel handwerk.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 4. De eis geldt op alle niveaus, omdat de Woo overal geldt. Het is een functionele eis, geen beveiligingseis. De eis vraagt alleen dat het systeem de taak mogelijk maakt. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de wettelijke taak ondersteunt zonder extra eisen aan beveiliging."
        },
        "alsTender": [
          "ict-dms",
          "ict-zaak",
          "ict-m365",
          "inh-juridisch",
          "ict-ai"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat informatie niet kan worden gepubliceerd of verstrekt op grond van de Woo.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet open overheid art. 2.1, 3.1 en 5.1",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij systemen waarin overheidsinformatie staat die onder de Woo valt."
      },
      {
        "id": "open-data-hergebruik",
        "titel": "Hergebruik en open data",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Gegevens die niet persoonlijk of vertrouwelijk zijn, publiceert Leverancier of {{opdrachtgever}} als open data in een machineleesbaar formaat.",
          "Leverancier legt geen beperkingen op die hergebruik door derden verhinderen."
        ],
        "toelichting": "Open data verhoogt de transparantie. De wet verplicht overheden hergebruik mogelijk te maken.",
        "bron": "Wet hergebruik van overheidsinformatie art. 3; Richtlijn (EU) 2019/1024 art. 5",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet hergebruik van overheidsinformatie art. 3; Richtlijn (EU) 2019/1024 art. 5. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 6 tendersoorten, zoals Website, intranet en contentbeheer, Geo-informatiesysteem en kaartviewers en Data-, analyse- en BI-platform en 3 andere. Het gaat om gegevens zoals Open data, Klantcontact/KCC, BAG en BGT / BRT / BRK-kadaster. De tendersoorten hebben beschermingsniveau 0, 1 en 2. Overheidsdata moet hergebruikt kunnen worden. Als het systeem dat niet toelaat, werkt de wet niet.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt alleen op niveau 0 en 1. Op hogere niveaus gaat het niet om open gegevens. Het is een lichte eis zonder extra kosten. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen bij openbare gegevens geldt."
        },
        "alsTender": [
          "ict-web",
          "ict-gis",
          "ict-bi",
          "inh-onderzoek",
          "prov-ov",
          "fac-drukwerk"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat openbare data niet voor hergebruik beschikbaar komt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet hergebruik van overheidsinformatie art. 3",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inkopen met openbare gegevens; vanaf niveau 2 is open data niet aan de orde."
      },
      {
        "id": "klacht-bezwaar-doorgeven",
        "titel": "Medewerking bij klachten en bezwaren",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert binnen [INVULLEN: aantal] werkdagen alle gegevens die {{opdrachtgever}} nodig heeft om een klacht of bezwaar af te handelen.",
          "Leverancier geeft klachten van burgers door aan {{opdrachtgever}} binnen 2 werkdagen."
        ],
        "toelichting": "Burgers hebben recht op een klachtprocedure. Als een leverancier een publieke taak uitvoert, moet hij meewerken.",
        "bron": "Algemene wet bestuursrecht art. 7:1 en 9:1",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Algemene wet bestuursrecht art. 7:1 en 9:1. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Telefonie en contactcentrumplatform, Maatwerkvoorzieningen Wmo en Parkeerbeheer en parkeerhandhaving en 2 andere. Het gaat om gegevens zoals Klantcontact/KCC, Klachten en bezwaarschriften, Wmo-dossier en Wijkteam-/sociaal-teamdossier. De tendersoorten hebben beschermingsniveau 1, 2 en 3. Een burger kan klagen over de leverancier die een taak voor de gemeente doet. Zonder medewerking blijft de klacht liggen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 3. De eis geldt op niveau 1 tot en met 3. Op niveau 4 speelt een eigen regime, bijvoorbeeld geheime informatie. De eis vraagt alleen om medewerking en doorgeven, dat is licht. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de burger recht heeft op een behandeling van zijn klacht."
        },
        "alsTender": [
          "ict-contact",
          "soc-wmo",
          "fys-parkeren",
          "fys-vergunningen",
          "fys-onderhoud-openbare-ruimte"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat klachten of bezwaren van inwoners niet bij de opdrachtgever aankomen.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Algemene wet bestuursrecht art. 7:1 en 9:1",
        "afvalredenNiveau": "Onder niveau 1 is er geen klacht of bezwaar over persoonsgegevens te verwachten.",
        "afvalredenTender": "Alleen bij diensten die bezwaar en klachten raken."
      },
      {
        "id": "basisregistratie-bsn",
        "titel": "Gebruik van het burgerservicenummer",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt het BSN alleen voor taken waarvoor een wettelijke grondslag bestaat en slaat het niet op in logbestanden of foutmeldingen.",
          "Leverancier voorkomt dat het BSN buiten de EER wordt verwerkt."
        ],
        "toelichting": "Het BSN is een sleutel tot veel dossiers. Misbruik of lekken heeft grote gevolgen voor mensen.",
        "bron": "Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 7 tendersoorten, zoals Applicatie burgerzaken, Identiteits- en toegangsbeheer en Re-integratie en arbeidsparticipatie en 4 andere. Het gaat om gegevens zoals BRP-persoonslijst, Reisdocumenten- en rijbewijsaanvragen, Burgerlijke stand en Verstrekkingsbeperking / geheim adres BRP. De tendersoorten hebben beschermingsniveau 2 en 3. Het BSN opent de deur naar veel dossiers. Misbruik of een lek heeft grote gevolgen voor mensen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2. Op lagere niveaus komt het BSN niet voor. De wet beperkt het gebruik al, dus de eis voegt weinig toe. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de wettelijke beperking van het BSN volgt."
        },
        "alsTender": [
          "ict-burgerzaken",
          "ict-iam",
          "soc-reintegratie",
          "rijk-logius",
          "rijk-onderwijs",
          "inh-salaris",
          "soc-kinderopvang"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat BSN buiten wettelijk toegestane doelen wordt gebruikt, wat identiteitsfraude mogelijk maakt.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-04"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet algemene bepalingen burgerservicenummer art. 10",
        "afvalredenNiveau": "Onder niveau 2 is er geen BSN in de gegevens.",
        "afvalredenTender": "Alleen waar het BSN wordt verwerkt."
      },
      {
        "id": "brp-verstrekkingsbeperking",
        "titel": "Geheim adres en verstrekkingsbeperking",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier past een verstrekkingsbeperking op persoonsgegevens toe zodat een beschermd adres niet zichtbaar is voor onbevoegden.",
          "Leverancier test dit bij elke wijziging en legt elke raadpleging van zulke gegevens vast."
        ],
        "toelichting": "Een lek van een geheim adres kan levensgevaarlijk zijn, bijvoorbeeld voor slachtoffers van huiselijk geweld.",
        "bron": "Wet basisregistratie personen art. 2.41",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet basisregistratie personen art. 2.41. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet BRP art. 2.41.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Applicatie burgerzaken, Advies- en meldpunt huiselijk geweld en kindermishandeling en Persoonsgerichte aanpak en zorg- en veiligheidshuis en 1 andere. Het gaat om gegevens zoals BRP-persoonslijst, Reisdocumenten- en rijbewijsaanvragen, Burgerlijke stand en Verstrekkingsbeperking / geheim adres BRP. De tendersoorten hebben beschermingsniveau 3. Een lek van een geheim adres kan levensgevaarlijk zijn, bijvoorbeeld voor slachtoffers van huiselijk geweld.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3, waar zulke gegevens voorkomen. Eigen afleiding: de bron noemt één artikel. De uitwerking tot concrete eisen, zoals aparte autorisatie en logging, is onze keuze om de wet uit te voeren. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat het risico voor leven en veiligheid hoog is."
        },
        "alsTender": [
          "ict-burgerzaken",
          "soc-veilig-thuis",
          "vei-persoonsgericht",
          "rijk-reisdocumenten"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een inwoner met een verstrekkingsbeperking wordt gelokaliseerd, met gevaar voor leven.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-05"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet basisregistratie personen art. 2.41",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen beschermde adressen in de gegevens.",
        "afvalredenTender": "Alleen bij BRP en burgerzaken."
      },
      {
        "id": "reisdocument-biometrie",
        "titel": "Biometrische gegevens bij reisdocumenten",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier bewaart vingerafdrukken en gezichtsopnamen uit aanvragen niet langer dan voor de uitgifte nodig is en gebruikt ze nergens anders voor.",
          "Leverancier voert de verwerking uit zoals de wet voorschrijft en laat dit op verzoek zien."
        ],
        "toelichting": "De wet verbiedt het aanleggen van centrale bestanden met vingerafdrukken. Dit werkt door in elk contract rond reisdocumenten.",
        "bron": "Paspoortwet art. 4b",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Paspoortwet art. 4b. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Applicatie burgerzaken en Productie en uitgifte van reisdocumenten. Het gaat om gegevens zoals BRP-persoonslijst, Reisdocumenten- en rijbewijsaanvragen, Burgerlijke stand en Verstrekkingsbeperking / geheim adres BRP. De tendersoorten hebben beschermingsniveau 3. Vingerafdrukken uit reisdocumenten mogen niet in een centraal bestand komen. Een leverancier kan dat per ongeluk wel doen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3, waar reisdocumenten worden verwerkt. De eis legt niets extra op. Hij herhaalt het wettelijke verbod in het contract. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen het wettelijke verbod herhaalt."
        },
        "alsTender": [
          "ict-burgerzaken",
          "rijk-reisdocumenten"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat biometrische gegevens uit reisdocumenten worden misbruikt voor identiteitsfraude.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Paspoortwet art. 4b",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen biometrische gegevens.",
        "afvalredenTender": "Alleen bij reisdocumenten en rijbewijzen."
      },
      {
        "id": "cam-gemeentewet",
        "titel": "Grondslag, bewaartermijn en inzage cameratoezicht",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier bewaart beelden niet langer dan de termijn in het besluit van de gemeenteraad en vernietigt ze daarna aantoonbaar.",
          "Leverancier geeft alleen toegang aan personen die {{opdrachtgever}} heeft aangewezen en logt elke raadpleging.",
          "Bij verzoek om inzage door een betrokkene werkt Leverancier mee binnen de wettelijke termijn."
        ],
        "toelichting": "Een gemeente mag alleen camera's inzetten met een raadsbesluit. Het contract moet de grenzen daarvan overnemen.",
        "bron": "Gemeentewet art. 151c; AVG art. 15 en 17",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Gemeentewet art. 151c; AVG art. 15 en 17. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Gemeentewet art. 151c.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Cameratoezicht openbare ruimte, Bewaking, receptie en toegangscontrole gebouwen en Parkeerbeheer en parkeerhandhaving en 1 andere. Het gaat om gegevens zoals Cameratoezicht, IAM en logbestanden, Parkeervergunningen en kentekens en RDW kentekenregister. De tendersoorten hebben beschermingsniveau 2 en 3. Camera's in de openbare ruimte maken beelden van veel mensen. Zonder duidelijke grondslag en bewaartermijn is dit onrechtmatig.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Cameratoezicht heeft een raadsbesluit nodig en het contract moet de grenzen daarvan volgen. De eis vraagt geen extra boven de wet. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de grenzen van het raadsbesluit overneemt."
        },
        "alsTender": [
          "vei-camera",
          "fac-beveiliging",
          "fys-parkeren",
          "vei-anpr"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat cameratoezicht buiten de wettelijke grondslag wordt ingezet.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Gemeentewet art. 151c",
        "afvalredenNiveau": "Onder niveau 3 is cameratoezicht niet aan de orde.",
        "afvalredenTender": "Alleen bij cameratoezicht in de openbare ruimte."
      },
      {
        "id": "boa-bevoegdheden",
        "titel": "Bevoegdheden en verantwoording BOA-uitrusting",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert alleen apparatuur en software voor opsporingsambtenaren die zijn aangewezen of beëdigd.",
          "Opnamen van bodycams worden versleuteld opgeslagen en alleen op last van {{opdrachtgever}} bekeken."
        ],
        "toelichting": "Een BOA mag alleen binnen zijn aanwijzing optreden. Bodycams leveren zeer gevoelige beelden op.",
        "bron": "Wetboek van Strafvordering art. 142; AVG art. 9 en 10",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wetboek van Strafvordering art. 142; AVG art. 9 en 10. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wetboek van Strafvordering art. 142.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Handhavingssysteem en BOA-uitrusting en Parkeerbeheer en parkeerhandhaving. Het gaat om gegevens zoals BOA-registraties en handhavingsbonnen, APV-handhaving en vergunningen, Parkeervergunningen en kentekens en Cameratoezicht. De tendersoorten hebben beschermingsniveau 2 en 3. Een BOA mag alleen binnen zijn aanwijzing optreden. Bodycams en handhavingsgegevens zijn gevoelig en kunnen strafrechtelijke gegevens bevatten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Eigen afleiding: de verwijzing naar art. 142 Sv geeft de BOA-bevoegdheid. De eisen aan opslag en toegang van beelden volgen uit de AVG en zijn onze uitwerking. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat het om gevoelige beelden en strafrechtelijke gegevens gaat."
        },
        "alsTender": [
          "vei-boa",
          "fys-parkeren"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een BOA buiten zijn bevoegdheid gegevens verwerkt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wetboek van Strafvordering art. 142",
        "afvalredenNiveau": "Onder niveau 3 is er geen opsporingsapparatuur.",
        "afvalredenTender": "Alleen bij BOA-uitrusting en handhaving."
      },
      {
        "id": "politiegegevens-verwerker",
        "titel": "Verwerking van politiegegevens",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt politiegegevens alleen voor het doel waarvoor ze zijn verstrekt en alleen op schriftelijke instructie.",
          "Medewerkers met toegang hebben een screening of VOG die past bij de gevoeligheid."
        ],
        "toelichting": "Politiegegevens vallen niet onder de AVG maar onder een eigen, strengere wet.",
        "bron": "Wet politiegegevens art. 3 en 14",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet politiegegevens art. 3 en 14. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet politiegegevens art. 3 en 14.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Persoonsgerichte aanpak en zorg- en veiligheidshuis, Justitieketen-ICT en Crisisbeheersing en meldkamersystemen en 1 andere. Het gaat om gegevens zoals Persoonsgerichte aanpak / zorg- en veiligheidshuis, Radicalisering/religieuze informatie, OM-zaaksysteem en strafdossiers en Gevangeniswezen. De tendersoorten hebben beschermingsniveau 3. Politiegegevens vallen onder een eigen, strengere wet. Een verwerker mag ze alleen onder strikte voorwaarden verwerken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Eigen afleiding: of de Wet politiegegevens op de opdrachtgever van toepassing is, hangt af van de taak. De eis moet dus per inkoop worden getoetst. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de wet voor deze gegevens strengere regels stelt."
        },
        "alsTender": [
          "vei-persoonsgericht",
          "rijk-justitie",
          "vei-crisis",
          "vei-boa"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat politiegegevens buiten de Wet politiegegevens worden gebruikt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet politiegegevens art. 3 en 14",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen politiegegevens.",
        "afvalredenTender": "Alleen bij verwerking van politiegegevens."
      },
      {
        "id": "bibob-geheimhouding",
        "titel": "Vertrouwelijk omgaan met Bibob-adviezen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt gegevens uit Bibob-onderzoeken alleen voor de taak waarvoor ze zijn verstrekt.",
          "Leverancier verstrekt ze niet aan derden en bewaart ze apart van andere dossiers."
        ],
        "toelichting": "Bibob-adviezen bevatten gegevens over mensen en bedrijven die niet openbaar mogen worden.",
        "bron": "Wet Bibob art. 3 en 8",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet Bibob art. 3 en 8. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet Bibob art. 3 en 8.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Bibob-screening en integriteitsonderzoek, Uitbesteding vergunningverlening en toezicht en Evenementen- en horecavergunningen met toezicht. Het gaat om gegevens zoals Bibob-onderzoeken, Landelijk Bibob-bureau adviezen, KvK Handelsregister en Omgevingsvergunningen. De tendersoorten hebben beschermingsniveau 2 en 3. Een Bibob-advies bevat gegevens over mensen en bedrijven die niet openbaar mogen worden. Een lek kan een persoon of bedrijf onterecht schaden.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. De geheimhouding is wettelijk geregeld en dus geen zware extra last. Eigen afleiding: de uitwerking naar contractuele geheimhouding en toegangsbeperking is onze keuze. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de wet de gegevens al als vertrouwelijk behandelt."
        },
        "alsTender": [
          "vei-bibob",
          "fys-vergunningen",
          "vei-evenementen"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat Bibob-adviezen uitlekken naar de betrokken ondernemer.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet Bibob art. 3 en 8",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen Bibob-adviezen.",
        "afvalredenTender": "Alleen bij Bibob-onderzoek."
      },
      {
        "id": "crisis-24-7",
        "titel": "Bereikbaarheid en beschikbaarheid in crisis",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier is 24 uur per dag en 7 dagen per week bereikbaar en reageert op een storing binnen [INVULLEN: minuten].",
          "Leverancier houdt een noodplan en oefent dat jaarlijks samen met {{opdrachtgever}}."
        ],
        "toelichting": "In een crisis moeten systemen werken en mensen te bereiken zijn. Veiligheidsregio's zijn hiervoor verantwoordelijk.",
        "bron": "Wet veiligheidsregio's hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet veiligheidsregio's hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wvr hoofdstuk 3 en de Cyberbeveiligingswet.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Crisisbeheersing en meldkamersystemen, Brandweermaterieel en -systemen en GGD-taken en infectieziektebestrijding en 2 andere. Het gaat om gegevens zoals Crisisbeheersing en rampenbestrijding, NCC / crisisdata, Infectieziektemeldingen en vaccinatieregistratie en RIVM vaccinatiegegevens. De tendersoorten hebben beschermingsniveau 2 en 3. In een crisis moeten systemen werken en mensen bereikbaar zijn. Een storing kan dan levens kosten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2. Op lagere niveaus is uitval hinderlijk, maar niet gevaarlijk. Eigen afleiding: de wet noemt crisisbeheersing, maar niet een bepaalde bereikbaarheid. De eis vult dit in voor de contractpartij. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat een crisis geen uitstel toelaat."
        },
        "alsTender": [
          "vei-crisis",
          "vei-brandweer",
          "soc-ggd",
          "ws-scada",
          "ws-keringen"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat een crisisdienst buiten kantooruren niet bereikbaar is.",
        "letop": "geen",
        "svb": [
          "SVB-B-OS-22",
          "SVB-C-OS-18"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "geen-artikel",
          "voorwaardeTekst": "Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."
        },
        "ondergrens": "Wet veiligheidsregio's hoofdstuk 3",
        "afvalredenNiveau": "Onder niveau 2 is 24 uur per dag bereikbaarheid niet nodig.",
        "afvalredenTender": "Alleen bij diensten voor crisisbeheersing en vitale processen."
      },
      {
        "id": "rijk-vir-bi",
        "titel": "Gerubriceerde informatie en screening",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt gerubriceerde informatie alleen volgens het VIR-BI en alleen op systemen die daarvoor zijn goedgekeurd.",
          "Medewerkers die toegang hebben, hebben een verklaring van geen bezwaar en een geldige machtiging.",
          "Leverancier meldt elk vermoeden van schending direct aan de beveiligingsautoriteit van {{opdrachtgever}}."
        ],
        "toelichting": "Staatsgeheimen vragen om eigen regels. Geen enkele commerciële clouddienst voldoet zomaar.",
        "bron": "Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: VIR-BI 2013 en Wet veiligheidsonderzoeken art. 3.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Gerubriceerde informatieverwerking, Defensie-ICT en operationele systemen en Inlichtingen- en veiligheidsdiensten en 2 andere. Het gaat om gegevens zoals Gerubriceerde Rijksinformatie, Ministerraadstukken en geheimhouding, Defensie operationele informatie en Defensie personeelsdossier. De tendersoorten hebben beschermingsniveau 3 en 4. Staatsgeheimen vragen om eigen regels. Een gewone clouddienst voldoet daar niet aan.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 4. De eis geldt alleen op niveau 4. Daar gaat het om gerubriceerde informatie. Dat rechtvaardigt strenge eisen aan screening en beveiliging. Eigen afleiding: de eisen uit het VIR-BI zijn bij ons samengevat en niet integraal overgenomen. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen voor staatsgeheime informatie geldt."
        },
        "alsTender": [
          "rijk-gerubriceerd",
          "rijk-defensie",
          "rijk-inlichtingen",
          "rijk-diplomatie",
          "rijk-kamerstukken"
        ],
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat gerubriceerde gegevens worden verwerkt door een partij zonder Rijksscreening.",
        "letop": "kan-markt-beperken",
        "motivering_knockout": "Alleen leveranciers met een screening op Rijksniveau mogen gerubriceerde gegevens verwerken; zonder die screening is de opdracht wettelijk niet uitvoerbaar (VIR-BI).",
        "svb": [
          "SVB-C-OS-11"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 4 is er geen gerubriceerde informatie.",
        "afvalredenTender": "Alleen bij rijksinkoop met gerubriceerde gegevens."
      },
      {
        "id": "rijk-wiv",
        "titel": "Geheimhouding rond inlichtingen- en veiligheidsdiensten",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier heeft geen toegang tot operationele gegevens van de diensten behalve voor zover een bevoegde functionaris dat schriftelijk toestaat.",
          "Leverancier verricht beheer vanuit Nederland met medewerkers met Nederlandse of EU-nationaliteit."
        ],
        "toelichting": "De wet geeft diensten strenge eisen aan het verwerken van gegevens. Buitenlandse zeggenschap over de keten is onaanvaardbaar.",
        "bron": "Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wiv 2017 art. 23 en 24.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Inlichtingen- en veiligheidsdiensten en Defensie-ICT en operationele systemen. Het gaat om gegevens zoals AIVD/MIVD inlichtingenproduct, NCTV-dreigingsinformatie en terrorismelijst, Defensie operationele informatie en Defensie personeelsdossier. De tendersoorten hebben beschermingsniveau 4. Inlichtingendiensten verwerken zeer gevoelige gegevens. Buitenlandse zeggenschap over de keten zou de nationale veiligheid raken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 4. De eis geldt alleen op niveau 4. Eigen afleiding: de keuze om buitenlandse zeggenschap uit te sluiten volgt uit het doel van de wet. De wet zegt dit niet in zoveel woorden. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen de hoogste klasse raakt."
        },
        "alsTender": [
          "rijk-inlichtingen",
          "rijk-defensie"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens van inlichtingendiensten worden gedeeld buiten de Wiv.",
        "letop": "kan-markt-beperken",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "geen-artikel",
          "voorwaardeTekst": "Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."
        },
        "ondergrens": "Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24",
        "afvalredenNiveau": "Onder niveau 4 zijn er geen gegevens van inlichtingen- en veiligheidsdiensten.",
        "afvalredenTender": "Alleen bij inkoop voor de diensten."
      },
      {
        "id": "diplomatiek-onschendbaar",
        "titel": "Onschendbaarheid van diplomatieke berichten",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier behandelt diplomatieke berichten als onschendbaar en opent, kopieert of analyseert ze niet.",
          "De versleutelingssleutels voor dit berichtenverkeer staan uitsluitend onder beheer van {{opdrachtgever}}."
        ],
        "toelichting": "Het internationaal recht beschermt officiële diplomatieke correspondentie. Een leverancier mag ze niet inzien.",
        "bron": "Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 1 tendersoort, zoals Diplomatiek berichtenverkeer. Het gaat om gegevens zoals BZ diplomatieke berichten en Consulaire gegevens en paspoorten buitenland. De tendersoorten hebben beschermingsniveau 4. Diplomatieke berichten zijn onschendbaar. Een leverancier mag ze niet kunnen lezen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 4. De eis geldt alleen op niveau 4. Het verdrag verbiedt inzage door derden. Een technische maatregel, zoals eigen sleutelbeheer, is een uitwerking. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat het verdrag geen uitzondering toelaat."
        },
        "alsTender": [
          "rijk-diplomatie"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat diplomatieke archieven in strijd met verdragen toegankelijk worden voor derden.",
        "letop": "kan-markt-beperken",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verdrag",
          "voorwaardeTekst": "Verdrag, geen wet; van toepassing alleen op diplomatieke post en archieven."
        },
        "ondergrens": "Verdrag van Wenen inzake diplomatiek verkeer art. 27 lid 2",
        "afvalredenNiveau": "Onder niveau 4 zijn er geen diplomatieke berichten.",
        "afvalredenTender": "Alleen bij inkoop voor diplomatiek berichtenverkeer."
      },
      {
        "id": "rijk-exportcontrole",
        "titel": "Exportcontrole en sancties",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier controleert dat gegevens en technologie niet in strijd met exportcontrole of sancties worden doorgegeven of toegankelijk gemaakt.",
          "Leverancier meldt een mogelijke overtreding direct aan {{opdrachtgever}}."
        ],
        "toelichting": "Gegevens over strategische goederen vallen onder het exportregime. Een leverancier met niet-EU-toegang kan die regels doorbreken.",
        "bron": "Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Douane en goederenstromen en Defensie-ICT en operationele systemen. Het gaat om gegevens zoals Douane-aangiften en goederenstromen, EZK exportcontrole en dual-use, Defensie operationele informatie en Defensie personeelsdossier. De tendersoorten hebben beschermingsniveau 3 en 4. Gegevens over strategische goederen vallen onder het exportregime. Toegang vanuit niet-EU-landen kan dat regime doorbreken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis geldt vanaf niveau 2. Eigen afleiding: of een gegeven onder exportregels valt, hangt af van de inhoud. De eis moet dus per tender worden gecontroleerd. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat overtreding strafbaar is."
        },
        "alsTender": [
          "rijk-douane",
          "rijk-defensie"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat exportgecontroleerde technologie of gegevens naar een niet-toegestane bestemming gaan.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2",
        "afvalredenNiveau": "Onder niveau 2 is er geen technologie die onder exportcontrole valt.",
        "afvalredenTender": "Alleen bij technologie die onder exportcontrole of sancties valt."
      },
      {
        "id": "rijk-geheimhouding-belasting",
        "titel": "Geheimhouding belastinggegevens",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier houdt alle gegevens van belastingplichtigen geheim, ook na afloop van de overeenkomst.",
          "Leverancier legt toegang vast per persoon en laat {{opdrachtgever}} de logging inzien."
        ],
        "toelichting": "Wie bij de uitvoering van belastingwetten gegevens ontvangt, is wettelijk tot geheimhouding verplicht.",
        "bron": "Algemene wet inzake rijksbelastingen art. 67",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Algemene wet inzake rijksbelastingen art. 67. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Belastingdienst, toeslagen en fraudesignalering, Salaris- en personeelsadministratie en Waterschapsbelastingen en heffing. Het gaat om gegevens zoals Fiscale gegevens burgers, Toeslagendossier, Fraude Signalering Voorziening en FIOD-opsporingsdossiers. De tendersoorten hebben beschermingsniveau 2 en 3. Gegevens uit de uitvoering van belastingwetten zijn geheim. Een leverancier die erbij kan, valt onder dezelfde plicht.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. De wet legt de geheimhouding al op. Het contract maakt dit zichtbaar voor de leverancier. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij een wettelijke plicht doorgeeft."
        },
        "alsTender": [
          "rijk-belasting",
          "inh-salaris",
          "ws-belasting"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat fiscale geheimhouding wordt geschonden.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Algemene wet inzake rijksbelastingen art. 67",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen belastinggegevens.",
        "afvalredenTender": "Alleen bij inkoop met belastinggegevens."
      },
      {
        "id": "suwinet-toegang",
        "titel": "Toegang tot Suwinet en gegevens van uitvoeringsorganisaties",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt Suwinet alleen binnen de machtiging van {{opdrachtgever}}.",
          "Leverancier controleert periodiek of toegangsrechten nog nodig zijn en meldt misbruik direct."
        ],
        "toelichting": "Suwinet geeft toegang tot grote hoeveelheden uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.",
        "bron": "Wet structuur uitvoeringsorganisatie werk en inkomen art. 62",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet structuur uitvoeringsorganisatie werk en inkomen art. 62. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet SUWI art. 62.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Uitkeringsuitvoering, Re-integratie en arbeidsparticipatie en Handhaving en fraudeonderzoek sociaal domein en 1 andere. Het gaat om gegevens zoals UWV uitkeringen, SVB, Suwinet-gegevens en Bijstandsdossier. De tendersoorten hebben beschermingsniveau 2 en 3. Suwinet geeft toegang tot veel uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Eigen afleiding: de bron noemt één artikel. De eisen aan autorisatie en logging zijn onze uitwerking van de beveiligingsplicht. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de gegevens zeer gevoelig zijn en misbruik bekend is."
        },
        "alsTender": [
          "rijk-uitkeringen",
          "soc-reintegratie",
          "soc-fraude",
          "ict-integratie"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat Suwinet-gegevens door onbevoegden worden geraadpleegd.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet structuur uitvoeringsorganisatie werk en inkomen art. 62",
        "afvalredenNiveau": "Onder niveau 3 is er geen koppeling met Suwinet.",
        "afvalredenTender": "Alleen bij inkoop met Suwinet."
      },
      {
        "id": "rijk-digid-betrouwbaarheid",
        "titel": "Betrouwbaarheid van digitale identiteitsmiddelen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier voldoet aan het betrouwbaarheidsniveau dat voor de toepassing geldt en laat dit auditeren.",
          "Leverancier slaat geen authenticatiegegevens op buiten de afgesproken omgeving."
        ],
        "toelichting": "Burgers moeten kunnen vertrouwen op inloggen bij de overheid. Hiervoor gelden eisen aan de betrouwbaarheid.",
        "bron": "Wet digitale overheid hoofdstuk 2; Verordening (EU) 910/2014 (eIDAS) art. 8",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet digitale overheid hoofdstuk 2; Verordening (EU) 910/2014 (eIDAS) art. 8. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet digitale overheid hoofdstuk 2; eIDAS art. 8.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Digitale identiteit en overheidsvoorzieningen en Identiteits- en toegangsbeheer. Het gaat om gegevens zoals DigiD authenticatiegegevens, eHerkenning / Mijn Overheid Berichtenbox, BSN-voorziening en IAM en logbestanden. De tendersoorten hebben beschermingsniveau 3. Burgers moeten kunnen vertrouwen op inloggen bij de overheid. Een zwakke dienst kan identiteitsfraude geven.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Eigen afleiding: de wet noemt betrouwbaarheidsniveaus. De audit-eis in het contract is onze invulling. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat het vertrouwen in digitale identiteit daar van afhangt."
        },
        "alsTender": [
          "rijk-logius",
          "ict-iam"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een DigiD-koppeling het betrouwbaarheidsniveau niet haalt, waardoor accounts kunnen worden overgenomen.",
        "letop": "geen",
        "svb": [
          "SVB-C-OS-11"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "geen-artikel",
          "voorwaardeTekst": "Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."
        },
        "ondergrens": "Wet digitale overheid hoofdstuk 2",
        "afvalredenNiveau": "Onder niveau 3 is er geen digitale identiteit voor burgers.",
        "afvalredenTender": "Alleen bij inloggen met DigiD of eHerkenning."
      },
      {
        "id": "rijk-pdirekt-personeel",
        "titel": "Personeelsgegevens van ambtenaren",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt personeelsgegevens uitsluitend voor salaris, verzuim en personeelsadministratie.",
          "Gegevens over gezondheid worden apart opgeslagen en alleen toegankelijk voor aangewezen functionarissen."
        ],
        "toelichting": "Gegevens over gezondheid en verzuim zijn bijzondere persoonsgegevens met een eigen verbod en uitzonderingen.",
        "bron": "AVG art. 9; UAVG art. 30",
        "status": "gevonden",
        "motivering": {
          "grondslag": "AVG art. 9; UAVG art. 30. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: UAVG art. 30.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals HR- en salarisdienstverlening Rijk en Salaris- en personeelsadministratie. Het gaat om gegevens zoals P-Direkt personeelsdossier Rijksoverheid, Personeelsdossier en Fiscale gegevens burgers. De tendersoorten hebben beschermingsniveau 3. Gegevens over gezondheid en verzuim zijn bijzondere persoonsgegevens. Een lek treft medewerkers persoonlijk.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. De AVG verbiedt verwerking van deze gegevens, behalve in genoemde gevallen. Het contract regelt de uitzondering. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de AVG hogere eisen stelt aan bijzondere gegevens."
        },
        "alsTender": [
          "rijk-pdirekt",
          "inh-salaris"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat personeelsgegevens van Rijksambtenaren onbevoegd worden gebruikt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "AVG art. 9; UAVG art. 30",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen bijzondere personeelsgegevens.",
        "afvalredenTender": "Alleen bij personeels- en salarissystemen."
      },
      {
        "id": "rijk-statistiek-microdata",
        "titel": "Toegang tot microdata onder voorwaarden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Onderzoekers krijgen toegang tot microdata alleen in een beveiligde omgeving en na toets van de uitvoerende instantie.",
          "Leverancier controleert uitkomsten op herleidbaarheid voordat ze de omgeving verlaten."
        ],
        "toelichting": "Statistische geheimhouding beschermt de personen achter de cijfers.",
        "bron": "Wet op het Centraal bureau voor de statistiek art. 37 en 38",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet op het Centraal bureau voor de statistiek art. 37 en 38. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wet op het CBS art. 37 en 38.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Statistiek en onderzoeksdata en Onderzoek, evaluatie en beleidsadvies. Het gaat om gegevens zoals CBS microdata, WODC onderzoeksdata, Burgerpeilingen / panels en Open data. De tendersoorten hebben beschermingsniveau 1 en 2. Microdata kunnen terug te leiden zijn naar personen. Statistische geheimhouding beschermt hen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 3. De eis geldt op niveau 2 en 3. Op niveau 4 gelden andere regels. Eigen afleiding: de voorwaarden voor toegang zijn bij ons vereenvoudigd. De CBS-regels zelf zijn leidend. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de wet het CBS al tot geheimhouding verplicht."
        },
        "alsTender": [
          "rijk-statistiek",
          "inh-onderzoek"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat CBS-microdata herleidbaar wordt tot personen.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet op het Centraal bureau voor de statistiek art. 37 en 38",
        "afvalredenNiveau": "Onder niveau 2 zijn er geen microdata voor onderzoekers.",
        "afvalredenTender": "Alleen bij statistiek en onderzoek."
      },
      {
        "id": "bouw-uav-2012",
        "titel": "Toepassing van UAV 2012 en uitvoeringsvoorwaarden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Op de uitvoering van het werk zijn de UAV 2012 van toepassing, met de wijzigingen in dit artikel.",
          "Aannemer is verantwoordelijk voor veiligheid op de bouwplaats en voor het aanwijzen van een bevoegd coördinator."
        ],
        "toelichting": "De UAV 2012 zijn de standaard voor bouwcontracten in Nederland. Eigen aanpassingen horen op een vaste plek.",
        "bron": "Uniforme Administratieve Voorwaarden voor de uitvoering van werken en van technische installatiewerken 2012; Arbeidsomstandighedenwet art. 3 en 5",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Uniforme Administratieve Voorwaarden voor de uitvoering van werken en van technische installatiewerken 2012; Arbeidsomstandighedenwet art. 3 en 5. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Arbowet art. 3 en 5.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Utiliteitsbouw en renovatie, Grond-, weg- en waterbouw en Vastgoedonderhoud en facility services gebouwen en 2 andere. Het gaat om gegevens zoals Bouwtekeningen van vitale/gevoelige objecten, Financiele administratie, BGT / BRT / BRK-kadaster en Basisregistratie Ondergrond. De tendersoorten hebben beschermingsniveau 1. Bouwcontracten gebruiken de UAV 2012. Eigen aanpassingen op onverwachte plaatsen geven geschillen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1, waar de bouwopdracht zelf weinig gevoelige gegevens kent. Het is een ordeningsregel. Hij kost niets en voorkomt discussie. Eigen afleiding: de verwijzing naar de Arbowet is een toevoeging voor veilig werken. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen een vaste plek voor afwijkingen vraagt."
        },
        "alsTender": [
          "fys-bouw",
          "fys-gww",
          "fys-vastgoed",
          "fys-riolering",
          "fys-verlichting"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat bij bouwwerken de rolverdeling en aansprakelijkheid onduidelijk zijn.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij werken en technische installaties; ICT-diensten gebruiken GIBIT of ARBIT."
      },
      {
        "id": "bouw-ketenaansprakelijkheid",
        "titel": "Ketenaansprakelijkheid loonheffingen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier betaalt loonbelasting en premies voor zijn medewerkers en die van onderaannemers en toont dit op verzoek met een G-rekening of verklaring.",
          "{{opdrachtgever}} mag betalingen opschorten of verrekenen als Leverancier hieraan niet voldoet."
        ],
        "toelichting": "Een opdrachtgever kan aansprakelijk worden voor onbetaalde loonheffingen van de keten. Het contract moet dit risico beperken.",
        "bron": "Invorderingswet 1990 art. 34 en 35",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Invorderingswet 1990 art. 34 en 35. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 7 tendersoorten, zoals Utiliteitsbouw en renovatie, Grond-, weg- en waterbouw en Schoonmaak en 4 andere. Het gaat om gegevens zoals Bouwtekeningen van vitale/gevoelige objecten, Financiele administratie, BGT / BRT / BRK-kadaster en Basisregistratie Ondergrond. De tendersoorten hebben beschermingsniveau 0, 1 en 2. Een opdrachtgever kan aansprakelijk zijn voor onbetaalde loonheffingen van onderaannemers. Dat kan veel geld kosten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 2. De eis geldt op niveau 0 tot en met 2. De regel is wettelijk. Het contract beperkt het risico met een stortingsregeling en een verklaring. Dat is gangbaar. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij een wettelijk risico beperkt."
        },
        "alsTender": [
          "fys-bouw",
          "fys-gww",
          "fac-schoonmaak",
          "fac-beveiliging",
          "fys-groen",
          "inh-detachering",
          "fys-onderhoud-openbare-ruimte"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat de opdrachtgever aansprakelijk is voor onbetaalde loonheffing van onderaannemers.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Invorderingswet 1990 art. 34 en 35",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij opdrachten met onderaannemers en loonwerk."
      },
      {
        "id": "mvi-duurzaamheid",
        "titel": "Duurzaamheidseisen en levenscycluskosten",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier voldoet aan de MVI-criteria die voor deze opdracht gelden en laat dit zien met een label of bewijs.",
          "Leverancier rapporteert jaarlijks de CO2-uitstoot van de uitvoering."
        ],
        "toelichting": "Overheden willen met inkoop bijdragen aan klimaat en circulariteit. De aanbestedingsrichtlijn staat dit toe, mits het te controleren is.",
        "bron": "Richtlijn 2014/24/EU art. 43 en 68; PIANOo MVI-criteria",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Richtlijn 2014/24/EU art. 43 en 68; PIANOo MVI-criteria. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: PIANOo MVI-criteria.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Utiliteitsbouw en renovatie, Grond-, weg- en waterbouw en Energietransitie en warmtenetten en 5 andere. Het gaat om gegevens zoals Bouwtekeningen van vitale/gevoelige objecten, Financiele administratie, BGT / BRT / BRK-kadaster en Basisregistratie Ondergrond. De tendersoorten hebben beschermingsniveau 0 en 1. Overheden willen via inkoop bijdragen aan klimaat en circulariteit. Zonder meetbare eis blijft dit een wens.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 2. De eis geldt op niveau 0 tot en met 2. Duurzaamheidscriteria moeten controleerbaar zijn en met de opdracht te maken hebben. Eigen afleiding: de keuze van de criteria is beleid van de opdrachtgever. Het contract laat die keuze open. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen meetbare criteria vraagt die bij de opdracht horen."
        },
        "alsTender": [
          "fys-bouw",
          "fys-gww",
          "fys-energie",
          "fys-vastgoed",
          "fys-afval",
          "fac-wagenpark",
          "fac-catering",
          "fac-inrichting"
        ],
        "vorm": "gunning",
        "verband": "Dekt het risico dat de opdracht niet bijdraagt aan de duurzaamheidsdoelen van de opdrachtgever.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inkopen waar MVI-criteria zijn vastgesteld."
      },
      {
        "id": "social-return",
        "titel": "Social return",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier besteedt [INVULLEN: percentage] van de opdrachtwaarde aan werk voor mensen met een afstand tot de arbeidsmarkt.",
          "Leverancier legt een plan van aanpak voor en rapporteert jaarlijks de voortgang."
        ],
        "toelichting": "Gemeenten en andere overheden gebruiken inkoop om participatie te bevorderen. Het bijzondere uitvoeringsvoorwaarden-regime staat dat toe.",
        "bron": "Richtlijn 2014/24/EU art. 70; Aanbestedingswet 2012 art. 1.10",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Richtlijn 2014/24/EU art. 70; Aanbestedingswet 2012 art. 1.10. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 7 tendersoorten, zoals Utiliteitsbouw en renovatie, Grond-, weg- en waterbouw en Schoonmaak en 4 andere. Het gaat om gegevens zoals Bouwtekeningen van vitale/gevoelige objecten, Financiele administratie, BGT / BRT / BRK-kadaster en Basisregistratie Ondergrond. De tendersoorten hebben beschermingsniveau 0 en 1. Gemeenten gebruiken inkoop om mensen met afstand tot de arbeidsmarkt aan werk te helpen. Zonder afspraken gebeurt dat niet.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Het is een bijzondere uitvoeringsvoorwaarde, die voor alle bieders gelijk is. Het aandeel is een invulveld, zodat het bij de opdrachtwaarde past. Eigen afleiding: het gangbare percentage van 3 procent geldt alleen bij sommige gemeenten. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij voor alle bieders gelijk is en in omvang past."
        },
        "alsTender": [
          "fys-bouw",
          "fys-gww",
          "fac-schoonmaak",
          "fac-catering",
          "fys-groen",
          "fys-onderhoud-openbare-ruimte",
          "fys-afval"
        ],
        "vorm": "gunning",
        "verband": "Dekt het risico dat de opdracht niet bijdraagt aan werk voor mensen met een afstand tot de arbeidsmarkt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij opdrachten boven de drempel van het beleid voor social return."
      },
      {
        "id": "cao-naleving",
        "titel": "Naleving cao en arbeidsvoorwaarden",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier past de algemeen verbindend verklaarde cao toe en betaalt ten minste het cao-loon.",
          "Leverancier laat dit op verzoek zien met loonstroken en arbeidscontracten."
        ],
        "toelichting": "In sectoren met veel onderaanneming bestaat het risico van onderbetaling. De opdrachtgever wil dit voorkomen.",
        "bron": "Wet op het algemeen verbindend en onverbindend verklaren van bepalingen van collectieve arbeidsovereenkomsten art. 2; Wet aanpak schijnconstructies",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet op het algemeen verbindend en onverbindend verklaren van bepalingen van collectieve arbeidsovereenkomsten art. 2; Wet aanpak schijnconstructies. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Wet AVV art. 2 en Wet aanpak schijnconstructies.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Schoonmaak, Bewaking, receptie en toegangscontrole gebouwen en Catering en bedrijfsrestaurant en 2 andere. Het gaat om gegevens zoals Financiele administratie, Cameratoezicht, IAM en logbestanden en BGT / BRT / BRK-kadaster. De tendersoorten hebben beschermingsniveau 0, 1 en 2. In sectoren met veel onderaanneming bestaat risico op onderbetaling. De opdrachtgever wil dat voorkomen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. De cao-naleving is een wettelijke plicht voor werkgevers. Het contract maakt controle mogelijk. Dat is licht. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen naleving van bestaande regels vraagt."
        },
        "alsTender": [
          "fac-schoonmaak",
          "fac-beveiliging",
          "fac-catering",
          "fys-groen",
          "fys-afval"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat werknemers onder de CAO worden betaald.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "geen-artikel",
          "voorwaardeTekst": "Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."
        },
        "ondergrens": "Wet aanpak schijnconstructies",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij arbeidsintensieve opdrachten met een algemeen verbindend verklaarde cao."
      },
      {
        "id": "wagen-zero-emissie",
        "titel": "Schone voertuigen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Bij vervanging of nieuwe inzet gebruikt Leverancier voertuigen met nul uitstoot, tenzij dat aantoonbaar niet mogelijk is.",
          "Leverancier rapporteert het aandeel schone voertuigen per jaar."
        ],
        "toelichting": "De Europese richtlijn schone voertuigen stelt minimumdoelen voor overheidsinkoop. Het contract moet dat zichtbaar maken.",
        "bron": "Richtlijn (EU) 2019/1161 art. 5",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Richtlijn (EU) 2019/1161 art. 5. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Richtlijn (EU) 2019/1161 art. 5.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Wagenpark en mobiliteit, Afvalinzameling en -verwerking en Leerlingenvervoer en 2 andere. Het gaat om gegevens zoals Financiele administratie, RDW kentekenregister, Gemeentelijke belastingen en Meldingen openbare ruimte. De tendersoorten hebben beschermingsniveau 1 en 2. De Europese richtlijn stelt minimumdoelen voor schone voertuigen bij overheidsinkoop. Het contract moet dat zichtbaar maken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Het gaat om voertuigen en niet om gegevens. De eis volgt de doelen uit de richtlijn en vraagt geen extra. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de Europese doelen overneemt."
        },
        "alsTender": [
          "fac-wagenpark",
          "fys-afval",
          "soc-leerlingenvervoer",
          "soc-wmo-vervoer",
          "prov-ov"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat het wagenpark niet voldoet aan de zero-emissie-afspraken.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij opdrachten met voertuigen."
      },
      {
        "id": "parkeren-kenteken",
        "titel": "Kentekengegevens bij parkeren",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt kentekens alleen voor het vaststellen van parkeerrecht en bewaart niet-geverifieerde passages niet langer dan [INVULLEN: uren].",
          "Leverancier deelt kentekengegevens niet voor andere doelen."
        ],
        "toelichting": "Kentekens zijn persoonsgegevens. Dataminimalisatie is verplicht.",
        "bron": "Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Gemeentewet art. 225.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Parkeerbeheer en parkeerhandhaving, Kentekenherkenning en Verkeersmanagement en verkeersregelinstallaties. Het gaat om gegevens zoals Parkeervergunningen en kentekens, Cameratoezicht, RDW kentekenregister en Wifi-/sensor-tracking openbare ruimte. De tendersoorten hebben beschermingsniveau 2 en 3. Kentekens zijn persoonsgegevens. Veel opslag geeft een beeld van iemands bewegingen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 3. De eis geldt op niveau 2 en 3. Op niveau 4 speelt een eigen regime. De eis vraagt dataminimalisatie en korte bewaartermijnen. Eigen afleiding: de termijn is een invulveld. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen dataminimalisatie vraagt."
        },
        "alsTender": [
          "fys-parkeren",
          "vei-anpr",
          "fys-verkeer"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat kentekens en locaties van personen onbeveiligd of te lang worden bewaard.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 5 lid 1 onder c en e",
        "afvalredenNiveau": "Onder niveau 2 zijn er geen kentekens als persoonsgegevens.",
        "afvalredenTender": "Alleen bij parkeren en kentekenregistratie."
      },
      {
        "id": "beveiliging-vog",
        "titel": "Verklaring omtrent het gedrag voor beveiligings- en schoonmaakpersoneel",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Medewerkers die zelfstandig in gebouwen werken, hebben een geldige VOG voor de functie, niet ouder dan [INVULLEN: aantal] maanden.",
          "Leverancier vervangt een medewerker zonder VOG binnen 2 werkdagen."
        ],
        "toelichting": "Personeel met toegang tot panden en sleutels vormt een risico. De VOG is het standaardmiddel.",
        "bron": "Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wpbr art. 3.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Bewaking, receptie en toegangscontrole gebouwen, Schoonmaak en ICT-inhuur en 1 andere. Het gaat om gegevens zoals Cameratoezicht, IAM en logbestanden, Financiele administratie en E-mail en documentbeheer. De tendersoorten hebben beschermingsniveau 0 en 2. Personeel met toegang tot panden en sleutels vormt een risico. Een onbetrouwbaar persoon kan veel schade doen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 3. De eis geldt op niveau 1 tot en met 3. Een VOG is gangbaar en goedkoop. Eigen afleiding: de keuze om dit voor schoonmaak ook te eisen is onze afweging op basis van toegang tot panden. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de VOG een standaardmiddel is voor personeel met toegang."
        },
        "alsTender": [
          "fac-beveiliging",
          "fac-schoonmaak",
          "inh-ict",
          "soc-kinderopvang"
        ],
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat personeel zonder betrouwbaarheidsscreening bij panden of gegevens komt.",
        "letop": "kan-markt-beperken",
        "motivering_knockout": "Een VOG voor personeel met toegang is een gangbare, goedkope en wettelijk geregelde toets; zonder VOG ontbreekt zicht op de betrouwbaarheid van wie bij de gegevens kan.",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Wet justitiële en strafvorderlijke gegevens art. 28",
        "afvalredenNiveau": "Onder niveau 1 werken er geen medewerkers zelfstandig in gebouwen.",
        "afvalredenTender": "Alleen bij beveiliging en schoonmaak in gebouwen."
      },
      {
        "id": "inhuur-dba",
        "titel": "Arbeidsrelatie, zzp en schijnzelfstandigheid",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "{{opdrachtgever}} en Leverancier leggen vast dat de werkzaamheden niet onder gezag van {{opdrachtgever}} worden uitgevoerd en dat de relatie geen arbeidsovereenkomst is.",
          "Leverancier vrijwaart {{opdrachtgever}} voor naheffingen en boetes als de relatie anders wordt beoordeeld."
        ],
        "toelichting": "De Belastingdienst handhaaft sinds 2025 strenger op schijnzelfstandigheid. Opdrachtgevers lopen risico op naheffing.",
        "bron": "Burgerlijk Wetboek art. 7:610a; Wet deregulering beoordeling arbeidsrelaties (Wet DBA)",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Burgerlijk Wetboek art. 7:610a; Wet deregulering beoordeling arbeidsrelaties (Wet DBA). De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Wet DBA (stand van wetgeving).",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals Interim-professionals en zzp, ICT-inhuur en Organisatie- en managementadvies en 2 andere. Het gaat om gegevens zoals Personeelsdossier, IAM en logbestanden, E-mail en documentbeheer en Financiele administratie. De tendersoorten hebben beschermingsniveau 1 en 2. De Belastingdienst handhaaft strenger op schijnzelfstandigheid. De opdrachtgever kan een naheffing krijgen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 2. De eis geldt op niveau 0 tot en met 2. Een beoordeling vooraf en een vrijwaring zijn gangbaar. Eigen afleiding: het stelsel verandert, dus de eis moet bij elke tender worden herijkt. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij een reëel financieel risico beperkt."
        },
        "alsTender": [
          "inh-interim",
          "inh-ict",
          "inh-advies",
          "inh-detachering",
          "inh-juridisch"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een inhuurkracht als werknemer wordt gezien (schijnzelfstandigheid) met naheffing.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Burgerlijk Wetboek art. 7:610a",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inhuur van zelfstandigen."
      },
      {
        "id": "inhuur-waadi",
        "titel": "Uitzendkrachten en registratie",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier heeft een inschrijving in het handelsregister en een Waadi-registratie en toont die op verzoek.",
          "Leverancier betaalt de uitzendkrachten het loon uit de toepasselijke cao."
        ],
        "toelichting": "Uitzendbureaus moeten aan wettelijke voorwaarden voldoen. Een opdrachtgever wil niet met een onregelmatig bureau werken.",
        "bron": "Wet allocatie arbeidskrachten door intermediairs (Waadi) hoofdstuk 2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet allocatie arbeidskrachten door intermediairs (Waadi) hoofdstuk 2. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Waadi hoofdstuk 2.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Detachering en uitzendkrachten en Interim-professionals en zzp. Het gaat om gegevens zoals Personeelsdossier. De tendersoorten hebben beschermingsniveau 1. Een uitzendbureau zonder juiste registratie kan wettelijk niet werken. De opdrachtgever wil dat risico niet lopen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Een controle van de registratie is een eenvoudige stap. Eigen afleiding: de bron noemt alleen een hoofdstuk, geen artikel. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat controle weinig kost."
        },
        "alsTender": [
          "inh-detachering",
          "inh-interim"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat uitzendkrachten via een niet-geregistreerd bureau worden ingehuurd.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "geen-artikel",
          "voorwaardeTekst": "Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."
        },
        "ondergrens": "Waadi hoofdstuk 2",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij uitzendkrachten."
      },
      {
        "id": "inhuur-tarieven",
        "titel": "Maximumtarieven en rapportage",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier hanteert maximaal het tarief uit de tariefstelling van de raamovereenkomst en rapporteert elk kwartaal over ingezette uren en tarieven.",
          "Een tariefverhoging vraagt om schriftelijke instemming van {{opdrachtgever}}."
        ],
        "toelichting": "Zonder tariefgrens lopen kosten op. Rapportage maakt toezicht mogelijk.",
        "bron": "Aanbestedingswet 2012 art. 1.10; Raamovereenkomsten Rijk (Categorie Inhuur)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Aanbestedingswet 2012 art. 1.10; Raamovereenkomsten Rijk (Categorie Inhuur). De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Raamovereenkomsten Rijk (Categorie Inhuur).",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Interim-professionals en zzp, Detachering en uitzendkrachten en ICT-inhuur en 1 andere. Het gaat om gegevens zoals Personeelsdossier, IAM en logbestanden, E-mail en documentbeheer en Financiele administratie. De tendersoorten hebben beschermingsniveau 1 en 2. Zonder tariefgrens lopen de kosten op. Zonder rapportage ziet de opdrachtgever dat niet.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Eigen afleiding: dit is geen wettelijke eis maar een keuze om kosten te beheersen. De verwijzing naar art. 1.10 Aw 2012 laat zien dat eisen in verhouding moeten staan. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij kosten beheerst zonder de markt af te sluiten."
        },
        "alsTender": [
          "inh-interim",
          "inh-detachering",
          "inh-ict",
          "inh-advies"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico van tarieven boven het rijksmaximum.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij inhuur via een raamovereenkomst met tarieven."
      },
      {
        "id": "inhuur-onafhankelijk",
        "titel": "Onafhankelijkheid en tegenstrijdige belangen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt een belangenconflict direct en onthoudt zich van werk waarin zijn onafhankelijkheid in het geding kan komen.",
          "Leverancier gebruikt kennis uit deze opdracht niet voor andere opdrachtgevers zonder toestemming."
        ],
        "toelichting": "Adviseurs en controleurs moeten onafhankelijk zijn. Voor accountants is dit wettelijk bepaald.",
        "bron": "Wet toezicht accountantsorganisaties art. 21; Verordening (EU) 537/2014 art. 5",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Wet toezicht accountantsorganisaties art. 21; Verordening (EU) 537/2014 art. 5. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Wta art. 21; Verordening (EU) 537/2014 art. 5.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Accountantscontrole en financiele audit, Organisatie- en managementadvies en Juridisch advies en procesvertegenwoordiging en 1 andere. Het gaat om gegevens zoals Financiele administratie, Personeelsdossier, Klachten en bezwaarschriften en Woo-dossiers. De tendersoorten hebben beschermingsniveau 1 en 2. Een adviseur of controleur met eigen belangen kan een oordeel kleuren. Dat schaadt het vertrouwen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 3. De eis geldt op niveau 1 tot en met 3. Voor accountants is dit wettelijk bepaald. Eigen afleiding: voor andere adviseurs is het een contractuele keuze. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij onafhankelijkheid vraagt waar het oordeel telt."
        },
        "alsTender": [
          "inh-accountant",
          "inh-advies",
          "inh-juridisch",
          "inh-onderzoek"
        ],
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat een adviseur belang heeft bij het resultaat, waardoor het advies niet onafhankelijk is.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is er geen advies waarbij onafhankelijkheid telt.",
        "afvalredenTender": "Alleen bij advies en accountantswerk."
      },
      {
        "id": "accountant-controle",
        "titel": "Medewerking aan accountantscontrole",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier geeft de accountant van {{opdrachtgever}} inzage in administratie, processen en logbestanden voor zover relevant voor de jaarrekening.",
          "Leverancier overlegt een assurancerapport (type II) als dat is afgesproken."
        ],
        "toelichting": "Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken.",
        "bron": "Gemeentewet art. 213 en 213a; Provinciewet art. 217",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Gemeentewet art. 213 en 213a; Provinciewet art. 217. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Gemeentewet art. 213a; Provinciewet art. 217.",
          "feiten": "Deze eis hoort bij 4 tendersoorten, zoals Accountantscontrole en financiele audit, Salaris- en personeelsadministratie en Software als dienst en 1 andere. Het gaat om gegevens zoals Financiele administratie, Personeelsdossier, Fiscale gegevens burgers en E-mail en documentbeheer. De tendersoorten hebben beschermingsniveau 2 en 3. Gemeenten en provincies moeten een accountantsverklaring hebben. Uitbesteding mag de controle niet bemoeilijken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 2. De eis geldt op niveau 1 en 2. De accountant moet inzage krijgen. Dat is een beperkte last. Eigen afleiding: de verwijzing naar Gemeentewet art. 213a gaat over de verantwoording, niet over de inzage in contractgegevens. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de accountant zonder inzage zijn taak niet kan doen."
        },
        "alsTender": [
          "inh-accountant",
          "inh-salaris",
          "ict-saas",
          "ws-belasting"
        ],
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat de jaarrekening niet controleerbaar is door ontbrekende gegevens of toegang.",
        "letop": "geen",
        "svb": [
          "SVB-A-OS-01"
        ],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Gemeentewet art. 213 en 213a",
        "afvalredenNiveau": "Onder niveau 1 is er geen financiële administratie die de accountant controleert.",
        "afvalredenTender": "Alleen bij systemen met financiële administratie."
      },
      {
        "id": "ov-concessie",
        "titel": "Concessie, reisinformatie en vervoerderverplichtingen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier voert het openbaar vervoer uit volgens de concessie en de dienstregeling en levert reisinformatie als open data aan.",
          "Bij beëindiging draagt Leverancier materieel, personeel en gegevens over volgens de wettelijke regels."
        ],
        "toelichting": "Een concessie is een openbare dienstverplichting met eigen EU-regels. De provincie moet de continuïteit borgen.",
        "bron": "Wet personenvervoer 2000 art. 20; Verordening (EG) 1370/2007 art. 4 en 5",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Wet personenvervoer 2000 art. 20; Verordening (EG) 1370/2007 art. 4 en 5. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: Verordening (EG) 1370/2007 art. 4 en 5.",
          "feiten": "Deze eis hoort bij 1 tendersoort, zoals Concessie openbaar vervoer. Het gaat om gegevens zoals Open data en Financiele administratie. De tendersoorten hebben beschermingsniveau 1. Een concessie is een openbare dienstverplichting. De provincie moet de continuïteit van het vervoer borgen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Het gaat om reisinformatie en openbare gegevens. De EU-regels leggen de verplichtingen vast. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de EU-verordening volgt."
        },
        "alsTender": [
          "prov-ov"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat reizigers geen continuiteit van openbaar vervoer krijgen.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij openbaar vervoer."
      },
      {
        "id": "subsidie-awb",
        "titel": "Voorwaarden en terugvordering van subsidies",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal1",
          "seal2"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verleent en betaalt subsidies alleen na een besluit van {{opdrachtgever}} en volgens de subsidieregeling.",
          "Bij ten onrechte uitbetaalde subsidie maakt Leverancier de gegevens voor terugvordering beschikbaar."
        ],
        "toelichting": "Subsidieverlening is een besluit in de zin van de Awb. Uitvoering door een derde mag dat niet doorkruisen.",
        "bron": "Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46. De bron is gevonden, maar door mij niet opnieuw gelezen.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Subsidieverlening en -beheer, Subsidie-uitvoering Rijk en Natuurbeheer en stikstofmaatregelen. Het gaat om gegevens zoals Subsidies en subsidieaanvragen, Subsidies RVO en landbouwgegevens en Bodeminformatie / milieuvergunningen. De tendersoorten hebben beschermingsniveau 1 en 2. Subsidieverlening is een besluit. Als een derde het uitvoert, mag dat de rechten van de aanvrager niet aantasten.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 2. De eis geldt op niveau 1 en 2. De Awb stelt de regels. Het contract vraagt alleen dat de leverancier ze volgt. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen de Awb herhaalt."
        },
        "alsTender": [
          "prov-subsidies",
          "rijk-subsidies",
          "prov-natuur"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een subsidiebesluit niet aan de Awb voldoet.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46",
        "afvalredenNiveau": "Onder niveau 1 is er geen subsidieverlening.",
        "afvalredenTender": "Alleen bij subsidieverlening."
      },
      {
        "id": "ws-ot-beveiliging",
        "titel": "Beveiliging van operationele technologie",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Besturingssystemen van kunstwerken en zuiveringen staan gescheiden van kantoorautomatisering en zijn alleen op afstand te benaderen via goedgekeurde, versleutelde verbindingen.",
          "Leverancier laat elke wijziging in de besturing testen en goedkeuren voordat zij live gaat.",
          "Leverancier beheert de systemen alleen vanuit de EU met medewerkers die zijn gescreend."
        ],
        "toelichting": "Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken. Waterbeheerders zijn vitale aanbieders.",
        "bron": "Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni; artikelnummer niet gecontroleerd); NIS2-richtlijn art. 21",
        "status": "gevonden",
        "motivering": {
          "grondslag": "Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni); NIS2-richtlijn art. 21. De bron is gevonden, maar door mij niet opnieuw gelezen. Artikelnummer niet gecontroleerd voor: de Cyberbeveiligingswet.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals SCADA en telemetrie waterbeheer, Afvalwaterzuivering en Waterkeringen en dijkversterking en 2 andere. Het gaat om gegevens zoals Vitale infrastructuur Rijkswaterstaat, Basisregistratie Ondergrond en Wifi-/sensor-tracking openbare ruimte. De tendersoorten hebben beschermingsniveau 2 en 3. Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3, waar vitale processen voorkomen. Waterbeheerders vallen onder de beveiligingsplicht van de Cyberbeveiligingswet (NIS2). De eis is zwaar, maar het risico is dat ook. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat uitval of misbruik levens en bezittingen raakt."
        },
        "alsTender": [
          "ws-scada",
          "ws-zuivering",
          "ws-keringen",
          "rijk-rws-ot",
          "ws-peilbeheer"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat een aanval op besturingssystemen van gemalen, sluizen of zuivering fysieke schade veroorzaakt.",
        "letop": "geen",
        "svb": [
          "SVB-B-OS-07",
          "SVB-B-TS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "wbni-cbw",
          "voorwaardeTekst": "De Cyberbeveiligingswet (in werking 15 augustus 2026) heeft de Wbni vervangen; alleen als de organisatie onder de zorgplicht van die wet valt."
        },
        "ondergrens": "Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni); artikelnummer niet gecontroleerd",
        "afvalredenNiveau": "Onder niveau 3 is er geen besturingssysteem van kunstwerken.",
        "afvalredenTender": "Alleen bij waterschappen en operationele technologie."
      },
      {
        "id": "ws-waterkering-gegevens",
        "titel": "Gegevens over primaire waterkeringen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt ontwerp-, toets- en meetgegevens van waterkeringen alleen binnen de EU en deelt ze niet met derden zonder toestemming.",
          "Leverancier bewaart de gegevens zolang de kering bestaat en levert ze bij einde in een open formaat."
        ],
        "toelichting": "Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.",
        "bron": "Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Waterkeringen en dijkversterking, Operationele technologie waterstaat en Provinciale wegen en kunstwerken. Het gaat om gegevens zoals Vitale infrastructuur Rijkswaterstaat, Basisregistratie Ondergrond en BGT / BRT / BRK-kadaster. De tendersoorten hebben beschermingsniveau 1 en 3. Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt vanaf niveau 3. Eigen afleiding: de bron noemt hoofdstukken, geen artikel over geheimhouding. De eis vraagt beperkte toegang en is onze uitwerking. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de gegevens de veiligheid van het land raken."
        },
        "alsTender": [
          "ws-keringen",
          "rijk-rws-ot",
          "prov-wegen"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat gegevens over zwakke plekken in waterkeringen bij kwaadwillenden terechtkomen.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 zijn er geen gegevens over primaire waterkeringen.",
        "afvalredenTender": "Alleen bij waterschappen."
      },
      {
        "id": "ws-heffing-gegevens",
        "titel": "Gegevens voor waterschapsbelastingen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier gebruikt gegevens uit WOZ en kadaster alleen voor het opleggen en innen van waterschapsheffingen.",
          "Leverancier legt elke wijziging van een aanslag vast en kan dit per aanslag tonen."
        ],
        "toelichting": "Heffing raakt direct het vermogen van burgers. Fouten zijn te herleiden als alles is vastgelegd.",
        "bron": "Waterschapswet art. 115 (heffingen); Invorderingswet 1990 art. 2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Waterschapswet art. 115 (heffingen); Invorderingswet 1990 art. 2. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: Waterschapswet art. 115.",
          "feiten": "Deze eis hoort bij 2 tendersoorten, zoals Waterschapsbelastingen en heffing en Taxatie WOZ en gemeentelijke belastingen. Het gaat om gegevens zoals Gemeentelijke belastingen, WOZ-waarde en objectgegevens, Kadaster / BRK en Invordering en kwijtschelding. De tendersoorten hebben beschermingsniveau 2. Heffing raakt het vermogen van burgers. Een fout kan geld kosten. Een bezwaar vraagt dat alles terug te vinden is.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 3. De eis geldt op niveau 2 en 3. Vastleggen van berekeningen is een lichte last. Eigen afleiding: de wettelijke artikelen geven de heffingsbevoegdheid, niet de eis aan logging. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat fouten alleen herstelbaar zijn als alles is vastgelegd."
        },
        "alsTender": [
          "ws-belasting",
          "fys-woz"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat belastinggegevens van inwoners onbevoegd worden gebruikt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": true,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "Waterschapswet art. 115",
        "afvalredenNiveau": "Onder niveau 2 zijn er geen WOZ- en kadastergegevens voor heffingen.",
        "afvalredenTender": "Alleen bij waterschapsbelastingen."
      },
      {
        "id": "ws-dijk-aanbesteding",
        "titel": "Prestatiecontract en risicoverdeling bij dijkversterking",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "De risicoverdeling volgt UAV-GC 2005 met de aanvullingen in dit artikel.",
          "Leverancier meldt geotechnische onzekerheden direct en stelt voor hoe die worden aangepakt."
        ],
        "toelichting": "Dijkversterking kent grote onzekerheid in de ondergrond. Duidelijke risicoverdeling voorkomt discussie achteraf.",
        "bron": "UAV-GC 2005 art. 4 en 26",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "UAV-GC 2005 art. 4 en 26. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet. Artikelnummer niet gecontroleerd voor: UAV-GC 2005 art. 4 en 26.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals Waterkeringen en dijkversterking, Grond-, weg- en waterbouw en Provinciale wegen en kunstwerken. Het gaat om gegevens zoals Vitale infrastructuur Rijkswaterstaat, Basisregistratie Ondergrond, BGT / BRT / BRK-kadaster en Bodeminformatie / milieuvergunningen. De tendersoorten hebben beschermingsniveau 1 en 3. Dijkversterking kent grote onzekerheid in de ondergrond. Zonder risicoverdeling volgt een geschil.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 0 tot en met 1. De eis geldt op niveau 0 en 1. Het is een aanbestedingskundige eis die niet over gegevens gaat. Eigen afleiding: de UAV-GC is een modelvoorwaarde, geen wet. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij onzekerheid vooraf verdeelt."
        },
        "alsTender": [
          "ws-keringen",
          "fys-gww",
          "prov-wegen"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat dijkwerken zonder passende bouwvoorwaarden en kennis worden uitgevoerd.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": "Alleen bij dijkverbetering met UAV-GC."
      },
      {
        "id": "sanctiebestendigheid",
        "titel": "Bestendigheid tegen sancties en blokkades",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt {{opdrachtgever}} onmiddellijk als een sanctie, blokkade of ander besluit van een overheid buiten de Europese Unie de dienstverlening aan {{opdrachtgever}} of aan een van haar gebruikers of beheerders kan raken.",
          "Leverancier zet de dienst in dat geval voort, of geeft {{opdrachtgever}} een overgangsperiode van ten minste [INVULLEN: aantal] maanden om de gegevens en de dienst over te dragen. Leverancier stopt of beperkt de dienst niet zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.",
          "Leverancier legt schriftelijk vast welke sanctieregimes en buitenlandse verzoeken hij volgt en wat dat voor de dienst betekent. Dit staat in het exitplan (bijlage F)."
        ],
        "toelichting": "Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort.",
        "bron": "Executive Order 14203 (Federal Register, 90 FR 9369, 12 februari 2025); VNG position paper digitale autonomie (oktober 2025); Rijksoverheid, Visie Digitale autonomie (12 december 2025)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Executive Order 14203 (IEEPA-sancties tegen het ICC) verbiedt het verstrekken van diensten aan geblokkeerde personen. De bron beschrijft niet dat een leverancier een dienst stopt. De eis zelf is een eigen afleiding.",
          "feiten": "De sanctie tegen het ICC is een bevestigd feit. Of Microsoft in het geval van de ICC-aanklager de toegang heeft ingetrokken is betwist: Microsoft zei in februari 2026 in het Britse parlement dat het ICC zelf besloot, en corrigeerde dat later. De eis steunt dus op het risico, niet op een vaststaand voorval.",
          "afweging": "De eis legt niets op wat de leverancier niet kan voldoen als hij onder Europees recht valt. Hij vraagt melding, een overgangsperiode en een vastgelegd beleid. Dat is proportioneel vanaf niveau 2, waar een stopgezette dienst een kritiek proces raakt. Onder niveau 2 volstaat het exitplan.",
          "conclusie": "Opnemen vanaf niveau 2. Het sanctierisico is concreet, maar het voorval met Microsoft is betwist en wordt niet als feit gebruikt."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat de dienst stopt doordat een buitenlandse overheid sancties of handelsbeperkingen oplegt aan de leverancier.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-TS-02",
          "SVB-A-TS-04"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 verwerkt de dienst geen gegevens waarvan een stopzetting het proces kritiek raakt; het eenvoudige exitplan volstaat.",
        "afvalredenTender": ""
      },
      {
        "id": "buitenlandse-bevelen",
        "titel": "Buitenlandse bevelen en de CLOUD Act",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier legt schriftelijk vast welke wetgeving buiten de Europese Unie hem kan dwingen gegevens van {{opdrachtgever}} te verstrekken, waaronder de Amerikaanse CLOUD Act en FISA Section 702, en of hij of een groepsmaatschappij daaronder valt.",
          "Krijgt Leverancier of een groepsmaatschappij een bevel om gegevens te verstrekken, dan meldt Leverancier dit vooraf aan {{opdrachtgever}}, voor zover de wet dat toelaat, en vecht hij het bevel aan met alle beschikbare rechtsmiddelen. Leverancier verstrekt niet meer dan strikt verplicht.",
          "Leverancier rapporteert jaarlijks hoeveel bevelen hij heeft ontvangen en hoe hij daarop heeft gereageerd, voor zover de wet dat toelaat.",
          "Leverancier bewaart de versleutelingssleutels van de meest gevoelige gegevens niet op een manier waarop een buitenlands bevel ze kan afdwingen. Dit is verplicht vanaf SEAL-3."
        ],
        "toelichting": "Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken.",
        "bron": "AVG art. 48; Amerikaanse CLOUD Act (2018); FISA Section 702; EU Cloud Sovereignty Framework, SOV-2",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "AVG art. 48 (een bevel uit een derde land geldt alleen via een internationale overeenkomst); CMS, White Paper over de CLOUD Act (reikwijdte en conflictprocedure); Brookings over FISA 702. De eis zelf is een eigen afleiding.",
          "feiten": "De CLOUD Act reikt ook tot gegevens buiten de VS. Een leverancier kan het bevel laten intrekken of wijzigen via een conflictprocedure, onder drie voorwaarden. Zonder EU-VS-overeenkomst is er geen bestuurlijk verweer. De wettelijke grondslag van FISA 702 is tijdelijk en politiek omstreden; de status in april 2026 is niet door ons vastgesteld.",
          "afweging": "De bestaande eis \"Verzoeken van buitenlandse autoriteiten\" vraagt alleen melding en aanvechten. Deze eis voegt vastlegging van de wetgeving, rapportage en sleutelbeheer toe. Sleutelbeheer is zwaar en past alleen bij de meest gevoelige gegevens. Daarom is lid 4 beperkt tot SEAL-3 en hoger.",
          "conclusie": "Opnemen vanaf niveau 2; lid 4 alleen vanaf SEAL-3. Controleer lid 1 bij elke herijking, omdat de juridische situatie snel verschuift."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een buitenlandse bevel persoonsgegevens bij de leverancier opeist zonder dat de opdrachtgever het weet.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 48",
        "afvalredenNiveau": "Onder niveau 2 is de bestaande eis \"Verzoeken van buitenlandse autoriteiten\" genoeg.",
        "afvalredenTender": ""
      },
      {
        "id": "combinatievorming",
        "titel": "Combinaties en onderaanneming toestaan",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Inschrijvers mogen zich met anderen verenigen in een combinatie. Een combinatie wijst één hoofdaannemer aan die voor het geheel aanspreekbaar is.",
          "Een inschrijver mag een beroep doen op de capaciteiten van een onderaannemer voor een deel van de opdracht. De inschrijver blijft volledig verantwoordelijk.",
          "De inschrijver noemt in de inschrijving elke onderaannemer met rol en SEAL-niveau. Voor onderaannemers die gegevens verwerken gelden dezelfde eisen aan plaats van verwerking en rechtsmacht als voor de inschrijver."
        ],
        "toelichting": "Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar.",
        "bron": "Gids Proportionaliteit (2016), combinatievorming en percelen; Aanbestedingswet 2012 (onderaanneming, niet op artikel gecontroleerd); EU Cloud Sovereignty Framework, SOV-5",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Gids Proportionaliteit 2016, p. 24-25: combinatievorming vraagt veel van het MKB. De exacte bepalingen over onderaanneming in de Aanbestedingswet 2012 zijn niet gecontroleerd. Lees paragraaf 3.5.4 van de Gids voor gebruik.",
          "feiten": "In de gunning van de Europese Commissie (april 2026) kregen Post/OVHcloud/CleverCloud, STACKIT en Scaleway SEAL-3 en Proximus/S3NS SEAL-2. Dat zijn deels samenwerkingen. Het aandeel Amerikaanse technologie in een consortium met een grote Amerikaanse partij (bijvoorbeeld Bleu) is niet door ons vastgesteld.",
          "afweging": "Toestaan voorkomt uitsluiting van kleine Europese aanbieders. De eis aan de hoofdaannemer en de openheid over onderaannemers beperken het risico op een zwakke schakel. De eis past bij elk niveau waar de aanbesteding de markt kan beperken.",
          "conclusie": "Opnemen. De eis is een aanbestedingsvoorwaarde en hoort in het bestek, niet in de overeenkomst."
        },
        "vorm": "gunning",
        "verband": "Dekt het risico dat te weinig Europese aanbieders alleen kunnen inschrijven, en stimuleert samenwerking in een combinatie.",
        "letop": "geen",
        "svb": [
          "SVB-B-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: bij elke aanbesteding boven de drempel mag de markt niet onnodig worden beperkt.",
        "afvalredenTender": ""
      },
      {
        "id": "percelen-datacompartiment",
        "titel": "Percelen per datacompartiment",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "De opdracht is verdeeld in percelen per dienstonderdeel of datacompartiment, zoals hosting, platform en applicatie, of per SEAL-niveau van de gegevens.",
          "Een inschrijver mag op [INVULLEN: aantal] percelen winnen. {{opdrachtgever}} wijst percelen toe volgens de regels in het bestek.",
          "Voegt {{opdrachtgever}} percelen samen, dan staat de motivering in het aanbestedingsdossier."
        ],
        "toelichting": "Niet alle gegevens in één systeem hebben hetzelfde niveau nodig. Met percelen kan de gevoelige laag bij een Europese aanbieder en de rest bij een andere partij. Dat houdt de eisen in verhouding.",
        "bron": "Gids Proportionaliteit (2016), percelen; Aanbestedingswet 2012 art. 1.10 en 1.10a (niet op artikel gecontroleerd voor 1.10a)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Gids Proportionaliteit 2016: een geclusterde opdracht wordt in beginsel in percelen verdeeld; samenvoeging moet gemotiveerd worden. Een maximum aantal percelen per inschrijver kan proportioneel zijn. De indeling \"per datacompartiment\" is onze afleiding.",
          "feiten": "Het marktaandeel van Europese aanbieders is volgens de bron laag. Een enkel groot perceel sluit hen uit. De cijfers zijn van juli 2025 en dienen als indicatie.",
          "afweging": "Splitsen maakt zware eisen alleen waar nodig mogelijk. Het kost meer regie en meer overdrachten tussen leveranciers. Daarom pas vanaf niveau 2, waar de eisen zwaar genoeg zijn om de moeite te rechtvaardigen.",
          "conclusie": "Opnemen vanaf niveau 2, in het bestek. Motiveer elke samenvoeging."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een hoog niveau voor de hele opdracht wordt geeist terwijl het voor een klein deel nodig is.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 zijn de eisen licht genoeg om in één perceel te blijven.",
        "afvalredenTender": ""
      },
      {
        "id": "marktconsultatie",
        "titel": "Marktconsultatie bij zware eisen",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "{{opdrachtgever}} voert vóór publicatie een marktconsultatie uit over de eisen vanaf SEAL-3 en publiceert het verslag bij de aanbestedingsstukken.",
          "Uit de consultatie blijkt of ten minste [INVULLEN: aantal] aanbieders de eisen kunnen leveren. Zo niet, dan past {{opdrachtgever}} de eisen aan, of kiest voor een groeipad volgens artikel \"Groeipad naar een hoger SEAL-niveau\".",
          "De consultatie leidt niet tot een verkapte selectie: alle deelnemers krijgen dezelfde informatie."
        ],
        "toelichting": "De Europese markt is nog niet voor alle onderdelen klaar voor SEAL-3 en SEAL-4. Een eis die niemand kan leveren, levert niets op. Een consultatie laat dat vooraf zien.",
        "bron": "Gids Proportionaliteit (2016), marktconsultatie; Commissie, Commission advances cloud sovereignty through strategic procurement (17 april 2026); Aanbestedingswet 2012",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Gids Proportionaliteit 2016: marktconsultatie is nodig om doel en inkoopstrategie af te stemmen op de markt; ze moet transparant zijn en mag geen verkapte selectie zijn. De keuze voor SEAL-3 als drempel is onze afleiding.",
          "feiten": "In de gunning van de Commissie haalden vier aanbieders SEAL-3 en een SEAL-2. Voor SEAL-4 is in de bronnen geen aanbieder gevonden. De SEAL-status van afzonderlijke aanbieders is niet door ons gecontroleerd.",
          "afweging": "Een consultatie kost tijd en is bij lichte eisen niet nodig. Vanaf SEAL-3 is de leveranciersmarkt klein genoeg om haar nodig te maken.",
          "conclusie": "Opnemen vanaf niveau 3, in het bestek."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een niveau wordt geeist dat de markt niet kan leveren, waardoor de aanbesteding mislukt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is de leveranciersmarkt groot genoeg en is een aparte consultatie niet in verhouding.",
        "afvalredenTender": ""
      },
      {
        "id": "groeipad-seal",
        "titel": "Groeipad naar een hoger SEAL-niveau binnen de looptijd",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "De dienst voldoet bij de start aan SEAL-[INVULLEN: startniveau] en uiterlijk op [INVULLEN: datum] aan SEAL-[INVULLEN: doelniveau].",
          "Leverancier legt bij inschrijving een plan voor, met tussenstappen en de datum waarop elke stap klaar is.",
          "Haalt Leverancier het doelniveau niet op de vastgestelde datum, dan mag {{opdrachtgever}} de overeenkomst beëindigen volgens artikel \"Opzegging en ontbinding\", of een boete opleggen van [INVULLEN: bedrag]."
        ],
        "toelichting": "De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn.",
        "bron": "Toezichthouders ACM, AFM, AP, DNB en RDI, De route naar digitale autonomie (10 juli 2026); EU Cloud Sovereignty Framework",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "De toezichthouders accepteren volgens de bron tijdelijke concessies op kwaliteit of kosten in een transitieperiode. De vorm met vaste datum en ontbindingsrecht is onze afleiding.",
          "feiten": "Het niveau van de dienst is bij de Commissie getoetst per doelstelling. Een hoger niveau halen binnen de looptijd kost de leverancier investeringen. Of dat haalbaar is, is niet vastgesteld.",
          "afweging": "Een groeipad is eerlijker dan een eis die niemand haalt of die niemand toetst. Het risico is dat de leverancier de datum niet haalt; daarom staat er een gevolg bij.",
          "conclusie": "Opnemen vanaf niveau 2 als de markt het doelniveau nog niet kan leveren."
        },
        "vorm": "gunning",
        "verband": "Dekt het risico dat een hoog niveau nu niet haalbaar is, door een groeipad naar een hoger niveau mogelijk te maken.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt af als het doelniveau bij de start al wordt geleverd of onder niveau 2 ligt.",
        "afvalredenTender": ""
      },
      {
        "id": "gunning-soevereiniteit",
        "titel": "Gunningscriterium soevereiniteit boven het minimum",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Naast het minimumniveau uit dit contract weegt {{opdrachtgever}} de mate van soevereiniteit mee in de gunning, met een gewicht van [INVULLEN: percentage] van de punten.",
          "Een inschrijver krijgt punten per doelstelling SOV-1 tot en met SOV-8 voor het niveau boven het minimum, met vaste scoreregels in het bestek en onderbouwing per punt.",
          "Een inschrijver die het minimumniveau niet haalt, wordt niet beoordeeld op dit criterium maar uitgesloten."
        ],
        "toelichting": "Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is.",
        "bron": "Toezichthouders, De route naar digitale autonomie (10 juli 2026); HSF Kramer over de conceptverordening Europese aanbestedingen (september 2026); VNG position paper (oktober 2025); EU Cloud Sovereignty Framework",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "De toezichthouders roepen op autonomie mee te wegen als kwaliteitscriterium. Het conceptvoorstel van de Commissie eist dat kwaliteitscriteria in totaal minimaal 30 procent van de punten bepalen. Dat geldt voor kwaliteit als geheel, niet voor autonomie alleen. Het percentage voor autonomie is onze keuze.",
          "feiten": "Het VNG-position paper stelt dat een gemeente nu zonder wettelijke grondslag autonomie als gunningscriterium kan opnemen, mits er verband is met de opdracht. Het conceptvoorstel is nog geen recht.",
          "afweging": "Het gewicht is een bestuurlijke keuze die we niet vastleggen. Een te hoog gewicht kan de markt beperken. Daarom blijft het percentage open.",
          "conclusie": "Opnemen vanaf niveau 2 in het bestek. Het gewicht en de scoreregels vult de inkoper in en motiveert."
        },
        "vorm": "gunning",
        "verband": "Dekt het risico dat inschrijvers boven het minimumniveau niet worden beloond, waardoor de markt niet gestimuleerd wordt.",
        "letop": "geen",
        "svb": [],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is het minimum genoeg en weegt autonomie niet mee in de gunning.",
        "afvalredenTender": ""
      },
      {
        "id": "exit-portabiliteit",
        "titel": "Exit en portabiliteit met open standaarden",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier levert alle gegevens, instellingen en koppelingen in een open, gedocumenteerd formaat dat ook zonder Leverancier bruikbaar is, uiterlijk [INVULLEN: termijn] na verzoek en kosteloos.",
          "Leverancier gebruikt open standaarden en open interfaces, zodat {{opdrachtgever}} de dienst kan vervangen of een deel ervan door een ander kan laten uitvoeren.",
          "Voor werkplek, identiteits- en toegangsbeheer en platformhosting geeft Leverancier in de inschrijving een Europees alternatief of een uitgewerkt exitpad aan.",
          "Leverancier werkt mee aan een proefmigratie van [INVULLEN: omvang] voordat de overeenkomst is gegund of in het eerste jaar."
        ],
        "toelichting": "Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar.",
        "bron": "VNG position paper (oktober 2025); toezichthouders, De route naar digitale autonomie (10 juli 2026); Data Act hoofdstuk VI; GIBIT 2025 art. 22; EU Cloud Sovereignty Framework, SOV-4",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "VNG: eigendom van data en exitvoorwaarden contractueel vastleggen; open formaat binnen een vaste termijn; voor werkplek, IAM/SSO en platformhosting een Europees alternatief of een gedocumenteerd exitplan. Toezichthouders: open standaarden, interoperabiliteit en portabiliteit, geen volledige technologische onafhankelijkheid. De Data Act-verwijzing is niet op artikel gecontroleerd.",
          "feiten": "Het kabinet wil volgens de Visie dat de overheid kan overstappen als een leverancier uitvalt of niet voldoet. De Visie geeft geen toetsbare criteria.",
          "afweging": "Dit gaat verder dan de bestaande eis \"Overdracht van gegevens\", omdat het ook koppelingen en open interfaces omvat. Lid 4 kost de leverancier moeite en is daarom beperkt tot vanaf niveau 2 en moet in verhouding staan tot de omvang van de opdracht.",
          "conclusie": "Opnemen vanaf niveau 2. Lid 3 alleen bij de drie genoemde categorieën."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens bij de uitstap niet in een bruikbaar formaat worden overgedragen.",
        "letop": "geen",
        "svb": [
          "SVB-B-TS-09"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 volstaat de bestaande eis \"Overdracht van gegevens\".",
        "afvalredenTender": ""
      },
      {
        "id": "dpf-onafhankelijk",
        "titel": "Geen afhankelijkheid van het Data Privacy Framework",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier verwerkt de gegevens binnen de Europese Unie en baseert doorgifte naar een land buiten de Europese Unie niet uitsluitend op het EU-VS Data Privacy Framework.",
          "Valt het Data Privacy Framework weg, dan blijft de dienst werken zonder wijziging van de plaats van verwerking en zonder extra kosten voor {{opdrachtgever}}."
        ],
        "toelichting": "Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen.",
        "bron": "Europees Gerecht, Latombe tegen Commissie (uitspraak 2025); AVG art. 44 tot 46; EU Cloud Sovereignty Framework, SOV-3",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "IAPP over het arrest van het Gerecht: de klacht tegen het Data Privacy Framework is afgewezen. Of hoger beroep is ingesteld staat niet in de bron. Max Schrems (noyb) bekijkt nieuwe stappen, wat niet hetzelfde is als hoger beroep.",
          "feiten": "Het DPF is nu een geldige grondslag. Het is een juridische basis die kan wegvallen. De eis anticipeert daarop zonder het DPF nu te verbieden.",
          "afweging": "De eis is licht: opslag in de EU en geen enkele grondslag. Hij kost een leverancier die al in de EU verwerkt niets. Vanaf niveau 2 past hij bij persoonsgegevens met een hogere gevoeligheid.",
          "conclusie": "Opnemen vanaf niveau 2."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat doorgifte naar de VS blijft steunen op een besluit dat kan worden ingetrokken.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 44 tot 46",
        "afvalredenNiveau": "Onder niveau 2 is de eis aan plaats van verwerking uit artikel \"Plaats van verwerking\" genoeg.",
        "afvalredenTender": ""
      },
      {
        "id": "ketenafhankelijkheid-laag",
        "titel": "Afhankelijkheden per laag en niet-EU-aandeel",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier of de combinatie geeft per laag (datacenter, platform, software) aan welke partijen betrokken zijn, waar die gevestigd zijn en wie de zeggenschap heeft.",
          "Is een partij buiten de Europese Unie betrokken bij een laag, dan geeft Leverancier het aandeel van de technologie en de zeggenschap van die partij aan en legt hij vast welke gevolgen dat heeft voor de rechtsmacht over de gegevens.",
          "Leverancier meldt een wijziging van deze gegevens binnen [INVULLEN: aantal] dagen."
        ],
        "toelichting": "Een Europese naam zegt niet wie de technologie levert. Alleen per laag zie je waar de afhankelijkheid zit.",
        "bron": "Commissiekader Sovereign Cloud (SEAL), de acht doelstellingen; Commission advances cloud sovereignty through strategic procurement (17 april 2026); SAP News over Bleu (maart 2026)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "De Commissie vroeg in haar aanbesteding de leveranciersketen en afhankelijkheden per laag. Het kader noemt de acht doelstellingen. De SAP-bron beschrijft de eigendomsstructuur van Bleu niet; de vraag naar het Amerikaanse aandeel is onze afleiding.",
          "feiten": "De bestaande eis \"Inzicht in de keten\" vraagt een overzicht van softwareonderdelen. Deze eis voegt toe: de zeggenschap per laag en het niet-EU-aandeel. Een consortium met een grote Amerikaanse partij kan onder SEAL-2 vallen terwijl het zich Europees noemt.",
          "afweging": "De eis is zwaar voor aanbieders die geen overzicht hebben. Ze past daarom vanaf niveau 3, waar het bestaande overzicht al geldt.",
          "conclusie": "Opnemen vanaf niveau 3."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een lager gelegen onderdeel (hosting, software) onder niet-Europees recht valt, terwijl de bovenste laag Europees lijkt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-C-OS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 volstaat het overzicht van onderaannemers uit artikel \"Subverwerkers en onderaannemers\".",
        "afvalredenTender": ""
      },
      {
        "id": "bewijs-actueel",
        "titel": "Actueel bewijs en jaarlijkse herijking",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier toont zijn SEAL-niveau en certificaten aan met bewijs dat geldig is op de datum van inschrijving, en verwijst naar de officiële lijst of de uitgever van het certificaat.",
          "Heeft Leverancier een kwalificatie die nog loopt, dan geeft hij de verwachte datum van afronding en een bewijs van de aanvraag. {{opdrachtgever}} behandelt dit als voorwaardelijk.",
          "Leverancier vernieuwt het bewijs jaarlijks en bij elke wijziging van de dienst. {{opdrachtgever}} herijkt de risicoanalyse jaarlijks, omdat de juridische situatie rond buitenlandse toegang verandert."
        ],
        "toelichting": "Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu.",
        "bron": "ANSSI, lijst gekwalificeerde SecNumCloud-diensten; Commissiekader Sovereign Cloud (SEAL); Brookings over FISA 702",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "Uit de bronnen over SecNumCloud blijkt dat de status van een aanbieder (bijvoorbeeld S3NS) verschilt per bron. Verifieer altijd via de officiële lijst. De jaarlijkse herijking is onze afleiding.",
          "feiten": "De SEAL-status van afzonderlijke aanbieders is niet door ons gecontroleerd. De status van FISA 702 in april 2026 is niet door ons vastgesteld.",
          "afweging": "De eis kost weinig en voorkomt dat een verouderde claim de gunning bepaalt. De herijking is een taak van de opdrachtgever zelf.",
          "conclusie": "Opnemen vanaf niveau 2."
        },
        "vorm": "geschiktheid",
        "verband": "Dekt het risico dat een inschrijver een niveau claimt met een verouderd of ontbrekend certificaat.",
        "letop": "kan-markt-beperken",
        "motivering_knockout": "Zonder actueel bewijs van de gestelde niveaus is niet te toetsen of de overige eisen worden gehaald; het bewijs is een geldig document, geen extra bijzondere eis.",
        "svb": [
          "SVB-A-OS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 volstaat het certificaat uit artikel \"Controle\".",
        "afvalredenTender": ""
      },
      {
        "id": "europese-jurisdictie-uitsluiting",
        "titel": "Europese jurisdictie als toelatingseis bij vitale diensten",
        "hoofdstuk": "Afhankelijkheid en markt",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Voor deze opdracht vallen de inschrijver en de hoofdverwerker uitsluitend onder het recht van een lidstaat van de Europese Unie of de EER. Een inschrijver die dat niet kan aantonen, wordt uitgesloten van de gunning.",
          "De inschrijver toont dit aan met de verklaring uit bijlage E."
        ],
        "toelichting": "Voor vitale diensten is Europese rechtsmacht een randvoorwaarde. Een uitsluiting moet daarom vooraf in het bestek staan en onderbouwd zijn.",
        "bron": "Toezichthouders, De route naar digitale autonomie (10 juli 2026); Aanbestedingswet 2012 art. 1.10 (proportionaliteit); Rijksoverheid cloudbeleid (3 juli 2026)",
        "status": "afgeleid",
        "motivering": {
          "grondslag": "De toezichthouders noemen autonomie een randvoorwaarde voor vitale infrastructuur en diensten. Het kan volgens de bron als uitsluitingscriterium voor vitale diensten en als wegingsfactor voor overige diensten. Of een uitsluiting in uw geval proportioneel is, hangt af van de opdracht en is niet door ons getoetst.",
          "feiten": "Het conceptvoorstel van de Commissie staat beperking tot EU-operators toe, maar is nog geen recht. Het Rijk raadt het gebruik van niet-EU-aanbieders af voor kritieke organisaties.",
          "afweging": "Uitsluiting is de zwaarste maatregel en moet in verhouding staan tot de opdracht. Ze past alleen bij SEAL-3 en hoger en bij vitale diensten. Bij andere diensten is weging via het gunningscriterium de lichtere keuze.",
          "conclusie": "Opnemen vanaf niveau 3 en alleen bij een vitale dienst. Motiveer de proportionaliteit in het dossier."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat een niet-Europese aanbieder met een Europese tussenlaag toch onder vreemd recht blijft vallen.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-C-OS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 of bij een niet-vitale dienst volstaat weging via het gunningscriterium.",
        "afvalredenTender": ""
      }
    ],
    "bijlagen": [
      {
        "id": "bijlage-a",
        "titel": "Bijlage A: Gegevens in dit contract",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "inhoud": [
          "Deze overeenkomst geldt voor de volgende gegevens: {{gegevens}}.",
          "Indeling: {{niveau}} ({{niveaunaam}})."
        ],
        "toelichting": "Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf.",
        "bron": "Eigen opzet",
        "motivering": {
          "grondslag": "Art. 1.10 Aanbestedingswet 2012; eigen opzet.",
          "feiten": "Het contract moet weten welke gegevens op welk niveau vallen. Alleen namen van kolommen en soorten, nooit de gegevens zelf.",
          "afweging": "Deze lijst begrenst de dure eisen tot de gegevens die ze nodig hebben. Dat is de praktische uitwerking van proportionaliteit.",
          "conclusie": "De bijlage is nodig op elk niveau."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat onduidelijk is voor welke gegevens en op welk niveau het contract geldt.",
        "letop": "geen",
        "svb": [
          "SVB-A-DS-04",
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "bijlage-b",
        "titel": "Bijlage B: Verwerkersovereenkomst (kern)",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": [
          "persoonsgegevens",
          "bijzonder"
        ],
        "inhoud": [
          "Gebruik de standaard verwerkersovereenkomst van uw organisatie: [INVULLEN: VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel].",
          "Ten minste opnemen: onderwerp en duur van de verwerking; soort persoonsgegevens en betrokkenen; verwerking alleen op instructie; geheimhouding; beveiligingsmaatregelen; regels voor subverwerkers; hulp bij verzoeken van betrokkenen en bij meldingen van inbreuken; teruggave of wissen na afloop; medewerking aan audits."
        ],
        "toelichting": "De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen.",
        "bron": "AVG art. 28 lid 3; ESB eis 52",
        "motivering": {
          "grondslag": "Art. 28 lid 3 AVG; ESB eis 52; VNG Standaard Verwerkersovereenkomst (alleen op naam gecontroleerd).",
          "feiten": "Vanaf niveau 1 verwerkt de leverancier persoonsgegevens namens de opdrachtgever.",
          "afweging": "De wet verplicht deze inhoud. De modeltekst is bewust niet overgenomen. De opdrachtgever gebruikt het eigen model. De opsomming is mijn samenvatting van artikel 28 lid 3.",
          "conclusie": "De bijlage is verplicht en proportioneel vanaf niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat verwerkingen en doelen niet vastliggen, wat de verwerkersovereenkomst onbruikbaar maakt.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 3",
        "afvalredenNiveau": "Onder niveau 1 is er geen verwerkersovereenkomst nodig.",
        "afvalredenTender": ""
      },
      {
        "id": "bijlage-c",
        "titel": "Bijlage C: Service levels",
        "niveaus": [
          "seal0",
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "inhoud": [
          "Beschikbaarheid: [INVULLEN: percentage per maand].",
          "Hersteltijd: [INVULLEN: uren]. Maximaal gegevensverlies: [INVULLEN: periode].",
          "Helpdesk: [INVULLEN: dagen en tijden]. Storingsdienst: [INVULLEN].",
          "Rapportage: [INVULLEN: frequentie]."
        ],
        "toelichting": "Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies.",
        "bron": "ESB eis 66 t/m 69",
        "motivering": {
          "grondslag": "ESB eis 66 tot en met 69. Getallen blijven open.",
          "feiten": "Beschikbaarheid, herstel en helpdesk bepalen de dagelijkse kwaliteit.",
          "afweging": "De vergelijking met Hilversum is alleen ter oriëntatie. De opdrachtgever kiest per dienst. Hogere waarden zijn duurder.",
          "conclusie": "De bijlage is proportioneel op elk niveau."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat dienstniveaus niet meetbaar zijn, waardoor ze niet af te dwingen zijn.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.",
        "afvalredenTender": ""
      },
      {
        "id": "bijlage-d",
        "titel": "Bijlage D: Subverwerkers en locaties",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "inhoud": [
          "Per subverwerker of onderaannemer: naam, vestigingsland, land van uiteindelijke zeggenschap, taak, locatie van verwerking.",
          "[INVULLEN: tabel door Leverancier]"
        ],
        "toelichting": "Zonder deze lijst is het niveau van de keten niet te beoordelen.",
        "bron": "AVG art. 28 lid 2; GIBIT 2025 art. 25",
        "motivering": {
          "grondslag": "Art. 28 lid 2 AVG; GIBIT 2025 art. 25.",
          "feiten": "De keten en de locaties bepalen het werkelijke niveau.",
          "afweging": "Zonder lijst van subverwerkers en landen is het niveau niet te beoordelen. Het opstellen is weinig werk voor een leverancier die zijn keten kent. Op niveau 0 is de lijst niet nodig.",
          "conclusie": "De bijlage is proportioneel vanaf niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de lijst van onderaannemers niet bekend is of niet wordt bijgehouden.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-A-DS-03",
          "SVB-B-OS-05",
          "SVB-B-DS-01"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 28 lid 2",
        "afvalredenNiveau": "Onder niveau 1 is er geen subverwerker of locatie om te beschrijven.",
        "afvalredenTender": ""
      },
      {
        "id": "bijlage-e",
        "titel": "Bijlage E: Soevereiniteitsverklaring",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "inhoud": [
          "Leverancier verklaart: (1) waar hij is gevestigd en wie de uiteindelijke zeggenschap heeft; (2) aan welke wetgeving van buiten de EU hij, zijn groep en zijn onderaannemers zijn onderworpen; (3) waar gegevens, back-ups en sleutels zich bevinden; (4) van waaruit beheer en beveiligingstoezicht plaatsvinden; (5) van welke partijen buiten de EU de dienst afhankelijk is.",
          "Leverancier vernieuwt deze verklaring jaarlijks en bij elke wijziging. Een onjuiste verklaring is een tekortkoming."
        ],
        "toelichting": "De vijf punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader.",
        "bron": "EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SOV-1 tot en met SOV-5. Eigen afleiding bij de vijf punten.",
          "feiten": "Vanaf niveau 2 is het niveau de reden voor het contract. De opdrachtgever moet weten wie de leverancier is en welk recht erop kan werken.",
          "afweging": "Een verklaring is het lichtste middel om dit vast te leggen. Een onjuiste verklaring is een tekortkoming, waardoor de leverancier zich eraan houdt. Op niveau 1 is zo een verklaring te veel.",
          "conclusie": "De bijlage is proportioneel vanaf niveau 2."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat bewijsstukken van het niveau niet als vaste bijlage bij het contract zijn gevoegd.",
        "letop": "geen",
        "svb": [
          "SVB-A-OS-05",
          "SVB-A-OS-06",
          "SVB-B-OS-13",
          "SVB-C-OS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een soevereiniteitsverklaring niet nodig bij persoonsgegevens van laag risico.",
        "afvalredenTender": ""
      },
      {
        "id": "bijlage-f",
        "titel": "Bijlage F: Exitplan",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "inhoud": [
          "Het exitplan beschrijft ten minste: aanleidingen (einde contract, faillissement, overname, ontbinding); stappen en termijnen; formaat en wijze van overdracht van gegevens; ondersteuning door Leverancier en de kosten; voortzetting van de dienst tijdens de overstap; vernietiging van gegevens na afloop.",
          "[INVULLEN: exitplan van Leverancier]"
        ],
        "toelichting": "Op niveau 3 en 4 wordt het plan jaarlijks getest.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29",
        "motivering": {
          "grondslag": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026.",
          "feiten": "Bij einde van het contract, faillissement of overname moet de dienst doorgaan.",
          "afweging": "De inhoud staat los van het niveau, maar de test is zwaarder op niveau 3 en 4. Op niveau 0 volstaat de overdracht van gegevens.",
          "conclusie": "De bijlage is proportioneel vanaf niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat het beveiligingsniveau, de maatregelen en meldprocedure niet vastliggen.",
        "letop": "geen",
        "svb": [
          "SVB-A-TS-04",
          "SVB-A-TS-07",
          "SVB-B-TS-02",
          "SVB-C-TS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 is er geen exitplan nodig bij alleen openbare gegevens.",
        "afvalredenTender": ""
      }
    ],
    "svbMaatregelen": [
      {
        "id": "SVB-A-DS-01",
        "titel": "Informatiebeveiliging en toegangsbeperking",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.03.01 / 8.03.02 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "beveiliging-0",
          "beveiliging-1"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-DS-02",
        "titel": "Basislogging ingericht",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.15.01 t/m 8.15.04 | basis",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Logging richt zich op de eigen inrichting van de organisatie; het contract regelt alleen de logging van de leverancier via de beveiligingsbijlage."
      },
      {
        "id": "SVB-A-DS-03",
        "titel": "Verwerking en datalocatie contractueel herleidbaar",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "verwerkersrelatie",
          "doelbinding",
          "locatie-1",
          "subverwerkers-1",
          "subverwerkers-2",
          "ict-subverwerkers",
          "dpf-onafhankelijk",
          "bijlage-a",
          "bijlage-b",
          "bijlage-d"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-DS-04",
        "titel": "Inzicht in verwerkte gegevenscategorieën",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "basisregistratie-bsn",
          "bijlage-a"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-DS-05",
        "titel": "Lifecycle-controls voor data",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 / SOV-6 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "doelbinding",
          "vernietiging",
          "soc-bewaartermijn-dossier",
          "arch-bewaren-vernietigen"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-DS-06",
        "titel": "Privileged access op data beperkt en gelogd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 / SOV-4 | SEAL-2 basis",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beperking van beheerrechten op data is een technische maatregel bij de leverancier die we toetsen via het beveiligingscertificaat, niet als aparte eis."
      },
      {
        "id": "SVB-A-DS-07",
        "titel": "BIA en PIA als onderdeel risicoanalyse",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | randvoorwaarde 1.3 / resultaten fase 1 | basis",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "BIA en PIA doet de opdrachtgever zelf voor de aanbesteding; het is geen verplichting voor de leverancier."
      },
      {
        "id": "SVB-A-DS-08",
        "titel": "Monitoring opslag overheidsdata door externe leveranciers",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | randvoorwaarde 5.2 | basis",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Monitoring van opslag is een taak van de eigen regieorganisatie, geen contracteis."
      },
      {
        "id": "SVB-A-DS-09",
        "titel": "Risicoanalyse, classificatie en cryptografie vastgesteld",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | Risicoanalyse, classificatie en cryptografie (Cbw art. 21 lid 3a, h en i; Cbb art. 7, 13 en 16) | wettelijke ondergrens",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "versleuteling-1",
          "versleuteling-2"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-01",
        "titel": "Jaarlijkse leverancierscontrole en auditrecht",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.20.03 / 5.20.04 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "audit-1",
          "audit-2",
          "audit-4",
          "soc-rechtmatigheid",
          "accountant-controle",
          "bewijs-actueel"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-02",
        "titel": "Incidentafhandelingsproces ingericht",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.24.01 t/m 5.24.05 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "incidenten",
          "ict-soc-meldplicht"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-03",
        "titel": "Rollen, verantwoordelijkheden en escalatiepaden vastgelegd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-4 | SEAL-2 basis",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Rollen en escalatiepaden regelt de eigen organisatie; in het contract staat alleen het contactpunt."
      },
      {
        "id": "SVB-A-OS-04",
        "titel": "Incidentafhandeling, logging en monitoring basisniveau",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-4 / SOV-7 | SEAL-2 basis",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Incidentafhandeling en monitoring op basisniveau zijn al gedekt door de meldplicht bij incidenten."
      },
      {
        "id": "SVB-A-OS-05",
        "titel": "Jurisdictionele context beoordeeld",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-2 | SEAL-1/2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "verzoeken",
          "jurisdictie-2",
          "jurisdictie-3",
          "buitenlandse-bevelen",
          "bijlage-e"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-06",
        "titel": "Eigendom en zeggenschap leverancier inzichtelijk",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-1 / SOV-5 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "jurisdictie-3",
          "zeggenschap",
          "bijlage-e"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-07",
        "titel": "Sourcing-leveringsvorm sluit aan op regieorganisatie",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 2.4 / 2.5 | basis",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Aansluiting van de leveringsvorm op de regieorganisatie is een interne keuze van de opdrachtgever."
      },
      {
        "id": "SVB-A-OS-08",
        "titel": "Financiële status leveranciers periodiek gecontroleerd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 5.1 | basis",
        "bestemming": "geschiktheid",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Financiële toetsing van leveranciers hoort bij de selectie (geschiktheidseisen), niet in het contract."
      },
      {
        "id": "SVB-A-OS-09",
        "titel": "Incidentbehandeling schriftelijk vastgelegd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | Incidentenbehandeling (Cbw art. 21 lid 3b; Cbb art. 8) | wettelijke ondergrens",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "incidenten",
          "ict-soc-meldplicht"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-OS-10",
        "titel": "Dreigingsinformatie beoordeeld en gedocumenteerd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | Dreigingsinformatie en beveiligingsadviezen (Cbb art. 17) | wettelijke ondergrens",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Dreigingsinformatie beoordelen is een intern proces van de opdrachtgever."
      },
      {
        "id": "SVB-A-TS-01",
        "titel": "Exit-strategie vastgelegd in contract",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.20.06 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-1",
          "soc-continuiteit-zorg",
          "ict-exit-data-act"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-02",
        "titel": "Back-up en herstelbeleid ingericht",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.13.01 t/m 8.13.04 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "backup",
          "ict-beschikbaarheid"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-03",
        "titel": "Kritieke koppelingen en platformafhankelijkheden in kaart",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-2 basis",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Koppelingen in kaart brengen is werk van de opdrachtgever zelf, vooraf aan de aanbesteding."
      },
      {
        "id": "SVB-A-TS-04",
        "titel": "Minimaal exitplan aanwezig",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-1",
          "sanctiebestendigheid",
          "bijlage-f"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-05",
        "titel": "Leveranciersspecifieke afhankelijkheden zichtbaar gemaakt",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-2 basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "keten-3",
          "groeipad-seal"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-06",
        "titel": "Gebruik van standaarden en interoperabiliteit geborgd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 2.2 / 2.6 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "dataoverdracht",
          "soc-istandaarden",
          "ict-exit-data-act",
          "ict-open-standaarden"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-07",
        "titel": "Formeel exit-plan en uitwijkmogelijkheden bij uitbesteding",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 3.4 / 4.1 | basis",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-1",
          "bijlage-f"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-08",
        "titel": "Bedrijfscontinuïteitsbeleid en herstelafspraken vastgesteld",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | Bedrijfscontinuïteit en crisisbeheer (Cbw art. 21 lid 3c; Cbb art. 9) | wettelijke ondergrens",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "backup",
          "beschikbaarheid",
          "ict-beschikbaarheid",
          "bijlage-c"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-A-TS-09",
        "titel": "Toegangsbeleid en assetbeheer vastgelegd",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | Toegangsbeleid en assetbeheer (Cbw art. 21 lid 3i; Cbb art. 15 en 16) | wettelijke ondergrens",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Toegangsbeleid en assetbeheer zijn maatregelen voor de eigen organisatie, geen leverancierseis."
      },
      {
        "id": "SVB-B-DS-01",
        "titel": "Data inclusief metadata binnen EER — contractueel en technisch",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.1.4 / 5.1.5",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "locatie-2",
          "locatie-4",
          "ws-waterkering-gegevens",
          "bijlage-d"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-02",
        "titel": "Sleutelbeheer onder regie organisatie of goedgekeurde derde",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.4.1",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "versleuteling-2",
          "versleuteling-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-03",
        "titel": "Logintegriteit geborgd",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.15.05 / 8.15.06 | versterkt",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Logintegriteit is een technisch detail dat onder het beveiligingscertificaat valt."
      },
      {
        "id": "SVB-B-DS-04",
        "titel": "Cryptografiebeleid met sleutelbeheerverantwoordelijkheid",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.24.01 / 8.24.04 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "versleuteling-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-05",
        "titel": "Aanvullende transparantie bij support- en beheerdata-toegang",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "DigiD/change-of-control | aanvullend",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Transparantie bij supporttoegang is in het contract gedekt door de regels voor beheer op afstand en toegang van derden."
      },
      {
        "id": "SVB-B-DS-06",
        "titel": "Aanvullende datacontroles waar risico dat vereist",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-pentest",
          "ict-soc"
        ],
        "eisen": [
          "ict-pentest-kader"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-07",
        "titel": "AI-diensten: datagebruik contractueel en technisch beheerst",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-ai",
          "ict-m365",
          "ict-saas",
          "rijk-belasting",
          "rijk-uitkeringen",
          "soc-fraude",
          "soc-reintegratie",
          "vei-camera"
        ],
        "eisen": [
          "soc-geautomatiseerd-besluit",
          "ict-ai-toezicht",
          "ict-ai-geen-training"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-08",
        "titel": "Klantdata exclusief binnen EU — technisch verifieerbaar",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §2 IV | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "locatie-2",
          "locatie-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-DS-09",
        "titel": "Aanvullende contracteisen bij vitale diensten of bijzondere gegevens",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 3.5 | versterkt",
        "bestemming": "nvt-scope",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Dit is een voorwaardelijke verwijzing naar extra eisen; die extra eisen staan al als eigen artikelen."
      },
      {
        "id": "SVB-B-DS-10",
        "titel": "Classificatie en cryptografie gekoppeld aan workload-risicoanalyse",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | classificatie, cryptografie en workloadspecifieke beveiligingseisen (Cbw art. 21 lid 3a, h en i; Cbb art. 7, 13 en 16) | wettelijke ondergrens/versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "versleuteling-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-01",
        "titel": "Risicoanalyse inclusief statelijke dreigingen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.2.1",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Risicoanalyse met statelijke dreigingen voert de opdrachtgever zelf uit."
      },
      {
        "id": "SVB-B-OS-02",
        "titel": "SOC 2 Type II of gelijkwaardig, plus CSA CCM-implementatie",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.2.2 / 5.2.3 / 5.2.4 / 5.2.5",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "beveiliging-1"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-03",
        "titel": "Privileged access via PAM, herleidbaar naar individuen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 4.3.9 / 4.3.16 / 4.3.18 / 4.3.20",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beheer via PAM is een technische uitwerking die we via het certificaat en de toegangsregels toetsen, niet als eigen eis."
      },
      {
        "id": "SVB-B-OS-04",
        "titel": "Verzwaarde monitoring en logging met herleidbare detectie",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.3.3 + H4 logging-eisen",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Verzwaarde monitoring is een inrichtingskeuze bij de leverancier en niet als meetbare contracteis te formuleren."
      },
      {
        "id": "SVB-B-OS-05",
        "titel": "Ketentransparantie toeleveranciers verplicht",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.21.02 t/m 5.21.05 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "subverwerkers-2",
          "keten-3",
          "ict-subverwerkers",
          "ict-leverancier-supply",
          "combinatievorming",
          "bijlage-d"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-06",
        "titel": "Jaarlijkse leveranciersbeoordeling op IB-eisen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.22.01 / 5.22.02 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "audit-2",
          "audit-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-07",
        "titel": "Netwerktoegang externe leveranciers risicogestuurd en tijdelijk",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.05.01 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "rijk-rws-ot",
          "ws-keringen",
          "ws-peilbeheer",
          "ws-scada",
          "ws-zuivering"
        ],
        "eisen": [
          "ws-ot-beveiliging"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-08",
        "titel": "Extra governance op changes, incidenten en noodwijzigingen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-4 | SEAL-3 versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Governance op changes regelt de opdrachtgever via het overleg met de leverancier, niet als aparte eis."
      },
      {
        "id": "SVB-B-OS-09",
        "titel": "Service delivery chain aantoonbaar inzichtelijk",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-5 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "subverwerkers-2",
          "keten-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-10",
        "titel": "Wijzigingen eigendom, zeggenschap en control plane gemeld",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-1 / SOV-2 / SOV-5 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "zeggenschap"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-11",
        "titel": "Security operations onder voldoende organisatie/EU-regie",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-7 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "personeel"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-12",
        "titel": "Volledige service delivery chain vanuit Europees grondgebied",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §2 III | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "keten-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-13",
        "titel": "Operationele soevereiniteitseisen in inkoopcriteria",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §2 / §5 step 2 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "bijlage-e"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-OS-14",
        "titel": "Leveranciersconcentratie en financiële gezondheid bewaakt",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 3.3 / 5.3 | versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Leveranciersconcentratie bewaakt de opdrachtgever over zijn hele portfolio, niet per contract."
      },
      {
        "id": "SVB-B-OS-15",
        "titel": "Dreigingsanalyse statelijke actoren expliciet betrokken",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Organisatie-specifieke aanscherping",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Dreigingsanalyse met statelijke actoren is een intern proces van de opdrachtgever."
      },
      {
        "id": "SVB-B-OS-16",
        "titel": "Forensische ondersteuning contractueel geregeld",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Organisatie-specifieke aanscherping",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Forensische ondersteuning is gedekt door de medewerkingsplicht bij incidenten."
      },
      {
        "id": "SVB-B-OS-17",
        "titel": "Toeleveranciersbeveiliging aantoonbaar beoordeeld",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | beveiliging van de toeleveringsketen (Cbw art. 21 lid 3d; Cbb art. 10) | wettelijke ondergrens/versterkt",
        "bestemming": "geschiktheid",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beoordeling van toeleveranciers valt onder de eisen aan onderaanneming en het certificaat."
      },
      {
        "id": "SVB-B-OS-18",
        "titel": "Beveiligingseisen toegepast bij verwerving en onderhoud",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | secure acquisition, development en maintenance (Cbw art. 21 lid 3e; Cbb art. 11) | wettelijke ondergrens/versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beveiligingseisen bij verwerving zijn een intern inkoopproces van de opdrachtgever."
      },
      {
        "id": "SVB-B-OS-19",
        "titel": "Doeltreffendheid maatregelen periodiek geëvalueerd",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw | evaluatie van effectiviteit (Cbb art. 19) | wettelijke ondergrens/versterkt",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Evaluatie van maatregelen valt onder de periodieke toets en het certificaat."
      },
      {
        "id": "SVB-B-OS-20",
        "titel": "Ernstige verstoringen geïdentificeerd voor continuïteitskritieke voorzieningen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Wwke/CER | risicobeoordeling",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Ernstige verstoringen vaststellen doet de opdrachtgever zelf in zijn continuiteitsplan."
      },
      {
        "id": "SVB-B-OS-21",
        "titel": "Verstoringsscenario's vertaald naar herstel- en escalatieprocedures",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Wwke/CER | crisisbestendigheid",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Herstelprocedures voor verstoringen zijn intern en gedekt door de continuiteits- en exiteisen."
      },
      {
        "id": "SVB-B-OS-22",
        "titel": "Ketenafspraken over escalatie en herstelondersteuning",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Wwke/CER | ketenafhankelijkheid",
        "bestemming": "contract",
        "geldtVoor": [
          "soc-ggd",
          "vei-brandweer",
          "vei-crisis",
          "ws-keringen",
          "ws-scada"
        ],
        "eisen": [
          "crisis-24-7"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-01",
        "titel": "Opdrachtspecifieke architectuur beschikbaar",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.3.1 | referentiepunt / versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "De opdrachtspecifieke architectuur stelt de opdrachtgever zelf op."
      },
      {
        "id": "SVB-B-TS-02",
        "titel": "Leverancier ondersteunt exit- en retransitiestrategie",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "ABRO | 5.5.3 | referentiepunt / versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-3",
          "sanctiebestendigheid",
          "bijlage-f"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-03",
        "titel": "CSP-beleid voor clouddienstenselectie en -beëindiging",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 5.23.01 | versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Clouddienstenbeleid is beleid van de opdrachtgever; het contract stelt alleen eisen aan de dienst."
      },
      {
        "id": "SVB-B-TS-04",
        "titel": "Hoog-risico kwetsbaarheden versneld gemitigeerd",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "BIO2 | 8.08.01 t/m 8.08.05 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-beheer",
          "ict-iot",
          "ict-maatwerk",
          "ict-saas",
          "ict-werkplek"
        ],
        "eisen": [
          "ict-leverancier-supply"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-05",
        "titel": "Aanvullende governance bij change of control",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "DigiD/change-of-control | aanvullend",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "zeggenschap"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-06",
        "titel": "Concreet alternatief landingpad voor kritieke onderdelen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-3 versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-3",
          "ict-escrow"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-07",
        "titel": "Open standaarden en open-source ter beperking lock-in",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §2 II | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-bi",
          "ict-dms",
          "ict-gis",
          "ict-integratie",
          "ict-saas",
          "ict-web",
          "ict-zaak"
        ],
        "eisen": [
          "ict-open-standaarden"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-08",
        "titel": "Modulaire sourcing en multi-leverancier-aanpak",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 2.9 / 2.13 | versterkt",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Modulaire sourcing is een inkoopstrategie van de opdrachtgever en past niet in een enkel contract."
      },
      {
        "id": "SVB-B-TS-09",
        "titel": "Lock-in actief beperkt via portabiliteit en overdraagbaarheid",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 3.4 / 4.1 / 4.2 / 4.3 / 5.2 | versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "dataoverdracht",
          "ict-exit-data-act",
          "exit-portabiliteit"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-10",
        "titel": "MFA en beveiligde communicatie op beheer- en supportkanalen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | MFA en beveiligde communicatie waar passend (Cbw art. 21 lid 3j) | wettelijke ondergrens/versterkt",
        "bestemming": "contract",
        "geldtVoor": [
          "rijk-rws-ot",
          "ws-keringen",
          "ws-peilbeheer",
          "ws-scada",
          "ws-zuivering"
        ],
        "eisen": [
          "ws-ot-beveiliging"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-B-TS-11",
        "titel": "Herstel- en continuïteitsmaatregelen aantoonbaar verbeterd",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Cbw/Cbb | continuïteit en herstel voor kritieke diensten (Cbw art. 21 lid 3c; Cbb art. 9) | wettelijke ondergrens/versterkt",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Verbetering van herstelmaatregelen is gedekt door de continuiteitseisen en periodieke rapportage."
      },
      {
        "id": "SVB-B-TS-12",
        "titel": "Herstel- en doorstartcomponenten benoemd voor continuïteitskritieke voorzieningen",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "bron": "Wwke/CER | herstel/uitwijk/doorstart",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Herstelcomponenten benoemen is een interne taak, gedekt door de exitregeling."
      },
      {
        "id": "SVB-C-DS-01",
        "titel": "Nederland als voorkeurslocatie voor kroonjuweel-data",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | 5.1.4 | referentiepunt / mogelijke contractuele ondergrens",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "locatie-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-02",
        "titel": "Sleutelbeheer bij organisatie — BYOK/HYOK/HSM/dual control",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | 5.4.1 | referentiepunt / Profiel C",
        "bestemming": "gunning",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Sleutelbeheer in eigen beheer is een gunningskeuze (BYOK/HYOK) en geen vaste minimumeis."
      },
      {
        "id": "SVB-C-DS-03",
        "titel": "Cryptografie en cryptografische continuïteit verzwaard",
        "niveaus": [
          "seal4"
        ],
        "bron": "BIO2 | 8.24.01 / 8.24.04 / 8.24.05 | selectieve verzwaring",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "versleuteling-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-04",
        "titel": "Bestuurlijke governance bij informatieverzoeken en eigendomswijzigingen",
        "niveaus": [
          "seal4"
        ],
        "bron": "DigiD/change-of-control | aanvullend",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "verzoeken"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-05",
        "titel": "Maximale regie op toegang en verwerking kroonjuwelen",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-4 maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-burgerzaken",
          "rijk-reisdocumenten",
          "soc-veilig-thuis",
          "vei-persoonsgericht"
        ],
        "eisen": [
          "brp-verstrekkingsbeperking"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-06",
        "titel": "AI-verwerking Profiel C maximaal of selectief gescheiden beheerst",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-3 | SEAL-4 maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-ai",
          "ict-m365",
          "ict-saas"
        ],
        "eisen": [
          "ict-ai-geen-training"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-07",
        "titel": "Sovereignty washing voorkomen — volledige datacontrole inclusief metadata",
        "niveaus": [
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §1 / §2 IV | maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "keten-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-08",
        "titel": "Verzwaarde contracteisen onderaannemers als harde voorwaarde",
        "niveaus": [
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 3.5 | maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "subverwerkers-2"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-DS-09",
        "titel": "Cryptografische behendigheid voor trust anchors",
        "niveaus": [
          "seal4"
        ],
        "bron": "Cbw/Cbb | cryptografie en cryptografische behendigheid (Cbw art. 21 lid 3h; Cbb art. 13) | wettelijke ondergrens/maximaal",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Cryptografische behendigheid is een technische wens die we niet meetbaar kunnen eisen in dit contract."
      },
      {
        "id": "SVB-C-OS-01",
        "titel": "Public cloud Profiel C: aantoonbaar of alternatieve plaatsing",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | 5.1.1 | referentiepunt / mogelijke contractuele ondergrens",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Plaatsing in public cloud is een architectuurbesluit van de opdrachtgever, geen contracteis."
      },
      {
        "id": "SVB-C-OS-02",
        "titel": "Beheer op afstand maximaal beperkt en volledig herleidbaar",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | samenstel van eisen",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beperking van beheer op afstand is al gedekt door de eisen aan locatie en toegang."
      },
      {
        "id": "SVB-C-OS-03",
        "titel": "Leveranciers en afhankelijkheden volledig zichtbaar per te beschermen belang",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | samenstel van eisen",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "keten-4",
          "ketenafhankelijkheid-laag"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-04",
        "titel": "Eigendom en zeggenschap meldplichtig bij wijzigingen",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | samenstel van eisen",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "zeggenschap"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-05",
        "titel": "Speciale bevoegdheden kwartaalbeoordeling, externe toegang strikt tijdelijk",
        "niveaus": [
          "seal4"
        ],
        "bron": "BIO2 | 8.02.01 / 8.05.01 | selectieve verzwaring",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "audit-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-06",
        "titel": "Wettelijke CSIRT-meldingen en CVD-procedure ingericht",
        "niveaus": [
          "seal4"
        ],
        "bron": "BIO2 | 5.24.07 / 5.24.08 | selectieve verzwaring",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "incidenten",
          "ict-soc-meldplicht"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-07",
        "titel": "Bestuurlijke besluitplicht bij change of control kritieke categorie",
        "niveaus": [
          "seal4"
        ],
        "bron": "DigiD/change-of-control | aanvullend",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "zeggenschap"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-08",
        "titel": "Kritieke beheer- en supporttaken onder zwaardere organisatie/EU-regie",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-4 | SEAL-4 maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "personeel"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-09",
        "titel": "Security operations Profiel C onder maximale of gescheiden organisatie/EU-regie",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-7 | SEAL-4 maximaal",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Inrichting van security operations is een interne keuze van de opdrachtgever."
      },
      {
        "id": "SVB-C-OS-10",
        "titel": "Jurisdiction & Governance als knock-outcriterium",
        "niveaus": [
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §2 I / §5 step 1 | maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "jurisdictie-2",
          "jurisdictie-3",
          "europese-jurisdictie-uitsluiting",
          "bijlage-e"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-11",
        "titel": "Vitale dienstverlening alleen onder strikte voorwaarden uitbesteed",
        "niveaus": [
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 2.1 / 2.2 | maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "ict-iam",
          "rijk-defensie",
          "rijk-diplomatie",
          "rijk-gerubriceerd",
          "rijk-inlichtingen",
          "rijk-kamerstukken",
          "rijk-logius"
        ],
        "eisen": [
          "rijk-vir-bi",
          "rijk-digid-betrouwbaarheid"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-12",
        "titel": "Geschiktheidstest en risicoanalyse bij overname leverancier",
        "niveaus": [
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 6.1 / 6.2 | maximaal",
        "bestemming": "geschiktheid",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Toetsing bij overname van de leverancier is gedekt door de eis om een wijziging van zeggenschap te melden."
      },
      {
        "id": "SVB-C-OS-13",
        "titel": "Forensische toegang onafhankelijk van leveranciersmedewerking geborgd",
        "niveaus": [
          "seal4"
        ],
        "bron": "Organisatie-specifieke aanscherping",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Forensische toegang buiten de leverancier om is een organisatiemaatregel van de opdrachtgever."
      },
      {
        "id": "SVB-C-OS-14",
        "titel": "Dreigingsinformatie kroonjuwelen leidt tot versnelde besluitvorming",
        "niveaus": [
          "seal4"
        ],
        "bron": "Cbw/Cbb | gerichte dreigingsinformatie en versnelde opvolging (Cbb art. 17) | wettelijke ondergrens/maximaal",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Besluitvorming over dreigingsinformatie is intern bij de opdrachtgever."
      },
      {
        "id": "SVB-C-OS-15",
        "titel": "Expliciete beoordeling leveranciers met onaanvaardbare risico's",
        "niveaus": [
          "seal4"
        ],
        "bron": "Cbw/Cbb | leveranciers met nationale-veiligheidsrisico's (Cbb art. 18) | selectieve verzwaring",
        "bestemming": "geschiktheid",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Beoordeling van risicoleveranciers hoort bij de selectie en uitsluitingsgronden, niet in het contract."
      },
      {
        "id": "SVB-C-OS-16",
        "titel": "Langdurige uitvalscenario's uitgewerkt voor kroonjuwelen",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | crisisbestendigheid",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Uitvalscenario's werkt de opdrachtgever zelf uit; het contract regelt de exit."
      },
      {
        "id": "SVB-C-OS-17",
        "titel": "Kritieke afhankelijkheden niet volledig bij één onbeheersbare partij",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | ketenafhankelijkheid",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "keten-4"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-18",
        "titel": "Crisisbestendige regie- en escalatieafspraken voor geselecteerde voorzieningen",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | escalatie en melding",
        "bestemming": "contract",
        "geldtVoor": [
          "soc-ggd",
          "vei-brandweer",
          "vei-crisis",
          "ws-keringen",
          "ws-scada"
        ],
        "eisen": [
          "crisis-24-7"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-OS-19",
        "titel": "Periodieke rapportage crisisbestendigheid Profiel C",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | aantoonbaarheid",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Rapportage over crisisbestendigheid is een intern verslag van de opdrachtgever."
      },
      {
        "id": "SVB-C-TS-01",
        "titel": "Aantoonbare leveranciersondersteuning exit, architectuurtransparantie en toetsing",
        "niveaus": [
          "seal4"
        ],
        "bron": "ABRO | 5.5.3 / 5.3.1 / 5.5.1 | referentiepunt / Profiel C",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-TS-02",
        "titel": "Exit kroonjuwelen verbonden met hersteldoelen en getoetst herstelvermogen",
        "niveaus": [
          "seal4"
        ],
        "bron": "BIO2 | 5.20.06 / 8.13.02 t/m 8.13.04 | selectieve verzwaring",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-3"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-TS-03",
        "titel": "Portabiliteit-by-design; leveranciersafhankelijkheden op expliciet besluit",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-4 maximaal",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Portabiliteit is al gedekt door de exit- en dataportabiliteitseisen; het expliciete besluit is intern."
      },
      {
        "id": "SVB-C-TS-04",
        "titel": "Aantoonbaar alternatief landingpad, second source of gescheiden voorziening",
        "niveaus": [
          "seal4"
        ],
        "bron": "EU | SOV-6 | SEAL-4 maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "exitplan-3",
          "ict-escrow"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-TS-05",
        "titel": "Sovereign prison niet geaccepteerd voor kritieke digitale voorzieningen",
        "niveaus": [
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §1 / §2 II | maximaal",
        "bestemming": "geschiktheid",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Dit is een toetsingscriterium voor de opdrachtgever bij de selectie en past niet als contractartikel."
      },
      {
        "id": "SVB-C-TS-06",
        "titel": "Minimumniveaus soevereiniteit als technische specificaties in aanbesteding",
        "niveaus": [
          "seal4"
        ],
        "bron": "EuroStack | Buy European Framework §5 step 2 | maximaal",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Minimumniveaus als technische specificatie horen in het programma van eisen; dit sjabloon levert die niveaus zelf."
      },
      {
        "id": "SVB-C-TS-07",
        "titel": "Exit-plannen periodiek getest",
        "niveaus": [
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | 6.3 | maximaal",
        "bestemming": "contract",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [
          "bijlage-f"
        ],
        "redenNietOpgenomen": ""
      },
      {
        "id": "SVB-C-TS-08",
        "titel": "Dubbele dijkbewaking bij overdracht dienstverlening",
        "niveaus": [
          "seal4"
        ],
        "bron": "Rijksbrede Handreiking IT-sourcing | fase 6, activiteit 2 / dubbele dijkbewaking | maximaal",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "waterschap"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Dubbele dijkbewaking bij overdracht is een projectmaatregel van de opdrachtgever."
      },
      {
        "id": "SVB-C-TS-09",
        "titel": "Aanvullende organisatie-eisen bij hoge bestuurlijke impactanalyse",
        "niveaus": [
          "seal4"
        ],
        "bron": "Organisatie-specifieke aanscherping",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Organisatie-eisen bij bestuurlijke impact zijn intern bestuurlijk beleid."
      },
      {
        "id": "SVB-C-TS-10",
        "titel": "Noodvoorzieningen en crisiscommunicatie voor trust anchors ingericht",
        "niveaus": [
          "seal4"
        ],
        "bron": "Cbw/Cbb | continuïteit, noodvoorzieningen en crisiscommunicatie (Cbw art. 21 lid 3c en j; Cbb art. 9) | wettelijke ondergrens/maximaal",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Noodvoorzieningen voor trust anchors zijn voorzieningen van de opdrachtgever zelf."
      },
      {
        "id": "SVB-C-TS-11",
        "titel": "Kritieke beheerrollen en privileged access gescheiden en zwaarder gemonitord",
        "niveaus": [
          "seal4"
        ],
        "bron": "Cbw/Cbb | scheiding van kritieke rollen en toegangen (Cbw art. 21 lid 3i en j; Cbb art. 6, 14 en 15) | wettelijke ondergrens/maximaal",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Scheiding van beheerrollen is een technische inrichting die onder het certificaat valt."
      },
      {
        "id": "SVB-C-TS-12",
        "titel": "Aantoonbaar uitvoerbaar uitwijk- en doorstartpad voor kritieke componenten",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | herstel/uitwijk/doorstart",
        "bestemming": "pve",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Het uitwijkpad is gedekt door de exitregeling en wordt intern uitgewerkt."
      },
      {
        "id": "SVB-C-TS-13",
        "titel": "Hersteldata kroonjuwelen niet volledig afhankelijk van één leverancier",
        "niveaus": [
          "seal4"
        ],
        "bron": "Wwke/CER | herstel/uitwijk/doorstart",
        "bestemming": "eigen-organisatie",
        "geldtVoor": [
          "alle"
        ],
        "eisen": [],
        "redenNietOpgenomen": "Hersteldata bij meer dan een leverancier is een architectuurkeuze van de opdrachtgever."
      }
    ],
    "opmaak": {
      "gemeente-den-haag": {
        "organisatie": "Gemeente Den Haag",
        "voorblad": [
          "Concept Overeenkomst {{aankoop}}",
          "[INVULLEN: dienst, bijvoorbeeld DPZ]",
          "[INVULLEN: looptijd, bijvoorbeeld 2027-2031]",
          "Gemeente Den Haag",
          "-",
          "[Leverancier]"
        ],
        "kop": [
          "OVEREENKOMST",
          "{{aankoop}}",
          "Kenmerk [INVULLEN: aanbestedingsnummer]"
        ],
        "partij": "De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe aangewezen door de burgemeester op grond van artikel 171 Gemeentewet en artikel 10:3 Algemene wet bestuursrecht, hierna te noemen: \"Opdrachtgever\";",
        "leverancier": "[INVULLEN: volledige statutaire naam Leverancier], statutair gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna te noemen: \"Leverancier\";",
        "slot": [
          "Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,",
          "Den Haag, [datum]\t[Plaats], [datum]",
          "[functienaam ondertekenaar]\t[naam Leverancier]",
          "[naam ondertekenaar]\t[functie en naam ondertekenaar]"
        ],
        "voettekst": "Paraaf Opdrachtgever:            Paraaf Leverancier:",
        "voorwaarden": "GIBIT 2023 (volgens denhaag.nl de voorwaarden voor alle ICT-opdrachten; controleer of inmiddels GIBIT 2025 geldt)",
        "bronnen": [
          "dh-edepot",
          "dh-bieb",
          "dh-leidraad",
          "dh-voorwaarden"
        ],
        "let_op": "Demo-opmaak, nagebouwd naar openbare Haagse aanbestedingsstukken op TenderNed. Geen officieel document van de gemeente Den Haag en zonder huisstijl of logo."
      }
    }
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = CS.sjabloonTeksten; }
})(typeof window !== "undefined" ? window : globalThis);
