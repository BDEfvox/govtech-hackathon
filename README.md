<img src="assets/icon.svg" width="64" height="64" alt="">

# Van beleid naar inkooptafel: gerichte eisenset per SEAL-niveau en scope

Inzending OneGov AI Hackathon #3, challenge 2. **Concept, opgesteld met hulp van AI. Geen juridisch advies; teksten zijn niet door een jurist getoetst.**

Een ambtenaar beschrijft wat die wil inkopen en kan in stap 1 vragen beantwoorden over hoe kritiek en hoe vervangbaar de dienst is. Vaste regels bepalen het voorgestelde SEAL-niveau en kiezen uit Octavians vaste database met SMART-eisen per niveau en tendersoort. Van de 147 concepteisen komen er 18 uit een openbare bron. Het team leidde er 123 af; 6 zijn conceptteksten in eigen woorden uit tenderdocumenten. Geen van de 147 eisen is door een jurist getoetst. Het Kantoor, de centrale juristeninstantie die de database zou vaststellen, is een concept en is niet gebouwd.

De AI-laag stelt tenderspecifieke eisen en op verzoek waarden voor open plekken voor, met letterlijke broncitaten. De ambtenaar beoordeelt de voorstellen. De jurist tekent de aangenomen eisen per eis af.

De demo-site met backend staat live op <https://ons-systeem.goals-app.workers.dev> (zonder wachtwoord).

De hele werkwijze in negen stappen staat in [docs/workflow/README.md](docs/workflow/README.md).

## Snel starten

Nodig: Node 20+ en Python 3.10+ met `pip install pyyaml python-docx openpyxl pytest`.

```
# De actieve site: open in een browser (één bestand, geen server nodig)
sites/demo/dist/index.html          # de demo-site van de pitch, met rapport en Word in de huisstijl van de organisatie

# De backend lokaal: de demo op /, testschermen (routekaart, gids) op /systeem/, API op /api/*
(cd systeem && npm start)          # http://127.0.0.1:8787, zie systeem/CONTRACT.md

# Alles opnieuw genereren uit de bronbestanden (eisen, sjablonen, sitegegevens, de demo-site in sites/demo/dist/)
python3 bouw.py                    # --controleer faalt als een gegenereerd bestand in git niet bij is

# Alle tests
./toets.sh                         # met --demo-doorklik ook de doorkliktest in Chrome
```

Eén eisenset zonder interface:

```
python3 contracten/regels/exporteer.py --casus ggd-forensisch --uit set.docx
python3 contracten/regels/exporteer.py --niveau 2 --tendersoort ict-saas --omvang saas \
    --veldgroepen naam,email --organisaties 4 --uit set.md
```

## Waar staat wat

| Map | Inhoud | Begin bij |
|---|---|---|
| `sites/` | Er is één site (`sites/demo/`); de oude varianten zijn verwijderd | `sites/README.md` |
| `sites/demo/` | **Actief.** De demo-site van de pitch: zonder server, met rapport en Word in de huisstijl van de organisatie | `sites/demo/README.md` |
| `kern/` | De domeinkern (zuivere JavaScript): rekent van invoer naar niveau, eisen, Kantoor (prototype van het concept) en contract, met één dossier per tender | `kern/ONTWERP.md` |
| `systeem/` | De backend (Node en Cloudflare Worker, zonder afhankelijkheden): maakt eisen meetbaar en stelt tenderspecifieke eisen voor met citaten uit bronnen, met controle door de ambtenaar | `systeem/CONTRACT.md` |
| `contracten/` | De eisenbibliotheek (`regels/eisen.yaml`, 147 eisen met bron), de selectieregels, de generator van de contractsjablonen en de uitgewerkte casussen | `contracten/README.md` |
| `database/` | De eisendatabase (SQLite en CSV): de 147 eisen met bron, de tendersoorten, de opmaak per organisatie en recente tenders | `database/README.md` |
| `gezamenlijk/` | Gezamenlijke inkoop voor meerdere organisaties tegelijk | `gezamenlijk/README.md` |
| `seal-formule/` | Van tender naar SEAL-niveau: de matrix kritikaliteit × gegevens (vloer SEAL-2, [verdeling over 7.815 tenders](seal-formule/verdeling-matrix.md)), de eerdere formule v3, kalibratie en kritiek | `seal-formule/README.md` |
| `wetwacht/` | Volgt nieuwe wetten en uitspraken en stelt voor welke eisen een jurist opnieuw moet bekijken | `wetwacht/README.md` |
| `levensvatbaarheid/` | Beoordeelt of een open-sourceproject levensvatbaar genoeg is om op te bouwen | `levensvatbaarheid/README.md` |
| `onderzoek/` | Onderzoeksgegevens: kaders, jurisprudentie, markt, ingedeelde tenders | `onderzoek/README.md` |
| `redteam/` | Aanvallen op de formule, de eisen en de contractteksten, met de status per gat | `redteam/STATUS-mazen-contracten.md` |
| `aanbestedingen/` | Openbare aanbestedingsstukken als voorbeeld: HenT (gemeente Amsterdam) en ESB (gemeente Hilversum), elk met een eigen README | `aanbestedingen/aanbesteding-hent/README.md` |
| `docs/` | De opdracht, de workflow, de toets aan de jurycriteria en achtergrondonderzoek | `docs/workflow/README.md` |
| `pitch/` | Pitchtekst, deck en de inlevering | `pitch/PITCHTEKST.md` |
| `tools/` | De doorkliktest en de nagespeelde gebruikerstest van de demo-site | `tools/README.md` |

Twee bestanden in de hoofdmap doen het werk voor de hele repository: `bouw.py` (genereren) en `toets.sh` (testen).

