# Hulpscripts voor de site (`site/tools/`)

Zet bronbestanden uit de repository om naar afgeleide JavaScript-databestanden in `site/js/` en levert hulpscripts voor testfixtures en schermfoto's.

## Bestanden

- **`genereer.py`** (bron): samengevoegde generator voor de afgeleide bestanden in `site/js/`:
  - `contracten/regels/invoer-per-tendersoort.yaml` → `site/js/tenderinvoer.js`
  - `contracten/regels/eisen.yaml` + `selectie.yaml` → `site/js/selectieregels.js`
  - `seal-formule/seal-formule.yaml` → `site/js/sealformule-regels.js`
  - `seal-formule/matrix-k-d.yaml` + `kd-per-soort.yaml` → `site/js/matrix-regels.js`
  - `onderzoek/tenders-ingedeeld.xlsx` → `site/js/vergelijkbare-tenders.js`
  - `wetwacht/data/` (of anders `wetwacht/demo/data/`) → `site/js/kantoor-status.js`
  - via `maak_bijlagen.mjs` → `site/js/bijlagen-data.js`
- **`maak_bijlagen.mjs`** (bron, Node): bouwt `site/js/bijlagen-data.js` uit `systeem/data/landingszones.json`, `systeem/src/landingszones.js` en `levensvatbaarheid/regels.json`.
- **`maak_sealformule_fixtures.py`** (handmatig): bouwt `site/tests/fixtures/sealformule.json` uit `seal-formule/bereken.py` en `seal-formule.yaml`.
- **`schermen-ambtenaar.js`** (handmatig, Playwright): maakt schermfoto's van `site/dist/ambtenaar.html` voor de presentatie.

## Commando's

```bash
python3 site/tools/genereer.py                      # genereer alle databestanden in site/js/
python3 site/tools/genereer.py --alleen matrix      # genereer één databestand
python3 site/bouw.py                                # genereer databestanden en bouw site/dist/
python3 site/bouw.py --uit /pad/naar/uit            # bouw de losse site naar een andere map
python3 site/tools/maak_sealformule_fixtures.py     # herschrijf tests/fixtures/sealformule.json
```
