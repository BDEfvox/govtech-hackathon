# Scenario's: de meetlat voor oud en nieuw

Deze map bevat de scenario's waarmee we het oude systeem (wizard, eenvoudige site, backend) en de nieuwe kern langs dezelfde lat leggen. Een scenario is gegevens, geen code: een tender in domeintermen, wat een ambtenaar, jurist of het Kantoor doet, en wat de eigen documenten van het team dan verwachten. Bij elke verwachting staat de vindplaats (bestand en regel).

Concept, opgesteld met hulp van AI. Geen juridisch advies.

## Draaien

```
node kern/test/draai-scenarios.mjs                 alle systemen, tabel per systeem, eindigt altijd met 0
node kern/test/draai-scenarios.mjs --eis kern      eindigt met 1 zolang de kern niet elk meegeteld scenario haalt
node kern/test/draai-scenarios.mjs --systeem kern  één systeem: oud-site-wizard, oud-site-eenvoudig, oud-systeem, kern
node kern/test/draai-scenarios.mjs --groep niveau  één groep;  --scenario N01  één scenario
node kern/test/draai-scenarios.mjs --kern <pad>    de kern staat ergens anders (bestand of map)
node kern/test/draai-scenarios.mjs --nulmeting     schrijft NULMETING.md opnieuw
node kern/test/draai-scenarios.mjs --json          de uitkomsten als JSON
```

Alleen Node, geen pakketten, geen netwerk, geen taalmodel. De draaier eindigt met 2 als een scenariobestand niet klopt (ontbrekende vindplaats, regelnummer voorbij het einde van het bestand) of als een koppelstuk zelf vastloopt ("MEETLATFOUT"). Dat laatste is een fout van de meetlat, nooit van een systeem.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `01-niveau.json` t/m `09-tabelwaarden.json` | de scenario's, één bestand per groep |
| `koppelstukken/oud-site.mjs` | wizard en eenvoudige site, via de bestaande code in `site/js/` |
| `koppelstukken/oud-systeem.mjs` | de backend in `systeem/src/`, in het geheugen, met het nepmodel |
| `koppelstukken/kern.mjs` | de nieuwe kern via `kern/index.js` |
| `koppelstukken/gemeen.mjs` | gedeelde bouwstenen |
| `NULMETING.md` | de uitkomst tegen het oude systeem (gegenereerd) |
| `niet-opgenomen.md` | bevindingen zonder scenario, met de reden, en waar de meting afwijkt van een rapport |

## Uitkomsten

| Uitkomst | Betekenis | Telt mee |
|---|---|---|
| geslaagd | elke verwachting klopt | ja |
| gefaald | een verwachting klopt niet, of het systeem gaf een fout | ja |
| gefaald, "bestaat niet" | het systeem heeft de functie niet | ja, als gefaald |
| niet meegeteld | het scenario gaat niet over dit systeem, of het is een besluit van de eigenaar | nee |

## Een scenario

```json
{
  "id": "A02",
  "naam": "Een eis weghalen met reden: hij telt niet meer mee en ligt bij het Kantoor",
  "invoer": {
    "organisatie": "Gemeente Den Haag", "organisatieGroep": "gemeente",
    "tendersoort": "ict-zaak", "gegevenssoorten": ["persoonsgegevens", "identificatienummer"],
    "handelingen": [{ "wie": "ambtenaar", "wat": "eis-weghalen", "eis": "eerste-vrije", "reden": "…", "soort": "tenderspecifiek" }]
  },
  "verwacht": [
    { "meet": "eisen.aantal", "is": 71, "vindplaats": "pitch/PITCHTEKST.md:38", "waarom": "Na één weggehaalde eis telt de set 71 eisen." }
  ],
  "bevinding": "docs/controles/werking-site.md:129-130 (B6)"
}
```

