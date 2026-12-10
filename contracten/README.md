# Contracten: eisenbibliotheek, generator, selectieregels en casussen

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.

Deze map bevat de eisenbibliotheek van **147 contractbouwstenen** (141 artikelen en 6 bijlagen) voor overheidsinkopen op SEAL-niveau 0 t/m 4, de generator die daaruit sjablonen en browserdata maakt, de deterministische selectieregels en de uitgewerkte casussen. Van de 113 concept-SVB-maatregelen (ATLAS v0.7) zijn er 82 aan een of meer eisen gekoppeld. De overige 31 hebben een vastgelegde bestemming en reden.

## Enige bron van waarheid

- `regels/eisen.yaml`: handmatig onderhouden bronbestand met alle 147 eisen (tekst, niveaus, tendersoorten, datasoorten, wettelijke ondergrens, SVB-koppeling, motivering, afvalredenen, `vorm`, `verband`, `letop`).
- `generator/bron/sjabloon.yaml`: SEAL-namen en duiding, standaard- en Den Haag-opmaak, geraadpleegde bronnen en opbouw van referentiecontracten.
- `generator/bron/tendersoorten.yaml`: de 107 tendersoorten met groep, standaard-SEAL en typische datasoorten (extra artikelen worden afgeleid uit `regels/eisen.yaml`).
- `generator/bron/svb-koppeling.yaml`: bestemming, scope en reden voor SVB-maatregelen zonder eigen contracteis.
- `generator/bron/svb-maatregelen.yaml`: de 113 concept-maatregelen uit ATLAS v0.7 (zie `generator/bron/BRON.md`).
- `regels/selectie.yaml` en `regels/casussen.yaml`: handmatig onderhouden selectieregels en voorbeeldcasussen.

## Wat wordt waaruit gegenereerd

| Commando | Bron | Uitvoer |
|---|---|---|
| `python3 contracten/generator/maak.py` | `regels/eisen.yaml`, `generator/bron/*.yaml`, `../database/organisaties.yaml` | `sjablonen/algemeen/sjabloon-seal{0..4}.docx` (5), `sjablonen/den-haag/*.docx` (5), `sjablonen/per-tendersoort/*.docx` (107), `organisaties/*.docx` (25), `sjablonen/bronnenoverzicht-aanbestedingscontracten.xlsx`, `generator/uit/sjabloon-teksten.js`, `generator/uit/tendersoorten.js` |
| `python3 contracten/generator/maak.py --uit <map>` | idem | Dezelfde uitvoer onder `<map>/contracten/`, plus een genormaliseerde kopie van `<map>/contracten/regels/eisen.yaml` |
| `python3 contracten/regels/maak_invoer.py` | `generator/bron/tendersoorten.yaml` | `regels/invoer-per-tendersoort.yaml` |
| `python3 contracten/regels/maak_casussen.py` | `regels/casussen.yaml` en de eisen en regels via `regels/selecteer.py` | `casussen/*.md` en `casussen/*.docx` |
| `python3 contracten/volwassenheid/koppel.py` | `volwassenheid/domeinen.yaml`, `volwassenheid/voorbeeld-processen.yaml`, `regels/casussen.yaml` en de eisen en regels via `regels/selecteer.py` | `volwassenheid/uitvoer/*.md` en `volwassenheid/uitvoer/*.json` |

Draai deze commando's vanuit de hoofdmap van de repository. De uitvoerpaden in de tabel zijn relatief aan `contracten/`, behalve bij `--uit`.
De generator schrijft `sjabloon-teksten.js` en `tendersoorten.js` naar `generator/uit/`; `bouw.py` registreert die als uitvoer van stap `eisen`. De demo laadt oudere, afwijkende kopieën uit [sites/demo/js/](../sites/demo/js/), die `bouw.py` niet bijwerkt.

## Indeling van de map

- `generator/`: `maak.py`, `test_generator.py` en bronbestanden onder `generator/bron/`.
- `regels/`: `eisen.yaml`, `selectie.yaml`, `casussen.yaml`, `invoer-per-tendersoort.yaml`, de referentie-implementatie `selecteer.py`, `exporteer.py`, `maak_casussen.py`, `maak_invoer.py` en de toetsen.
- `sjablonen/`: gegenereerde Word-sjablonen (`algemeen/`, `den-haag/`, `per-tendersoort/`) en `bronnenoverzicht-aanbestedingscontracten.xlsx`.
- `organisaties/`: gegenereerde Word-sjablonen per organisatie en SEAL-niveau.
- `casussen/`: gegenereerde eisensets (.md en .docx) voor de vier voorbeeldcasussen.
- `volwassenheid/`: koppeling met het DACC Volwassenheidsmodel (zonder het SEAL-niveau of de eisenselectie te wijzigen).

