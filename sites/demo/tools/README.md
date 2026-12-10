# Hulpscripts voor de site (`sites/demo/tools/`)

Zet bronbestanden uit de repository om naar afgeleide JavaScript-databestanden in `sites/demo/js/` en levert hulpscripts voor testfixtures en schermfoto's.

## Bestanden

- **`genereer.py`** (bron): samengevoegde generator voor de afgeleide bestanden in `sites/demo/js/`:
  - `contracten/regels/invoer-per-tendersoort.yaml` → `sites/demo/js/tenderinvoer.js`
  - `contracten/regels/eisen.yaml` + `selectie.yaml` → `sites/demo/js/selectieregels.js`
  - `seal-formule/matrix-k-d.yaml` + `kd-per-soort.yaml` → `sites/demo/js/matrix-regels.js`
  - `onderzoek/tenders-ingedeeld.xlsx` → `sites/demo/js/vergelijkbare-tenders.js`
  - `wetwacht/data/` (of anders `wetwacht/demo/data/`) → `sites/demo/js/kantoor-status.js`
  - via `maak_bijlagen.mjs` → `sites/demo/js/bijlagen-data.js`
  - `--alleen catalogus_d` gebruikt `maak_catalogus_d.py` voor `catalogus-d.js`, met de D-klasse per catalogusitem.
  - `--alleen eisenstatus` gebruikt `maak_eisenstatus.py` voor `eisen-status.js`, met de status per eis en open Wetwacht-voorstellen.
  - `--alleen wetwacht_voorstellen` gebruikt `python3 -m wetwacht exporteer-site` voor `wetwacht-voorstellen.js`, met voorstellen voor het Kantoor-prototype.
- **`maak_bijlagen.mjs`** (bron, Node): bouwt `sites/demo/js/bijlagen-data.js` uit `systeem/data/landingszones.json`, `systeem/src/landingszones.js` en `levensvatbaarheid/regels.json`.
- **`schermen-ambtenaar.js`** (handmatig, Playwright): maakt schermfoto's van `sites/demo/dist/ambtenaar.html` voor de presentatie.

## Commando's

```bash
python3 sites/demo/tools/genereer.py                      # genereer alle databestanden in sites/demo/js/
python3 sites/demo/tools/genereer.py --alleen matrix      # genereer één databestand
python3 sites/demo/bouw.py                                # genereer databestanden en bouw sites/demo/dist/
python3 sites/demo/bouw.py --uit /pad/naar/uit            # bouw de losse site naar een andere map
```
