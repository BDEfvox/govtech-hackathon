# SEAL-formule en matrix K × D

De demo gebruikt vaste regels om van kritikaliteit (K1–K4) en datagevoeligheid (D1–D4) naar een indicatief SEAL-niveau te gaan. De matrix heeft een vloer van SEAL-2. De demo kan het voorstel verhogen op basis van onder meer vervangbaarheid.

## Huidige documenten

- [MATRIX-K-D.md](MATRIX-K-D.md) beschrijft de matrix en de toepassing in de demo.
- [lijst-functies-seal.md](lijst-functies-seal.md), [APPLICATIEFAMILIES.md](APPLICATIEFAMILIES.md) en [verdeling-matrix.md](verdeling-matrix.md) tonen uitkomsten voor tendersoorten, applicatiefamilies en de kalibratieset.
- [motivering-per-categorie.md](motivering-per-categorie.md) licht de niveaus toe aan de hand van een scenario.
- [rapport-v2.md](rapport-v2.md), [rapport-v3.md](rapport-v3.md) en [onderbouwing.md](onderbouwing.md) beschrijven eerdere formuleversies en hun achtergrond. [kritiek](kritiek/) en [onderzoeksnotities](onderzoeksnotities/) bevatten beoordelingen en bronnotities.

## Bron en gegenereerd

- **Bronbestanden**
  - `matrix-k-d.yaml`, `kd-per-soort.yaml`, `applicatiefamilies.yaml` en `matrix.py` bevatten de matrixregels, de startwaarden per tendersoort en de invoer voor applicatiefamilies.
  - `seal-formule.yaml` en `bereken.py` bewaren de vorige formule (v3).
  - `kalibreer.py` kalibreert formule v3. Het script stopt als de ruwe tenderbeschrijvingen ontbreken. De repository bevat `kalibratie.csv` en `kalibratie-samenvatting.md` als historische uitvoer van 9 december 2026.
- **Gegenereerde bestanden**
  - `APPLICATIEFAMILIES.md` komt uit `applicatiefamilies.yaml` en `matrix.py` via `maak_familietabel.py`.
  - `verdeling-matrix.md` komt uit `kalibratie.csv` en de rekenregels van de demo via `verdeling-matrix.js`.
  - [sites/demo/js/matrix-regels.js](../sites/demo/js/matrix-regels.js) komt uit `matrix-k-d.yaml` en `kd-per-soort.yaml`. Het commando hieronder genereert alleen de matrixregels. De volledige bouw genereert ze ook.

## Commando's

Voer deze commando’s uit vanaf de hoofdmap van de repository.

```bash
python3 -m pytest seal-formule -q -p no:cacheprovider
python3 seal-formule/maak_familietabel.py
node seal-formule/verdeling-matrix.js --schrijf
python3 sites/demo/tools/genereer.py --alleen matrix
```
