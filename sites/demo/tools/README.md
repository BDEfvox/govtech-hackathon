# Hulpscripts voor de site (`sites/demo/tools/`)

Zetten bronbestanden uit de repository om naar afgeleide JavaScript-databestanden in `sites/demo/js/`.

## Bestanden

- **`genereer.py`**: de generator voor de afgeleide bestanden. Per naam (voor `--alleen` en `--zonder`):
  - `tenderinvoer`: `contracten/regels/invoer-per-tendersoort.yaml` → `tenderinvoer.js`
  - `selectieregels`: `contracten/regels/eisen.yaml` + `selectie.yaml` → `selectieregels.js`
  - `matrix`: `seal-formule/matrix-k-d.yaml` + `kd-per-soort.yaml` → `matrix-regels.js`
  - `vergelijkbare_tenders`: `onderzoek/tenders-ingedeeld.xlsx` → `vergelijkbare-tenders.js`
  - `kantoor_status`: `wetwacht/data/` (of anders `wetwacht/demo/data/`) → `kantoor-status.js`
  - `bijlagen`: via `maak_bijlagen.mjs` → `bijlagen-data.js`
  - `catalogus_d`: via `maak_catalogus_d.py` → `catalogus-d.js`, met de D-klasse per catalogusitem
  - `eisenstatus`: via `maak_eisenstatus.py` → `eisen-status.js`, met de status per eis en open Wetwacht-voorstellen
  - `wetwacht_voorstellen`: via `python3 -m wetwacht exporteer-site` → `wetwacht-voorstellen.js`, met voorstellen voor het Kantoor (concept, niet gebouwd)
- **`maak_bijlagen.mjs`** (Node): bouwt `bijlagen-data.js` uit `systeem/data/landingszones.json`, `systeem/src/landingszones.js` en `levensvatbaarheid/regels.json`.

## Commando's

Vanuit de repo-root:

```bash
python3 sites/demo/tools/genereer.py                      # alle databestanden hierboven
python3 sites/demo/tools/genereer.py --alleen matrix      # één databestand
python3 sites/demo/tools/genereer.py --zonder vergelijkbare_tenders   # alles behalve dit bestand
python3 sites/demo/bouw.py                                # alleen sites/demo/dist/index.html bouwen
python3 bouw.py                                           # genereren en bouwen, in de juiste volgorde
```
