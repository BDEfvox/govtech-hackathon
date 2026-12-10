# Open punten voor demo en inlevering

Stand 10 december 2026, `b5789ef` op `main` `a02e740`. De oorspronkelijke controles waren op `bfd68d4`. Sinds PR 83 gebruiken de pitch en inzending alleen [de actieve demo](../sites/README.md). De wizard, de eenvoudige site en de schermen op de kern zijn niet actief.

## 1. In het kort

- **Pitch en inzending.** De demo toont het zaaksysteem Den Haag met eis SEAL-3, streef SEAL-4 en 72 eisen. In de eerste selectie vallen 69 eisen af. Daarvan passen er 31 pas op een hoger niveau of zijn ze vervangen door een strengere variant. De overige 38 horen bij een andere soort inkoop. Zie [de jurytoets](JURYTOETS.md).
- **Niveau.** De eigen matrix K × D versie 2 heeft vloer SEAL-2 en vervangt formule v3. De K/D-correcties voor de kern zitten nog niet in de tabellen van de demo en wizard. Zie §3.
- **Het Kantoor.** De eigenaar besloot op 10 december dat het een concept blijft en niet wordt gebouwd. De demo toont het als [Voorstel voor het Kantoor](../sites/demo/js/eisenrapport.js). Het genoemde bestand met voorbeelddata, `sites/demo/js/kantoor-voorbeeld.js`, staat niet op deze stand. De [werkbank](../sites/schermen/werkbank/), `kern/kantoor.js`, `systeem/src/kantoor.js` en `sites/wizard/js/kantoor.js` zijn prototypes van het concept. Wetwacht start [bewust handmatig](../.github/workflows/wetwacht.yml).
- **Live.** De Worker draait volgens de werkstand van 10 december nog code van 9 december (`632b87a`). Live gedrag is **niet nagegaan**.

## 2. Open en opgeloste punten bij de niet-actieve varianten

