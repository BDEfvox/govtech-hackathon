# Wizard en eenvoudige site (niet actief)

> **Niet actief.** De oorspronkelijke site; de actieve variant is `sites/demo/`, die hiervan is afgesplitst. Deze map blijft
> omdat `bouw.py` hier de gegenereerde sitegegevens schrijft en de tests van `kern/` deze rekenregels gebruiken.
> Overzicht van alle varianten: [`sites/README.md`](../README.md).

Statische website zonder server of bundler voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".
De map bevat twee pagina's die alle scripts onder de globale namespace `CS` laden:
- `index.html` — de volledige wizard in vijf stappen (Uitbesteding, Gegevens, Controle, Indeling, Resultaat) met Word-documenten, CSV/JSON-export, archief, onboarding en het zijpaneel Ons systeem.
- `ambtenaar.html` — de eenvoudige vier-stappensite met eigen opmaak (`eenvoudig.css`, `js/eenvoudig.js`).

## Openen en bouwen
Open `sites/wizard/index.html` of `sites/wizard/ambtenaar.html` rechtstreeks vanaf schijf in een browser (`file://`, werkt zonder server en zonder internet).

Een losse één-bestandsversie van beide pagina's (stylesheets, scripts en lettertypen ingesloten) staat in `sites/wizard/dist/` (in git, zodat iemand één bestand kan downloaden en openen). Bouw hem opnieuw na elke wijziging in `sites/wizard/`; `bouw.py --controleer` en `test_vormgeving` falen als hij achterloopt:
```
python3 sites/wizard/bouw.py
```

## Testen
Alle site-tests in één opdracht (draait elk `test_*.js`-bestand in een eigen Node-proces):
```
node sites/wizard/tests/alles.js
```
Aanvullende controles:
```
node sites/wizard/tests/test_vormgeving.js          # controleert schil, stijlen, contrast en (indien gebouwd) dist/index.html
cd systeem && npm run doorklik:site         # klikt de site door in Chrome headless (390 en 1280 px)
```

## Uitgangspunten
- Beslismodel met uitgeschreven regels (`js/regels.js`, `js/indeling.js`, `js/combinatieregels.js`, `js/matrix.js`, `js/selectie.js`). Geen taalmodel beslist over niveau, classificatie of eisenselectie.
- Vrije tekst kan optioneel door een taalmodel worden omgezet naar ingevulde vragen (`js/vertaler.js`); de gebruiker controleert het voorstel en zonder taalmodel geldt een terugval op trefwoorden.
- Van aangeleverde Excel- of CSV-bestanden worden alleen de kolomkoppen gelezen, in de browser (`js/lezer.js`).
- Elke eis heeft een bron en motivering; elke weggevallen eis heeft een reden.
- Eigen voorbeeldmatrix en voorbeelddrempels; geen materiaal dat alleen op Alkemio is gedeeld.

## Overzicht van modules (`js/`)

### Data (handgeschreven)
- `organisaties.js` — Overheidsorganisaties per bestuurslaag.
- `catalogus-algemeen.js` — Algemene gegevenscatalogus met trefwoorden.
- `catalogus-gemeente.js` — Gemeentelijke gegevenscatalogus met trefwoorden.
- `catalogus-rijk.js` — Rijksbrede gegevenscatalogus met trefwoorden.
- `regels.js` — Gegevenssoorten, SEAL-niveaus, BIV-schaal, beslisregels en wet-links.
- `combinatieregels.js` — Veldgroepen, combinatieregels en koppelsleutels voor kruisbesmetting.
- `casussen.js` — Voorbeeldcasussen (onder meer BAG, GGD, hosting en e-Depot).
- `verfijningen.js` — Optionele kenmerken per tendersoort en groep (de vinkjes onder "Meer" in stap Uitbesteding). De keuze wordt bewaard; geen module leidt er nog eisen uit af.

