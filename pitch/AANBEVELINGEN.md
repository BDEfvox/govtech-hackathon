# Wat is er nog nodig voor de pitch en inlevering (stand 9 dec 2026, 18:45)

> **Historisch.** Stand 9 december 2026, bijgewerkt 10 december. Paden en aantallen kunnen verouderd zijn.

Gemeten in de repo (branch `claude/project-thread-sg3cxr`, PR 11) en in de projectmap. Eerlijk: wat hier "aanname" heet is niet getoetst.

> **Bijgewerkt 10 dec, 10:50.** Moet-lijst: 2, 4, 5 en 6 zijn klaar (alles staat op `main`, `LICENSE` en `LICENSE-docs` in de root, README van ruim 100 regels; formule v3 is vervangen door de eigen matrix K × D met vloer SEAL-2). **Punt 1 staat nog open: de repo is op 10 dec 10:50 nog privé.** De cijfers hieronder zijn bijgewerkt naar de matrix (`seal-formule/verdeling-matrix.md`) en de demo (`sites/demo/tests/test_voorbeelden.js`). De planning onderaan is van 9 december. Na de inlevering gecontroleerd: de repo is openbaar.

## Blokkerend voor een geldige inzending (de "Moet"-lijst)

| # | Wat | Stand | Actie | Wie |
|---|---|---|---|---|
| 1 | Code open source gepubliceerd | Repo is **privé** (nog steeds op 10 dec 10:50) | Repo openbaar zetten (Settings > General > Danger zone) na laatste controle (punt 3) | Octavian, do 10 dec vóór 12:00 |
| 2 | Werkende tool op `main` | Klaar: alles staat op `main` (10 dec) | PR 11 mergen; deze branch (pitch/) erachteraan | Octavian zegt "merge" |
| 3 | Niets Alkemio-only in repo/deck | Gecontroleerd: alleen *verwijzingen* naar de DACC-matrix ("niet gebruikt", "aanname"), geen inhoud | Nog één keer grep vlak voor openbaar maken | Claude |
| 4 | Licentie | Klaar: `LICENSE` en `LICENSE-docs` in de root | `LICENSE` (EUPL-1.2 of MIT voor code) + `LICENSE-docs` (CC BY 4.0) in root; SVB-bron houdt eigen `LICENSE-DATA` | Claude (voorstel op deze branch) |
| 5 | README die de jury door de repo leidt | Klaar: `README.md` op `main` | Nieuwe README: wat, hoe draaien, waar regels/tests/casussen staan | Claude (het concept is later verwijderd; zie [README.md](../README.md)) |
| 6 | SEAL-niveau in de repo | Klaar: eigen matrix K × D (`seal-formule/matrix-k-d.yaml`, vloer SEAL-2) op `main`; formule v3 is vervangen | PR 16 mergen | Octavian zegt "merge" |

## Sterk aanbevolen (de "Zou moeten"-lijst en jury-risico's)

1. **Kader het SEAL-niveau slim.** De brief zegt nog "SEAL komt uit de DACC-matrix". De jury leest de brief, niet ons gesprek met de opdrachtgever. Zeg daarom: *"Heb je het niveau al, kies het met onderbouwing. Heb je het niet, dan rekent onze matrix het uit, met de reden erbij. De brief staat afwijken met onderbouwing toe."* Zo voldoen we aan beide.
2. **Eén demo-verhaal, geen rondleiding.** BAG Purmerend tegen GGD Hollands Noorden: zelfde SEAL-2, in de demo 74 en 68 van de 147 eisen, niet dezelfde, met reden per afvaller. Laat in de demo zien wélke eisen verschillen, niet alleen het aantal. Dan Amsterdam hosting 126 applicaties (demo: SEAL-3, 75 eisen). Drie casussen, drie soorten inkoop.
3. **Vooraf opgenomen demo-video (60–75 s) als vangnet.** Wifi in The Hague Tech is een risico; de video zit in dia 5.
4. **Autonomy washing pareren met cijfers.** De matrix op 7.815 IT-tenders: eis SEAL-2 bij 75,6%, SEAL-3 bij 24,3%, SEAL-4 alleen bij 6 tenders (0,1%); streefniveau 4 bij 0,8% (`seal-formule/verdeling-matrix.md`). Zeg erbij: dit volgt uit eigen standaardwaarden per tendersoort, zonder de gegevens van de tender, dus een ondergrens en geen bewijs.
5. **Proportionaliteit zichtbaar maken.** Minimumeis hooguit SEAL-3, behalve bij levensgevaar of staatsgeheim; verder niveau 4 alleen via gunning. Antwoord op "sluit je de markt niet uit?"
6. **Menselijke verantwoordelijkheid één zin.** Geen taalmodel in de beslissing; jurist keurt elke regelwijziging goed (back-end-concept).
7. **Disclaimer op titeldia en slotdia**: concept, geen juridisch advies, toetsing door challenge owners.

## Kan (bonus) — noemen, niet bouwen
- Meerdere organisaties tegelijk (gemeente/regio/Rijk in één lijst) en gedeeld register per organisatie.
- Eén registratie die Cbw/NIS2, AVG voedt: noemen als vervolgstap.
- Open-source-levensvatbaarheid: niet gebouwd; niet claimen.

## Laat weg uit de pitch
- Eurobedragen, Rijkslogo, DACC-matrix-inhoud, "AI bepaalt", namen van leveranciers als verliezers.
- Contractsjablonen per Den Haag-huisstijl alleen als 1 zin bij "export" (het is niet de kern meer).

## Planning do 10 dec
| Tijd | Wat |
|---|---|
| 08:30 | Laatste cijfers uit formule v2.1 in deck (agent 5), deck vastzetten |
| 09:00 | Demo-video opnemen (schermopname, 70 s) |
| 09:30 | Pitch 3x hardop met stopwatch, onder 2:50 |
| 11:00 | PR's mergen, README + LICENSE op main, grep Alkemio-inhoud |
| 12:00 | Repo openbaar, link testen in privévenster |
| 12:30 | Alkemio-inzending invullen (tekst klaar in `INLEVERING.md`) |
| 13:30 | Inzending versturen; 30 min marge tot 14:00 |
