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

## Vorm, verband en let-op per eis

Elke eis heeft drie vaste velden uit `generator/vorm.py` (in `regels/eisen.yaml` en `sjabloon-teksten.js`, zichtbaar in `casussen/`): `vorm` (contract, pve, gunning of geschiktheid), `verband` (één zin: welk risico de eis dekt) en `letop` (kan-markt-beperken, alleen-verwerker, alleen-nis2, geen). Regel in `selecteer.py`: een geschiktheidseis met letop kan-markt-beperken wordt op SEAL-3/4 niet als knock-out opgenomen zonder `motivering_knockout`; zonder die zin wordt hij een eis in het programma van eisen. Concept: de vormkeuze is een eigen afleiding en niet op art. 1.10 Aw 2012 of de Gids Proportionaliteit gecontroleerd.

| Aanname | Gemeten (119 eisen) |
|---|---|
| Bijna alles is een contracteis | 71 contract, 37 pve, 6 geschiktheid, 5 gunning |
| Hoog niveau betekent veel markt-beperkende eisen | kan-markt-beperken: 0 op SEAL-0, 1 op SEAL-1, 7 op SEAL-2, 13 op SEAL-3, 17 op SEAL-4 |
| Geschiktheid (knock-out) neemt toe met het niveau | 0 / 3 / 4 / 4 / 3 eisen op SEAL-0 t/m 4; de 3 met letop kan-markt-beperken op SEAL-3 en de 3 op SEAL-4 hebben een motiveringszin |
| Casus BAG Purmerend (SEAL-2) | 46 eisen: 27 contract, 16 pve, 2 gunning, 1 geschiktheid; 4 kan-markt-beperken |
| Casus HENT Amsterdam (SEAL-3) | 50 eisen: 24 contract, 21 pve, 3 gunning, 2 geschiktheid; 12 kan-markt-beperken |
| Casus GGD Hollands Noorden (SEAL-2) | 21 eisen: 14 contract, 3 pve, 3 gunning, 1 geschiktheid; 1 kan-markt-beperken |
