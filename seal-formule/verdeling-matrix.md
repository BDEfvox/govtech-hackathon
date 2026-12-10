# Verdeling van het SEAL-niveau met de matrix K × D (vloer SEAL-2)

Gemaakt met `node seal-formule/verdeling-matrix.js --schrijf`. Niet met de hand bewerken.

**Wat:** het SEAL-niveau dat de eigen matrix K × D (versie 2, `matrix-k-d.yaml`) geeft voor elk van de 7.815 IT-tenders uit `kalibratie.csv`. Elke tender heeft daar een tendersoort; K en D staan vast per soort (`kd-per-soort.yaml`, MATRIX-K-D.md hoofdstuk 0). Het niveau komt uit dezelfde code als de actieve demo-site (`sites/demo/js/matrix.js`). Vervangt de cijfers van formule v3 (78% SEAL-2, 1,1% SEAL-4), die nog in oudere teksten staan.

**Let op:** dit is het niveau zonder kolomkoppen en zonder antwoorden in stap 1. In de demo kunnen aangevinkte gegevens D alleen verhogen (het voorbeeld zaaksysteem gaat met BSN van D2 naar D3, dus van SEAL-2 naar SEAL-3), en de antwoorden over uitval en vervangbaarheid kunnen K en V alleen verhogen. De verdeling is een ondergrens. De standaardwaarden per soort zijn een teamvoorstel; het Kantoor (een concept) zou ze vaststellen.

## Per tender (7.815)

| | SEAL-2 | SEAL-3 | SEAL-4 |
|---|---|---|---|
| **Eis** (minimumeis in het contract) | 5.907 (75,6%) | 1.902 (24,3%) | 6 (0,1%) |
| **Streefniveau** (extra punten bij de gunning) | 5.907 (75,6%) | 1.847 (23,6%) | 61 (0,8%) |

- Geen enkele tender komt onder SEAL-2: de vloer geldt altijd.
- SEAL-4 als harde eis: 6 tenders (rijk-defensie 5, rijk-inlichtingen 1). In deze kalibratie komt elke eis 4 uit D4 (levensgevaar of staatsgeheim); los daarvan kan alleen een wettelijk minimum, aparte invoer die de demo niet doorgeeft, eis 4 geven.
- SEAL-4 als streefniveau (eis 3, extra punten voor 4): 55 tenders in 8 soorten. Samen met de 6 tenders met eis 4 hebben 61 tenders streefniveau 4.

## Per soort (107 soorten in de tabel, niet gewogen)

Eis SEAL-2: 58, SEAL-3: 44, SEAL-4: 5. Streefniveau 4: 21 soorten.

## Soorten met streefniveau 4 in de kalibratie

| Soort | Tenders | K | D | Eis | Streef |
|---|---|---|---|---|---|
| rijk-rws-ot | 17 | K4 | D2 | 3 | 4 |
| rijk-belasting | 10 | K3 | D3 | 3 | 4 |
| rijk-vreemdelingen | 8 | K2 | D3 | 3 | 4 |
| rijk-pdirekt | 5 | K2 | D3 | 3 | 4 |
| rijk-logius | 5 | K4 | D2 | 3 | 4 |
| rijk-defensie | 5 | K4 | D4 | 4 | 4 |
| rijk-rijksmail | 4 | K3 | D3 | 3 | 4 |
| rijk-reisdocumenten | 4 | K3 | D3 | 3 | 4 |
| rijk-justitie | 2 | K3 | D3 | 3 | 4 |
| rijk-inlichtingen | 1 | K4 | D4 | 4 | 4 |

## Vergelijking met formule v3

Formule v3 gaf op dezelfde tenders als streefniveau: SEAL-1 6,1%, SEAL-2 77,6%, SEAL-3 15,2%, SEAL-4 1,1% (`rapport-v3.md`). De matrix kent geen SEAL-0 of SEAL-1 meer (ondergrens ATLAS/SVB), en in het automatische tendervoorstel komt SEAL-4 als harde eis alleen uit D4. Het beeld blijft: de meeste ICT-inkoop op 2, een staart op 3, en 4 alleen waar het moet.

Nog open: in `kern/gegevens/correcties.yaml` staan correcties op K en D (bijvoorbeeld ict-zaak en ict-m365 naar D3) die nog niet in `kd-per-soort.yaml` en de demo zitten. Met die correcties (eenmalig nagerekend op 10 december) wordt het: eis SEAL-2 73,5%, SEAL-3 26,4%, SEAL-4 0,1%; streefniveau 4 bij 8,2%. De zes voorbeelden van de demo veranderen daar niet door.
