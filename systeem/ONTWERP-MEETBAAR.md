# Ontwerp: van SEAL-richtlijn naar meetbare eisen per aanbesteding

Stand: 9 dec 2026, avond. Vervangt de eerdere aanname dat de inkoper één SEAL-niveau invoert.

**Spanning, eerlijk benoemd.** Octavians selectie kiest met vaste regels uit een vaste bibliotheek van 119 clausules. Dat is catalogus-eerst: precies wat het team voor ons eigen deel had afgewezen. Wat wij bouwen, gaat bronnen-eerst *per waarde*: elke ingevulde waarde komt uit een letterlijk citaat. Een clausule kiezen is dus Octavians regel; wat erin staat, moet uit de bron komen.

## 1. De echte challenge

Uit het gesprek met de opdrachtgever (9 dec, 18:24; zie `WERKSTAND.md` op de branch van PR 16):
1. **Per aanbesteding het SEAL-niveau bepalen.** SEAL bestaat nu alleen als brede richtlijn (EU Cloud Sovereignty Framework, DICTU-toetsingsinstrument). Of een oplossing eraan voldoet, kan nu pas achteraf worden gecontroleerd.
2. **De eisen per niveau zonder mazen en meetbaar maken** (ongeveer SMART). Zo staat soevereiniteit vóór publicatie toetsbaar in het bestek.

## 2. Taakverdeling met Octavian (afgeleid uit zijn documentatie)

Bronnen: `WERKSTAND.md` en `seal-formule/` (PR 16), `pitch/PITCHTEKST.md` (PR 15), `contracten/README.md`, `contracten/regels/`.

| Onderdeel | Wie | Waar | Stand op main |
|---|---|---|---|
| Niveau bepalen: profiel per soevereiniteitsdoel SOV-1..8, met per doel de vorm (minimumeis of gunningscriterium) | Octavian | `seal-formule/` (PR 16) | Niet op main. Op main is het niveau een **aanname per casus** (`contracten/regels/casussen.yaml`). |
| Clausulebibliotheek: 119 artikelen en bijlagen, met bron en motivering | Octavian | `contracten/generator/` → `contracten/regels/eisen.yaml` | Op main, wordt "zonder mazen" herschreven in PR 16 |
| Selectie met vaste regels: R-NIVEAU, R-TENDER, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE (+ R-KERN in PR 16) | Octavian | `contracten/regels/selecteer.py` | Op main |
| Wet- en rechtspraakwacht | Octavian | `wetwacht/` (PR 14) | Niet op main |
| **Elke gekozen clausule meetbaar maken voor déze aanbesteding** | **wij** | `systeem/` | Nieuw (dit ontwerp) |

Waarom dit het gat is:
- 42 van de 119 clausules bevatten open plekken als `[INVULLEN: termijn]`, `[INVULLEN: percentage]` of `[INVULLEN: uren]`. In PR 16 zijn dat er al 63.
- Een paar teksten gebruiken vage termen ("stand van de techniek", "passend", "gangbaar").
- Bijna geen clausule zegt hoe en wanneer de inkoper controleert (bewijs en bewijsmoment).

Octavian kiest dus *welke* clausules gelden en maakt ze waterdicht. Wij maken ze *meetbaar* voor één aanbesteding, met een bron bij elke waarde. Zijn bestanden gebruiken we zoals ze zijn (alleen lezen).

## 3. Stroom

1. **Invoer (inkoper):** tendersoort en scope (Octavians velden: `omvang`, `schaal`, `veldgroepen`, `datasoorten`, `voorwaarden`), een FUNC-omschrijving en, als de inkoper die heeft, eigen documenten als tekst (bijvoorbeeld een BIA of het informatiebeveiligingsbeleid).
2. **Niveauprofiel:** `profiel = { 'SOV-1': { niveau, vorm, herkomst }, … 'SOV-8': … }`.
   - Op main vullen we alle doelen met het aangenomen casusniveau. De herkomst is dan "aanname casus".
   - Zodra PR 16 op main staat, vult formule v3 het profiel.
   - De inkoper mag afwijken, maar alleen met een reden en nooit onder de wettelijke ondergrens. Elke afwijking wordt gelogd.
