# Schermen van de backend

De lokale server en de Worker serveren de routekaart en de testschermen op `/systeem/`. De ambtenaar
gebruikt de [demo-site](../../sites/README.md) op `/`.

## Wat staat waar

- **`/`** geeft de [demo-site](https://ons-systeem.goals-app.workers.dev/).
- **`/systeem/`**: de routekaart (`systeem/ui/index.html`). Standaard opent de startpagina `#start`. Zonder hash opent de gids als de URL de queryparameter `open` of `tekst` bevat. De weergaven:
  - `#system`: visuele gids "Ons systeem".
  - `#seal`: van een SEAL-label naar eisen die per clausule toetsbaar zijn.
  - `#flow`: het aanbestedingsproces, de zeven fasen.
  - `#rules`: welke regels vastliggen en wat daarna kan veranderen.
  - `#reference`: naslag uit de challenge-brief, doorzoekbaar.
  - `#proef`: de Proef met de casussen zaaksysteem (`#proef/zaaksysteem-saas`) en BAG (`#proef/bag-purmerend`).
  - `#prototype`: het bronnen-eerst-prototype met twee opgenomen runs voor Hilversum ESB.
  - Vergelijk: `#proef/zaaksysteem-saas/verschil`, het verschil tussen de twee casussen, ook in de zijbalk.
- **`/systeem/test/`**: API-testpagina voor `/api/meetbaar`.
- **`/systeem/prototype/`**: het proeflab met beide opnames voor Hilversum ESB.
- **`/systeem/lab/`**: verwijst door naar `/systeem/#prototype`.
- **`/api/*`**: de backend, zie [`systeem/CONTRACT.md`](../CONTRACT.md).

| Ingang | Wat het is |
|---|---|
| `index.html` | Inkooptafel-routekaart: de uitleg van de werkwijze met de Proef, die een opgenomen run per casus afspeelt (code in `proef/`) |
| `prototype/` | Proeflab met twee opgenomen AI-runs |
| `test/` | API-testpagina voor `/api/meetbaar` |
| `lab/` | Verwijzing naar `#prototype` op de routekaart |

Gedeelde vormgeving: `thema.css` en `thema.js` (de regels staan bovenaan `thema.css`).

Met `cd systeem && npm start` staan de schermen op `http://127.0.0.1:8787/systeem/` en de API op
dezelfde host. Gebruik vanuit `systeem/` het commando `npm run ui` om alleen de schermen te serveren op
`http://127.0.0.1:8790/`. De Proef speelt daar de opnames af. De API-testpagina heeft de backend nodig.

De Proef importeert de portable modules uit [src](../src) via `/systeem/kern/`. Bij `npm run ui` is
dat `/kern/`. In de Worker staan dezelfde modules onder `/systeem/kern/` in de statische build.
