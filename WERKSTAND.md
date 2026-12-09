# Werkstand (wie doet wat)

Bijgewerkt: 9 dec 2026, 19:40. Doel: dubbel werk voorkomen. Deze branch: `claude/project-thread-a6s3xh`. Niets hiervan staat op main.

## Koers
Na het gesprek met de opdrachtgever (9 dec 18:24) is de kern: **het SEAL-niveau bepalen**. De eisen per niveau zijn daarna gegeven, maar moeten wel zonder mazen zijn ("uitsluitend Nederland heeft de sleutel, niemand anders").

## Wat staat waar
| Onderdeel | Map | Stand |
|---|---|---|
| SEAL-formule versie 3 (regels, code, tests, kalibratie, rapport) | `seal-formule/` | Klaar, 94 tests groen. Eigen matrix K1-K4 x D1-D4 in `MATRIX-K-D.md` (definities voorlopig). Nieuw: bondgenoot-verlaging (een niveau lager bij getekend en geoefend verdrag, alleen voor uitval). Begin bij `SEAL-formule rapport v3.md`. Eerdere versies in `v1` en `v2`. |
| Aanvallen op formule, eisen, contractteksten en casussen | `redteam/` | Ruim 400 gaten en mazen. Status per gat: `STATUS-gaten-formule.md` en `STATUS-mazen-contracten.md`. |
| Contractteksten zonder mazen | `contracten/generator/` (bron) en `contracten/regels/eisen.yaml` (uitvoer) | 141 eisen (was 119). Opnieuw gegenereerd, ook de sjablonen. `redteam/controle_mazen.py` toetst automatisch en is groen. |
| Selectie van eisen | `contracten/regels/` | Regel R-KERN: een kern-eis valt alleen af op niveau. 32 tests groen. |

## Cijfers die zijn veranderd (voor deck en site)
- Eisen: 119 wordt 141. Per niveau 0 t/m 4: 37, 73, 95, 110, 107.
- Casussen (gekozen eisen): BAG 66, HenT 73, GGD-HN 62.
- Formule v3 op 7.815 IT-tenders: SEAL-1 6,1%, SEAL-2 77,6%, SEAL-3 15,2%, SEAL-4 1,1% (streefniveau). Er valt niets meer buiten scope: toegang telt tenzij aantoonbaar uitgesloten.
- DigiD: streefniveau 4, minimumeis 3. Zaaksysteem gemeente: 2. Hosting 126 applicaties: streef 4, eis 3.

## Lopende branches van andere threads
| Wie | Branch | Wat |
|---|---|---|
| Front-end (site) | `claude/project-thread-sg3cxr` (PR 11) | Site; wacht op de formule om het niveau te bepalen. |
| Back-end (Wetwacht) | `claude/project-thread-0c9l7y` (PR 14) | Dagelijkse koppeling wetgeving en rechtspraak naar eisen. Leest `eisen.yaml` alleen. |
| Pitch | `claude/project-thread-3vuaif` | Deck en licentie. Gebruikt cijfers uit de formule. |

## Open
- Formule en teksten zijn niet getoetst door een inkoopdeskundige of jurist. Wetsartikelen in nieuwe teksten zijn niet geverifieerd.
- 9 mazen in de contracten staan nog open (zie `redteam/STATUS-mazen-contracten.md`): onder meer proportionaliteit van de EU-eisen, moedergarantie, Archiefwet in de e-depotcasus.
- 7 gaten in de formule staan nog open (zie `redteam/STATUS-gaten-formule.md`), met negen uitgeschreven voorstellen.
- De site rekent nog niet met formule versie 3 en de nieuwe tellingen.