- `geldtVoor`: voor welke oude systemen het scenario telt. Standaard `["oud-site"]` (wizard en eenvoudige site). Voor de kern telt elk scenario, behalve met `nietVoorKern` (met de reden als tekst).
- `status: "besluit-eigenaar"`: de documenten zeggen het niet of spreken elkaar tegen. Het scenario heeft dan `lezingen` (minstens twee, elk met eigen verwachtingen en vindplaats) en telt nergens mee. De draaier meldt welke lezing een systeem nu volgt.
- `samenhang: ["niveau.eis", …]` met een `vindplaats` op het scenario: dezelfde tender via elke ingang geeft dezelfde meting. Oud: de pagina's uit `geldtVoor`. Kern: dossier, dossier na bewaren en laden, en de losse functies.
- Geen verwachting zonder vindplaats. De draaier controleert dat het bestand bestaat en lang genoeg is.

### Invoer

| Veld | Betekenis |
|---|---|
| `organisatie`, `organisatieGroep`, `naam` | de aanbestedende organisatie en de naam van de tender |
| `tendersoort` | id van de soort inkoop; `"onbekend"` is "weet ik niet" |
| `gegevenssoorten` | wat de ambtenaar aanvinkt; `"onbekend"` is "weet ik niet"; een lege lijst is "niets aangevinkt" |
| `kolommen` | kolomkoppen van een aangeleverd bestand (de ingang van de wizard), als naam of als `{naam, soort}` |
| `tekst`, `richtlijnen` | vrije omschrijving en richtlijnen |
| `scope` | `omvang` (leveringsmodel), `applicaties`, `toegangLeverancier`, `toegangBevestiging`, … |
| `voorbeeld` | de casus die het systeem zelf als voorbeeld aanbiedt (`zaaksysteem`, `bag-purmerend`, `ggd-hn`, `amsterdam-hent`, `ggd-forensisch`) |
| `handelingen` | wat er daarna gebeurt, in volgorde (zie hieronder) |
| `toets` | een losse rekenregel: `stap0`, `formeel`, `b`, `vervangtijdBand`, `v`, `bsnAantal`, `K`, `D`, `verzwaring`, `wettelijkMinimum`, `wettelijkBron`, `integriteit`, `cellen` |
| `selectie` (en `tweede`) | eisen kiezen bij een gegeven niveau: `niveau`, `tendersoort`, `scope` |
| `meetbaar` | `true`: de open plekken worden uit de bronnen gevuld (zonder taalmodel) |

### Handelingen

| `wat` | Velden | Wie |
|---|---|---|
| `niveau-bevestigen` | | ambtenaar |
| `niveau-kiezen` | `niveau`, `reden`, `soort` (`tenderspecifiek` of `fout-in-systeem`) | ambtenaar |
| `eis-weghalen` | `eis` (`eerste-vrije`, `eerste-wettelijke`, `eerste-kern` of een id), `reden`, `soort` | ambtenaar, jurist |
| `eis-toevoegen` | `titel`, `tekst`, `reden`, `soort` | ambtenaar, jurist |
| `gegevenssoort-wijzigen` | `van`, `naar` (`weg` of een soort), `reden` | ambtenaar |
| `kantoor-besluit` | `over` (`toegevoegde-eis`, `weggehaalde-eis`, `niveau`), `besluit`, `voorIedereen`, `door` | Kantoor |
| `doelniveau-wijzigen` | `doel`, `niveau`, `reden` | ambtenaar (backend) |
| `voorstel-beoordelen` | `oordeel` (`akkoord`, `andere-waarde`, `afwijzen`), `waarde`, `reden`, `door`; `wie: "taalmodel"` voor een oordeel op naam van een AI | ambtenaar |
| `signaal-taalmodel` | | systeem |

### Verwachtingen

`{ "meet": "<meting>", <vergelijking>, "vindplaats": "<pad>:<regel>[-<regel>][; …]", "waarom": "<één zin>" }`

Vergelijkingen: `is`, `minstens`, `hoogstens`, `bevat`, `bevatNiet`, `leeg`, `isMeting` (gelijk aan een andere meting van hetzelfde systeem).

