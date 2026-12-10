# Alleen de kern: een meting

**Deze tak is een meting en wordt niet gemerged.** Hij laat zien hoeveel code er overblijft als het nieuwe systeem (`kern/`, `schermen/`, de dossier-API) het oude vervangt. Hij volgt `t3/kern-en-schermen` (commit `e142d51`, de eindstand van de schermen). In `kern/` en `schermen/` is de code gelijk; in de tests van de kern zijn twee bestanden aangepast en twee verwijderd (zie "Alleen voor vergelijking" hieronder).

## Het antwoord

**28.001 regels code, 24,95% van `main` (112.213).** De grens van een kwart is 28.053; de tak zit er 52 regels onder. Dat is net gehaald, niet ruim.

**Het regelaantal is gehaald, "dezelfde of betere functionaliteit" niet.** Een flink deel van wat de oude systemen konden, kan het nieuwe niet (tabel onderaan).

## Telling

Met `tel-soorten.sh` (regels in `.js .mjs .py .css .html .sql .toml .yml .sh`; Markdown, YAML en JSON tellen niet mee).

| Soort | `main` | deze tak | verschil |
|---|---:|---:|---:|
| handgeschreven | 33.717 | 16.979 | −16.738 |
| tests | 15.188 | 7.920 | −7.268 |
| gegenereerd | 10.364 | 3.102 | −7.262 |
| kopie | 12.442 | 0 | −12.442 |
| data in code | 8.776 | 0 | −8.776 |
| bouwuitvoer | 31.726 | 0 | −31.726 |
| **totaal** | **112.213** | **28.001** | **−84.212** |

Regels zeggen niet alles: `kern/gegevens/bundel.js` (0,4 MB) en het ingesloten lettertype in `lettertype.css` staan elk op een paar regels.

### Opruimen of vervangen?

| Stap | Regels | Verschil |
|---|---:|---:|
| `main` | 112.213 | |
| opgeruimd (`t3/codebase-refactor-organization`) | 59.610 | −52.603 (opruimen) |
| oud en nieuw naast elkaar (`t3/kern-en-schermen`, `e142d51`) | 81.740 | +22.130 (nieuw erbij) |
| deze tak | 28.001 | −53.739 (oud eruit) |

Van de 84.212 regels verschil komt **52.603 (62%) door opruimen** en **31.609 (38%) door vervangen** (oud eruit min nieuw erbij). Zonder vervangen blijft het op 53% van `main`. Ook het opruimen is niet allemaal gratis: bouwuitvoer, kopieën en data in code zijn samen 52.944 regels van `main`.

### Waaruit de 28.001 regels bestaan

| Onderdeel | Regels |
|---|---:|
| schermen: code (de ingang en vijf schermen) | 6.980 |
| kern: code | 4.153 |
| losse hulpmiddelen en regels (Python, met tests) | 3.925 |
| schermen: doorlopen in Chrome en test | 3.523 |
| kern: tests en scenario-meetlat | 3.138 |
| kern: gebouwde bundel | 3.085 |
| alleen voor vergelijking met het oude systeem | 1.057 |
| server, Worker en dossier-API | 751 |
| server en API: tests | 532 |
| bouwer van het corpus | 518 |
| docs en pitch (html, css) | 187 |
| hoofdmap en CI | 152 |

### Alleen voor vergelijking

De 1.057 regels "voor vergelijking" zijn oude code die blijft omdat tests in `kern/` haar laden: zeven scripts in `site/js/` (de rekenregels van de oude site, via `kern/test/oude-site.js`) en `systeem/src/bronnen.js` (dat ook de bouwer van het corpus dient). Zonder die regels staat de tak op 26.944 (24,0%).

Twee dingen zijn op deze tak wel weggehaald, omdat het oude systeem hier niet meer bestaat:

- De koppelstukken `oud-site.mjs` en `oud-systeem.mjs` van de scenario-meetlat. `kern/test/draai-scenarios.mjs` laadt alleen nog de kern.
- `systeem/src/getallen.js` en de test die de citaat- en waardecontrole van het oude systeem naast die van de kern legde. Die vergelijking slaagde op commit `d97b695`; de eigen controles van de kern staan nog in `kern/test/meetbaar.test.js`. Zonder deze stap stond de tak op 28.139 (25,1%), 86 regels boven de grens.

De uitkomsten van het oude systeem op de scenario's staan in de PR van `t3/kern-en-schermen`: wizard 57 van 95, eenvoudige site 62 van 94, backend 7 van 14, tegen 104 van 108 voor de kern.

## Wat is verdwenen