### Eén bron, de rest wordt gegenereerd

Wijzig alleen de bronbestanden; `python3 bouw.py` maakt de rest. De laatste rij heeft een eigen commando.

| Bron (met de hand onderhouden) | Wordt gegenereerd |
|---|---|
| `contracten/regels/eisen.yaml`, `selectie.yaml`, `contracten/generator/bron/`, `database/organisaties.yaml` | Contractsjablonen (Word, Excel) in `contracten/sjablonen/` en `contracten/organisaties/`, `contracten/generator/uit/sjabloon-teksten.js` en `tendersoorten.js` |
| `contracten/regels/eisen.yaml`, `selectie.yaml`, `systeem/casussen/` | `systeem/data/clausules.json` en `selectie-*.json` |
| `contracten/regels/eisen.yaml`, `selectie.yaml`, `contracten/generator/bron/tendersoorten.yaml`, `seal-formule/`, `database/bronnen.yaml`, `database/organisaties.yaml` | `database/eisen.sqlite`, `database/csv/` en `sites/demo/js/eisendatabase.js` |
| Eisen, selectie, matrix, casussen, `kern/*.js`, `kern/gegevens/*.yaml` | `kern/gegevens/bundel.js` en `kern/dist/kern.js` |
| `seal-formule/matrix-k-d.yaml`, `kd-per-soort.yaml` | `sites/demo/js/matrix-regels.js` |
| `contracten/generator/bron/tendersoorten.yaml` | `contracten/regels/invoer-per-tendersoort.yaml` |
| `contracten/regels/invoer-per-tendersoort.yaml`, `eisen.yaml`, `selectie.yaml` | `sites/demo/js/tenderinvoer.js` en `selectieregels.js` |
| `wetwacht/`, eisen, catalogus, `systeem/data/landingszones.json`, `levensvatbaarheid/regels.json` | In `sites/demo/js/`: `kantoor-status.js`, `wetwacht-voorstellen.js`, `eisen-status.js`, `catalogus-d.js`, `bijlagen-data.js` |
| `onderzoek/tenders-ingedeeld.xlsx` | `sites/demo/js/vergelijkbare-tenders.js` |
| `contracten/regels/eisen.yaml` | `wetwacht/koppeltabel.yaml` |
| `contracten/regels/casussen.yaml` | `contracten/casussen/*.md` en `*.docx` |
| `gezamenlijk/regels.yaml`, `gezamenlijk/voorbeelden/` | `gezamenlijk/uitvoer/*.md` |
| `systeem/data/landingszones.json`, `systeem/src/landingszones.js` | `docs/landingszones.md` |
| `sites/demo/js/`, `index.html`, stijlbestanden en lettertypen | `sites/demo/dist/index.html` |
| `systeem/bronnen/` | `systeem/data/corpus.json` (`npm run bouw:bronnen` in `systeem/`) |

`sites/demo/js/sjabloon-teksten.js` en `sites/demo/js/tendersoorten.js` worden nu niet opnieuw gegenereerd: de generator schrijft naar `contracten/generator/uit/`.

## Uitgewerkte casussen

De vier casussen uit de challenge, gegenereerd uit `contracten/regels/casussen.yaml`. Het niveau per casus is een aanname van het team en staat erbij.

| Casus | Niveau | Scope | Gekozen / afgevallen |
|---|---|---|---|
| [BAG Purmerend](contracten/casussen/bag-purmerend.md) | SEAL-2 | Eén SaaS-module, 4 gemeenten, vooral openbare gegevens | 72 / 75 |
| [Standaardsoftware GGD Hollands Noorden](contracten/casussen/ggd-hn.md) | SEAL-2 | Licenties via reseller, software draait bij de GGD | 68 / 79 |
| [Hosting en beheer 126 applicaties, Amsterdam](contracten/casussen/hent-amsterdam.md) | SEAL-3 | Hosting en technisch applicatiebeheer | 79 / 68 |
| [Forensische geneeskunde, GGD](contracten/casussen/ggd-forensisch.md) | SEAL-3 | Vervanging één applicatie, bijzondere persoonsgegevens, meerdere GGD'en | 85 / 62 |

Zelfde niveau, andere scope, andere set: BAG en GGD Hollands Noorden (beide SEAL-2). Hoe de inzending zich verhoudt tot de jurycriteria: [docs/JURYTOETS.md](docs/JURYTOETS.md).

## Uitgangspunten

- Regels staan in leesbare configuratie; een wijziging daarin verandert de uitkomst en de tests laten zien wat.
- Wettelijke minimumeisen zijn de ondergrens en vallen nooit af op scope.
- Een taalmodel stelt alleen voor. Vaste regels bepalen niveau, classificatie en selectie. Een ambtenaar of jurist beslist.
- Code zoekt naar passages in openbare normbronnen. Eerdere aanbestedingen zijn nooit een bron voor tenderspecifieke eisen. Materiaal dat alleen via Alkemio is gedeeld, gebruiken we niet.
- Het voorgestelde niveau is het hoogste van kritikaliteit (K), gegevens (D) en vervangbaarheid (V), minimaal SEAL-2. De vaste waarde per tendersoort is de ondergrens; de antwoorden in stap 1 kunnen K en V alleen verhogen.
- Een lager SEAL-niveau dan voorgesteld vraagt om onderbouwing.

## Licentie

Code: MIT (`LICENSE`). Regels, casussen en documentatie: CC BY 4.0 (`LICENSE-docs`). Bestanden met een eigen licentiebestand (zoals `contracten/generator/bron/LICENSE-DATA`) houden die licentie.