3. **Selectie:** Octavians `selecteer.py`, gedraaid bij het bouwen. Uitvoer: `systeem/data/selectie-<casus>.json` met de gekozen clausules en de afvallers met reden.
4. **Meetbaar maken** (`src/meetbaar.js`), per gekozen clausule:
   1. **Open plekken vinden en indelen:** `[INVULLEN: x]` (ook zonder label) en termen uit de lijst `VAGE_TERMEN`. Elke open plek krijgt eerst een **soort** (vaste regel, geen model):
      - `aanbestedingsfeit`: komt uit de invoer van de inkoper, met gewone code. Voorbeelden: ingangsdatum, looptijd en verlengingen, arrondissement, prijs en facturering, afwijking van de aansprakelijkheid. GIBIT of ARBIT en VNG- of rijksmodel volgen uit `bestuurslaag`. Ontbreekt het feit, dan blijft de plek open met "in te vullen door inkoper".
      - `profielkeuze`: komt uit het niveauprofiel, bijvoorbeeld start- en doelniveau in `groeipad-seal`.
      - `inschrijver`: blijft open met "in te vullen door inschrijver", bijvoorbeeld de tabel in bijlage D of het exitplan in bijlage F.
      - `beleidskeuze`: een keuze van de inkoper waar bronnen hooguit een voorbeeld geven, zoals het gunningsgewicht of het aantal aanbieders bij een marktconsultatie. Het systeem toont het voorbeeld met citaat, maar stelt geen waarde voor.
      - `meetwaarde`: een termijn, percentage, aantal uren of andere grootheid die een norm of eerdere aanbesteding noemt. **Alleen deze gaan door stap 2–5.**
   2. **Bronnen kiezen:** de regeltabel `MEETREGELS` (een regel van ons, geen bron) koppelt elke meetwaarde aan een **grootheid** (beschikbaarheid, hersteltijd, herstelpunt, meldtermijn incident, exittermijn, vernietigingstermijn, geheimhoudingsduur, …). De koppeling gebruikt het label en de tekst rond de open plek (bijvoorbeeld "[INVULLEN: aantal] uur na ontdekking"), **nooit het clausule-id**: Octavian hergenereert `eisen.yaml` (PR 16 heeft al 63 open plekken). Dezelfde grootheid in twee clausules (bijvoorbeeld beschikbaarheid in `beschikbaarheid`, `ict-beschikbaarheid` en `bijlage-c`) krijgt één voorstel. Per grootheid staan in de tabel de toegestane bronnen en de zoekvraag. BM25 haalt dan passages op, alleen uit die bronnen.
   3. **Waarde voorstellen:** het taalmodel stelt een waarde voor, **uitsluitend uit die passages**, met een letterlijk citaat. Staat er geen waarde in de passages, dan antwoordt het "geen waarde in de bronnen". Noemen meer bronnen een waarde, dan geeft het hoogstens drie kandidaten, elk uit een andere bron; elke kandidaat wordt apart gecontroleerd, een vaste regel (niet het model) zet ze op volgorde en de ambtenaar kiest.
   4. **Code controleert twee dingen:** (a) het citaat staat letterlijk in de bron (`vindCitaat`); (b) de waarde staat in het citaat. Voor (b) worden Nederlandse getallen en eenheden genormaliseerd: "vier uur" = "4 uur", "99,5 procent" = "99,5%" = "99.5%", "dertig dagen" = "30 dagen", "één werkdag" = "1 werkdag". Faalt (b), dan wordt het voorstel gemarkeerd en is de zekerheid laag.
   5. **Zekerheid:** een percentage volgens een vaste regel (§5), niet volgens een model.
   6. **Bewijs en bewijsmoment:** de regeltabel `BEWIJSREGELS` geeft per onderwerp het bewijsmiddel (conformiteitsverklaring, certificaat "of gelijkwaardig", auditrapport, exittest, bijlage D) en het moment (inschrijving, verificatie vóór definitieve gunning, jaarlijks tijdens de uitvoering, exit). Waar de VNG-handreiking een "Bewijs" of "Aan te leveren bij aanbesteding" noemt, komt dat citaat erbij.
   7. **SOV-koppeling:** het doel komt uit Octavians bronveld (bijvoorbeeld "SOV-3"), de vorm (minimumeis of gunningscriterium) uit het profiel.
   8. **Soort regel in het bestek** (brief §6.2), per clausule: `contractbepaling`, `knock-out-eis`, `gunningscriterium`, `uitvoeringsvoorwaarde` of `voorbereiding` (bijvoorbeeld de marktconsultatie, die niet in het bestek staat). De meeste van Octavians teksten zijn contractartikelen (113 artikelen, 6 bijlagen). Het bewijsmoment hangt van deze soort af.
5. **Dekking:** wettelijke plichten uit `wet.js` die geen gekozen clausule dekt, worden gemeld als "niet gedekt", met bron. Ze worden nooit stil weggelaten.
6. **Beoordeling:** de ambtenaar beoordeelt elke open plek: akkoord, andere waarde (met reden) of afwijzen. Een aangepaste waarde krijgt het label "aangepast door ambtenaar".
7. **PvE:** per clausule de tekst met de ingevulde waarden, plus meetmethode, bewijs, moment, SOV-doel, vorm en bronnen. Export als JSON, CSV en Markdown.

## 4. Bronnen

- **Wet en norm:** het bestaande corpus: CSF en de implementatiegids, VNG-handreiking, GIBIT, BIO2, ARVODI, ARBIT, Aanbestedingswet, Gids Proportionaliteit, AVG, Data Act, Rijkscloudbeleid en Forum Standaardisatie. **Nieuw:** het *DICTU Toetsingsinstrument Soevereiniteit Clouddiensten* v1.0.1 (openbare PDF). Dat heeft vijf dimensies met niveaus 1–5 en deels meetbare criteria. Een openbare "Soeverein-app" met criteria is niet gevonden.
- **Precedenten (eerdere aanbestedingen):**
  - Welke: Hilversum ESB, de Den Haag-stukken en de HenT-aankondigingen.
  - Leave-one-out: een aanbesteding is nooit bron voor zichzelf (`casus.uitsluitenBronnen`).
  - Een precedent alleen is nooit genoeg: de zekerheid krijgt een plafond en het label wordt "alleen precedent".
