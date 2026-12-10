# Schermen van de backend

> Deze routekaart staat live op `/systeem/`, maar is geen site-variant: de schermen bij de API in `systeem/`.
> De site die de ambtenaar gebruikt is `sites/demo/`. Overzicht van alle varianten: [`sites/README.md`](../../sites/README.md).

## Wat staat waar

- **https://ons-systeem.goals-app.workers.dev/**: de demo-site (`sites/demo/`), de site die de ambtenaar gebruikt.
- **`/systeem/`**: de routekaart (`systeem/ui/index.html`). Zonder hash of met een onbekende hash opent de startpagina `#start` als wegwijzer. De weergaven:
  - `#system`: visuele gids "Ons systeem", bijgewerkt naar 10 dec.
  - `#seal`: van een SEAL-label naar eisen die per clausule toetsbaar zijn.
  - `#flow`: het aanbestedingsproces, de zeven fasen.
  - `#rules`: welke regels vastliggen en wat daarna kan veranderen.
  - `#reference`: naslag uit de challenge-brief, doorzoekbaar.
  - `#proef`: de Proef met de casussen zaaksysteem (`#proef/zaaksysteem-saas`) en BAG (`#proef/bag-purmerend`).
  - `#prototype`: het bronnen-eerst-prototype met een opgenomen run.
  - Vergelijk: `#proef/zaaksysteem-saas/verschil`, het verschil tussen de twee casussen, ook in de zijbalk.
- **`/systeem/test/`**: API-testpagina voor `/api/meetbaar`.
- **`/systeem/prototype/`**: het proeflab, één echte AI-run stap voor stap uitgelegd.
- **`/systeem/lab/`**: alleen een doorverwijzing naar `prototype/` (oude plek).
- **`/api/*`**: de backend, zie [`systeem/CONTRACT.md`](../CONTRACT.md).

> Historisch: vroeger stond de routekaart op `/`. Dat klopt niet meer; op `/` staat de demo-site.

De map staat in `systeem/` en niet in `sites/`, omdat de Worker en de lokale server hem serveren op `/systeem/`.

| Ingang | Wat het is |
|---|---|
| `index.html` | Inkooptafel-routekaart: de uitleg van de werkwijze met de Proef, die een opgenomen run per casus afspeelt (code in `proef/`) |
| `prototype/` | Proeflab: één echte AI-run, stap voor stap uitgelegd |
| `test/` | API-testpagina voor `/api/meetbaar` |
| `lab/` | Alleen een doorverwijzing naar `prototype/` (oude plek) |

Gedeelde vormgeving: `thema.css` en `thema.js` (de regels staan bovenaan `thema.css`).

Openen: `cd systeem && npm start` (API en schermen, `/systeem/`), of `npm run ui` (alleen de schermen). Zie `systeem/CONTRACT.md`.