"Ja" betekent: het nieuwe systeem kan het, op de genoemde plek.

| Verwijderd | Wat een gebruiker ermee kon | Nieuw systeem |
|---|---|---|
| Wizard `site/index.html` | In vijf stappen van uitbesteding naar niveau en eisen | **Ja**: `schermen/stap-voor-stap/`, `gesprek/`, `vrij/`, `document/` |
| Eenvoudige site `ambtenaar.html` | Hetzelfde in vier stappen | **Ja**: `schermen/gesprek/` |
| `site/dist/` | Eén bestand downloaden en openen | **Deels**: de schermen werken vanaf schijf, maar hebben `schermen/`, `kern/dist/` en `site/lettertypen/` samen nodig |
| Word-documenten (`sjabloon.js`) | Programma van eisen, motivering, contractsjabloon en verantwoording | **Deels**: één document (`kern/document.js`) als Word, HTML of Markdown; geen vier aparte, geen SVB-maatregelen |
| CSV- en JSON-export | De eisenset als gegevens | **Ja**: `kern/export/` |
| Vrije tekst via een taalmodel (`vertaler.js`) | Een omschrijving omzetten naar ingevulde vragen | **Deels**: `stelVoor` herkent alleen op trefwoorden |
| Documentinvoer (`documentinvoer.js`) | Een Word- of PDF-bestand of geplakte tekst inlezen | **Nee** in de schermen. De API neemt tekstpassages van de inkoper aan, alleen voor meetbaar maken |
| Kolomkoppen en gegevenscatalogi (`lezer.js`, `catalogus-*`) | Een Excel of CSV aanleveren waarna de gegevens herkend worden | **Nee** |
| Gegevensindeling en combinatieregels (`indeling.js`) | Zien welke velden samen gevoeliger zijn | **Nee**: de ambtenaar antwoordt per gegevenssoort |
| Vragen per soort inkoop (`tenderinvoer.js`) | Gerichte vragen per tendersoort | **Nee** |
| Vergelijkbare aanbestedingen | Eerdere TenderNed-opdrachten van dezelfde soort zien | **Nee** (de gegevens staan nog in `onderzoek/`) |
| Archief (`geheugen.js`) | Eerdere tenders per organisatie terugvinden en hergebruiken | **Deels**: `schermen/gedeeld/opslag.js` bewaart dossiers in de browser; hergebruiken kan niet |
| Team-onboarding (`consensus.js`) | Organisatienormen voor BIV en kritikaliteit vaststellen | **Nee** |
| Verantwoordingsregister (`register.js`) | Overzichten over tenders heen: per wet en voor het bestuur | **Deels**: verantwoording en logboek per dossier; geen overzichten |
| Kantoor in de site (`kantoor.js`) | Weggelaten of toegevoegde eisen melden | **Ja, beter**: `schermen/werkbank/`; het besluit komt terug in het dossier |
| Terugkoppelbestand voor Wetwacht | Meldingen als JSON aan `wetwacht terugkoppeling` geven | **Nee**: niets maakt dat bestand nog |
| Wetwacht-status in de site | Zien wat bij het Kantoor in behandeling is | **Deels**: de werkbank toont signalen; ze komen niet vanzelf uit `wetwacht/` (wel via `POST /api/kantoor/signalen`) |
| Bijlagen in het rapport | Passende landingszones en toetsregels voor open source | **Nee** |
| Landingszones (`systeem/src/landingszones.js`) | Een landingszone toetsen aan een profiel | **Nee** (`docs/landingszones.md` blijft als vast document) |
| Routekaart (`systeem/ui/`) | Het proces als schema doorlopen | **Nee** (wel beschreven in `docs/workflow/`) |
| **Prototype bronnen-eerst** (`opbouw.js`, `wet.js`) | **Uit bronnen nieuwe eisen laten opstellen, ook functionele, met citaten** | **Nee**: de kern kiest alleen uit de bibliotheek |
| Oude meetbaar-stroom | Een taalmodel haalt waarden uit passages; alternatieven; Metis-controle per waarde, per eis en per afgevallen eis | **Deels**: `kern/meetbaar.js` vult open plekken met vaste regels, citaat en zekerheid; Metis alleen per gevulde plek |
| Bronnen bekijken (`/api/bronnen`) | De bronnen opvragen met de tekst rond een citaat | **Deels**: citaat en vindplaats staan bij de plek; bladeren kan niet |
| Energie en tokens per AI-run | Zien wat een run kostte | **Nee** |
| Opnames en proef (`systeem/casussen/`) | Een vastgelegde AI-run per casus afspelen | **Deels**: de voorbeelden in de kern; geen afgespeelde run |
| Generator en `contracten/sjablonen/` | 117 blanco Word-sjablonen (per soort, algemeen, Den Haag) en een bronnenoverzicht in Excel | **Deels**: Word per dossier; geen blanco sjablonen, Den Haag-opmaak of Excel |
| `contracten/casussen/`, `exporteer.py` | Uitgewerkte casussen lezen en op de opdrachtregel een set maken | **Ja**: voorbeelden in de schermen, export via de kern en de API |
| Ontwikkelscripts (`proef-*`, `neem-bronnen-op`, `doorklik-site`, `serveer-ui`) | Alleen voor het team | niet van toepassing |
| Tests van de verwijderde delen | | `systeem` 329 → 19, Python 264 → 249, site 16 bestanden → 0. Ook weg: controles op `eisen.yaml` uit `test_generator.py` (verplichte velden, SVB-dekking) |

