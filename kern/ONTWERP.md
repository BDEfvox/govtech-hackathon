# Ontwerp van de kern

Eén domeinkern, bedoeld voor alle schermen en de API. Nu gebruiken de API in `systeem/`, de tests en `voorbeeld.html` hem; de demo (`sites/demo/`) niet. Pure JavaScript (ES-modules), nul afhankelijkheden, geen `node:`-imports, geen klok, schijf of netwerk. Eén dossier (één JSON-vorm) draagt een tender van de eerste vraag tot het printbare contract. Concept, opgesteld met hulp van AI; geen juridisch advies.

Lees in deze volgorde: `typen.js` (de vormen), `index.js` (het oppervlak), dit bestand (de regels). `test/oppervlak.test.js` loopt het hele pad door. `WERKPAKKETTEN.md` beschrijft hoe de kern in zes pakketten is gebouwd; de integratie is op 10 december 2026 gedaan (§9).

## 1. Opbouw

Elke module heeft één verantwoordelijkheid en krijgt de gegevensbundel als eerste argument. Alleen `index.js` kent de standaardbundel en bindt die. Modules roepen elkaar alleen aan zoals de tabel zegt; er zijn geen kringen. Het Kantoor is een concept en niet gebouwd: `kantoor.js` is een niet-actief prototype ervan, en waar dit document "het Kantoor" zegt, gaat het over dat prototype.

| Module | Verantwoordelijkheid | Voert uit (uit `index.js`) | Roept aan |
|---|---|---|---|
| `index.js` | Het oppervlak. Bindt de bundel aan de modules. Bevat geen regels. | alles (doorgeefluik) | alle modules |
| `fout.js` | `KernFout` met vaste `code` | | |
| `gegevens/bundel.js` | Gegenereerd: `export const BUNDEL` | | |
| `naslag.js` | Keuzelijsten voor schermen, uitleg van vaktermen, de ruwe bibliotheek; voorstellen uit vrije tekst met trefwoorden | `naslag`, `stelVoor` | |
| `verschil.js` | Het verschil tussen twee standen van een dossier (vergelijkt alleen, rekent niets uit) | `verschil` | |
| `niveau.js` | Matrix K × D: K, D, eis, streef, stappen, meldingen | `bepaalNiveau` | `naslag.js` (alleen `stelVoor`, voor de melding "richtlijn botst") |
| `eisen.js` | Selectieregels: elke eis gekozen of afgevallen, met regel en reden; open plekken herkennen | `kiesEisen` | |
| `dossier.js` | Het dossier in zichzelf kloppend houden: invoer, wijzigingen, herberekenen, logboek, opslaan en laden | `beginDossier`, `wijzigInvoer`, `pasWijzigingToe`, `bewaar`, `laad` | `niveau.js`, `eisen.js`, `poort.js` |
| `poort.js` | De poort "mag definitief" | `magDefinitief`, `maakDefinitief` | |
| `kantoor.js` | De wachtrij, het besluit, de laag over de bibliotheek, besluiten terug in het dossier | `stuurNaarKantoor`, `besluitKantoor`, `verwerkBesluiten`, `voorbeeldKantoor` | `dossier.js` (`herbereken`) |
| `meetbaar.js`, `meetregels.js`, `bronnen.js` | Open plekken vullen uit bronnen: zoeken, letterlijk citaat controleren, zekerheid per soort bron | `maakMeetbaar`, `beoordeelPlek` | `poort.js` |
| `document.js` | Van dossier naar `Document`, met de tellingen | `maakDocument` | |
| `export/markdown.js`, `csv.js`, `html.js`, `docx.js` | Van `Document` naar een bestand | `exporteer` | |

Buiten de kern (de schil): `bouw_bundel.py` (maakt de bundel), `bundel.mjs` (maakt `dist/kern.js`), de API in `systeem/` (`systeem/src/dossier-api.js`) en pagina's zoals `voorbeeld.html`. De schil levert tijd (`Door.wanneer`), opslag en het taalmodel; de kern vraagt er nooit zelf om.

**Kernregel: één functie rekent het dossier uit.** `herbereken(bundel, reken, dossier)` in `dossier.js` is de enige plek waar niveau en eisen worden gezet: `bepaalNiveau(invoer)` → wijzigingen van het niveau toepassen → `kiesEisen(invoer, geldend, bibliotheekstand)` → wijzigingen van eisen toepassen → oordelen over open plekken en "ligt bij het Kantoor" meenemen van de vorige stand → `magDefinitief`. Elke functie die niveau of eisen verandert, eindigt daar. Daardoor kan een dossier niet half bijgewerkt zijn. `maakMeetbaar` en `beoordeelPlek` veranderen alleen open plekken en rekenen de poort zelf opnieuw uit met `magDefinitief`.

## 2. De gegevensbundel

De bronbestanden blijven de YAML- en tekstbestanden die er zijn. `kern/bouw_bundel.py` (aangeroepen door `bouw.py` in de hoofdmap) leest ze en schrijft `kern/gegevens/bundel.js` (`export const BUNDEL = {…}`, de bundel op één regel). Het bestand wordt gecommit; `bouw.py --controleer` faalt als het niet bij is. Er is geen `bundel.json` meer: niemand las het.

