# Hulpmiddelen (`tools/`)

Tests van de demo-site (`sites/demo/dist/index.html`) in een echte browser. Ze bouwen niets; bouw eerst met
`python3 sites/demo/bouw.py`.

## Doorkliktest (`doorklik-demo.mjs`)

Loopt alle voorbeelden door tot het resultaatscherm, op 1280×900 en 390×844. Er is geen live verkeer: standaard geeft
`/api/` een 503. Nodig: Node 20.10+ en Google Chrome; geen npm-pakketten. Staat Chrome niet op de standaardplek van
macOS, geef dan `--chrome <pad>` of de variabele `CHROME`.

```bash
node tools/doorklik-demo.mjs                 # of: ./toets.sh --demo-doorklik
node tools/doorklik-demo.mjs --api=fixture   # tenderspecifiek antwoordt uit tools/fixtures/tenderspecifiek-voorbeeld.json
```

Overige opties: `--pagina <pad>`, `--uit <map>`, `--zichtbaar`. Schermfoto's en rapport komen in `tools/uitvoer/`
(niet in git). Exitcode: 0 goed, 1 minstens één fout, 2 de test kon niet draaien.

## Nagespeelde gebruikerstest (`gebruikerstest/`)

Dertig verzonnen gebruikers; geen test met mensen. Het verslag staat in
[docs/gebruikerstest-30.md](../docs/gebruikerstest-30.md). Nodig: Playwright met Chromium; dat zit niet in de repo.

| Bestand | Wat het doet |
|---|---|
| `sim30.js` | Draait de gebruikers uit `personas.js`. Optioneel een lijst nummers (`node sim30.js 1,2`). Schrijft `uitkomst.json` (of het pad in `UIT`) in de huidige map. `SITE` wijst een andere pagina aan. |
| `alle.js` | Loopt de snelle route door voor alle tendersoorten en schrijft `alle.json`. Het pad naar de site staat vast op een map van een andere computer; pas dat eerst aan. |
| `stap.js` | Voert losse klikacties uit voor onderzoek. Zet `SITE` op het pad van de pagina; de standaardwaarde wijst naar een andere computer. |
