# Sites

**Er is één site: `sites/demo/`.** Dit is de live versie die de pitch, de inzending en de Worker gebruiken.
Open `sites/demo/dist/index.html` (één bestand, geen server nodig). Bouwen: `python3 sites/demo/bouw.py`
(of `python3 bouw.py` vanuit de repo-root, dat ook de gegenereerde gegevens in `sites/demo/js/` bijwerkt).

Live: <https://ons-systeem.goals-app.workers.dev>

Besloten door Octavian op 10 december 2026: de oude varianten (`sites/wizard/`, `sites/schermen/`) zijn verwijderd.
De generators van de sitegegevens staan nu in `sites/demo/tools/`. De Worker (`systeem/`) serveert de demo op `/`,
de testschermen op `/systeem/` en de API op `/api/*`; `systeem/scripts/bouw-worker.mjs` zet de bestanden klaar in
`systeem/dist-site/`.

Uitrollen: `cd systeem && npm run deploy` (neemt de bestaande build `sites/demo/dist/` mee; bouw die eerst met `python3 bouw.py`). De live site vraagt geen wachtwoord. De code voor een
wachtwoordpoort (`systeem/src/worker/poort.js`) staat in de repo, maar werkt alleen als het Worker-geheim
`SITE_WACHTWOORD` is gezet; dat is op 10 december 2026 verwijderd.
`npm run deploy:zonder-site` zet de routekaart op `/` en hoort niet bij de live versie.

Voor de tests van `kern/` staat een vaste kopie van de rekenregels van de oude site in `kern/test/oude-site-js/`;
dat is geen site.