- **Documenten van de inkoper:** per sessie, met het label "document van de inkoper".
- **Nooit een bron:**
  - Octavians clausuletekst zelf (die is het onderwerp);
  - de site-sjablonen;
  - velden over SVB of ATLAS (alleen via Alkemio gedeeld).

## 5. Zekerheid (vaste regel)

| Basis van de waarde | Zekerheid |
|---|---|
| Wettekst noemt de waarde | 95% |
| Norm of handreiking noemt de waarde | 85% |
| Document van de inkoper noemt de waarde | 80% |
| Precedent in ≥ 2 andere aanbestedingen | 70% |
| Precedent in 1 andere aanbesteding | 55% |
| Citaat klopt, maar de waarde staat er niet letterlijk in | max. 30%, gemarkeerd |
| Geen bron | 0%: de ambtenaar vult in |

De pagina noemt dit "zekerheid volgens regel", niet een gekalibreerde kans.

## 6. Wie beslist

- **Vaste regel:**
  - het niveau (formule of aanname);
  - de selectie (Octavian);
  - welke bronnen per open plek (`MEETREGELS`);
  - het bewijsmoment (`BEWIJSREGELS`);
  - de zekerheid.
- **Taalmodel (GreenPT):** stelt een waarde voor uit gegeven passages, met citaat. Het beslist niets.
- **Code:** de citaat- en de waardecontrole.
- **Ambtenaar:** keurt elke waarde goed, past haar aan of wijst haar af.

## 7. Afspraak met Octavian: de open plek is een interface

`[INVULLEN: label]` in `eisen.yaml` is nu de koppeling tussen zijn bibliotheek en ons systeem. Afspraken:
- Hij houdt die schrijfwijze aan.
- Een label zegt welke grootheid er hoort (liefst met de eenheid erachter, bijvoorbeeld "[INVULLEN: aantal] uur").
- Nieuwe labels zijn welkom: wat onze tabel niet kent, toont het systeem als "onbekende open plek, in te vullen door inkoper", nooit stil.

## 8. Inperking voor donderdag 11:00

- De demo speelt de opname af. De beoordeling en het PvE draaien in de browser, met de portable core (`meetbaar.js`, `meetbaar-pve.js`).
- Bijgewerkt (9 dec, 21:00): de API bestaat toch al, maar is niet gedeployd. Eindpunten: `POST /api/meetbaar`, `GET /api/meetbaar/:id`, het oordeel per voorstel, het profiel en de PvE-export. Zie `CONTRACT.md` en, voor Octavian, `KOPPELING-SITE.md`. De site roept nog de oude stroom aan.
- Later, niet voor donderdag:
  - de site zelf laten aanroepen (Octavians PR 11);
  - het uitfaseren van `analyse.js`;
  - de contrastcasus BAG.
- De dekking is een vaste lijst uit `wet.js`.

## 9. Demo-casus (donderdag, afgespeelde opname)

- **Hoofdcasus: zaaksysteem als SaaS.**
  - Dit is de persona van de challenge. De waarden zijn zelf gekozen en zo gelabeld.
  - Aanname SEAL-3, tendersoort `ict-zaak`.
  - Octavians selectie geeft 46 clausules (`data/selectie-zaaksysteem-saas.json`, gemaakt met `scripts/bouw_selectie.py`). 22 daarvan hebben samen 36 open plekken, en 13 verwijzen naar een SOV-doel.
- **Contrast (als er tijd is): BAG Purmerend, SEAL-2.** Dit is Octavians casus, een echte TenderNed-aanbesteding.

## 10. Modules

| Bestand | Wat |
|---|---|
| `src/meetbaar.js` | Kern: open plekken, passages, voorstel, controles, zekerheid, bewijs, dekking |
| `src/meetregels.js` | `MEETREGELS` (grootheden), `SOORT_REGELS` (open plek → soort), `BEWIJSREGELS`, `VAGE_TERMEN` (alleen data + kleine helpers) |
| `scripts/bouw_selectie.py` | Draait `selecteer.py` per casus met een blok `selectie` → `data/selectie-<casus>.json` (zonder `svb`) |
| `scripts/bouw-bronnen.mjs` | DICTU-toetsingsinstrument erbij, precedenten gemarkeerd, leave-one-out |
| `src/api.js` | Eindpunten voor meetbaar maken, beoordelen per open plek en PvE |
| `scripts/neem-meetbaar-op.mjs` | Live run → opname voor de pagina |
| `ui/` | Eén pagina: gids en Proeflab samen |

Uitfaseren zodra de site-koppeling over is: de catalogus-eerst-stroom (`analyse.js` met `regels-vng.js`, `regels-sjabloon.js`, `kandidaat-passages.json`, `catalogus-vng.json`).
