# Demo-site (actief)

> **Actieve werkvariant.** Dit is de enige actieve site. De pitch en de inzending gebruiken deze variant.
> Zie het [overzicht van de sitevarianten](../README.md).

# Contractsjablonen op maat

Klikbare website (zonder server) voor OneGov AI Hackathon #3, challenge 2 "Van beleid naar inkooptafel".
Een ambtenaar kiest wat de organisatie inkoopt en geeft alleen kolomkoppen van de gegevens. De site bepaalt het SEAL-niveau (matrix K x D) en stelt de eisenset samen in de huisstijl van de organisatie, met een reden bij elke eis en bij elke eis die afvalt. Afwijken van het niveau of een eis weghalen kan alleen met onderbouwing.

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
Concept. De juridische teksten, de indeling van gegevenssoorten, de combinatieregels en de drempelwaarden zijn afgeleid en niet door een jurist getoetst. Geheugen, archief, leren en onboarding werken per browser (localStorage).
De uitvoer is geen juridisch advies.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
