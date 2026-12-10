# Wat is er nog nodig voor de pitch en inlevering (stand 9 dec 2026, 18:45)

Gemeten in de repo (branch `claude/project-thread-sg3cxr`, PR 11) en in de projectmap. Eerlijk: wat hier "aanname" heet is niet getoetst.

## Blokkerend voor een geldige inzending (de "Moet"-lijst)

| # | Wat | Stand | Actie | Wie |
|---|---|---|---|---|
| 1 | Code open source gepubliceerd | Repo is **privé** | Repo openbaar zetten (Settings > General > Danger zone) na laatste controle (punt 3) | Octavian, do 10 dec vóór 12:00 |
| 2 | Werkende tool op `main` | Product staat op PR 11 (+ PR 13), `main` heeft alleen een README van 5 regels | PR 11 mergen; deze branch (pitch/) erachteraan | Octavian zegt "merge" |
| 3 | Niets Alkemio-only in repo/deck | Gecontroleerd: alleen *verwijzingen* naar de DACC-matrix ("niet gebruikt", "aanname"), geen inhoud | Nog één keer grep vlak voor openbaar maken | Claude |
| 4 | Licentie | Alleen `sites/wizard/LICENSE` (MIT). Niets op repo-niveau; regels/docs zonder licentie | `LICENSE` (EUPL-1.2 of MIT voor code) + `LICENSE-docs` (CC BY 4.0) in root; SVB-bron houdt eigen `LICENSE-DATA` | Claude (voorstel op deze branch) |
| 5 | README die de jury door de repo leidt | `README.md` = "Created in T3 Code" | Nieuwe README: wat, hoe draaien, waar regels/tests/casussen staan | Claude (concept: `pitch/README-voorstel.md`) |
| 6 | SEAL-formule in de repo | Formule v3 staat in `seal-formule/` op PR 16 (91 tests) | PR 16 mergen | Octavian zegt "merge" |

## Sterk aanbevolen (de "Zou moeten"-lijst en jury-risico's)

1. **Kader het SEAL-niveau slim.** De brief zegt nog "SEAL komt uit de DACC-matrix". De jury leest de brief, niet ons gesprek met de opdrachtgever. Zeg daarom: *"Heb je het niveau al, vul het in. Heb je het niet, dan rekent onze formule het uit, met onderbouwing per stap. De brief staat afwijken met onderbouwing toe."* Zo voldoen we aan beide.
2. **Eén demo-verhaal, geen rondleiding.** BAG Purmerend tegen GGD Hollands Noorden: zelfde SEAL-2, 66 en 62 van de 95 eisen, niet dezelfde, met reden per afvaller. Het verschil is sinds v3 klein: laat in de demo zien wélke eisen verschillen, niet alleen het aantal. Dan Amsterdam hosting 126 applicaties (73 eisen; formule: eis 3, streef 4). Drie casussen, drie soorten inkoop.
3. **Vooraf opgenomen demo-video (60–75 s) als vangnet.** Wifi in The Hague Tech is een risico; de video zit in dia 5.
4. **Autonomy washing pareren met cijfers.** Kalibratie v3 op 7.815 IT-tenders: 78% SEAL-2, 15% SEAL-3, SEAL-4 bij 1,1%. Zeg erbij: dit volgt uit eigen standaardwaarden, geen bewijs.
5. **Proportionaliteit zichtbaar maken.** Minimumeis hooguit SEAL-3; niveau 4 alleen via gunning. Antwoord op "sluit je de markt niet uit?"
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