## Wat niet meer werkt of nog wijst naar iets dat weg is

- `python3 -m wetwacht sitestatus` schrijft standaard `site/js/kantoor-status.js`, dat niemand meer leest.
- `seal-formule/kalibreer.py` leest `contracten/sjablonen/` (het script stopte al eerder, omdat de ruwe invoer niet in de repository staat).
- `kern/ONTWERP.md`, `kern/WERKPAKKETTEN.md` en `schermen/README.md` noemen verwijderde paden; die teksten zijn niet aangepast.
- `systeem/CONTRACT.md` en `ONTWERP-MEETBAAR.md` blijven als historisch document, omdat de kern ernaar verwijst.
- De Worker-ingang is alleen in Node nagespeeld, niet met `wrangler` gebouwd of uitgerold. **Niet uitrollen**: dit zou de live `ons-systeem` vervangen.

## Verwijzingen in `docs/` en `pitch/` naar verwijderde paden

Daar is niets veranderd.

- `docs/JURYTOETS.md`: `contracten/casussen` (r. 9, 37); `site/dist/index.html` (r. 20); `contracten/regels/maak_casussen.py` (r. 33); `contracten/regels/exporteer.py` (r. 37)
- `docs/classificatietoets-en-onze-opdracht.md`: `site/js/indeling.js` (r. 19); `systeem/src/toets-b.js` (r. 120); `systeem/KOPPELING-SITE.md` (r. 120); `systeem/casussen/bag-purmerend.json` (r. 156); `systeem/data/selectie-bag-purmerend.json` (r. 156); `systeem/ui/proef/meetbaar-bag-purmerend.json` (r. 156); `systeem/src/meetbaar-metis.js` (r. 216)
- `docs/controles/d-per-gegevenssoort.md`: `site/js/regels.js` (r. 173); `site/tests/maak_matrix_verwachtingen.py` (r. 220); `site/bouw.py` (r. 220); `site/tests/test_matrix.js` (r. 220, 677); `site/js/eenvoudig.js` (r. 227); `site/dist` (r. 734)
- `docs/controles/k-per-tendersoort.md`: `site/tests/maak_matrix_verwachtingen.py` (r. 346); `site/tests/matrix-verwachtingen.json` (r. 346); `site/bouw.py` (r. 346); `site/dist` (r. 346); `site/dist/ambtenaar.html` (r. 346)
- `docs/controles/matrix-gelijk-in-alle-systemen.md`: `site/js/casussen.js` (r. 9, 17); `systeem/casussen/amsterdam-hent.json` (r. 18); `site/dist` (r. 28); `site/tests/maak_matrix_verwachtingen.py` (r. 59, 89, 269); `site/dist/index.html` (r. 94); `site/dist/ambtenaar.html` (r. 94); `site/index.html` (r. 100); `site/ambtenaar.html` (r. 108); `systeem/test/meetbaar.test.js` (r. 149); `site/tests` (r. 180)
- `docs/controles/matrix-model.md`: `site/tests/matrix-verwachtingen.json` (r. 125); `systeem/casussen/bag-purmerend.json` (r. 195); `site/tests/test_matrix.js` (r. 263)
- `docs/controles/werking-site.md`: `site/js/kantoor.js` (r. 38); `site/js/schermen-b.js` (r. 38, 45, 51, 72 …); `site/js/kantoor-status.js` (r. 38, 127); `site/js/niveau.js` (r. 45, 65, 71, 109 …); `site/js/eenvoudig.js` (r. 51, 70, 83, 108 …); `site/js/sjabloon.js` (r. 65); `site/js/ons-systeem.js` (r. 94); `site/js/schermen-a.js` (r. 109, 113, 138, 139); `site/bouw.py` (r. 153, 161); `site/ambtenaar.html` (r. 155); `site/eenvoudig.css` (r. 155); `site/dist/ambtenaar.html` (r. 155); `site/dist` (r. 161); `site/README.md` (r. 187)
- `docs/controles/werking-systeem.md`: `systeem/ui/proef/proef.js` (r. 50); `systeem/src/meetbaar.js` (r. 93); `site/js/kantoor-status.js` (r. 139); `site/tools/maak_bijlagen.mjs` (r. 192); `systeem/ui/proef/proef.css` (r. 201); `site/bouw.py` (r. 201)
- `docs/landingszones.md`: `systeem/scripts/landingszones-overzicht.mjs` (r. 3, 54)
- `docs/onderzoek/audit-project-2026-12-09.md`: `site/js/indeling.js` (r. 7); `site/js/regels.js` (r. 7); `site/js/schermen-a.js` (r. 8); `contracten/generator/maak.py` (r. 9); `site/js/sjabloon.js` (r. 11); `systeem/src/api.js` (r. 12); `systeem/src/opbouw.js` (r. 13); `site/js/sjabloon-teksten.js` (r. 18); `site/dist/index.html` (r. 18)
- `docs/onderzoek/gids-tegen-systeem-2026-12-09.md`: `systeem/src/api.js` (r. 6); `site/js/ons-systeem.js` (r. 6); `systeem/src/opbouw.js` (r. 7); `site/js/regels.js` (r. 36, 117)
- `docs/onderzoek/ontwerp/alles-in-een-scherm.md`: `systeem/ui/thema.css` (r. 138)
- `docs/onderzoek/ontwerp/document-eerst.md`: `systeem/ui/thema.css` (r. 152)
- `docs/onderzoek/ontwerp/gesprek-een-vraag-tegelijk.md`: `site/js/niveau.js` (r. 5); `site/js/tenderinvoer.js` (r. 71); `systeem/ui/thema.css` (r. 116)
- `docs/onderzoek/ontwerp/govuk-stap-voor-stap.md`: `systeem/ui/thema.css` (r. 116)
- `docs/onderzoek/ontwerp/linear-primer-werkbank.md`: `site/js/kantoor.js` (r. 6)
- `docs/open-punten.md`: `systeem/scripts/serveer-ui.mjs` (r. 16); `systeem/ui/test/index.html` (r. 16); `site/js/kantoor.js` (r. 19); `site/js/eenvoudig.js` (r. 23, 145); `site/js/ons-systeem.js` (r. 24); `site/eenvoudig.css` (r. 25); `systeem/src/meetbaar.js` (r. 26); `site/tools/genereer.py` (r. 30); `site/tests/maak_matrix_verwachtingen.py` (r. 30); `site/js/casussen.js` (r. 85); `contracten/regels/maak_casussen.py` (r. 102); `site/README.md` (r. 110); `systeem/data/clausules.json` (r. 111); `site/bouw.py` (r. 119); `site/js/niveau.js` (r. 145)
- `docs/workflow/gaten-workflow-site.md`: `site/ambtenaar.html` (r. 8); `site/index.html` (r. 8); `site/js/niveau.js` (r. 31, 82, 88, 99 …); `site/dist/index.html` (r. 33); `site/js/schermen-a.js` (r. 70, 78, 84, 88 …); `site/js/app.js` (r. 72, 107); `site/js/schermen-b.js` (r. 74, 113, 119, 134 …); `site/js/kantoor.js` (r. 74, 173, 175, 189 …); `site/js/regels.js` (r. 88, 134); `site/js/indeling.js` (r. 109, 134, 144); `site/js/catalogus-rijk.js` (r. 117); `site/js/consensus.js` (r. 121); `site/js/schermen-onboarding.js` (r. 121); `site/README.md` (r. 125); `site/js/tenderinvoer.js` (r. 134); `site/bouw.py` (r. 161, 223); `site/js/sjabloon.js` (r. 167, 173, 185, 187 …); `site/js/geheugen.js` (r. 213, 253, 257, 259); `systeem/src/api.js` (r. 213); `site/js/kantoor-status.js` (r. 223, 229); `site/stijl.css` (r. 251); `site/js/schermen-archief.js` (r. 253); `site/js/vertaler.js` (r. 261); `site/js/ons-systeem.js` (r. 261); `site/tests/test_kantoor.js` (r. 272); `site/tests` (r. 278)
- `pitch/INLEVERING.md`: `contracten/casussen` (r. 6)
