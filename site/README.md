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
python3 bouw.py                 # maakt dist/index.html
for t in indeling lezer eisen v5 consensus combinaties v9 demo herkenning sjabloon v12; do node tests/test_$t.js; done
```

## Status
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
