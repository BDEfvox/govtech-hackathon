# Toets stap 03 tegen de jurycriteria

Stand 9 december 2026, avond. Criteria uit `docs/judging-criteria.md` van de challenge-repository. Per criterium: waar het bewijs staat, en wat nog open is. Eerlijk: wat gemeten is staat als gemeten, wat een aanname is staat als aanname.

## Must

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| M1 | Werkende tool: eisenset uit SEAL-niveau en scope, op minstens twee casussen met andere scope | `contracten/regels/selecteer.py`; vier casussen in `contracten/casussen/`. BAG en GGD Hollands Noorden hebben allebei SEAL-2 en krijgen een andere set (66 tegen 62 eisen, andere ids); test `test_zelfde_seal_andere_scope_andere_eisenset`. Website: route "Ik weet het niveau al" geeft dezelfde aantallen. | Voldoet. Demo of opname nog maken. |
| M2 | Elke gekozen eis herleidbaar naar een openbare bron | `eisen.yaml`: 141 van 141 eisen hebben een veld `bron`; de casusbestanden tonen per eis id, verband en reden. | Voldoet. Een deel van de bronnen verwijst naar eigen teamdocumenten (redteam) naast de wetstekst; die documenten staan in de repo. |
| M3 | Reden bij elke eis die afvalt | Elke afvaller heeft regel en reden (test `test_elke_afvaller_heeft_reden_in_alle_combinaties`). Casusbestanden tonen ze per groep. Afvallers van een andere tendersoort staan samengevat, met reden per eis in `eisen.yaml`. | Voldoet. |
| M4 | Selectieregels leesbaar zonder UI, geen beslissing in een prompt | `selectie.yaml` (R-NIVEAU, R-KERN, R-TENDER, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE) en `selecteer.py`; test `test_zonder_taalmodel_deterministisch`. | Voldoet. |
| M5 | Open source, openbare repo, gelinkt in Alkemio | `LICENSE` (MIT) voor code, `LICENSE-docs` (CC BY 4.0) voor regels en documentatie. | **Open:** de repository is nog privé en het werk staat op branches. Openbaar maken en mergen beslist het team. |

## Should

| # | Criterium | Bewijs | Stand |
|---|---|---|---|
| S1 | Werkt voor verschillende soorten inkoop | Alle vier aangeleverde casussen: SaaS-module, licenties via reseller, hosting van 126 applicaties, vervanging van één applicatie met bijzondere gegevens. | Voldoet. Niveau per casus is een aanname van het team. |
| S2 | Bruikbaar voor niet-technische gebruikers, ongeveer vijf minuten | Website zonder server (`site/dist/index.html`). | Niet gemeten met echte gebruikers. |
| S3 | Dekking naast de DACC-bibliotheek | Niet zelf te toetsen: de DACC-bibliotheek is de controlelijst van de jury en is bewust niet gebruikt. | Jury toetst. |
| S4 | Past bij GIBIT, VNG-cloudhandreiking, EU Cloud Sovereignty Framework; wettelijke ondergrens | SEAL-niveaus volgen het EU Cloud Sovereignty Framework; wettelijk-altijd-eisen vallen nooit af op scope (test `test_wettelijk_altijd_valt_nooit_af_op_scope_datasoort_of_voorwaarde`). | Inhoudelijk niet door een jurist getoetst. |
| S5 | Bibliotheek en regels los van de interface onderhoudbaar | Regels in YAML; `maak_casussen.py` schrijft de casussen opnieuw; een wijziging in `selectie.yaml` of `eisen.yaml` verandert de uitkomst en de tests laten zien welke (bijv. `test_kern_patronen_vangen_nieuwe_eisen_automatisch`). | Voldoet. |

## Should not

| # | Valkuil | Hoe vermeden |
|---|---|---|
| X1 | Taalmodel beslist | Selectie is deterministisch; een taalmodel mag alleen helpen zoeken. |
| X2 | Leveranciers uitsluiten zonder proportionele onderbouwing | Test `test_markt_beperkende_geschiktheidseis_op_seal_3_4_nooit_knockout_zonder_motivering`. |
| X3 | Alle eisen van een niveau tonen | Per casus valt 44 tot 56 procent van de bibliotheek af, met reden. |
| X4 | Autonomy washing | Niveau per casus is gemotiveerd; BAG en GGD HN blijven op SEAL-2, niets op SEAL-4. |
| X5 | Niet reproduceerbaar | `python3 contracten/regels/maak_casussen.py` geeft byte-gelijke Markdown; tests in `contracten/regels/`. |

## Export

`contracten/regels/exporteer.py` schrijft een eisenset als `.md` of `.docx`, voor een casus of voor eigen invoer op de opdrachtregel. De casussen staan in beide formaten in `contracten/casussen/`.

## Wat de forensische casus laat zien

SEAL-3 (aanname: bijzondere persoonsgegevens, wettelijke taak). 79 eisen gekozen, waarvan 35 kern-eisen. Offline werken in een cellencomplex is een functionele eis; gegevens staan dan tijdelijk op het apparaat, en de eis voor versleuteling en sleutelbeheer (`versleuteling-3`) blijft staan. Specifieke eisen voor offline opslag op het apparaat zitten nog niet in de bibliotheek. Meerdere GGD'en gebruiken de applicatie: de exit-eisen zijn kern-eisen en vallen niet af, wat gezamenlijk inkopen en gezamenlijk uittreden ondersteunt.
