# Hulpscripts voor de site (`sites/wizard/tools/`)

Zet bronbestanden uit de repository om naar afgeleide JavaScript-databestanden in `sites/wizard/js/` en levert hulpscripts voor testfixtures en schermfoto's.

## Bestanden

- **`genereer.py`** (bron): samengevoegde generator voor de afgeleide bestanden in `sites/wizard/js/`:
  - `contracten/regels/invoer-per-tendersoort.yaml` → `sites/wizard/js/tenderinvoer.js`
  - `contracten/regels/eisen.yaml` + `selectie.yaml` → `sites/wizard/js/selectieregels.js`
  - `seal-formule/matrix-k-d.yaml` + `kd-per-soort.yaml` → `sites/wizard/js/matrix-regels.js`
  - `onderzoek/tenders-ingedeeld.xlsx` → `sites/wizard/js/vergelijkbare-tenders.js`
  - `wetwacht/data/` (of anders `wetwacht/demo/data/`) → `sites/wizard/js/kantoor-status.js`
  - via `maak_bijlagen.mjs` → `sites/wizard/js/bijlagen-data.js`
- **`maak_bijlagen.mjs`** (bron, Node): bouwt `sites/wizard/js/bijlagen-data.js` uit `systeem/data/landingszones.json`, `systeem/src/landingszones.js` en `levensvatbaarheid/regels.json`.
- **`schermen-ambtenaar.js`** (handmatig, Playwright): maakt schermfoto's van `sites/wizard/dist/ambtenaar.html` voor de presentatie.

## Commando's

```bash
python3 sites/wizard/tools/genereer.py                      # genereer alle databestanden in sites/wizard/js/
python3 sites/wizard/tools/genereer.py --alleen matrix      # genereer één databestand
python3 sites/wizard/bouw.py                                # genereer databestanden en bouw sites/wizard/dist/
python3 sites/wizard/bouw.py --uit /pad/naar/uit            # bouw de losse site naar een andere map
```
