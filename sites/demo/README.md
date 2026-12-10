# Demo-site (actief)

> **Actieve werkvariant.** Kopie van de site van 9 december (`sites/wizard/`), daarna los doorontwikkeld voor de pitch.
> Werk hier, niet in `sites/wizard/`. Overzicht van alle varianten: [`sites/README.md`](../README.md).

Klikbare website (zonder server) voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".
Een ambtenaar kiest wat de organisatie inkoopt en geeft alleen kolomkoppen van de gegevens. De site bepaalt het SEAL-niveau (matrix K x D) en stelt de eisenset samen in de huisstijl van de organisatie, met een reden bij elke eis en bij elke eis die afvalt. Afwijken van het niveau of een eis weghalen kan alleen met onderbouwing.

## Openen
Open `dist/index.html` in een browser (één bestand, werkt zonder internet), of `index.html` in deze map.

## Uitgangspunten
- Beslismodel met uitgeschreven regels (`js/regels.js`, `js/indeling.js`, `js/combinaties.js`). Geen taalmodel beslist over niveau, classificatie of selectie.
- Van aangeleverde bestanden worden alleen de kolomkoppen gelezen, in de browser.
- Elke eis heeft een bron en een motivering; elke weggevallen eis heeft een reden.
- Eigen voorbeeldmatrix en voorbeelddrempels; geen materiaal dat alleen op Alkemio is gedeeld.

## Bouwen en testen
```
python3 bouw.py                 # maakt dist/index.html
for t in tests/test_*.js; do node $t || echo MISLUKT $t; done
```

## Status
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