| Meting | Wat het is |
|---|---|
| `niveau.K`, `.D`, `.eis`, `.streef`, `.geldend` | de uitkomst van de matrix; `geldend` is het niveau waarmee de eisen worden gekozen |
| `niveau.twijfel`, `.uitleg`, `.aangeboden`, `.geen`, `.geweigerd` | melding bij onbekend, de uitleg op het scherm, welke niveaus te kiezen zijn, geen niveau, invoer geweigerd |
| `matrix.K1` … `matrix.K4`, `matrix.streefK4` | de zestien cellen, per rij de eis bij D1 t/m D4 |
| `eisen.aantal`, `.ids`, `.afgevallen`, `.totaal` | het aantal dat de ambtenaar ziet, de gekozen eisen, de afvallers, samen |
| `eisen.zonderBron`, `.afgevallenZonderReden`, `.wettelijkAfgevallenOpScope`, `.openVragen` | herleidbaarheid en de wettelijke ondergrens |
| `eisen.geweigerd`, `.onbekendeSoortGemeld`, `vergelijk.*` | bij een losse selectie |
| `document.aantal`, `.ontbreekt`, `.extra`, `.bevatToegevoegd`, `.toontBron`, `.tekst` | het sjabloon tegenover het scherm |
| `export.aantal`, `.bevatToegevoegd` | de gegevensexport |
| `status.definitiefMag`, `.conceptMag`, `.definitiefZonderKantoor` | de poort naar definitief |
| `kantoor.open`, `.vooringevuld`, `.besluitVerwerkt`, `.voorBibliotheek` | wat bij het Kantoor ligt en wat terugkomt |
| `botsing.aantal` | meldingen dat een richtlijn botst met een SEAL-eis |
| `handeling.N.aanvaard` | is handeling N (vanaf 1) aanvaard of geweigerd |
| `rondreis.gelijk` | opslaan en weer inlezen geeft dezelfde tender |
| `meetbaar.*`, `opname.eisen.*`, `casus.niveau`, `uitvoer.svbOfAtlasVelden` | de backend: open plekken, citaten, zekerheid, opnames, interne velden |

## Eerlijkheid van de koppelstukken

- Een koppelstuk doet alleen wat een gebruiker op die pagina of via die API kan doen. Een functie zonder knop (zoals `CS.niveau.verlaag` in de wizard) wordt niet aangeroepen.
- De eenvoudige site wordt bediend via haar eigen klik- en wijzigfuncties op een nagebootste pagina, zodat de controles van de site zelf gelden.
- Kan een systeem een scenario niet uitvoeren omdat de functie er niet is, dan is dat "bestaat niet". Een fout in het koppelstuk zelf is een MEETLATFOUT en telt voor geen enkel systeem.
- Elk gefaald scenario van de oude systemen is met de hand nagekeken tegen het controlerapport of de code. Waar de meting iets anders ziet dan een rapport, staat dat in `niet-opgenomen.md`.

## Het koppelstuk kern

`koppelstukken/kern.mjs` is geschreven tegen het publieke oppervlak van `kern/index.js` (achttien functies) en de vormen in `kern/typen.js`, zoals die op 10 december 2026 op branch `t3/kern-en-schermen` staan. Op de branch van deze map bestaat `kern/index.js` nog niet; dan telt elk scenario als "bestaat niet". Een functie die 'nog niet gebouwd' gooit telt ook zo. Een `KernFout` bij een handeling is "niet aanvaard"; elke andere fout uit de kern telt als gefaald.

Het koppelstuk neemt vier dingen aan. Ze staan als blok `AANNAME 1` t/m `4` bovenin het bestand en zijn daar in een paar minuten aan te passen.

