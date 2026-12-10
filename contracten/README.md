# Contracten: eisenbibliotheek, generator, selectieregels en casussen

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.

Deze map bevat de eisenbibliotheek van **147 contractbouwstenen** (141 artikelen en 6 bijlagen) voor overheidsinkopen op SEAL-niveau 0 t/m 4, de generator die daaruit sjablonen en browserdata maakt, de deterministische selectieregels en de uitgewerkte casussen. Samen dekken de 141 eisen de 113 concept-SVB-maatregelen (ATLAS v0.7), waarbij elke maatregel ofwel door een of meer eisen wordt gedekt ofwel een vastgelegde bestemming en reden heeft.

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
| `python3 contracten/generator/maak.py` | `regels/eisen.yaml`, `generator/bron/*.yaml` | `sjablonen/algemeen/sjabloon-seal{0..4}.docx` (5), `sjablonen/den-haag/*.docx` (5), `sjablonen/per-tendersoort/*.docx` (107), `sjablonen/bronnenoverzicht-aanbestedingscontracten.xlsx`, `sites/wizard/js/sjabloon-teksten.js`, `sites/wizard/js/tendersoorten.js` |
| `python3 contracten/generator/maak.py --uit <map>` | idem | Alle bovenstaande bestanden plus een genormaliseerde kopie van `regels/eisen.yaml` onder `<map>` (raakt niets in de repo) |
| `python3 contracten/regels/maak_invoer.py` | `generator/bron/tendersoorten.yaml` | `regels/invoer-per-tendersoort.yaml` |
| `python3 contracten/regels/maak_casussen.py` | `regels/eisen.yaml`, `regels/selectie.yaml`, `regels/casussen.yaml` | `casussen/*.md` en `casussen/*.docx` |
| `python3 contracten/volwassenheid/koppel.py` | `volwassenheid/domeinen.yaml`, `voorbeeld-processen.yaml`, `regels/*` | `volwassenheid/uitvoer/*.md` en `*.json` |

Alle commando's werken vanaf elke werkmap.

## Indeling van de map

- `generator/`: `maak.py`, `test_generator.py` en bronbestanden onder `generator/bron/`.
- `regels/`: `eisen.yaml`, `selectie.yaml`, `casussen.yaml`, `invoer-per-tendersoort.yaml`, de referentie-implementatie `selecteer.py`, `exporteer.py`, `maak_casussen.py`, `maak_invoer.py` en de toetsen.
- `sjablonen/`: gegenereerde Word-sjablonen (`algemeen/`, `den-haag/`, `per-tendersoort/`) en `bronnenoverzicht-aanbestedingscontracten.xlsx`.
- `casussen/`: gegenereerde eisensets (.md en .docx) voor de vier voorbeeldcasussen.
- `volwassenheid/`: koppeling met het DACC Volwassenheidsmodel (zonder het SEAL-niveau of de eisenselectie te wijzigen).

## Selectieregels in volgorde

`regels/selecteer.py` past de regels deterministisch en zonder taalmodel toe in deze volgorde:

1. **R-NIVEAU**: eisen buiten het gekozen SEAL-niveau vallen af.
2. **R-KERN**: de 45 kern-eisen vallen op de niveaus waarvoor zij gelden nooit af op tendersoort, scope, omvang, datasoort of voorwaarde.
3. **R-TENDER**: tendersoort-specifieke eisen voor een andere tendersoort vallen af.
4. Voor eisen zonder onvoorwaardelijke wettelijke grondslag (`wettelijk.altijd = false`):
   - **R-SCOPE** (met **R-SCOPE-FEITELIJK**): eisen buiten de gekozen omvang vallen af, behalve wanneer toegang van de leverancier niet aantoonbaar is uitgesloten (dan blijft de eis staan met een open vraag).
   - **R-OMVANG** (met **R-OMVANG-GEVOELIG**): zware regie-/bewijseisen vallen af bij kleine inkopen, maar nooit bij bijzondere persoonsgegevens of identificatienummers.
   - **R-DATASOORT** (met **R-DATASOORT-STANDAARD**): persoonsgegevenseisen vallen alleen af als de scope geen persoonsgegevens bevat (gebruik door personen of ontbrekende motivering impliceert persoonsgegevens).
   - **R-VOORWAARDE**: wettelijke eisen met een voorwaarde vallen alleen af bij een gemotiveerd "nee" (of afgeleide datasoort); anders blijven ze staan met een open vraag.

Een eis met `wettelijk.altijd = true` valt nooit af op scope, omvang, datasoort of voorwaarde. Een geschiktheidseis met `letop: kan-markt-beperken` wordt op SEAL-3/4 alleen als knock-out opgenomen als `motivering_knockout` is ingevuld; zonder die motivering wordt hij omgezet naar `pve`.

## Cijfers uit de bibliotheek (stand 9 december, toen 141 eisen)

- **Vorm (`vorm`):** 82 `contract`, 48 `pve`, 6 `geschiktheid`, 5 `gunning` (eigen afleiding; niet juridisch getoetst op art. 1.10 Aw 2012 of de Gids Proportionaliteit).
- **Per SEAL-niveau (totaal / algemeen zonder tendersoort / `kan-markt-beperken` / `geschiktheid`):**
  - SEAL-0: 37 totaal (20 algemeen), 0 `kan-markt-beperken`, 0 `geschiktheid`
  - SEAL-1: 73 totaal (37 algemeen), 1 `kan-markt-beperken`, 3 `geschiktheid`
  - SEAL-2: 95 totaal (51 algemeen), 8 `kan-markt-beperken`, 4 `geschiktheid`
  - SEAL-3: 110 totaal (57 algemeen), 15 `kan-markt-beperken`, 4 `geschiktheid` (3 met `kan-markt-beperken`, alle 3 met `motivering_knockout`)
  - SEAL-4: 107 totaal (57 algemeen), 19 `kan-markt-beperken`, 3 `geschiktheid` (3 met `kan-markt-beperken`, alle 3 met `motivering_knockout`)

| Casus | Niveau | Gekozen (van 141) | Vorm (`contract` / `pve` / `geschiktheid` / `gunning`) | `kan-markt-beperken` |
|---|---|---|---|---|
| BAG Purmerend (`bag-purmerend`) | SEAL-2 | 66 | 38 / 24 / 2 / 2 | 6 |
| Hosting en applicatiebeheer Amsterdam (`amsterdam-hent`) | SEAL-3 | 73 | 36 / 32 / 2 / 3 | 14 |
| Standaardprogrammatuur GGD Hollands Noorden (`ggd-hn`) | SEAL-2 | 62 | 37 / 21 / 1 / 3 | 6 |
| Forensische geneeskunde GGD (`ggd-forensisch`) | SEAL-3 | 79 | 40 / 34 / 2 / 3 | 13 |

## Toetsen draaien

```sh
python3 -m pytest contracten -q
```

De toetsen zijn werkmap-onafhankelijk en schrijven niets in de repository.
