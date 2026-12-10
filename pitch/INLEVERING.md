# Inlevering Alkemio (deadline do 10 dec 2026, 14:00)

Dit was de checklist voor de inlevering van 10 december 2026, 14:00. Statussen zijn na de inlevering bijgewerkt waar de repo dat aantoont. B4 en B5 zijn niet opnieuw beoordeeld.

Opgesteld 10 dec 2026, 10:00. Volgorde: eerst wat de inzending geldig maakt, dan wat hem sterker maakt.

## A. Alleen Octavian (kan geen agent doen)

| # | Wat | Hoe | Uiterlijk |
|---|---|---|---|
| A1 | Open PR's die de inzending dragen mergen | **Gedaan op 10 dec, 08:47:** alle open PR's staan op `main` (in één keer, via PR 74). Was: GitHub → Pull requests, in deze volgorde: PR 51 (eisendatabase met openbare bron), PR 46 (demo-site in `sites/demo/`), PR 52 (gebruikerstest), PR 49 (jurytoets en differentiatie, bevat PR 43), PR 41 (deck). Alles staat als concept; eerst "Ready for review", dan "Merge". Draai daarna B1. | 11:00 |
| A1b | Nieuwste demo naar `main` | **Gedaan:** de demo met 147 eisen, aftekenen door de jurist en vergelijking met 42 tenders (commit 4772a44) staat op `main`, in `sites/demo/`. | 11:00 |
| A2 | Repo **openbaar** maken (Moet-criterium M5) | **Gedaan:** de repo is openbaar (gecontroleerd 10 dec, na de inlevering). Was: github.com/BDEfvox/govtech-hackathon → Settings → General → Danger Zone → Change visibility → Public. Pas ná de controle in B4. | 12:00 |
| A3 | Teamnaam en naam teamgenoot invullen | In het deck (dia 1: `[Teamnaam]`, `[teamgenoot]`) en in het Alkemio-formulier. | 12:00 |
| A4 | Demo-opname (optioneel, dia 5) | Schermopname van 60 seconden van de demo: organisatie kiezen → uitbesteding → SEAL-niveau → eisen → printrapport. | 12:30 |
| A5 | Deck exporteren als PDF | Deck-artifact → Delen → PDF. Max 10 dia's. | 13:00 |
| A6 | Inzending versturen | Alkemio → challenge 2 → formulier: tekst uit C, link naar repo, PDF van het deck. | 13:30 |
| A7 | 2-3 rapporten printen om uit te delen | Uit de demo, knop "Rapport (om te printen of als PDF)": Den Haag zaaksysteem, kantoorautomatisering ministerie, standaardsoftware GGD. Let op: het rapport is nu 73 A4 (gemeld aan de site-thread); print alleen de eerste pagina's. | voor de pitch |

## B. Controle vóór openbaar maken (agent kan dit voorbereiden, Octavian beslist)

- [x] B1 Tests groen op main: `./toets.sh`, met `--demo-doorklik` ook de doorkliktest van de demo (vraagt `pip install pyyaml python-docx openpyxl pytest`). Stand 10 dec 08:55 op `main` (`8dddd91`): groen, ook in de CI (toen nog met de vlaggen `--doorklik --schermen`, die niet meer bestaan).
- [x] B2 README noemt hoe je de demo opent (`sites/demo/dist/index.html`, geen server; live op https://ons-systeem.goals-app.workers.dev). Staat onder "Snel starten".
- [x] B3 LICENSE (MIT) en LICENSE-docs (CC BY 4.0) in de root. Staat er.
- [ ] B4 Geen Alkemio-only inhoud: `grep -rli "kadernota\|eisenbibliotheek" .` mag alleen verwijzingen geven, geen inhoud. Stand 10 dec 08:55 op `main`: alleen verwijzingen en het eigen woord "eisenbibliotheek" voor `contracten/regels/eisen.yaml`.
- [ ] B5 Geen persoonsgegevens of sleutels: `grep -rniE "api[_-]?key|secret|token=|@icloud|@gmail" .` Stand 10 dec 08:55 op `main`: geen sleutels, geen privé-mailadressen en geen `.env`-bestand in git; de treffers zijn woorden in code en documentatie.
- [x] B6 Disclaimer "concept, geen juridisch advies" in README en rapport. Staat er.

## C. Tekst voor het Alkemio-formulier (plakklaar)

**Titel:** Van inkoopvraag naar SEAL-niveau en gerichte eisenset, in de huisstijl van je eigen organisatie

**Korte omschrijving (±90 woorden):**
Inkopers weten niet welk soevereiniteitsniveau bij hun aanbesteding hoort: 0 van 75.758 TenderNed-aankondigingen noemt een SEAL-niveau. Bij ons kiest een ambtenaar de organisatie en wat er wordt uitbesteed. Vaste, toetsbare regels stellen het SEAL-niveau voor (kritikaliteit K1-K4 × gegevens D1-D4 en de soort inkoop) en kiezen een gerichte eisenset uit 147 eisen. Elke eis heeft een bron, elke eis die afvalt een reden. Uitvoer: een printbaar rapport en Word-sjabloon in de huisstijl van de gemeente. Geen taalmodel beslist. Gedemonstreerd op vier casussen, waaronder BAG Purmerend en GGD Hollands Noorden: zelfde SEAL-2, andere scope, andere set.

**Link naar de code:** https://github.com/BDEfvox/govtech-hackathon

**Team:** [Teamnaam] — Octavian, [teamgenoot]

**Disclaimer:** Concept, opgesteld met hulp van AI. Niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies.

## D. Waar de jury het bewijs vindt

- Toets per jurycriterium: `docs/JURYTOETS.md`
- Waarin we verschillen: `docs/DIFFERENTIATIE.md`
- Regels zonder interface: `contracten/regels/` (`eisen.yaml`, `selectie.yaml`, `selecteer.py`, tests)
- Casussen: `contracten/casussen/` (.md en .docx)
