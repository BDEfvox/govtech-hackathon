# Eisendatabase

Eén gestructureerde, doorzoekbare bron voor alle 147 eisen, hun openbare bronnen, de tendersoorten met vaste K en D,
de gegevenssoorten, de applicatiefamilies en de opmaak per organisatie. Deterministisch gebouwd, geen taalmodel.

> Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.

## Wat staat waar

| Bestand | Inhoud |
|---|---|
| `eisen.sqlite` | De database (SQLite). Open in een SQLite-viewer of met `sqlite3 -readonly database/eisen.sqlite` vanuit de hoofdmap. |
| `csv/*.csv` | Export van 13 tabellen voor GitHub en Excel. `meta`, `selectieregels` en de kolommen `json` staan alleen in SQLite. |
| `bronnen.yaml` | Handwerk. Catalogus van 93 bronnen, waarvan 92 met een URL. Bevat zoekpatronen en de openbare grondslag die het team voor 24 eisen koos. |
| `organisaties.yaml` | Handwerk: kleur, lettertype, partijomschrijving en voorwaardenkader per organisatie, met bron en status (bevestigd/aanname). |
| `huisstijlen.json` | Handmatig onderhouden referentie voor huisstijl, met bronnen en aannames per organisatie. De conceptovereenkomstgenerator leest dit bestand. |
| `logos/` | Logo's voor de demo in SVG en PNG. Herkomst en gebruik staan in [logos/BRONNEN.md](logos/BRONNEN.md). |
| [sites/demo/js/eisendatabase.js](../sites/demo/js/eisendatabase.js) | Export van metadata voor de demo (`CS.eisendatabase`). |
| `../contracten/organisaties/*.docx` | 25 contractsjablonen voor 5 organisaties op SEAL 0–4, met eigen opmaak en voorwaardenkader en een demo-markering. |
| `bouw.py`, `test_database.py` | Bouwscript en tests. |

De bron van de eisen is [contracten/regels/eisen.yaml](../contracten/regels/eisen.yaml). Het team onderhoudt die bron
met de hand. `database/bouw.py` maakt daaruit de database en de exports. Zie het [overzicht van bronnen en uitvoer](../README.md#één-bron-de-rest-wordt-gegenereerd).

## Tabellen

`eisen` (147, met tekst, reden, bron, status, motiveringsvelden, afvalredenen, `openbare_bron` en `bron_url`), `eis_niveau`, `eis_tendersoort`,
`eis_datasoort`, `eis_svb`, `bronnen`, `eis_bron` (`eis_id`, `bron_id`, `citaat` en `herkomst`),
`tendersoorten` (107, met `seal_standaard` uit de sjabloonbron en `k`, `d`, `seal_eis` en `seal_streef` uit de matrixberekening), `tendersoort_gegevens`, `gegevenssoorten` (`d` en `selectie_datasoort` per soort),
`applicatiefamilies`, `scopes`, `organisaties`, `selectieregels` en `meta`. De views heten `eisen_per_niveau` en `eisen_zonder_openbare_bron`.

Deze query toont de openbare bronvermeldingen voor SEAL-3.

```sql
SELECT e.id, e.titel, b.label, b.url, eb.citaat
FROM eisen e JOIN eis_niveau n ON n.eis_id = e.id
JOIN eis_bron eb ON eb.eis_id = e.id JOIN bronnen b ON b.id = eb.bron_id
WHERE n.niveau = 3 AND b.openbaar = 1 AND b.url <> '';
```

## Bouwen en testen

Draai vanuit de hoofdmap.

```sh
python3 bouw.py                     # bouwt alles, ook de database en contracten/organisaties/*.docx
python3 database/bouw.py            # schrijft de SQLite-database en de CSV- en JavaScript-export
python3 database/bouw.py --check    # vergelijkt de CSV- en JavaScript-export met een tijdelijke database
python3 -m pytest database -q
```

`contracten/regels/selecteer.py` leest standaard uit deze database. Het script gebruikt de YAML-bronnen als de database ontbreekt of als de hash van `eisen.yaml` of `selectie.yaml` afwijkt. Met `EISEN_BRON=yaml` kiest het direct de YAML-bronnen. Beide geven dezelfde selectie (getest).

## Eerlijk over de inhoud

- Elke eis heeft minstens één openbare bron met link. Voor 24 eisen is die grondslag in `bronnen.yaml` (aanvulling) door het team gekozen; een jurist moet die toetsen.
  Teamwerk (redteam, eigen afleiding) en de SVB-conceptbibliotheek tellen niet als openbare herleiding.
- Bronlinks. Bij de controle van 10 december 2026 om 05:30 zijn 79 URL's in een browser geopend en zijn titel en onderwerp vergeleken met het label. In de huidige catalogus staan 78 URL's op `bevestigd`, één op `bevestigd (privé-repo)` en 13 op `gedownload via TenderNed-API 10 dec 2026`. De bron `eigen` heeft geen URL.
  Hersteld: 8 verkeerde wetsnummers (Paspoortwet, Waadi, Wgs, Wpbr, Wta, Wvo, Wet AVV, Verdrag van Wenen wezen naar andere regelingen), 1 label (Bdto heet officieel *Tijdelijk* besluit),
  5 dode links (EU Cloud Sovereignty Framework, Rijksoverheid cloudbeleid, CROW UAV-GC, Latombe, GIBIT achter verificatie) en 5 te algemene links (TenderNed-, twee Rijksoverheid-, AP- en VNG-pagina vervangen door de echte publicatie).
  Op artikelniveau zijn alleen Aanbestedingswet 1.10, 2.163f en 2.163g nagelezen: de aanvulling `overdracht` noemde 2.163g, maar vervanging van de opdrachtnemer staat in 2.163f (hersteld).
  De overige artikelverwijzingen (AVG, NIS2, Data Act, CRA, BW) zijn niet per artikel in de bron nagelezen. UAV-GC 2005 is geen overheidsregeling en staat niet in het wettenbestand; de link gaat naar UAV 2012.
- `organisaties.yaml` legt vast welke waarden bevestigd of aangenomen zijn. De demo legt de huisstijlwaarden uit `huisstijlen.json` vast in [eisenrapport.js](../sites/demo/js/eisenrapport.js) en laadt de logo's via `logos.js`.
- Bij 42 van de 107 tendersoorten wijkt het SEAL-niveau uit de matrix (vloer SEAL-2) af van het standaardniveau in `contracten/generator/bron/tendersoorten.yaml`, waarop de sjablonen per tendersoort zijn gemaakt. Dat moet nog gelijkgetrokken worden.

Data: CC BY 4.0. Code: zie LICENSE in de repo.
