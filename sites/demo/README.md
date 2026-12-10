# Demo-site (actief)

> **Actieve werkvariant.** Dit is de enige actieve site. De pitch en de inzending gebruiken deze variant.
> Zie het [overzicht van de sitevarianten](../README.md).

# Contractsjablonen op maat

Klikbare website (zonder server) voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".
Een ambtenaar kiest wat de organisatie inkoopt en geeft alleen kolomkoppen van de gegevens. De site bepaalt het SEAL-niveau (matrix K x D) en stelt de eisenset samen in de huisstijl van de organisatie, met een reden bij elke eis en bij elke eis die afvalt. Afwijken van het niveau of een eis weghalen kan alleen met onderbouwing.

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
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
