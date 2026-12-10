# Inlevering Alkemio (deadline do 10 dec 2026, 14:00)

Stand 10 dec 2026, nacht. Volgorde: eerst wat de inzending geldig maakt, dan wat hem sterker maakt.

## A. Alleen Octavian (kan geen agent doen)

| # | Wat | Hoe | Uiterlijk |
|---|---|---|---|
| A1 | Open PR's die de inzending dragen mergen | GitHub → Pull requests, in deze volgorde: PR 51 (eisendatabase met openbare bron), PR 46 (demo-site in `demo/`), PR 52 (gebruikerstest), PR 49 (jurytoets en differentiatie, bevat PR 43), PR 41 (deck). Alles staat als concept; eerst "Ready for review", dan "Merge". Draai daarna B1. | 11:00 |
| A2 | Repo **openbaar** maken (Moet-criterium M5) | github.com/BDEfvox/govtech-hackathon → Settings → General → Danger Zone → Change visibility → Public. Pas ná de controle in B4. | 12:00 |
| A3 | Teamnaam en naam teamgenoot invullen | In het deck (dia 1 en 10: `[Teamnaam]`, `[teamgenoot]`) en in het Alkemio-formulier. | 12:00 |
| A4 | Demo-opname (optioneel, dia 5) | Schermopname van 60 seconden van de demo: organisatie kiezen → uitbesteding → SEAL-niveau → eisen → printrapport. | 12:30 |
| A5 | Deck exporteren als PDF | Deck-artifact → Delen → PDF. Max 10 dia's. | 13:00 |
| A6 | Inzending versturen | Alkemio → challenge 2 → formulier: tekst uit C, link naar repo, PDF van het deck. | 13:30 |
| A7 | 2-3 rapporten printen om uit te delen | Uit de demo: Den Haag zaaksysteem, BAG Purmerend, GGD Hollands Noorden. | voor de pitch |

## B. Controle vóór openbaar maken (agent kan dit voorbereiden, Octavian beslist)

- [ ] B1 Tests groen op main: `python3 -m pytest -q contracten/regels seal-formule/test_bereken.py` en `for f in site/tests/test_*.js; do node $f || echo MISLUKT $f; done`.
- [ ] B2 README noemt hoe je de demo opent (`site/dist/index.html`, geen server).
- [ ] B3 LICENSE (MIT) en LICENSE-docs (CC BY 4.0) in de root. Staat er.
- [ ] B4 Geen Alkemio-only inhoud: `grep -rli "kadernota\|eisenbibliotheek" .` mag alleen verwijzingen geven, geen inhoud. Stand 10 dec 01:15: alleen verwijzingen.
- [ ] B5 Geen persoonsgegevens of sleutels: `grep -rniE "api[_-]?key|secret|token=|@icloud|@gmail" .`
- [ ] B6 Disclaimer "concept, geen juridisch advies" in README en rapport. Staat er.

## C. Tekst voor het Alkemio-formulier (plakklaar)

**Titel:** Van inkoopvraag naar SEAL-niveau en gerichte eisenset, in de huisstijl van je eigen organisatie

**Korte omschrijving (±90 woorden):**
Inkopers weten niet welk soevereiniteitsniveau bij hun aanbesteding hoort: 0 van 75.758 TenderNed-aankondigingen noemt een SEAL-niveau. Bij ons kiest een ambtenaar de organisatie en wat er wordt uitbesteed. Vaste, toetsbare regels stellen het SEAL-niveau voor (kritikaliteit K1-K4 × gegevens D1-D4 en de soort inkoop) en kiezen een gerichte eisenset uit 141 eisen. Elke eis heeft een bron, elke eis die afvalt een reden. Uitvoer: een printbaar rapport en Word-sjabloon in de huisstijl van de gemeente. Geen taalmodel beslist. Gedemonstreerd op vier casussen, waaronder BAG Purmerend en GGD Hollands Noorden: zelfde SEAL-2, andere scope, andere set.

**Link naar de code:** https://github.com/BDEfvox/govtech-hackathon

**Team:** [Teamnaam] — Octavian, [teamgenoot]

**Disclaimer:** Concept, opgesteld met hulp van AI. Niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies.

## D. Waar de jury het bewijs vindt

- Toets per jurycriterium: `docs/JURYTOETS.md`
- Waarin we verschillen: `docs/DIFFERENTIATIE.md`
- Regels zonder interface: `contracten/regels/` (`eisen.yaml`, `selectie.yaml`, `selecteer.py`, tests)
- Casussen: `contracten/casussen/` (.md en .docx)
