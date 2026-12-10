# Scenario's: de meetlat voor oud en nieuw

Deze map bevat de scenario's waarmee we het oude systeem (wizard, eenvoudige site, backend) en de nieuwe kern langs dezelfde lat legden. De wizard en de eenvoudige site zijn op 10 december 2026 verwijderd ([sites/README.md](../../../sites/README.md)); nu zijn de scenario's de toets voor de kern. Een scenario is gegevens, geen code: een tender in domeintermen, wat een ambtenaar, jurist of het Kantoor doet, en wat de eigen documenten van het team dan verwachten. Bij elke verwachting staat de vindplaats (bestand en regel).

Concept, opgesteld met hulp van AI. Geen juridisch advies.

## Draaien

```
node kern/test/draai-scenarios.mjs --systeem kern             de kern, tabel per groep
node kern/test/draai-scenarios.mjs --systeem kern --eis kern  eindigt met 1 als de kern een scenario niet haalt zonder verklaring (kernAfwijking)
node kern/test/draai-scenarios.mjs --systeem kern --groep niveau   één groep;  --scenario N01  één scenario
node kern/test/draai-scenarios.mjs --systeem kern --kern <pad>     de kern staat ergens anders (bestand of map)
node kern/test/draai-scenarios.mjs --systeem kern --json      de uitkomsten als JSON
```

Geef altijd `--systeem kern` mee. Zonder dat draait de draaier ook de oude systemen (`oud-site-wizard`, `oud-site-eenvoudig`, `oud-systeem`). Hun koppelstuk laadt de verwijderde wizard, dus de run eindigt met 2 ("MEETLATFOUT"). Dat geldt ook voor scenario H09 onder `oud-systeem`.

Draai `--nulmeting` niet: die schrijft `NULMETING.md` opnieuw, nu vol meetlatfouten. De meting van 10 december 2026 gaat dan verloren.

Alleen Node, geen pakketten, geen netwerk, geen taalmodel. De draaier eindigt met 2 als een scenariobestand niet klopt (ontbrekende vindplaats, regelnummer voorbij het einde van het bestand) of als een koppelstuk zelf vastloopt ("MEETLATFOUT"). Dat laatste is een fout van de meetlat, nooit van een systeem.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `01-niveau.json` t/m `09-tabelwaarden.json` | de scenario's, één bestand per groep |
| `koppelstukken/oud-site.mjs` | wizard en eenvoudige site; werkt niet meer, want die code is verwijderd |
| `koppelstukken/oud-systeem.mjs` | de backend in `systeem/src/`, in het geheugen, met het nepmodel |
| `koppelstukken/kern.mjs` | de nieuwe kern via `kern/index.js` |
| `koppelstukken/gemeen.mjs` | gedeelde bouwstenen |
| `NULMETING.md` | de meting van 10 december 2026: het oude systeem en, onder "Na integratie", oud tegen de kern per scenario (gegenereerd, historisch) |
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
  "naam": "Een eis weghalen met reden: hij telt niet meer mee en ligt ter kennisname bij het Kantoor",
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
- `kernAfwijking: { soort, reden }`: waarom de kern dit scenario niet haalt (zie "Een scenario dat de kern niet haalt").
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

`koppelstukken/kern.mjs` roept de kern aan via het publieke oppervlak van `kern/index.js` met de vormen uit `kern/typen.js`. Een `KernFout` bij een handeling is "niet aanvaard"; elke andere fout uit de kern telt als gefaald. De uitkomst per scenario, oud tegen kern, staat in `NULMETING.md` onder "Na integratie".

Het koppelstuk neemt vier dingen aan. Ze staan als blok `AANNAME 1` t/m `4` bovenin het bestand.

1. **Van scenario naar `Invoer`.** Genoemde gegevenssoorten zijn 'ja', de rest 'nee'; `onbekend` of een kolom die niet te plaatsen is maakt de rest 'weet-ik-niet'. Een tweede tendersoort uit een casus (een lijst in `tendersoort`, of `tweedeTendersoort`) gaat mee als `extraTendersoorten`. Staat een casus in `naslag().voorbeelden`, dan rekent het scenario met die invoer van de kern zelf.
2. **De beginstand van het Kantoor.** Elk dossier begint met het voorbeeld-Kantoor van de kern (`voorbeeldKantoor`): één zichtbare zaak waarin een als voorbeeld gemerkte jurist de hele bibliotheek rechtmatig verklaart. Zonder die stand wordt in de kern niets definitief, en de scenario's gaan over wat daarna gebeurt. `status.definitiefZonderKantoor` en `kantoor.vooringevuld` meten juist zonder die stand.
3. **Onder het oppervlak, alleen voor de regelscenario's over K en over verhogingen na de cel** (R02 t/m R07, R15 t/m R19, R21). Het oppervlak rekent met tendersoorten uit de bundel; een losse toets past daar niet in. Het koppelstuk roept daarom `kern/niveau.js` (`bepaalNiveau(bundel, invoer)`) aan met een kopie van `BUNDEL` uit `kern/gegevens/bundel.js` waar één proefsoort in staat, zoals de tests van de kern zelf doen. Voor een wettelijk minimum en integriteit krijgt de proefsoort de velden `wettelijk_minimum`, `wettelijk_bron` en `integriteit_max`.
4. **De V-vragen als gegevenssoorten.** V1, V2, V7 → `bestuurlijk_geheim`, V3 → `levensgevaar`, V4 → `beveiligingsinformatie`, V5 → `persoonsgegevens`, V6 → `wettelijk`, V8 → `openbaar`. Het aantal BSN's (grens 1.000) kent de kern niet; R12 en R13 wachten op besluit R14.

Verder: "wat bij het Kantoor ligt" is het aantal open zaken over een wijziging van dit dossier nadat het is ingestuurd (`stuurNaarKantoor`), ook een zaak ter kennisname; het aantal eisen "op het scherm" is `maakDocument(dossier).tellingen.gekozen`; de bronnen voor `maakMeetbaar` komen uit `systeem/data/corpus.json`; "opslaan en inlezen geeft hetzelfde" vergelijkt op inhoud (`laad` geeft de sleutels in vaste volgorde terug).

### Een scenario dat de kern niet haalt

Haalt de kern een meegeteld scenario niet, dan staat in het scenario een veld `kernAfwijking` met een `soort` en een `reden` in één of twee zinnen:

| `soort` | Betekenis |
|---|---|
| `bewust-anders` | de kern rekent met opzet anders dan het document; de reden verwijst naar waar dat zichtbaar is |
| `wacht-op-besluit` | de eigenaar moet eerst kiezen |
| `nog-niet-gebouwd` | het ontwerp belooft het, maar het is er nog niet |

`node kern/test/draai-scenarios.mjs --systeem kern --eis kern` (ook in `toets.sh`) faalt als de kern een scenario niet haalt zonder zo'n verklaring, en ook als een scenario met een verklaring nu wel slaagt: dan is de verklaring verouderd. Bij een scenario met `besluit-eigenaar` kan `kernLezing` in één zin zeggen waarom de kern een lezing volgt, als dat uit de uitkomst alleen niet blijkt.

## Een scenario toevoegen

1. Zoek de vindplaats in een document van het team. Zegt geen document het, of spreken er twee elkaar tegen: maak het een `besluit-eigenaar` met beide lezingen.
2. Zet het scenario in het bestand van zijn groep, met een nieuw id.
3. Draai `node kern/test/draai-scenarios.mjs --systeem kern --scenario <id>` en kijk of de uitkomst klopt met wat je met de hand ziet.
