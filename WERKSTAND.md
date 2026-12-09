# Werkstand (wie doet wat)

Bijgewerkt: 9 dec 2026, 19:30. Doel: dubbel werk voorkomen. Deze branch: `claude/project-thread-a6s3xh`. Niets hiervan staat op main.

## Koers
Na het gesprek met de opdrachtgever (9 dec 18:24) is de kern: **het SEAL-niveau bepalen**. De eisen per niveau zijn daarna gegeven, maar moeten wel zonder mazen zijn ("uitsluitend Nederland heeft de sleutel, niemand anders").

## Wat staat waar
| Onderdeel | Map | Stand |
|---|---|---|
| SEAL-formule versie 3 (regels, code, tests, kalibratie) | `seal-formule/` | Werkt. Vervangbaarheid is een as. Eerdere versies in `seal-formule/v1` en `v2`. |
| Aanvallen op formule, eisen, contractteksten en casussen | `redteam/` | Ruim 300 gaten en mazen, elk met voorgestelde oplossing. |
| Contractteksten zonder mazen | `contracten/generator/` | 69 artikelen herschreven, 22 nieuw. Uitvoer (`contracten/regels/eisen.yaml`, sjablonen) wordt opnieuw gegenereerd. |
| Selectie van eisen | `contracten/regels/` | Nieuwe regel R-KERN: een kern-eis valt alleen af op niveau. |

## Lopende branches van andere threads
| Wie | Branch | Wat |
|---|---|---|
| Front-end (site) | `claude/project-thread-sg3cxr` (PR 11) | Site; wacht op de formule om het niveau te bepalen. |
| Back-end (Wetwacht) | `claude/project-thread-0c9l7y` (PR 14) | Dagelijkse koppeling wetgeving en rechtspraak naar eisen. Leest `eisen.yaml` alleen. |
| Pitch | `claude/project-thread-3vuaif` | Deck en licentie. Gebruikt cijfers uit de formule. |

## Open
- Formule en teksten zijn niet getoetst door een inkoopdeskundige of jurist.
- Wetsartikelen in nieuwe teksten zijn niet geverifieerd.
- De site rekent nog niet met formule versie 3.
