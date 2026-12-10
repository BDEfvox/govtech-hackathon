<img src="assets/icon.svg" width="64" height="64" alt="">

# Van beleid naar inkooptafel: gerichte eisenset per SEAL-niveau en scope

Inzending OneGov AI Hackathon #3, challenge 2. **Concept, opgesteld met hulp van AI. Geen juridisch advies; teksten zijn niet door een jurist getoetst.**

Een ambtenaar beschrijft wat hij wil inkopen. Vaste regels bepalen daaruit het SEAL-niveau (hoe kritiek is de dienst, welke gegevens spelen een rol) en kiezen een eisenset. Elke eis verwijst naar een openbare bron, elke eis die afvalt krijgt een reden, en open plekken in eisen worden gevuld met letterlijke citaten uit bronnen. Geen taalmodel beslist over niveau, classificatie of selectie; een ambtenaar of jurist keurt alles goed.

De hele werkwijze in negen stappen staat in [docs/workflow/README.md](docs/workflow/README.md).

## Snel starten

**Deze tak is een meting en wordt niet gemerged:** alleen het nieuwe systeem, zonder de oude site en de oude stromen. Wat er verdween en het aantal regels staan in [ALLEEN-DE-KERN.md](ALLEEN-DE-KERN.md).

Nodig: Node 20+ en Python 3.10+ met `pip install pyyaml python-docx pytest`.

```
# De schermen: open schermen/index.html in Chrome (geen server nodig), of start de server met de dossier-API
cd systeem && npm start            # http://127.0.0.1:8787, zie systeem/DOSSIER-API.md

# De gegenereerde bestanden opnieuw maken uit de bronbestanden
python3 bouw.py                    # --controleer faalt als een gegenereerd bestand in git niet bij is

# Alle tests
./toets.sh
```

## Waar staat wat

| Map | Inhoud | Begin bij |
|---|---|---|
| `kern/` | De domeinkern in zuivere JavaScript: niveau, eisen, dossier, Kantoor, meetbaar maken, documenten | `kern/ONTWERP.md` |
| `schermen/` | Vijf schermen op de kern, per rol | `schermen/README.md` |
| `systeem/` | Kleine server en Cloudflare Worker met de dossier-API, en het corpus met openbare bronnen | `systeem/DOSSIER-API.md` |
| `contracten/` | De eisenbibliotheek (`regels/eisen.yaml`, 141 eisen met bron), de selectieregels en de casussen | `contracten/README.md` |
| `seal-formule/` | Van tender naar SEAL-niveau: de matrix kritikaliteit × gegevens, de formule, kalibratie en kritiek | `seal-formule/README.md` |
| `wetwacht/` | Volgt nieuwe wetten en uitspraken en stelt voor welke eisen een jurist opnieuw moet bekijken | `wetwacht/README.md` |
| `levensvatbaarheid/` | Beoordeelt of een open-sourceproject levensvatbaar genoeg is om op te bouwen | `levensvatbaarheid/README.md` |
| `onderzoek/`, `redteam/`, `aanbestedingen/` | Onderzoeksgegevens, aanvallen op formule en teksten, openbare aanbestedingsstukken | `onderzoek/README.md` |
| `docs/`, `pitch/` | Opdracht, workflow, achtergrond en pitch (beschrijven ook het oude systeem) | `docs/workflow/README.md` |
| `site/` | Alleen de lettertypen en bevroren scripts voor vergelijkingstests | `site/README.md` |

### Eén bron, de rest wordt gegenereerd

| Bron (met de hand onderhouden) | Wordt gegenereerd |
|---|---|
| `contracten/regels/*.yaml`, `contracten/generator/bron/`, `seal-formule/*.yaml`, `kern/gegevens/*.yaml` | `kern/gegevens/bundel.js`, `kern/dist/kern.js` |
| `contracten/regels/eisen.yaml` | `wetwacht/koppeltabel.yaml` |
| `systeem/bronnen/` | `systeem/data/corpus.json` (`npm run bouw:bronnen` in `systeem/`) |

## Wat deze tak niet kan

Vergeleken met de oude site en de oude stromen ontbreekt onder meer:

- een Word-, PDF- of Excel-bestand inlezen;
- uit bronnen nieuwe eisen opstellen: de kern kiest uit de bibliotheek;
- vragen die per soort inkoop verschillen;
- vergelijkbare eerdere aanbestedingen tonen;
- gegevens indelen met combinatieregels;
- overzichten over meer dossiers heen;
- landingszones toetsen;
- blanco contractsjablonen per soort inkoop.

De volledige tabel staat in [ALLEEN-DE-KERN.md](ALLEEN-DE-KERN.md).


## Uitgewerkte casussen

De vier casussen uit de challenge, uit `contracten/regels/casussen.yaml`. Het niveau per casus is een aanname van het team en staat erbij.

| Casus | Niveau | Scope | Gekozen / afgevallen |
|---|---|---|---|
| BAG Purmerend | SEAL-2 | Eén SaaS-module, 4 gemeenten, vooral openbare gegevens | 66 / 75 |
| Standaardsoftware GGD Hollands Noorden | SEAL-2 | Licenties via reseller, software draait bij de GGD | 62 / 79 |
| Hosting en beheer 126 applicaties, Amsterdam | SEAL-3 | Hosting en technisch applicatiebeheer | 73 / 68 |
| Forensische geneeskunde, GGD | SEAL-3 | Vervanging één applicatie, bijzondere persoonsgegevens, meerdere GGD'en | 79 / 62 |

Zelfde niveau, andere scope, andere set: BAG en GGD Hollands Noorden (beide SEAL-2). Hoe de inzending zich verhoudt tot de jurycriteria: [docs/JURYTOETS.md](docs/JURYTOETS.md).

## Uitgangspunten

- Regels staan in leesbare configuratie; een wijziging daarin verandert de uitkomst en de tests laten zien wat.
- Wettelijke minimumeisen zijn de ondergrens en vallen nooit af op scope.
- Een taalmodel mag helpen bronnen te zoeken en geeft signalen; het beslist niets.
- Alleen openbare bronnen; materiaal dat alleen via Alkemio is gedeeld, gebruiken we niet.

## Licentie

Code: MIT (`LICENSE`). Regels, casussen en documentatie: CC BY 4.0 (`LICENSE-docs`). Bestanden met een eigen licentiebestand (zoals `contracten/generator/bron/LICENSE-DATA`) houden die licentie.