### Gegenereerd (`sites/wizard/tools/` en `sites/wizard/bouw.py`)
- `tendersoorten.js` — Lijst van tendersoorten en groepen.
- `tenderinvoer.js` — Vragen per tendersoort (uit `invoer-per-tendersoort.yaml`).
- `selectieregels.js` — Eisen en selectieregels voor `selectie.js` (uit `contracten/regels/`).
- `sjabloon-teksten.js` — Teksten van artikelen, bijlagen en SVB-maatregelen voor Word-documenten.
- `matrix-regels.js` — K×D-tabel per tendersoort en matrixregels (uit `kd-per-soort.yaml`).
- `vergelijkbare-tenders.js` — Eerdere TenderNed-aanbestedingen per soort (uit `onderzoek/tenders-ingedeeld.xlsx`).
- `kantoor-status.js` — Actuele behandelstatus van meldingen bij het Kantoor (uit Wetwacht).
- `bijlagen-data.js` — Bijlageteksten en standaardbepalingen voor `ambtenaar.html`.

### Logica
- `hulp.js` — Gedeelde hulpfuncties voor de wizard (`CS.hulp`, `CS.esc`); laadt als eerste script in `index.html`.
- `indeling.js` — Kolomnaamherkenning, gegevensgroepen, combinatieregels, kruisbesmetting en compartimenten.
- `lezer.js` — Leest alleen kolomkoppen uit `.xlsx`- en `.csv`-bestanden in de browser.
- `sjabloon.js` — Bouwt Programma van Eisen, motivering, contractsjabloon, verantwoording en Word-downloads (ook zelfstandig bruikbaar).
- `selectie.js` — Deterministische eisenselectie, SVB-tellingen en CSV/JSON-export (ook zelfstandig bruikbaar).
- `herkenning.js` — Herkent tendersoort en gegevens uit vrije tekst op basis van vaste trefwoorden.
- `matrix.js` — K×D-matrixberekening voor SEAL-eis- en streefniveau.
- `niveau.js` — Enige plek voor het SEAL-voorstel in de wizard (uit `CS.matrix`), het bevestigen of zelf kiezen van het niveau en de invoer voor `selectie.js`.
- `vertaler.js` — Zet vrije tekst om naar ingevulde vragen via trefwoorden of (optioneel) taalmodel.
- `documentinvoer.js` — Leest tekst uit Word (`.docx`), PDF en plaktekst in de browser zonder netwerk.
- `aanbevelingen.js` — Zoekt vergelijkbare eerdere aanbestedingen en onderwerpen bij vrije tekst.
- `geheugen.js` — Bewaart eerdere indelingen en het tenderarchief per organisatie in `localStorage`.
- `kantoor.js` — Wachtrij en JSON-terugkoppeling van weggelaten/toegevoegde eisen naar het Kantoor.
- `register.js` — Verantwoordingsregister per tender met overzichten per wet en voor bestuursrapportage.
- `consensus.js` — Team-onboarding om organisatienormen voor BIV en kritikaliteit vast te stellen.
- `ons-systeem.js` — Koppeling en zijpaneel naar de meetbare API van `systeem/` (optioneel, werkt ook offline).

### Schermen en aansturing
- `app.js` — Navigatie, state-beheer, sessie-opslag en casuslader voor `index.html`.
- `schermen-a.js` — Schermen Uitbesteding, Gegevens en Controle.
- `schermen-b.js` — Schermen Indeling (één niveau voor het hele systeem: voorstel bevestigen of zelf kiezen) en Resultaat (eisen, downloads, export en Kantoor-acties).
- `schermen-archief.js` — Overzicht en hergebruik van bewaarde tenders.
- `schermen-onboarding.js` — Schermen voor team-onboarding (`consensus.js`).
- `eenvoudig.js` — De vier-stappensite voor `ambtenaar.html`.

## Eén route
De wizard heeft één route: de vijf stappen, met in stap Indeling één SEAL-niveau voor het hele systeem. Deze onderdelen zijn op 10 december 2026 uit de code gehaald, omdat geen scherm ze meer bereikte:
- de ingang "Ik weet het niveau al" en de vragenlijst van de SEAL-formule (`schermen-formule.js`, `sealformule.js`, `sealformule-regels.js`);
- de lichte route voor tendersoorten met korte vragen;
- de schermen per compartiment: gegevens verplaatsen, de keuze van de contractopzet (splitsadvies), eisen wijzigen of toevoegen, aftekenen en de voorvertoning van het document;
- `leren.js` en de knop "Download geleerde aanpassingen".