## Selectieregels in volgorde

`regels/selecteer.py` past de regels deterministisch en zonder taalmodel toe in deze volgorde:

1. **R-NIVEAU**: eisen buiten het gekozen SEAL-niveau vallen af.
2. **R-KERN**: de 46 kerneisen vallen op de niveaus waarvoor zij gelden nooit af op tendersoort, scope, omvang, datasoort of voorwaarde.
3. **R-TENDER**: tendersoort-specifieke eisen voor een andere tendersoort vallen af.
4. Voor eisen zonder onvoorwaardelijke wettelijke grondslag (`wettelijk.altijd = false`):
   - **R-SCOPE** (met **R-SCOPE-FEITELIJK**): eisen buiten de gekozen scope vallen af. Voor sommige eisen moet de toegang van de leverancier aantoonbaar zijn uitgesloten. Anders blijft de eis staan met een open vraag.
   - **R-OMVANG** (met **R-OMVANG-GEVOELIG**): zware regie-/bewijseisen vallen af bij kleine inkopen, maar nooit bij bijzondere persoonsgegevens of identificatienummers.
   - **R-DATASOORT** (met **R-DATASOORT-STANDAARD**): eisen die alleen voor bepaalde datasoorten gelden, vallen af als die ontbreken. Gebruik door natuurlijke personen of een ontbrekende motivering leidt tot de datasoort persoonsgegevens.
   - **R-VOORWAARDE**: een voorwaardelijke eis valt af bij een gemotiveerd "nee". Voor sommige voorwaarden bepalen de datasoorten of de eis geldt. Bij een onbeantwoorde voorwaarde of een "nee" zonder motivering blijft de eis staan met een open vraag.

Een eis met `wettelijk.altijd = true` valt nooit af op scope, omvang, datasoort of voorwaarde. Een geschiktheidseis met `letop: kan-markt-beperken` wordt op SEAL-3/4 alleen als knock-out opgenomen als `motivering_knockout` is ingevuld; zonder die motivering wordt hij omgezet naar `pve`.

## Cijfers uit de bibliotheek

- **Vorm (`vorm`):** 87 `contract`, 49 `pve`, 6 `geschiktheid`, 5 `gunning`. Deze indeling is door het team afgeleid en nog niet juridisch getoetst.
- **Per SEAL-niveau (totaal / algemeen zonder tendersoort / `kan-markt-beperken` / `geschiktheid`):**
  - SEAL-0: 38 totaal (21 algemeen), 0 `kan-markt-beperken`, 0 `geschiktheid`
  - SEAL-1: 78 totaal (41 algemeen), 1 `kan-markt-beperken`, 3 `geschiktheid`
  - SEAL-2: 101 totaal (55 algemeen), 8 `kan-markt-beperken`, 4 `geschiktheid`
  - SEAL-3: 116 totaal (61 algemeen), 15 `kan-markt-beperken`, 4 `geschiktheid` (3 met `kan-markt-beperken`, alle 3 met `motivering_knockout`)
  - SEAL-4: 113 totaal (61 algemeen), 19 `kan-markt-beperken`, 3 `geschiktheid` (3 met `kan-markt-beperken`, alle 3 met `motivering_knockout`)

| Casus | Niveau | Gekozen (van 147) | Vorm (`contract` / `pve` / `geschiktheid` / `gunning`) | `kan-markt-beperken` |
|---|---|---|---|---|
| [BAG Purmerend](casussen/bag-purmerend.md) | SEAL-2 | 72 | 43 / 25 / 2 / 2 | 6 |
| [Hosting en applicatiebeheer Amsterdam](casussen/hent-amsterdam.md) | SEAL-3 | 79 | 41 / 33 / 2 / 3 | 14 |
| [Standaardprogrammatuur GGD Hollands Noorden](casussen/ggd-hn.md) | SEAL-2 | 68 | 42 / 22 / 1 / 3 | 6 |
| [Forensische geneeskunde GGD](casussen/ggd-forensisch.md) | SEAL-3 | 85 | 45 / 35 / 2 / 3 | 13 |

## Toetsen draaien

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m pytest -p no:cacheprovider contracten -q
```

Draai dit commando vanuit de hoofdmap. De opties schakelen Python-bytecode en de pytest-cache uit.
