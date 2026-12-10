# SEAL-formule en matrix K × D

Deterministische rekenregels om uit uitvalimpact, vervangtijd en gegevensgevoeligheid (formule v3.0) of uit kritikaliteit K1–K4 × dataclassificatie D1–D4 (eigen matrix v2) een indicatief SEAL-niveau af te leiden. Geen taalmodel; geen juridisch advies.

## Huidige documenten

- [`rapport-v3.md`](rapport-v3.md): actuele beschrijving van SEAL-formule versie 3.0.
- [`MATRIX-K-D.md`](MATRIX-K-D.md): actuele beschrijving van de eigen matrix K1–K4 × D1–D4 (versie 2).
- `rapport-v2.md`, `onderbouwing.md` en `motivering-per-categorie.md` beschrijven eerdere versies en achtergronden; `kritiek/` en `onderzoeksnotities/` bevatten beoordelingen en notities.

## Bron en gegenereerd

- **Bronbestanden:**
  - `seal-formule.yaml` en `bereken.py` (regels en rekenmodule voor formule v3.0).
  - `matrix-k-d.yaml`, `kd-per-soort.yaml`, `applicatiefamilies.yaml` en `matrix.py` (regels en rekenmodule voor matrix K × D en applicatiefamilies).
  - `maak_familietabel.py`, `test_bereken.py`, `test_matrix.py`.
  - `kalibreer.py` (kalibratie van formule v3 op TenderNed; de ruwe invoer `onderzoek/tenders-indeler/raw.json` staat niet in de repository, dus het script draait alleen als dat bestand wordt aangeleverd).
  - `kalibratie.csv`, `kalibratie-samenvatting.md`, `lijst-functies-seal.md` (vastgelegde uitkomsten van eerdere kalibratieruns).
- **Gegenereerde bestanden:**
  - `APPLICATIEFAMILIES.md` (uit `applicatiefamilies.yaml` en `matrix.py` via `maak_familietabel.py`).
  - `sites/wizard/js/matrix-regels.js` (via `python3 sites/wizard/tools/genereer.py` of `python3 bouw.py`).

## Commando's

```bash
python3 -m pytest seal-formule -q -p no:cacheprovider   # tests voor bereken.py en matrix.py
python3 seal-formule/maak_familietabel.py               # herschrijft APPLICATIEFAMILIES.md
```
