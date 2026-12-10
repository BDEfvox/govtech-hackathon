# TenderNed-aankondigingen 2016–2026, ingedeeld op 107 tendersoorten

Deze map bevat de volledige dataset waarmee de tendersoorten van de demo zijn gemeten.

| Bestand | Inhoud |
|---|---|
| `raw.json.gz` | 75.758 aankondigingen van TenderNed (2016–2026), gzip. Per rij: id, datum, organisatie, soort aanbestedende dienst, COFOG, titel, beschrijving, CPV, CPV-omschrijving, extra CPV's, categorie, nationaal/Europees, URL. |
| `tenders-ingedeeld.xlsx` | Uitvoer van `indeel.py`: elke aankondiging met tendersoort, groep, zekerheid (hoog/middel/laag), reden en score; tabbladen Tellingen, Buiten indeling, Niet ingedeeld, Leeswijzer. |
| `indeel.py` | Deterministische indeler (regelgebaseerd, geen taalmodel). |
| `bouw_regels.py` → `regels.json` | Trefwoord- en CPV-regels per tendersoort. |
| `soorten.json` | De 107 tendersoorten. |
| `samenvatting.txt`, `controle.txt` | Tellingen en een steekproef van 4 rijen per soort om de indeling na te lopen. |

Uitkomst: 67,0% ingedeeld (hoog 21,0%, middel 43,6%, laag 2,4%), 16,2% valt buiten de 107 soorten, 16,8% niet ingedeeld.

## Opnieuw maken

```bash
python3 bouw_regels.py   # regels.json
python3 indeel.py        # leest raw.json.gz, schrijft tenders-ingedeeld.xlsx en samenvatting.txt
```

## Bron en bewerking

- Bron: open data van [TenderNed](https://www.tenderned.nl) (aankondigingen 2016–2026). Elke rij verwijst met haar URL naar de oorspronkelijke publicatie.
- Bewerking: in titel en beschrijving zijn 153 e-mailadressen en telefoonnummers vervangen door `[e-mail]` en `[telefoon]`. Daardoor bevat de dataset geen gegevens van contactpersonen. De indeling verandert hierdoor niet (samenvatting vóór en na gelijk).
- Contactpersonen uit de TenderNed-publicaties zitten niet in deze dataset.
