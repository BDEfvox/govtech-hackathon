# Demo-site (actief)

> **Actieve werkvariant.** Dit is de enige actieve site. De pitch en de inzending gebruiken deze variant.
> Zie het [overzicht van de sitevarianten](../README.md).

De demo is gemaakt voor “Van beleid naar inkooptafel”.

## Wat de demo doet

- Kies een organisatie en geef aan wat zij uitbesteedt. Bij een gegevensbestand leest de browser alleen de kolomkoppen.
- Bekijk het voorgestelde SEAL-niveau en de reden. Matrix K × D v2 heeft SEAL-2 als vloer. Een afwijkend niveau vraagt een onderbouwing en een naam. Zie de [matrix](../../seal-formule/matrix-k-d.yaml) en de [verdeling over 7.815 tenders](../../seal-formule/verdeling-matrix.md).
- Bekijk de eisen met bron en de afvallers met reden. Pas eisen aan met een reden en laat de jurist ze aftekenen.
- Print het rapport met motivering of download het contract als Word-bestand in de huisstijl van de organisatie.
- Beoordeel de **tenderspecifieke eisen** (zie hieronder).

Het Kantoor is een concept. Markeert u een aanpassing als “fout in het systeem”, dan toont het rapport een “Voorstel voor het Kantoor”
met een status en drie eerdere besluiten als gelabelde voorbeelddata (`js/kantoor-voorbeeld.js`). Dat zijn geen echte beoordelingen. De [werkbank](../schermen/werkbank/) is een inactief prototype.

## Tenderspecifieke eisen

Bij een context van minstens 20 tekens vraagt de site op de achtergrond voorstellen aan
`POST /api/tenderspecifiek` van de [backend](../../systeem/): een taalmodel stelt ze op uit de context en openbare
normbronnen, Metis controleert ze. **De contexttekst, de soort tender en de naam van de organisatie verlaten dan de
computer**; dat staat bij het invoerveld. In de browser staat geen sleutel.

Het zijn voorstellen: alleen wat de ambtenaar aanneemt, komt in rapport, print, Word, CSV en JSON, en de jurist tekent
het per eis af. Niveau en vaste selectie veranderen er niet door. De schone tender (Word) bevat de artikelen zonder
verantwoording; bron, citaat en Metis-kans staan in het rapport en in Word met motivering.

- Ander adres: `?api=http://127.0.0.1:8795` of localStorage `cs-ts-api`.
- Zien met testdata: `node tests/nep-tenderspecifiek.js` en open
  `dist/index.html?api=http://127.0.0.1:8911#voorbeeld=zaaksysteem`.
- Opnames van live runs voor de voorbeelden staan in `js/tenderspecifiek-opnames.js` (daarna opnieuw bouwen). Ze
  verschijnen alleen als de live aanroep mislukt, met de melding dat het een opname is.

## Openen

Open [dist/index.html](dist/index.html) in een browser. Dit bestand werkt zonder server. Voeg `#voorbeeld=<id>` toe
aan het adres om een voorbeeld te openen.

| Id | Voorbeeld | SEAL | Eisen |
|---|---|---|---:|
| `zaaksysteem` | Zaaksysteem | 3, streef 4 | 72 |
| `ministerie` | Inlogbeheer ministerie | 3, streef 4 | 70 |
| `bag` | BAG Purmerend | 2 | 68 |
| `forensisch` | Forensisch | 3, streef 4 | 63 |
| `standaardsoftware` | Standaardsoftware GGD HN | 2 | 62 |
| `hent` | HenT | 3, streef 4 | 71 |

## Bouwen en testen

```sh
python3 sites/demo/bouw.py
cd sites/demo
for t in tests/test_*.js; do node $t || echo MISLUKT $t; done
```

## Status

Concept. Vaste regels bepalen het voorgestelde niveau, de classificatie en de eisenselectie. Een taalmodel
stelt alleen tenderspecifieke eisen en waarden voor open plekken voor. Een ambtenaar of jurist beslist.
De juridische teksten zijn nog niet getoetst door een jurist.

## Licentie
Code: MIT (zie `LICENSE`). Regels, catalogus en teksten: CC BY 4.0.