| Sleutel in `BUNDEL` | Bron | Vorm |
|---|---|---|
| `versie` | berekend | `'JJJJ-MM-DD.' + eerste 8 tekens van de sha256 over de rest`; komt in elk dossier |
| `bronbestanden` | berekend | `[{pad, sha256}]` van alles wat is gelezen |
| `matrix` | `seal-formule/matrix-k-d.yaml` | de YAML één op één (cellen, vloer, K-regels, D-regels, streefregels); zelfde vorm als `CS.matrixRegels` nu, zonder `soorten` en zonder `atlas_vloer` |
| `soorten` | `seal-formule/kd-per-soort.yaml` + naam en groep uit `contracten/generator/bron/` | per id: `{naam, groep, stap0, formeel, b, vervangtijd_band, verzwaring, d, onderbouwing}`. **De enige tabel voor K en D.** |
| `gegevenssoorten` | `d_per_gegevenssoort` uit `kd-per-soort.yaml` + `kern/gegevens/gegevenssoorten.yaml` (nieuw: naam, voorbeeld, trefwoorden) | `[{id, naam, voorbeeld, d, trefwoorden}]`, oplopend in d |
| `eisen` | `contracten/regels/eisen.yaml` | de YAML één op één (zelfde vorm als `CS.selectieregels.eisen`), **zonder `svb`** en zonder de velden die geen module leest (`motivering`, `verband`, `status`; scheelt 150 kB). De open plekken herkent de kern zelf (`eisen.js` met `meetregels.js`) |
| `selectie` | `contracten/regels/selectie.yaml` | de YAML één op één (zelfde vorm als `CS.selectieregels.selectie`) |
| `herkenning` | `kern/gegevens/herkenning.yaml` (nieuw, overgenomen uit herkenning.js en eenvoudig.js van de oude wizard, verwijderd op 10 december 2026) | `{soorten: {id: [trefwoorden]}, botsingen: [{trefwoorden, tekst}]}` |
| `voorbeelden` | `kern/gegevens/koppelingen.yaml` (`demo_voorbeelden`: `zaaksysteem`, `bag`) en `contracten/regels/casussen.yaml` (de vier casussen) | `[{id, titel, invoer: Invoer}]`; elk antwoord uitdrukkelijk 'ja' of 'nee'; een casus met twee tendersoorten krijgt `extraTendersoorten` |
| `teksten` | `kern/gegevens/teksten.yaml` (nieuw, uit matrix.js en eenvoudig.js van de oude wizard) | gewone-taalnamen van K, D en niveau; de vragen bij voorwaarden |
| `correcties` | `kern/gegevens/correcties.yaml` (nieuw) | `[{pad, was, wordt, reden, bevinding}]`: zie hieronder |

Wat er niet in gaat: SVB- en ATLAS-velden (`svb`, `svbMaatregelen`, `atlas`; `systeem/INTERN.md` regel 4), `applicatiefamilies.yaml` (alleen ter controle, zie §4), formule v3, het bronnencorpus (3 MB; wordt ingespoten, §3).

**Correcties.** De controlerapporten noemen waarden in de YAML die fout zijn (bijvoorbeeld `ict-zaak` D2 waar de eigen regel D3 zegt). Bouwers mogen de YAML niet wijzigen. Daarom past `bouw_bundel.py` de regels uit `correcties.yaml` toe en zet ze zichtbaar in de bundel. Elke correctie noemt de bevinding. Past `was` niet meer op de bron, dan faalt de bouw (de bron is intussen hersteld: haal de correctie weg). Begin met de twee patches in `docs/controles/voorstel-d-fout-*.patch`.

## 3. Draaien in browser, Node en Worker