| Bevinding | Waar | Status |
|---|---|---|
| Proef-module gaf 404 onder `npm start`. | `systeem/src/node/server.js` | **opgelost (3decff2)**. De server bedient `/systeem/kern/`. |
| API-test onder `npm run ui` kan geen status laden. | `systeem/scripts/serveer-ui.mjs`, `systeem/ui/test/index.html` | **nog open**. De losse UI-server biedt geen `/api/status`. De API zit in `npm start`. |
| Proef-opnames gebruikten 119 eisen. De huidige bibliotheek telt 141. De oude controle vond ook waarden die niet bij de clausule pasten. | `systeem/ui/proef/` | Huidige opnames en waarden **niet nagegaan**. Zie [de oorspronkelijke controle](controles/werking-systeem.md#a-raakt-de-demo-van-1100-of-de-inlevering-van-1400). |
| Een toegevoegde eis blokkeert downloads zolang die niet is goedgekeurd. | `sites/wizard/js/kantoor.js:84` | **nog open**. Wizard niet actief, Kantoor is een concept. Geen werk gepland. |
| Het voorstel toont `v.redenen`. Een lager niveau kiezen via `kies()` wordt geweigerd. | `sites/wizard/js/schermen-b.js:352`, `sites/wizard/js/niveau.js` | **nog open**. Wizard niet actief, Kantoor is een concept. Geen werk gepland. |
| Wizard selecteert apart voor scherm en Word. | `sites/wizard/js/niveau.js`, `sites/wizard/js/sjabloon.js` | **nog open**. Aantallen uit [de oude schermcontrole](controles/werking-site.md) zijn **niet nagegaan**. |
| De eenvoudige site heeft bij de gegevenssoorten een keuze voor levensgevaar. ‘Onbekend’ als gegevenssoort voor D4 ontbreekt. | `sites/wizard/js/eenvoudig.js` | **nog open**. Bij organisatievragen bestaat ‘Weet niet’ wel. Definitief is geblokkeerd bij onbekende antwoorden. **Opgelost (ca11519)** voor die vragen. |
| Bron per eis en afvallers met reden ontbreken op de eenvoudige site. | `sites/wizard/js/eenvoudig.js` | **opgelost (71d458d)**. |
| ‘Naar het Kantoor sturen’ downloadt een bestand. | `sites/wizard/js/eenvoudig.js:633` | **nog open**. Wordt aangepakt in tak `t3/verouderde-documenten-en-matrix`. |
| ‘Ons systeem’ kan terugvallen op de live API via `GEHOSTE_BASIS`. | `sites/wizard/js/ons-systeem.js:12` | **nog open**. Live Worker op `632b87a` volgens de werkstand. Live gedrag **niet nagegaan**. |
| Mobiele matrixtabel op de eenvoudige site. | `sites/wizard/eenvoudig.css` | **niet nagegaan**. Zie [de oude schermcontrole](controles/werking-site.md). |
| De ondergrens per doel is standaard 0. De meetbaar-API laat `uitsluitenBronnen` niet toe. | `systeem/src/meetbaar.js:141`, `systeem/src/meetbaar-invoer.js:145` | **nog open**. De ondergrens in het profiel per doel staat los van de vloer SEAL-2 van de matrix. |
| Wetwacht wordt handmatig gestart. | `.github/workflows/wetwacht.yml:4` | Bewust besluit. De workflow heeft alleen `workflow_dispatch`. |
| De scenariomeetlat voor de eenvoudige site loopt vast op `root.addEventListener`. | `kern/test/scenarios/koppelstukken/oud-site.mjs`, `toets.sh` | **nog open**. Met `--systeem oud-site-eenvoudig` meldt de meetlat 74 keer ‘FOUT IN DE MEETLAT’. `toets.sh` draait de scenario’s alleen met `--systeem kern`. Wordt aangepakt in tak `t3/verouderde-documenten-en-matrix`. |

## 3. K en D: waarden die fout zijn

Eis en streef staan als `2/2`. De tabellen hieronder komen uit de controles op `bfd68d4`. Correcties staan inmiddels in [`kern/gegevens/correcties.yaml`](../kern/gegevens/correcties.yaml). Ze staan nog niet in `seal-formule/kd-per-soort.yaml` of de `matrix-regels.js` van de demo en wizard. Die tabellen wachten op Octavian. De verzwaring bij `fys-woz`, D4 bij burgerzaken en meldkamer en K4 bij `rijk-uitkeringen` blijven open voor een besluit van de eigenaar. De [107-rijentabel](controles/tabel-107.md) bewaart de onderbouwing per voorstel.

### Fout met gevolg voor het niveau

| Soort | Nu → voorstel | Eis/streef | Reden en bron |
|---|---|---|---|
| `vei-crisis`, `ws-scada` | K3 → K4 (kritiek en formeel) | 3/3 → 3/4 bij huidige D2 | **nog open** — meldkamer 112 is eigen K4-anker en vitaal volgens NCTV. SCADA bestuurt hetzelfde vitale waterproces als `rijk-rws-ot`. Bij D3 is streef 4 al bereikt. [K §FOUT 1–2](controles/k-per-tendersoort.md#de-vier-fout-gevallen) |
| `fys-woz` | K2 blijft, verzwaring uit → aan, vervangband 2 → 3 | 2/2 → 3/3 bij D2. Bij D3 geeft de combinatie met band 3 een 3/4. | **besluit van de eigenaar nodig**. De eigen bronhouderregel geldt voor WOZ-beheer. Taxatie zonder beheer is een grensgeval. [K §FOUT 4](controles/k-per-tendersoort.md#de-vier-fout-gevallen) |
| `ict-zaak`, `rijk-onderwijs` | D2 → D3 | 2/2 → 3/4 | **nog open** — BSN in bulk in de zaaksysteemfamilie; BSN en studieschuld bij DUO. [D §3](controles/d-per-gegevenssoort.md#3-fout-per-tendersoort-met-gevolg-voor-het-niveau-13) |
| `soc-leerlingenvervoer`, `soc-wmo-vervoer`, `fys-woz`, `ws-belasting`, `rijk-statistiek` | D2 → D3 | 2/2 → 3/3 | **nog open** — beperking of Wmo-indicatie, BSN en gegevens over financiën bij belastingen, gezondheid en recidive in onderzoeksdata. [D §3](controles/d-per-gegevenssoort.md#3-fout-per-tendersoort-met-gevolg-voor-het-niveau-13) |
| `ict-burgerzaken`, `ict-m365`, `ict-iam`, `ict-integratie`, `vei-crisis`, `ws-scada` | D2 → D3 | 3/3 → 3/4 | **nog open** — BRP/biometrie, bijzondere HR-gegevens, inlog en sleutels, BSN/Suwinet, medische en politiegegevens of gegevens over vitale besturing. [D §3](controles/d-per-gegevenssoort.md#3-fout-per-tendersoort-met-gevolg-voor-het-niveau-13) |
| Financieel/inlog, bestuurlijk geheim en beveiligingsinformatie | Bij `ict-saas` kunnen deze nu op D2 blijven → D3 via D-FIN, V1/V2/V7 en V4 | daar 2/2 → 3/4 | **nog open** — `matrix.js` gebruikt voor de site geen V-vragen. Voeg gegevenskeuzes toe, na afbakening van D-FIN. [D §2.3](controles/d-per-gegevenssoort.md#23-ontbrekende-soorten-zes-d-regels-zijn-in-de-site-niet-te-bereiken-fout) |
| Gegevens uitlekken met levensgevaar, of ‘Nog onbekend’ | Wizard mist levensgevaar (geheim adres kan D3 worden) en slaat onbekend over → D4 met melding bij twijfel | bij levensgevaar 3/4 → 4/4 voor `ict-saas` bij D3; bij onbekend D2 → D4 geeft 2/2 → 4/4 bij `ict-zaak` | **nog open** — `niveau.js` kan klasse 4 alleen uit staatsgeheim halen. Besluit over D4 en twijfel in §4. [D §2.3, §7.2](controles/d-per-gegevenssoort.md#72-bevindingen) |
| Openbare adressen en uitgevinkte gegevens | Wizard telt openbaar adres als koppelsleutel D3 → openbaar houden. Eenvoudige site laat BSN uitvinken, D3 → D2, zonder afwijking → reden en Kantoor bij daling. | BAG-wizard 3/4 → 2/2 bij verwijderen adreskolommen. Zaaksysteem daalt nu 3/4 → 2/2. | **nog open** — `niveau.js` telt koppelsleutels mee; `eenvoudig.js` rekent direct opnieuw. De D-patch dicht dit laatste alleen voor de verhoogde soorten. [D §7.2, punten 5 en 7](controles/d-per-gegevenssoort.md#72-bevindingen), [Casussen §5](controles/matrix-gelijk-in-alle-systemen.md#5-casussen-tegen-de-documenten) |

### Fout zonder gevolg

| Soort | Nu → voorstel | Eis/streef | Reden en bron |
|---|---|---|---|
| `rijk-uitkeringen` | K3 → K4 (kritiek, b5), of anker en familie naar K3 | blijft 3/4 | **nog open** — tabel botst met eigen uitkeringsanker. **Besluit van de eigenaar nodig** over betaalmoment of batch als maatstaf. [K §FOUT 3](controles/k-per-tendersoort.md#de-vier-fout-gevallen) |
| `ict-soc`, `rijk-logius`, `rijk-rws-ot` | D2 → D3 | blijft 3/3, 3/4, 3/4 | **nog open** — logging met inloggegevens, DigiD met BSN/inlog en vitale besturing (V4). [D §4](controles/d-per-gegevenssoort.md#4-fout-per-tendersoort-zonder-gevolg-voor-het-niveau-10) |
| `fys-onderhoud-openbare-ruimte`, `fys-verlichting`, `fys-groen`, `fac-schoonmaak`, `fac-catering`, `fac-inrichting`, `inh-projectbureau` | D1 → D2 | blijft 2/2 | **nog open** — gegevens van melders (V5), namen, contractgegevens of interne planning. Alleen de uitleg verandert. [D §4](controles/d-per-gegevenssoort.md#4-fout-per-tendersoort-zonder-gevolg-voor-het-niveau-10) |
| Dertien afgeleide soorten met ‘tot een week’ | b2/K1 → b3/K2, of herijk de tekst | vast niveau blijft gelijk. Bij `ict-dms` met extra D3 stijgt streef 3 → 4. | **nog open** — vertaling `b = tijd + 1` schuift de band op. Beide rapporten noemen alle soorten. [K §De 47 afgeleide soorten](controles/k-per-tendersoort.md#de-47-afgeleide-soorten), [Model §7](controles/matrix-model.md) |

### Twijfel: besluit van de eigenaar

| Keuze | Nu → mogelijkheid, met gevolg | Reden en bron |
|---|---|---|
| K bij SOC, riolering en DUO | `ict-soc` K3 → K2 bij D2 (3/3 → 2/2). `fys-riolering` K2 → K3 (2/2 → 3/3). `rijk-onderwijs` K2 → K3 bij D2 (2/2 → 3/3), bij D3 blijft 3/4. | Beheer of kern, rioolwerk of gemaal, onderwijsregistratie of betaling. [K §De veertien TWIJFEL-gevallen](controles/k-per-tendersoort.md#de-veertien-twijfel-gevallen) |
| Overige K-twijfels | `ict-iam` K3 → K4 geeft bij D2 3/3 → 3/4. `ict-dms`, `prov-ov`, `vei-evenementen` K1 → K2, bij vaste D blijft 2/2. `soc-wmo`, `soc-jeugd`, `soc-beschermd` en `ws-keringen` K2 → K3. Bij Wmo, jeugd en keringen blijft 3/4. Bij beschermd wonen blijft 3/3 als alleen b wijzigt, of volgt 3/4 als ook de band van 2 naar 3 gaat. De tabel en tekst in het K-rapport verschillen daar. `inh-salaris` K3 → K2 of `rijk-pdirekt` K2 → K3, beide blijven 3/4. `ict-burgerzaken` blijft K3 bij formeel aanwijzen. | Erfregel, ankers, vergelijkbare soorten en verschil tussen een voorziening en het proces dat zij draagt. Zie het rapport voor alle gevolgen, inclusief afwijkende aannames over vervangband. [K §De veertien TWIJFEL-gevallen](controles/k-per-tendersoort.md#de-veertien-twijfel-gevallen) |
| Veertien D-twijfels | D2 → D3, 3/3 → 3/4 bij `ict-iaas`, `ict-datacenter`, `rijk-douane`, `ws-peilbeheer`. D2 → D3, 2/2 → 3/3 bij `ict-dms`, `ict-pentest`, `soc-inburgering`, `soc-kinderopvang`, `fys-parkeren`, `inh-accountant`. `inh-juridisch` D3 → D2 (3/3 → 2/2). `soc-beschermd`, `rijk-justitie`, `rijk-vreemdelingen` D3 → D4 (3/3 of 3/4 → 4/4). | Toegang bij hosting, inhoud van dossiers, exportcontrole, vitale besturing, omvang van BSN-verwerking en gevaar bij uitlekken. Exacte onderbouwing per rij in [D §5](controles/d-per-gegevenssoort.md#5-twijfel-per-tendersoort-14-en-de-d4-vragen) en de [107-rijentabel](controles/tabel-107.md). |
| D4 bij burgerzaken, crisis, DigiD en IAM | `ict-burgerzaken`, `vei-crisis`, `rijk-logius`, `ict-iam` D2 → D4 als zwaarste functie maatgevend is (3/3 of 3/4 → 4/4). | **besluit van de eigenaar nodig** voor D4 bij burgerzaken en meldkamer. Afgeschermde adressen en vitale sleutels spelen mee. De familietabel gebruikt D4 bij burgerzaken en meldkamer, D3 bij DigiD/IAM. [D §5, D4](controles/d-per-gegevenssoort.md#d4-voor-burgerzaken-meldkamer-en-digid-twijfel-hoort-bij-drie-fout-regels) |
| Gegevensklassen op het scherm | Identificatienummer D3 bij ieder BSN → D2 tot en met 1.000 personen volgens de toetsregel (bij K1 3/3 → 2/2). `wettelijk` D2 houden voor gewone gevallen, D3 voor passend fiscaal, inlog- of beveiligingsgegeven. Kinderen en locatie nu doorgaans D2, oude combinaties kunnen hogere labels tonen. Dep.V kan in de eenvoudige site D4 krijgen waar de formule D3 zegt. | Bepaal de grenzen voor financieel/inlog, rubricering en combinaties. Gewone accounts of facturen zouden anders hele categorieën naar D3 brengen. [D §§2.2–2.3, 7.2, 8](controles/d-per-gegevenssoort.md), [Model §11](controles/matrix-model.md) |

## 4. Het model

| Punt | Wat er nu gebeurt en wat de tekst zegt | Status en voorstel |
|---|---|---|
| Soortentabel en familietabel | Zaaksysteem 2/2 tegenover 3/4, burgerzaken 3/3 tegenover 4/4, WOZ 2/2 tegenover 3/4, crisis/meldkamer 3/3 tegenover 4/4. M365 en IAM krijgen in de familie D3 en streef 4. SOC heeft in de soortentabel D2 (3/3) en in de familie D3 (3/4, andere vervangband). De afleiding uit v3 verliest BSN in bulk en financiële of inloggegevens. | **nog open**. De correcties staan in de kern. De soortentabellen van de demo en wizard wachten nog. Zie §3. [Model §§1, 7](controles/matrix-model.md), [K §Onderlinge consistentie](controles/k-per-tendersoort.md#onderlinge-consistentie), [D §6](controles/d-per-gegevenssoort.md#6-de-mechanische-afleiding-voor-de-47-soorten) |
| ‘Weet ik niet’ | §0 zegt hoogste waarde plus melding. Ontbrekend B-antwoord wordt stil overgeslagen, vier D-kenmerken krijgen standaard nee of 0, onbekende vervangtijd rekent als band 4 zonder twijfel, leeg ATLAS/integriteit verhogen niets, onbekende tendersoort geeft K4/D2 en alle V-antwoorden nee geeft D2. Omgekeerd geeft elk expliciet onbekend V-antwoord D4, ook waar het toetsantwoord vaststaat (3.009 van 6.561 gevallen). De toelichting op de classificatietoets zegt dat onbekend niet in een getal mag worden omgezet. | **nog open** — `matrix.py`, `matrix-k-d.yaml` en de site-invoer houden dit gedrag. **Besluit van de eigenaar nodig** over een voorlopige bovengrens per vraag en wanneer printen mag. [Model §3, §6a](controles/matrix-model.md), [D §7.2](controles/d-per-gegevenssoort.md#72-bevindingen) |
| Formeel kritiek en ontbrekende tendersoorten | De tekst zegt minstens K3. Korte vervangtijd levert in Python en JS toch K1 of K2. Geen huidige formele soort heeft zo’n korte band. De site mist aparte soorten voor gemeentelijke uitkeringsadministratie, politie, back-up/herstel en zaaksysteem sociaal domein. Een datacenter erft de K van het gedragen proces niet. | **nog open** — de begrenzing staat nog na de ondergrens. Zet de ondergrens als laatste of leg voorrang vast. Bepaal de reikwijdte van ‘formeel’ op procesniveau en voeg ontbrekende soorten toe. [Model §4, §13](controles/matrix-model.md), [K §Begrenzingen en §Opmerkingen](controles/k-per-tendersoort.md#begrenzingen-per-geval-terecht) |
| D4 en de vloer van 2 | De hele D4-kolom geeft 4/4, terwijl de modeltekst zegt dat geen aanbieder aantoonbaar 4 haalt. K4 zonder D4 geeft 3/4. D1 en D2 geven dezelfde eis en streef bij gelijke overige invoer. Vloer 2 geldt ook voor schoonmaak, catering en een licentiereseller. | **besluit van de eigenaar nodig** — harde 4 met route naar eigen beheer of overheidsdatacenter, of onderscheid staatsgeheim (4/4) en levensgevaar (3/4 met profiel C voor het onderdeel). Beslis over scope zonder digitale dienst of gegevens. De Commissie paste vloer 2 toe in haar eigen aanbesteding. [Model §§2, 8–9, 14](controles/matrix-model.md) |
| Basisregistraties en betekenis van D | BAG en WOZ krijgen geen verzwaring. De tekst vraagt één niveau erbij tot maximaal 3. De site telt één BSN als D3, de toetsfunctie pas boven 1.000. V7 geeft D3 ondanks ‘hoogste bescherming’. Vitale sleutels staan als D4-voorbeeld, maar V4 en D-FIN geven D3. De tekst noemt 108 datasoorten, de site gebruikt zeven klassen. | **besluit van de eigenaar nodig** — bepaal bronhouderschap en gegevensgrenzen. **Nog open** in `MATRIX-K-D.md`, `kd-per-soort.yaml` en `matrix-k-d.yaml`. [Model §6i–l, §§10–11, 14](controles/matrix-model.md), [D §2](controles/d-per-gegevenssoort.md#2-d-per-gegevenssoort) |
| Workflow en modeltekst | De workflow noemt nu matrix v2 en vloer SEAL-2. | **opgelost (79d1a89)** voor de workflowtekst. Of de kern een vindplaats eist bij een wettelijk minimum is **niet nagegaan**. [Workflow](workflow/README.md#stappen) |
| Ankers en beheer van regels | B1/B2 gebruiken ‘maand’, de toets gebruikt andere termijnen per vraag. B7 herstel binnen 24 uur kan K2 heten (‘een week’). Band 4 kan juist verhogen. ‘Kritiek’ zonder formele aanwijzing kan K1 worden. De site gebruikt één b voor B3/B4/B7. Enkele D-waarden, voorwaarden en K4-streef staan vast in de code. | **nog open** — trek uitleg en toets gelijk en lees regelwaarden uit YAML. **Besluit van de eigenaar nodig** over waarschuwing of ondergrens bij tegenstrijdige kritiek. [Model §§5–7, 12–13](controles/matrix-model.md), [K §De 47 afgeleide soorten](controles/k-per-tendersoort.md#de-47-afgeleide-soorten) |
| Testdekking en oude formule | De wizard valt niet meer terug op v3. | **opgelost (1654fed)** voor de terugval. Of de tests de celwaarden en de versheid van de gegenereerde matrix onafhankelijk bewaken, is **niet nagegaan**. [Oude controle](controles/matrix-gelijk-in-alle-systemen.md) |
| Eén getal en verschillende invoer | Het systeem heeft een matrixport in `systeem/src/matrix-kd.js`. De Proef kan het niveauprofiel uit casusgegevens afleiden. | **opgelost (f6e04d0)** voor de matrixport. Een casus kan nog een vast niveau gebruiken. De wettelijke ondergrens per doel blijft standaard 0. |

## 5. Casussen in de demo en het Python-systeem

De demotest controleert het niveau en aantal gekozen eisen. De Python-generator gebruikt zijn eigen casusinvoer. Zie [de demotest](../sites/demo/tests/test_voorbeelden.js) en [de gegenereerde casussen](../README.md).

| Casus | Actieve demo | Gegenereerde Python-casus | Open punt |
|---|---|---|---|
| BAG Purmerend | SEAL-2, 68 eisen (`ict-saas`) | SEAL-2, 66 eisen | De oude controle zag dat de wizard openbare adressen als koppelsleutel telt. De actuele wizarduitkomst is **niet nagegaan**. |
| GGD Hollands Noorden | SEAL-2, 62 eisen (`ict-werkplek`) | SEAL-2, 62 eisen | De wizard gebruikt nog `ict-m365` in `sites/wizard/js/casussen.js:85`. Wordt aangepakt in tak `t3/verouderde-documenten-en-matrix`. |
| HenT Amsterdam | SEAL-3, 71 eisen (`ict-datacenter`) | SEAL-3, 73 eisen | In `systeem/casussen/amsterdam-hent.json` staat nog `seal2`. Wordt aangepakt in tak `t3/verouderde-documenten-en-matrix`. |
| GGD forensische geneeskunde | SEAL-3, 63 eisen (`soc-ggd`) | SEAL-3, 79 eisen | De aantallen horen bij twee verschillende systemen. |
| Zaaksysteem Den Haag | K2 × D3, eis SEAL-3, streef SEAL-4, 72 eisen (`ict-zaak`) | | D2 in de soortentabel blijft open. Zie §3. |
| Kaartviewer open data | Ondergrens SEAL-2 | | **opgelost (b5789ef, d2dd4be)**. De matrix geeft de ondergrens. In tak `t3/verouderde-documenten-en-matrix` noemt de [juryvraag](../pitch/VRAGEN-JURY.md) nu SEAL-2. |

De [matrixverdeling](../seal-formule/verdeling-matrix.md) gebruikt dezelfde code als de demo. Van 7.815 IT-tenders vraagt de matrix bij 75,6% SEAL-2, bij 24,3% SEAL-3 en bij 0,1% SEAL-4. De zes harde eisen op SEAL-4 vallen bij defensie en inlichtingen, alle met D4. De telling geeft 61 tenders (0,8%) met streefniveau 4. Daar zitten die zes harde eisen bij. Bij de overige 55 geldt eis 3 met extra punten voor niveau 4. De cijfers zijn een ondergrens, omdat de berekening geen kolomkoppen gebruikt. Per soort, zonder weging, is de eis SEAL-2 bij 58, SEAL-3 bij 44 en SEAL-4 bij 5 van de 107 soorten.

## 6. Werking: waar site en systeem afwijken van het bedoelde proces

| Stap uit de [workflow](workflow/README.md#stappen) | Wat werkt | Afwijking en status |
|---|---|---|
| 1. Productvraag | De twee startpagina’s staan in `sites/wizard/`. | **opgelost (332d76a, 6c03b79)**. ‘Ik weet het niveau al’ en de lichte route zijn verwijderd uit de wizard. |
| 2. Tender beschrijven | 107 soorten, tekst en Word/PDF op eenvoudige site, kolomkoppen in wizard. | **nog open** — wizard bewaart richtlijnen als vrije tekst zonder invloed op eisen. Automatische herkenning kan anders uitpakken (§5). [Site §B3, E](controles/werking-site.md), [Casussen §4](controles/matrix-gelijk-in-alle-systemen.md#4-welke-weg-neemt-de-site-echt) |
| 3. Richtlijnen, D en K | K uit vaste tabel, D uit tabel plus gegevens. Eenvoudige site waarschuwt op enkele richtlijntrefwoorden. | **nog open** — wizard gebruikt vijf gegevensklassen, geen aparte keuze BSN of levensgevaar. Scherm en archief tonen oude SEAL-labels per groep. Onboardingconsensus wordt niet gelezen door het voorstel. Uitvinken kan D verlagen zonder reden (§3). [Site §B1–4, C](controles/werking-site.md) |
| 4. Matrix → SEAL | Beide sites rekenen K×D met vloer 2. | **nog open** — ‘weet ik niet’, jargon en lager kiezen (§2). Kern van de Proef rekent met een aanname per casus. [Site §A2–5](controles/werking-site.md), [Casussen §1](controles/matrix-gelijk-in-alle-systemen.md#1-uitputtende-vergelijking-ok) |
| 5. SMART-eisen | Vaste selectie met redenen. Het systeem vult open plekken met broncitaten. Metis geeft signalen. | **opgelost (71d458d)** voor bronnen en afvallers op de eenvoudige site. Daar staat ook een status per eis sinds `ca11519`. |
| 6. Sjabloon | Beide pagina’s exporteren. De Proef biedt Markdown, CSV en JSON. | **opgelost (01d307a)** voor Word op de eenvoudige site. Die schrijft een echte `.docx`. De aparte selectie voor Word in de wizard blijft open. Zie §2. |
| 7. Aanpassen met reden | Beide pagina’s vragen een reden. Wettelijke eisen zijn niet weg te halen. | **opgelost (bd6a13e, 47460a8)** voor de knop ‘Download geleerde aanpassingen’ en aftekenen in de wizard. De demo heeft de downloadknop nog. Blokkeren na toevoegen blijft open in de wizard. Zie §2. |
| 8. Naar het Kantoor | De eenvoudige site leest besluitenbestanden. `systeem/src/kantoor.js` bevat de routes `/kantoor/*`. | **opgelost (ca11519)** voor teruglezen van besluiten in het prototype. Kantoor is een concept en het prototype is niet actief. Wetwacht blijft handmatig. |
| 9. Printen/definitief | De eenvoudige site kan een concept printen. | **opgelost (ca11519)** voor definitief bij onbekende antwoorden. Zie §2 voor de ontbrekende keuze bij gegevenssoorten. |

| Overige werking en bestanden | Status en bewijs |
|---|---|
| Koppeltabel Wetwacht, uitvoer volwassenheid, contract-README | **opgelost (040958d, 29c9a39)** — volgens de eerdere controle in een tijdelijke kopie produceerde `python3 -m wetwacht.koppeltabel` dezelfde tabel met 81 eisen. `python3 contracten/volwassenheid/koppel.py` produceerde alle zes bestanden bytegelijk (BAG 66, HenT 73, GGD HN 62). `contracten/README.md` vermeldt 141 en de vier casusaantallen 66, 73, 62 en 79. Volwassenheidsuitvoer blijft zelfstandig. [Systeem §B13–14](controles/werking-systeem.md#b-raakt-de-inlevering-minder-direct) |
| Verouderde README’s, bytecode, tests die bestanden wijzigen en oude analyse-API | **opgelost (040958d, 3b43291)** — afgebroken zin en verwijzing naar `data/` zijn in `wetwacht/README.md` hersteld. `sites/wizard/README.md` geeft de testloper en `ambtenaar.html` laadt `documentinvoer.js`. `git ls-files '*.pyc'` is leeg. Wetwacht-demotests gebruiken `tmp_path` volgens de testcode. `/api/analyses` geeft lokaal 404 omdat de oude stroom is verwijderd. De API-testpagina en site gebruiken `/api/meetbaar`. [Systeem §B12–13](controles/werking-systeem.md#b-raakt-de-inlevering-minder-direct), [Site §F](controles/werking-site.md#f-kleine-punten) |
| Meetbaar maken en aanpassen per doel | **nog open** — beide `uitsluitenBronnen`-lijsten in de opnames zijn leeg en de API laat dit veld niet toe. Aanpassen van het profiel draait de selectie niet opnieuw. In de mock van het zaaksysteem blijven start- en doelniveau bij `groeipad-seal` leeg. Een naam die naar AI verwijst wordt door Wetwacht voor bekende patronen geweigerd, maar de meetbaar-API accepteerde ‘ChatGPT (AI)’ als invuller. Het exacte aaneengeschreven ‘ChatGPT’ valt ook buiten de woordgrenzen in de Wetwacht-regex. `systeem/data/clausules.json` noemt nog peildatum 9 december. [Systeem §A5, A7, B12](controles/werking-systeem.md) |
| Export en levensvatbaarheid | **nog open** — `exporteer.py` accepteert onbekende tendersoort, onbekende casus geeft `KeyError`, `.pdf` krijgt Markdown en kop noemt `maak_casussen.py`. `levensvatbaarheid/beoordeel.py` verwacht velden die bij een lege snapshot ontbreken. Regels voor sitebijlagen zijn aangesloten, beoordelaar zelf is zelfstandig. `pitch/AANBEVELINGEN.md:29` zegt nog ‘niet gebouwd’. [Systeem §B12–14](controles/werking-systeem.md#b-raakt-de-inlevering-minder-direct) |
| Kleine schermpunten | **nog open** volgens de code — eenvoudige site wist direct, heeft geen stapgeschiedenis, verklaart lege invoer of ontbrekende reden beperkt en de bestandskeuze zit achter een label voor een verborgen veld (rapport: 5, 30, 10, 15 en 10 min voor de vijf punten). Wizard zet het paneel en losse downloads in uitklapbare delen. Mobiele Proef-vergelijking, precieze tabvolgorde en favicon-404 **niet nagegaan**, geen nieuwe browsercontrole. [Site §F](controles/werking-site.md#f-kleine-punten), [Systeem §B12](controles/werking-systeem.md#b-raakt-de-inlevering-minder-direct) |

## 7. Samengevoegde pull requests

PR 39, 40 en 42 zijn op 10 december om 08:47 op main gekomen via PR 74 (`8dddd91`).

| PR | Stand |
|---|---|
| [PR 39](https://github.com/BDEfvox/govtech-hackathon/pull/39) | **opgelost (a7ce888)**. De eenvoudige site kan besluiten teruglezen. De routes voor het Kantoor horen bij het niet-actieve prototype. |
| [PR 40](https://github.com/BDEfvox/govtech-hackathon/pull/40) | **opgelost (bdd5de2, 71d458d)**. Het rapport toont bron en afvallers. De eenvoudige site schrijft echte Word-bestanden. |
| [PR 42](https://github.com/BDEfvox/govtech-hackathon/pull/42) | **opgelost (0918055, f6e04d0)**. Het systeem heeft de matrix met eis en streefniveau. |

Ook samengevoegd zijn PR 50 (`280e729`), PR 53, 54 en 55 (via PR 74), PR 56 (`5c46e7e`), PR 76 (`29c9a39`) en PR 83 (`a02e740`).

## 8. Niet gecontroleerd

| Rapport | Grenzen van de controle |
|---|---|
| [K §Bronnen](controles/k-per-tendersoort.md#bronnen-en-wat-ik-niet-kon-nagaan) | Nederlandse NCTV-pagina, individuele schriftelijke aanwijzingen als vitale aanbieder, primaire wettekst Cyberbeveiligingswet, materiaal op Alkemio, D en matrixcellen. |
| [D §10](controles/d-per-gegevenssoort.md#10-wat-ik-niet-kon-controleren) | Feitelijke gegevens per tender, juridische houdbaarheid en AP-bron, alle 2.370 catalogusitems afzonderlijk, K, browser en volledige tekstherkenning, besloten documenten en EU-raamwerkteksten per gegevenssoort. |
| [Model §Wat ik niet kon controleren](controles/matrix-model.md#wat-ik-niet-kon-controleren) | Besloten DACC-matrix en -bibliotheek, K en D per soort buiten de vertaalregels, site- en PR 42-tests door deze controleur, ATLAS-uitvoering, primaire wetteksten, SVB-handreiking over maatregelen en bewijs en drie checklists. |
| [Casussen §Wat ik niet kon draaien of nakijken](controles/matrix-gelijk-in-alle-systemen.md#wat-ik-niet-kon-draaien-of-nakijken) | Nieuwe verdeling over 7.815 tenders, volledige PR 42-tests, browser, v3-rapport buiten de voorbeeldtabel, inhoudelijke juistheid K en D. |
| [Site §G](controles/werking-site.md#g-wat-ik-niet-kon-of-mocht-testen) | Live analyse en hostingversie, Word en echte printer, andere browsers en schermlezer, ‘Anders’ tot resultaat, onboarding indienen, meerdere beoordelaars, archief in-/uitvoer, slepen op tekstvak, beide zijbranches draaien, inhoudelijke K/D en teksten. |
| [Systeem §E](controles/werking-systeem.md#e-wat-ik-niet-kon-of-mocht-testen) | Live na status inclusief Worker/D1 en gelijktijdigheid, echte GreenPT en Metis, live commit en live API-test, openen in Word, kwaliteit van 40 Wetwacht-voorstellen, GitHub-runhistorie (lege lijst kan door aanmelding komen), PR 39/42-tests door deze controleur, site buiten de Wetwacht-aansluiting, inhoud van bewijs en bewijsmoment. |

De beperkingen in de tabel horen bij de oude controles. Daar staan ook de oude casusuitkomsten voor vrije tekst en vaste niveau-aannames. Die zijn op deze stand **niet nagegaan**. [Casuscontrole](controles/matrix-gelijk-in-alle-systemen.md) De huidige verdeling is wel nagerekend met de demo. Browsergedrag, live gedrag en juridische juistheid zijn **niet nagegaan**. Zie §2 voor de opnames en mobiele tabel.

## 9. Overgenomen uit de oude werkstand

| Punt | Status en bron |
|---|---|
| Onafhankelijke toetsing van de formule en teksten door inkoopdeskundige of jurist, inclusief verificatie van wetsartikelen in nieuwe teksten | **nog open** — de repository duidt de inzending als ongetoetst concept. [README](../README.md), [Model §Wat ik niet kon controleren](controles/matrix-model.md#wat-ik-niet-kon-controleren), [D §10](controles/d-per-gegevenssoort.md#10-wat-ik-niet-kon-controleren) |
| Contractmazen | **nog open** volgens het statusoverzicht (9 open vermeldingen, waaronder dubbeltellingen). [Redteam §Open, met voorstel](../redteam/STATUS-mazen-contracten.md#open-met-voorstel) |
| Gaten in formule v3 | **opgelost (1654fed)** voor de terugval op v3. De matrix vervangt v3. Het oude redteamoverzicht is historisch. Welke punten ook voor de matrix gelden is **niet nagegaan**. [Redteamoverzicht](../redteam/STATUS-gaten-formule.md) |
| Site rekende nog niet met de matrix en de nieuwe bibliotheek | **opgelost (b5789ef)** voor de actuele telling met dezelfde rekenregels als de demo. De demo gebruikt K × D en de bibliotheek telt 141 eisen. Zie §2 voor de oude Proef-opnames. |
