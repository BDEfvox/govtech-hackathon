# Wetwacht

Haalt elke dag nieuwe wetgeving (BWB, Staatsblad) en rechtspraak op en koppelt die aan de eisen in `contracten/regels/eisen.yaml`. Resultaat: wijzigingsvoorstellen met status `open`. Geen taalmodel; alleen regex en tabellen. Zie `ONTWERP.md`.

## Draaien

```
python3 -m wetwacht demo        # op fixtures, geen netwerk; schrijft wetwacht/demo/
python3 -m wetwacht dagelijks   # echte bronnen (GitHub Actions; de cloudcontainer kan er niet bij)
python3 -m wetwacht wachtrij
python3 -m wetwacht beoordeel --voorstel VS-... --besluit goedgekeurd --actie wijzig --tekst "..." --naam "N. Jurist" --rol jurist --reden "..."
python3 -m wetwacht overneem --tender T1 --versie 2026-12-09.1 --naam "N. Ambtenaar" --organisatie "Gemeente X" --reden "..."
python3 -m wetwacht controleer  # hashketen van data/besluiten.jsonl
python3 -m wetwacht.koppeltabel # koppeltabel.yaml opnieuw bouwen na wijziging van eisen.yaml
python3 -m pytest wetwacht -q
```

Bewaakte bronnen staan in `bewaking.yaml`. Een bron die niet bereikbaar is, komt als `niet-gedraaid` met reden in `data/dagrapport.md`. Alleen de BWB-id's van Aw en Ab zijn door de opdrachtgever opgegeven; de overige in `bewaking.yaml` en `koppeltabel.py` zijn niet gecontroleerd; de Cyberbeveiligingswet staat er niet in tot het id bekend is.

## Wie beslist wat

- Wetwacht: ophalen, koppelen, voorstel maken. Wijzigt nooit een eis.
- Jurist (naam, rol, reden verplicht): keurt goed of af; bij goedkeuring `wijzig`, `nieuw`, `vervalt` of `geen-gevolg`, met zelf aangeleverde tekst. Dit maakt een nieuwe regelset-versie in `data/regelset-wijzigingen.yaml`.
- Ambtenaar (naam, organisatie, reden): neemt een versie per tender over of niet.
- Elk besluit staat in `data/besluiten.jsonl` met hashketen. AI of onbekende rollen worden geweigerd.
