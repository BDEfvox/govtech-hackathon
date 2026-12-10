# Toets stap 03 tegen de jurycriteria

Stand 10 december 2026, commit 70b3ab0. Criteria uit `docs/judging-criteria.md` van de [challenge-repository](https://github.com/govtechnl/onegov3-inkooptafel). Per criterium: waar het bewijs staat, en wat nog open is. Eerlijk: wat gemeten is staat als gemeten, wat een aanname is staat als aanname. De secties "Meting" en "Stand voor de jury" onderaan zijn momentopnamen.

De tabel bevat ook de op 10 december live geteste AI-laag. Zie de [workflow](workflow/README.md#stappen) voor de controles en de menselijke beoordeling.

## Must

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| M1 | Werkende tool: eisenset uit SEAL-niveau en scope, op minstens twee casussen met andere scope | `contracten/regels/selecteer.py`; vier casussen in `contracten/casussen/`. BAG en GGD Hollands Noorden hebben allebei SEAL-2 en krijgen een andere set (72 tegen 68 eisen, andere ids); test `test_zelfde_seal_andere_scope_andere_eisenset`. De demo gebruikt eigen invoer per voorbeeld: BAG 74, GGD Hollands Noorden 68. | Voldoet. |
| M2 | Elke gekozen eis herleidbaar naar een openbare bron | `contracten/regels/eisen.yaml`: 147 van 147 eisen hebben een veld `bron`. De links staan in `database/bronnen.yaml`. In `database/eisen.sqlite` heeft elke eis minstens één openbare bron met link (view `eisen_zonder_openbare_bron` is leeg, ook zonder de SVB-conceptbibliotheek mee te tellen). De demo toont de bron per eis. Voor tenderspecifieke voorstellen zoekt code passages in 14 openbare normbronnen en controleert het citaat letterlijk. | Voor 24 eisen koos het team de openbare grondslag zelf (`aanvulling` in `database/bronnen.yaml`). Geen jurist heeft getoetst of de bronnen de eisen dragen. 18 eisen zijn in een bron gevonden, 123 afgeleid en 6 zijn concept uit tenderdocumenten. Bij 4 van die 6 is de enige openbare bron met link (buiten de SVB-conceptbibliotheek) een eerdere aanbesteding op TenderNed, geen norm. |
| M3 | Reden bij elke eis die afvalt | Elke afvaller uit de vaste selectie heeft regel en reden (test `test_elke_afvaller_heeft_reden_in_alle_combinaties`). Casusbestanden tonen ze per groep. Afvallers van een andere tendersoort staan daar samengevat, met reden per eis in `eisen.yaml`. De demo toont "Eisen uit de database die niet zijn gekozen" met reden. Bij een tenderspecifiek voorstel controleert code of de aanleiding en het broncitaat letterlijk kloppen. Bij uitval toont de demo de reden. | Voldoet. |
| M4 | Selectieregels leesbaar zonder UI, geen beslissing in een prompt | `selectie.yaml` (R-NIVEAU, R-KERN, R-TENDER, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE) en `selecteer.py`; test `test_zonder_taalmodel_deterministisch`. De AI-laag stelt eisen en invulwaarden voor. Metis geeft kansen en vlaggen. De ambtenaar beslist en de jurist tekent elke tenderspecifieke eis af. | Voldoet. |
| M5 | Open source, openbare repo, gelinkt in Alkemio | `LICENSE` (MIT) voor code, `LICENSE-docs` (CC BY 4.0) voor regels en documentatie. De repository is openbaar en het werk staat op `main`. | De link in Alkemio is niet vanuit de repo te controleren. |

## Should

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| S1 | Werkt voor verschillende soorten inkoop | Alle vier aangeleverde casussen: SaaS-module, licenties via reseller, hosting van 126 applicaties, vervanging van één applicatie met bijzondere gegevens. | Voldoet. Niveau per casus is een aanname van het team. |
| S2 | Bruikbaar voor niet-technische gebruikers, ongeveer vijf minuten | Website zonder server (`sites/demo/dist/index.html`, live op https://ons-systeem.goals-app.workers.dev). Een [gesimuleerde gebruikerstest](gebruikerstest-30.md) op een eerdere versie. | Niet gemeten met echte gebruikers. |
| S3 | Dekking naast de DACC-bibliotheek | Niet zelf te toetsen: de DACC-bibliotheek is de controlelijst van de jury en is bewust niet gebruikt. | Jury toetst. |
| S4 | Past bij GIBIT, VNG-cloudhandreiking, EU Cloud Sovereignty Framework; wettelijke ondergrens | SEAL-niveaus volgen het EU Cloud Sovereignty Framework; wettelijk-altijd-eisen vallen nooit af op scope (test `test_wettelijk_altijd_valt_nooit_af_op_scope_datasoort_of_voorwaarde`). Metis beoordeelt onder meer de toetsbaarheid en bronsteun van elk tenderspecifiek voorstel. | De vaste database is concept en nog niet door een jurist getoetst. |
| S5 | Bibliotheek en regels los van de interface onderhoudbaar | Regels in YAML; `maak_casussen.py` schrijft de casussen opnieuw; een wijziging in `selectie.yaml` of `eisen.yaml` verandert de uitkomst en de tests laten zien welke (bijv. `test_kern_patronen_vangen_nieuwe_eisen_automatisch`). | Voldoet. |

## Should not

| # | Valkuil | Hoe vermeden |
|---|---|---|
| X1 | Taalmodel beslist | Vaste regels bepalen het voorgestelde SEAL-niveau, de classificatie en de vaste selectie. De ambtenaar kan een tenderspecifieke eis aannemen, wijzigen of verwijderen. De jurist tekent elke tenderspecifieke eis af. |
| X2 | Leveranciers uitsluiten zonder proportionele onderbouwing | Test `test_markt_beperkende_geschiktheidseis_op_seal_3_4_nooit_knockout_zonder_motivering`. Metis vraagt per tenderspecifiek voorstel of het partijen uitsluit. De ambtenaar beoordeelt het voorstel. |
| X3 | Alle eisen van een niveau tonen | Per casus valt 42 tot 54 procent van de bibliotheek af, met reden. |
| X4 | Autonomy washing | Niveau per casus is gemotiveerd; BAG en GGD HN blijven op SEAL-2, niets op SEAL-4. |
| X5 | Niet reproduceerbaar | `python3 contracten/regels/maak_casussen.py` geeft byte-gelijke Markdown én, sinds 10 december, byte-gelijke Word-bestanden (vaste datum in het archief; test `test_docx_export_byte_gelijk`). Tests in `contracten/regels/`. In de demo zijn de letterlijke aanleiding en het broncitaat bij elk tenderspecifiek voorstel te zien. Zonder internet toont de demo een gelabelde opname van een eerdere live run. |

## AI-laag in de demo, 10 december 2026

De basis is een vaste database met SMART-eisen per SEAL-niveau en soort tender. De database is concept en wacht op toetsing door een jurist. Het Kantoor, de beoogde centrale juristeninstantie, is een concept en is nog niet gebouwd.

Zodra de ambtenaar context geeft, zoekt code tegelijk met de vaste selectie naar passages in 14 openbare normbronnen. Deepseek stelt via GreenPT hoogstens vijf tenderspecifieke eisen voor. Code verifieert per eis de letterlijke aanleiding uit de context en het letterlijke broncitaat.

Metis stelt per eis zes vragen. Past de eis bij de context? Steunt de bron de eis? Is de eis toetsbaar? Zit er een maas in? Sluit de eis partijen uit? Is de eis al gedekt? Metis stelt elke vraag in twee volgordes en neemt per vraag het gemiddelde. De laagste uitkomst is de kans van de eis. Onder 50% krijgt de eis een vlag. De demo toont de vlaggen, geen percentages. De ambtenaar kan elke eis aannemen, wijzigen of verwijderen. De jurist tekent elke tenderspecifieke eis af.

Bij open plekken zoals `[INVULLEN: percentage]` kan de ambtenaar een waarde opvragen. De demo toont bij de voorgestelde waarde een broncitaat en eventuele vlaggen van Metis, zonder aparte kans; de uitleg bij een vlag noemt de kans wel als getal. De ambtenaar beslist.

Een live run voor tenderspecifieke eisen duurde ongeveer 9 seconden, met één aanroep van het taalmodel en tien aanroepen van Metis. Het gemeten energieverbruik was ongeveer 1 Wh. De opname in `sites/demo/js/tenderspecifiek-opnames.js` bevat deze aantallen aanroepen en energie voor één run; andere voorbeelden hadden minder Metis-aanroepen. De duur staat niet in de opname.

## Export

`contracten/regels/exporteer.py` schrijft een eisenset als `.md` of `.docx`, voor een casus of voor eigen invoer op de opdrachtregel. De casussen staan in beide formaten in `contracten/casussen/`.

## Wat de forensische casus laat zien

SEAL-3 (aanname: bijzondere persoonsgegevens, wettelijke taak). 85 eisen gekozen, waarvan 36 kern-eisen ([casusbestand](../contracten/casussen/ggd-forensisch.md)). Offline werken in een cellencomplex is een functionele eis; gegevens staan dan tijdelijk op het apparaat, en de eis voor versleuteling en sleutelbeheer (`versleuteling-3`) blijft staan. Specifieke eisen voor offline opslag op het apparaat zitten nog niet in de bibliotheek. Meerdere GGD'en gebruiken de applicatie: de exit-eisen zijn kern-eisen en vallen niet af, wat gezamenlijk inkopen en gezamenlijk uittreden ondersteunt.

## Bonus

| # | Bonus | Bewijs | Stand |
|---|---|---|---|
| C1 | Levensvatbaarheid open source | `levensvatbaarheid/beoordeel.py`, `levensvatbaarheid/regels.json` (vaste drempels), drie voorbeelden in `levensvatbaarheid/voorbeelden/`; in het rapport van de demo als "Verantwoording IV". | Voldoet. Drempels zijn een aanname van het team. |
| C2 | Koppeling Volwassenheidsmodel DACC | `contracten/volwassenheid/` (`koppel.py`, voorbeelden in `uitvoer/`); "Verantwoording II" in het rapport van de demo. | Voldoet als koppeling; niet door DACC getoetst. |
| C3 | Meerdere organisaties tegelijk | [gezamenlijk/](../gezamenlijk/README.md): `bundel.py`, vijftien applicatiefamilies, percelen per niveau, drie voorbeelden in `gezamenlijk/uitvoer/`. In de demo: consensus bij classificeren (`sites/demo/tests/test_consensus.js`) en "Verantwoording III" in het rapport. | Voldoet als teamvoorstel. Niet getoetst door een jurist of inkoopdeskundige. De voorbeelden zijn verzonnen scenario's. |
| C4 | Vertaling classificatietoets naar K1-K4 en D1-D4 | Eigen matrix en vaste K- en D-tabel per soort: `seal-formule/MATRIX-K-D.md`, `seal-formule/kd-per-soort.yaml`. Niets uit de niet-openbare DACC-matrix. De classificatie volgt uit vaste regels. | Voorstel; definities wachten op het team. |
| C5 | Landingsplaatsen per SVB-profiel | `docs/landingszones.md` (PR 25). | Voldoet. |
| C6 | Eén keer vastleggen, meerdere keren verantwoorden | `sites/demo/js/register.js` (Cbw/NIS2, Wwke, Rijkscloudbeleid, AVG, bestuursrapportage); "Verantwoording I" in het rapport van de demo. | Voldoet. |

## Eerdere metingen (momentopnamen)

De secties hieronder zijn niet bijgewerkt. Aantallen, PR-nummers en open punten golden op het genoemde moment. De stand nu staat in de tabellen hierboven.

## Meting 10 december 2026, 00:45

Gemeten op `main` (90c8300) plus concept-PR 40 (site en rapporten) en PR 41 (deck).

- 45 van 45 Python-tests in `contracten/regels/` slagen; alle `sites/demo/tests/test_*.js` slagen.
- Deck en pitchtekst (PR 41): alleen verwijzingen naar de DACC-matrix ("niet gebruikt"), geen inhoud.
- **Gat in de demo (PR 40):** het printrapport van de ambtenaarsite toont geen bron per eis en geen afgevallen eisen met reden, terwijl `CS.selectie.selecteer` beide levert (toen `sites/wizard/js/eenvoudig.js`, inmiddels verwijderd; functies `eisenlijst` en het rapport, hoofdstuk 4). M2 en M3 zijn in de repo voldaan (casussen, `eisen.yaml`), maar niet in wat de jury bij de demo ziet. Doorgegeven aan de Front-end-thread; alleen uitvoer, geen nieuwe invoer. **Gedicht 10 december, 01:10** in de demo-site (PR 46, commit 779855b): bron per eis en een hoofdstuk "Eisen die niet gelden" met reden, op het scherm, in het printrapport en in Word. Let op: in de demo komt GGD HN met de K×D-matrix op SEAL-3 uit; het M1-bewijs (twee casussen met SEAL-2, andere eisenset) geldt voor `selecteer.py` en de casusbestanden.
- **Open, alleen het team:** de repository is privé. Openbaar maken en PR 40 en 41 mergen kan alleen Octavian. **Inmiddels:** de repository is openbaar.

## Meting 10 december 2026, 01:15

Gemeten op `main` (6b27e4c) plus deze toets (PR 43). Demo-site: concept-PR 46 (synthese van de site na de gebruikerstest, met matrix K x D).

- 139 van 139 Python-tests in `contracten/regels/` en `seal-formule/test_bereken.py` slagen.
- **M2, risico:** 14 van 141 eisen in `eisen.yaml` hebben alleen eigen teamdocumenten (redteam) als bron (onder meer `antiomzeiling`, `telemetrie`, `toegang`, `sancties`, `overdracht`). Geen enkele bron heeft een link. Doorgegeven aan Zakelijk: openbare bron en link per eis toevoegen. **Inmiddels:** de bibliotheek telt 147 eisen, elk met een openbare bron en link in de database (zie M2). Voor 24 eisen koos het team die grondslag.
- **Demo:** M2 en M3 moeten ook zichtbaar zijn in scherm en printrapport van de demo; doorgegeven aan de site-thread met acht punten.
- **S2:** dertig gesimuleerde gebruikers lopen de demo door (aparte thread); uitkomst volgt.
- Waarin we verschillen van de bestaande hulpmiddelen en van andere teams: [DIFFERENTIATIE.md](DIFFERENTIATIE.md).
- **Alleen het team:** repository openbaar maken, PR's mergen, link en teamnaam in Alkemio.

## Meting 10 december 2026, 01:45

Demo: `sites/demo/` op `main` (PR 46). Zes voorbeelden met één klik (`index.html#voorbeeld=...`).

| Voorbeeld | Niveau | Eisen gekozen / afgevallen |
|---|---|---|
| Nieuw zaaksysteem (Den Haag) | SEAL-3 | 72 / 69 |
| Inlogbeheer ministerie | SEAL-3 | 70 / 71 |
| Forensische geneeskunde GGD | SEAL-3 | 63 / 78 |
| Hosting en applicatiebeheer | SEAL-3 | 71 / 70 |
| BAG-applicatie als dienst | SEAL-2 | 68 / 73 |
| Standaardsoftware via reseller (GGD HN) | SEAL-2 | 62 / 79 |

- **M1:** zelfde niveau, andere set: drie SEAL-3-voorbeelden met 72, 70 en 63 eisen **[gemeten]**.
- **M2:** gedicht in concept-PR 51 (`database/eisen.sqlite`, openbare bron en `bron_url` per eis; view `eisen_zonder_openbare_bron` is leeg). 12 van 80 links nagelopen; de rest niet. De demo toont de bron per eis als link.
- **M3:** scherm en printrapport tonen "Eisen die voor deze tender niet gelden" met reden per eis (31 bij het zaaksysteem; 38 van een andere soort inkoop staan met reden in de export).
- **S2:** 30 gesimuleerde gebruikers (PR 52): ronde 1 29 van 30, geschatte tijd mediaan 2,9 min, langste 3,2 min; volgens de site-thread na herstel 30 van 30. Schatting met vaste aannames, geen meting met mensen.
- **M1, ook op SEAL-2:** BAG 68 en GGD Hollands Noorden 62 eisen, gelijk aan `selecteer.py`; een site-test bewaakt dat (9fbfa21).
- Printrapport: 6 A4 (was 14).

## Stand voor de jury, 10 december 2026, 10:00

Demo toen: gepubliceerd artifact, bron op branch `claude/project-thread-njo9rl` (4772a44, na PR 80, 82 en 85), toen nog niet op `main`. De voorbeelden hieronder geven op commit 70b3ab0 dezelfde niveaus en aantallen gekozen eisen (`sites/demo/tests/test_voorbeelden.js`).

| Voorbeeld (startscherm) | Niveau | Eisen gekozen / niet gekozen |
|---|---|---|
| Nieuw zaaksysteem (Den Haag) | SEAL-3 | 78 / 69 |
| Kantoorautomatisering voor een ministerie | SEAL-3 | 78 / 69 |
| Hosting en applicatiebeheer (126 applicaties) | SEAL-3 | 75 / 72 |
| Standaardsoftware via een reseller (GGD HN) | SEAL-2 | 68 / 79 |

Via de link `#voorbeeld=`: BAG 74 / 73 (SEAL-2), forensische geneeskunde 68 / 79 (SEAL-3). Totaal 147 eisen, waarvan 6 concept-eisen uit gelezen tenders.

- **M1:** zaaksysteem en kantoorautomatisering hebben hetzelfde niveau en aantal, maar andere artikelen (bijvoorbeeld escrow en open standaarden tegenover melden van datalekken) **[gemeten]**. Op SEAL-2: BAG 74 tegen GGD HN 68.
- **M2:** elk artikel toont waarom, bewijs, proportionaliteit, in hoeveel van 42 gelezen tenders het staat, en de bron als link.
- **M3:** "Eisen uit de database die niet zijn gekozen (69)", elk met reden.
- **X1:** een jurist tekent elke eis af voordat de tender te downloaden is; wijzigingen en aftekeningen in een log.
- **S2, open:** de gebruikerstest met 30 personen (PR 52) is gedaan op een eerdere versie. Opnieuw gedraaid op 4772a44: het script loopt vast op gewijzigde knoppen, en bij Rijk-organisaties staat een JavaScript-fout in de console. Doorgegeven aan de site-thread; het deck noemt de test niet meer.
- **Open:** het printrapport is 73 A4.
