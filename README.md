<img src="assets/icon.svg" width="64" height="64" alt="">

# Van beleid naar inkooptafel: gerichte eisenset per SEAL-niveau en scope

Inzending OneGov AI Hackathon #3, challenge 2. **Concept, opgesteld met hulp van AI. Geen juridisch advies; teksten zijn niet door een jurist getoetst.**

Een inkoper geeft een SEAL-niveau (of laat het uitrekenen), de tendersoort en de scope van de inkoop op. Vaste regels kiezen daaruit een eisenset. Elke eis verwijst naar een openbare bron; elke eis die afvalt krijgt een reden. Geen taalmodel beslist over niveau, classificatie of selectie.

## Snel starten

Benodigd: Python 3.10+ met `pyyaml`, `python-docx` en `pytest`; Node 20+ voor de site-tests.

```
pip install pyyaml python-docx pytest

# Stap 03 zonder interface: eisenset per casus, als Markdown en Word
python3 contracten/regels/maak_casussen.py           # schrijft contracten/casussen/*.md en *.docx

# Eigen inkoop exporteren (.md of .docx, volgt uit de extensie)
python3 contracten/regels/exporteer.py --casus ggd-forensisch --uit set.docx
python3 contracten/regels/exporteer.py --niveau 2 --tendersoort ict-saas --omvang saas \
    --veldgroepen naam,email --organisaties 4 --uit set.md

# Tests (regels, casussen, export)
python3 -m pytest contracten/regels
python3 -m pytest seal-formule/test_bereken.py

# Website: open site/dist/index.html in een browser (geen server nodig). Opnieuw bouwen:
python3 site/bouw.py
```

## Uitgewerkte casussen

De vier casussen uit de challenge, gegenereerd uit `contracten/regels/casussen.yaml`. Het niveau per casus is een aanname van het team en staat erbij.

| Casus | Niveau | Scope | Gekozen / afgevallen |
|---|---|---|---|
| [BAG Purmerend](contracten/casussen/bag-purmerend.md) | SEAL-2 | Eén SaaS-module, 4 gemeenten, vooral openbare gegevens | 66 / 75 |
| [Standaardsoftware GGD Hollands Noorden](contracten/casussen/ggd-hn.md) | SEAL-2 | Licenties via reseller, software draait bij de GGD | 62 / 79 |
| [Hosting en beheer 126 applicaties, Amsterdam](contracten/casussen/hent-amsterdam.md) | SEAL-3 | Hosting en technisch applicatiebeheer | 73 / 68 |
| [Forensische geneeskunde, GGD](contracten/casussen/ggd-forensisch.md) | SEAL-3 | Vervanging één applicatie, bijzondere persoonsgegevens, meerdere GGD'en | 79 / 62 |

Zelfde niveau, andere scope, andere set: BAG en GGD Hollands Noorden (beide SEAL-2). Hoe de inzending zich verhoudt tot de jurycriteria: [docs/JURYTOETS.md](docs/JURYTOETS.md).

## Waar staat wat

| Map | Inhoud |
|---|---|
| `contracten/regels/` | Eisenbibliotheek (`eisen.yaml`, 141 eisen met bron), selectieregels (`selectie.yaml`), `selecteer.py`, `exporteer.py`, tests |
| `contracten/casussen/` | Uitgewerkte casussen (.md en .docx) |
| `contracten/generator/` | Bouwt `eisen.yaml` en de contractsjablonen uit de bronnen |
| `seal-formule/` | Uitvalimpact naar SEAL-niveau, met kalibratie op TenderNed |
| `site/` | Webinterface, draait volledig in de browser |
| `systeem/` | Backend: gebronde eisvoorstellen met controle door de ambtenaar |

## Uitgangspunten

- Regels staan in leesbare configuratie (`selectie.yaml`); een wijziging daarin verandert de uitkomst en de tests laten zien wat.
- Wettelijke minimumeisen zijn de ondergrens en vallen nooit af op scope.
- Een taalmodel mag helpen bronnen te zoeken; het beslist niets.

## Licentie

Code: MIT (`LICENSE`). Regels, casussen en documentatie: CC BY 4.0 (`LICENSE-docs`). Bestanden met een eigen licentiebestand (zoals `contracten/generator/bron/LICENSE-DATA`) houden die licentie.
