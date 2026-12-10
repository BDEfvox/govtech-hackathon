# Conceptovereenkomst in dezelfde soort als Den Haag

`maak.py` gebruikt de [brontekst van de Haagse Conceptovereenkomst e-depot](bron/den-haag-e-depot-2022.txt). Dit is bijlage 4 van aanbesteding 210162 op TenderNed. Het script maakt vijf Word-bestanden voor Den Haag, Amsterdam, Rotterdam, Purmerend en het ministerie van BZK.

Het script past per organisatie de volgende onderdelen aan.

- de partij, het adres en de vertegenwoordiging (artikel 171 Gemeentewet, of het mandaat voor het Rijk);
- de afdeling, het kenmerk, de publicatiedatum en de plaats van ondertekening;
- het lettertype en de zetspiegel uit [database/huisstijlen.json](../../database/huisstijlen.json);
- het logovak.

Voor het Rijk is GIBIT-2020 vervangen door ARBIT-2022. De artikelnummers tussen [ ] moet een jurist nalopen.

Opmaak zoals het origineel:
- schuin CONCEPT-watermerk op elke pagina;
- open velden in rood;
- voettekst met paginanummer en paraafregel.

Het logo staat alleen op het voorblad. Standaard gebruikt het script de PNG-versie van het logo uit de huisstijl. Met het tweede argument zoekt het in die map naar `<sleutel>.png`. De sleutels zijn `den-haag`, `amsterdam`, `rotterdam`, `purmerend` en `rijk-bzk`. Ontbreekt het gekozen bestand, dan verschijnt de naam van de organisatie in een kader. Zie de [logoherkomst en gebruiksvoorwaarden](../../database/logos/BRONNEN.md).

Draai vanuit de hoofdmap met `python-docx` geïnstalleerd.

```sh
python3 contracten/conceptovereenkomst/maak.py <uitmap> [logomap]
```

Zonder uitvoermap schrijft het script `conceptovereenkomst-e-depot-<sleutel>.docx` voor elke organisatie in de huidige werkmap.
