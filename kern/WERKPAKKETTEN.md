# Werkpakketten voor de kern

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../sites/README.md)). De zes pakketten zijn gebouwd en geïntegreerd; voor de huidige kern, zie [het ontwerp](ONTWERP.md#9-integratie-waar-de-kern-anders-rekent-dan-de-voorlopige-uitvoering). `voorlopig.js` en `test/voorlopig.test.js`, waar dit bestand naar verwijst, zijn daarbij verwijderd; de oppervlak-test heet nu `test/oppervlak.test.js`. Dit bestand blijft staan als verslag van de verdeling.

Zes pakketten die tegelijk gebouwd kunnen worden. Elk pakket heeft eigen bestanden; geen bestand hoort bij twee pakketten. Lees eerst `typen.js`, `index.js` en `ONTWERP.md`.

## Voor elk pakket

- **Het voorbeeld is `voorlopig.js`.** Het voert het hele oppervlak al uit en `test/voorlopig.test.js` loopt het pad door. Jouw module doet hetzelfde op de gegevensbundel in plaats van op `sites/wizard/js`. Wijkt jouw uitkomst af van `voorlopig.js`, dan moet een controlerapport of een scenario zeggen waarom.
- **Bestanden van een ander pakket lees je, je wijzigt ze niet.** Dat geldt ook voor `typen.js`, `index.js`, `fout.js`, `voorlopig*.js` en `test/voorlopig.test.js`: een wijziging daarin vraag je aan bij de integrator (zie onderaan).
- **Bestaande mappen** (`sites/wizard/`, `systeem/`, `contracten/`, `seal-formule/`, `wetwacht/`) zijn alleen bron om te lezen, behalve waar een pakket hieronder een nieuw bestand in `systeem/` noemt.
- **Vorm van een module**: benoemde exports, de bundel als eerste argument, geen `node:`, geen klok (ONTWERP §1, §3, §8). Fouten zijn `KernFout` met de codes uit `index.js`.
- **Wachten op een ander pakket hoeft niet.** Heb je een dossier nodig, maak het in je test met `voorlopig-node.js`. Heb je de bundel nodig en is die er nog niet, gebruik dan `globalThis.CS.matrixRegels` en `CS.selectieregels` (zelfde vorm; ONTWERP §2).
- **Bewijs**: eigen tests in `kern/test/<module>.test.js` (`node:test`), groen met `node --test kern/test/`. Daarnaast de scenario's in `kern/test/scenarios/` (een collega maakt die met een eigen draaier; lees daar hoe je ze draait). Meld in je rapport per scenario: geslaagd, mislukt, of niet van toepassing.
- Commit op je eigen branch, Nederlandse berichten, niets pushen.

## Overzicht

| Nr | Pakket | Bestanden van deze bouwer | Functies uit `index.js` |
|---|---|---|---|
| 1 | Gegevensbundel en bouwstap | `kern/bouw_bundel.py`, `kern/gegevens/*` (`bundel.js`, `bundel.json`, `gegevenssoorten.yaml`, `herkenning.yaml`, `teksten.yaml`, `correcties.yaml`), `kern/test/bundel.test.js`, `kern/test/test_bundel.py` | geen |
| 2 | Niveau en eisen | `kern/naslag.js`, `kern/niveau.js`, `kern/eisen.js`, `kern/test/niveau.test.js`, `kern/test/eisen.test.js`, `kern/test/naslag.test.js` | `naslag`, `stelVoor`, `bepaalNiveau`, `kiesEisen` |
| 3 | Dossier, Kantoor en poort | `kern/dossier.js`, `kern/poort.js`, `kern/kantoor.js`, `kern/test/dossier.test.js`, `kern/test/kantoor.test.js`, `kern/test/poort.test.js` | `beginDossier`, `wijzigInvoer`, `pasWijzigingToe`, `stuurNaarKantoor`, `besluitKantoor`, `verwerkBesluiten`, `magDefinitief`, `maakDefinitief`, `bewaar`, `laad` |
| 4 | Meetbaar maken | `kern/meetbaar.js`, `kern/meetregels.js`, `kern/bronnen.js`, `kern/test/meetbaar.test.js` | `maakMeetbaar`, `beoordeelPlek` |
| 5 | Document en export | `kern/document.js`, `kern/export/*` (`markdown.js`, `csv.js`, `html.js`, `docx.js`, `zip.js`), `kern/test/document.test.js`, `kern/test/export.test.js` | `maakDocument`, `exporteer` |
| 6 | API op de kern | `systeem/src/dossier-api.js`, `systeem/src/kern-ingang.js`, `systeem/test/dossier-api.test.js`, `systeem/DOSSIER-API.md` | geen (roept ze aan) |

---

## Pakket 1: gegevensbundel en bouwstap

**Doel.** Eén bundel waar de hele kern op rekent, gemaakt uit de bronbestanden die er zijn.

| | |
|---|---|
| Krijgt | De bronbestanden uit ONTWERP §2: `seal-formule/matrix-k-d.yaml`, `kd-per-soort.yaml`, `applicatiefamilies.yaml` (alleen ter controle), `contracten/regels/eisen.yaml`, `selectie.yaml`, `casussen.yaml`, `contracten/generator/bron/tendersoorten.yaml` (namen en groepen) |
| Geeft terug | `kern/gegevens/bundel.js` (`export const BUNDEL`) en `bundel.json`, met precies de sleutels uit de tabel in ONTWERP §2 |
| Mag lezen | Alles hierboven; `sites/wizard/tools/genereer.py` en `sites/wizard/bouw.py` (hoe de site nu dezelfde YAML omzet naar `matrix-regels.js` en `selectieregels.js`); `sites/wizard/js/herkenning.js`, `eenvoudig.js`, `matrix.js` (trefwoorden en gewone-taalzinnen om over te nemen naar de nieuwe YAML-bestanden); `systeem/src/meetregels.js` (om per open plek `grootheid` te zetten: vraag pakket 4 naar de functie, of zet `null`); `docs/controles/*.patch` en de rapporten (voor `correcties.yaml`) |
| Python | het pad uit de opdracht (venv met pyyaml) |

Wat erin moet:
1. `bouw_bundel.py` schrijft de bundel; `bouw_bundel.py --controleer` faalt als de gecommitte bundel niet bij is. Sleutels in vaste volgorde, zodat de uitvoer byte-gelijk is bij gelijke invoer.
2. Geen veld `svb`, `svbMaatregelen` of `atlas` in de uitvoer (test: de tekst `svb` komt in `bundel.json` niet voor als sleutel).
3. `correcties.yaml` toepassen en opnemen (ONTWERP §2). Begin met de twee patches uit `docs/controles/`. Past `was` niet, dan faalt de bouw.
4. Controles die de bouw laten falen: een familie in `applicatiefamilies.yaml` geeft een andere eis dan haar soort (na correcties); een eis zonder bron; een afvalreden die leeg is; een tendersoort in `kd-per-soort.yaml` zonder naam; een D-regel zonder gegevenssoort.
5. Per eis de open plekken vooraf uitrekenen: `plekken: [{lid, label, grootheid}]` (zelfde herkenning als `plekkenVan` in `voorlopig.js`).
6. `voorbeelden`: de casussen uit `casussen.yaml` als `Invoer` (zie `VOORBEELDEN` in `voorlopig.js` voor de vorm). Waar een casus geen antwoord geeft op een gegevenssoort, zet `'nee'` en noem dat in je rapport.
7. Als laatste stap, in een eigen commit: één regel in `bouw.py` (hoofdmap) die `kern/bouw_bundel.py` en `node kern/bundel.mjs` aanroept. De integrator beslist of die commit meegaat.

**Bewijs.** `test_bundel.py` (pytest) voor de controles van punt 4 met een kleine proefinvoer; `bundel.test.js` laadt `bundel.js` in Node, controleert de sleutels, 141 eisen, 107 soorten, en dat `matrix`, `eisen` en `selectie` dezelfde uitkomst geven als de site: voor elke tendersoort `CS.matrix.voorstel` met `CS.matrixRegels` vervangen door de bundel (zonder correcties gelijk; met correcties alleen de genoemde soorten anders).

## Pakket 2: niveau en eisen

**Doel.** De twee rekenstappen waar alles op rust, zuiver en volledig uit de bundel.

| | |
|---|---|
| Krijgt | `bundel`, `Invoer`; voor `kiesEisen` ook het niveau en de `bibliotheekstand` |
| Geeft terug | `Naslag`, `Voorstel`, `Niveau`, `Eis[]` (`typen.js`) |
| Mag lezen | `sites/wizard/js/matrix.js` en `seal-formule/matrix.py` (K, D, cel, streef: regel voor regel gelijk); `sites/wizard/js/selectie.js` en `contracten/regels/selecteer.py` (de selectie); `seal-formule/MATRIX-K-D.md`; `docs/controles/matrix-model.md`, `k-per-tendersoort.md`, `d-per-gegevenssoort.md` |

Signaturen: `naslag(bundel)`, `stelVoor(bundel, omschrijving)`, `bepaalNiveau(bundel, invoer)`, `kiesEisen(bundel, invoer, niveau, bibliotheekstand)`.

Wat erin moet (elk met de test uit ONTWERP §4):
1. `bepaalNiveau`: K en D uit `bundel.soorten`; gegevens verhogen D alleen; 'weet-ik-niet' en ontbrekende antwoorden volgens ONTWERP §4 en §7 (lees `bundel.matrix.onbekend`); elke stap met `regel`, `reden` en `bron`; `uitleg` in gewone taal uit `bundel.teksten`; formeel kritiek minstens K3 ook bij korte vervangtijd (M4); geen getal in de code dat in de YAML hoort (M6h).
2. Geen ATLAS-profiel, geen formule v3, geen kolommen of compartimenten.
3. `kiesEisen`: dezelfde regels en volgorde als `selecteer.py`; elke eis van de bibliotheek komt terug met `status`, `regel` en `reden`; wettelijke eisen vallen nooit af op scope; `bibliotheekstand` bepaalt `rechtmatigheid`, laat eisen vervallen, vervangt teksten en voegt `kantoor-…`-eisen toe (zie `kiesEisen` in `voorlopig.js`); variabelen `{{opdrachtgever}}` enzovoort ingevuld; `plekken` uit de bundel met status `open`.
4. `stelVoor`: trefwoorden uit `bundel.herkenning` en `bundel.gegevenssoorten`; meerdere tendersoorten, beste eerst, met de gevonden woorden.

**Bewijs.** De zestien cellen letterlijk in de test (M5); een mutatietest met een proefbundel; gelijkheid met `voorlopig-node.js` voor alle 107 tendersoorten × de 64 combinaties van zes gegevenssoorten met ja of nee (verschillen alleen waar `correcties.yaml` iets wijzigt); voor de vier casussen dezelfde gekozen eisen als `contracten/regels/selecteer.py`; de scenario's voor niveau en selectie.

## Pakket 3: dossier, Kantoor en poort

**Doel.** Het dossier dat altijd in zichzelf klopt, de wachtrij van het Kantoor en de poort.

| | |
|---|---|
| Krijgt | `bundel`, een `Dossier`, een `Kantoor`, en de twee rekenfuncties van pakket 2 |
| Geeft terug | `Dossier`, `Kantoor`, `Poort` |
| Mag lezen | `voorlopig.js` (de delen "het dossier uitrekenen", "wijzigen met reden", "het Kantoor", "de poort": dit is het gedrag); `wetwacht/besluiten.py` (wat een besluit bevat); `sites/wizard/js/kantoor.js`, `niveau.js` (`verlaag`); `docs/workflow/README.md` stap 7 tot 9 |

Signaturen: elke functie krijgt `(bundel, reken, …)` met `reken = {bepaalNiveau, kiesEisen}`, zodat je kunt bouwen en testen met de functies uit `voorlopig-node.js` tot pakket 2 klaar is. `herbereken(bundel, reken, dossier)` is geëxporteerd voor `kantoor.js` en voor pakket 4.

Wat erin moet:
1. De tabel in ONTWERP §5, precies. De regel "een verlaging vraagt een reden" uit `index.js` bij `wijzigInvoer`.
2. `herbereken` als enige plek die niveau, eisen en poort zet (ONTWERP §1).
3. `laad` controleert de vorm veld voor veld en geeft bij een fout `dossier-onleesbaar` met het veld in de melding; `bewaar(laad(t)) === t`.
4. Het logboek wordt alleen aangevuld. Elke functie die een reden vraagt, zet haar in het logboek.
5. `stuurNaarKantoor` is idempotent; `verwerkBesluiten` geeft hetzelfde object terug als er niets nieuws is.
6. Een geval dat `voorlopig.js` grof oplost en jij beter: een gewone eis is weggehaald met "fout in het systeem" en het Kantoor wijst af. Beslis (en schrijf op) of de eis in deze tender dan terugkomt; `voorlopig.js` zet hem terug.

**Bewijs.** De twee paden uit `test/voorlopig.test.js` slagen ook tegen jouw modules (kopieer de test en wissel de import); per regel uit ONTWERP §5 een test; een test dat geen functie haar argument wijzigt (bevries het dossier met `Object.freeze` in de diepte); de scenario's voor wijzigingen, Kantoor en poort.

## Pakket 4: meetbaar maken

**Doel.** Open plekken vullen met een waarde, een letterlijk citaat en een zekerheid volgens vaste regels; de ambtenaar beslist.

| | |
|---|---|
| Krijgt | `Dossier`, `Bron[]`, optioneel de signaalgever |
| Geeft terug | `Dossier` met gevulde `OpenPlek`-ken en `Signaal`-en |
| Mag lezen | `systeem/src/meetbaar.js`, `meetregels.js`, `bronnen.js`, `getallen.js`, `meetbaar-hulp.js` (de vaste regels: bronvolgorde, zekerheid, `vindCitaat`, waarde in citaat, meetregels per grootheid); `systeem/ONTWERP-MEETBAAR.md`; `systeem/data/corpus.json`; `docs/controles/werking-systeem.md` bevinding 4 en 6 |

Signaturen: `maakMeetbaar(bundel, dossier, middelen)`, `beoordeelPlek(bundel, dossier, plekId, oordeel)`, en in `bronnen.js`: `bronnenUitCorpus(corpus) → Bron[]` (zet `systeem/data/corpus.json` om) en `vindCitaat(bron, citaat)`.

Wat erin moet:
1. De meetregels uit `systeem/src/meetregels.js` overgenomen in `kern/meetregels.js`, plus een functie `grootheidVan(eis, plek)` die pakket 1 kan aanroepen. Een plek zonder meetregel blijft `open` met `grootheid: null`.
2. Zoeken zonder taalmodel: kandidaten per bron via de meetregel (eenheid, trefwoorden), het citaat letterlijk in de bron (genormaliseerd vergelijken zoals `systeem/src/bronnen.js`), de waarde in het citaat. De volgorde en zekerheid uit `systeem/src/meetbaar.js` (`BRONVOLGORDE`, `ZEKERHEID`), als `Zekerheid.regel`.
3. Een meetregel kan een bron uitsluiten voor een grootheid (Y6: AVG art. 33 is niet de meldtermijn van de leverancier). Leg minstens dat ene geval vast.
4. De signaalgever beslist niets: wat hij teruggeeft wordt opgeschoond tot `Signaal`; ontbreekt of faalt hij, dan `niet-gedraaid` met reden in het logboek. Roep hem hooguit één keer per gevulde plek aan.
5. `beoordeelPlek` volgens `index.js`. Een waarde geldt pas na `akkoord` of `eigen-waarde`.

**Bewijs.** Elk citaat in de uitvoer staat letterlijk in zijn bron (test over het hele corpus voor het voorbeeld zaaksysteem); dezelfde invoer geeft dezelfde uitvoer; met een signaalgever die gooit verandert geen waarde; het aantal plekken zonder voorstel voor zaaksysteem en BAG staat in je rapport naast de 40 en 38 uit het controlerapport; de scenario's voor meetbaar.

## Pakket 5: document en export

**Doel.** Eén `Document` uit het dossier en vier bestandsvormen daaruit, die per constructie hetzelfde tellen.

| | |
|---|---|
| Krijgt | `Dossier` (voor `maakDocument`), `Document` (voor `exporteer`) |
| Geeft terug | `Document`, `Bestand` |
| Mag lezen | `voorlopig.js` (de delen "het document" en "exporteren": dit is de inhoud); `contracten/generator/maak.py` en `contracten/sjablonen/` (opmaak en opbouw van het Word-sjabloon); `sites/wizard/js/sjabloon.js` (teksten rond het contract); `sites/wizard/VORMGEVING.md` (huisstijl voor Word en HTML) |

Signaturen: `maakDocument(bundel, dossier, opties)`, `exporteer(document, vorm)`.

Wat erin moet:
1. `maakDocument` is de enige plek die telt. De delen en hun volgorde zoals in `typen.js`; delen weglaten verandert `tellingen` niet.
2. `exporteer` leest alleen het `Document` (krijgt geen dossier en geen bundel). Elke vorm bevat elke gekozen eis precies één keer, in dezelfde volgorde, met bron, en het deel "eisen die niet gelden" met reden.
3. `docx`: een echt Word-bestand zonder afhankelijkheden (`export/zip.js`: zip zonder compressie, CRC-32 in JavaScript; `export/docx.js`: `document.xml` met stijlen voor kop, artikel, lid, tabel en de stempel). `inhoud` is een `Uint8Array`. Open plekken geel gemarkeerd; `CONCEPT` in de kop.
4. `html`: één printbaar bestand zonder externe verwijzingen. `csv`: één regel per eis van de bibliotheek, gekozen en afgevallen. `json`: het `Document`.

**Bewijs.** Voor elk van de vier vormen: aantal eisen gelijk aan `tellingen.gekozen` (voor Word: pak het bestand in de test weer uit en tel de artikelkoppen); de dossiers uit beide paden van `test/voorlopig.test.js` als invoer (maak ze in je test met `voorlopig-node.js`); het Word-bestand opent met `python-docx` (pytest, één test); de scenario's voor het document.

## Pakket 6: de API op de kern

**Doel.** De backend in `systeem/` biedt het dossier aan via HTTP, in Node en in de Worker, met alleen de kern als logica.

| | |
|---|---|
| Krijgt | HTTP-verzoeken; de opslag en de AI-provider die `systeem/` al heeft |
| Geeft terug | JSON: `Dossier`, `Kantoor`, `Document`, of `{fout: {code, melding, details}}` uit een `KernFout` |
| Mag lezen | `systeem/CONTRACT.md`, `INTERN.md`, `src/api.js`, `src/node/server.js`, `src/node/opslag-bestand.js`, `src/worker/index.js`, `src/worker/opslag-d1.js`, `src/ai/` |

Wat erin moet:
1. `systeem/src/kern-ingang.js`: één regel die de kern doorgeeft. Vandaag `export * from '../../kern/voorlopig.js'` plus in Node het laden van de oude scripts (zie `voorlopig-node.js`); na de integratie `'../../kern/index.js'`. Verder importeert niets in `systeem/` de kern rechtstreeks.
2. `systeem/src/dossier-api.js`: een zuivere functie `behandel(verzoek, deps) → antwoord` met `deps = {kern, opslag, signalen, nu}`. Routes: `GET /api/naslag`; `POST /api/voorstel`; `POST /api/dossiers`; `GET /api/dossiers/:id`; `POST /api/dossiers/:id/invoer`; `…/wijzigingen`; `…/meetbaar`; `…/plekken/:plekId`; `…/naar-kantoor`; `…/verwerk-besluiten`; `…/definitief`; `GET /api/dossiers/:id/document?vorm=…`; `GET /api/kantoor`; `POST /api/kantoor/zaken/:id/besluit`; `POST /api/kantoor/signalen`. Elke route is één aanroep van de kern plus opslaan.
3. De API voegt geen regel toe en telt niets: wat een scherm via de API ziet is byte-gelijk aan wat het scherm met `Kern` in de browser uitrekent bij dezelfde invoer en dezelfde `wanneer`.
4. `nu()` komt uit `deps` (de schil leest de klok, de kern niet). `wie` en `rol` komen uit het verzoek; er is geen aanmelding (zeg dat in `DOSSIER-API.md`).
5. Het aansluiten op `server.js` en `worker/index.js` (één regel per bestand) doe je als laatste, in een eigen commit; de integrator beslist of die meegaat. De bestaande routes (`/api/meetbaar`, `/api/analyses`) raak je niet aan.

**Bewijs.** `dossier-api.test.js` doet de twee paden uit `test/voorlopig.test.js` via `behandel` met een opslag in het geheugen en vergelijkt het eindresultaat met het pad rechtstreeks op de kern; elke `KernFout` wordt een 400 of 409 met dezelfde `code`; onbekende route 404; `systeem`-tests blijven groen (`./toets.sh`).

---

## Integratie (na de pakketten)

Eén persoon (de integrator) doet dit, in deze volgorde:
1. In `index.js` elk lichaam vervangen door de aanroep van de module met `BUNDEL` (en `reken`); de JSDoc blijft staan.
2. De oppervlak-test omdraaien: `test/voorlopig.test.js` draait tegen `index.js`. Verschillen met `voorlopig.js` zijn alleen toegestaan waar een scenario of `correcties.yaml` het zegt.
3. In `bundel.mjs` de standaard-ingang op `index.js` zetten, `node kern/bundel.mjs`, `voorbeeld.html` controleren via `file://` en een server.
4. `voorlopig.js`, `voorlopig-node.js` en `oude-scripts.js` verwijderen; `systeem/src/kern-ingang.js` omzetten.
5. De losse commits van pakket 1 (`bouw.py`) en pakket 6 (`server.js`, `worker/index.js`) beoordelen en meenemen.

Vragen over de vormen of het oppervlak: leg ze voor aan de integrator met het veld, het voorbeeld en wat je nodig hebt; bouw intussen door met de vorm zoals die er staat.