1. **Van scenario naar `Invoer`.** Genoemde gegevenssoorten zijn 'ja', de rest 'nee'; `onbekend` of een kolom die niet te plaatsen is maakt de rest 'weet-ik-niet'. Een tweede tendersoort uit een casus gaat niet mee, want `Invoer` kent er één. Staat een casus in `naslag().voorbeelden`, dan rekent het scenario met die invoer van de kern zelf.
2. **De beginstand van het Kantoor.** Elk dossier begint met een bibliotheekstand waarin het Kantoor de hele bibliotheek rechtmatig heeft verklaard. Zonder die stand wordt in de kern niets definitief, en de scenario's gaan over wat daarna gebeurt. `status.definitiefZonderKantoor` en `kantoor.vooringevuld` meten juist zonder die stand.
3. **Onder het oppervlak, alleen voor de regelscenario's over K en over verhogingen na de cel** (R02 t/m R07, R15 t/m R19, R21). Het oppervlak rekent met tendersoorten uit de bundel; een losse toets past daar niet in. Het koppelstuk roept daarom `kern/niveau.js` (`bepaalNiveau(bundel, invoer)`) aan met een kopie van `BUNDEL` uit `kern/gegevens/bundel.js` waar één proefsoort in staat, zoals de tests van de kern zelf doen. Voor een wettelijk minimum en integriteit krijgt de proefsoort de velden `wettelijk_minimum`, `wettelijk_bron` en `integriteit_max`.
4. **De V-vragen als gegevenssoorten.** V1, V2, V7 → `bestuurlijk_geheim`, V3 → `levensgevaar`, V4 → `beveiligingsinformatie`, V5 → `persoonsgegevens`, V6 → `wettelijk`, V8 → `openbaar`. Het aantal BSN's (grens 1.000) kent de kern niet; R12 en R13 zijn daar "bestaat niet".

Verder: "wat bij het Kantoor ligt" is het aantal open zaken over een wijziging nadat het dossier is ingestuurd (`stuurNaarKantoor`); het aantal eisen "op het scherm" is `maakDocument(dossier).tellingen.gekozen`; de bronnen voor `maakMeetbaar` komen uit `systeem/data/corpus.json`.

### Proef op 10 december 2026

Zolang `index.js` niets uitvoert, is het koppelstuk beproefd tegen de voorlopige uitvoering:

```
node kern/test/draai-scenarios.mjs --systeem kern --kern <werkmap van t3/kern-en-schermen>/kern/voorlopig-node.js
```

Uitkomst: 72 van 108 geslaagd, 36 gefaald waarvan 15 "bestaat niet" (vooral `kern/niveau.js` en `gegevens/bundel.js`, die daar nog niet staan). Met `niveau.js` van branch `t3/niveau-en-eisen` en de bundel van `t3/gegevensbundel-bouwstap` ernaast: 80 van 108. Wat dan nog faalt, in het kort:

| Scenario's | Wat de kern doet | Wat de documenten zeggen |
|---|---|---|
| T01 t/m T14 | de tabel per soort zonder de correcties uit de controlerapporten | D3 of K4 voor deze soorten |
| C03, C04, C06, C07 | 71 en 63 eisen met één tendersoort | 73 en 79 (de casus heeft een tweede soort) |
| A02 | een weggehaalde gewone eis gaat alleen bij "fout in het systeem" naar het Kantoor | elke + of − gaat naar het Kantoor |
| R11 | 'weet-ik-niet' rekent met de hoogste waarde van dát antwoord (D2) | onbekend is voorlopig D4 |
| R07 | een tabelregel zonder b loopt vast | een ontbrekend antwoord telt als de hoogste waarde |
| R15, R16 | geen wettelijk minimum per soort | minimum geldt, en zonder vindplaats wordt het geweigerd |
| R12, R13 | geen invoer voor het aantal BSN's | grens van 1.000 personen |
| S04 | 42 open plekken zonder meetregel | elke open plek is bekend |

Dit zijn uitkomsten van de voorlopige kern, bedoeld om het koppelstuk te beproeven. De echte meting van de kern is `--eis kern` zodra `kern/index.js` op deze branch staat.

## Een scenario toevoegen

1. Zoek de vindplaats in een document van het team. Zegt geen document het, of spreken er twee elkaar tegen: maak het een `besluit-eigenaar` met beide lezingen.
2. Zet het scenario in het bestand van zijn groep, met een nieuw id.
3. Draai `node kern/test/draai-scenarios.mjs --scenario <id>` en kijk bij elk systeem of de uitkomst klopt met wat je met de hand ziet.
4. Draai `--nulmeting` als het scenario over het oude systeem gaat.
