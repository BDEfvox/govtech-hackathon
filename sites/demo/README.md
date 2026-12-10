# Demo-site (actief)

> **Actieve werkvariant.** Dit is de enige actieve site. De pitch en de inzending gebruiken deze variant.
> Zie het [overzicht van de sitevarianten](../README.md).

# Contractsjablonen op maat

Klikbare website (zonder server) voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".

Live: <https://ons-systeem.goals-app.workers.dev>

Een ambtenaar kiest wat de organisatie inkoopt en geeft alleen kolomkoppen van de gegevens. De site bepaalt het SEAL-niveau (matrix K x D, met laag V) en stelt de eisenset samen in de huisstijl van de organisatie, met een reden bij elke eis en bij elke eis die afvalt. Afwijken van het niveau of een eis weghalen kan alleen met onderbouwing.

## Wat de demo doet

- Kies in stap 1 een organisatie en wat zij uitbesteedt. Niet verplicht: de toetsvragen B3, B4 en B7, de keuze kritiek, kern of ondersteunend, de overstaptijd naar een andere aanbieder, en context en richtlijnen.
- Geef de gegevens aan. Bij een gegevensbestand leest de browser alleen de kolomkoppen.
- Bekijk het voorgestelde SEAL-niveau en de reden. Het hoogste van K (kritikaliteit), D (gegevens) en V (vervangbaarheid) telt, met SEAL-2 als vloer (zie hieronder). Een afwijkend niveau vraagt een onderbouwing en een naam.
- Bekijk de eisen met bron en de afvallers met reden. Pas eisen aan met een reden en laat de jurist ze aftekenen.
- Print het rapport met motivering of download het contract als Word-bestand in de huisstijl van de organisatie.
- Beoordeel de **tenderspecifieke eisen** (zie hieronder).

## K, D en V

- De vaste K van de soort tender is de ondergrens; de antwoorden in stap 1 kunnen K alleen verhogen.
- D volgt uit de soort tender en de soort gegevens; de hoogste telt.
- V1 en V2 voegen niets toe boven de vloer. V3 vraagt minstens SEAL-3, V4 SEAL-3 met SEAL-4 als streef. De vaste V van de soort is de ondergrens.

De regels staan in `js/matrix.js`. Zie ook de [matrix K × D](../../seal-formule/matrix-k-d.yaml); die bevat laag V niet, die zit alleen in `js/matrix.js`. De [verdeling over 7.815 tenders](../../seal-formule/verdeling-matrix.md) is met dezelfde code berekend.

Het Kantoor is een concept. Markeert u een aanpassing als “fout in het systeem”, dan toont het rapport een “Voorstel voor het Kantoor”
als volgende stap; het Kantoor zelf is niet gebouwd.

## Tenderspecifieke eisen

Bij een context van minstens 20 tekens vraagt de site op de achtergrond voorstellen aan
`POST /api/tenderspecifiek` van de [backend](../../systeem/) (live: `https://ons-systeem.goals-app.workers.dev`): een taalmodel stelt ze op uit de context en openbare
normbronnen, Metis controleert ze. **De contexttekst, de soort tender en de naam van de organisatie verlaten dan de
computer**; dat staat bij het invoerveld. In de browser staat geen sleutel.

Het zijn voorstellen: alleen wat de ambtenaar aanneemt, komt in rapport, print, Word, CSV en JSON, en de jurist tekent
het per eis af. Niveau en vaste selectie veranderen er niet door. Deepseek (via GreenPT) stelt
hoogstens vijf eisen voor. Metis stelt per eis zes vragen; de zwakste schakel is de kans van de eis, onder 50% volgt een
vlag. De site toont geen percentages, alleen de vlag. De backend heeft een limiet tegen misbruik. De schone tender (Word)
bevat de artikelen zonder verantwoording; bron, citaat en een eventuele Metis-vlag staan in het rapport en in Word met
motivering.

- Ander adres: `?api=http://127.0.0.1:8787` of localStorage `cs-ts-api`.
- Zien met testdata: `node tests/nep-tenderspecifiek.js` en open
  `dist/index.html?api=http://127.0.0.1:8911#voorbeeld=zaaksysteem`.
- Opnames van live runs voor de voorbeelden staan in `js/tenderspecifiek-opnames.js` (daarna opnieuw bouwen). Ze
  verschijnen alleen als de live aanroep mislukt, met de melding dat het een opname is.

## Open plekken invullen uit bronnen

Op het resultaatscherm staat het paneel “Open plekken invullen uit bronnen” (`js/open-plekken.js`). U start het zelf; het
roept de live [backend](../../systeem/CONTRACT.md) aan en kost tokens. Het taalmodel stelt per grootheid een waarde voor met een
letterlijk citaat, Metis controleert en vlagt twijfel (geen aparte kans per waarde; de uitleg bij een vlag noemt de kans van Metis als getal, bijv. 'kans 0,21'), en u kiest Akkoord, Andere waarde of Afwijzen. Alleen een goedgekeurde waarde
vervangt de standaardwaarde in de contracttekst (scherm, print en Word), met bronvermelding. Past een waarde niet bij de eenheid
van een open plek, of is de artikeltekst aangepast, dan komt zij in de bijlage “Waarden uit bronnen”.

- Ander adres: `dist/index.html?api=http://127.0.0.1:8787` (zet `?api=` vóór `#voorbeeld=`). Er staat geen sleutel in de browser.
- Is de live AI niet bereikbaar, dan meldt het paneel dat. “Toon opname” laat een eerdere live run alleen zien; die komt niet in het contract.
- De opnames staan in `js/open-plekken-opname.js` (maken: `node sites/demo/maak_opname.js`).

## Openen
Open `dist/index.html` in een browser (één bestand), of `index.html` in deze map. Niveau, selectie en rapport werken zonder
internet; voor tenderspecifieke eisen en open plekken uit bronnen is de backend nodig.

## Uitgangspunten
- Vaste, uitgeschreven regels (`js/matrix.js`, `js/indeling.js`, `js/selectie.js`) bepalen niveau, classificatie en selectie. Een taalmodel stelt alleen tenderspecifieke eisen en waarden voor open plekken voor. Een ambtenaar of jurist beslist.
- Van aangeleverde gegevensbestanden worden alleen de kolomkoppen gelezen, in de browser.
- Elke eis heeft een bron en een motivering; elke weggevallen eis heeft een reden.
- Eigen voorbeeldmatrix en voorbeelddrempels; geen materiaal dat alleen op Alkemio is gedeeld.

## Vormgeving
Vormgeving naar rijksoverheid.nl (overgenomen van de inmiddels verwijderde wizard, lettertype Source Sans 3 in `lettertypen/`):
`stijl.css`, `stijl-formulier.css`, `stijl-inhoud.css` en `stijl-paneel.css` zijn kopieën daarvan. Wat alleen de demo heeft
(rapport, aftekenen, matrix, kruimelpad in de blauwe balk) staat in `stijl-demo.css`. Het rapport houdt de huisstijl van de organisatie.

## Bouwen en testen
In deze map (`sites/demo/`):
```
python3 bouw.py                 # maakt alleen dist/index.html; gegevens opnieuw genereren: python3 bouw.py in de repo-root
for t in tests/test_*.js; do node $t || echo MISLUKT $t; done
```
`tests/test_sjabloon.js` herschrijft de voorbeeldbestanden in `tests/uitvoer/`. `./toets.sh` in de repo-root draait de
tests daarom op een kopie.

## Status
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
