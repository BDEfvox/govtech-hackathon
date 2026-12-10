# Koppeling met het DACC Volwassenheidsmodel Digitale Autonomie (bonus C2)

Concept, opgesteld met behulp van AI. Niet getoetst door een jurist. Geen juridisch advies.

Het DACC-model beoordeelt een **primair proces**; onze tool maakt een eisenset per **systeem** (per aanbesteding).
Deze map verbindt die twee, zonder taalmodel en zonder het SEAL-niveau of de eisenselectie te veranderen.

## Wat het doet

1. **Invoer:** de uitkomst van de DACC-vragenlijst voor één proces (score en maximum per domein: strategie en bedrijfsvoering,
   technologie, leveranciersmanagement), plus de systemen die het proces ondersteunen, elk `onmisbaar` of `ondersteunend`.
2. **Systeem naar proces (bottom-up):** het hoogste SEAL-niveau van de onmisbare systemen bepaalt het procesniveau. Als geen systeem als onmisbaar is aangemerkt, telt het hoogste niveau van alle systemen.
3. **Proces naar systeem (top-down):** past de volwassenheid per domein bij dat niveau? Zo niet (een *gat*), dan krijgt elk
   systeem per zwak domein:
   - de eisen die al in zijn eisenset zitten en na gunning actief beheerd moeten worden;
   - eisen die op scope, omvang, datasoort of een wettelijke voorwaarde afvielen. De tool toont de oorspronkelijke reden. De inkoper beslist of de eis **met onderbouwing** wordt toegevoegd.

Draai vanuit de hoofdmap van de repository.

```sh
python3 contracten/volwassenheid/koppel.py
python3 -m pytest -q contracten/volwassenheid/test_koppel.py
```

Het script schrijft de voorbeeldprocessen als Markdown en JSON naar [uitvoer/](uitvoer/). Draai het opnieuw na wijzigingen aan de eisen, selectieregels of procesinvoer.

## Wat openbaar is en wat aanname is

- **Openbaar** ([VNG](https://vng.nl/nieuws/nieuw-model-geeft-gemeenten-meer-grip-op-digitale-autonomie),
  [AMS Institute](https://www.ams-institute.org/news/dacc-launches-maturity-model-for-assessing-the-digital-autonomy-of-core-processes/),
  [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/model-helpt-gemeenten-digitale-afhankelijkheden-blootleggen),
  [het model](https://volwassenheidsmodel.digitaal-autonoom.nl/)): het model beoordeelt een primair proces met een online
  vragenlijst en geeft een score op drie domeinen, met verbeterpunten.
- **Invoer van het model:** het script verwacht de behaalde score en het maximum per domein.
- **Aanname van het team** (`domeinen.yaml`, aanpasbaar): de grenzen laag/midden/hoog, welke klasse bij welk SEAL-niveau past,
  welke eisen bij welk domein horen, en de adviezen.
- **Voorbeeldscores** in `voorbeeld-processen.yaml` zijn verzonnen. De voorbeelden gebruiken systemen uit
  `../regels/casussen.yaml`.

## Licentie

Code: MIT. `domeinen.yaml`, voorbeelden en uitvoer: CC BY 4.0.
