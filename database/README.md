# Eisendatabase

Eén gestructureerde, doorzoekbare bron voor alle 141 eisen, hun openbare bronnen, de tendersoorten met vaste K en D,
de gegevenssoorten, de applicatiefamilies en de opmaak per organisatie. Deterministisch gebouwd, geen taalmodel.

> Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.

## Wat staat waar

| Bestand | Inhoud |
|---|---|
| `eisen.sqlite` | De database (SQLite). Openen met elke SQLite-viewer of `python3 -c "import sqlite3"`. |
| `csv/*.csv` | Dezelfde tabellen als CSV, leesbaar op GitHub en in Excel. |
| `bronnen.yaml` | Handwerk: catalogus van 80 bronnen met URL en patronen, plus de openbare grondslag voor 24 eisen die alleen teamwerk als bron hadden. |
| `organisaties.yaml` | Handwerk: kleur, lettertype, partijomschrijving en voorwaardenkader per organisatie, met bron en status (bevestigd/aanname). |
| `huisstijlen.json` | Export van `organisaties.yaml` in de vorm die de demo-site gebruikt. |
| `../site/js/eisendatabase.js` | Export voor de site (`CS.eisendatabase`). |
| `../contracten/organisaties/*.docx` | 25 contractsjablonen: 5 organisaties x SEAL 0-4, zelfde inhoud, eigen opmaak, met demo-markering. |
| `bouw.py`, `test_database.py` | Bouwscript en tests. |

De enige bron van de eisen blijft `contracten/regels/eisen.yaml` (gegenereerd door `contracten/generator/maak.py`).
De database is daar een afgeleide van; met de hand wijzigen heeft geen zin.

## Tabellen

`eisen` (141, met tekst, reden, bron, motivering, afvalredenen, `openbare_bron`, `bron_url`), `eis_niveau`, `eis_tendersoort`,
`eis_datasoort`, `eis_svb`, `bronnen`, `eis_bron` (welke bron, welk citaat, waar de koppeling vandaan komt),
`tendersoorten` (107, met K, D, SEAL-eis en streef uit `seal-formule/matrix.py`), `tendersoort_gegevens`, `gegevenssoorten` (D per soort),
`applicatiefamilies`, `scopes`, `organisaties`, `selectieregels`, `meta`. Views: `eisen_per_niveau`, `eisen_zonder_openbare_bron`.

Voorbeeld:

```sql
SELECT e.id, e.titel, b.label, b.url, eb.citaat
FROM eisen e JOIN eis_niveau n ON n.eis_id = e.id
JOIN eis_bron eb ON eb.eis_id = e.id JOIN bronnen b ON b.id = eb.bron_id
WHERE n.niveau = 3 AND b.openbaar = 1;
```

## Bouwen en testen

```
python3 bouw.py                     # bouwt alles, ook de database en contracten/organisaties/*.docx
python3 database/bouw.py            # alleen de database: na elke wijziging in eisen.yaml, selectie.yaml, kd-per-soort.yaml of de yaml hier
python3 database/bouw.py --check    # faalt als de export verouderd is
python3 -m pytest database -q       # 11 tests
```

`contracten/regels/selecteer.py` leest standaard uit deze database en valt terug op de yaml als de database ontbreekt of
ouder is dan de yaml (controle op hash). `EISEN_BRON=yaml` dwingt de yaml af. Beide geven dezelfde selectie (getest).

## Eerlijk over de inhoud

- Elke eis heeft minstens één openbare bron met link. Voor 24 eisen is die grondslag in `bronnen.yaml` (aanvulling) door het team gekozen; een jurist moet die toetsen.
  Teamwerk (redteam, eigen afleiding) en de SVB-conceptbibliotheek tellen niet als openbare herleiding.
- Van de 80 bron-URL's zijn er 12 bevestigd (wetten.overheid.nl via zoekresultaat); de rest staat op `niet gecontroleerd`. De container kon wetten.overheid.nl en eur-lex niet bereiken.
- Organisaties: Amsterdam-rood en de voorwaarden van Den Haag en het Rijk zijn bevestigd; andere kleuren, adressen en ICT-voorwaarden zijn aannames en staan zo gemarkeerd. Geen logo's of huisstijlbestanden.
- Bij 42 van de 107 tendersoorten wijkt het SEAL-niveau uit de matrix (vloer SEAL-2) af van het standaardniveau in `contracten/generator/bron/tendersoorten.yaml`, waarop de sjablonen per tendersoort zijn gemaakt. Dat moet nog gelijkgetrokken worden.

Data: CC BY 4.0. Code: zie LICENSE in de repo.
