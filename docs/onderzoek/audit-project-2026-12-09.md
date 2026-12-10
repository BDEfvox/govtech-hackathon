# Audit: wat het project precies doet (9 dec 2026, avond)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

Alleen-lezen audit van main (`75f4691`) en Octavians draft-branches: PR 11 (`8a7b9e2`), PR 16 (`fa92400`), PR 14 (`98ce570`) en PR 15 (`b331c5d`). Er zijn geen live AI-aanroepen gedaan en er is niets gedeployed. Sinds de audit kwam op branch `t3/port-seal-tender-requirements` het ontwerp voor meetbaar maken erbij (`systeem/ONTWERP-MEETBAAR.md`), plus de DICTU-bron.

## In tien regels

1. **De site op main** adviseert per gegeven (kolom) een SEAL-niveau. De invoer is gegevenssoort, proceskritikaliteit, BIV en combinatieregels; de matrix en drempels zijn eigen voorbeeldwaarden (`sites/wizard/js/indeling.js:304–377, 430–522`, `sites/wizard/js/regels.js:157–204`).
2. **De route "Ik weet het niveau al"** neemt één gekozen SEAL-niveau of profiel A/B/C over en toont één eisenset (`sites/wizard/js/schermen-a.js:317–332`, `schermen-b.js:775–803`).
3. **`contracten/`** heeft 119 contractbouwstenen (`eisen.yaml`, gegenereerd) en 107 vooraf gemaakte sjablonen per tendersoort (`contracten/generator/maak.py:271–281`).
4. **De selectie** gebruikt vaste regels in een vaste volgorde: niveau → tendersoort → scope → aantal applicaties → datasoort → voorwaarde. Python en JS zijn gelijk (`contracten/regels/selecteer.py`, `sites/wizard/js/selectie.js`; getest voor drie casussen).
5. **De site heeft twee selectiepaden:** `CS.selectie` (bekend niveau) en `CS.sjabloon` (gegevensroute). Die geven verschillende sets (`sites/wizard/js/sjabloon.js:227–237`).
6. **De API van `systeem/` die de site aanroept** draait de catalogus-eerst-pijplijn A (`analyse.js`): sjabloonartikelen + VNG-59, WET-controles, optionele AI en Metis, beoordeling, boom en PvE (`systeem/src/api.js:143–215`).
7. **De bronnen-eerst-bouwer B** (`systeem/src/opbouw.js`) laat een taalmodel eisen schrijven uit passages met citaatcontrole. Alleen scripts roepen hem aan; het Proeflab speelt twee Hilversum-runs af.
8. **PR 16 (formule v3)** berekent per SOV-doel een streefniveau, een minimumeis en de vorm (minimumeis of gunning). Het ontwerpplafond voor een minimumeis is 3, met uitzonderingen voor staatsgeheim of een wettelijk minimum van 4 (`seal-formule/bereken.py:143–198`). De nieuwere PR 11 toont dat profiel, maar geeft alleen het maximale streefniveau als één getal aan de selector (`sites/wizard/js/schermen-formule.js:118–162`).
9. **PR 14 (Wetwacht)** koppelt nieuwe wetgeving en rechtspraak aan eis-id's; een jurist beslist en alles staat in een hashketen. Er is nog geen koppeling met site of Worker. **PR 15** is de pitch.
10. **SVB/ATLAS-materiaal staat in de repo.** *Opgelost 9 dec, avond: dit materiaal staat openbaar in de starter-repo van GovTechNL (`resources/svb/`, `data/svb-maatregelen.yaml`) onder CC BY 4.0; alleen de Kadernota is uitsluitend via Alkemio gedeeld. Het mag dus blijven, met bronvermelding. Zie `docs/classificatietoets-en-onze-opdracht.md`, §6.* De dataset zelf staat er (`contracten/generator/bron/svb-maatregelen.yaml`, ATLAS v0.7). `BRON.md` zegt dat die ongewijzigd uit de GovTechNL-startrepo kwam, met toestemming voor OneGov #3; de algemene datalicentie geldt niet automatisch. Een machtiging voor openbare verspreiding is niet gevonden. Afgeleide gegevens staan ook hier:
    - het veld `svb` in `eisen.yaml`;
    - `svbMaatregelen` in `sites/wizard/js/sjabloon-teksten.js` en `sites/wizard/dist/index.html`;
    - verwijzingen in de docx-sjablonen en de xlsx.

    `systeem/src/sitedata.js` stript die velden alleen in de API, niet in de statische bundel.

