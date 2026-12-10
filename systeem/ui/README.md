# Schermen van de backend (niet actief)

> **Niet actief.** Dit is geen variant van de demo-site maar een eigen lijn: de schermen bij de API in `systeem/`.
> De actieve site is `sites/demo/`. Overzicht van alle varianten: [`sites/README.md`](../../sites/README.md).

De map staat in `systeem/` en niet in `sites/`, omdat de Worker en de lokale server hem serveren op `/systeem/`.

| Ingang | Wat het is |
|---|---|
| `index.html` | Inkooptafel-routekaart: de uitleg van de werkwijze met de Proef, die een opgenomen run per casus afspeelt (code in `proef/`) |
| `prototype/` | Proeflab: één echte AI-run, stap voor stap uitgelegd |
| `test/` | API-testpagina voor `/api/meetbaar` |
| `lab/` | Alleen een doorverwijzing naar `prototype/` (oude plek) |

Gedeelde vormgeving: `thema.css` en `thema.js` (de regels staan bovenaan `thema.css`).

Openen: `cd systeem && npm start` (API en schermen, `/systeem/`), of `npm run ui` (alleen de schermen). Zie `systeem/CONTRACT.md`.
