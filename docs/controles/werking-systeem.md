# Controle: backend, uitlegpagina en zijsystemen tegen het idee

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)). De lokale server levert inmiddels de Proef-modules. Zie het [overzicht van open punten](../open-punten.md).

Stand: `origin/main` op `bfd68d4` (Merge PR #47), gecontroleerd op 10 dec 2026 tussen 01:35 en 02:20.
Alleen gelezen en gedraaid; niets in git gewijzigd. Generatoren en demo's draaiden in een kopie buiten de repo.

Bewijs (uitvoer, schermfoto's, scripts) staat in één map, hieronder `BEWIJS/`:
`(tijdelijke werkmap, niet in de repository)/controle-systeem-werking-bewijs/`

## Kort

- De kern werkt zoals bedoeld. Alle tests slagen, de API doet bij elke stap wat het contract zegt, elk citaat staat letterlijk in de opgeslagen bron, elke zekerheid volgt de regeltabel, Metis verandert niets en de mock is als MOCK gemerkt.
- Bij deze controle laadde de Proef niet onder `npm start` (bevinding 1). De lokale server levert de modules inmiddels via `/systeem/kern/`.
- De Proef speelt opnames af van de bibliotheek van 9 december (119 eisen, 46 gekozen). De README en de selectie staan op 141 eisen (72 en 66 gekozen). Dat verschil staat nergens op het scherm (bevinding 3).
- Drie beloftes uit het idee kloppen nu niet letterlijk: "nooit onder de wettelijke ondergrens" (de ondergrens is altijd 0), "elke ochtend" (de taak staat op handmatig en heeft op GitHub nooit gedraaid) en "het Kantoor beslist en dat komt in de database" (niets leest het besluit van de jurist).

## Onderdeel van het idee × systeem

| Onderdeel van het idee | `systeem/` API | Uitlegpagina en Proef | `contracten/` | Wetwacht en Kantoor | Bonus |
|---|---|---|---|---|---|
| Vaste regels kiezen de eisen | werkt zoals bedoeld (leest de selectie, bestanden zijn bij) | verouderd (opname op 119) | werkt zoals bedoeld; scope verandert weinig (werkt anders, bev. 10) | n.v.t. | n.v.t. |
| Elke eis een bron, elke afvaller een reden | werkt zoals bedoeld | werkt zoals bedoeld | werkt in `eisen.yaml`; de export toont de bron niet (werkt anders, bev. 11) | werkt zoals bedoeld (reden per koppeling) | n.v.t. |
| Wettelijke eis valt nooit af op scope | n.v.t. | n.v.t. | werkt zoals bedoeld | n.v.t. | n.v.t. |
| Open plek vullen met waarde en letterlijk citaat | werkt zoals bedoeld | werkt zoals bedoeld | n.v.t. | n.v.t. | n.v.t. |
| Zekerheid volgens regel per soort bron | werkt zoals bedoeld | werkt zoals bedoeld | n.v.t. | n.v.t. | n.v.t. |
| Model beslist niets, Metis is alleen een signaal | werkt zoals bedoeld | werkt zoals bedoeld | werkt zoals bedoeld (geen model) | werkt zoals bedoeld (geen model) | werkt zoals bedoeld |
| Ambtenaar: akkoord, afwijzen, andere waarde | werkt zoals bedoeld | werkt zoals bedoeld | n.v.t. | n.v.t. | n.v.t. |
| Niveau per doel aanpassen, nooit onder de ondergrens | werkt anders (ondergrens altijd 0, bev. 5) | werkt anders (idem) | n.v.t. | n.v.t. | n.v.t. |
| Leave-one-out | werkt in de kern; via de API ontbreekt het (gedocumenteerd) | niet toegepast in de opnames (bev. 7) | n.v.t. | n.v.t. | n.v.t. |
| Uitvoer als JSON, Markdown, CSV | werkt zoals bedoeld | werkt zoals bedoeld | werkt zoals bedoeld (.md en .docx) | n.v.t. | werkt zoals bedoeld |
| Eerlijkheid: mock zichtbaar, "niet gedraaid" met reden | werkt zoals bedoeld; de oude stroom noemt de mock niet in de export (bev. 12) | werkt zoals bedoeld | n.v.t. | werkt zoals bedoeld | werkt zoals bedoeld (voorbeelden heten verzonnen) |
| Alle weergaven van de routekaart | n.v.t. | werkt live en met `npm run ui`; **kapot** onder `npm start` (bev. 1); API-test **kapot** onder `npm run ui` (bev. 2) | n.v.t. | n.v.t. | n.v.t. |
| Wetwacht stelt voor, jurist beslist, keten controleerbaar | n.v.t. | n.v.t. | n.v.t. | werkt zoals bedoeld | n.v.t. |
| "Elke ochtend" | n.v.t. | n.v.t. | n.v.t. | werkt anders (alleen handmatig, bev. 8) | n.v.t. |
| Besluit van het Kantoor komt in de database | ontbreekt | n.v.t. | ontbreekt (bev. 9) | ontbreekt (overlay wordt nergens gelezen) | n.v.t. |
| Status van het Kantoor op de site | n.v.t. | n.v.t. | n.v.t. | werkt, met demogegevens (bev. 9) | n.v.t. |
| Gegenereerde bestanden zijn bij | werkt zoals bedoeld | verouderd (opnames) | sjablonen en `eisen.yaml` bij; `README.md` verouderd | `koppeltabel.yaml` verouderd (bev. 13) | volwassenheid-uitvoer verouderd; levensvatbaarheid bij |
| Bonus ergens op aangesloten | n.v.t. | n.v.t. | n.v.t. | n.v.t. | levensvatbaarheid: regels staan in de site-bijlagen; volwassenheid: nergens |

---

## A. Raakt de demo van 11:00 of de inlevering van 14:00

### 1. KAPOT: de Proef laadt niet onder `npm start`

De eerdere audit klopt. In de gedeployde versie en onder `npm run ui` werkt het wel.

- Gedaan: `node src/node/server.js --mock --poort 8796`, daarna `curl`:
  `systeem/proef/proef.js 200`, `systeem/kern/meetbaar.js 404`.
- In Chrome op `http://127.0.0.1:8796/systeem/#proef/zaaksysteem-saas/kaarten`: "De Proef kon niet worden geladen. Failed to fetch dynamically imported module". Schermfoto: `BEWIJS/foto/npmstart-1280-proef.png`. Uitvoer: `BEWIJS/uit/overig-AB.txt`.
- Oorzaak: `systeem/ui/proef/proef.js:7` importeert `../kern/meetbaar.js`. `systeem/src/node/server.js:27-30` serveert alleen `/systeem/` uit `ui/` en `/` uit `sites/wizard/`; de map `kern/` bestaat niet op schijf.
- Gedeployd: `scripts/bouw-worker.mjs` kopieert `src/` naar `dist-site/systeem/kern/` (lokaal gebouwd en nagekeken, 22 bestanden). Live geeft `HEAD /systeem/kern/meetbaar.js` 200 `text/javascript`.
- De foutmelding op het scherm wijst de verkeerde kant op ("open de pagina via een webserver, niet als bestand").
- `systeem/CONTRACT.md:345` noemt `npm start` als de lokale manier.
- Betekenis: wie de demo lokaal volgens het contract start, staat met een lege Proef. De overige weergaven werken onder `npm start` wel.
- Kleinste herstel: demo op de live-URL of met `npm run ui` (0 minuten). Echt herstel: in `server.js` een derde regel voor `/systeem/kern/` naar `src/`, met het filter `isKernBestand` uit `scripts/kern.mjs`, plus een test (15 tot 20 minuten).

### 2. KAPOT (klein): de API-testpagina werkt niet onder `npm run ui`

- Gedaan: Chrome op `http://127.0.0.1:8797/test/`. De pagina blijft op "Status laden…" staan en geeft een dialoogvenster: `Unexpected token 'N', "Niet gevonden" is not valid JSON`. Schermfoto: `BEWIJS/foto/apitest-ui-1280.png`. Uitvoer: `BEWIJS/uit/overig-CD.txt`.
- Oorzaak: `ui/test/index.html:100` leest elk antwoord als JSON; `serveer-ui.mjs` heeft geen `/api/`.
- Het startscherm en de zijbalk linken naar deze pagina.
- Gevolg samen met bevinding 1: er is geen enkel lokaal commando waarmee alles werkt. `npm run ui`: Proef goed, API-test kapot. `npm start`: API-test goed, Proef kapot.
- Op de mockserver werkt de pagina wel: vijf casussen, analyseren, correct, incorrect, aanpassen, opnieuw analyseren en vier exports (`BEWIJS/foto/apitest-mock-1280.png`).
- Kleinste herstel: bevinding 1 herstellen, dan is `npm start` het ene commando. Daarnaast een nette melding als de API ontbreekt (10 minuten).

### 3. VEROUDERD: de Proef toont de bibliotheek van 9 december, de rest staat op 141

- Gedaan: opname vergeleken met `systeem/data/selectie-*.json` en met een verse run van `scripts/bouw_selectie.py` in een kopie.

  | | Opname in de Proef | Selectie nu |
  |---|---|---|
  | Zaaksysteem | 46 gekozen, 73 afgevallen, bibliotheek 119 | 72 gekozen, 69 afgevallen, bibliotheek 141 |
  | BAG Purmerend | 46 gekozen, 73 afgevallen, bibliotheek 119 | 66 gekozen, 75 afgevallen, bibliotheek 141 |
  | Clausuleteksten in de opname die sindsdien zijn herschreven | 40 van 46 (zaak), 42 van 46 (BAG) | |

- De selectiebestanden zelf zijn bij: een verse run geeft geen verschil.
- Het staat eerlijk in `systeem/ONTWERP-MEETBAAR.md` §7a, maar niet op het scherm. De Proef zegt alleen "46 van 119 gekozen".
- Betekenis: de `README.md` belooft voor BAG 66 tegen 75 op 141 eisen, de Proef toont 46 tegen 73 op 119. Een jurylid dat beide opent, ziet twee waarheden. Het PvE in de demo bevat oude clauseteksten.
- Kleinste herstel: één zin bij "Over deze opname" en bij de rij Selectie: opname van 9 december op 119 eisen, de huidige bibliotheek heeft er 141 (15 minuten). Echt herstel: nieuwe live-opnames op 141 en de testpinnen omzetten (1 tot 2 uur, kost AI-aanroepen; zie ook bevinding 4).

### 4. WIJKT AF: op de bibliotheek van 141 is bijna de helft van de open plekken onbekend

- Gedaan: `POST /api/meetbaar` op de mockserver met de huidige selectie.
  Zaaksysteem: 87 open plekken, waarvan 40 `onbekend`. BAG: 80, waarvan 38. In de opnames (119) was dat 0 en 3.
- Het aantal grootheden is gelijk gebleven (14 en 13). De herschreven teksten hebben nieuwe open plekken gekregen die de regeltabel niet kent.
- In het PvE staat dan `[onbekende open plek, in te vullen door inkoper: aantal, voorstel 30]`. Dat is eerlijk en gedocumenteerd, maar het systeem maakt van de huidige eisenset dus ongeveer de helft meetbaar.
- Betekenis: laat in de demo de opnames zien, niet een verse run via de API. Noem het cijfer als iemand ernaar vraagt.
- Herstel: nieuwe grootheden in `MEETREGELS` (uren, niet voor 14:00).

### 5. WIJKT AF: "nooit onder de wettelijke ondergrens" beschermt nu niets

- Gedaan via de API: `POST /api/meetbaar/:id/profiel` met `{"doel":"SOV-3","niveau":0,"reden":"test"}` op een casus van SEAL-3 geeft HTTP 200. Hetzelfde in de Proef in de browser (`BEWIJS/foto/int-zaaksysteem-saas-3-profiel.png`).
- Oorzaak: `systeem/src/meetbaar.js:125-138`. Zonder meegegeven ondergrens is die 0, en de API kan er geen meegeven. De weigering `onder_ondergrens` (`meetbaar.js:165`) bestaat, maar is alleen in de eenheidstests te bereiken.
- Het scherm zegt het wel eerlijk: "ondergrens: 0 (geen wettelijke ondergrens per doel in de bronnen; 0 aangehouden)".
- Twee dingen die erbij horen:
  - Een profielwijziging verandert geen eis. De log zegt "niet-gedraaid: Octavians selectie is niet opnieuw gedraaid". Het profiel is nu een aantekening.
  - De open plekken `startniveau` en `doelniveau` in `groeipad-seal` blijven "in te vullen door inkoper", terwijl het ontwerp zegt dat ze uit het profiel komen.
- Wat wel werkt: reden verplicht, niveau 0 tot 4, onbekend doel geweigerd, geschiedenis en log.
- Betekenis: zeg in de pitch niet dat het systeem een verlaging onder de ondergrens tegenhoudt.
- Herstel: de zin in de pitch aanpassen (0 minuten). PR 42 haalt een eis- en streefniveau uit de matrix K×D; daarmee kan de ondergrens gevuld worden (niet nagekeken of die PR dat al doet).

### 6. WIJKT AF: waarden in de opnames die niet bij de clausule passen

Wat klopt: 13 van 13 citaten uit het corpus staan letterlijk in `data/corpus.json`, de 7 en 2 overige staan letterlijk in de opgenomen passages van het inkopersdocument en de toetsvraag. Elke zekerheid komt overeen met de regeltabel (`BEWIJS/uit/opname-zaak.txt`, `opname-bag.txt`).

Wat opvalt:

- **Hoofdcasus: 7 van de 12 waarden komen uit een document dat het team zelf schreef.** De "Business impact analyse zaaksysteem" is een voorbeelddocument. De vaste volgorde (`meetbaar.js:43`) zet een inkopersdocument boven wet en norm. Het staat erbij als "voorbeelddocument, door het team opgesteld", maar de demo laat dus vooral zien dat het systeem terugvindt wat wij erin stopten. BAG Purmerend is de sterkere casus: daar komen de waarden uit GIBIT, AVG en Data Act.
- **De zwakste drie waarden:**
  1. *Meldtermijn beveiligingsincident: "72 uur" uit AVG art. 33* (BAG: bovenste waarde, 95%, Metis 0,775, geen vlag). Artikel 33 lid 1 is de termijn van de verwerkingsverantwoordelijke richting de toezichthouder. De clausule regelt wanneer de leverancier de gemeente inlicht. Meldt de leverancier na 72 uur, dan is de termijn van de gemeente al om. Niets waarschuwt de ambtenaar.
  2. *Overgangsperiode bij sancties: "zeven maanden" uit Data Act art. 25 lid 4* (beide casussen, 95%). Dat is de maximale alternatieve overstapperiode als overstappen technisch niet eerder kan. De clausule vraagt een minimum bij sancties. Metis vlagt hem wel (0,341).
  3. *Storingsdienst: "werkdagen tussen 09.00-17.00 uur" uit GIBIT art. 10.6* (85%). De clausule gaat over een storingsdienst buiten de helpdesktijden. Metis vlagt hem (0,206 en 0,49).
  - Zelfde soort: *exporttermijn "30 dagen" uit Data Act art. 25 lid 2* (BAG: bovenaan, 95%, Metis 0,689, geen vlag).
- Betekenis: 95% "zekerheid volgens regel" staat bij waarden die inhoudelijk niet passen. De pagina legt uit dat de regel alleen de bronsterkte meet, maar een jurist in de jury herkent de 72 uur direct.
- Kleinste herstel: gebruik storingsdienst in de demo als voorbeeld van wat Metis vangt, en noem de 72 uur zelf als voorbeeld van wat de ambtenaar moet vangen (0 minuten). Een regel in het tabblad "Eerlijkheid" erbij (15 minuten). De opname zelf aanpassen kan niet zonder nieuwe AI-run.

### 7. WIJKT AF: leave-one-out is gebouwd, maar nergens te zien

- De code sluit bronnen uit (`meetbaar.js:505-523`) en drie testbestanden dekken het.
- In beide democasussen is `uitsluitenBronnen` leeg: van BAG Purmerend zit geen eigen document in het corpus, en het zaaksysteem is geen echte aanbesteding. Dat staat eerlijk in de casusbestanden.
- Via de API kan het niet: `uitsluitenBronnen` meegeven geeft 400 `onbekend_veld` (gedocumenteerd in `CONTRACT.md`).
- Het ontwerp noemt de HenT-aankondigingen als precedent; die zitten niet in het corpus (18 bronnen, vier aanbestedingsstukken: Hilversum en drie Haagse).
- Betekenis: zeg "het mechanisme zit erin", niet "het is toegepast".
- Herstel: niets voor 14:00. Later een meetbaar-casus op Hilversum ESB, dan is het zichtbaar.

### 8. WIJKT AF: "elke ochtend" is niet waar

- `.github/workflows/wetwacht.yml:3-6`: alleen `workflow_dispatch`, met de opmerking "Geen dagelijkse schedule: alleen handmatig starten (besluit Octavian, 9 dec 2026)".
- Er is geen branch `wetwacht/dagelijks` op origin en geen map `wetwacht/data/` op main. `gh run list --workflow wetwacht.yml` gaf niets terug.
- `WORKFLOW.md:51`, `wetwacht/README.md:3` en `wetwacht/ONTWERP.md:44` zeggen nog "elke dag" en "06:00".
- Technisch werkt het wel. In een kopie gedraaid: `python -m wetwacht dagelijks --sinds 2026-12-01` gaf 59 signalen, 40 voorstellen en 0 bronnen die niet draaiden (`BEWIJS/uit/wetwacht-dagelijks.txt`).
- Bewaakt worden vijf Nederlandse wetten, het Staatsblad en twee rechtsgebieden. EU-recht (AVG, NIS2, Data Act) staat onder "later". 60 van de 141 eisen hebben geen koppeling aan een wet.
- Kleinste herstel: in de pitch "kan elke ochtend, staat nu op handmatig" (0 minuten). Of de cron-regel terugzetten en één keer handmatig starten zodat er echte gegevens staan (10 minuten; beslissing van Octavian).

### 9. ONTBREEKT: het besluit van het Kantoor bereikt de eisenset niet

- De keten zelf werkt (in een kopie doorlopen): wachtrij van 15, AI als rol geweigerd, onbekende rol geweigerd, `wijzig` zonder tekst geweigerd, goedkeuren zonder actie geweigerd, dubbel beoordelen geweigerd, overnemen van een onbekende versie geweigerd, hashketen in orde, geknoei in regel 1 ontdekt.
- Het gat: een goedkeuring schrijft `wetwacht/data/regelset-wijzigingen.yaml`. Alleen Wetwacht zelf leest dat bestand. `selecteer.py`, `exporteer.py`, de site en `systeem/` lezen alleen `eisen.yaml`.
- De status op de site (`sites/wizard/js/kantoor-status.js`) is gegenereerd uit de demofixtures, met een verzonnen jurist. In het bestand zelf staat geen demo-markering. Of de site het als demo toont, heb ik niet nagekeken (deel van een andere controleur).
- Terugkoppeling van de site naar het Kantoor is een JSON-bestand dat iemand met de hand aan `python -m wetwacht terugkoppeling` geeft.
- `python -m wetwacht controleer` op main zegt "Keten in orde (0 besluiten)": er valt niets te controleren, de demoketen staat in `wetwacht/demo/data`.
- PR 39 voegde een route voor besluiten toe aan het prototype (zie deel C). Het Kantoor is nu een concept. Zie [de workflow](../workflow/README.md#het-kantoor-concept).

---

## B. Raakt de inlevering minder direct

### 10. WIJKT AF: scope verandert de set nauwelijks

- Gedaan: `selecteer.py` over 29.100 combinaties van niveau, 96 tendersoorten, scope, datasoort en omvang.
- Wat klopt: gekozen plus afgevallen is altijd 141, geen gekozen eis zonder bron, geen afvaller zonder reden, en geen wettelijk-altijd-eis valt af op scope, omvang, datasoort of voorwaarde.
- Wat opvalt:
  - Zelfde niveau (2) en zelfde tendersoort: SaaS 66 eisen, advies 64, standaardsoftware zonder toegang 64. Scope scheelt twee eisen.
  - `R-DATASOORT` en `R-VOORWAARDE` lieten in geen enkele combinatie iets afvallen. Twee eisen hebben een datasoort; een voorwaarde "nee" telt alleen met motivering.
  - BAG en GGD Hollands Noorden (beide SEAL-2): 60 eisen gedeeld, 6 alleen BAG, 2 alleen GGD. Zij hebben ook een andere tendersoort, dus een deel van het verschil komt daar vandaan.
- Betekenis: "zelfde niveau, andere scope, andere set" is waar, maar dun. Niveau en tendersoort doen het werk.
- Herstel: niets voor 14:00; noem de getallen zoals ze zijn.

### 11. WIJKT AF: de export toont per eis geen bron en geen eistekst

- Gedaan: de commando's uit de `README.md`. Aantallen kloppen: 66/75, 62/79, 73/68, 79/62. De vrije variant geeft 68 gekozen, 73 afgevallen. `.md` en `.docx` openen (`BEWIJS/export/`).
- De tabel heeft de kolommen Id, Eis, Vorm, Verband, Let op, Wettelijk altijd, Reden. De bron staat alleen in `eisen.yaml`.
- 141 van 141 eisen hebben een bron. Bij 11 eisen bestaat die alleen uit eigen teamdocumenten (redteam): `antiomzeiling`, `telemetrie`, `bewijs`, `logboek`, `toegang`, `conflict-van-recht`, `meldplichten`, `opschortingsmiddel`, `kettingbeding`, `sancties`, `overdracht`.
- Betekenis: jurycriterium M2 vraagt herleidbaarheid naar een openbare bron. De export laat die niet zien.
- Herstel: kolom Bron in de export en de casussen opnieuw genereren (20 tot 30 minuten met tests).

### 12. Kleine afwijkingen

- `exporteer.py`: een onbekende tendersoort wordt stil aanvaard (53 gekozen), een onbekende casus geeft een `KeyError` met traceback, en `--uit x.pdf` schrijft Markdown in een .pdf. De kop zegt "Gegenereerd door `regels/maak_casussen.py`".
- `levensvatbaarheid/beoordeel.py`: een lege snapshot geeft een `KeyError` (`beoordeel.py:33`) in plaats van "onbekend".
- Meetbaar: `door` is vrije tekst. "goedgekeurd door ChatGPT (AI)" komt zo in het PvE. Wetwacht weigert de rol AI, maar aanvaardt de naam "ChatGPT" met rol jurist.
- Oude stroom (`/api/analyses`) met de mock: de export noemt de mock niet; alleen de details zeggen "Model: mock".
- Tests zijn niet schoon: `pytest wetwacht` herschrijft drie bestanden in `wetwacht/demo/` (alleen tijdstempels en hashes).
- Proef op 390 px, tabblad "Wat verschilt": de naam van de grootheid loopt onder het label door (`BEWIJS/foto/ui-390-_proef_zaaksysteem-saas_verschil.png`).
- De API noemt de bibliotheek van 141 nog "peildatum 2026-12-09".

### 13. VEROUDERD: gecommitte bestanden die achterlopen

| Bestand | Wat ik zag | Herstel |
|---|---|---|
| `wetwacht/koppeltabel.yaml` | 74 eisen, vers gebouwd 81. Zeven ontbreken: `begrippen`, `bewijs`, `conflict-van-recht`, `kettingbeding`, `logboek`, `meldplichten`, `telemetrie` | `python3 -m wetwacht.koppeltabel` (2 minuten) |
| `contracten/volwassenheid/uitvoer/*` | zes bestanden wijzigen; er staat nog "50 eisen gekozen, 69 afgevallen" | `python3 koppel.py` (2 minuten) |
| `contracten/README.md` | "119 eisen" en casusaantallen 46, 50, 21 | 10 minuten |
| `wetwacht/README.md:18` | zin breekt af op "Alleen de "; verwijst naar `data/` die niet bestaat | 5 minuten |
| `pitch/AANBEVELINGEN.md:31` | "levensvatbaarheid: niet gebouwd", terwijl de map bestaat | 2 minuten |
| zes `.pyc`-bestanden | staan in git op `origin/main`; de opruimcommits `7dd221f` en `da29ecd` staan alleen op lokale branches | die branch mergen (5 minuten) |

Wel bij: `contracten/regels/eisen.yaml`, `sjabloon-teksten.js`, `tendersoorten.js`, alle 120 Word- en Excelbestanden (op inhoud vergeleken), `contracten/casussen/*.md`, `systeem/data/selectie-*.json`, `clausules.json` en de voorbeelden van levensvatbaarheid.

### 14. Bonusonderdelen

- **`levensvatbaarheid/`: OK.** De drie voorbeelden geven de drie uitkomsten, het rapport is byte-gelijk aan het gecommitte, 12 tests slagen. Aangesloten: `sites/wizard/tools/maak_bijlagen.mjs` leest `regels.json` voor de bijlagen op de site. `beoordeel.py` zelf wordt nergens aangeroepen.
- **`contracten/volwassenheid/`: werkt, uitvoer verouderd, nergens aangesloten.** `koppel.py` draait en doet wat de README zegt. Niets buiten de eigen map verwijst ernaar.

---

<a id="c-de-twee-open-branches"></a>

## C. De twee branches vóór de samenvoeging

| | PR 42 `t3/seal-level-requirements` | PR 39 `claude/project-thread-c4x8p2` |
|---|---|---|
| Stand | 59 commits voor, 6 achter; één conflict (`systeem/ui/proef/proef.css`) | concept; 1 commit voor, 30 achter; één conflict (`sites/wizard/bouw.py`) |
| Vult dit gat in het idee | het niveau komt uit de matrix K×D in plaats van uit een aanname; SEAL-eisen per doel; nieuw eindpunt `GET /api/meetbaar/:id/seal-eisen`; tabblad in de Proef | het Kantoor naar de database: `goedkeuring.yaml` met status per eis, `eisen-kantoor.yaml` dat `selecteer.py` meeleest, Kantoor-backend in `server.js`, de site leest besluiten |
| Lost van mijn bevindingen op | mogelijk 5 (eis- en streefniveau uit de matrix); niet nagekeken of de ondergrens wordt gevuld | 9 (grotendeels), 13 (koppeltabel opnieuw gebouwd) |
| Lost niet op | 1, 2, 3, 4, 6 (raakt `server.js`, de opnames en de regeltabel niet) | 8: EU-bronnen komen alleen als configuratie ("geen netwerk nodig"), de planning blijft handmatig |

De tests van deze branches heb ik niet gedraaid.

---

## D. Wat werkt zoals bedoeld (OK)

- **Tests.** `node --test`: 457 van 457. `pytest` over de vier mappen: 88 geslaagd. `redteam/controle_mazen.py`: 5 van 5, op 141 eisen.
- **API in mock-modus**, elke stap met `curl` (`BEWIJS/api/`):
  - status, aanmaken (201, `mock: true` met uitleg), ophalen gelijk aan het antwoord op aanmaken;
  - akkoord, afwijzen en andere waarde, ook een alternatief kiezen; reden verplicht waar het contract dat zegt;
  - Metis in drie stappen (40, 80, 110 van 110), daarna doet een extra aanroep niets;
  - voor en na Metis vergeleken: waarden, zekerheden, alternatieven, clausuleteksten, selectie, profiel en volgorde zijn gelijk;
  - drie exports met de mockregel in de tekst en `-mock` in de bestandsnaam; geen SVB- of ATLAS-veld;
  - ruim dertig soorten foute invoer geven een nette 400, 404 of 413 met Nederlandse melding;
  - zonder sleutel: 503 `geen_provider`, geen stille terugval op de mock.
- **Citaten.** Mockrun: 29 van 29 letterlijk in het corpus, onafhankelijk nageteld (`BEWIJS/api/citaatcheck.mjs`).
- **Model beslist niets.** In de log van de opname: taalmodel 14 keer, alleen `voorstel`; Metis alleen `kans`, `clausule`, `afvaller`; niveau, selectie, indeling, zekerheid en volgorde staan op `regel` of `code`. Het model kiest wel welke zin per bron de kandidaat wordt en of een bron een waarde heeft; code controleert daarna alleen of het citaat letterlijk klopt.
- **Uitlegpagina.** Vijftien weergaven op 1280 px en vijf op 390 px, geen consolefout, geen mislukt verzoek (`BEWIJS/uit/weergaven-ui.txt`, 20 schermfoto's in `BEWIJS/foto/`).
- **Proef, beide casussen, in de browser**: voorstel openen, akkoord, andere waarde (zonder reden geweigerd), afwijzen, volgorde op Metis, profiel aanpassen, PvE, drie downloads, vergelijking, zes tabbladen onder Meer, oordelen blijven na herladen (`BEWIJS/uit/proef-interactie.txt`).
- **Prototype bronnen-eerst**: laadt, beide runs wisselen, geen fout; `lab/` verwijst door.
- **Live**: `GET /api/status` geeft 200, AI beschikbaar, 18 bronnen, 2907 passages.
- **Generator**: 120 bestanden, inhoud gelijk aan wat gecommit is.

---

## E. Wat ik niet kon of mocht testen

- De live API voorbij `/api/status`: geen analyse, geen oordeel, geen Metis. Dus ook niet de Worker met D1, de grens van 50 subverzoeken en gelijktijdige wijzigingen.
- Echte aanroepen van GreenPT en Metis. Alles over modelgedrag komt uit de opnames van 9 december.
- Welke commit live staat. De status past bij de huidige gegevens, meer weet ik niet.
- De API-testpagina op de live-URL (elke klik kost daar geld).
- Word-bestanden zijn met `python-docx` gelezen, niet in Word geopend.
- De kwaliteit van de 40 voorstellen uit de echte Wetwacht-run: alleen de aantallen bekeken.
- `gh run list` gaf niets terug; dat kan ook aan de aanmelding liggen.
- De tests van PR 42 en PR 39.
- `sites/wizard/` (andere controleur), behalve waar Wetwacht erin schrijft.
- Of bewijs en bewijsmoment per clausule inhoudelijk kloppen: de velden zijn gevuld, de inhoud is niet nagelopen.

## Opgeruimd

Geen processen meer op 8796, 8797, 8798 of de Chrome-poorten. `git status` in de werkmap: schoon, op `origin/main` (`bfd68d4`). `systeem/dist-site`, `data/casussen.json` en `data/sessies` zijn weer weg.