| Waar | Hoe de kern wordt geladen | Opslag | Taalmodel |
|---|---|---|---|
| Pagina in de browser, ook `file://` | `<script src="<pad naar>/kern/dist/kern.js">` zet `globalThis.Kern` (voorbeeld: `voorbeeld.html`) | de pagina: `localStorage.setItem(sleutel, Kern.bewaar(dossier))`, of een bestand downloaden | niet, of via de API |
| Node (API, tests, scenario's) | `import * as Kern from '../kern/index.js'` | `systeem/src/node/opslag-bestand.js` bewaart de tekst van `bewaar` | de API bouwt `middelen.signalen` uit `systeem/src/ai/` |
| Cloudflare Worker | dezelfde import; `wrangler` bundelt | `systeem/src/worker/opslag-d1.js` | idem |

- **`dist/kern.js`** is één gewoon script (geen module), gemaakt door `node kern/bundel.mjs` en gecommit. De bundelaar is ongeveer 90 regels zonder afhankelijkheden en begrijpt alleen wat in de kop van `bundel.mjs` staat (benoemde imports en exports, geen `export default`, geen kringen). Houd je daaraan in elke module.
- De ingang van de bundel is `index.js`; `dist/kern.js` is ongeveer 570 kB (de gegevensbundel is daarvan 390 kB).
- **Opslag** zit niet in de kern. `bewaar` geeft tekst, `laad` leest tekst en rekent niets opnieuw uit. De stand van het Kantoor is een tweede JSON-object (`Kantoor`) dat de schil op dezelfde manier bewaart (`JSON.stringify`).
- **Het taalmodel** komt alleen binnen als de functie `middelen.signalen` van `maakMeetbaar`. Wat het teruggeeft wordt opgeschoond tot `Signaal` en belandt in `Eis.signalen`; geen ander veld kan erdoor veranderen. Ontbreekt of faalt het, dan staat `niet-gedraaid` met de reden in het logboek. Er is geen sleutel en er komt er geen: de kern en alle tests werken zonder.
- **Tijd**: de aanroeper geeft `wanneer` mee. Daardoor geven scenario's elke keer exact dezelfde uitvoer.

## 4. Ontwerpregels per bevinding uit `docs/controles/`

Afkortingen: S = `werking-site.md`, Y = `werking-systeem.md`, M = `matrix-model.md`, G = `matrix-gelijk-in-alle-systemen.md`, K = `k-per-tendersoort.md`, D = `d-per-gegevenssoort.md`.

| Bevinding | Regel in de kern | Hoe een test het bewaakt |
|---|---|---|
| M1, D0, G4: twee tabellen (`kd-per-soort` en `applicatiefamilies`) geven dezelfde applicatie een ander niveau | **Eén tabel**: de kern leest K en D alleen uit `BUNDEL.soorten`. `applicatiefamilies.yaml` gaat de bundel niet in; `bouw_bundel.py` vergelijkt elke familie met haar soort en faalt bij een andere eis. | Bundeltest: voor elk paar familie/soort dezelfde eis. Scenario's: zaaksysteem, burgerzaken, WOZ. |
| G5, S-B1: drie ingangen (Python, wizard, eenvoudige site) lezen de invoer anders | Eén ingang: `bepaalNiveau(Invoer)`. Er is geen tweede functie die een niveau geeft. | Scenario's draaien elke casus alleen via `bepaalNiveau`; het oppervlak-testje bewaakt de lijst functies. |
| S-A5, M3, D4: "weet ik niet" wordt genegeerd of bestaat niet | **'weet-ik-niet' is een antwoord**, ook als het veld ontbreekt. Het rekent met de hoogste waarde die het antwoord kan opleveren (de gegevenssoort telt mee; onbekende tendersoort is K4) en geeft een melding: ernst `blokkeert` als het antwoord eis of streef nog kan veranderen, anders `let-op`. `bepalend` wordt `'onbekend'` als de uitkomst erop rust. | Lege invoer geeft K4, D4, eis 4, 14 meldingen (waarvan 3 blokkeren) en een dichte poort. Eén soort onbekend: eis stijgt, poort dicht; beantwoorden opent hem. |
| S-B4, D3, S-A2: uitvinken verlaagt het niveau zonder reden; lager kiezen doet niets | **Een verlaging vraagt een reden.** (a) Invoer: 'ja' wordt 'nee' of de tendersoort wordt vervangen, en eis of streef daalt: `reden` verplicht, in het logboek. (b) Lager dan het voorstel kiezen is een `Wijziging` van soort `niveau`: wacht op het Kantoor; tot dan gelden de eisen van het niveau volgens de regels. Nooit onder 2. | `wijzigInvoer` zonder reden gooit `reden-verplicht`; met reden daalt het niveau en staat de reden in het logboek. `geldend` blijft gelijk tot `verwerkBesluiten` een goedkeuring ziet. |
| S-A4, S-B6: scherm zegt 72 eisen, Word bevat er 65; weggehaalde eis telt nog mee | **Eén lijst, één telling.** `dossier.eisen` is de enige lijst; `maakDocument` is de enige plek die telt (`tellingen`); `exporteer` leest alleen het `Document`. Een scherm toont `tellingen` en telt niet zelf. | Voor elke vorm: aantal eisen in de uitvoer is `tellingen.gekozen`; `gekozen + afgevallen` is de lengte van `dossier.eisen`; na weghalen daalt elk getal met één. |
| S-A7, S-9: stempel "Gereed" terwijl niets is goedgekeurd; printen kan altijd | **Definitief kan alleen als elke gekozen eis rechtmatig is**, geen wijziging op het Kantoor wacht en geen 'weet-ik-niet' de uitkomst draagt. `maakDefinitief` gooit anders `poort-dicht` met de redenen. Tot dan is de stempel `CONCEPT`. Een concept printen mag altijd. | `maakDefinitief` faalt tot het Kantoor de eisen rechtmatig verklaarde; daarna slaagt het en weigert elke wijziging met `dossier-definitief`. |
| S-A6, Y9, S-B5: het Kantoor is een download; een besluit bereikt de eisenset niet; status komt uit demogegevens | **Het Kantoor is een echte wachtrij** (`Kantoor.zaken`). `besluitKantoor` werkt de laag over de bibliotheek bij; `verwerkBesluiten` haalt het besluit het dossier in en rekent de eisen opnieuw uit. Een nieuw dossier begint met `opties.bibliotheekstand`. Geen ingebakken status: wat niet is beoordeeld heet `niet-beoordeeld`. | Toevoeging goedgekeurd voor de bibliotheek: de eis staat in dit en in een nieuw dossier. Afwijzing: de eis valt af. Wetwacht-signaal → zaak → nieuwe tekst in het dossier. Niets wordt dubbel ingestuurd. |
| S-A1: een toegevoegde eis zet alles op slot en komt in geen document | Een toegevoegde eis staat meteen in `dossier.eisen` en dus in elk document, met markering. Hij houdt alleen "definitief" tegen, niet het concept. Intrekken kan altijd tot het Kantoor besloot. | Na toevoegen: de eis staat in Markdown, CSV en HTML; exporteren van het concept werkt. |
| S-A8, Y11: bron per eis en afvallers met reden niet zichtbaar | `Eis.bron` en `Eis.reden` zijn nooit leeg voor een eis uit de bibliotheek. Het document heeft vaste delen `afgevallen` en `verantwoording`. | Elke eis heeft `regel` en `reden`; elke gekozen eis een `bron`; de delen bestaan in elke export. |
| S-A3: uitleg in jargon | `Niveau.uitleg` (hooguit vier zinnen gewone taal) naast `Niveau.stappen` (regel, reden, bron). Schermen tonen `uitleg`; `stappen` staat onder "hoe is dit berekend". | Geen regel-id in `uitleg`; elke stap heeft een reden en een bron. |
| S-B3: richtlijnen sturen niets; "SEAL-eis wint" ontbreekt | De omschrijving stuurt nooit het niveau. `stelVoor` geeft bij een botsing ("buiten de EU") een melding dat de SEAL-eis voorgaat; die staat ook in `Niveau.meldingen`. | Omschrijving met "hosting in de Verenigde Staten": zelfde eisen, wel de melding `richtlijn-botst`. |
| M4: formeel kritiek wordt toch K1 of K2 | In `niveau.js` komt de ondergrens van stap 0 ná de begrenzing door de vervangtijd. | Geval uit het rapport: kritiek, formeel, B = 1, band 0 geeft K3. |
| M5: de cellen K3×D1 en K3×D2 zijn door geen test vastgezet | De zestien cellen staan letterlijk in een test, los van de YAML. | `[[2,2,3,4],[2,2,3,4],[3,3,3,4],[3,3,3,4]]` vergeleken met `bepaalNiveau` per cel. |
| M6f, Y5: wettelijk minimum zonder vindplaats; ondergrens is altijd 0 | Elke `Niveaustap` heeft een `bron`; een stap `wettelijk-minimum` zonder vindplaats wordt geweigerd bij het bouwen van de bundel. De ondergrens 2 is een stap `vloer` in elke afleiding. | Bundeltest: geen wettelijk minimum zonder bron. Geen invoer geeft een eis onder 2. |
| M6h: regels vast in de code in plaats van in de YAML | Alle waarden (D per regel, voorwaarden voor streef, vloer) komen uit `BUNDEL.matrix`. `niveau.js` bevat geen getallen behalve 1 t/m 4 als grens. | Mutatietest: een proefbundel met een andere celwaarde verandert de uitkomst. |
| M7, M12, K, D (waarden per soort): verkeerde K of D in de tabel | Niet in de code maar in `correcties.yaml`, elk met de bevinding erbij; zichtbaar in `BUNDEL.correcties`. | De scenario's in `test/scenarios/` zeggen per casus welke K, D en eis kloppen. |
| D2.3: zes van de veertien D-regels zijn in de site niet te bereiken | De gegevenssoorten komen uit de bundel; elke D-regel die een niveau kan veranderen heeft een gegevenssoort. | Bundeltest: elke D-regel is via minstens één gegevenssoort bereikbaar. |
| G1–G3, G6: casussen spreken de documenten tegen | `BUNDEL.voorbeelden` komt uit één bestand (`casussen.yaml`); schermen en documentatie gebruiken alleen die. | Scenario per casus met het verwachte niveau en aantal. |
| G12: het niveauprofiel volgt de matrix, de selectie een ander niveau | `kiesEisen` krijgt altijd `Niveau.geldend`; `herbereken` is de enige aanroeper in een dossier. | Na elke stap: de regel `R-NIVEAU` van afvallers past bij `niveau.geldend`. |
| Y3: opnames op een oude bibliotheek, nergens zichtbaar | Elk dossier draagt `bundel` (de versie); het document noemt haar in de voetnoot. `laad` rekent niet opnieuw: een oud dossier blijft wat het was. | `bewaar(laad(t)) === t`; de voetnoot bevat de versie. |
| Y4: de helft van de open plekken is onbekend | Elke plek krijgt bij het bouwen een `grootheid` of `null`. `null` blijft eerlijk `open`; de bundeltest telt ze, zodat het getal zichtbaar daalt. | Bundeltest meldt het aantal plekken zonder meetregel en faalt als het stijgt. |
| Y6: 95% zekerheid bij een waarde die inhoudelijk niet past (72 uur uit AVG 33) | Zekerheid zegt alleen iets over de soort bron (`Zekerheid.regel`). Een waarde geldt pas na `beoordeelPlek`. Meetregels kunnen een bron uitsluiten voor een grootheid ("termijn van de verantwoordelijke, niet van de leverancier"). | Een voorgestelde waarde staat niet in de leden van het document tot er een oordeel is. |
| Y12: "goedgekeurd door ChatGPT (AI)" kan als naam | `Door.rol` is `ambtenaar`, `jurist` of `kantoor`; `besluitKantoor` eist `kantoor`. Het taalmodel kan alleen `Signaal` en logregels `niet-gedraaid` opleveren. | `besluitKantoor` met een andere rol gooit `rol-ongeldig`. |
| Y1, Y2: geen lokaal commando waarmee alles werkt | Eén script `dist/kern.js` dat overal laadt; schermen hebben geen server nodig. | `test/bundel.test.js` laadt `gegevens/bundel.js` als gewoon script; `node kern/bundel.mjs --controleer` bewaakt dat `dist/kern.js` bij is. Geen geautomatiseerde test in een browser. |
| S-C: functies zonder knop, knoppen zonder functie | Het oppervlak is de lijst van wat kan. Wat niet in `index.js` staat, bestaat niet. | Oppervlak-test: `index.js` exporteert precies de afgesproken namen. |

**Niet door het ontwerp opgelost, wel instelbaar gemaakt** (besluit van de eigenaar): D4 als harde eis 4 (M2), de vloer van 2 voor diensten zonder digitale component (M9), de verzwaring voor basisregistraties (M10), "financiële of inloggegevens" als D3 (M11), een minimum per soevereiniteitsdoel (M15; de kern geeft één niveau). Elk is één waarde of regel in `matrix-k-d.yaml` of `correcties.yaml`; de scenario's laten zien wat een andere keuze verandert.

## 5. Wat direct geldt en wat op het Kantoor wacht

| Wijziging | Status na `pasWijzigingToe` | Gevolg voor de eisen | Naar het Kantoor |
|---|---|---|---|
| Eis toevoegen | `wacht-op-kantoor` | staat erbij, gemarkeerd, niet rechtmatig | altijd |
| Gewone eis weghalen, alleen deze tender | `geldt` | valt af (regel `wijziging`) | ter kennisname (zaak `ter-kennisname`); de poort blijft open |
| Gewone eis weghalen, fout in het systeem | `geldt` | valt af (regel `wijziging`) | als verzoek voor de bibliotheek (zaak `eis-weghalen`) |
| Kern-eis weghalen (regel `R-KERN`) | `wacht-op-kantoor` | blijft staan tot akkoord | altijd |
| Wettelijke eis weghalen | geweigerd (`eis-wettelijk`) | | |
| Niveau hoger | `geldt` | eisen van het hogere niveau | nee |
| Niveau lager | `wacht-op-kantoor` | eisen van het niveau volgens de regels, tot akkoord | altijd |
| Intrekken | `geldt`; de andere wordt `ingetrokken` | alsof de wijziging er niet was | de zaak van de ingetrokken wijziging sluit bij de volgende zending (status `ingetrokken`) |

**Ter kennisname (besluit 10 december 2026, scenario A02).** Het werkschema (`docs/workflow/README.md` stap 7 tot en met 9) stuurt elke + en − naar het Kantoor en zegt ook dat definitief maken niet elke keer langs het Kantoor hoeft. Een eis die alleen voor deze tender is weggehaald, valt daarom direct af en gaat als zaak `ter-kennisname` mee met `stuurNaarKantoor`. Die zaak houdt de poort niet dicht. Het Kantoor kan er alleen kennis van nemen (`goedgekeurd`); met bereik `bibliotheek` laat het de eis voor iedereen vervallen. Afwijzen, aanpassen of een vraag stellen kan bij zo'n zaak niet.

`stuurNaarKantoor` maakt daarnaast één zaak `rechtmatigheid` voor gekozen eisen die het Kantoor nog nooit beoordeelde. Dat is de eerlijke stand: geen eis is nu door een jurist getoetst. Om toch het hele pad te doorlopen is er het voorbeeld-Kantoor van de kern (`voorbeeldKantoor(wanneer)`): één zichtbare, besloten zaak waarin een als voorbeeld gemerkte jurist ("mr. V. Voorbeeld (voorbeeldjurist, geen echte persoon)") de hele bibliotheek rechtmatig verklaart, met `kantoor.voorbeeld === true`. De scenario's gebruiken dat ene gegeven; de kern zelf bevat geen ingebakken status. De demo gebruikt de kern niet en heeft eigen statusgegevens (`sites/demo/js/kantoor-status.js`, gegenereerd door `python3 -m wetwacht sitestatus --uit sites/demo/js/kantoor-status.js`).

**Wie mag oordelen (scenario S06).** De kern keurt niet op naam: een naam als "ChatGPT (AI)" weigeren is schijnzekerheid, want een andere naam komt er dan wel door. De kern keurt op rol: alleen `ambtenaar`, `jurist` en `kantoor` kunnen handelen, en een oordeel of besluit met rol `taalmodel`, of zonder naam of rol, wordt geweigerd (`door-ongeldig`). Wie iemand werkelijk is, controleert de kern niet: dat is de grens van de kern. De API heeft geen aanmelding en neemt naam en rol over uit het verzoek (`systeem/src/dossier-api.js`).

## 6. Hergebruik en wat vervalt

| Bestaand | In de kern |
|---|---|
| `contracten/regels/eisen.yaml`, `selectie.yaml`, `casussen.yaml` | blijven de bron; gaan één op één de bundel in |
| `seal-formule/matrix-k-d.yaml`, `kd-per-soort.yaml` | blijven de bron; `applicatiefamilies.yaml` alleen ter controle |
| matrix.js en selectie.js van de oude wizard (gelijk aan `matrix.py`, `selecteer.py`; vaste kopie in `test/oude-site-js/`) | de rekenregels zijn overgenomen in `niveau.js` en `eisen.js`; de gewone-taalzinnen gaan naar `teksten.yaml` |
| herkenning.js van de oude wizard (kopie in `test/oude-site-js/`), trefwoorden uit eenvoudig.js | naar `herkenning.yaml` en `gegevenssoorten.yaml` |
| `systeem/src/meetbaar.js`, `meetregels.js`, `bronnen.js`, `getallen.js` | de vaste regels (bronvolgorde, zekerheid, letterlijk citaat, meetregels) worden overgenomen in `meetbaar.js`; de aanroep van het taalmodel blijft in `systeem/` en wordt de signaalgever |
| `systeem/bronnen/`, `systeem/data/corpus.json` | blijft het bronnencorpus; `bronnen.js` zet het om naar `Bron[]` |
| `contracten/generator/` (Word) | de opmaak (stijlen, huisstijl) is het voorbeeld voor `export/docx.js`; de generator zelf blijft de sjablonen maken tot de export hem vervangt |
| `wetwacht/` | blijft signalen maken; de uitvoer wordt als `Wetwachtsignaal[]` aan `stuurNaarKantoor` gegeven. De eigen besluitenketen van Wetwacht vervalt ten gunste van `Kantoor` |
| De oude wizard en de eenvoudige site, en de latere schermen op de kern | verwijderd op 10 december 2026; de enige site is `sites/demo/`, en die gebruikt de kern niet (zie [sites/README.md](../sites/README.md)) |

Vervalt in de kern: formule v3 (`sealformule`), de indeling per compartiment en kruisbesmetting, ATLAS- en SVB-velden, `CS.sjabloon.eisen` als tweede selectie, `kantoor-status.js` (ingebakken status), het niveauprofiel per doel uit `systeem/` (staat als open besluit in §4). `voorlopig.js`, `voorlopig-node.js` en `oude-scripts.js` zijn vervallen: `index.js` voert alles uit.

## 7. Waar ik twijfelde

| Keuze | Opzet A (gekozen) | Opzet B | Waarom A | B uitproberen |
|---|---|---|---|---|
| Laden in de browser | Eén gebundeld gewoon script `dist/kern.js` | ES-modules rechtstreeks (`<script type="module">`) | Modules laden niet via `file://`; één pad voor beide manieren | Via een server werkt B nu al: `import * as Kern from '../../kern/index.js'` |
| De bundel bereiken | Modules krijgen de bundel als argument; `index.js` bindt de standaard | Elke module importeert `gegevens/bundel.js` zelf | Modules zijn te testen met een proefbundel van tien regels (mutatietests, M5 en M6h) | In één module `import { BUNDEL }` toevoegen en het argument weglaten |
| Wat het dossier bewaart | De uitgerekende stand (niveau, alle eisen) plus het logboek | Alleen invoer en besluiten; de rest afleiden bij het lezen | Een dossier moet leesbaar blijven als de bibliotheek verandert (Y3), en het document is dan een zuivere functie van wat is opgeslagen | `herbereken(BUNDEL, reken, laad(tekst))` geeft de stand volgens de bundel van nu; vergelijk met het opgeslagen dossier |
| 'weet-ik-niet' | De hoogste waarde die dát antwoord kan opleveren | Altijd D4 en K4, bij elk onbekend antwoord | Volgt het voorstel in M3: niet stil te laag, maar ook geen eis 4 om een vraag die hooguit D2 kan geven. Bij alles onbekend zijn A en B gelijk. **Vraagt een ja van de eigenaar.** | Eén waarde in de bundel (`matrix.onbekend: 'per-vraag'` of `'altijd-hoogste'`); de scenario's tonen het verschil |
| Waar het Kantoor woont | Een eigen object `Kantoor` naast de dossiers; het dossier bewaart een kopie van de bibliotheeklaag | In elk dossier | Eén Kantoor bedient alle dossiers; een besluit "voor de bibliotheek" moet een ander dossier kunnen bereiken | n.v.t.: B kan dat niet |
| Beginstand rechtmatigheid | Elke eis `niet-beoordeeld` tot het Kantoor besluit | Eisen uit de bibliotheek gelden als rechtmatig | Eerlijk: geen eis is door een jurist getoetst (S-A7). Nadeel: zonder Kantoor wordt niets definitief | Begin het dossier met een `bibliotheekstand` waarin de eisen `rechtmatig` zijn |

## 8. Voor wie bouwt

- Vormen wijzigen: eerst `typen.js`, dan de module en de test, en in dezelfde commit de API (`systeem/src/dossier-api.js`, `systeem/DOSSIER-API.md`) en `voorbeeld.html` als die het veld gebruiken.
- Fouten: gooi `KernFout(code, melding)`; de codes staan bij elke functie in `index.js`.
- Geen `Date`, `Math.random`, `fetch`, `localStorage`, `process` of `node:` in de kern. Tests mogen `node:` gebruiken.
- Een functie wijzigt haar argumenten nooit (de test vergelijkt het dossier van vóór de stap).
- `node --test kern/test/` moet groen zijn; `test/index.js` laadt elk bestand `*.test.js` in die map. `node kern/bundel.mjs --controleer` hoort bij de test.

## 9. Integratie: waar de kern anders rekent dan de voorlopige uitvoering

Op 10 december 2026 is `index.js` op de modules gezet en is de voorlopige uitvoering (`voorlopig.js`, op de logica van de oude wizard) verwijderd. De tests leggen de kern nog steeds naast de oude rekenregels (vaste kopie in `test/oude-site-js/`): `test/niveau.test.js`, `test/naslag.test.js` en `test/bundel.test.js` tegen die kopie, `test/eisen.test.js` tegen `contracten/regels/selecteer.py`. De scenario's in `test/scenarios/` draaiden ook tegen wizard, eenvoudige site en backend; de eerste twee kunnen niet meer draaien (laatste meting: `test/scenarios/NULMETING.md`). Elk verschil met de voorlopige uitvoering staat hier, met waar het vandaan komt.

| Verschil | Waarom | Vindplaats |
|---|---|---|
| K of D van 23 tendersoorten (bijvoorbeeld `ict-zaak` D3 in plaats van D2) | de controlerapporten; elke waarde staat zichtbaar in de bundel | `gegevens/correcties.yaml`, `BUNDEL.correcties` |
| Elf gegevenssoorten in plaats van zes | elke D-regel moet bereikbaar zijn (D2.3) | `gegevens/gegevenssoorten.yaml` |
| Een verlaging van BSN vraagt bij een zaaksysteem geen reden meer | de tabel geeft die soort zelf al D3; er daalt niets | gevolg van de correctie hierboven |
| Meer tendersoorten per casus (`extraTendersoorten`): hoogste K en D, vereniging van de eisen | besluit 10 december 2026; zoals `contracten/regels/selecteer.py` | `niveau.js`, `eisen.js`; scenario's C03 t/m C07 |
| Voorbeelden: `zaaksysteem` en `bag` (demo) plus de vier casussen; de voorlopige had `zaaksysteem`, `bag`, `forensisch` | G1 t/m G3: één bestand met casussen | `gegevens/koppelingen.yaml`, `contracten/regels/casussen.yaml` |
| Een 'weet ik niet' houdt definitief alleen tegen als het antwoord het niveau nog kan veranderen | de regel "geen weet-ik-niet die de uitkomst draagt" (S-A7), letterlijk genomen | `niveau.js` (meldingen, `kanVeranderen`), `test/poort.test.js` |
| 'Weet ik niet' rekent per vraag, niet altijd met D4 (afwijking `AFW-R11`) | nooit lager dan de echte waarde, en het zegt welke vraag de uitkomst draagt; een leeg dossier komt onder beide regels op hetzelfde uit. Open besluit voor de eigenaar | `gegevens/correcties.yaml` (met de tekst van de bron), `test/niveau.test.js`, scenario R11 |
| Een eis die alleen voor deze tender is weggehaald, gaat ter kennisname naar het Kantoor | besluit 10 december 2026 (A02); zie paragraaf 5 | `kantoor.js`, `test/kantoor.test.js` |
| `rijk-uitkeringen` blijft K3 zoals de brontabel; de correctie naar K4 is teruggenomen | scenario T15 is een open besluit van de eigenaar; eis en streefniveau zijn in beide gevallen 3 en 4 | `gegevens/correcties.yaml` (lijst "bewust niet opgenomen") |
| Bij 'weet ik niet' zegt de uitleg dat het niet bekend is, in plaats van te doen alsof de gegevens erin zitten | gebruikerstoets: eerlijke tekst | `gegevens/teksten.yaml` |
| `stelVoor` geeft meer tendersoorten, beste eerst, met de gevonden woorden | ontwerp (pakket 2) | `naslag.js` |
| Open plekken worden gevuld met de meetregels uit `systeem/` (bronvolgorde, zekerheid, letterlijk citaat); een plek zonder meetregel blijft open | Y4, Y6 | `meetbaar.js`, `meetregels.js` |
| Word-export bestaat (`exporteer(document, 'docx')`) | pakket 5 | `export/docx.js` |
| Het Kantoor kan een zaak terugsturen met een vraag | pakket 3 | `kantoor.js` |
| De versie van de bundel is `JJJJ-MM-DD.<hash>` in plaats van `voorlopig-…` | Y3 | `bouw_bundel.py` |

## 10. Wat bij de integratie in de kern is gekomen

De schermen die toen op de kern stonden (verwijderd op 10 december 2026), misten dezelfde dingen en losten ze zelf op. Die staan nu in de kern; de tests staan in `test/integratie.test.js` en `test/tweede-ronde.test.js`.

| Wat een scherm vraagt | Waar het staat |
|---|---|
| Eén telling, als zin en met uitleg | `maakDocument().tellingen` (`zin`, `uitleg`) |
| Wie is aan zet, en waarom mag het nog niet definitief | `Poort.aanZet`, `Poortreden.wie`, teksten zonder w- en z-nummers |
| De openbare bron van een eis; eerlijk als die er niet is | `Eis.bron`, `Eis.bronOpenbaar` (22 van de 147 eisen hebben in `eisen.yaml` alleen interne herkomst) |
| Welke invoer het niveau bepaalt | `Niveau.bepaaldDoor` |
| Kan deze vraag nog iets veranderen | `Melding.kanVeranderen` (`niveau`, `eisen`) |
| Wat veranderde er door mijn antwoord | `verschil(voor, na)` |
| Uitleg van SEAL, K, D en de vaktermen, met vindplaats | `naslag().begrippen` |
| Korte namen; een vraag met de toelichting apart | `naslag().tendersoorten[].kort`, `scopes[].kort`, `voorwaarden[]` |
| Een voorstel met de woorden waarop het steunt, ook 'nee' | `stelVoor()` (`gegevens`, `uitgesloten`, `antwoorden`) |
| Het contract zelf: aanhef, overwegingen, ondertekenblok, bijlagen met hun letter | `maakDocument()` delen `aanhef` en `ondertekening`; bijlagen als A, B, C |
| Een Kantoor om mee te beginnen, zonder echte jurist | `voorbeeldKantoor(wanneer)`, zichtbaar gemerkt als voorbeeld |
| Wat de jurist nodig heeft om een zaak te lezen | `Kantoorzaak.context`, `Zaakherkomst.signaal` |
| Een eis van het Kantoor die maar voor een deel geldt | `NieuweEis.tendersoorten`, `NieuweEis.niveaus` |
| Zonder bronnen geen stil leeg resultaat | `maakMeetbaar` gooit 'geen-bronnen'; `haalBronnen` haalt ze op |
| Een voorstel dat maar half is | `OpenPlek.onvolledig` |

## 11. Open punten

Eén regel per punt. Niets hiervan houdt de demo tegen.

- De bijlagen staan in het document vóór het ondertekenblok (zij horen bij het deel `eisen`); het Word-sjabloon van `contracten/generator` zet ze erna.
- Een signaal van Wetwacht dat veel eisen raakt, geeft evenveel zaken; een besluit over alle eisen tegelijk bestaat niet.
- De API sluit de zaak van een ingetrokken wijziging pas bij de volgende `naar-kantoor`, niet meteen bij het intrekken.
- Voor 70 van de 91 open plekken van het zaaksysteem is er geen meetregel (scenario S04); die plekken blijven `[INVULLEN: …]`.
- 22 van de 147 eisen hebben in `eisen.yaml` geen openbare bron, alleen eigen werk; de kern zegt dat bij de eis. `database/bronnen.yaml` geeft deze eisen wel een door het team gekozen openbare grondslag, maar de kern leest dat bestand niet. Geen jurist heeft ze getoetst.
- `stelVoor` herkent een uitsluiting alleen na "geen" en "zonder", hooguit twee woorden ervoor; "worden niet verwerkt" herkent het niet.
- `naslag().begrippen` is niet door een jurist nagelezen; de vindplaatsen noemen de wet, geen artikel.
- `maakMeetbaar` en `beoordeelPlek` hebben geen scherm; alleen de API (`…/meetbaar`, `…/plekken/:plekId`) en de tests gebruiken ze.
- De kern geeft geen namen in gewone taal voor de soort en de status van een zaak.
- `kanVeranderen.eisen` is alleen gevuld voor vragen over gegevens, niet voor vragen over wettelijke voorwaarden.
- De signaalgever (het taalmodel) is in de tests niet tegen een echt model getest.

## 12. Open besluiten voor de eigenaar

Niets hiervan is toegepast. In de scenario's staan zij als "wacht op besluit" (`test/scenarios/NULMETING.md`).

- AFW-R11: rekent 'weet ik niet' per vraag (zoals de kern nu doet) of altijd met de hoogste klasse D4?
- R14 (met R12 en R13): telt de grens van 1.000 personen met een BSN ook op het scherm?
- R20 en C09: geldt de verzwaring voor basisregistraties ook voor WOZ, en is BAG Purmerend niveau 2 of 3?
- D4 voor burgerzaken en meldkamer: moeten die soorten zelf klasse D4 krijgen?
- N12: welk niveau rekent het systeem voor bij een onbekende soort inkoop?
- N16: gegevens waardoor iemand in gevaar kan komen: harde eis 4, of eis 3 met streefniveau 4?
- N17 en H10: een zaaksysteem zonder opgegeven gegevens: D2 of D3, en K2 of K3?
- R21: verandert integriteit 5 de eis?
- T15: uitkeringen (`rijk-uitkeringen`) K3 of K4? De kern volgt de tabel (K3).
- A08: houden open vragen over wettelijke voorwaarden het sjabloon op concept?
- A16: mag een concept worden gedownload terwijl er iets bij het Kantoor ligt? De kern laat het toe, met stempel CONCEPT.
