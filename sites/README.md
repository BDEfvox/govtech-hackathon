# Sites

**Er is één site: `sites/demo/`.** Dit is de live versie die de pitch, de inzending en de Worker gebruiken.
Open `sites/demo/dist/index.html` (één bestand, geen server nodig). Bouwen: `python3 sites/demo/bouw.py`
(of `python3 bouw.py` vanuit de repo-root, dat ook de gegenereerde gegevens in `sites/demo/js/` bijwerkt).

Besloten door Octavian op 10 december 2026: de oude varianten (`sites/wizard/`, `sites/schermen/`) zijn verwijderd.
De generators van de sitegegevens staan nu in `sites/demo/tools/`. De Worker (`systeem/`) serveert `sites/demo/dist/`
op `/` en de API op `/api/*`.
Uitrollen: `cd systeem && npm run deploy` (bouwt de demo mee; de pagina's vragen een wachtwoord, de API niet).
`npm run deploy:zonder-site` zet de routekaart op `/` en hoort niet bij de live versie. Voor de tests van `kern/` staat een vaste kopie van de rekenregels van de oude site in
`kern/test/oude-site-js/`; dat is geen site.
