# Van beleid naar inkooptafel: SEAL-niveau en gerichte eisenset

Inzending OneGov AI Hackathon #3, challenge 2. **Concept, geen juridisch advies.**

Een inkoper beantwoordt een paar vragen over de opdracht (wat koop je in, wat gebeurt er als de leverancier stopt, welke gegevens). De tool rekent daaruit met vaste regels een SEAL-profiel (EU Cloud Sovereignty Framework, SEAL-0 t/m 4) en stelt een gerichte eisenset samen. Elke eis verwijst naar een openbare bron; elke eis die afvalt krijgt een reden. Heb je al een niveau, dan vul je dat direct in.

## Snel starten
- Website: open `site/dist/index.html` in een browser (geen server nodig). Opnieuw bouwen: `python3 site/bouw.py`.
- Eisenselectie zonder interface: `python3 contracten/regels/selecteer.py` ; tests: `pytest contracten/regels`.
- SEAL-formule: `seal-formule/` (`seal-formule.yaml`, `bereken.py`, tests).

## Waar staat wat
| Map | Inhoud |
|---|---|
| `contracten/regels/` | Eisenbibliotheek (`eisen.yaml`), selectieregels (`selectie.yaml`), tests |
| `contracten/casussen/` | Uitgewerkte casussen: BAG Purmerend, GGD Hollands Noorden, Amsterdam hosting |
| `seal-formule/` | Uitvalimpact -> SEAL-profiel, kalibratie op TenderNed |
| `site/` | Webinterface (alleen in de browser) |
| `pitch/` | Pitchtekst, deck, juryvragen |

## Uitgangspunten
- Geen taalmodel beslist over SEAL-niveau, classificatie of selectie.
- Wettelijke minimumeisen zijn de ondergrens; minimumeis hooguit SEAL-3, niveau 4 via gunning.
- Geen inhoud uit niet-openbare bronnen (o.a. DACC-matrix) gebruikt.

## Licentie
Code: MIT (`LICENSE`). Regels, casussen en documentatie: CC BY 4.0 (`LICENSE-docs`). SVB-maatregelen: zie `contracten/generator/bron/LICENSE-DATA`.
