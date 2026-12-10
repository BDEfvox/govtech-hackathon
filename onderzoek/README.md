# Onderzoek

Onderzoeksgegevens en referentiebestanden waarop de classificatie, de SEAL-voorstellen en het vergelijkbare-tendersoverzicht op de site steunen.

## Bestanden (allemaal bron- en referentiedata)

- `tenders-ingedeeld.xlsx`: overzicht van ingedeelde TenderNed-aankondigingen (bladen *Tenders*, *Tellingen*, *Buiten indeling*, *Niet ingedeeld*, *Leeswijzer*). Wordt gelezen om `sites/wizard/js/vergelijkbare-tenders.js` te genereren.
- `beschermingsniveau-per-datasoort.xlsx`: overzicht van datasoorten, variabelen, normenkaders, SEAL/SOV-doelen, jurisprudentie, afhankelijkheid, markt en cloudbeleid.
- JSON-bronnen bij het onderzoek:
  - `gemeenten.json` en `rijk.json`: datasoorten met voorbeeld-kolomkoppen, wettelijke grondslag, BIV-inschatting en SEAL-voorstel.
  - `variabelen.json`: lijst van variabelen gekoppeld aan datasoorten.
  - `kaders.json`, `jurisprudentie.json`, `afhankelijkheid.json`, `markt.json`, `seal_definities.json`, `extra.json`: referentiegegevens per onderwerp.
- `methode-onafhankelijk-classificeren.md`: conceptmethode voor blind beoordelen en overeenstemming meten met een panel.

## Gebruik in de bouwpijplijn

In deze map worden geen bestanden gegenereerd. `sites/wizard/js/vergelijkbare-tenders.js` wordt uit `tenders-ingedeeld.xlsx` opgebouwd met:

```bash
python3 sites/wizard/tools/genereer.py --alleen vergelijkbare_tenders
# of als onderdeel van de volledige bouw:
python3 bouw.py
```
