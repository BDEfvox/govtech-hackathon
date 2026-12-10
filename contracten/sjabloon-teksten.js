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
        "De Gegevens (met de voorbeelden in bijlage A) zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}}) van het EU Cloud Sovereignty Framework.",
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
        "id": "begrippen",
        "titel": "Begrippen",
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
          "In deze overeenkomst en de bijlagen hebben de volgende woorden met een hoofdletter de betekenis van dit artikel. Dit artikel gaat voor op elke andere tekst.",
          "Leverancier: de wederpartij van {{opdrachtgever}}. Bij elke verplichting of verklaring over Gegevens, Sleutels, Toegang, Locatie, Zeggenschap, Buitenlands Bevel, Personeel of exit omvat Leverancier ook elke Groepsmaatschappij, de uiteindelijke moedermaatschappij en elke Onderaannemer. Leverancier staat voor hen in als voor eigen handelen.",
          "Gegevens: alle gegevens van of over {{opdrachtgever}}, haar gebruikers en betrokkenen die Leverancier verkrijgt, opslaat of verwerkt, of die uit de dienst voortkomen, in welke vorm ook. Daaronder vallen inhoud, persoonsgegevens, metagegevens, logbestanden, telemetrie, diagnose- en crashgegevens, configuraties, ondersteuningsgegevens, supportdumps, back-ups, kopieën, afgeleide, gepseudonimiseerde, geanonimiseerde en geaggregeerde gegevens, prompts en uitvoer van AI en Sleutels. Bijlage A geeft voorbeelden en beperkt dit begrip niet.",
          "Verwerking: elke bewerking van Gegevens, zoals opslaan, inzien, raadplegen, ontsleutelen, kopiëren, doorsturen, beschikbaar stellen en Toegang verlenen of hebben.",
          "Toegang: elke mogelijkheid om Gegevens, Sleutels, systemen of de dienst te lezen, waar te nemen, te kopiëren, af te leiden, te wijzigen, te verwijderen, te blokkeren of te besturen. Het maakt niet uit of die mogelijkheid technisch, organisatorisch of juridisch is, op afstand of ter plaatse, tijdelijk of blijvend, via support, beheer, monitoring, back-ups, updates of een Groepsmaatschappij, en of ze wordt gebruikt. Toegang wordt beoordeeld naar de mogelijkheid en niet naar de bedoeling.",
          "Goedgekeurde Toegang: Toegang die {{opdrachtgever}} zelf vooraf per gebeurtenis heeft verleend, die {{opdrachtgever}} op elk moment kan intrekken, die technisch zo is afgedwongen dat Leverancier de intrekking niet kan overrulen en die volledig is gelogd in het logboek van {{opdrachtgever}}.",
          "Sleutels: alle cryptografische sleutels, wachtwoorden, tokens, certificaten, seeds, geheimen en herstelmiddelen waarmee Gegevens leesbaar kunnen worden gemaakt, met elke kopie, back-up, afgeleide sleutel, sleutelomhulling en herstelkopie. Ook de hardware, software en beheeromgeving (HSM, KMS) die ze maken, bewaren of gebruiken.",
          "Locatie: (a) de plaats van de apparatuur waarop Gegevens staan of worden verwerkt, (b) de plaats van waaruit Toegang plaatsvindt of mogelijk is en (c) de staat waarvan het recht geldt voor de rechtspersoon of persoon die Toegang heeft.",
          "Europese Unie: de lidstaten van de Europese Unie. IJsland, Liechtenstein en Noorwegen horen daar niet bij. Waar dit contract Europese Economische Ruimte (EER) zegt, horen zij er wel bij.",
          "Zeggenschap: de bevoegdheid of feitelijke mogelijkheid om, rechtstreeks of middellijk, alleen of samen met anderen, het beleid, de instructies, de technologie of de Gegevens van een onderneming of de werking van de dienst te bepalen of te blokkeren. Dat is in elk geval zo bij (a) [INVULLEN: percentage, voorstel 10] procent of meer van de stemrechten of het kapitaal, (b) de bevoegdheid bestuurders of toezichthouders te benoemen of te ontslaan, (c) een vetorecht, (d) opties, converteerbare leningen, stemovereenkomsten of nominee-constructies waarmee dat percentage bereikbaar is, (e) bevoegdheden uit een aandeelhouders-, management-, licentie-, financierings- of dienstverleningsovereenkomst en (f) gezamenlijk optreden van personen die elk minder houden. Zeggenschap bestaat ook als uitoefening nog een handeling of medewerking van een ander vergt.",
          "Groepsmaatschappij: elke onderneming die rechtstreeks of middellijk Zeggenschap heeft over Leverancier, waarover Leverancier Zeggenschap heeft, of die met Leverancier onder gemeenschappelijke Zeggenschap staat. Daaronder valt elke moedermaatschappij tot en met de uiteindelijke zeggenschapshebber (natuurlijke persoon, beursgenoteerde onderneming of staat), elke zustermaatschappij en elke joint venture. Een tussenholding in de Europese Unie is nooit de uiteindelijke zeggenschapshebber.",
          "Onderaannemer: elke derde of Groepsmaatschappij, in welke schakel van de keten ook, die voor de dienst prestaties verricht of middelen levert, of Toegang heeft. Daaronder vallen verwerkers, subverwerkers en leveranciers van software, firmware, hardware, licenties, hosting, beheer, beveiliging, support, monitoring, sleutelbeheer en AI, en de onderaannemers van die partijen.",
          "Personeel: alle personen die voor Leverancier of een Onderaannemer werken, ook uitzendkrachten, zelfstandigen, gedetacheerden en medewerkers van een Groepsmaatschappij.",
          "Buitenlands Bevel: elk bevel, verzoek, dagvaarding, directive, national security letter, bewaarverzoek, geheimhoudingsbevel of andere maatregel van een overheid, rechter of toezichthouder buiten de Europese Unie, of van een internationaal regime waarin de Europese Unie niet is vertegenwoordigd. Het strekt tot Toegang tot of kopie, ontsleuteling of bewaring van Gegevens, technische bijstand, onderschepping, of wijziging, onderbreking of beëindiging van de dienst. Het maakt niet uit tot wie het is gericht, ook niet of het is gericht aan een Groepsmaatschappij of Onderaannemer.",
          "Kritieke Afhankelijkheid: elk onderdeel (hardware, software, firmware, licentie, dienst, persoon, cloudregio, netwerkverbinding, update- of validatiekanaal) zonder welk de dienst niet binnen [INVULLEN: aantal] uur kan worden geleverd, hersteld of voortgezet, of dat Toegang mogelijk maakt. Elke afhankelijkheid telt, niet alleen een kritieke.",
          "Opschortingsmiddel: elk technisch, contractueel of juridisch middel waarmee iemand anders dan {{opdrachtgever}} de dienst, haar Toegang tot Gegevens of het gebruik van software, licenties of updates kan beëindigen, beperken, vertragen of verslechteren. Daaronder licentieservers, tijdgebonden sleutels, accountblokkades, throttling, feature flags en het inhouden van updates, certificaten of tokens.",
          "Onafhankelijke Auditor: een in de Europese Unie gevestigde, geaccrediteerde auditorganisatie zonder Zeggenschap of financiële band met Leverancier of Onderaannemers, die {{opdrachtgever}} heeft aangewezen en die op kosten van Leverancier in opdracht van {{opdrachtgever}} werkt.",
          "Wettelijk: voortvloeiend uit het recht van de Europese Unie of het Nederlandse recht, en uitsluitend dat. Een verplichting naar het recht van een staat buiten de Europese Unie is nooit wettelijk in deze overeenkomst.",
          "Tekortkoming: elke niet, niet tijdige of niet behoorlijke nakoming van een verplichting uit deze overeenkomst, ook als een verklaring onjuist of onvolledig blijkt. Dat Leverancier de onjuistheid niet kende, doet daar niet aan af."
        ],
        "toelichting": "Zonder definities is te veel rekbaar: waar Gegevens, Toegang en Leverancier ophouden, begint de maas. Dit artikel maakt ze zo breed dat de rest van het contract ze niet meer kan ontlopen.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); contracten-A M1; contracten-B D0; eisen.md N-3 en definitieblok; formule-leverancier-loopholes A.1; AVG art. 48 (Buitenlands Bevel)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis. Bron: redteam 9 dec 2026 (contracten-A M1, contracten-B D0, eisen.md N-3). Het begrip Buitenlands Bevel volgt art. 48 AVG.",
          "feiten": "Het sjabloon had geen definities. Zonder definitie vallen telemetrie, logs en afgeleide gegevens buiten de eisen, is lezen op afstand geen opslag en is de eigen groep van de leverancier geen partij.",
          "afweging": "Brede definities zijn het goedkoopste middel tegen uitleg achteraf. Het kost de leverancier niets zolang hij niet van plan is Toegang te houden. De drempel voor Zeggenschap (voorstel 10 procent) is een invulpunt en een keuze voor de jurist.",
          "conclusie": "Het artikel is proportioneel op elk niveau, omdat het alleen duidelijkheid geeft en zelf geen last legt."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een eis wordt omzeild via een smalle lezing van Leverancier, Gegevens, Toegang of Zeggenschap.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-07"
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
        "id": "antiomzeiling",
        "titel": "Geen omzeiling",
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
          "Leverancier kiest, behoudt of laat geen rechtshandeling, structuur, constructie, overeenkomst, volgorde van handelingen of onderdeel van de dienst toe, en laat evenmin iets na, waarvan het doel of het gevolg is dat iemand anders dan {{opdrachtgever}} Zeggenschap of Toegang krijgt die in deze overeenkomst niet is toegestaan, of dat een eis minder werkt.",
          "Een constructie die letterlijk aan een eis voldoet maar in strijd is met lid 1, geldt als niet voldoend aan die eis. De inhoud gaat boven de vorm. Elke eis wordt uitgelegd naar zijn strekking: uitsluitend {{opdrachtgever}} heeft zeggenschap en Toegang. 'Daaronder begrepen' is een voorbeeld en nooit een volledige opsomming.",
          "Opdrachten, contracten, percelen, afroepen en onderdelen van de dienst die inhoudelijk bij elkaar horen, tellen samen voor de toepassing van deze overeenkomst en van het niveau, ook als ze zijn gesplitst over meerdere overeenkomsten, Groepsmaatschappijen of looptijden.",
          "Wie zich op een uitzondering beroept, moet die bewijzen. Bij twijfel, onduidelijkheid of ontbrekend bewijs geldt de eis als niet voldaan.",
          "Is een deel van een eis nietig of niet afdwingbaar, dan blijft de rest staan. Partijen vervangen het onwerkzame deel door een bepaling die zo dicht mogelijk bij lid 2 komt.",
          "Schending van dit artikel is een Tekortkoming."
        ],
        "toelichting": "Elke eis kan met een constructie worden omzeild die de letter volgt en de strekking negeert. Deze algemene bepaling laat de strekking leidend zijn en legt de bewijslast bij Leverancier.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); formule-leverancier-loopholes AB-1; contracten-A M10 (bewijslast); eisen.md N-15",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-1, eisen.md N-15).",
          "feiten": "Elke eis die de letter volgt kan worden omzeild met een constructie, een splitsing van opdrachten of een uitzondering.",
          "afweging": "Een algemene bepaling die de strekking leidend maakt en de bewijslast bij de leverancier legt, is gebruikelijk in contracten waar partijen belang hebben bij uitleg. Of de rechter lid 2 volledig toepast, is een vraag voor de jurist.",
          "conclusie": "Het artikel is proportioneel op elk niveau, omdat het geen nieuwe eis stelt maar de bestaande eisen beschermt."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een constructie letterlijk aan een eis voldoet en het doel van de eis toch ontwijkt.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-07"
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
          "Deze overeenkomst, met alle eisen van niveau {{niveau}} ({{niveaunaam}}), geldt voor alle Gegevens, ook als ze niet in bijlage A staan. Bijlage A is een niet-uitputtende indeling. Bij twijfel of iets onder Gegevens valt, beslist dat ten gunste van {{opdrachtgever}}.",
          "Stelt {{opdrachtgever}} vast dat Gegevens op een hoger niveau horen, dan treden Partijen binnen 30 dagen in overleg. Leverancier voldoet binnen [INVULLEN: aantal] maanden aan de eisen van dat niveau. De vergoeding stijgt daardoor niet, behalve voor aantoonbaar noodzakelijke extra kosten die vooraf schriftelijk zijn overeengekomen. Kan Leverancier niet voldoen, dan mag {{opdrachtgever}} kosteloos opzeggen en geldt artikel 'Overdracht van gegevens'.",
          "Leverancier kan zich er niet op beroepen dat hij de classificatie van Gegevens niet kende, als die bij het sluiten in bijlage A staat of aan hem is meegedeeld.",
          "Wijzigingen van deze overeenkomst, ook van het niveau, de Onderaannemers of de prijs, worden schriftelijk overeengekomen en alleen toegepast voor zover het aanbestedingsrecht dat toestaat. Eisen die niet in de aanbestedingsstukken stonden, gelden alleen als {{opdrachtgever}} ze daarin heeft aangekondigd of het een toegestane wijziging is."
        ],
        "toelichting": "Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan alle Gegevens in plaats van aan een lijst, zodat logs, telemetrie en afgeleide gegevens er niet buiten vallen. Leden 3 en 4 regelen een latere hogere classificatie.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M19 en M36, contracten-B 1)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Bij tegenstrijdigheid geldt deze volgorde: (1) deze overeenkomst zonder bijlagen, (2) de bijlagen A, B, D, E en F in die volgorde, (3) de Nota(s) van Inlichtingen, (4) de Aanbestedingsleidraad met het Programma van Eisen, (5) de Inschrijving voor zover daarin een verplichting, verklaring of toezegging staat waarop Leverancier punten of een gunningsvoordeel heeft gekregen, (6) bijlage C en het Dossier Afspraken en Procedures, (7) de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', (8) de rest van de Inschrijving.",
          "Bijlage B (de verwerkersovereenkomst) gaat voor deze overeenkomst uitsluitend voor zover zij de betrokkenen en {{opdrachtgever}} meer bescherming biedt. Voor de verwerking van persoonsgegevens geldt in elk geval de bepaling die het meest beschermt. Bij twijfel of een bepaling persoonsgegevens betreft, geldt ze als zodanig.",
          "Online-, product-, licentie-, SLA-, support- en klikvoorwaarden van Leverancier, een Groepsmaatschappij of een Onderaannemer zijn nooit van toepassing, ook niet als {{opdrachtgever}} of haar gebruikers ze aanklikken of de dienst gebruiken. Een bepaling in die stukken of in de Inschrijving die minder bescherming biedt dan deze overeenkomst, is niet van toepassing. Een bepaling die meer bescherming biedt, blijft Leverancier binden.",
          "Een bepaling over Locatie, Toegang, Sleutels, Zeggenschap, Buitenlands Bevel of exit gaat bij tegenstrijdigheid altijd voor, ongeacht het document en ongeacht de plaats in de volgorde. Geldt er meer dan een niveau, dan geldt het hoogste.",
          "Een afwijking in bijlage B of een ander stuk van lid 3 of lid 4 is nietig."
        ],
        "toelichting": "Zonder rangorde is onduidelijk welke tekst wint. De opzet van Haagse en Hilversumse stukken laat gaten: de Inschrijving staat te laag, een eigen verwerkersovereenkomst van de leverancier kan winnen en online voorwaarden worden niet genoemd. Deze tekst dicht die gaten.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 2.5; ESB eis 52; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M9, contracten-B 12)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "{{opdrachtgever}} kan de overeenkomst [INVULLEN: aantal] keer verlengen met [INVULLEN: aantal maanden] maanden. Leverancier kan de overeenkomst niet verlengen, niet stilzwijgend en niet anderszins.",
          "Wijzigt het recht of de uitleg ervan (zoals een besluit van de Europese Commissie, een uitspraak van het Hof van Justitie of wetgeving van een staat buiten de Europese Unie) zo dat naleving van de soevereiniteitsartikelen in gevaar komt, dan meldt Leverancier dat binnen 10 werkdagen met een voorstel. {{opdrachtgever}} mag dan binnen 6 maanden kosteloos opzeggen of aanpassing eisen. Komen Partijen er niet uit, dan geldt artikel 'Overdracht van gegevens' zonder opzegtermijn."
        ],
        "toelichting": "Een vaste looptijd met verlengopties is gebruikelijk. Zonder lid 3 kan een wijziging in recht na gunning de opdrachtgever vastzetten. Lid 2 voorkomt dat de leverancier de duur eenzijdig verlengt.",
        "bron": "ESB par. 1.4; Den Haag conceptovereenkomst e-depot art. 3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M31)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Op deze overeenkomst zijn van toepassing: [INVULLEN: GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk), met de versie].",
          "Algemene, online-, product-, licentie- en klikvoorwaarden van Leverancier, een Groepsmaatschappij of een Onderaannemer zijn niet van toepassing.",
          "Op deze overeenkomst en alle geschillen daaruit, ook buiten het contract om, is uitsluitend Nederlands recht van toepassing. Het Weens Koopverdrag is niet van toepassing. Geschillen gaan uitsluitend naar de rechtbank [INVULLEN: arrondissement]. {{opdrachtgever}} mag daarnaast een voorziening in kort geding vragen aan elke bevoegde rechter in de Europese Unie.",
          "Leverancier wijzigt de dienst, functies, voorwaarden, prijzen, Locaties en Onderaannemers niet eenzijdig, ook niet via een update, een nieuwe versie van voorwaarden of een mededeling op een website. Een wijziging werkt alleen na voorafgaande schriftelijke instemming van {{opdrachtgever}}.",
          "Leverancier doet afstand van elk beroep op overmacht, onmogelijkheid of onvoorziene omstandigheden die voortvloeit uit een Buitenlands Bevel of uit recht van een staat buiten de Europese Unie. Dat risico is van Leverancier."
        ],
        "toelichting": "Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst blijft daardoor kort. De leden 2, 4 en 5 sluiten de wegen af waarlangs voorwaarden van de leverancier of een buitenlands bevel het contract alsnog kunnen uithollen.",
        "bron": "ESB par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M22, contracten-B 11, eisen.md N-6 en N-11)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier verwerkt onder deze overeenkomst alleen openbare gegevens. Persoonsgegevens verwerkt hij uitsluitend voor zover strikt nodig voor accountbeheer, authenticatie en beveiliging van gebruikers. Voor die gegevens sluiten Partijen de verwerkersovereenkomst uit bijlage B.",
          "Blijkt dat andere persoonsgegevens of vertrouwelijke gegevens worden verwerkt, dan meldt Leverancier dit onmiddellijk. Hij stopt die verwerking zodra {{opdrachtgever}} dat vraagt, zonder dat {{opdrachtgever}} daarvoor kosten of boete verschuldigd is. Partijen treden in overleg over een hoger niveau. Zolang het overleg duurt, geldt niveau 1 als minimumniveau.",
          "Leverancier is aansprakelijk voor schade door eigen gebruik van Gegevens voor andere doelen dan de dienst."
        ],
        "toelichting": "SEAL-0 betekent volledige controle door niet-EU-partijen. Dat is alleen te verantwoorden voor gegevens die toch al openbaar zijn. In de praktijk bevat elke dienst accountgegevens en logs; daarom regelt lid 1 die uitdrukkelijk.",
        "bron": "EU Cloud Sovereignty Framework, definitie SEAL-0; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M27)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier is verwerker in de zin van de AVG voor alle verwerking van persoonsgegevens in verband met de dienst. Hij bepaalt nooit zelf doelen of middelen. Doet hij dat toch, dan is hij zelf verantwoordelijke en voor de gevolgen aansprakelijk. Dat is een Tekortkoming.",
          "De verwerkersovereenkomst in bijlage B wordt voor het begin van de verwerking gesloten, volgens het model [INVULLEN: VNG of rijksmodel]. Zonder ondertekende verwerkersovereenkomst mag Leverancier geen persoonsgegevens verwerken.",
          "Een algemene of vooraf gegeven toestemming voor subverwerkers in de verwerkersovereenkomst is nietig.",
          "Bewijs: Leverancier overlegt de ondertekende verwerkersovereenkomst (bijlage B) vooraf en bij elke wijziging."
        ],
        "toelichting": "Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker. Leverancier kan zich niet achter een eigen rol als verantwoordelijke verschuilen en kan de verwerkersovereenkomst niet als vrijbrief gebruiken.",
        "bron": "AVG art. 28 lid 3; ESB eis 52 en par. 2.7.8; GIBIT 2025 art. 31; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M28, contracten-B 15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier gebruikt de Gegevens uitsluitend voor de uitvoering van deze overeenkomst en volgens de schriftelijke instructies van {{opdrachtgever}}. Dit geldt ook voor Groepsmaatschappijen en Onderaannemers.",
          "Het is verboden de Gegevens te gebruiken, te verkopen, te delen of te verwerken voor een eigen doel of het doel van een ander. Dat geldt ook voor telemetrie, metagegevens, logbestanden en afgeleide, geanonimiseerde, gepseudonimiseerde of geaggregeerde gegevens. Verboden zijn onder meer het trainen, afstemmen of testen van modellen (ook als embedding of feedback), productverbetering, beveiligingsonderzoek voor andere klanten, benchmarking, profilering en reclame.",
          "Menselijke beoordeling van prompts, uitvoer of Gegevens door Personeel is alleen toegestaan na toestemming van {{opdrachtgever}} per geval.",
          "Leverancier deelt geen kennis over de inhoud van de Gegevens met een Groepsmaatschappij of andere partij buiten de Europese Unie. Supporttickets en kennisbankartikelen bevatten geen herleidbare inhoud.",
          "Alleen een verplichting uit Unierecht of lidstatelijk recht mag leiden tot afwijking. Leverancier meldt die verplichting dan vooraf, tenzij de wet dat verbiedt. Een verplichting uit het recht van een staat buiten de Europese Unie is nooit een grond voor afwijking.",
          "Schending is een Tekortkoming.",
          "Bewijs: Leverancier overlegt jaarlijks een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor dat de Gegevens alleen voor de opdracht zijn gebruikt, en laat {{opdrachtgever}} het logboek van het gebruik inzien."
        ],
        "toelichting": "Lid 1 volgt de AVG en de Hilversumse eis. De overige leden sluiten het gebruik van telemetrie, afgeleide gegevens, AI-training en menselijke beoordeling uit; die vallen bij een smalle definitie van gegevens buiten de eis.",
        "bron": "AVG art. 28 lid 3 onder a; ESB eis 53; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M18, contracten-B 19, eisen.md N-10 en N-13)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "telemetrie",
        "titel": "Telemetrie en servicegegevens",
        "hoofdstuk": "Gegevens",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier stuurt geen telemetrie, diagnose-, crash-, gebruiks- of licentiegegevens naar zichzelf, een Groepsmaatschappij of een Onderaannemer, behalve de technische velden die {{opdrachtgever}} vooraf schriftelijk heeft goedgekeurd en die in bijlage D staan. Die velden bevatten geen inhoud van Gegevens, zijn niet herleidbaar tot personen en blijven op de Locaties uit artikel 'Plaats van verwerking'.",
          "{{opdrachtgever}} kan elke telemetrie uitzetten, zonder verlies van functionaliteit of support.",
          "Elke gegevensstroom naar Leverancier of een Onderaannemer die niet nodig is voor de dienst, is uitgeschakeld. Leverancier legt de overgebleven stromen vast in bijlage D, met bestemming en ontvanger.",
          "Leverancier bewijst dit met een gegevensstroomregister en op verzoek met een meting van het netwerkverkeer door een Onafhankelijke Auditor.",
          "Schending is een Tekortkoming."
        ],
        "toelichting": "Telemetrie, crashrapporten en licentiecontroles zijn de praktische route waarlangs gegevens bij een leverancier komen zonder dat iemand ze zo noemt. Een apart artikel sluit die route af.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-2; contracten-A M18; formule-leverancier-loopholes D-10, B-4)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis als zodanig; volgt uit art. 28 lid 3 onder a AVG (alleen op instructie). Bron: redteam 9 dec 2026 (eisen.md N-2).",
          "feiten": "Telemetrie, crashrapporten en licentiecontroles sturen gegevens naar de leverancier zonder dat het contract ze noemt.",
          "afweging": "Een goedgekeurde lijst van technische velden is het lichtste middel. Uitzetten zonder verlies van support kan de leverancier tegenhouden als zijn dienst zonder telemetrie niet werkt; dat is dan een reden om hem niet te kiezen.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 1, omdat het de gegevensstroom beperkt tot wat nodig is."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens over het gebruik ongemerkt naar de leverancier of naar buiten de EU stromen.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-01",
          "SVB-C-DS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 verlaat geen gegeven het contract via telemetrie dat bescherming vraagt.",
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
          "Vertrouwelijke informatie is alle informatie die als zodanig is aangeduid of waarvan de vertrouwelijkheid uit de aard ervan volgt, waaronder alle Gegevens. Partijen houden die geheim tot [INVULLEN: aantal] jaar na het einde van de overeenkomst. Voor Gegevens geldt de geheimhouding zonder tijdsbeperking.",
          "Leverancier legt deze plicht op aan Groepsmaatschappijen, Onderaannemers en alle Personeel en staat daarvoor in.",
          "Verstrekking op grond van een Buitenlands Bevel is niet toegestaan, behalve op de wijze van artikel 'Verzoeken van buitenlandse autoriteiten'. Geheimhouding tegenover derden is geen reden om {{opdrachtgever}}, een toezichthouder of een Onafhankelijke Auditor informatie te weigeren.",
          "Voor elke schending verbeurt Leverancier een boete van [INVULLEN: bedrag] per overtreding, boven op schadevergoeding. Dit artikel gaat voor op de aansprakelijkheids- en boetebepalingen in de algemene voorwaarden."
        ],
        "toelichting": "GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen. De tekst zorgt dat de plicht ook geldt voor de hele keten en niet kan worden doorbroken door een buitenlands bevel.",
        "bron": "GIBIT 2025 art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M26)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier verwerkt de Gegevens, ook metagegevens, logbestanden en back-ups, uitsluitend binnen de Europese Economische Ruimte (EER). Toegang vanuit een Locatie buiten de EER is een doorgifte in de zin van hoofdstuk V van de AVG.",
          "Doorgifte is alleen toegestaan met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} per doorgifte. De aanvraag noemt het land, de ontvanger, het doel, de duur, het doorgifte-instrument (adequaatheidsbesluit of standaardcontractbepalingen) en de door Leverancier uitgevoerde beoordeling van het ontvangende land. De toestemming vervalt na 12 maanden.",
          "Vervalt of wordt ongeldig een adequaatheidsbesluit of ander instrument, of verandert de wetgeving van het ontvangende land, dan stopt Leverancier de doorgifte binnen [INVULLEN: aantal] dagen. Hij brengt de verwerking terug binnen de EER, op zijn kosten.",
          "Bewijs: Leverancier overlegt bij de Inschrijving en bij elke wijziging een overzicht van alle Locaties in bijlage D en laat {{opdrachtgever}} op verzoek de gegevensstroom inzien."
        ],
        "toelichting": "De Hilversumse leidraad eist verwerking binnen de EER. Op niveau 1 blijft doorgifte met waarborgen mogelijk, maar alleen per geval, met een einddatum en met een plicht tot terughalen als het instrument vervalt.",
        "bron": "ESB eis 53; AVG art. 44 t/m 46; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M20)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel is 'de Ruimte' bij niveau 2 de Europese Economische Ruimte en bij niveau 3 de Europese Unie. Dit contract heeft niveau {{niveau}}.",
          "Leverancier slaat alle Gegevens, ook metagegevens, logbestanden, telemetrie, ondersteuningsgegevens en back-ups, uitsluitend op en verwerkt ze uitsluitend op Locaties binnen de Ruimte.",
          "Toegang vanuit een Locatie buiten de Ruimte, of door een persoon of onderneming die niet voldoet aan artikel 'Zeggenschap en rechtsmacht', is niet toegestaan. Dat geldt ook tijdelijk, voor ondersteuning, monitoring, incidentanalyse, beheer op afstand, ontwikkeling, schermdeling en ondersteuning in alle tijdzones ('follow-the-sun'). Doorgifte buiten de Ruimte is niet toegestaan, ook niet op grond van een adequaatheidsbesluit, standaardcontractbepalingen of toestemming van een betrokkene.",
          "Leverancier vermeldt alle fysieke Locaties, en het recht dat voor ze geldt, in bijlage D. Elke wijziging van een Locatie of van de personen en systemen met Toegang vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}, aan te vragen ten minste [INVULLEN: aantal] maanden vooraf. {{opdrachtgever}} mag zonder opgave van redenen weigeren. Wijzigt Leverancier toch, dan is dat een Tekortkoming en mag {{opdrachtgever}} ontbinden.",
          "Leverancier bewijst de naleving. Hij overlegt op verzoek binnen 5 werkdagen toegangs-, netwerk- en beheerlogboeken waaruit de Locatie van elke Toegang blijkt."
        ],
        "toelichting": "Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups, logs, beheer en support binnen de ruimte blijven. Lezen op afstand is geen opslag, maar wel Toegang; de tekst sluit die uitweg af.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46; GIBIT 2025 kent geen artikel over de locatie van data (art. 25 betreft de Software Bill of Materials); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6, contracten-B 16)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier slaat alle Gegevens, ook metagegevens, logbestanden, telemetrie, ondersteuningsgegevens en back-ups, uitsluitend op en verwerkt ze uitsluitend op Locaties binnen de Europese Unie.",
          "Toegang vanuit een Locatie buiten de Europese Unie is niet toegestaan, ook niet tijdelijk, voor ondersteuning, monitoring, incidentanalyse, beheer op afstand, ontwikkeling, schermdeling of ondersteuning in alle tijdzones. Dat geldt ook voor Toegang door een persoon of onderneming die niet voldoet aan artikel 'Zeggenschap en rechtsmacht'.",
          "Doorgifte buiten de Europese Unie is niet toegestaan, op geen enkele grond.",
          "Leverancier vermeldt alle fysieke Locaties, en het recht dat voor ze geldt, in bijlage D. Elke wijziging vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}. Zij mag zonder opgave van redenen weigeren. Wijzigt Leverancier toch, dan is dat een Tekortkoming en mag {{opdrachtgever}} ontbinden.",
          "Leverancier bewijst de naleving met toegangs-, netwerk- en beheerlogboeken en met technische attestatie, en overlegt die op verzoek binnen 5 werkdagen."
        ],
        "toelichting": "SEAL-4 vraagt volledige EU-controle. Ook afgeleide gegevens zoals logs mogen dan de EU niet verlaten, en ook niet tijdelijk worden ingezien.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier treft maatregelen die de beschikbaarheid en de juistheid van de gegevens beschermen volgens de stand van de techniek, ten minste die uit bijlage C.",
          "Leverancier meldt een incident binnen [INVULLEN: aantal] uur aan de contactpersoon van {{opdrachtgever}}.",
          "Leverancier legt dezelfde eisen op aan Personeel en Onderaannemers en staat voor hen in."
        ],
        "toelichting": "Openbare gegevens hoeven niet geheim te blijven, maar moeten wel kloppen en bereikbaar zijn. Passende maatregelen zonder inhoud zijn niet toetsbaar; daarom verwijst lid 1 naar bijlage C.",
        "bron": "GIBIT 2025 art. 32 (alleen titel gelezen); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier heeft gedurende de hele looptijd een geldig ISO/IEC 27001-certificaat van een geaccrediteerde instelling. De reikwijdte omvat de dienst, alle Locaties en alle Onderaannemers met Toegang. Een ander bewijs geldt alleen na schriftelijke aanvaarding door {{opdrachtgever}}.",
          "Leverancier meldt intrekking, opschorting of beperking van het certificaat binnen 5 werkdagen.",
          "Leverancier werkt jaarlijks kosteloos mee aan de toets op de Baseline Informatiebeveiliging Overheid en levert daarvoor bewijs.",
          "Leverancier legt dezelfde beveiligingseisen op aan Personeel en Onderaannemers, staat voor hen in en toont de naleving op verzoek aan.",
          "Een certificaat of rapport bewijst alleen wat de reikwijdte zegt en vervangt geen controle onder artikel 'Bewijs en toetsing' en de artikelen over controle."
        ],
        "toelichting": "Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Zonder reikwijdte tot de hele keten zegt een certificaat weinig.",
        "bron": "ESB document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Een incident is elke inbreuk of redelijk vermoeden van een inbreuk op de beveiliging, vertrouwelijkheid, integriteit of beschikbaarheid van Gegevens of Sleutels. Ook elke niet toegestane Toegang, door wie dan ook en dus ook door Leverancier, een Groepsmaatschappij of een Onderaannemer, elk Buitenlands Bevel en elke schending van de artikelen over Locatie of Zeggenschap is een incident.",
          "Leverancier meldt elk incident onverwijld, en uiterlijk binnen [INVULLEN: aantal] uur nadat hij, een Groepsmaatschappij of een Onderaannemer het redelijkerwijs kon vermoeden. De melding gaat telefonisch en schriftelijk naar de contactpersoon van {{opdrachtgever}}.",
          "De melding bevat de aard van het incident, de getroffen Gegevens, de Locatie, de oorzaak en de genomen maatregelen. Uiterlijk binnen 72 uur volgt een volledig rapport.",
          "Leverancier werkt volledig mee aan onderzoek en herstel, bewaart relevante logbestanden en geeft {{opdrachtgever}} en de toezichthouder inzage in het onderzoek.",
          "Een niet, niet tijdige of onvolledige melding is een Tekortkoming."
        ],
        "toelichting": "De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt. Een smal begrip incident liet bevelen, groepsmaatschappijen en sleutelverlies buiten de melding.",
        "bron": "ESB eis 55; AVG art. 33 lid 2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M17)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier versleutelt de Gegevens tijdens transport en opslag volgens de stand van de techniek.",
          "Uitsluitend {{opdrachtgever}} heeft Toegang tot Sleutels. Leverancier, Groepsmaatschappijen en Onderaannemers hebben die niet, tenzij {{opdrachtgever}} dat vooraf schriftelijk heeft goedgekeurd en het in bijlage D staat. Leverancier meldt elk gebruik van een Sleutel binnen [INVULLEN: aantal] dagen na afloop.",
          "Leverancier legt dit op aan Groepsmaatschappijen en Onderaannemers.",
          "Bewijs: Leverancier overlegt de beschrijving van de versleuteling en een overzicht van wie een Sleutel kan gebruiken, met een verklaring van zijn bestuurder."
        ],
        "toelichting": "Versleuteling is in de AVG als voorbeeld van een passende maatregel genoemd. Op niveau 1 is het de belangrijkste bescherming tegen toegang van buiten de EU, maar alleen als de leverancier de sleutel niet heeft.",
        "bron": "AVG art. 32 lid 1 onder a; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier versleutelt de Gegevens tijdens transport en opslag volgens de stand van de techniek.",
          "Alle Sleutels worden uitsluitend gemaakt, bewaard en gebruikt door {{opdrachtgever}}, of door een partij in de Europese Unie die {{opdrachtgever}} zelf kiest. Die partij is niet door Leverancier voorgedragen, geen Groepsmaatschappij of Onderaannemer van Leverancier en staat niet onder Zeggenschap van een partij buiten de Europese Unie.",
          "Leverancier en alle Groepsmaatschappijen en Onderaannemers hebben geen kopie, herstelsleutel, beheerdersrol of ander middel om Sleutels te verkrijgen of te gebruiken zonder een afzonderlijke, schriftelijke en vastgelegde opdracht van {{opdrachtgever}} in dat geval.",
          "Leverancier toont in bijlage E met een architectuurtekening en sleutelhierarchie waar elke Sleutel staat en wie hem kan gebruiken, en actualiseert dit bij elke wijziging van de dienst.",
          "Schending is een Tekortkoming die niet te herstellen is. {{opdrachtgever}} mag direct ontbinden.",
          "Bewijs: Leverancier overlegt bijlage E met de sleutelhierarchie en een rapport van de Onafhankelijke Auditor over de plaats en het gebruik van de Sleutels."
        ],
        "toelichting": "Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien, mits de leverancier of zijn dochter niet zelf een kopie heeft.",
        "bron": "AVG art. 32 lid 1 onder a; EU Cloud Sovereignty Framework, SOV-3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier versleutelt alle Gegevens tijdens transport en opslag, en tijdens verwerking voor zover de stand van de techniek dat toelaat. Voor elke verwerking in leesbare vorm legt Leverancier in bijlage E vast waar, door wie en met welke Toegang dat gebeurt. Dat gebeurt uitsluitend in een door {{opdrachtgever}} vooraf goedgekeurde omgeving binnen de Europese Unie, tijdelijk en met een logboek dat {{opdrachtgever}} kan controleren.",
          "Uitsluitend {{opdrachtgever}} heeft de Sleutels en geen andere partij. Leverancier, zijn Groepsmaatschappijen, Onderaannemers en hun Personeel hebben op geen enkel moment een Sleutel, een kopie, een herstel-, nood- of escrowsleutel of een middel om er een te verkrijgen. Ook de aanbieder van de sleutelkluis en elke bewaarder zijn uitgesloten.",
          "Alle Sleutels worden gemaakt, bewaard, gebruikt en vernietigd in een voorziening (HSM) in de Europese Unie, onder de uitsluitende zeggenschap van {{opdrachtgever}}. Leverancier of een andere partij kan die voorziening niet beheren, uitlezen of kopiëren.",
          "{{opdrachtgever}} kan Toegang tot Sleutels op elk moment intrekken. Daarna is ontsleuteling door Leverancier of derden technisch onmogelijk.",
          "Leverancier heeft geen Toegang tot Gegevens in leesbare vorm, behalve Goedgekeurde Toegang. De toestemming wordt per geval gegeven door een daartoe aangewezen functionaris van {{opdrachtgever}}, voor een omschreven doel en duur, schriftelijk. Instemming met voorwaarden van een supportportaal, tool of schermdeling is geen toestemming. Elke Toegang wordt direct vastgelegd in een logboek dat Leverancier niet kan wijzigen of verwijderen.",
          "Leverancier garandeert dat er geen technische of juridische mogelijkheid bestaat waardoor hij, een Groepsmaatschappij of een Onderaannemer Toegang krijgt of kan afdwingen zonder medewerking van {{opdrachtgever}}. Blijkt dat toch zo, dan meldt hij dit binnen 24 uur. Dat is een Tekortkoming die niet te herstellen is en waarvoor {{opdrachtgever}} direct mag ontbinden."
        ],
        "toelichting": "Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen. Een sleutel in beheer bij de leverancier of een kopie bij zijn moeder maakt die bescherming leeg.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2 en 4)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Back-ups en kopieën zijn Gegevens. Alle eisen in deze overeenkomst voor Gegevens gelden daarom ook voor back-ups, waaronder de eisen over Locatie, Toegang en Sleutels.",
          "Leverancier test het herstel jaarlijks, met {{opdrachtgever}} erbij, en stuurt het verslag. Hij herstelt bevindingen binnen [INVULLEN: termijn].",
          "Bewijs: Leverancier stuurt na elke herstelproef een testrapport met de gemeten hersteltijd en het gemeten gegevensverlies, en een overzicht van de Locatie en de Sleutels van elke back-up."
        ],
        "toelichting": "Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. Een back-up op een andere locatie of met andere sleutels is anders de achterdeur voor alle eisen.",
        "bron": "AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Beheer, ondersteuning, escalatie, beveiligingstoezicht, ontwikkeling en elke andere werkzaamheid waarbij Toegang tot Gegevens, Sleutels, productiesystemen, logbestanden of broncode mogelijk is, gebeurt uitsluitend door personen die voldoen aan de leden 2 en 3.",
          "Die personen (a) zijn in dienst van Leverancier of van een Onderaannemer uit bijlage D, (b) werken vanaf een Locatie binnen de Europese Unie en vanaf een door Leverancier beheerd apparaat, (c) krijgen uitsluitend instructies van Leverancier of {{opdrachtgever}} en niet van een Groepsmaatschappij of een partij buiten de Europese Unie, en (d) staan niet onder Zeggenschap van een partij buiten de Europese Unie.",
          "Elk van hen is gescreend met een Verklaring Omtrent het Gedrag of een screening die {{opdrachtgever}} vooraf schriftelijk als gelijkwaardig heeft aanvaard, en heeft een geheimhoudingsverklaring ondertekend die na het dienstverband blijft gelden.",
          "Leverancier houdt een actueel overzicht bij van alle personen met Toegang (naam, werkgever, Locatie, rol, datum screening), verstrekt het elk kwartaal en meldt wijzigingen binnen 5 werkdagen.",
          "Inleners, uitzendkrachten en zelfstandigen mogen alleen met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} worden ingezet.",
          "Leverancier verplicht Personeel contractueel om elke instructie of elk verzoek van een autoriteit of Groepsmaatschappij buiten de Europese Unie om Toegang te geven of Gegevens te verstrekken te weigeren en te melden aan een door {{opdrachtgever}} aangewezen functionaris. Hij verbiedt vergelding tegen wie meldt."
        ],
        "toelichting": "Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig, en personeel van een EU-dochter dat instructies van een buitenlandse moeder volgt, telt niet.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3 en SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M13, contracten-B 18, eisen.md N-17)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier stuurt {{opdrachtgever}} jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging van de dienst, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat.",
          "{{opdrachtgever}} en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving ook zelf controleren, ook bij Onderaannemers en Groepsmaatschappijen met Toegang. Leverancier werkt mee en geeft toegang tot alle informatie en locaties die daarvoor relevant zijn.",
          "De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen.",
          "Weigering of belemmering van controle is een Tekortkoming."
        ],
        "toelichting": "De AVG eist dat de verwerker aantoont dat hij zijn verplichtingen nakomt, en laat inspecties toe. Op niveau 1 volstaat een verklaring van een derde, maar de opdrachtgever moet ook zelf kunnen kijken.",
        "bron": "AVG art. 28 lid 3 onder h; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "{{opdrachtgever}}, een door haar aangewezen Onafhankelijke Auditor en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving van deze overeenkomst controleren, ook bij Groepsmaatschappijen en alle Onderaannemers, en ook fysiek.",
          "Controle vindt plaats [INVULLEN: aantal] keer per jaar, na [INVULLEN: aantal] werkdagen aankondiging, en daarnaast direct bij een redelijk vermoeden van een Tekortkoming of na een incident.",
          "Leverancier werkt mee en geeft toegang tot alle informatie, systemen, logbestanden, toegangs- en sleutelgebruikslogs, configuraties, architectuur, de onderdelen van de broncode die voor de controle nodig zijn, overeenkomsten met Onderaannemers, Locaties en personen. Hij mag toegang niet weigeren met een beroep op vertrouwelijkheid tegenover derden. {{opdrachtgever}} houdt de vertrouwelijkheid in acht.",
          "Leverancier zorgt dat Onderaannemers de controle toestaan. Weigert er een, dan vervangt Leverancier die Onderaannemer binnen 30 dagen. Een rapport van een derde (SOC 2, ISO) vervangt de controle niet, maar mag erbij worden betrokken.",
          "De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen en rapporteert over het herstel. Weigering of belemmering van controle is een Tekortkoming.",
          "Leverancier stuurt daarnaast jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging, de Locatie en de Toegang, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat."
        ],
        "toelichting": "GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen. De tekst dekt de hele keten en laat de leverancier niet bepalen wat nodig is.",
        "bron": "GIBIT 2025 art. 28; AVG art. 28 lid 3 onder h; EU Cloud Sovereignty Framework, SOV-7; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11, contracten-B 27)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "{{opdrachtgever}}, een door haar aangewezen Onafhankelijke Auditor en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving van deze overeenkomst op elk moment controleren, ook zonder aanleiding en zonder aankondiging, ook bij Groepsmaatschappijen en alle Onderaannemers, ter plaatse en op afstand, en met technische tests.",
          "Leverancier werkt mee en geeft toegang tot alle informatie, systemen, logbestanden, toegangs- en sleutelgebruikslogs, configuraties, architectuur, de onderdelen van de broncode die voor de controle nodig zijn, overeenkomsten met Onderaannemers, Locaties en personen. Hij mag toegang niet weigeren met een beroep op vertrouwelijkheid tegenover derden.",
          "Leverancier zorgt dat Onderaannemers de controle toestaan. Weigert er een, dan vervangt Leverancier die Onderaannemer binnen 30 dagen.",
          "Het beveiligingstoezicht (security operations) op de dienst vindt uitsluitend plaats binnen de Europese Unie.",
          "De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen en rapporteert over het herstel. Weigering of belemmering is een Tekortkoming.",
          "Leverancier stuurt daarnaast jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging, de Locatie en de Toegang, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat."
        ],
        "toelichting": "Bij volledige soevereiniteit moet de opdrachtgever zelf kunnen vaststellen dat er geen afhankelijkheden buiten de EU zijn. De oorspronkelijke tekst bevatte zowel een maximum aantal controles als controle zonder aanleiding; die tegenstrijdigheid is weggenomen.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "bewijs",
        "titel": "Bewijs en toetsing",
        "hoofdstuk": "Beveiliging en continuiteit",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier bewijst per eis dat hij eraan voldoet. Een verklaring zonder bewijs of met een voorbehoud ('voor zover', 'naar beste weten', 'in beginsel') geldt niet als bewijs. {{opdrachtgever}} beslist over de toets en de Onafhankelijke Auditor stelt de feiten vast.",
          "Leverancier overlegt bij de Inschrijving, bij de gunning en daarna jaarlijks en binnen 30 dagen na elke wijziging van de dienst, een Onderaannemer of de Zeggenschap: (a) een gewaarmerkt overzicht van de eigendomsstructuur van Leverancier, Groepsmaatschappijen en Onderaannemers tot de uiteindelijke natuurlijke personen, met uittreksel handelsregister en UBO-register, aandeelhoudersovereenkomsten, licentie- en intragroepsovereenkomsten en alle vetorechten, (b) een verklaring van een Onafhankelijke Auditor met redelijke mate van zekerheid over opzet en werking gedurende 12 maanden, (c) een verklaring van een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij dat de verklaringen waar zijn, (d) technisch bewijs: een architectuurtekening, een gegevensstroomregister, configuratie-exports, netwerkmetingen en technische attestatie (HSM, vertrouwelijke verwerking, geofencing), en (e) een demonstratie waarbij {{opdrachtgever}} of de Onafhankelijke Auditor aanwezig is.",
          "Een certificaat (ISO 27001, SOC 2 en dergelijke) bewijst alleen wat zijn reikwijdte zegt en vervangt lid 2 niet.",
          "Voorwaardelijk bewijs (een aanvraag of lopende kwalificatie) geldt tot uiterlijk [INVULLEN: datum]. Komt het bewijs dan niet, dan mag {{opdrachtgever}} ontbinden en de bewijskosten en meerkosten van de overstap verhalen.",
          "Leverancier meldt verlies, schorsing of intrekking van een certificaat of bewijsmiddel binnen 5 werkdagen.",
          "Onjuist of ontbrekend bewijs is een Tekortkoming. De bestuurder die ondertekent, blijft persoonlijk aansprakelijk voor een onjuiste verklaring."
        ],
        "toelichting": "Veel eisen vragen een verklaring of aantonen, zonder te zeggen wat de leverancier overlegt, wie controleert en hoe vaak. Zonder bewijsmiddel per eis blijft een eis een belofte.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-4 en B-1 t/m B-6; eisen.md N-16; contracten-B 26)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-4, eisen.md N-16). Art. 28 lid 3 onder h AVG geeft een auditrecht.",
          "feiten": "Veel eisen vragen een verklaring zonder te zeggen wat de leverancier overlegt en wie controleert. Een certificaat bewijst alleen zijn reikwijdte.",
          "afweging": "Bewijs per eis, door een onafhankelijke auditor, met technisch bewijs en een bestuurdersverklaring is zwaar. Daarom geldt het artikel pas vanaf niveau 2, waar de soevereiniteit de reden voor het contract is. De bewijsmiddelen mogen na overleg worden aangepast aan de omvang van de dienst.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 2."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een eis alleen op een eigen verklaring van de leverancier rust en niet te controleren is.",
        "letop": "geen",
        "svb": [
          "SVB-A-OS-01",
          "SVB-B-OS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 volstaat de verklaring van de leverancier zonder aanvullend bewijs.",
        "afvalredenTender": ""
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
          "Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand. De service levels en de meetmethode staan in bijlage C. Andere uitsluitingen dan in bijlage C zijn er niet.",
          "Onderschrijdt Leverancier de norm, dan verbeurt hij een boete van [INVULLEN: percentage] van de maandvergoeding per [INVULLEN: tiende procent] onderschrijding, tot een maximum van [INVULLEN: percentage]. Onderschrijdt hij de norm drie maanden binnen twaalf maanden, dan mag {{opdrachtgever}} ontbinden."
        ],
        "toelichting": "Hilversum eist 99,5 procent per maand. Zonder meetmethode, vergoeding en ontbindingsrecht is de garantie vrijblijvend.",
        "bron": "ESB eis 69; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier heeft een Nederlandstalige helpdesk, bereikbaar op werkdagen van [INVULLEN: tijden], en een storingsdienst daarbuiten. Medewerkers van de helpdesk werken vanaf Locaties die aan de eisen van deze overeenkomst voldoen.",
          "Partijen leggen werkafspraken vast in een Dossier Afspraken en Procedures (DAP). Het DAP kan deze overeenkomst niet wijzigen of aanvullen over Locatie, Toegang, Sleutels, Zeggenschap, Onderaannemers of aansprakelijkheid.",
          "Ondersteuning gebeurt zonder Toegang tot Gegevens, behalve Goedgekeurde Toegang. Die wordt per geval gegeven, voor een vastgelegd doel en een beperkte duur, vanuit de Europese Unie, via een kanaal dat {{opdrachtgever}} bewaakt, met opname van de sessie en volledige logs die {{opdrachtgever}} kosteloos krijgt.",
          "Noodtoegang ('break-glass') bestaat niet zonder voorafgaande toestemming van een door {{opdrachtgever}} aangewezen functionaris, die 24 uur per dag bereikbaar is. Leverancier kan die toestemming niet zelf geven en niemand geeft haar automatisch. Ook bij een noodgeval geldt dit. Ondersteuningspersoneel buiten de Europese Unie krijgt geen Toegang, ook niet via schermdeling of een derde."
        ],
        "toelichting": "Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. Support is de praktische route voor Toegang vanuit het buitenland; die route moet in het contract dicht zijn.",
        "bron": "ESB eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M35, contracten-B 20, eisen.md N-4)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "logboek",
        "titel": "Logboek van toegang",
        "hoofdstuk": "Dienstverlening",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Elke Toegang tot Gegevens, Sleutels of de beheerlaag door Personeel, systemen of processen van Leverancier, Groepsmaatschappijen en Onderaannemers wordt direct vastgelegd. Het logboek bevat wie, wat, wanneer, van waaruit, met welk doel en met welke goedkeuring.",
          "Het logboek staat in een systeem dat {{opdrachtgever}} beheert, in de Europese Unie, en waarin niets kan worden gewijzigd of verwijderd. Leverancier kan logs niet wijzigen, vertragen, filteren of verwijderen. {{opdrachtgever}} heeft direct inzage en krijgt alarmen.",
          "De bewaartermijn is [INVULLEN: aantal] jaar. Een onafhankelijke partij controleert jaarlijks de integriteit van het logboek.",
          "Ontbrekende, gewijzigde of vertraagde logs zijn een Tekortkoming."
        ],
        "toelichting": "Zonder een logboek dat de leverancier niet kan aanpassen, is niet te zien of de eisen over Toegang worden nageleefd. De opdrachtgever moet het logboek zelf beheren.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-1; contracten-A M2 lid 5)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis als zodanig. Bron: redteam 9 dec 2026 (eisen.md N-1). Art. 32 AVG vraagt passende maatregelen.",
          "feiten": "Zonder logboek dat de leverancier niet kan aanpassen is niet vast te stellen of Toegang is misbruikt.",
          "afweging": "Een logboek beheerd door de opdrachtgever kost de leverancier technische aanpassing. Vanaf niveau 2 is dat te verantwoorden omdat controle op Toegang de kern is. Voor niveau 1 volstaat de jaarlijkse verklaring.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 2."
        },
        "vorm": "pve",
        "verband": "Dekt het risico dat toegang tot gegevens of systemen achteraf niet is vast te stellen.",
        "letop": "geen",
        "svb": [
          "SVB-C-OS-05",
          "SVB-B-OS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een logboek van toegang door de leverancier niet in verhouding tot het risico.",
        "afvalredenTender": ""
      },
      {
        "id": "toegang",
        "titel": "Toegang tot de gegevens",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Uitsluitend {{opdrachtgever}} heeft Toegang tot de Gegevens in leesbare vorm en tot de Sleutels, en geen andere partij. Leverancier, Groepsmaatschappijen, Onderaannemers en hun Personeel zijn daarvan uitgesloten, behalve voor Goedgekeurde Toegang.",
          "Leverancier garandeert dat er voor hem geen technische of juridische mogelijkheid bestaat om Toegang te krijgen of te laten afdwingen zonder Goedgekeurde Toegang.",
          "Leverancier, Groepsmaatschappijen en Onderaannemers beroepen zich niet op een instructie, beleid of dwang van een Groepsmaatschappij of andere partij om Toegang te verlenen.",
          "Leverancier meldt elke Toegang die niet Goedgekeurde Toegang is binnen 24 uur als incident. Dat is een Tekortkoming.",
          "Bewijs: Leverancier overlegt het logboek van alle Toegang volgens artikel Logboek van toegang en een rapport van de Onafhankelijke Auditor over de werking van de beperking."
        ],
        "toelichting": "Dit is de kern van de eisen: alleen de opdrachtgever kan bij de gegevens. Het artikel stelt dat uitdrukkelijk, ook tegenover de eigen groep van de leverancier.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes D-8, D-25; contracten-A M1 en M2)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "EU Cloud Sovereignty Framework, SOV-2 en SOV-3. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes D-8 en D-25).",
          "feiten": "De eisen noemden Toegang niet als zelfstandig begrip. Leveranciers houden vaak beheer- en supporttoegang, ook als ze de gegevens niet gebruiken.",
          "afweging": "Het artikel zegt wat de bedoeling van de hogere niveaus is: alleen de opdrachtgever kan bij de gegevens. Goedgekeurde Toegang per geval blijft mogelijk, zodat de dienst werkbaar blijft.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 2."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat iemand anders dan de opdrachtgever bij de gegevens of de sleutels kan.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-05",
          "SVB-B-OS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een aparte regeling van toegang tot de gegevens niet in verhouding tot het risico.",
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
          "Leverancier verstrekt geen Gegevens of Sleutels aan een autoriteit buiten de Europese Unie en verleent daartoe geen Toegang, kopie, ontsleuteling, bewaring, technische bijstand of onderschepping. Alleen een rechter van een lidstaat of een Unie-instelling kan dat bevelen, op grond van een internationale overeenkomst of Unie- of lidstatelijk recht. Dit geldt ook voor Groepsmaatschappijen en Onderaannemers.",
          "Leverancier meldt een Buitenlands Bevel of een redelijk vermoeden daarvan vooraf aan {{opdrachtgever}}, onmiddellijk en binnen 24 uur, met een afschrift. Hij verleent geen medewerking totdat {{opdrachtgever}} heeft kunnen ingrijpen, tenzij een Nederlandse of Unie-rechter het bevelt. {{opdrachtgever}} leidt het verweer; Leverancier legt alle stukken voor.",
          "Leverancier vecht elk Buitenlands Bevel aan en verstrekt niets zolang een rechtsmiddel openstaat en uitstel van uitvoering mogelijk is. Hij verstrekt nooit meer dan een rechter van een lidstaat heeft bevolen.",
          "Leverancier zorgt dat Groepsmaatschappijen en Onderaannemers nooit zelfstandig Gegevens verstrekken en elk Buitenlands Bevel onmiddellijk aan hem melden.",
          "Verbiedt een geheimhoudingsbevel melding, dan volgt het mechanisme van artikel 'Meldplichten'. Een geheimhoudingsbevel is nooit een reden voor niet-nakoming en wordt niet verzwegen.",
          "Leverancier vrijwaart {{opdrachtgever}} voor alle schade, boeten en kosten van een verstrekking in strijd met dit artikel. Schending is een Tekortkoming.",
          "Bewijs: Leverancier overlegt jaarlijks een verklaring van zijn bestuurder en een overzicht van ontvangen Buitenlandse Bevelen en de reactie daarop, voor zover de wet melding niet verbiedt, en een rapport van de Onafhankelijke Auditor."
        ],
        "toelichting": "De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. De oorspronkelijke eis maakte melding afhankelijk van wat de wet toelaat en aanvechten van wat mogelijk is. Dat liet de leverancier zelf bepalen wat hij deed.",
        "bron": "AVG art. 48; EU Cloud Sovereignty Framework, SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M4, contracten-B 3 en 5)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "conflict-van-recht",
        "titel": "Buitenlands recht en overmacht",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Botst een voorschrift van een staat buiten de Europese Unie met deze overeenkomst, dan gaan deze overeenkomst en het recht van de Europese Unie en Nederland voor. Leverancier beroept zich niet op het buitenlandse voorschrift als reden voor niet-nakoming.",
          "Een maatregel, bevel, sanctie of wet van een autoriteit buiten de Europese Unie, of een besluit van Leverancier, een Groepsmaatschappij of een Onderaannemer als gevolg daarvan, is geen overmacht en geen reden voor opschorting, vermindering van aansprakelijkheid of beëindiging door Leverancier.",
          "Waar deze overeenkomst zegt 'voor zover wettelijk toegestaan' of iets dergelijks, betekent dat nooit een vrijbrief. Leverancier meldt dan altijd wat hij niet kan doen. {{opdrachtgever}} mag daarop de dienst of de Verwerking opschorten of de overeenkomst ontbinden.",
          "Verwacht Leverancier redelijkerwijs dat hij niet kan voldoen zonder een wet te schenden, dan meldt hij dat onmiddellijk. Hij zet de dienst op verzoek over naar een inrichting waarin dat conflict niet kan ontstaan, op zijn kosten.",
          "Alle verplichtingen in deze overeenkomst zijn resultaatsverbintenissen, behalve waar uitdrukkelijk een inspanning staat.",
          "Bewijs: Leverancier overlegt bij de Inschrijving en daarna jaarlijks een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor over de wetgeving buiten de Europese Unie waaronder hij of een Groepsmaatschappij valt, met een overzicht van ontvangen Buitenlandse Bevelen."
        ],
        "toelichting": "Frasen als voor zover de wet dat toelaat en redelijke inspanning maken een eis vrijblijvend. Dit artikel zorgt dat de leverancier zich nooit kan beroepen op een buitenlands bevel of een sanctie.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-6 en N-11; formule-leverancier-loopholes AB-6; contracten-A M22 lid 4; contracten-B 6)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Art. 48 AVG (bevel van een derde land) en bron: redteam 9 dec 2026 (eisen.md N-6 en N-11, formule-leverancier-loopholes AB-6).",
          "feiten": "Voor zover de wet dat toelaat, redelijke inspanning en overmacht zijn de gebruikelijke uitwegen van een leverancier onder buitenlands recht.",
          "afweging": "De leverancier die onder buitenlands recht valt, draagt dat risico en kan het beperken door zijn structuur. Het artikel maakt dat risico contractueel van hem. Of een rechter dat volledig toepast, is een vraag voor de jurist.",
          "conclusie": "Het artikel is proportioneel op elk niveau vanaf 1, omdat het alleen het risico van het conflict bij de partij legt die het kan beheersen."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat buitenlands recht de leverancier dwingt tot afgifte of staken, tegen het contract in.",
        "letop": "geen",
        "svb": [
          "SVB-A-OS-05",
          "SVB-C-DS-04"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "persoonsgegevens",
          "voorwaardeTekst": "Alleen als er persoonsgegevens worden verwerkt."
        },
        "ondergrens": "AVG art. 48",
        "afvalredenNiveau": "Onder niveau 1 is er geen buitenlands bevel dat persoonsgegevens kan raken.",
        "afvalredenTender": ""
      },
      {
        "id": "meldplichten",
        "titel": "Meldplichten",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier meldt binnen 24 uur aan het meldpunt van {{opdrachtgever}}: elk Buitenlands Bevel en elke dreiging daarvan, een wijziging van Zeggenschap, het verlies van een certificaat, elke Toegang die niet Goedgekeurde Toegang is, en elke gebeurtenis die een eis uit deze overeenkomst raakt.",
          "Verbiedt een geheimhoudingsbevel een melding, dan gelden de volgende regels. (a) Leverancier vecht het bevel aan met alle beschikbare rechtsmiddelen. (b) Hij vermeldt vooraf in zijn Inschrijving dat hij {{opdrachtgever}} binnen 24 uur informeert zodra het verbod vervalt. (c) Elke [INVULLEN: aantal, voorstel 30] dagen laat hij een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij verklaren dat geen Buitenlands Bevel is ontvangen of uitgevoerd. (d) Blijft de verklaring uit, is ze gewijzigd of ingetrokken, dan geldt dat als melding van een Buitenlands Bevel.",
          "Is binnen 10 werkdagen geen herstel, dan mag {{opdrachtgever}} ontbinden en volgt de exit met onmiddellijke overdracht van Gegevens.",
          "Leverancier verzwijgt nooit een Buitenlands Bevel, een geheimhoudingsbevel of een wijziging van Zeggenschap. Wie meldt of weigert op grond van dit artikel, wordt door Leverancier niet benadeeld.",
          "Een niet, niet tijdige of onvolledige melding is een Tekortkoming."
        ],
        "toelichting": "Een meldplicht met het voorbehoud voor zover de wet dat toelaat is waardeloos als de wet juist melden verbiedt. Dit artikel vervangt de melding dan door een vaste verklaring van de bestuurders (warrant canary) en geeft een gevolg bij uitblijven.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-3; eisen.md N-7; contracten-A M4; contracten-B 3)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Art. 33 lid 2 AVG voor datalekken. De rest is eigen afleiding. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-3, eisen.md N-7).",
          "feiten": "Een meldplicht met het voorbehoud voor zover de wet dat toelaat is nutteloos als de wet melden juist verbiedt.",
          "afweging": "De vaste bestuurdersverklaring (warrant canary) werkt als de leverancier erin gelooft; uitblijven geldt als melding. Of een bestuurder van een buitenlandse moeder dat wil ondertekenen, is onzeker en daarom een inschrijvingsvraag.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 1, omdat het de melding regelt zonder meer te vragen dan melden."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de opdrachtgever een bevel, incident of wijziging van zeggenschap te laat of niet hoort.",
        "letop": "alleen-verwerker",
        "svb": [
          "SVB-C-DS-04",
          "SVB-C-OS-06",
          "SVB-B-OS-10"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": "verwerker",
          "voorwaardeTekst": "Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."
        },
        "ondergrens": "AVG art. 33 lid 2 en art. 34 (alleen het deel over datalekken)",
        "afvalredenNiveau": "Onder niveau 1 is er geen datalek, bevel of wijziging van zeggenschap om te melden.",
        "afvalredenTender": ""
      },
      {
        "id": "opschortingsmiddel",
        "titel": "Geen uitschakeling op afstand",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier, Groepsmaatschappijen en Onderaannemers kunnen de dienst, functies, licenties of Toegang van {{opdrachtgever}} niet op afstand uitschakelen, beperken, intrekken, vertragen of wijzigen zonder vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}. Er is geen Opschortingsmiddel, of het staat uitsluitend onder controle van een partij in de Europese Unie die {{opdrachtgever}} heeft goedgekeurd.",
          "De licentie is eeuwigdurend en onherroepelijk voor de gekochte of gebruikte versie. Ze blijft werken zonder verbinding met Leverancier of de fabrikant gedurende [INVULLEN: aantal, voorstel 24] maanden na intrekking, sanctie of beëindiging.",
          "Updates komen uitsluitend vanuit een omgeving onder Zeggenschap van een partij in de Europese Unie, worden ondertekend door een partij in de Europese Unie en worden pas na [INVULLEN: aantal] dagen geleverd, zodat {{opdrachtgever}} ze kan tegenhouden.",
          "Leverancier meldt direct elke sanctie, blokkade of exportbeperking van buiten de Europese Unie die de dienst, de licentie of de updates kan raken, en zet de dienst ononderbroken voort onder dezelfde voorwaarden. Hij stopt of beperkt de dienst nooit zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.",
          "Schending is een Tekortkoming die niet te herstellen is.",
          "Bewijs: Leverancier overlegt een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor dat er geen Opschortingsmiddel bestaat, met een overzicht van de updatekanalen en de ondertekening ervan."
        ],
        "toelichting": "Een kill switch of licentiecontrole is de snelste manier om een dienst stil te leggen als een buitenlandse overheid dat wil. Dit artikel sluit die route af, ook voor de fabrikant achter de leverancier.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-5; contracten-B 11 en 17; formule-leverancier-loopholes D-14, D-15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Geen wettelijke eis. Eigen afleiding uit de sanctierisico's. Bron: redteam 9 dec 2026 (eisen.md N-5, contracten-B 11 en 17).",
          "feiten": "Een licentiecontrole, remote disable of updatekanaal van een buitenlandse partij kan een dienst in een keer stilleggen.",
          "afweging": "Wie dit eist, sluit een deel van de markt uit, vooral standaardsoftware met cloudlicenties. Daarom geldt het vanaf niveau 2 en moet de opdrachtgever in de leidraad motiveren waarom het nodig is.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 2."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat de leverancier de dienst als drukmiddel stillegt of beperkt.",
        "letop": "geen",
        "svb": [
          "SVB-B-TS-09",
          "SVB-A-TS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een stopgezette dienst geen kritiek risico.",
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
          "Leverancier legt in bijlage E vast aan welk recht van buiten de EER hij, zijn Groepsmaatschappijen en zijn Onderaannemers zijn onderworpen of kunnen worden gedwongen, welke Buitenlandse Bevelen hem kunnen treffen en welke technische, contractuele en organisatorische maatregelen de uitvoering daarvan voorkomen. Hij garandeert dat dit juist en volledig is.",
          "Als minimum geldt: sleutelbeheer door {{opdrachtgever}} volgens artikel 'Versleuteling en sleutelbeheer', alle Gegevens op Locaties binnen de EER, en toepassing van de artikelen 'Verzoeken van buitenlandse autoriteiten' en 'Meldplichten'. Zonder die maatregelen is de verklaring ongeldig.",
          "Leverancier vernieuwt de verklaring jaarlijks en binnen 10 werkdagen na elke wijziging in structuur, eigendom, financiering, licentie of Onderaannemers.",
          "Leverancier draagt de bewijslast. Schending of onjuistheid is een Tekortkoming."
        ],
        "toelichting": "Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn. Een verklaring zonder minimum en zonder gevolg liet een leverancier onder de CLOUD Act toch volledig voldoen.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-2 en SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 30)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier is gevestigd in de Europese Unie, en elke Groepsmaatschappij en Onderaannemer die Toegang heeft of kan krijgen, of de dienst kan wijzigen of uitschakelen, is dat ook.",
          "Geen persoon of onderneming buiten de Europese Unie, en geen met zo iemand verbonden partij, heeft Zeggenschap over Leverancier, die Groepsmaatschappijen en Onderaannemers, of over de dienst. Dat geldt tot de uiteindelijke zeggenschapshebber. Een tussenholding, nominee-constructie, minderheidsbelang met vetorecht of licentie- of beheerovereenkomst verandert dat niet.",
          "Leverancier, de Groepsmaatschappijen en de Onderaannemers zijn niet onderworpen aan, en kunnen feitelijk niet worden gedwongen door, het recht van een staat buiten de Europese Unie op grond waarvan Gegevens, Sleutels of de werking van de dienst kunnen worden verkregen of beïnvloed. Dat geldt ook als een Groepsmaatschappij Gegevens of Sleutels in bezit, bewaring of beheer heeft ('possession, custody or control').",
          "De dienst is technisch en juridisch zelfstandig. Er is geen operationele, technische (updates, sleutels, control plane, identiteit), financiële of juridische afhankelijkheid van een partij buiten de Europese Unie die Toegang, besluitvorming of beëindiging mogelijk maakt. Licentie- en managementovereenkomsten met de groep legt Leverancier vooraf voor aan {{opdrachtgever}} en ze maken deel uit van de controle.",
          "Leverancier legt dit onderbouwd vast in bijlage E, met een rechtsopinie van een onafhankelijke jurist uit een lidstaat en een volledig overzicht van de eigendomsstructuur tot de uiteindelijke belanghebbenden. Hij vernieuwt dit jaarlijks en binnen 10 werkdagen na elke wijziging.",
          "Leverancier draagt de bewijslast. Hij beroept zich niet op de uitleg van een buitenlandse autoriteit of een buitenlandse rechterlijke uitspraak.",
          "Onjuistheid of onvolledigheid is een Tekortkoming die niet te herstellen is. {{opdrachtgever}} mag ontbinden zonder ingebrekestelling."
        ],
        "toelichting": "Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht van de hele groep, niet alleen van de contractpartij. Een EU-bv met een buitenlandse moeder voldeed formeel aan de oude tekst.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 13, eisen.md N-15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier meldt elke voorgenomen of feitelijke wijziging van Zeggenschap over Leverancier, een Groepsmaatschappij of een Onderaannemer, ook middellijk of in stappen. Hij meldt uiterlijk bij het sluiten van een daartoe strekkende overeenkomst, een openbaar bod of een melding aan een toezichthouder, en in elk geval ten minste [INVULLEN: aantal] maanden voor de wijziging.",
          "Kan Leverancier wegens een wettelijke geheimhoudingsplicht of beursregels niet eerder melden, dan verklaart hij in zijn Inschrijving dat hij {{opdrachtgever}} binnen 24 uur informeert nadat die plicht vervalt. Lid 4 geldt dan alsof de melding tijdig was gedaan.",
          "Komt of kan Zeggenschap, Toegang of een Kritieke Afhankelijkheid bij een persoon of onderneming buiten de Europese Unie komen (ook via een optie, converteerbare lening of vervreemdingsrecht), dan is dat een Tekortkoming zodra het is gebeurd, ook als het is gemeld.",
          "{{opdrachtgever}} kan binnen [INVULLEN: aantal, voorstel 6] maanden na melding of kennisneming de overeenkomst geheel of gedeeltelijk, direct of per een door haar gekozen datum, buitengerechtelijk ontbinden, kosteloos en zonder schadeplicht. Leverancier zet de dienst voort tegen de bestaande prijs en voorwaarden tot het einde van de overstap, ten hoogste [INVULLEN: aantal, voorstel 12] maanden. De kosten van de overstap (migratie, parallel gebruik, herimplementatie) zijn voor Leverancier. Het exitplan in bijlage F geldt.",
          "Tot {{opdrachtgever}} heeft besloten, schort Leverancier alle Toegang en overdracht aan de verkrijger op en blijven Gegevens, Sleutels en beheeromgevingen gescheiden van de verkrijger.",
          "Overdracht, inbreng, splitsing of overname van de overeenkomst of van een deel van de dienst aan een partij buiten de Europese Unie, of aan een partij die door zo iemand wordt beheerst, is niet toegestaan.",
          "Dit artikel laat de artikelen 'Opzegging en ontbinding' en 'Sancties' onverlet.",
          "Bewijs: Leverancier overlegt bij de Inschrijving en bij elke melding een gewaarmerkt overzicht van de eigendomsstructuur tot de uiteindelijke natuurlijke personen, met een uittreksel uit het handelsregister en het UBO-register."
        ],
        "toelichting": "Een overname kan het niveau van de dienst in een keer verlagen. De opdrachtgever moet er dan op tijd van weten, weg kunnen en kunnen voorkomen dat de nieuwe eigenaar ondertussen al toegang heeft.",
        "bron": "EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M5, contracten-B 14, eisen.md N-12)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "kettingbeding",
        "titel": "Doorleggen aan onderaannemers",
        "hoofdstuk": "Soevereiniteit",
        "niveaus": [
          "seal1",
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "Leverancier legt elke eis uit deze overeenkomst, met de artikelen 'Begrippen' en 'Geen omzeiling', schriftelijk en ongewijzigd op aan elke Onderaannemer, in elke schakel van de keten. Hij zorgt dat die Onderaannemer dit op zijn beurt doorlegt, voordat die Onderaannemer iets verricht of Toegang krijgt.",
          "Leverancier staat voor de naleving door Onderaannemers als voor eigen handelen. Een Tekortkoming van een Onderaannemer is een Tekortkoming van Leverancier. Hij kan zich niet beroepen op overmacht of op de Onderaannemer.",
          "Elke Onderaannemer verleent {{opdrachtgever}} rechtstreeks het recht om naleving te vorderen en te controleren. Leverancier zorgt dat de Onderaannemer dit aanvaardt.",
          "Leverancier houdt een register van Onderaannemers bij, met naam, vestigingsland, uiteindelijke zeggenschapshebber, rol, soort Toegang en Locatie. {{opdrachtgever}} kan dat altijd inzien.",
          "Kan een eis niet worden doorgelegd, dan wordt de Onderaannemer niet ingeschakeld. Een Onderaannemer die niet meer voldoet, vervangt Leverancier zonder uitstel, op zijn kosten en zonder onderbreking van de dienst."
        ],
        "toelichting": "Een eis die alleen voor de contractpartij geldt, is te omzeilen door een onderaannemer. Een kettingbeding legt dezelfde eis op elke schakel.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-2; contracten-A M7; contracten-B 15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Art. 28 lid 4 AVG: dezelfde verplichtingen voor subverwerkers. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-2).",
          "feiten": "Een eis die alleen de contractpartij bindt, is te omzeilen met een onderaannemer.",
          "afweging": "Doorleggen kost de leverancier contractuele afspraken met zijn keten. Dat is gebruikelijk bij overheidscontracten. Het derdenbeding in lid 3 is een keuze voor de jurist.",
          "conclusie": "Het artikel is proportioneel vanaf niveau 1."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een onderaannemer of groepsmaatschappij niet aan dezelfde eisen gebonden is.",
        "letop": "geen",
        "svb": [
          "SVB-C-DS-08",
          "SVB-B-OS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 1 zet de leverancier geen onderaannemers in voor gegevens die bescherming vragen.",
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
          "Leverancier schakelt uitsluitend de Onderaannemers in die in bijlage D staan, met naam, vestigingsstaat, staat van Zeggenschap, taak, Locatie en de volgende schakel in de keten. Elke Groepsmaatschappij met Toegang is ook een Onderaannemer.",
          "Leverancier meldt een nieuwe of gewijzigde Onderaannemer ten minste [INVULLEN: aantal] dagen vooraf. {{opdrachtgever}} kan bezwaar maken. Is het bezwaar niet opgelost, dan mag {{opdrachtgever}} de overeenkomst kosteloos opzeggen per de datum van de wijziging.",
          "Leverancier legt Onderaannemers dezelfde verplichtingen op volgens artikel 'Doorleggen aan onderaannemers', blijft volledig verantwoordelijk en is voor hen onbeperkt aansprakelijk voor een Tekortkoming.",
          "Bewijs: Leverancier overlegt bijlage D met een uittreksel uit het handelsregister van elke Onderaannemer en de overeenkomst waarin de verplichtingen zijn doorgelegd."
        ],
        "toelichting": "De AVG staat algemene toestemming met bezwaarrecht toe. Dat past bij lage impact, mits het bezwaar een gevolg heeft en de keten volledig in beeld is.",
        "bron": "AVG art. 28 lid 2 en 4; ESB par. 2.7.6.3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier schakelt uitsluitend de Onderaannemers in die in bijlage D staan, met naam, rechtsvorm, nummer in het handelsregister, vestigingsstaat, staat en natuurlijke personen van Zeggenschap, taak, Locatie van verwerking en van Toegang, en de volgende schakel in de keten. Elke Groepsmaatschappij met Toegang is ook een Onderaannemer, evenals elke leverancier van onderdelen, software, hardware of diensten waarmee Gegevens, metagegevens of logs zichtbaar worden.",
          "Een nieuwe of andere Onderaannemer, of een wijziging van taak, Locatie of Zeggenschap bij een Onderaannemer, vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} per geval. {{opdrachtgever}} beslist binnen [INVULLEN: aantal] weken na een volledige aanvraag. Zwijgen is weigeren. Een algemene of vooraf gegeven toestemming, ook in een verwerkersovereenkomst, is nietig.",
          "{{opdrachtgever}} mag weigeren zonder opgave van redenen als de Onderaannemer niet voldoet aan de artikelen over Locatie, Zeggenschap en rechtsmacht of Versleuteling. Bij weigering zet Leverancier de dienst voort zonder die Onderaannemer.",
          "Leverancier legt Onderaannemers dezelfde verplichtingen op volgens artikel 'Doorleggen aan onderaannemers' en staat voor hen in. Het aansprakelijkheidsplafond uit de algemene voorwaarden geldt niet voor schade door een Tekortkoming van een Onderaannemer in de artikelen over Locatie, Sleutels, Buitenlands Bevel, Zeggenschap en Toegang.",
          "Kan een Onderaannemer die verplichtingen niet of niet langer nakomen, dan beëindigt Leverancier zijn inschakeling zonder uitstel en vervangt hij hem door een Onderaannemer die wel voldoet, op eigen kosten en zonder onderbreking van de dienst.",
          "{{opdrachtgever}} mag de naleving ook bij Onderaannemers controleren. Wijziging van Zeggenschap bij een Onderaannemer valt onder artikel 'Wijziging van zeggenschap'."
        ],
        "toelichting": "De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. Een Onderaannemer is breder dan een subverwerker en omvat de eigen groep van de leverancier.",
        "bron": "AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7, contracten-B 15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier levert een overzicht van alle softwareonderdelen en diensten van derden waarvan de dienst afhankelijk is (software bill of materials). Per onderdeel noemt het de leverancier, de staat van Zeggenschap, de versie, de licentie en de Locatie van Gegevens, Toegang en beheer, en of het een Kritieke Afhankelijkheid is.",
          "Leverancier werkt het overzicht binnen 5 werkdagen bij elke wezenlijke wijziging bij en laat de juistheid jaarlijks verifiëren door een Onafhankelijke Auditor.",
          "Een onjuist of onvolledig overzicht is een Tekortkoming."
        ],
        "toelichting": "GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien. Zonder verificatie en termijn is de opgave van de leverancier zelf het enige bewijs.",
        "bron": "GIBIT 2025 art. 25; EU Cloud Sovereignty Framework, SOV-5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M21)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier levert een overzicht van alle hardware, software, diensten en personen van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst, de staat van Zeggenschap van de leverancier ervan, de Locatie en de vervangbaarheid. Hij werkt het overzicht binnen 5 werkdagen bij elke wijziging bij.",
          "De dienst heeft geen Kritieke Afhankelijkheid van een partij die niet voldoet aan artikel 'Zeggenschap en rechtsmacht', of waarvan Toegang of ingreep door een staat buiten de Europese Unie mogelijk is. Leverancier verklaart dit in bijlage E.",
          "Leverancier zorgt dat {{opdrachtgever}} de dienst zelfstandig of via een derde in de Europese Unie kan voortzetten. Daartoe stelt hij op eigen kosten de broncode, de bouw- en implementatiemiddelen, de configuratie, de infrastructuur als code en de documentatie in bewaring bij een door {{opdrachtgever}} goedgekeurde escrowhouder. Die is gevestigd in de Europese Unie en voldoet aan artikel 'Zeggenschap en rechtsmacht'.",
          "Leverancier werkt de bewaargeving bij elke wezenlijke wijziging bij, en ten minste elk kwartaal, en laat jaarlijks door een Onafhankelijke Auditor verifiëren dat de stukken volledig zijn en een werkende dienst opleveren.",
          "De escrowhouder geeft de stukken vrij bij faillissement, surseance, staking van de dienst, een wijziging van Zeggenschap in strijd met dit contract, een sanctie of een Tekortkoming. {{opdrachtgever}} krijgt daarvoor nu een eeuwigdurend, onherroepelijk gebruiksrecht, ook voor aanpassing en gebruik door derden. Sleutels zijn geen onderdeel van de bewaargeving."
        ],
        "toelichting": "Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar; vraag het alleen als het echt nodig is. De keuze tussen open source of escrow is geschrapt: een leverancier kiest anders de zwakste.",
        "bron": "EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M14, contracten-B 23 en 25)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier geeft {{opdrachtgever}} op elk moment kosteloos Toegang tot alle Gegevens, ook bij een geschil of uitblijven van betaling. Op verzoek levert hij binnen 5 werkdagen een volledige kopie in een open, gedocumenteerd en machineleesbaar formaat dat {{opdrachtgever}} kiest en dat zonder Leverancier bruikbaar is. Daarbij horen metagegevens, schema's, logbestanden en configuraties, zodat de dienst elders zonder verlies van functionaliteit kan doorgaan.",
          "Leverancier heeft geen retentie-, opschortings- of verrekeningsrecht ten aanzien van Gegevens, Sleutels, de dienst of de overstap.",
          "Na het einde van de overeenkomst draagt Leverancier alle Gegevens binnen [INVULLEN: termijn] kosteloos over. Daarna verleent hij gedurende [INVULLEN: aantal] maanden medewerking aan de overstap, tegen de tarieven uit het prijzenblad.",
          "Leverancier houdt geen kopie, ook niet bij een Groepsmaatschappij of Onderaannemer.",
          "Bewijs: Leverancier voert jaarlijks een testexport uit met {{opdrachtgever}} erbij en overlegt het testrapport, de lijst van overgedragen Gegevens en een verklaring van zijn bestuurder dat geen kopie achterblijft."
        ],
        "toelichting": "Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. Zonder verbod op achterhouden en zonder een volledig begrip van gegevens zit er een gat in de uitstap.",
        "bron": "ESB eis 12; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15, contracten-B 29)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier legt binnen 30 dagen na ondertekening een exitplan voor als bijlage F. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}. Zonder goedkeuring geldt een door {{opdrachtgever}} vastgesteld plan.",
          "Het plan beschrijft hoe de dienst doorgaat bij einde van de overeenkomst, faillissement, overname, ontbinding, staking van de dienst, wijziging van Zeggenschap en uitval van een Kritieke Afhankelijkheid, met stappen, termijnen, kosten en rollen.",
          "Leverancier zet de dienst voort en werkt mee aan de overstap gedurende [INVULLEN: aantal] maanden na het einde of de ontbinding, onder de voorwaarden van deze overeenkomst en tegen de tarieven uit het prijzenblad. Hij mag de dienst of de medewerking niet opschorten of weigeren, ook niet bij een geschil of niet-betaling.",
          "Partijen toetsen het plan jaarlijks op papier. Leverancier herstelt gebreken binnen [INVULLEN: termijn].",
          "Bewijs: Leverancier overlegt het goedgekeurde exitplan en het verslag van de jaarlijkse toets."
        ],
        "toelichting": "Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten. Een plan van de leverancier zelf zonder goedkeuring en zonder voortzettingsplicht is waardeloos.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; Data Act hoofdstuk VI (alleen op naam); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 22)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier legt binnen 30 dagen na ondertekening een exitplan voor als bijlage F. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}. Zonder goedkeuring geldt een door {{opdrachtgever}} vastgesteld plan.",
          "Het plan beschrijft hoe de dienst doorgaat bij einde van de overeenkomst, faillissement, overname, ontbinding, staking van de dienst, wijziging van Zeggenschap, een Buitenlands Bevel, een sanctie en uitval van een Kritieke Afhankelijkheid, met stappen, termijnen, kosten en rollen. Het legt uit hoe de dienst binnen [INVULLEN: termijn] volledig overgaat naar {{opdrachtgever}} of een door haar aangewezen partij in de Europese Unie, met alle Gegevens, configuraties, infrastructuur als code, bouw- en deploymentomgeving, documentatie, licenties en kennisoverdracht.",
          "Leverancier zet de dienst voort en werkt mee aan de overstap gedurende [INVULLEN: aantal] maanden na het einde of de ontbinding, onder de voorwaarden van deze overeenkomst en tegen de tarieven uit het prijzenblad. Hij mag de dienst of de medewerking niet opschorten of weigeren, ook niet bij een geschil of niet-betaling. Hij doet afstand van retentie-, opschortings- en verrekeningsrechten.",
          "Partijen testen het plan jaarlijks, waaronder het werkelijk voortzetten van de dienst door {{opdrachtgever}} of een derde op een testomgeving in de Europese Unie binnen [INVULLEN: termijn]. De kosten van de test zijn voor Leverancier. Hij herstelt gebreken binnen [INVULLEN: termijn]. Bij niet tijdig herstel geldt artikel 'Sancties'.",
          "Een exitplan geldt voor elk contract op dit niveau, ongeacht het aantal applicaties.",
          "Bewijs: Leverancier overlegt het goedgekeurde exitplan en het rapport van de jaarlijkse test, met de gemeten tijd van overname, en een verklaring van de Onafhankelijke Auditor over de test."
        ],
        "toelichting": "Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan. De omvang van de inkoop verandert niets aan het risico van de gegevens.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 7 en 22)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Leverancier vernietigt alle Gegevens, ook in back-ups, kopieën, logbestanden, afgeleide gegevens en bij Groepsmaatschappijen en Onderaannemers, binnen [INVULLEN: termijn] nadat {{opdrachtgever}} schriftelijk heeft bevestigd dat de overdracht volledig en bruikbaar is, en niet eerder.",
          "Leverancier bevestigt de vernietiging schriftelijk, ondertekend door een bestuurder. Bij niveau 3 en 4 laat hij dat verifiëren door een Onafhankelijke Auditor.",
          "Leverancier houdt geen kopie, ook niet op grond van een Buitenlands Bevel of een verzoek van een Groepsmaatschappij. Alleen een rechter van een lidstaat kan bewaring verplichten, en dan eerst na informatie aan {{opdrachtgever}}.",
          "Sleutels worden vernietigd, niet overgedragen, zodra {{opdrachtgever}} dat verlangt. De bewaarde Gegevens zijn dan onleesbaar."
        ],
        "toelichting": "De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar. Vernietigen voordat de overdracht is gelukt kan juist tot verlies leiden.",
        "bron": "AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "De prijzen in het prijzenblad van de Inschrijving omvatten alle kosten van de naleving van deze overeenkomst. Dat zijn onder meer de eisen aan Locatie, Toegang, Sleutelbeheer, Onderaannemers, controle, exit en het vervangen van Onderaannemers.",
          "Een prijsverhoging wegens een wijziging van recht, Onderaannemers, Locaties of Zeggenschap is uitgesloten, tenzij {{opdrachtgever}} die vooraf schriftelijk heeft aanvaard.",
          "Leverancier factureert [INVULLEN: moment en wijze]. Een betaling of factuur is geen erkenning dat is nagekomen."
        ],
        "toelichting": "Vast onderdeel van elke overeenkomst. Zonder lid 1 en 2 kan de leverancier de kosten van de soevereiniteitseisen later doorberekenen.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 4 en 5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M32)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Voor aansprakelijkheid gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', tenzij hier anders is bepaald: [INVULLEN: afwijking of 'geen'].",
          "Het aansprakelijkheidsplafond uit de algemene voorwaarden geldt niet voor schade door (a) een Tekortkoming in de artikelen over Locatie, Toegang, Sleutels, Zeggenschap en rechtsmacht, Buitenlands Bevel, Onderaannemers, Gebruik van gegevens, Geheimhouding, Meldplichten, of Geen uitschakeling op afstand, voor zover die in deze overeenkomst staan, (b) een Buitenlands Bevel of sanctie die Leverancier, een Groepsmaatschappij of een Onderaannemer heeft uitgevoerd, (c) opzet of bewuste roekeloosheid van Leverancier, zijn leidinggevenden of Onderaannemers, en (d) de vrijwaring en de boeten uit artikel 'Sancties'. Voor die schade is Leverancier onbeperkt aansprakelijk, met boeten en kosten van toezichthouders, melding van datalekken, herstel en overstap.",
          "Voor overige schade geldt een maximum van [INVULLEN: aantal] maal de jaarvergoeding per gebeurtenis, met een ondergrens van [INVULLEN: bedrag].",
          "Leverancier is en blijft verzekerd tegen beroepsaansprakelijkheid en cyberrisico's voor ten minste [INVULLEN: bedrag] per gebeurtenis en per jaar. De dekking omvat gegevensverlies, boeten voor zover wettelijk verzekerbaar en schade door een Buitenlands Bevel. De verzekeraar is gevestigd in de Europese Unie. Leverancier toont de polis jaarlijks aan."
        ],
        "toelichting": "GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens en soevereiniteitsschendingen staat de schade daar niet mee in verhouding. Het hogere bedrag is een keuze voor de jurist.",
        "bron": "GIBIT 2025 art. 17 en 18; ESB par. 3.6.1; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10, contracten-B 21, eisen.md N-9)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "sancties",
        "titel": "Sancties",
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
          "Bij een Tekortkoming herstelt Leverancier binnen 5 werkdagen en rapporteert hij volledig. Hij verbeurt daarbij een boete van [INVULLEN: bedrag] per dag dat de Tekortkoming voortduurt.",
          "Voor een Tekortkoming in een verplichting over Locatie, Toegang, Sleutels, Zeggenschap, Buitenlands Bevel, Onderaannemers, Personeel, Gebruik van gegevens, Geheimhouding, Meldplichten, Controle of Geen uitschakeling op afstand, voor zover die verplichtingen in deze overeenkomst staan, verbeurt Leverancier zonder ingebrekestelling een direct opeisbare boete van [INVULLEN: bedrag] per gebeurtenis, of [INVULLEN: percentage] van de jaarwaarde van de overeenkomst als dat meer is. Elk afzonderlijk geval van Toegang, doorgifte, wijziging of onjuiste verklaring is een gebeurtenis.",
          "De boete komt bovenop nakoming en laat het recht op volledige schadevergoeding onverlet. De rechter kan de boete alleen matigen voor zover de wet dat dwingend toelaat.",
          "{{opdrachtgever}} mag haar betalingen opschorten en de overeenkomst geheel of gedeeltelijk buitengerechtelijk ontbinden, zonder dat Leverancier schadevergoeding of boete kan vorderen. Ze behoudt het recht op de dienst tijdens de exit.",
          "Bij ontbinding of beëindiging wegens een Tekortkoming zet Leverancier de dienst voort en werkt hij mee aan de overstap gedurende [INVULLEN: aantal, voorstel 24] maanden, tegen de oude prijs en op zijn kosten. Dat geldt ook als hij de dienst door een Buitenlands Bevel of sanctie niet kan voortzetten.",
          "Leverancier vrijwaart {{opdrachtgever}} voor alle schade, boeten, kosten en claims van derden, waaronder betrokkenen en toezichthouders, die uit een Tekortkoming voortvloeien.",
          "Leverancier draagt de bewijslast dat hij heeft voldaan. Hij kan zich niet beroepen op overmacht, buitenlands recht, een Buitenlands Bevel, een bepaling in een licentie of onlinevoorwaarden, of het handelen van een Groepsmaatschappij of Onderaannemer.",
          "Een onjuiste verklaring in de Inschrijving of tijdens de looptijd geeft {{opdrachtgever}} daarnaast het recht Leverancier uit te sluiten van de lopende procedure en, voor zover het aanbestedingsrecht dat toestaat, van latere procedures."
        ],
        "toelichting": "Zonder sanctie is een eis een wens. Alleen geheimhouding had een boete en ontbinding dekte niet alle soevereiniteitsartikelen. Dit artikel is het centrale stelsel van herstel, boete, opschorting, ontbinding en exit op kosten van de leverancier. Bedragen zijn invulpunten.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10; eisen.md N-8; formule-leverancier-loopholes AB-5 S-1 t/m S-6)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "GIBIT 2025 art. 17 en 18 (aansprakelijkheid). De boeten en de uitsluiting van het plafond zijn eigen afleiding. Bron: redteam 9 dec 2026 (contracten-A M10, eisen.md N-8, formule-leverancier-loopholes AB-5).",
          "feiten": "Alleen geheimhouding had een boete. Ontbinding dekte niet alle soevereiniteitsartikelen. De aansprakelijkheid stond ver onder de werkelijke schade.",
          "afweging": "Hoge boeten en onbeperkte aansprakelijkheid zijn zwaar en kunnen inschrijvers afschrikken. De bedragen zijn daarom invulpunten die moeten passen bij de waarde van de overeenkomst. Matiging door de rechter blijft mogelijk voor zover de wet dat dwingend toelaat.",
          "conclusie": "Het artikel is proportioneel op elk niveau, mits de bedragen in verhouding staan tot de overeenkomst."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat een overtreding zonder gevolg blijft en de eisen daardoor niet afdwingbaar zijn.",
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
        "id": "overdracht",
        "titel": "Overdracht van de overeenkomst",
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
          "Overdracht, inbreng, splitsing, cessie, uitbesteding of overname van de overeenkomst, de dienst of een deel daarvan, ook binnen de groep van Leverancier, vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}.",
          "Zonder zo'n toestemming is elke overdracht ongeldig. {{opdrachtgever}} mag daarbij ontbinden en Leverancier verbeurt de boete uit artikel 'Sancties'.",
          "Zonder toestemming van {{opdrachtgever}} geeft Leverancier de verkrijger geen Toegang tot Gegevens, Sleutels of beheeromgevingen."
        ],
        "toelichting": "Een overdracht binnen de groep of een bedrijfsoverdracht kan de leverancier vervangen door een partij die niet aan de eisen voldoet. Het aanbestedingsrecht legt aan vervanging na gunning eigen grenzen.",
        "bron": "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-12; contracten-B 14; formule-leverancier-loopholes AB-3 lid 3)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Aanbestedingsrecht legt grenzen aan vervanging van de opdrachtnemer na gunning (de artikelnummers zijn niet gecontroleerd). Bron: redteam 9 dec 2026 (eisen.md N-12).",
          "feiten": "Overdracht binnen de groep of een bedrijfsoverdracht kan de leverancier vervangen door een partij die niet aan de eisen voldoet.",
          "afweging": "Toestemming vooraf kost de leverancier weinig en beschermt de gunning. Weigering moet wel passen binnen het aanbestedingsrecht.",
          "conclusie": "Het artikel is proportioneel op elk niveau."
        },
        "vorm": "contract",
        "verband": "Dekt het risico dat het contract of de zeggenschap over de leverancier na gunning in andere handen komt.",
        "letop": "geen",
        "svb": [
          "SVB-C-OS-04",
          "SVB-B-TS-05"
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
        "id": "beeindiging-0",
        "titel": "Opzegging en ontbinding",
        "hoofdstuk": "Financieel en juridisch",
        "niveaus": [
          "seal0",
          "seal1"
        ],
        "alsSoort": null,
        "leden": [
          "Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', voor zover dit artikel niet anders bepaalt.",
          "Leverancier mag de overeenkomst niet opzeggen of beëindigen wegens een geschil, en geen dienst of medewerking opschorten of achterhouden, voordat de overdracht van Gegevens volgens artikel 'Overdracht van gegevens' is afgerond.",
          "{{opdrachtgever}} mag de overeenkomst direct ontbinden als Leverancier de Gegevens gebruikt voor een ander doel dan de dienst of een verplichting uit de artikelen 'Geheimhouding' of 'Overdracht van gegevens' schendt."
        ],
        "toelichting": "Voor lage niveaus volstaan de standaardregels, met twee aanvullingen: de leverancier kan de gegevens niet gijzelen en misbruik is altijd een reden om te ontbinden.",
        "bron": "GIBIT 2025 art. 27; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', voor zover dit artikel niet anders bepaalt.",
          "{{opdrachtgever}} mag de overeenkomst geheel of gedeeltelijk, buitengerechtelijk en met onmiddellijke ingang ontbinden, kosteloos en zonder ingebrekestelling of schadeplicht, als Leverancier tekortschiet in een verplichting uit de hoofdstukken Gegevens, Beveiliging en continuiteit, Soevereiniteit of Exit, of in het artikel 'Plaats van verwerking'. Dat geldt ook als de tekortkoming voortvloeit uit een Buitenlands Bevel, een sanctie, een overheidsmaatregel of de handelwijze van een Onderaannemer of Groepsmaatschappij. Dat zijn nooit overmacht.",
          "{{opdrachtgever}} mag ook ontbinden als een verklaring of bijlage van Leverancier, ook in de Inschrijving, niet juist of niet volledig blijkt, ook als Leverancier dat niet wist, of als de Zeggenschap verandert in strijd met artikel 'Wijziging van zeggenschap'.",
          "Een herstelbare Tekortkoming herstelt Leverancier binnen 5 werkdagen na kennisgeving. Daarna kan de ontbinding zonder verdere ingebrekestelling volgen.",
          "Vermoedt {{opdrachtgever}} een Tekortkoming, dan mag zij de Toegang van Leverancier tot Gegevens en de Verwerking opschorten of beperken. Leverancier mag de dienst dan niet opschorten en heeft geen retentierecht op Gegevens, Sleutels of de overstap.",
          "Bij ontbinding betaalt Leverancier het vooruitbetaalde deel voor de periode na de ontbinding terug. De artikelen over exit, vernietiging, geheimhouding en aansprakelijkheid blijven gelden. Leverancier zet de dienst voort tijdens de overstap volgens artikel 'Sancties'."
        ],
        "toelichting": "De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. De oude tekst noemde alleen een deel van de artikelen; sleutels, personeel, audit en exit stonden er niet in.",
        "bron": "GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8, contracten-B 6)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier zet de zorg of hulp en de dossierfunctie voor lopende cliënten voort tot een nieuwe aanbieder die heeft overgenomen en de overdracht is geslaagd. Een maximumtermijn geldt niet. Besluit of handelen van een groepsmaatschappij, zoals een sanctie of het stopzetten van een product, ontslaat Leverancier hier niet van.",
          "Leverancier draagt het cliëntdossier op verzoek van {{opdrachtgever}} of de nieuwe aanbieder over, in een open, gedocumenteerd formaat met alle metagegevens en zonder kosten. Is er geen toestemming van de cliënt of geen wettelijke grondslag, dan beslist {{opdrachtgever}}. Leverancier beslist hierover niet.",
          "Na beëindiging bewaart een Europese leverancier het dossier voor de resterende wettelijke termijn, op kosten van Leverancier, uitsluitend binnen de EU en onder alle eisen van het niveau van deze overeenkomst.",
          "Bewijs: Leverancier overlegt bij inschrijving het overdrachtsplan en voert het jaarlijks als test uit. Een onafhankelijke auditor in de EU controleert de uitkomst.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een cliënt mag niet zonder hulp vallen omdat een contract eindigt. De gemeente heeft een zorgplicht, dus de overdracht moet in het contract staan.",
        "bron": "Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier bewaart het dossier ten minste 20 jaar na de laatste wijziging, tenzij een andere wettelijke termijn geldt. Leverancier bewaart het uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups, onder alle eisen die voor het hoogste niveau van deze overeenkomst gelden.",
          "Beëindiging van de overeenkomst, of van het product door een groepsmaatschappij, verkort de bewaartermijn niet. Bij beëindiging draagt Leverancier het dossier over aan een door {{opdrachtgever}} aangewezen Europese leverancier. De kosten zijn voor Leverancier.",
          "Leverancier vernietigt het dossier na de termijn alleen op schriftelijke opdracht van {{opdrachtgever}}, inclusief alle kopieën, back-ups en afgeleiden, ook bij onderaannemers. Een andere bepaling over vernietiging, ook in het artikel Vernietiging, gaat hier niet boven.",
          "Alleen personen die {{opdrachtgever}} heeft aangewezen hebben toegang. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang.",
          "Bewijs: Leverancier overlegt bij inschrijving de bewaarlocaties. Een onafhankelijke auditor in de EU controleert bewaring en vernietiging jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Hulpverleners moeten het dossier bewaren, ook als de overeenkomst eindigt. Dit bepaalt hoe lang de opslag en de exitregeling moeten werken.",
        "bron": "Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier legt een geheimhoudingsplicht op aan iedereen die toegang heeft of toegang kan krijgen tot cliëntgegevens, ook als die persoon er normaal niet mee werkt, zoals support en beheer. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers. De plicht gaat minstens zo ver als het beroepsgeheim.",
          "Leverancier overlegt binnen 5 werkdagen na verzoek de getekende verklaringen aan {{opdrachtgever}}, zonder redactie, en vernieuwt ze elk jaar.",
          "Leverancier is hoofdelijk aansprakelijk voor schending door al deze personen. Per schending betaalt Leverancier een boete van € [INVULLEN: bedrag].",
          "Een medewerker buiten de EU, of een medewerker die onder instructie van een partij buiten de EU staat, krijgt geen toegang tot cliëntgegevens.",
          "Bewijs: {{opdrachtgever}} controleert steekproefsgewijs de personeelsdossiers. Een onafhankelijke auditor in de EU controleert de toegangslijsten jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Hulpverleners hebben een wettelijk beroepsgeheim. Dat moet doorwerken naar de ICT-leverancier en andere ondersteuners.",
        "bron": "Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "{{opdrachtgever}} en haar controleur mogen achteraf elke declaratie en elk dossier controleren, zonder beperking tot wat Leverancier relevant noemt. Dit geldt ook voor systemen en logbestanden van groepsmaatschappijen en onderaannemers.",
          "Leverancier legt elke toegang tot dossiers vast, ook toegang door personeel van Leverancier, groepsmaatschappijen, beheerders en systemen. De logging staat in een omgeving die {{opdrachtgever}} beheert.",
          "Bij onrechtmatige declaraties betaalt Leverancier het bedrag terug en vergoedt de controlekosten, naar de maatstaf van [INVULLEN: percentage].",
          "Bewijs: Leverancier levert binnen [INVULLEN: aantal] dagen alle gevraagde stukken. {{opdrachtgever}} laat dit controleren door een onafhankelijke auditor in de EU.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Gemeenten moeten kunnen aantonen dat uitgaven rechtmatig zijn. Dat vraagt om recht op controle in het contract.",
        "bron": "Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier werkt mee aan een overstap naar een andere aanbieder of naar eigen beheer. Gelden er meerdere termijnen, bijvoorbeeld uit de wet, uit het artikel Exit en uit het exitplan, dan geldt de termijn die het gunstigst is voor {{opdrachtgever}}. Een wettelijke maximumtermijn is nooit een recht van Leverancier om langer te nemen.",
          "Alle kosten van de overstap zijn voor Leverancier. Daaronder vallen kosten voor gegevensoverdracht, uitgaand dataverkeer (egress), ondersteuning en parallel draaien. Leverancier brengt hiervoor ook voor 12 januari 2027 niets in rekening.",
          "Leverancier levert alle gegevens, metagegevens, configuraties, koppelingen, workflows, rechtenstructuren, auditlogs en digitale activa (zoals applicaties, VM-images en scripts) in een open, gedocumenteerd formaat. {{opdrachtgever}} of een derde kan dit zonder hulp, licentie of software van Leverancier uitvoeren en lezen.",
          "De dienst en de toegang tot de gegevens lopen tijdens de overstap door onder dezelfde voorwaarden. Leverancier schort niets op, ook niet bij een geschil over betaling.",
          "Bewijs: Leverancier voert op verzoek van {{opdrachtgever}} een proefmigratie uit. Een onafhankelijke, door {{opdrachtgever}} goedgekeurde auditor in de EU controleert het resultaat. Een verklaring van Leverancier alleen geldt niet als bewijs.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken.",
        "bron": "Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier schakelt uitsluitend onderaannemers in die in de bijlage Subverwerkers en locaties staan. Dit geldt ook voor groepsmaatschappijen, ook voor onderaannemers van onderaannemers en ook voor een partij die geen persoonsgegevens verwerkt maar wel toegang heeft of waar de dienst van afhangt.",
          "Een nieuwe of andere onderaannemer, of een wijziging in de zeggenschap over een onderaannemer, vereist vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier meldt dit ten minste [INVULLEN: aantal] dagen vooraf. Zwijgen van {{opdrachtgever}} geldt als weigering.",
          "Leverancier legt elke onderaannemer dezelfde verplichtingen op als in deze overeenkomst, in het bijzonder over plaats van verwerking, toegang, buitenlandse verzoeken, audit en exit. {{opdrachtgever}} kan die verplichtingen rechtstreeks tegen de onderaannemer inroepen (derdenbeding).",
          "Een onderaannemer die onder het recht of het gezag van een staat buiten de EU valt, wordt niet ingeschakeld.",
          "Zonder toestemming mag de wijziging niet worden doorgevoerd. Voert Leverancier haar toch door, dan mag {{opdrachtgever}} de overeenkomst direct en kosteloos ontbinden. Leverancier zet de dienst dan voort tijdens de overgangsperiode. Leverancier betaalt ook een boete volgens het artikel Sancties.",
          "Leverancier is volledig aansprakelijk voor elke onderaannemer.",
          "Bewijs: de bijlage is een levend register. Leverancier overlegt bij inschrijving de volledige keten met gelieerdheid en vestigingsland. {{opdrachtgever}} vergelijkt dit met het handelsregister en het UBO-register en met netwerk- en toegangsgegevens. Een onafhankelijke auditor in de EU controleert dit jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten.",
        "bron": "AVG art. 28 lid 2 en 4",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Alleen {{opdrachtgever}} bepaalt het gebruik van prompts, uitvoer, embeddings, feedback, metagegevens en afgeleide gegevens. Geen andere partij, daaronder begrepen Leverancier, de modelaanbieder en hun groepsmaatschappijen, gebruikt, deelt of beoordeelt ze, behalve om de dienst aan {{opdrachtgever}} te leveren.",
          "Niemand gebruikt deze gegevens om modellen te trainen, te verbeteren, af te stemmen of te evalueren. Dit geldt ook voor veiligheidsclassificatie, filters, regelgebaseerde controles en misbruikdetectie.",
          "Geen menselijke beoordeling van prompts of uitvoer door personeel van Leverancier of een andere partij, behalve met toestemming van {{opdrachtgever}} per geval.",
          "Opslag van prompts en uitvoer is uitgesloten (nul dagen), tenzij {{opdrachtgever}} schriftelijk een termijn van [INVULLEN: aantal] dagen vastlegt. Daarna verwijdert Leverancier alles, ook bij onderaannemers en in back-ups, en bevestigt dit met een verklaring.",
          "Alle verwerking, ook inferentie, vindt uitsluitend binnen de EU plaats (zie ook het artikel Modelhosting binnen de EU).",
          "Bewijs: Leverancier legt bij inschrijving de architectuur en de afspraken met de modelaanbieder over, met een bevestiging van nul bewaring. Een onafhankelijke auditor in de EU controleert dit technisch.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel.",
        "bron": "AVG art. 5 lid 1 onder b en 28 lid 3 onder a",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "AVG art. 5 lid 1 onder b en 28 lid 3 onder a. De verwijzing is een steun voor de eis. De eis zelf is een eigen afleiding en staat niet zo in de wet.",
          "feiten": "Deze eis hoort bij 3 tendersoorten, zoals AI-toepassingen en taalmodellen, Software als dienst en Kantoorautomatisering en samenwerking. Het gaat om gegevens zoals Klantcontact/KCC, Woo-dossiers, E-mail en documentbeheer en Financiele administratie. De tendersoorten hebben beschermingsniveau 2. Een leverancier kan invoer van de klant gebruiken om een model te trainen. Gegevens kunnen dan in andere uitkomsten terugkomen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 1 tot en met 4. De eis geldt vanaf niveau 1. Eigen afleiding: de AVG verbiedt hergebruik zonder opdracht van de verantwoordelijke, maar noemt training niet met name. De eis maakt dat duidelijk en kost de leverancier alleen het afzien van hergebruik. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij alleen hergebruik uitsluit dat de AVG toch al beperkt."
        },
        "alsTender": [
          "ict-ai",
          "ict-saas",
          "ict-m365",
          "ict-werkplek",
          "ict-beheer",
          "ict-datacenter"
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier deponeert bij een escrow-agent de volledige broncode, de bouw- en uitrolomgeving, buildscripts, afhankelijkheden, infrastructuur als code, ondertekeningssleutels van de uitgifte, documentatie en licenties. Bij een SaaS-dienst hoort daar ook een werkende kopie van de productie-inrichting bij. Dit gebeurt bij elke nieuwe versie.",
          "De escrow-agent is gevestigd in de EU, valt niet onder zeggenschap van een partij buiten de EU, is geen groepsmaatschappij van Leverancier en is goedgekeurd door {{opdrachtgever}}.",
          "Leverancier laat elk half jaar op eigen kosten met een bouwtest door een onafhankelijke partij vaststellen dat het depot volledig is en dat de dienst ermee kan worden gebouwd en gedraaid.",
          "Het depot wordt vrijgegeven bij: faillissement of surseance van Leverancier of van een groepsmaatschappij; beëindiging, intrekking of beperking van de dienst, het product of een licentie; een wijziging van zeggenschap naar een partij buiten de EU; een sanctie of overheidsmaatregel die de dienst raakt; een onderbreking van de dienst door een partij in de keten; ontbinding op grond van deze overeenkomst; of niet-nakoming.",
          "Leverancier en elke groepsmaatschappij die rechthebbende is, verlenen {{opdrachtgever}} rechtstreeks een onherroepelijke, overdraagbare, wereldwijde licentie zonder tijdslimiet. {{opdrachtgever}} en een door haar aangewezen derde mogen de code gebruiken, aanpassen, onderhouden en uitvoeren zolang de behoefte bestaat.",
          "Bewijs: Leverancier overlegt het escrowcontract, de eigendomsketen van de rechten, de licentieverklaringen van de groepsmaatschappijen en elk verificatierapport. {{opdrachtgever}} controleert die stukken.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht.",
        "bron": "Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier ondersteunt de open standaarden van de pas-toe-of-leg-uit-lijst die voor deze dienst gelden. Afwijken kan alleen met vooraf schriftelijke toestemming van {{opdrachtgever}}.",
          "Koppelvlakken zijn gedocumenteerd en te gebruiken zonder extra kosten.",
          "Geen licentie, gebruiksvoorwaarde, limiet op aantal aanroepen of andere voorwaarde van Leverancier of een groepsmaatschappij beperkt het gebruik van de koppelvlakken door {{opdrachtgever}} of een opvolger.",
          "Bewijs: Leverancier overlegt bij inschrijving de documentatie van de koppelvlakken en de licentieteksten voor het gebruik ervan. {{opdrachtgever}} toetst dit met een proefkoppeling.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel.",
        "bron": "Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier voert alleen tests uit binnen een schriftelijk afgesproken scope en periode en met toestemming van {{opdrachtgever}}.",
          "Alleen {{opdrachtgever}} ontvangt kwetsbaarheden en testresultaten. Geen andere partij, daaronder begrepen groepsmaatschappijen, overheden, kwetsbaarheidsprogramma's en processen waarin overheden kwetsbaarheden afwegen, ontvangt ze.",
          "Alle verzamelde gegevens worden na afronding vernietigd en Leverancier bevestigt dit schriftelijk. Leverancier bewaart geen bevindingen, ook niet in samengevatte vorm.",
          "Het testteam werkt uitsluitend vanuit de EU, valt onder zeggenschap van een partij in de EU en bestaat uit personen die {{opdrachtgever}} naamsgewijs heeft goedgekeurd, met geheimhouding en een VOG.",
          "Bewijs: Leverancier overlegt de teamlijst met vestigingsplaats en dienstverband en de testrapporten. {{opdrachtgever}} controleert de toegangsregisters.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een pentest geeft toegang tot gevoelige systemen. Duidelijke grenzen beschermen tegen schade en strafbaar handelen.",
        "bron": "Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Een incident is elke gebeurtenis die de dienst, de gegevens, de sleutels, de beheerlaag of de bouw- en leveringsketen raakt. Daaronder vallen aanvallen op de bouwomgeving, het updatekanaal of een platform, en elke toegang tot gegevens of sleutels die {{opdrachtgever}} niet heeft opgedragen, ook door een overheid of een groepsmaatschappij.",
          "Leverancier meldt een incident direct en uiterlijk binnen 24 uur nadat Leverancier of een onderaannemer het kon weten. Heeft een ander artikel een andere termijn, dan geldt de kortste.",
          "Leverancier levert binnen 72 uur alle gegevens die {{opdrachtgever}} nodig heeft voor haar melding aan de toezichthouder. {{opdrachtgever}} bepaalt wat nodig is. Leverancier weigert niets om reden van vertrouwelijkheid of beleid.",
          "Leverancier voegt de logbestanden bij en laat een onafhankelijke onderzoeker van {{opdrachtgever}} onderzoek doen.",
          "Bewijs: Leverancier overlegt bij inschrijving het meldproces en oefent het jaarlijks met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft.",
        "bron": "AVG art. 33 lid 2; NIS2-richtlijn art. 23",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Updates, patches en configuratiewijzigingen worden uitsluitend gebouwd, ondertekend en uitgerold door personeel in de EU, via infrastructuur in de EU, onder zeggenschap van een partij in de EU.",
          "Leverancier kondigt elke update ten minste [INVULLEN: aantal] dagen vooraf aan. {{opdrachtgever}} test elke update en mag haar uitstellen. Alleen een kwetsbaarheid die {{opdrachtgever}} zelf als acuut erkent, mag direct worden uitgerold.",
          "Updates bevatten geen mogelijkheid tot toegang of gegevensuitvoer. Automatische, niet-aangekondigde en op afstand uit te voeren updates door een partij buiten de EU zijn verboden.",
          "Leverancier levert bij elke release een actuele SBOM in machineleesbaar vorm, een lijst van alle uitgaande verbindingen van het product en, waar mogelijk, een reproduceerbare build.",
          "Leverancier lost elke kwetsbaarheid die {{opdrachtgever}} als ernstig beoordeelt op binnen [INVULLEN: aantal] dagen en meldt een bekende kwetsbaarheid binnen 24 uur.",
          "Leverancier levert beveiligingsupdates tot [INVULLEN: aantal] jaar na het einde van de overeenkomst.",
          "Bewijs: Leverancier overlegt de beschrijving van het bouw- en ondertekeningsproces en de plaats van de ondertekeningssleutels. Een onafhankelijke auditor in de EU controleert het updatekanaal en het uitgaande verkeer.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk.",
        "bron": "NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier bewaart archiefbescheiden volgens de selectielijst van {{opdrachtgever}} uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.",
          "Leverancier vernietigt alleen op schriftelijke opdracht van {{opdrachtgever}}. Geen ander artikel gaat daarvoor. Leverancier vernietigt dan ook alle kopieën, back-ups, indexen en afgeleiden, ook bij onderaannemers, en bevestigt dit met een verklaring.",
          "Leverancier brengt bescheiden binnen [INVULLEN: aantal] dagen na verzoek over naar de archiefbewaarplaats, in een openbaar, gedocumenteerd archiefformaat met alle metagegevens, controlesommen en herkomstgegevens. Dit is een plicht van Leverancier. De kosten zijn voor Leverancier.",
          "Alleen personen die {{opdrachtgever}} heeft aangewezen, hebben toegang tot de bescheiden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang, ook niet voor ondersteuning of beheer.",
          "Bewijs: Leverancier overlegt bij inschrijving het formaat en een proefoverdracht. {{opdrachtgever}} laat de volledigheid en de vernietiging controleren door een onafhankelijke auditor in de EU.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat.",
        "bron": "Archiefwet 1995 art. 3 en 12",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier zorgt dat de dienst zoeken, selecteren, lakken en exporteren van documenten voor Woo-verzoeken en voor actieve openbaarmaking mogelijk maakt. Dit is een plicht van Leverancier.",
          "Het systeem legt metagegevens vast voor elke wettelijke uitzonderingsgrond. De export gebeurt in een open, gedocumenteerd formaat zonder extra kosten. Het metagegevensmodel is niet gebonden aan één leverancier.",
          "Zoekopdrachten, bezoekersgegevens en IP-adressen van bezoekers van het openbare portaal blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen Leverancier en groepsmaatschappijen, gebruikt of deelt ze, ook niet voor analyse.",
          "Ondersteuning en toegang tot de dossiers geschieden uitsluitend vanuit de EU door personeel dat {{opdrachtgever}} heeft aangewezen.",
          "Bewijs: Leverancier overlegt bij inschrijving een proefexport en een beschrijving van de gegevensstromen. {{opdrachtgever}} controleert het netwerkverkeer van het portaal.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Overheden moeten besluiten en documenten openbaar maken. Het systeem moet dat in redelijke tijd mogelijk maken.",
        "bron": "Wet open overheid art. 2.1, 3.1 en 5.1",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Uitsluitend {{opdrachtgever}} bepaalt het gebruik van het BSN. Leverancier gebruikt het alleen voor taken waarvoor {{opdrachtgever}} een wettelijke grondslag heeft aangewezen.",
          "Leverancier garandeert als resultaat, niet als inspanning, dat het BSN uitsluitend binnen de EU voorkomt, uitsluitend versleuteld onder sleutels van alleen {{opdrachtgever}}, en nergens in logbestanden, foutmeldingen, telemetrie, crashdumps, supporttickets, bijlagen, back-ups of afgeleide gegevens.",
          "Geen partij buiten de EU, en geen groepsmaatschappij of onderaannemer die het BSN niet nodig heeft, heeft toegang.",
          "Elke overtreding is een tekortkoming en een datalek en wordt direct gemeld.",
          "Bewijs: Leverancier laat elke maand een scan (DLP) uitvoeren op BSN-patronen in logs, tickets en dumps en overlegt de uitkomst. Een onafhankelijke auditor in de EU controleert de scan.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Het BSN is een sleutel tot veel dossiers. Misbruik of lekken heeft grote gevolgen voor mensen.",
        "bron": "Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier bewaart beelden niet langer dan de termijn in het raadsbesluit. Daarna vernietigt Leverancier ze, ook kopieën, back-ups en afgeleiden, en bevestigt dit met een verklaring.",
          "Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang tot de beelden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers, beheerders en systemen die beelden analyseren, heeft toegang, ook niet voor beheer.",
          "Elke raadpleging, ook door personeel van Leverancier en door beheerders, wordt vastgelegd in een logsysteem dat {{opdrachtgever}} beheert. Leverancier kan die logs niet wijzigen of verwijderen.",
          "Beelden, metagegevens en logbestanden blijven uitsluitend binnen de EU.",
          "Bij een verzoek om inzage door een betrokkene werkt Leverancier mee binnen de wettelijke termijn.",
          "Bewijs: Leverancier overlegt het toegangsregister. Een onafhankelijke auditor in de EU controleert jaarlijks de logs en de vernietiging.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een gemeente mag alleen camera's inzetten met een raadsbesluit. Het contract moet de grenzen daarvan overnemen.",
        "bron": "Gemeentewet art. 151c; AVG art. 15 en 17",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier verwerkt politiegegevens alleen voor het doel waarvoor ze zijn verstrekt en alleen op schriftelijke instructie van {{opdrachtgever}}.",
          "Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Elk van hen heeft een screening of VOG die past bij de gevoeligheid en heeft een geheimhouding getekend. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers.",
          "Toegang vanuit of door een partij buiten de EU is uitgesloten. De verwerking vindt uitsluitend binnen de EU plaats, ook voor metagegevens, logbestanden en back-ups.",
          "Bewijs: Leverancier overlegt het toegangsregister met de naam, de vestigingsplaats en het dienstverband van elke persoon. Een onafhankelijke auditor in de EU controleert dit jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Politiegegevens vallen niet onder de AVG maar onder een eigen, strengere wet.",
        "bron": "Wet politiegegevens art. 3 en 14",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier is 24 uur per dag en 7 dagen per week bereikbaar en lost een storing op binnen [INVULLEN: uren]. Alleen reageren is niet genoeg.",
          "Bereikbaarheid en oplossen gebeuren uitsluitend vanuit de EU door personeel in de EU. Ondersteuning vanuit een locatie buiten de EU (follow-the-sun) is uitgesloten.",
          "Noodtoegang (break-glass) is alleen toegestaan met vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier kan die toestemming niet zelf geven. Elke noodtoegang wordt gelogd en achteraf onafhankelijk getoetst. Een uitzondering voor noodgevallen bestaat niet.",
          "Leverancier houdt een noodplan en oefent het elk jaar met {{opdrachtgever}} in een echte oefening, niet alleen op papier.",
          "Bewijs: Leverancier overlegt het rooster met de plaats van elke persoon, het oefenverslag en de logs van noodtoegang. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "In een crisis moeten systemen werken en mensen te bereiken zijn. Veiligheidsregio's zijn hiervoor verantwoordelijk.",
        "bron": "Wet veiligheidsregio's hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni)",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier verwerkt gerubriceerde informatie alleen volgens het VIR-BI en alleen op systemen die de beveiligingsautoriteit van {{opdrachtgever}} heeft goedgekeurd. Leverancier keurt zelf niets goed.",
          "Alleen personen met een verklaring van geen bezwaar en een geldige machtiging hebben toegang. Alleen de AIVD of de MIVD geeft die verklaring af.",
          "Geen personeel van een groepsmaatschappij, onderaannemer of andere partij buiten de EU heeft toegang tot gerubriceerde informatie of tot de systemen waarop die staat, ook niet voor onderhoud of ondersteuning.",
          "Leverancier meldt elk vermoeden van schending direct aan de beveiligingsautoriteit. Direct betekent zonder afweging door Leverancier en uiterlijk binnen [INVULLEN: uren]. Wat een vermoeden is, bepaalt de beveiligingsautoriteit.",
          "Bewijs: Leverancier overlegt de toegangslijst en de accreditatieverklaring van de beveiligingsautoriteit. De beveiligingsautoriteit controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Staatsgeheimen vragen om eigen regels. Geen enkele commerciële clouddienst voldoet zomaar.",
        "bron": "Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Geen partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft toegang tot operationele gegevens van de diensten. Dit geldt ook voor technische mogelijkheden tot toegang. Operationele gegevens zijn alle gegevens die het werk van de diensten raken, ook metagegevens en logbestanden.",
          "De enige uitzondering is een schriftelijke, gedateerde en gemotiveerde toestemming van [INVULLEN: functionaris] voor één geval en voor ten hoogste [INVULLEN: 24] uur, per sessie. Een algemene of doorlopende toestemming is nietig.",
          "Beheer van alle onderdelen van de dienst, ook platform, firmware, hypervisor en netwerk, gebeurt uitsluitend vanuit Nederland door personeel met de Nederlandse nationaliteit en een positieve verklaring van geen bezwaar. Dit personeel staat uitsluitend onder het gezag van een Europese leverancier en ontvangt en volgt geen instructie en geeft geen rapportage aan een partij buiten de EU.",
          "Een overtreding leidt tot onmiddellijke ontbinding en boete en Leverancier vrijwaart {{opdrachtgever}}.",
          "Bewijs: Leverancier overlegt de lijst van personen met nationaliteit en verklaring. Een audit door of namens de beveiligingsautoriteit controleert dit, onder geheimhouding.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "De wet geeft diensten strenge eisen aan het verwerken van gegevens. Buitenlandse zeggenschap over de keten is onaanvaardbaar.",
        "bron": "Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier behandelt diplomatieke berichten als onschendbaar. Geen enkele partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, opent, kopieert, scant, classificeert of analyseert ze, ook niet geautomatiseerd of door software.",
          "Er is geen inspectie van inhoud, metagegevens of verkeerspatronen, ook niet voor malware, spam, DLP of filters.",
          "Alle sleutels, de HSM-apparatuur, de firmware en de beheerlaag voor dit berichtenverkeer staan uitsluitend onder het beheer van {{opdrachtgever}} en onder geen enkele andere partij, ook niet gedeeld of in escrow.",
          "Alle verwerking vindt uitsluitend binnen de EU plaats.",
          "Bewijs: Leverancier overlegt de architectuur. Een onafhankelijke auditor in de EU controleert de technische inspectiefuncties en het netwerkverkeer.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Het internationaal recht beschermt officiële diplomatieke correspondentie. Een leverancier mag ze niet inzien.",
        "bron": "Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Onder exportcontrole en sancties wordt in dit artikel uitsluitend het recht van de EU en van Nederland verstaan.",
          "Leverancier controleert dat gegevens en technologie niet in strijd met dat recht worden doorgegeven of toegankelijk gemaakt.",
          "Leverancier past geen exportcontrole- of sanctieregime van een staat buiten de EU toe op {{opdrachtgever}}, haar gebruikers, beheerders, personeel of gegevens. Leverancier beperkt de dienst, de toegang of de levering niet op grond van nationaliteit of herkomst van personen.",
          "Elk verzoek of elke verplichting van een staat buiten de EU hierover meldt Leverancier direct aan {{opdrachtgever}}. Dat geldt ook voor het toepassen ervan door een groepsmaatschappij.",
          "Leverancier meldt een mogelijke overtreding van het recht van de EU of van Nederland direct aan {{opdrachtgever}}.",
          "Bewijs: Leverancier overlegt bij inschrijving haar beleid en een verklaring van de moedermaatschappij. {{opdrachtgever}} laat dit juridisch toetsen.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Gegevens over strategische goederen vallen onder het exportregime. Een leverancier met niet-EU-toegang kan die regels doorbreken.",
        "bron": "Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier houdt alle gegevens van belastingplichtigen geheim, ook na afloop van de overeenkomst.",
          "Onder toegang en raadpleging vallen ook toegang en raadpleging door personeel van Leverancier, groepsmaatschappijen en onderaannemers, door beheerders en door systemen.",
          "Leverancier legt elke toegang per persoon vast in een logsysteem dat {{opdrachtgever}} beheert en kan inzien. Leverancier kan die logs niet wijzigen of verwijderen.",
          "Een derde is iedere partij die {{opdrachtgever}} niet naamsgewijs heeft aangewezen, ook een groepsmaatschappij van Leverancier.",
          "Alle verwerking vindt uitsluitend binnen de EU plaats.",
          "Bewijs: een onafhankelijke auditor in de EU controleert de logs en het toegangsregister jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Wie bij de uitvoering van belastingwetten gegevens ontvangt, is wettelijk tot geheimhouding verplicht.",
        "bron": "Algemene wet inzake rijksbelastingen art. 67",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier gebruikt Suwinet alleen binnen de machtiging van {{opdrachtgever}}. Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Een algemene aanwijzing is niet genoeg.",
          "Elke persoon met toegang, ook van groepsmaatschappijen en onderaannemers, heeft een VOG en een geheimhouding getekend. Toegang vanuit of door een partij buiten de EU is uitgesloten.",
          "Leverancier controleert elk kwartaal of toegangsrechten nog nodig zijn, trekt overbodige rechten direct in en meldt misbruik direct aan {{opdrachtgever}}.",
          "Leverancier legt elke toegang vast in een logsysteem dat {{opdrachtgever}} beheert.",
          "Bewijs: Leverancier overlegt het toegangsregister met naam, vestigingsplaats en dienstverband. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Suwinet geeft toegang tot grote hoeveelheden uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.",
        "bron": "Wet structuur uitvoeringsorganisatie werk en inkomen art. 62",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier gebruikt kentekens alleen voor het vaststellen van parkeerrecht en bewaart niet-geverifieerde passages niet langer dan [INVULLEN: uren]. Daarna vernietigt Leverancier ze, ook kopieën en back-ups.",
          "Leverancier deelt kentekengegevens niet voor andere doelen en niet met een andere partij, daaronder begrepen groepsmaatschappijen en onderaannemers, tenzij {{opdrachtgever}} dit per geval schriftelijk heeft vastgelegd.",
          "Alle verwerking vindt uitsluitend binnen de EU plaats. Toegang door personeel van Leverancier en beheerders wordt gelogd in een omgeving die {{opdrachtgever}} beheert.",
          "Bewijs: Leverancier overlegt de bewaarinstellingen en het toegangsregister. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Kentekens zijn persoonsgegevens. Dataminimalisatie is verplicht.",
        "bron": "Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Medewerkers die zelfstandig in gebouwen werken, hebben een geldige VOG voor de functie, niet ouder dan [INVULLEN: aantal] maanden.",
          "Personeel dat fysieke toegang heeft tot datacenters, apparatuur of sleutelmateriaal waarop gegevens van {{opdrachtgever}} staan, valt onder dezelfde screeningseisen als voor het artikel Personeel gelden. Dat geldt ook voor personeel van groepsmaatschappijen en onderaannemers.",
          "Leverancier vervangt een medewerker zonder VOG binnen 2 werkdagen en geeft hem in de tussentijd geen toegang.",
          "Bewijs: Leverancier overlegt de lijst van personen met VOG-datum en het toegangsregister van de locaties. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Personeel met toegang tot panden en sleutels vormt een risico. De VOG is het standaardmiddel.",
        "bron": "Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier geeft de accountant en de toezichthouders van {{opdrachtgever}} inzage in administratie, processen en logbestanden. Dit geldt voor de jaarrekening en ook voor de naleving van de eisen over soevereiniteit en toegang. De inzage omvat de administratie en systemen van groepsmaatschappijen en onderaannemers. Leverancier bepaalt niet wat relevant is.",
          "Leverancier overlegt elk jaar een assurancerapport (type II) van een onafhankelijke auditor in de EU. Het rapport omvat ook de naleving van de eisen over locatie, sleutels en toegang.",
          "Leverancier geeft de inzage zonder redactie en binnen [INVULLEN: aantal] werkdagen.",
          "Bewijs: de accountant van {{opdrachtgever}} bepaalt de omvang van de controle. Leverancier weigert inzage niet om reden van vertrouwelijkheid.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken.",
        "bron": "Gemeentewet art. 213 en 213a; Provinciewet art. 217",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Besturingssystemen van kunstwerken en zuiveringen staan gescheiden van kantoorautomatisering. Zij zijn alleen op afstand te benaderen via een toegangsoplossing die {{opdrachtgever}} beheert en goedkeurt.",
          "Beheer en toegang geschieden uitsluitend door personeel van een Europese leverancier, vanuit de EU. Een groepsmaatschappij geldt als derde en heeft geen toegang. Toegang op afstand door een partij buiten de EU is verboden.",
          "Beheer omvat elke handeling die de configuratie, werking, beveiliging of beschikbaarheid raakt, ook platform, firmware, hypervisor en netwerk.",
          "Personeel met toegang is naamsgewijs door {{opdrachtgever}} aangewezen en gescreend volgens een screening die {{opdrachtgever}} vaststelt.",
          "Leverancier laat elke wijziging in de besturing testen en goedkeuren door {{opdrachtgever}} voordat zij live gaat.",
          "Bewijs: Leverancier overlegt de toegangslijsten en de netwerkschema's. Een onafhankelijke auditor in de EU controleert het netwerkverkeer en de toegang.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken. Waterbeheerders zijn vitale aanbieders.",
        "bron": "Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni; artikelnummer niet gecontroleerd); NIS2-richtlijn art. 21",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier verwerkt ontwerp-, toets- en meetgegevens van waterkeringen uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.",
          "Alleen personeel van een Europese leverancier dat {{opdrachtgever}} naamsgewijs heeft aangewezen, heeft toegang. Een groepsmaatschappij geldt als derde. Leverancier deelt de gegevens niet met een derde zonder toestemming van {{opdrachtgever}} per geval. Toegang door een partij buiten de EU is uitgesloten.",
          "Leverancier bewaart de gegevens zolang de kering bestaat en levert ze bij einde in een open formaat.",
          "Bewijs: Leverancier overlegt het toegangsregister en de lijst van opslaglocaties. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.",
        "bron": "Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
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
        "id": "ict-telemetrie-uitgaand",
        "titel": "Telemetrie, diagnostiek en servicegegevens",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Telemetrie, diagnostiek, crashrapporten, gebruiksgegevens, licentiecontroles en factureringsgegevens zijn gegevens van {{opdrachtgever}}. Ze zijn nooit eigen servicegegevens van Leverancier.",
          "Uitsluitend {{opdrachtgever}} bepaalt welke van deze gegevens de dienst verlaten. Geen andere partij, daaronder begrepen Leverancier en groepsmaatschappijen, ontvangt ze buiten de EU of voor eigen doelen, ook niet in samengevatte of geanonimiseerde vorm.",
          "Leverancier mag alleen een technische lijst op veldniveau versturen die {{opdrachtgever}} vooraf heeft goedgekeurd, die is gepubliceerd en die niet naar personen of gebruikers te herleiden is.",
          "{{opdrachtgever}} kan elke telemetrie uitzetten zonder verlies van functionaliteit of ondersteuning.",
          "Bewijs: Leverancier legt bij inschrijving een gegevensstroomschema voor. Een onafhankelijke auditor in de EU meet het netwerkverkeer bij oplevering en elk jaar.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Telemetrie, crashrapporten en licentiecontroles zijn een route waarlangs gegevens de EU verlaten, ook als de dienst zelf in de EU draait.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 16 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 13 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Telemetrie, crashrapporten en licentiecontroles gaan vaak automatisch naar de leverancier of diens moedermaatschappij, ook als de dienst in de EU draait.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis vraagt weinig extra bouwwerk: de leverancier zet verzending uit of laat een goedgekeurde lijst over. Hij is niet snel te vervangen als een dienst al data uitvoert, en de gegevens zijn gevoelig. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij een bekende uitvoerroute sluit tegen lage kosten."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-werkplek",
          "ict-ai",
          "ict-bi",
          "ict-zaak",
          "ict-dms",
          "ict-contact",
          "ict-iam",
          "ict-soc",
          "ict-beheer",
          "ict-maatwerk",
          "ict-integratie",
          "ict-burgerzaken",
          "ict-datacenter"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat software ongemerkt gegevens naar de leverancier of derden stuurt.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-01",
          "SVB-C-DS-07"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is uitgaande telemetrie geen eis.",
        "afvalredenTender": "Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft."
      },
      {
        "id": "ict-geen-uitschakeling",
        "titel": "Geen uitschakeling op afstand en een licentie die niet kan vervallen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Geen partij behalve {{opdrachtgever}} kan de dienst, een functie, een licentie of de toegang van {{opdrachtgever}} op afstand uitschakelen, beperken, intrekken, verslechteren of wijzigen. Voor zulke mogelijkheden is technisch geen plaats, of zij staan uitsluitend onder het beheer van een partij in de EU.",
          "Leverancier staat in voor een licentie voor alle software en rechten die voor de dienst nodig zijn. Die licentie is overdraagbaar, onherroepelijk, wordt niet door een partij buiten de EU opgezegd en blijft gelden bij wijziging van zeggenschap, faillissement en sanctie, ten behoeve van {{opdrachtgever}} en haar opvolger.",
          "Licentiecontrole op afstand is uitgeschakeld of gebeurt binnen de omgeving van {{opdrachtgever}}.",
          "Bewijs: Leverancier overlegt de licentieketen tot de rechthebbende en de lijst van technische mogelijkheden tot uitschakeling. Een onafhankelijke auditor in de EU controleert dit met een test.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een leverancier of zijn moedermaatschappij kan een dienst stilleggen door een licentie in te trekken of een functie uit te zetten. Dat moet contractueel en technisch zijn uitgesloten.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 16 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 13 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een moedermaatschappij kan een dienst of licentie op afstand intrekken of beperken, bijvoorbeeld bij een sanctie of een zakelijk geschil.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. Een dienst die stilvalt, is niet in dagen te vervangen. Hoe langer de vervanging duurt en hoe gevoeliger de gegevens, hoe zwaarder de eis weegt. Daarom geldt hij vanaf niveau 2. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de gemeente of het Rijk anders van een buitenlands besluit afhangt."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-werkplek",
          "ict-ai",
          "ict-bi",
          "ict-zaak",
          "ict-dms",
          "ict-contact",
          "ict-iam",
          "ict-soc",
          "ict-beheer",
          "ict-maatwerk",
          "ict-integratie",
          "ict-burgerzaken",
          "ict-datacenter"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat de leverancier de dienst op afstand kan uitschakelen of beperken.",
        "letop": "geen",
        "svb": [
          "SVB-B-TS-09",
          "SVB-A-TS-08",
          "SVB-C-OS-17"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een stopgezette dienst geen kritiek risico.",
        "afvalredenTender": "Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft."
      },
      {
        "id": "ict-noodtoegang-support",
        "titel": "Ondersteuning en noodtoegang",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Toegang tot systemen of gegevens voor ondersteuning of herstel is verboden zonder vooraf schriftelijke toestemming van {{opdrachtgever}} per geval, voor een vastgelegd doel en een beperkte duur. Leverancier kan die toestemming niet zelf geven en geen goedkeuring is automatisch.",
          "Ondersteuning gebeurt uitsluitend vanuit de EU door personeel in de EU, via een kanaal dat {{opdrachtgever}} kan bewaken. De sessie wordt opgenomen en gelogd. Leverancier overlegt de opname en de logs aan {{opdrachtgever}} zonder kosten.",
          "Noodtoegang (break-glass) bestaat niet, behalve met toestemming volgens lid 2 per geval. Een uitzondering voor noodgevallen bestaat niet.",
          "Ondersteuning door personeel buiten de EU (follow-the-sun) geeft geen toegang tot gegevens, ook niet via schermdeling of een derde.",
          "Bewijs: Leverancier overlegt bij inschrijving het ondersteuningsproces en de locaties. Een onafhankelijke auditor in de EU controleert elk jaar de logs.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een ondersteuningssessie is de gewone route waarlangs personeel van buiten de EU bij gegevens kan komen.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 12 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 9 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Ondersteuningssessies en noodtoegang zijn de gewone route waarlangs personeel buiten de EU bij gegevens kan komen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. Toestemming per geval kost de opdrachtgever moeite, maar het gaat om gevoelige gegevens en de last staat in verhouding. Op niveau 2 blijft de eis licht omdat het om kantoorgegevens gaat, op 3 en 4 telt de gevoeligheid. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de opdrachtgever behoudt wat de leverancier mag zien."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-werkplek",
          "ict-beheer",
          "ict-datacenter",
          "ict-soc",
          "ict-contact",
          "ict-burgerzaken",
          "ict-iam",
          "ict-zaak",
          "ict-dms"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat supportmedewerkers of noodprocedures een verborgen toegang tot gegevens geven.",
        "letop": "geen",
        "svb": [
          "SVB-B-TS-10",
          "SVB-C-OS-05",
          "SVB-C-OS-08"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een eigen regeling voor supporttoegang niet in verhouding tot het risico.",
        "afvalredenTender": "Alleen bij diensten met ondersteuning of beheer door de leverancier."
      },
      {
        "id": "ict-toegangslogging",
        "titel": "Vastlegging van alle toegang door Leverancier",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Elke toegang tot gegevens of tot de beheerlaag door personeel, systemen of processen van Leverancier wordt direct vastgelegd: wie, wat, wanneer, vanaf waar, waarom en met welke goedkeuring.",
          "De vastlegging staat in een logsysteem in de EU dat {{opdrachtgever}} beheert. Het is onveranderbaar (alleen toevoegen, cryptografisch beschermd). Geen andere partij, daaronder begrepen Leverancier, kan logs wijzigen, vertragen, filteren of verwijderen.",
          "{{opdrachtgever}} ontvangt de logs in realtime en kan alarmen instellen. Leverancier bewaart de logs ten minste [INVULLEN: aantal] jaar.",
          "Ontbrekende, gewijzigde of vertraagde logs zijn een tekortkoming.",
          "Bewijs: een onafhankelijke partij in de EU controleert de integriteit van de logs en vergelijkt ze met de toegangsgegevens van het platform.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Zonder eigen, onveranderbare logging kan een opdrachtgever niet zien wie bij haar gegevens is geweest.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 16 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 13 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Zonder eigen en onveranderbare logging kan een opdrachtgever niet vaststellen wie bij haar gegevens is geweest.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. Leveranciers hebben vaak al logging. De eis verplaatst de controle naar de opdrachtgever. De extra last is een export naar een omgeving van de opdrachtgever. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat controle op toegang zonder eigen logs niet mogelijk is."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-werkplek",
          "ict-ai",
          "ict-bi",
          "ict-zaak",
          "ict-dms",
          "ict-contact",
          "ict-iam",
          "ict-soc",
          "ict-beheer",
          "ict-maatwerk",
          "ict-integratie",
          "ict-burgerzaken",
          "ict-datacenter"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat toegang door de leverancier niet zichtbaar is voor de opdrachtgever.",
        "letop": "geen",
        "svb": [
          "SVB-C-OS-05",
          "SVB-C-DS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is vastlegging van elke toegang niet in verhouding tot het risico.",
        "afvalredenTender": "Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft."
      },
      {
        "id": "ict-sleutels-hsm",
        "titel": "Sleutels, HSM en sleutelketen",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Uitsluitend {{opdrachtgever}} heeft de sleutels en geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft op enig moment een sleutel, een kopie, een noodsleutel, een herstelkopie of een middel om er een te verkrijgen.",
          "De HSM, de root of trust en de firmware staan uitsluitend onder het beheer van {{opdrachtgever}} of van een Europese leverancier die {{opdrachtgever}} heeft goedgekeurd. Escrow bij een groepsmaatschappij is verboden.",
          "Sleutelbeheer gebeurt met dubbele controle en elk jaar met een sleutelceremonie met {{opdrachtgever}}.",
          "Een bevel, instructie of verzoek om een sleutel te gebruiken of af te geven, wordt geweigerd en direct gemeld.",
          "Bewijs: Leverancier overlegt een HSM-attestatie en het ontwerp van de sleutelhiërarchie. Een onafhankelijke auditor in de EU controleert dit elk jaar.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Wie de sleutels heeft, bepaalt wie de gegevens kan lezen. De sleutelketen bestaat uit meer dan de sleutel zelf.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 5 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Wie de sleutels, de HSM of de firmware beheert, kan gegevens lezen. De sleutelketen is breder dan de sleutel zelf.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt alleen op niveau 3 en 4, waar gegevens zeer gevoelig zijn en een dienst met eigen sleutelbeheer moeilijk te vervangen is. Dit past bij de dreiging van een bevel van een buitenlandse overheid. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij de kern van de bescherming van gevoelige gegevens raakt."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-datacenter",
          "ict-iam",
          "ict-dms",
          "ict-burgerzaken",
          "ict-zaak"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat de leverancier naast de opdrachtgever een sleutel, kopie of noodsleutel houdt.",
        "letop": "geen",
        "svb": [
          "SVB-B-DS-02",
          "SVB-B-DS-04",
          "SVB-C-DS-03"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is de volledige sleutelketen in een HSM onder regie van de organisatie niet vereist.",
        "afvalredenTender": "Alleen bij diensten waar de leverancier versleutelde gegevens van de organisatie verwerkt."
      },
      {
        "id": "ict-modelhosting-eu",
        "titel": "Hosting en zeggenschap van AI-modellen binnen de EU",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Het AI-model draait uitsluitend binnen de EU, op infrastructuur in de EU, onder uiteindelijke zeggenschap van een Europese leverancier.",
          "Prompts, uitvoer, embeddings en afgeleide gegevens blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen groepsmaatschappijen en partijen buiten de EU, gebruikt, deelt of beoordeelt ze, ook niet voor misbruikdetectie, tenzij {{opdrachtgever}} dit per geval toestaat.",
          "Een aanroep naar een model of dienst buiten de EU is uitgeschakeld. Een wijziging van het model of de hosting vereist vooraf schriftelijke toestemming van {{opdrachtgever}}.",
          "Bewijs: Leverancier overlegt de architectuur en de contracten met de modelaanbieder. Een onafhankelijke auditor in de EU controleert het netwerkverkeer.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een model in de EU dat via een API van de moedermaatschappij in de VS wordt aangeroepen, haalt het doel van de eis onderuit.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 5 tendersoorten, zoals AI-toepassingen en taalmodellen, Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig), Telefonie en contactcentrumplatform en 2 andere. Het gaat om gegevens zoals Klantcontact/KCC, Woo-dossiers (verzoeken en besluiten), E-mail en documentbeheer, Personeelsdossier (HRM/salaris, verzuim). De tendersoorten hebben beschermingsniveau 2. Een AI-model dat in de EU lijkt te draaien, kan de prompts toch doorsturen naar de moedermaatschappij buiten de EU.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. Gespecialiseerde modellen zijn niet snel te vervangen, maar gehoste modellen in de EU bestaan. Daarom geldt de eis vanaf niveau 2. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij voorkomt dat een model in de EU de gegevens buiten de EU brengt."
        },
        "alsTender": [
          "ict-ai",
          "ict-m365",
          "ict-contact",
          "ict-saas",
          "ict-bi",
          "ict-werkplek",
          "ict-beheer",
          "ict-datacenter"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat gegevens via een AI-model buiten de EU worden verwerkt of voor training worden gebruikt.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-DS-07",
          "SVB-C-DS-06"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is hosting van het AI-model binnen de EU niet vereist.",
        "afvalredenTender": "Alleen bij AI-diensten en diensten met ingebouwde AI."
      },
      {
        "id": "ict-step-in",
        "titel": "Overname van de dienst, het beheer en de sleutels",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Bij een dreigende of werkelijke exitaanleiding mag {{opdrachtgever}} de dienst, het beheer en de sleutels zelf of door een aangewezen derde overnemen. Exitaanleidingen zijn onder meer: faillissement, sanctie, een bevel dat de dienst raakt, wijziging van zeggenschap, een ernstige tekortkoming en het stopzetten van het product.",
          "Leverancier werkt hieraan mee, geeft toegang, documentatie en sleutelmateriaal en houdt niets achter. Leverancier schort niets op, ook niet bij een geschil.",
          "Leverancier draagt het sleutelmateriaal uitsluitend over aan {{opdrachtgever}} of de aangewezen derde. Leverancier, groepsmaatschappijen en onderaannemers houden geen kopie en gebruiken geen sleutel meer.",
          "Alle kosten zijn voor Leverancier.",
          "Bewijs: Leverancier overlegt een stap-voor-stap procedure en oefent de overname elk jaar met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Alleen een recht op nakoming helpt niet als de dienst al weg is. Een opdrachtgever moet de dienst kunnen overnemen.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 9 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Datacenter en colocatie en 6 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een recht op nakoming helpt niet meer als de dienst weg is. De opdrachtgever moet de dienst, het beheer en de sleutels kunnen overnemen.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. Een overname is zwaar en kost de leverancier werk. Daarom geldt de eis alleen op niveau 3 en 4, waar de dienst niet binnen enkele maanden te vervangen is. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de continuïteit van kritieke diensten voorgaat."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-datacenter",
          "ict-burgerzaken",
          "ict-iam",
          "ict-soc",
          "ict-beheer",
          "ict-zaak",
          "ict-dms"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat de opdrachtgever de dienst niet kan overnemen als de leverancier wegvalt of weigert.",
        "letop": "geen",
        "svb": [
          "SVB-C-TS-04",
          "SVB-B-TS-06",
          "SVB-C-OS-18"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 volstaat het exitplan; overname van de dienst is niet in verhouding tot het risico.",
        "afvalredenTender": "Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft."
      },
      {
        "id": "ict-product-einde-ondersteuning",
        "titel": "Einde van een product en einde van ondersteuning",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "Leverancier kondigt het einde van een product, een versie of de ondersteuning ten minste [INVULLEN: aantal] maanden vooraf aan. Dit geldt ook als een groepsmaatschappij het besluit neemt.",
          "Leverancier blijft de dienst en beveiligingsupdates leveren tot ten minste [INVULLEN: aantal] jaar na de aankondiging en tegen de bestaande prijs. Een prijsverhoging boven [INVULLEN: percentage] per jaar is niet toegestaan.",
          "Bij beëindiging of overname van het product door een partij buiten de EU levert Leverancier de bron als open source of onder een licentie voor voortzetting door {{opdrachtgever}} of een derde.",
          "Bewijs: Leverancier overlegt bij inschrijving het productbeleid en de roadmap. {{opdrachtgever}} toetst dit bij elke verlenging.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een moedermaatschappij kan een product stopzetten of duurder maken. Zonder afspraak zit de opdrachtgever dan vast.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 8 tendersoorten, zoals Software als dienst (SaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig), Zaaksysteem en workflow en 5 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, Personeelsdossier (HRM/salaris, verzuim). De tendersoorten hebben beschermingsniveau 2 en 3. Een moedermaatschappij kan een product stopzetten, overnemen of duurder maken. Dan zit de opdrachtgever vast.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. De eis vraagt een aankondigingstermijn en prijsafspraken. Dat is gebruikelijk bij meerjarige contracten en niet zwaar. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat de gemeente anders gedwongen kan worden te migreren."
        },
        "alsTender": [
          "ict-saas",
          "ict-m365",
          "ict-werkplek",
          "ict-zaak",
          "ict-dms",
          "ict-burgerzaken",
          "ict-bi",
          "ict-integratie",
          "ict-maatwerk"
        ],
        "vorm": "contract",
        "verband": "Dekt het risico dat een product zonder updates en ondersteuning komt te zitten terwijl het nog in gebruik is.",
        "letop": "geen",
        "svb": [
          "SVB-B-TS-07",
          "SVB-A-TS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een regeling voor het einde van een product niet nodig.",
        "afvalredenTender": "Alleen bij een product of dienst die de leverancier zelf kan beëindigen."
      },
      {
        "id": "ict-technische-zelfstandigheid",
        "titel": "Zelfstandige dienst zonder afhankelijkheid van de groep buiten de EU",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "De dienst is technisch en juridisch zelfstandig. Geen operationele, technische, financiële of juridische afhankelijkheid van een partij buiten de EU maakt toegang, besluitvorming of beëindiging mogelijk. Technische afhankelijkheid omvat updates, sleutels, control plane, identiteitsbeheer en licenties.",
          "Een naam, een label of een keurmerk zoals \"soeverein\" of \"EU\" zegt niets. Alleen de feitelijke scheiding telt.",
          "Leverancier legt elke licentie-, beheer- of dienstverleningsafspraak met een groepsmaatschappij, ook afspraken over instructies, rapportage en gegevensdeling, vooraf aan {{opdrachtgever}} voor. Die afspraken maken deel uit van de audit.",
          "Leverancier, haar bestuurders en haar personeel ontvangen en volgen geen instructie van een partij buiten de EU over gegevens, toegang, sleutels, het beleid voor de dienst of het niet naleven van deze overeenkomst, en melden elke poging.",
          "Bewijs: Leverancier overlegt de groepsstructuur met zeggenschap, de afspraken met de groep en een architectuurbeschrijving. Een onafhankelijke auditor in de EU controleert dit jaarlijks.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een dienst met een Europees label kan feitelijk door de moeder buiten de EU worden bestuurd.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 7 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 4 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een dienst met een Europees label kan feitelijk door de moedermaatschappij buiten de EU worden bestuurd, via licenties, updates of instructies.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 3 tot en met 4. De eis geldt alleen op niveau 3 en 4. Hij raakt de opzet van de aanbieder, maar de opdrachtgever moet de feitelijke scheiding kunnen toetsen. De proportionaliteit en het non-discriminatiebeginsel moeten juridisch worden getoetst. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat het label zonder feitelijke scheiding niets zegt, onder voorbehoud van de juridische toets."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-datacenter",
          "ict-iam",
          "ict-burgerzaken",
          "ict-soc"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico dat de dienst niet kan draaien zonder een partij van buiten de EU.",
        "letop": "kan-markt-beperken",
        "svb": [
          "SVB-B-OS-12",
          "SVB-C-OS-17"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 3 is een dienst zonder afhankelijkheid van de groep buiten de EU niet vereist.",
        "afvalredenTender": "Alleen bij diensten waar de leverancier deel is van een groep buiten de EU."
      },
      {
        "id": "ict-geen-achterdeur",
        "titel": "Geen achterdeur en geen medewerking aan onderschepping",
        "hoofdstuk": "Specifiek voor deze tendersoort",
        "niveaus": [
          "seal2",
          "seal3",
          "seal4"
        ],
        "alsSoort": null,
        "leden": [
          "In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.",
          "De dienst bevat geen achterdeur, geen verborgen toegang en geen functie voor onderschepping. Leverancier bouwt die ook niet in op verzoek van een overheid.",
          "Leverancier verleent geen technische bijstand, geen real-time onderschepping en geen medewerking aan het leesbaar maken van gegevens aan een partij buiten de EU.",
          "Leverancier toont aan dat zij ook onder dwang geen leesbare gegevens van {{opdrachtgever}} kan afgeven (technische onmogelijkheid) en overlegt daarvoor het ontwerp.",
          "Bewijs: een onafhankelijke auditor in de EU toetst het ontwerp en de code op achterdeuren, bij oplevering en elk jaar.",
          "Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."
        ],
        "toelichting": "Een bevel kan ook gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens.",
        "bron": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd",
        "status": "afgeleid; redteam 9 dec 2026; niet getoetst door jurist",
        "motivering": {
          "grondslag": "Eigen afleiding uit het redteam-onderzoek van 9 december 2026. Er is geen wetsartikel als basis gecontroleerd. De eis is niet getoetst door een jurist.",
          "feiten": "Deze eis hoort bij 9 tendersoorten, zoals Software als dienst (SaaS), Cloudhosting (IaaS en PaaS), Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) en 6 andere. Het gaat om gegevens zoals E-mail en documentbeheer, Klantcontact/KCC, Financiele administratie, IAM en logbestanden. De tendersoorten hebben beschermingsniveau 2 en 3. Een buitenlands bevel kan gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens.",
          "afweging": "Volgens Aanbestedingswet 2012 art. 1.10 moeten eisen in verhouding staan tot het voorwerp van de opdracht. Deze eis geldt op niveau 2 tot en met 4. Een eis tot een achterdeurvrij ontwerp kost de leverancier weinig als hij er geen heeft. De gevolgen van een achterdeur zijn groot. Dit is mijn afweging. Zij is niet getoetst door een jurist.",
          "conclusie": "De eis is proportioneel omdat hij voor een eerlijke leverancier geen last geeft."
        },
        "alsTender": [
          "ict-saas",
          "ict-iaas",
          "ict-m365",
          "ict-datacenter",
          "ict-iam",
          "ict-soc",
          "ict-werkplek",
          "ict-burgerzaken",
          "ict-contact"
        ],
        "vorm": "pve",
        "verband": "Dekt het risico van een verborgen toegang of zwakke plek die de leverancier of een overheid kan gebruiken.",
        "letop": "geen",
        "svb": [
          "SVB-C-OS-10",
          "SVB-C-DS-05"
        ],
        "wettelijk": {
          "altijd": false,
          "voorwaarde": null,
          "voorwaardeTekst": ""
        },
        "ondergrens": "",
        "afvalredenNiveau": "Onder niveau 2 is een verbod op medewerking aan onderschepping niet in verhouding tot het risico.",
        "afvalredenTender": "Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft."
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
          "Leverancier zet de dienst in dat geval voort onder dezelfde voorwaarden. Kan dat niet, dan blijft de dienst bovendien ten minste [INVULLEN: aantal] maanden werken, zodat {{opdrachtgever}} de Gegevens en de dienst volgens het exitplan kan overdragen. Een sanctie, blokkade of besluit van een overheid buiten de Europese Unie is geen overmacht. Leverancier stopt of beperkt de dienst niet zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.",
          "Leverancier legt schriftelijk vast welke sanctieregimes en buitenlandse verzoeken hij volgt en wat dat voor de dienst betekent. Dit staat in het exitplan (bijlage F).",
          "Bewijs: Leverancier overlegt bij de Inschrijving en daarna jaarlijks de schriftelijke vastlegging van de sanctieregimes die hij volgt, met een verklaring van zijn bestuurder."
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
          "Krijgt Leverancier of een groepsmaatschappij een bevel om gegevens te verstrekken, dan geldt het artikel \"Verzoeken van buitenlandse autoriteiten\" en het artikel \"Meldplichten\". Leverancier meldt dit vooraf aan {{opdrachtgever}}, vecht het bevel aan met alle rechtsmiddelen en verstrekt niets zolang een rechtsmiddel openstaat.",
          "Leverancier rapporteert jaarlijks hoeveel bevelen hij heeft ontvangen en hoe hij daarop heeft gereageerd. Mag hij dit niet melden, dan volgt hij het mechanisme van het artikel \"Meldplichten\".",
          "Geen Sleutel staat bij Leverancier, een Groepsmaatschappij of een Onderaannemer, zodat geen Buitenlands Bevel ze kan afdwingen. Dit geldt op elk niveau waarop dit artikel geldt, volgens het artikel \"Versleuteling en sleutelbeheer\"."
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
          "Voor werkplek, identiteits- en toegangsbeheer en platformhosting geeft Leverancier in de inschrijving een Europees alternatief aan en een uitgewerkt exitpad dat in bijlage F staat.",
          "Leverancier werkt mee aan een proefmigratie van [INVULLEN: omvang] voordat de overeenkomst is gegund of in het eerste jaar.",
          "Bewijs: Leverancier overlegt het testrapport van de proefmigratie, de documentatie van het exportformaat en een overzicht van de gebruikte open standaarden."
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
          "Leverancier verwerkt de Gegevens binnen de Europese Unie. Doorgifte naar en Toegang vanuit een land buiten de Europese Unie zijn niet toegestaan, ook niet op grond van het EU-VS Data Privacy Framework of standaardcontractbepalingen. Goedgekeurde Toegang volgens het artikel \"Toegang tot de gegevens\" is de enige uitzondering.",
          "Valt het Data Privacy Framework weg, dan blijft de dienst werken zonder wijziging van de plaats van verwerking en zonder extra kosten voor {{opdrachtgever}}.",
          "Bewijs: Leverancier overlegt bij de Inschrijving een verklaring van zijn bestuurder en een overzicht van de Locaties van verwerking, waaruit blijkt dat de dienst zonder het Data Privacy Framework blijft werken."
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
          "Leverancier meldt een wijziging van deze gegevens binnen [INVULLEN: aantal] dagen.",
          "Bewijs: Leverancier overlegt het overzicht per laag met het register van de eigenaren, een uittreksel uit het handelsregister en een verklaring van zijn bestuurder dat het overzicht volledig en juist is."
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
          "Heeft Leverancier een kwalificatie die nog loopt, dan geeft hij de verwachte datum van afronding en een bewijs van de aanvraag. {{opdrachtgever}} behandelt dit als voorwaardelijk. Voorwaardelijk bewijs geldt tot uiterlijk [INVULLEN: datum]; daarna geldt het artikel \"Bewijs en toetsing\".",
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
          "Voorbeelden van gegevens waarop deze overeenkomst ziet: {{gegevens}}.",
          "Indeling: {{niveau}} ({{niveaunaam}}).",
          "Deze lijst is niet uitputtend en beperkt het begrip Gegevens niet. De overeenkomst geldt ook voor metagegevens, logbestanden, telemetrie, supportgegevens, back-ups, afgeleide gegevens en Sleutels, ook als ze hier niet staan."
        ],
        "toelichting": "Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. De lijst is een voorbeeld: wat er niet in staat, valt er niet buiten.",
        "bron": "Eigen opzet; redteam 9 dec 2026 (contracten-A M19, contracten-B 1)",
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
          "Gebruik de standaard verwerkersovereenkomst van uw organisatie: [INVULLEN: VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel]. Zij wordt voor het begin van de verwerking ondertekend.",
          "Ten minste opnemen: onderwerp en duur van de verwerking; soort persoonsgegevens en betrokkenen; verwerking alleen op instructie; geheimhouding; beveiligingsmaatregelen; regels voor subverwerkers; hulp bij verzoeken van betrokkenen en bij meldingen van inbreuken; teruggave of wissen na afloop; medewerking aan audits.",
          "Afwijkingen van de overeenkomst gelden alleen voor zover ze de betrokkenen meer bescherming bieden. Een algemene of vooraf gegeven toestemming voor subverwerkers is nietig."
        ],
        "toelichting": "De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen.",
        "bron": "AVG art. 28 lid 3; ESB eis 52; redteam 9 dec 2026 (contracten-A M28, contracten-B 12 en 15)",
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
          "Beschikbaarheid: [INVULLEN: percentage per maand]. Meetmethode: [INVULLEN: methode die {{opdrachtgever}} kan controleren]. Uitsluitingen: alleen de hier genoemde: [INVULLEN: lijst of geen].",
          "Hersteltijd: [INVULLEN: uren]. Maximaal gegevensverlies: [INVULLEN: periode].",
          "Helpdesk: [INVULLEN: dagen en tijden]. Storingsdienst: [INVULLEN].",
          "Rapportage: [INVULLEN: frequentie].",
          "Boete bij onderschrijding: [INVULLEN: percentage van de maandvergoeding]. Basismaatregelen voor niveau 0: [INVULLEN: versleuteld transport, toegangsbeheer, logging, patchbeheer]."
        ],
        "toelichting": "Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. Zonder meetmethode en uitsluitingslijst is een percentage niet te controleren.",
        "bron": "ESB eis 66 t/m 69; redteam 9 dec 2026 (contracten-A M29 en M30)",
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
          "Per Onderaannemer en Locatie: naam, rechtsvorm, nummer in het handelsregister of gelijkwaardig, vestigingsstaat, staat en natuurlijke personen van Zeggenschap, taak, Locatie van Verwerking en van Toegang, de volgende schakel in de keten, datum van de verklaring en ondertekening door een bestuurder.",
          "Per gegevensstroom naar Leverancier of een Onderaannemer (telemetrie, diagnose, licentie, support): welke velden, bestemming, ontvanger en doel.",
          "[INVULLEN: tabel door Leverancier]",
          "Leverancier werkt deze bijlage jaarlijks en bij elke wijziging bij, nadat {{opdrachtgever}} daarvoor toestemming heeft gegeven. Een afwijking van de tabel is een Tekortkoming."
        ],
        "toelichting": "Zonder deze lijst is het niveau van de keten niet te beoordelen. Ook elke Groepsmaatschappij met Toegang staat erin.",
        "bron": "AVG art. 28 lid 2; GIBIT 2025 art. 25; redteam 9 dec 2026 (contracten-A M33)",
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
          "Leverancier verklaart en garandeert op de datum van ondertekening, elk jaar op [INVULLEN: peildatum] en binnen 10 werkdagen na elke wijziging: (1) waar hij en elke Groepsmaatschappij en Onderaannemer met Toegang zijn gevestigd, en wie de Zeggenschap heeft, tot de uiteindelijke natuurlijke personen of beursgenoteerde onderneming, met een overzicht van de eigendomsstructuur; (2) aan welke wetgeving van buiten de EU (met naam en artikel) hij, zijn Groepsmaatschappijen en zijn Onderaannemers zijn onderworpen of kunnen worden gedwongen, en welke technische, contractuele en organisatorische maatregelen daartegen zijn genomen; (3) waar Gegevens, back-ups en Sleutels zijn en wie er Toegang toe heeft, met alle kopieën, herstel- en supportmiddelen; (4) van waaruit beheer, support en beveiligingstoezicht plaatsvinden en door wie; (5) van welke Kritieke Afhankelijkheden de dienst afhankelijk is en waar die zijn; (6) of Leverancier, een Groepsmaatschappij of een Onderaannemer in de afgelopen [INVULLEN: aantal, voorstel 12] maanden een Buitenlands Bevel heeft ontvangen of aan een verbod op melding is gebonden.",
          "De verklaring is ondertekend door een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij en vergezeld van de rechtsopinie uit artikel 'Zeggenschap en rechtsmacht'. Een onjuiste of onvolledige verklaring is een Tekortkoming en een grond voor ontbinding, ook als Leverancier niet wist dat ze onjuist was."
        ],
        "toelichting": "De zes punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader, met een zesde punt voor bevelen. De verklaring is nu ondertekend door een bestuurder en heeft een gevolg bij onjuistheid.",
        "bron": "EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5; redteam 9 dec 2026 (contracten-A M12, eisen.md N-7)",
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
          "Het exitplan beschrijft ten minste: aanleidingen (einde contract, faillissement, overname, ontbinding, wijziging van Zeggenschap, Buitenlands Bevel, sanctie, uitval van een Kritieke Afhankelijkheid); stappen en maximale termijnen per stap; verantwoordelijke personen; formaat en wijze van overdracht van Gegevens, waarbij Sleutels bij {{opdrachtgever}} blijven; ondersteuning door Leverancier en de kosten volgens het prijzenblad; voortzetting van de dienst en parallelle dienstverlening tijdens de overstap; vrijgave van de bewaargeving; vernietiging van Gegevens na afloop en de wijze van verificatie.",
          "[INVULLEN: exitplan van Leverancier]. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}."
        ],
        "toelichting": "Op niveau 3 en 4 wordt het plan jaarlijks getest. Een plan van de leverancier zonder goedkeuring van de opdrachtgever bindt niemand.",
        "bron": "ESB eis 13; GIBIT 2025 art. 29; redteam 9 dec 2026 (contracten-A M16 en M34, contracten-B 22)",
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
          "bewijs",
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
          "conflict-van-recht",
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
          "ict-product-einde-ondersteuning",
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
          "opschortingsmiddel",
          "ict-beschikbaarheid",
          "ict-geen-uitschakeling",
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
          "telemetrie",
          "locatie-2",
          "locatie-4",
          "ws-waterkering-gegevens",
          "ict-telemetrie-uitgaand",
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
          "versleuteling-3",
          "ict-sleutels-hsm"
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
          "versleuteling-3",
          "ict-sleutels-hsm"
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
          "ict-beheer",
          "ict-bi",
          "ict-contact",
          "ict-datacenter",
          "ict-m365",
          "ict-saas",
          "ict-werkplek",
          "rijk-belasting",
          "rijk-uitkeringen",
          "soc-fraude",
          "soc-reintegratie",
          "vei-camera"
        ],
        "eisen": [
          "soc-geautomatiseerd-besluit",
          "ict-ai-toezicht",
          "ict-ai-geen-training",
          "ict-modelhosting-eu"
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
          "kettingbeding",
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
          "audit-4",
          "bewijs"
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
          "alle"
        ],
        "eisen": [
          "logboek",
          "toegang",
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
          "meldplichten",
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
          "keten-4",
          "ict-technische-zelfstandigheid"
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
          "zeggenschap",
          "overdracht"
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
          "ict-escrow",
          "ict-step-in"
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
          "ict-burgerzaken",
          "ict-dms",
          "ict-gis",
          "ict-integratie",
          "ict-m365",
          "ict-maatwerk",
          "ict-saas",
          "ict-web",
          "ict-werkplek",
          "ict-zaak"
        ],
        "eisen": [
          "ict-open-standaarden",
          "ict-product-einde-ondersteuning"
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
          "opschortingsmiddel",
          "dataoverdracht",
          "ict-exit-data-act",
          "ict-geen-uitschakeling",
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
          "ict-beheer",
          "ict-burgerzaken",
          "ict-contact",
          "ict-datacenter",
          "ict-dms",
          "ict-iaas",
          "ict-iam",
          "ict-m365",
          "ict-saas",
          "ict-soc",
          "ict-werkplek",
          "ict-zaak",
          "rijk-rws-ot",
          "ws-keringen",
          "ws-peilbeheer",
          "ws-scada",
          "ws-zuivering"
        ],
        "eisen": [
          "ws-ot-beveiliging",
          "ict-noodtoegang-support"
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
          "versleuteling-3",
          "ict-sleutels-hsm"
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
          "verzoeken",
          "conflict-van-recht",
          "meldplichten"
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
          "alle"
        ],
        "eisen": [
          "toegang",
          "brp-verstrekkingsbeperking",
          "ict-toegangslogging",
          "ict-geen-achterdeur"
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
          "ict-beheer",
          "ict-bi",
          "ict-contact",
          "ict-datacenter",
          "ict-m365",
          "ict-saas",
          "ict-werkplek"
        ],
        "eisen": [
          "ict-ai-geen-training",
          "ict-modelhosting-eu"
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
          "begrippen",
          "antiomzeiling",
          "telemetrie",
          "keten-4",
          "ict-telemetrie-uitgaand"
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
          "kettingbeding",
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
          "zeggenschap",
          "overdracht"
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
          "audit-4",
          "logboek",
          "ict-noodtoegang-support",
          "ict-toegangslogging"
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
          "meldplichten",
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
          "personeel",
          "ict-noodtoegang-support"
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
          "ict-geen-achterdeur",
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
          "keten-4",
          "ict-geen-uitschakeling",
          "ict-technische-zelfstandigheid"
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
          "ict-beheer",
          "ict-burgerzaken",
          "ict-datacenter",
          "ict-dms",
          "ict-iaas",
          "ict-iam",
          "ict-saas",
          "ict-soc",
          "ict-zaak",
          "soc-ggd",
          "vei-brandweer",
          "vei-crisis",
          "ws-keringen",
          "ws-scada"
        ],
        "eisen": [
          "crisis-24-7",
          "ict-step-in"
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
          "ict-escrow",
          "ict-step-in"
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