Een bewaarde toestand uit die tijd laadt nog: `CS.migreerState` zet de ingang op de vijf stappen en de vervallen velden worden niet meer gelezen. Eisen weghalen of toevoegen gaat via het Kantoor (`kantoor.js`).

## Vormgeving
De wizard (`index.html`) volgt de vormgeving van rijksoverheid.nl: witte kop met het merk in het midden, blauwe balk met kruimelpad en paginatitel, tekst in een kolom van 768 px en blauwe voet. Ontwerpwaarden staan bovenaan `stijl.css`:
- `stijl.css`: ontwerpwaarden, basis en paginaschil.
- `stijl-formulier.css`: knoppen en formulieren.
- `stijl-inhoud.css`: meldingen, tabellen, labels, kaarten, uitklappers en downloads.
- `stijl-paneel.css`: het paneel Ons systeem, onboarding en archief.
- Lettertype: Source Sans 3 (`lettertypen/`, SIL Open Font License, zie `lettertypen/OFL.txt`). RijksSans en het Rijkslogo zijn van de Rijksoverheid en staan niet in deze site.
- De regel "Geen officiële website van de overheid" blijft op elk scherm zichtbaar.
- De eenvoudige site (`ambtenaar.html`, `eenvoudig.css`) heeft een eigen opmaak.
- Nieuwe schermen in dezelfde stijl: zie `VORMGEVING.md`.

| Was | Is nu |
| --- | --- |
| ![Startscherm in de oude vormgeving](vormgeving/oud-start.png) | ![Startscherm in de nieuwe vormgeving](vormgeving/nieuw-start.png) |
| ![Resultaatscherm in de oude vormgeving](vormgeving/oud-resultaat.png) | ![Resultaatscherm in de nieuwe vormgeving](vormgeving/nieuw-resultaat.png) |

De schermfoto's in `vormgeving/` zijn van 10 december 2026 (casus BAG, 1280 px breed). Meer: `vormgeving/nieuw-indeling.png` en `vormgeving/nieuw-telefoon.png` (390 px).

## Documentinvoer (Word, PDF, geplakte tekst)
`js/documentinvoer.js` is geladen in zowel `index.html` als `ambtenaar.html`. Alles gebeurt in de browser, zonder netwerk en zonder externe bibliotheken; geüploade bestanden worden niet bewaard.
```
CS.documentinvoer.leesDocument(file)                  // Promise -> { soort:'docx'|'pdf'|'tekst', bestandsnaam, tekst, tekens, waarschuwingen, afgekapt }
CS.documentinvoer.leesTekst(string)                   // geplakte tekst -> zelfde vorm
CS.documentinvoer.naarVoorstel(tekst, tenderId, opt)  // Promise -> { status:'voorstel', waarden, bron, velden, kolommen, stukken }
CS.documentinvoer.bevestig(voorstel, ids?, tenderId?) // alleen goedgekeurde waarden (+ kolommen)
```
- Onleesbare bestanden geven een `Error` met `e.documentFout === true` en een Nederlandse melding.
- Grenzen: PDF alleen met tekstlaag (geen OCR, geen versleuteling, geen LZW); oud `.doc` wordt niet gelezen; lange tekst wordt in stukken van 3800 tekens verwerkt (max. 40.000 tekens).

## Koppeling met de K×D-matrix en het verantwoordingsregister
- `js/niveau.js` is de enige plek waar het SEAL-voorstel voor de wizard ontstaat (`voorstel(state)`, via `CS.matrix.voorstel`). Zonder tendersoort en zonder gegevens is er geen voorstel. Andere modules lezen het voorstel alleen.
- `js/register.js` legt per tender het profielbesluit, de gekozen eisen, Kantoor-uitzonderingen en weggehaalde eisen (restrisico's) één keer vast en leidt daar overzichten voor bestuursrapportage, Cbw/NIS2, Wwke, Rijkscloudbeleid en AVG uit af, opgeslagen per browser (`localStorage`).

## Status en licentie
Concept. De juridische teksten, gegevensindeling, combinatieregels en drempelwaarden zijn niet door een jurist getoetst. De uitvoer is geen juridisch advies. Geheugen, archief, onboarding en register werken lokaal per browser (`localStorage`).

Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
