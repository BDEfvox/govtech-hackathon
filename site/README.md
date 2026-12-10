# Contractsjablonen op maat

Klikbare website (zonder server) voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".
Een ambtenaar kiest de tender, levert alleen kolomkoppen aan en krijgt per SEAL-niveau een eisenset met motivering.

## Openen
Open `dist/index.html` in een browser (één bestand, werkt zonder internet), of `index.html` in deze map.

## Uitgangspunten
- Vrije tekst kan door een taalmodel worden omgezet naar ingevulde vragen (`js/vertaler.js`); de gebruiker controleert die en het taalmodel beslist niets. Zonder taalmodel werkt een terugval op trefwoorden.
- Beslismodel met uitgeschreven regels (`js/regels.js`, `js/indeling.js`, `js/combinatieregels.js`). Geen taalmodel beslist over niveau, classificatie of selectie.
- Van aangeleverde bestanden worden alleen de kolomkoppen gelezen, in de browser.
- Elke eis heeft een bron en een motivering; elke weggevallen eis heeft een reden.
- Eigen voorbeeldmatrix en voorbeelddrempels; geen materiaal dat alleen op Alkemio is gedeeld.

## Bouwen en testen
```
python3 bouw.py                 # maakt dist/index.html (stylesheets, scripts en lettertype ingesloten)
for t in indeling lezer eisen v5 consensus combinaties v9 demo herkenning sjabloon v12; do node tests/test_$t.js; done
cd ../systeem && npm run doorklik:site   # klikt de site door in Chrome headless, op 390 en 1280 px
```

## Vormgeving
De site volgt de vormgeving van rijksoverheid.nl: witte kop met het merk in het midden, een blauwe balk met kruimelpad en paginatitel, tekst in een kolom van 768 px en een blauwe voet. Kleuren, lettergroottes, regelhoogtes en witruimte zijn op 9 december 2026 gemeten op een nieuwsbericht van rijksoverheid.nl en staan als waarden bovenaan `stijl.css`.
- `stijl.css`: ontwerpwaarden, basis en de paginaschil. `stijl-formulier.css`: knoppen en formulieren. `stijl-inhoud.css`: meldingen, tabellen, kaarten, eisen. `stijl-paneel.css`: het paneel Ons systeem, onboarding en archief. Gebruik in nieuwe regels alleen de waarden uit `stijl.css`.
- Lettertype: Source Sans 3 (`lettertypen/`, SIL Open Font License, zie `lettertypen/OFL.txt`). Het lettertype RijksSans en het Rijkslogo zijn van de Rijksoverheid en staan niet in deze site. Source Sans 3 wijkt in breedte en letterhoogte 1 tot 3% af van RijksSans.
- De grijze regel bovenaan ("Geen officiële website van de overheid") blijft op elk scherm staan, juist omdat de pagina op een overheidssite lijkt.
- De eenvoudige site (`ambtenaar.html`, `eenvoudig.css`) heeft nog haar eigen opmaak en gebruikt deze stylesheets niet.
- Snel kijken: open `dist/index.html` in een browser (werkt zonder server en zonder internet).
- Nieuwe schermen bouwen in dezelfde stijl: zie `VORMGEVING.md` (ontwerpwaarden, bouwstenen met voorbeeld-HTML, toegankelijkheid).
- `node tests/test_vormgeving.js` bewaakt de vormgeving zonder browser: de schil, de ontwerpwaarden, het contrast van de kleuren en of `dist/index.html` bij is.

| Was | Is nu |
| --- | --- |
| ![Startscherm in de oude vormgeving](vormgeving/oud-start.png) | ![Startscherm in de nieuwe vormgeving](vormgeving/nieuw-start.png) |
| ![Resultaatscherm in de oude vormgeving](vormgeving/oud-resultaat.png) | ![Resultaatscherm in de nieuwe vormgeving](vormgeving/nieuw-resultaat.png) |

De schermfoto's in `vormgeving/` zijn van 10 december 2026 (casus BAG, 1280 px breed). Meer: `vormgeving/nieuw-indeling.png` en `vormgeving/nieuw-telefoon.png` (390 px).

## Status
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.

## Documentinvoer (Word, PDF, geplakte tekst)
Losse module `js/documentinvoer.js` (nog niet in `index.html` opgenomen; laad na `tenderinvoer.js` en `vertaler.js`). Alles gebeurt in de browser, zonder netwerk en zonder bibliotheken. Het bestand wordt niet bewaard.
```
CS.documentinvoer.leesDocument(file)            // Promise -> { soort:'docx'|'pdf'|'tekst', bestandsnaam, tekst, tekens, waarschuwingen, afgekapt }
CS.documentinvoer.leesTekst(string)             // geplakte tekst -> zelfde vorm
CS.documentinvoer.naarVoorstel(tekst, tenderId, { taalmodel: true })
                                                // Promise -> { status:'voorstel', waarden, bron:'taalmodel'|'trefwoorden'|'gemengd', velden, kolommen, stukken }
CS.documentinvoer.bevestig(voorstel, ids?, tenderId?) // alleen de door de gebruiker goedgekeurde waarden (+ kolommen)
```
- Onleesbare bestanden geven een `Error` met `e.documentFout === true` en een Nederlandse melding (wachtwoord, oud .doc, scan zonder tekst, te groot, kapot).
- Het taalmodel (via `vertaler.js`) mag alleen bekende velden voorstellen; antwoorden worden gevalideerd. Zonder taalmodel of met `{ taalmodel: false }` gelden trefwoorden. Niveau, classificatie en selectie blijven bij de vaste regels, nadat de gebruiker het voorstel heeft bevestigd.
- Grenzen: PDF alleen met tekstlaag (geen OCR, geen versleuteling, geen LZW); `.doc` wordt niet gelezen; tabellen komen als tekst, zonder opmaak. Lange tekst wordt in stukken van 3800 tekens verwerkt (max. 40.000 tekens).
- Testen: `python3 tests/documentinvoer/maak_fixtures.py && node tests/test_documentinvoer.js`

## Koppeling met de K x D-matrix
- `js/niveau.js` is de enige plek waar het SEAL-voorstel ontstaat (`voorstel(state)`, via `CS.niveau.selecteer`).
- Andere bestanden (schermen, export, Kantoor) lezen dat voorstel alleen; ze berekenen zelf geen niveau.
- Als de K x D-matrix klaar is, vervang dan alleen `voorstel(state)` in `js/niveau.js`. Nu rekent die met `kalibratieInvoer` en `CS.sealformule.bereken`.
- Houd de uitvoer gelijk: `{ niveau, bron, redenen, ... }`; `gegevensHoogste` blijft de gegevensklasse leveren.
- De rest van de site hoeft dan niet te veranderen.

## Verantwoordingsregister (bonus C6)

`js/register.js` legt per tender één keer vast: het profielbesluit (SEAL-niveau, voorstel, onderbouwing), de gekozen eisen als maatregelen (met bron), elke +/− bij het Kantoor als uitzondering en elke weggehaalde eis als restrisico (geaccepteerd zodra het Kantoor goedkeurt). Uit dat ene register volgen overzichten voor de bestuursrapportage, Cbw/NIS2, Wwke, Rijkscloudbeleid en AVG; elk overzicht verwijst naar records, er wordt niets opnieuw ingevoerd. De indeling per wet gaat met vaste trefwoorden op de bron van de eis, zonder LLM. Of een wet voor de organisatie geldt beoordeelt de jurist. Knop "Verantwoordingsregister" bij de downloads; het register telt tenders op in de browser (localStorage). Tests: `node tests/test_register.js`.
