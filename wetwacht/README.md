# Wetwacht

Deterministische koppeling van nieuwe wetgeving (BWB, Staatsblad) en rechtspraak aan de eisen in `contracten/regels/eisen.yaml`, plus verwerking van terugkoppelingen (JSON). Geen taalmodel: ophalen, koppelen en markeren gebeurt met vaste regex en tabellen.

## Verantwoordelijkheid

- **Wetwacht** haalt bronnen op, koppelt aan eisen met letterlijke reden en zet wijzigingsvoorstellen met status `open` in de wachtrij. Wetwacht wijzigt zelf nooit een eistekst (`eisen.yaml` blijft ongemoeid).
- **Jurist** (naam, rol en reden verplicht) keurt een voorstel goed of af. Bij goedkeuring hoort een actie (`wijzig`, `nieuw`, `vervalt` of `geen-gevolg`); bij `wijzig` of `nieuw` levert de jurist zelf de tekst aan. Goedgekeurde wijzigingen komen als genummerde regelset-versie (`JJJJ-MM-DD.n`) in de overlay `data/regelset-wijzigingen.yaml`.
- **Ambtenaar** (naam, organisatie en reden verplicht) kiest per lopende tender of een goedgekeurde versie wordt overgenomen.
- **Kantoor** (concept, niet gebouwd): `python3 -m wetwacht verwerk-besluiten` is een prototype dat een besluitenbestand toepast. Het wijzigt `contracten/regels/goedkeuring.yaml` en `contracten/regels/eisen-kantoor.yaml` en bouwt `sites/demo/js/eisen-status.js` opnieuw. Ook dan blijft `eisen.yaml` ongewijzigd.
- Elk besluit van een jurist of ambtenaar via `beoordeel` en `overneem` staat in een append-only logboek met sha256-hashketen (`data/besluiten.jsonl`). AI-namen of onbekende rollen worden geweigerd.

## Bronnen en bestanden

- **Bronbestanden:** `bewaking.yaml` (bewaakte BWB-wetten, Staatsblad en Rechtspraak-rechtsgebieden; de lijsten voor EUR-Lex en het Hof van Justitie zijn alleen configuratie en worden nog niet opgehaald), `fixtures/` (ingekorte openbare voorbeeldbestanden van 9 december 2026 voor de demo en tests), `contracten/regels/eisen.yaml` (alleen gelezen).
- **Gegenereerde bestanden:**
  - `koppeltabel.yaml`: gebouwd uit `contracten/regels/eisen.yaml` met `python3 -m wetwacht.koppeltabel` (of `python3 bouw.py --stap koppeltabel`).
  - `demo/`: voorbeelduitvoer op de fixtures met vaste klok (`2026-12-09T22:51:55Z`), gebouwd met `python3 -m wetwacht demo`.
  - `sites/demo/js/kantoor-status.js`: status per eis uit `data/` of (als die ontbreekt) `demo/data/`, gebouwd met `python3 -m wetwacht sitestatus --uit sites/demo/js/kantoor-status.js`.
  - `sites/demo/js/wetwacht-voorstellen.js`: open voorstellen voor het Kantoor-prototype, gebouwd met `python3 -m wetwacht exporteer-site`.
  - `python3 bouw.py` bouwt beide sitebestanden mee (stap `sitebestanden`, via `sites/demo/tools/genereer.py`). De demo laadt ze nu niet.
  - `data/`: werkmap voor echte runs (niet in git op `main`; de workflow schrijft naar branch `wetwacht/dagelijks`). Een andere map kan met de omgevingsvariabele `WETWACHT_DATA`.

Openbare bronnen (BWB-id's gecontroleerd op 9 december 2026; de Cyberbeveiligingswet had toen nog geen BWB-id):

| Bron | Wat | Endpoint |
|---|---|---|
| BWB (`wetten.overheid.nl`) | nieuwe toestand van wet, AMvB of regeling | `zoekservice.overheid.nl/sru/Search` |
| Officiële bekendmakingen | Staatsblad | `repository.overheid.nl/sru` |
| Rechtspraak open data | uitspraken per rechtsgebied (Atom; META alleen in de demo) | `data.rechtspraak.nl/uitspraken` |

Als een bron niet bereikbaar is, meldt Wetwacht `NIET GEDRAAID` met de reden in `data/dagrapport.md`.

## Commando's

```bash
python3 -m wetwacht.koppeltabel              # bouw koppeltabel.yaml uit eisen.yaml
python3 -m wetwacht demo                     # draai deterministisch op fixtures (geen netwerk)
python3 -m wetwacht dagelijks                # haal echte bronnen op (handmatige GitHub-workflow)
python3 -m wetwacht wachtrij                 # toon open voorstellen
python3 -m wetwacht beoordeel --voorstel VS-... --besluit goedgekeurd --actie wijzig --tekst "..." --naam "N. Jurist" --rol jurist --reden "..."
python3 -m wetwacht overneem --tender T1 --versie 2026-12-09.1 --naam "N. Ambtenaar" --organisatie "Gemeente X" --reden "..."
python3 -m wetwacht controleer               # controleer hashketen van data/besluiten.jsonl
python3 -m wetwacht terugkoppeling bestand.json
python3 -m wetwacht sitestatus --uit sites/demo/js/kantoor-status.js
python3 -m wetwacht verwerk-besluiten kantoor-besluiten.json   # prototype Kantoor
python3 -m wetwacht exporteer-site           # schrijft wetwacht-voorstellen.js
python3 -m pytest wetwacht -q -p no:cacheprovider
```

## GitHub-workflow

`.github/workflows/wetwacht.yml` start alleen **handmatig** (`workflow_dispatch`, geen dagelijkse planning). De workflow draait `python3 -m wetwacht dagelijks`, controleert de hashketen en commit eventuele nieuwe bestanden in `wetwacht/data/` naar branch `wetwacht/dagelijks`.
