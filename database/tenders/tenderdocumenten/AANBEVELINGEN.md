# Wat staat er in echte tenders? Aanbevelingen voor onze eisen

Gelezen: 74 documenten (programma van eisen, leidraad, conceptovereenkomst, verwerkersovereenkomst) van 42 recente TenderNed-tenders, één per tendersoort uit de demo (42 soorten). Herkenning met vaste zoekpatronen (lees_documenten.py), geen taalmodel. Een treffer betekent dat het onderwerp in het document voorkomt, niet dat het een harde eis is. De documenten zelf staan niet in de repo (alleen fragmenten van max. 260 tekens, zonder e-mail/telefoon/postcode); bron per tender in documenten.csv.

## 1. Wat bijna elke tender regelt (en wij ook)

| Onderwerp | Tenders | Onze eisen |
|---|---|---|
| Algemene (inkoop)voorwaarden (GIBIT/ARBIT/ARVODI) | 33 van 42 | voorwaarden |
| Geheimhouding | 30 van 42 | begrippen geheimhouding personeel verzoeken meldplichten zeggenschap aansprakeli |
| Aansprakelijkheid | 29 van 42 | geheimhouding helpdesk conflict-van-recht subverwerkers-2 aansprakelijkheid beei |
| Verwerking binnen EU/EER | 27 van 42 | begrippen duur voorwaarden doelbinding locatie-1 locatie-4 versleuteling-2 versl |
| Recht op audit | 26 van 42 | audit-1 audit-2 audit-4 |
| Duurzaam inkopen (MVI) | 24 van 42 | mvi-duurzaamheid |
| Verwerkersovereenkomst | 22 van 42 | rangorde geen-persoonsgegevens verwerkersrelatie subverwerkers-2 bijlage-b |
| Beschikbaarheid en service levels | 22 van 42 | beschikbaarheid ict-beschikbaarheid |
| Exit en teruggave van gegevens | 22 van 42 | begrippen voorwerp rangorde duur meldplichten zeggenschap dataoverdracht exitpla |
| ISO 27001 / NEN 7510 | 21 van 42 | beveiliging-1 bewijs |
| Melden van datalekken | 21 van 42 | aansprakelijkheid ict-soc-meldplicht basisregistratie-bsn |
| Vernietigen van gegevens | 21 van 42 | versleuteling-3 vernietiging beeindiging-2 soc-bewaartermijn-dossier ict-pentest |
| Licenties | 18 van 42 | begrippen rangorde voorwaarden telemetrie bewijs opschortingsmiddel jurisdictie- |
| Sancties (o.a. Rusland) | 18 van 42 | sancties sanctiebestendigheid |
| Open standaarden / API / Common Ground | 17 van 42 | begrippen exitplan-1 ict-open-standaarden crisis-24-7 exit-portabiliteit |

## 2. Gaten: staat in veel tenders, bij ons niet of maar deels

| Onderwerp | Tenders | Aanbeveling |
|---|---|---|
| Reactie- en oplostijden | 33 van 42 | Deels gedekt (eis helpdesk noemt geen reactie- en oplostijden per prioriteit). Werk helpdesk uit met reactie- en oplostijden per prioriteit (staat in de meeste PvE's). |
| Verzekering | 28 van 42 | Deels gedekt (eis aansprakelijkheid noemt verzekering zonder minimumbedrag). Voeg toe aan eis aansprakelijkheid: verzekering met minimumbedrag per gebeurtenis (staat nu alleen als woord). |
| Opleiding en kennisoverdracht | 26 van 42 | Deels gedekt (alleen kennisoverdracht bij exit (exitplan-3), niet bij start). Nieuwe eis "Kennisoverdracht en opleiding" voor ICT-soorten (beheer, maatwerk, werkplek): leverancier draagt kennis over bij start en exit. |
| DPIA | 15 van 42 | Deels gedekt (alleen bij AI en IoT, niet algemeen). Nieuwe eis: leverancier werkt mee aan een DPIA (art. 35 AVG) vóór ingebruikname; nu alleen bij AI en IoT. |
| Andere ISO-normen (9001, 14001, 27701, 22301) | 14 van 42 | Niet gedekt. Geen eis nodig; ISO 9001/14001 hoort bij geschiktheid/MVI, niet bij data. |
| BIO (Baseline Informatiebeveiliging Overheid) | 11 van 42 | Niet gedekt. Nieuwe eis voor alle overheidsklanten: leverancier voldoet aan de BIO (verplicht voor gemeenten/Rijk); nu alleen ISO 27001. |

## 3. Wat wij toevoegen dat tenders (nog) zelden regelen

Onderwerpen die in minder dan een vijfde van de tenders staan, maar wel in onze eisen. Vooral soevereiniteit, lock-in, buitenlandse autoriteiten en uitschakeling op afstand (0 tot 2 van de gelezen tenders) zijn ons onderscheid.

| Onderwerp | Tenders | Onze eisen |
|---|---|---|
| Logging | 8 van 42 | logboek ict-toegangslogging |
| DigiD / eHerkenning | 8 van 42 | rijk-digid-betrouwbaarheid |
| Wijziging van zeggenschap | 8 van 42 | meldplichten zeggenschap subverwerkers-2 keten-4 exitplan-1 exitplan-3 overdrach |
| Digitale toegankelijkheid | 5 van 42 | ict-toegankelijkheid |
| AI en algoritmen | 5 van 42 | ict-ai-toezicht ict-ai-geen-training |
| BSN | 5 van 42 | basisregistratie-bsn |
| Digitale soevereiniteit | 3 van 42 | gunning-soevereiniteit europese-jurisdictie-uitsluiting buitenlandse-bevelen san |
| Sleutelbeheer | 2 van 42 | begrippen versleuteling-2 versleuteling-3 audit-1 audit-2 audit-4 bewijs jurisdi |
| Leveranciersafhankelijkheid / lock-in | 2 van 42 | ketenafhankelijkheid-laag exit-portabiliteit ict-exit-data-act |
| Telemetrie | 1 van 42 | begrippen doelbinding telemetrie locatie-2 locatie-4 basisregistratie-bsn ict-te |
| Buitenlandse autoriteiten / CLOUD Act | 0 van 42 | geheimhouding verzoeken jurisdictie-2 jurisdictie-3 buitenlandse-bevelen |
| Geen uitschakeling op afstand | 0 van 42 | opschortingsmiddel ict-geen-uitschakeling |

Niet gemeten (geen zoekpatroon): percelen per datacompartiment en groeipad SEAL.

## 4. Hoe dit de nieuwe tender voedt

- `sites/demo/js/tenderdocumenten.js` (CS.tenderDocumenten) geeft per tendersoort de echte tender en de onderwerpen die daarin staan, plus per onderwerp welke van onze eisen het dekken. De demo kan bij "Zo deden anderen het" tonen welke onderwerpen in de vergelijkbare tender stonden en of ons sjabloon die ook regelt.
- Gaten (hoofdstuk 2) zijn voorstellen voor nieuwe eisen. Volgens de workflow beslist een jurist; ze staan dus niet automatisch in eisen.yaml.

Status per onderwerp: dekking.csv. Per tender en onderwerp met fragment: tenderdocumenten.csv.