## SEAL-bepaling: vier betekenissen naast elkaar

| Waar | Wat |
|---|---|
| Site, gegevensroute (main) | Eén niveau per gegeven of compartiment, met vaste regels en voorbeeldwaarden |
| Site, bekend niveau (main) en API | Eén niveau per aanvraag, ingevoerd door de inkoper |
| `opbouw.js` (main) | Hetzelfde minimum op alle acht SOV-rijen |
| Formule v3 (PR 16) | Een apart minimum en streefniveau per SOV-doel. PR 11 gebruikt alleen het maximum van de streefwaarden voor de selectie |

## Eerdere aanbestedingen en lekkage

- **Pijplijn A, op Hilversum:**
  - Hetzelfde dossier levert de casusinvoer, is bron voor eigen contractteksten, zit in de zoekindex én levert het referentie-PvE voor de dekkingsmeting.
  - In de opgeslagen Hilversum-analyse citeert `sjabloon:verwerkersrelatie` uit de eigen leidraad (`systeem/voorbeelden/hilversum-analyse.json:323–350`). De meting meet dus mede hergebruik.
- **B sluit de leidraad uit,** bij zoeken en bij citeren. Tests controleren dat.
- **20 van Octavians 119 clausules noemen Hilversum ESB als bron** (veld `bron`) en 7 Den Haag. Gevolg: een Hilversum-casus kan niet zonder lek gedemonstreerd worden met deze clausules.

## Waar staan we

| Onderdeel | Werkt end-to-end? | Getest? | Gaten |
|---|---|---|---|
| Main: gegevens → indeling → contractdocument | Ja (lokale testlogica) | Ja | Voorbeeldclassificatie; geen juridische toets |
| Main: bekend SEAL → gerichte selectie | Ja, tot de lijst op het scherm | Ja, met Python/JS-gelijkheid | Beperkte invoer; het backendpaneel ontbreekt op deze route |
| Main: catalogus-API (A) → beoordeling → PvE | Ja, met mock en opslag in geheugen | Ja | Live GreenPT, Worker en D1 niet geverifieerd; catalogus-eerst |
| Main: bronnen-eerst (B) en Proeflab | Bouwer en afspeeldata werken los | Ja | Geen koppeling met beoordeling en PvE |
| PR 11/16: formule → selectie | Alleen het maximum van de streefniveaus gaat naar de selector | JS-port getest tegen Python-fixtures (531 combinaties) | SOV-minima sturen de selectie niet aan |
| PR 14 en PR 15 | Los | Niet gedraaid | Geen koppeling met de runtime |

## Testresultaten (audit)

- **`systeem`:** 199 tests geslaagd. Drie bestanden konden in de sandbox geen tijdelijke map maken; in geheugen slaagden ze (15). Op deze branch zijn het er nu 214, allemaal groen.
- **`site`:** 13 van 13 testbestanden geslaagd. De herkenning haalt 207 van 218.
- **`contracten/regels`:** 17 pytest-tests geslaagd.
- **PR 11, `test_sealformule.js`:** geslaagd (531 combinaties).

## Tegenstrijdigheden

1. **SEAL heeft vier technische betekenissen** (zie de tabel hierboven).
2. **De eisenset hangt af van de route:** Python/JS-selectie, Word-sjablonen, API met VNG en AI-extra's, of bronnen-eerst.
3. **De Hilversum-casus heeft twee grenzen voor brongebruik** (A citeert de eigen leidraad, B niet).
4. **De site-README zegt dat er geen Alkemio-materiaal in zit;** de repo bevat wel de ATLAS-dataset.
5. **De pitchcijfers horen bij andere draftstanden dan main.** BAG/GGD 66/62 in de pitch staat tegenover 46/21 op main. De claim "nul van de TenderNed-aanbestedingen noemen SEAL" is niet onafhankelijk gecontroleerd, en de Hilversum-leidraad noemt SEAL-4 wél.
