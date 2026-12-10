# Red team SEAL-formule v2.1: samenvatting (9 dec 2026)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../seal-formule/MATRIX-K-D.md).

Details, bewijs (concrete invoer) en oplossing per gat: [formule-rekenkundig.md](formule-rekenkundig.md) (R1-R12, brute force 200.000 combinaties) en [formule-inhoudelijk.md](formule-inhoudelijk.md) (I1-I13, 150.000 combinaties + casussen). Niets aan de formule gewijzigd.

## Hoog (eerst herstellen)
- R1/I5: scope software of geen laat gegevens=4 (staatsgeheim) op SEAL 0 of "geen SEAL" uitkomen; niveau daalt tot 4 stappen bij scopewissel.
- R2: wettelijk_minimum wordt bij scope geen genegeerd; minimum 1 is geen eis; vindplaats niet afgedwongen.
- R3: vijf onverifieerbare vlaggen (o.a. uitwijk, contract) laten het niveau in 49% van de gevallen dalen. Gokruimte voor de invuller.
- R4/I7: eis springt wel 2 niveaus (0 naar 2); rapport claimt het tegendeel.
- R5: bij DigiD (U=4) is SOV-1, bij staatsgeheim SOV-4 geen eis: profiel inconsistent.
- I1: SOV-1 (zeggenschap/moederbedrijf, extraterritoriale wetgeving) is nooit een eis.
- I2: geen eistekst per niveau (sleutel "uitsluitend Nederland", geen ander, sub-verwerkers, support, updates, moederbedrijf).
- I3: gunning (niveau 4 als streef) heeft geen rekenregel; omzeilbaar.
- I4: niveau niet gebonden aan dienst, tenant, regio, keten of entiteit.
- I9: BRP als SEAL-3 terwijl beleid publieke cloud uitsluit; BAG valt buiten de ondergrens.

## Middel/laag
R6 (vitale taak verdwijnt in min/max), R7 (voldoet() valideert niets), R8 (ondergrens niet echt), R9 (tendersoort-standaardwaarden bepalen uitkomst), I6 (scope geen negeert privilege: werkplekbeheer, post/scan), I8 (GGD forensisch/politie opsporing te laag), I10 (126 applicaties: gelijktijdige uitval telt niet), I11 (meldkamer-voorbeeld laat verzwaring weg), I12 (tweedehands marktbewijs als feit in code), I13 (uitvoer mist invoer, versie, onderbouwing), R10-R12 (rapport/code verschillen, motivering op eisniveau, testdekking).

## Wat standhoudt
Geen monotoniteitsfout in 200.000 combinaties; hoofdniveau springt nooit 2; 44 tests groen.

## Volgorde herstel
1) R1, R2, I5 2) R3, R4, R5 3) I1-I4 (eisformulering en zeggenschap) 4) rest.
