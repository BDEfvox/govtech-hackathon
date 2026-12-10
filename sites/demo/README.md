# Demo-site (actief)

> **Actieve werkvariant.** Dit is de enige actieve site. De pitch en de inzending gebruiken deze variant.
> Zie het [overzicht van de sitevarianten](../README.md).

# Contractsjablonen op maat

## Wat de demo doet

- Kies een organisatie en geef aan wat zij uitbesteedt. Bij een gegevensbestand leest de browser alleen de kolomkoppen.
- Bekijk het voorgestelde SEAL-niveau en de reden. Matrix K × D v2 heeft SEAL-2 als vloer. Een afwijkend niveau vraagt een onderbouwing en een naam. Zie de [matrix](../../seal-formule/matrix-k-d.yaml) en de [verdeling over 7.815 tenders](../../seal-formule/verdeling-matrix.md).
- Bekijk de eisen met bron en de afvallers met reden. Pas eisen aan met een reden en laat de jurist ze aftekenen.
- Print het rapport met motivering of download het contract als Word-bestand in de huisstijl van de organisatie.
- Beoordeel de **tenderspecifieke eisen** (zie hieronder).

Het Kantoor is een concept. Markeert u een aanpassing als “fout in het systeem”, dan toont het rapport een “Voorstel voor het Kantoor”
met een status en drie eerdere besluiten als gelabelde voorbeelddata (`js/kantoor-voorbeeld.js`). Dat zijn geen echte beoordelingen. De [werkbank](../schermen/werkbank/) is een inactief prototype.

## Tenderspecifieke eisen

Bij een context van minstens 20 tekens vraagt de site op de achtergrond voorstellen aan
`POST /api/tenderspecifiek` van de [backend](../../systeem/): een taalmodel stelt ze op uit de context en openbare
normbronnen, Metis controleert ze. **De contexttekst, de soort tender en de naam van de organisatie verlaten dan de
computer**; dat staat bij het invoerveld. In de browser staat geen sleutel.

Het zijn voorstellen: alleen wat de ambtenaar aanneemt, komt in rapport, print, Word, CSV en JSON, en de jurist tekent
het per eis af. Niveau en vaste selectie veranderen er niet door. De schone tender (Word) bevat de artikelen zonder
verantwoording; bron, citaat en Metis-kans staan in het rapport en in Word met motivering.

- Ander adres: `?api=http://127.0.0.1:8795` of localStorage `cs-ts-api`.
- Zien met testdata: `node tests/nep-tenderspecifiek.js` en open
  `dist/index.html?api=http://127.0.0.1:8911#voorbeeld=zaaksysteem`.
- Opnames van live runs voor de voorbeelden staan in `js/tenderspecifiek-opnames.js` (daarna opnieuw bouwen). Ze
  verschijnen alleen als de live aanroep mislukt, met de melding dat het een opname is.

## Open plekken invullen uit bronnen

Op het resultaatscherm staat het paneel “Open plekken invullen uit bronnen” (`js/open-plekken.js`). U start het zelf; het
roept de live [backend](../../systeem/CONTRACT.md) aan en kost tokens. Het taalmodel stelt per grootheid een waarde voor met een
letterlijk citaat, Metis geeft een kans en vlaggen, en u kiest Akkoord, Andere waarde of Afwijzen. Alleen een goedgekeurde waarde
vervangt de standaardwaarde in de contracttekst (scherm, print en Word), met bronvermelding. Past een waarde niet bij de eenheid
van een open plek, of is de artikeltekst aangepast, dan komt zij in de bijlage “Waarden uit bronnen”.

- Ander adres: `dist/index.html?api=http://localhost:8795` (zet `?api=` vóór `#voorbeeld=`). Er staat geen sleutel in de browser.
- Is de live AI niet bereikbaar, dan meldt het paneel dat. “Toon opname” laat een eerdere live run alleen zien; die komt niet in het contract.
- De opnames staan in `js/open-plekken-opname.js` (maken: `node sites/demo/maak_opname.js`).

## Openen
Open `dist/index.html` in een browser (één bestand, werkt zonder internet), of `index.html` in deze map.

## Uitgangspunten
- Beslismodel met uitgeschreven regels (`js/regels.js`, `js/indeling.js`, `js/combinaties.js`). Geen taalmodel beslist over niveau, classificatie of selectie.
- Van aangeleverde bestanden worden alleen de kolomkoppen gelezen, in de browser.
- Elke eis heeft een bron en een motivering; elke weggevallen eis heeft een reden.
- Eigen voorbeeldmatrix en voorbeelddrempels; geen materiaal dat alleen op Alkemio is gedeeld.

## Vormgeving
Dezelfde vormgeving als de wizard op main (`sites/wizard/`, naar rijksoverheid.nl, lettertype Source Sans 3 in `lettertypen/`):
`stijl.css`, `stijl-formulier.css`, `stijl-inhoud.css` en `stijl-paneel.css` zijn kopieën daarvan. Wat alleen de demo heeft
(rapport, aftekenen, matrix, kruimelpad in de blauwe balk) staat in `stijl-demo.css`. Het rapport houdt de huisstijl van de organisatie.

## Bouwen en testen
```
python3 bouw.py                 # maakt dist/index.html
for t in tests/test_*.js; do node $t || echo MISLUKT $t; done
```

## Status

Concept. Vaste regels bepalen het voorgestelde niveau, de classificatie en de eisenselectie. Een taalmodel
stelt alleen tenderspecifieke eisen en waarden voor open plekken voor. Een ambtenaar of jurist beslist.
De juridische teksten zijn nog niet getoetst door een jurist.
Geheugen, archief, leren en onboarding werken per browser (localStorage). De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
