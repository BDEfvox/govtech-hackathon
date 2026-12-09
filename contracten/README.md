# Contracten: eisenbibliotheek, regels en casussen

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.

De 119 eisen (artikelen en bijlagen) in deze map zijn onze eigen contractbouwstenen en dekken samen de 113 maatregelen van de SVB (SEAL-4), waarbij elke maatregel een of meer eisen heeft of een reden waarom hij niet in het contract past (eis-op-maatregel staat in `generator/koppeling.py`, veld `svb`).

## Mappen

- `generator/`: Python die alle sjablonen, `sjabloon-teksten.js`, `tendersoorten.js` en `regels/eisen.yaml` genereert (`python3 maak.py ..`). Brondata staat in `data.py`, `tenders.py`, `koppeling.py` en `motiveringen_*.py`.
- `regels/`: selectie van eisen per niveau, tendersoort en scope. `selectie.yaml` is handwerk, `eisen.yaml` is gegenereerd, `selecteer.py` past de regels toe zonder taalmodel, `test_selectie.py` toetst ze.
- `casussen/`: per casus een gegenereerd overzicht van gekozen eisen en afvallers met reden (`python3 regels/maak_casussen.py`).
- `den-haag/` en `per-tendersoort/`: sjablonen in Haagse opmaak en per tendersoort.
- `front-end-concept/`: concept van de interface en het dataformaat.

## Regels in volgorde

R-NIVEAU, R-TENDER, R-SCOPE (wat wordt gekocht), R-OMVANG (aantal applicaties), R-DATASOORT, R-VOORWAARDE. Een eis met een echte wettelijke grondslag zonder voorwaarde valt nooit af op scope, omvang, datasoort of voorwaarde.
