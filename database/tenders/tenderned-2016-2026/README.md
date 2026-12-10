# TenderNed-aankondigingen 2016–2026, ingedeeld op 107 tendersoorten

Deze map bevat de TenderNed-dataset voor de indeling op 107 tendersoorten en de resultaten van die indeling.

| Bestand | Inhoud |
|---|---|
| `raw.json.gz` | 75.758 aankondigingen van TenderNed (2016–2026), gzip. Per rij: id, datum, organisatie, soort aanbestedende dienst, COFOG, titel, beschrijving, CPV, CPV-omschrijving, extra CPV's, categorie, nationaal/Europees, URL. |
| `tenders-ingedeeld.xlsx` | Uitvoer van `indeel.py`. Tabblad Tenders bevat de aankondigingen met indeling, zekerheid, reden en score. De overige tabbladen zijn Tellingen, Buiten indeling, Niet ingedeeld en Leeswijzer. |
| `indeel.py` | Deterministische indeler (regelgebaseerd, geen taalmodel). |
| `bouw_regels.py` → `regels.json` | Trefwoord- en CPV-regels per tendersoort. |
| `soorten.json` | De 107 tendersoorten. |
| `samenvatting.txt`, `controle.txt` | Tellingen en een vaste steekproef van maximaal 4 rijen per soort om de indeling na te lopen. |

Uitkomst: 67,0% ingedeeld (hoog 21,0%, middel 43,6%, laag 2,4%), 16,2% valt buiten de 107 soorten, 16,8% niet ingedeeld.

## Opnieuw maken

Draai vanuit deze map met `openpyxl` geïnstalleerd. In een lokale checkout gebruikt de indeler `soorten.json` als terugval als het bronnenoverzicht op het ingestelde absolute pad ontbreekt.

```bash
python3 bouw_regels.py   # regels.json
python3 indeel.py        # leest raw.json.gz en schrijft tenders-ingedeeld.xlsx, controle.txt en samenvatting.txt
```

## Bron en bewerking

- Bron: open data van [TenderNed](https://www.tenderned.nl) (aankondigingen 2016–2026). Elke rij verwijst met haar URL naar de oorspronkelijke publicatie.
- Bewerking. Titel en beschrijving bevatten samen 41 markeringen `[e-mail]` en 114 markeringen `[telefoon]`. De dataset heeft geen apart veld voor contactpersonen.
