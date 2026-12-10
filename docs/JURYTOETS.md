# Toets stap 03 tegen de jurycriteria

Stand 10 december 2026, `b5789ef`. De pitch en inzending gebruiken [de actieve demo](../sites/README.md). De Python-generator maakt de uitgewerkte casusdocumenten met eigen invoer. De criteria komen uit `docs/judging-criteria.md` van de challenge.

De tabel neemt ook de uitbreidingen voor de inzending van 10 december mee. Zie de [workflow](workflow/README.md#stappen) voor de controles en de menselijke beoordeling.

## Must

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| M1 | Eisenset uit SEAL-niveau en scope, op minstens twee casussen met andere scope | In de demo krijgen BAG en GGD Hollands Noorden allebei SEAL-2 en een andere set van 68 en 62 eisen. De Python-generator geeft voor die casussen 66 en 62 eisen. | Getest in [de demo](../sites/demo/tests/test_eisenrapport.js) en [Python](../contracten/regels/test_selectie.py). |
| M2 | Elke gekozen eis herleidbaar naar een openbare bron | De demo toont bronverwijzingen bij de vaste eisen. Van de 141 eisen komen er 18 uit een openbare bron. Het team leidde er 123 af. Code zoekt voor tenderspecifieke voorstellen in 14 openbare normbronnen en controleert het citaat letterlijk. Eerdere aanbestedingen zijn nooit een bron voor die voorstellen. | De [rapporttest](../sites/demo/tests/test_eisenrapport.js) controleert de weergave van vaste bronlinks. Of alle links werken en hoe de nieuwe live route werkt, is **niet nagegaan**. |
| M3 | Reden bij elke eis die afvalt | Het demoverslag en de export tonen afvallers uit de vaste selectie met reden. De Python-selectie legt per afvaller regel en reden vast. Een tenderspecifiek voorstel valt zichtbaar af met een reden als de aanleiding of het citaat niet letterlijk klopt. | Vaste selectie getest in [de demo](../sites/demo/tests/test_eisenrapport.js) en [Python](../contracten/regels/test_selectie.py). |
| M4 | Selectieregels leesbaar zonder UI, geen beslissing in een prompt | Vaste selectie via `selectie.yaml` (R-NIVEAU, R-KERN, R-TENDER, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE) en `selecteer.py`. Het taalmodel stelt eisen en waarden voor. Metis geeft kansen en vlaggen voor de beoordeling. De ambtenaar beslist over opname en de jurist tekent per eis af. | Vaste selectie getest met `test_zonder_taalmodel_deterministisch`. |
| M5 | Open source, openbare repo, gelinkt in Alkemio | `LICENSE` (MIT) voor code, `LICENSE-docs` (CC BY 4.0) voor regels en documentatie. | **Open:** de repository is op 10 december om 10:50 nog privé. Openbaar maken en de link in Alkemio indienen beslist het team. Zie [de inleverchecklist](../pitch/INLEVERING.md). |

## Should

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| S1 | Werkt voor verschillende soorten inkoop | De demo bevat de vier aangeleverde casussen en twee extra voorbeelden. Zie de tabel hieronder. | De [demotest](../sites/demo/tests/test_voorbeelden.js) controleert het niveau en aantal eisen per voorbeeld. |
| S2 | Bruikbaar voor niet-technische gebruikers, ongeveer vijf minuten | [De demo](../sites/demo/dist/index.html) opent zonder server. | Getest met gesimuleerde gebruikers. Een meting met echte gebruikers is **niet nagegaan**. |
| S3 | Dekking naast de DACC-bibliotheek | Niet zelf te toetsen: de DACC-bibliotheek is de controlelijst van de jury en is bewust niet gebruikt. | Jury toetst. |
| S4 | Past bij GIBIT, VNG-cloudhandreiking, EU Cloud Sovereignty Framework; wettelijke ondergrens | SEAL-niveaus volgen het EU Cloud Sovereignty Framework. Wettelijk-altijd-eisen vallen nooit af op scope (test `test_wettelijk_altijd_valt_nooit_af_op_scope_datasoort_of_voorwaarde`). Tenderspecifieke voorstellen vermelden een meetbare waarde, bewijs en het moment van controle. | Geen van de 141 vaste eisen is door een jurist getoetst. |
| S5 | Bibliotheek en regels los van de interface onderhoudbaar | Regels in YAML; `maak_casussen.py` schrijft de casussen opnieuw; een wijziging in `selectie.yaml` of `eisen.yaml` verandert de uitkomst en de tests laten zien welke (bijv. `test_kern_patronen_vangen_nieuwe_eisen_automatisch`). | Voldoet. |

## Should not

| # | Valkuil | Hoe vermeden |
|---|---|---|
| X1 | Taalmodel beslist | Vaste regels bepalen het voorgestelde SEAL-niveau, de classificatie en de vaste selectie. Een taalmodel stelt alleen voor. De ambtenaar kan een voorstel aannemen, wijzigen of verwijderen. Alleen aangenomen tenderspecifieke eisen komen in rapport en Word. De jurist tekent per eis af. |
| X2 | Leveranciers uitsluiten zonder proportionele onderbouwing | Test `test_markt_beperkende_geschiktheidseis_op_seal_3_4_nooit_knockout_zonder_motivering`. Metis vraagt per tenderspecifiek voorstel of het partijen uitsluit. De ambtenaar beoordeelt het voorstel. |
| X3 | Alle eisen van een niveau tonen | Vaste regels kiezen een deel van de 141 eisen. Het zaaksysteem in de demo krijgt 72 eisen en 69 afvallers met reden. |
| X4 | Autonomy washing | De demo werkt met de eigen matrix K × D versie 2. Die heeft vloer SEAL-2 en geeft alleen bij D4 een harde eis SEAL-4. Zie de verdeling hieronder. |
| X5 | Niet reproduceerbaar | De vaste casusgenerator geeft byte-gelijke Markdown en Word (test `test_docx_export_byte_gelijk`). ‘Hoe opgesteld’ toont de herkomst van de tenderspecifieke voorstellen. Zonder internet toont de demo een gelabelde opname van een eerdere live run. |

## Export

`contracten/regels/exporteer.py` schrijft een eisenset als `.md` of `.docx`, voor een casus of voor eigen invoer op de opdrachtregel. De casussen staan in beide formaten in `contracten/casussen/`.

## Wat de forensische casus laat zien

De Python-generator kiest voor deze casus 79 eisen op SEAL-3. De actieve demo kiest voor het voorbeeld forensische geneeskunde 63 eisen op SEAL-3. Zie [de gegenereerde casus](../README.md) en [de demotest](../sites/demo/tests/test_voorbeelden.js). In de Python-casus is het niveau een aanname op basis van bijzondere persoonsgegevens en een wettelijke taak. Offline werken in een cellencomplex is een functionele eis; gegevens staan dan tijdelijk op het apparaat, en de eis voor versleuteling en sleutelbeheer (`versleuteling-3`) blijft staan. Specifieke eisen voor offline opslag op het apparaat zitten nog niet in de bibliotheek. Meerdere GGD'en gebruiken de applicatie: de exit-eisen zijn kern-eisen en vallen niet af, wat gezamenlijk inkopen en gezamenlijk uittreden ondersteunt.

## Bonus

| # | Bonus | Bewijs | Stand |
|---|---|---|---|
| C1 | Levensvatbaarheid open source | `levensvatbaarheid/beoordeel.py`, `regels.json` (vaste drempels), drie voorbeelden in `levensvatbaarheid/voorbeelden/`; ook als bijlage B in het printrapport. | Voldoet. Drempels zijn een aanname van het team. |
| C2 | Koppeling Volwassenheidsmodel DACC | Samengevoegd via PR 27. | Voldoet als koppeling; niet door DACC getoetst. |
| C3 | Meerdere organisaties tegelijk | PR 56 voegde regels en uitvoer voor gezamenlijke inkoop toe in `gezamenlijk/`. | Zie [de code en voorbeelden](../gezamenlijk/). |
| C4 | Vertaling classificatietoets naar K1–K4 en D1–D4 | De demo gebruikt versie 2 van onze [eigen matrix K × D](../seal-formule/matrix-k-d.yaml). K volgt uit de tendersoort. D volgt uit de tendersoort en herkende gegevens. | De ambtenaar kan K alleen verhogen. Een lager SEAL-niveau vraagt om onderbouwing. Correcties op de soortentabel staan open. Zie [open punten](open-punten.md#3-k-en-d-waarden-die-fout-zijn). |
| C5 | Landingsplaatsen per SVB-profiel | `docs/landingszones.md` (PR 25). | Voldoet. |
| C6 | Eén keer vastleggen, meerdere keren verantwoorden | De actieve demo gebruikt `sites/demo/js/register.js` voor de verantwoording. | De [rapporttest](../sites/demo/tests/test_eisenrapport.js) controleert de weergave. |

## De zes voorbeelden in de actieve demo

| Voorbeeld | SEAL-eis | Eisen gekozen / afgevallen |
|---|---|---|
| Zaaksysteem Den Haag (`ict-zaak`) | SEAL-3, streef SEAL-4 (K2 × D3) | 72 / 69 |
| Inlogbeheer ministerie (`ict-iam`) | SEAL-3, streef SEAL-4 (K3 × D3) | 70 / 71 |
| Forensische geneeskunde GGD (`soc-ggd`) | SEAL-3, streef SEAL-4 (K3 × D3) | 63 / 78 |
| Hosting en applicatiebeheer HenT Amsterdam (`ict-datacenter`) | SEAL-3, streef SEAL-4 (K3 × D3) | 71 / 70 |
| BAG Purmerend (`ict-saas`) | SEAL-2 | 68 / 73 |
| Standaardsoftware GGD Hollands Noorden (`ict-werkplek`) | SEAL-2 | 62 / 79 |

De pitch toont het zaaksysteem. 72 eisen passen en 69 vallen af. In de eerste selectie vallen er 31 af op niveau. Ze passen pas op een hoger niveau of zijn vervangen door een strengere variant. De overige 38 vallen af op het soort inkoop. Het rapport geeft bij sommige afvallers ook het soort inkoop als reden. De demo toont bronnen en afvallers met reden. Op de eenvoudige site werd dit toegevoegd in `71d458d`. Zie [de demotest](../sites/demo/tests/test_voorbeelden.js) en [de rapporttest](../sites/demo/tests/test_eisenrapport.js).

De [gegenereerde Python-casussen](../README.md) kiezen 66 eisen voor BAG, 62 voor GGD Hollands Noorden, 73 voor HenT en 79 voor forensische geneeskunde.

## Verdeling van de SEAL-eis

De matrix vervangt formule v3. Voor een kaartviewer met open data geldt de ondergrens SEAL-2. Op 7.815 IT-tenders is de eis SEAL-2 bij 75,6%, SEAL-3 bij 24,3% en SEAL-4 bij 0,1%. De zes harde eisen op SEAL-4 vallen bij defensie en inlichtingen, alle met D4. Streefniveau 4 geldt voor 61 tenders (0,8%), inclusief die zes. Bij de overige 55 geldt eis 3 met extra punten voor niveau 4. Zonder kolomkoppen is deze verdeling een ondergrens. Per soort, zonder weging, is de eis SEAL-2 bij 58, SEAL-3 bij 44 en SEAL-4 bij 5 van de 107 soorten. Zie [de matrixverdeling](../seal-formule/verdeling-matrix.md).

## Het Kantoor

De eigenaar besloot op 10 december dat het Kantoor een concept blijft en niet wordt gebouwd. De demo toont een aanpassing "fout in het systeem" als *Voorstel voor het Kantoor* ([rapport](../sites/demo/js/eisenrapport.js)), met een status en drie eerdere besluiten als voorbeelddata ([`kantoor-voorbeeld.js`](../sites/demo/js/kantoor-voorbeeld.js)). Die zijn verzonnen en zo gelabeld.

## Eerdere metingen

**Historisch.** Stand 10 december 2026, 00:45 tot 01:45. De [huidige demotest](../sites/demo/tests/test_voorbeelden.js) bevestigt onder meer SEAL-2 en 62 eisen voor GGD Hollands Noorden. De vroege melding van SEAL-3 is achterhaald (`9fbfa21`).

- Om 00:45 slaagden 45 Python-tests in `contracten/regels/` en alle wizardtests op de toenmalige meetstand.
- Om 01:15 slaagden 139 Python-tests in `contracten/regels/` en `seal-formule/test_bereken.py` op de toenmalige meetstand.
- Om 01:45 stond in het verslag dat 12 van 80 links waren nagelopen. De rapporttest controleert nu of de demo de bronlinks toont.
- De proef met 30 gesimuleerde gebruikers in PR 52 rapporteerde eerst 29 van 30 geslaagde doorlopen en na herstel 30 van 30. De geschatte mediaan was 2,9 minuten en de langste doorloop 3,2 minuten. De proef gebruikte vaste aannames.
- [Differentiatie](DIFFERENTIATIE.md) beschrijft de verschillen met andere hulpmiddelen en teams.
