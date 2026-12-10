# Gezamenlijke inkoop (bonus C3)

**Status: teamvoorstel, Kantoor stelt vast.** Niet getoetst door een jurist of inkoopdeskundige. Geen juridisch advies.

Jurycriterium C3: *bruikbaar voor meerdere organisaties tegelijk, bijvoorbeeld met een gedeelde classificatie van veelvoorkomende applicatiefamilies, die gezamenlijke inkoop ondersteunt.*

## Wat het doet

1. **Eén keer classificeren, door iedereen gebruikt.** Vijftien applicatiefamilies (zaaksysteem, sociaal domein, back-up, ...) hebben een vaste K, D en SEAL-eis met onderbouwing (`seal-formule/applicatiefamilies.yaml`). Elke deelnemer begint daar (regel G-GEDEELD).
2. **Afwijken mag, maar met naam en reden.** Een deelnemer kan een onderdeel aanpassen, bijvoorbeeld "wij hebben afgeschermde adressen". Zonder reden en zonder wie het vaststelde, weigert de tool. Een afwijking naar beneden wordt apart gemeld als punt voor het Kantoor (G-AFWIJKING). Het Kantoor is een concept en niet gebouwd.
3. **Percelen per niveau.** Een gedeelde omgeving is zo sterk als de zwakste schakel, dus per perceel geldt het hoogste niveau (G-ZWAKSTE-SCHAKEL). Hebben deelnemers verschillende niveaus, dan stelt de tool een perceel per niveau voor (Aanbestedingswet 2012 art. 1.5 lid 3), en laat zien hoeveel zwaardere eisen de anderen zouden krijgen als toch één perceel wordt gekozen. Eén perceel kiezen kan alleen met een motivering (G-PERCELEN).
4. **Eisen die alleen bij samen inkopen gelden**, elk met een openbare bron: samenwerkingsovereenkomst (Aw art. 2.11a), alle deelnemers en toetreders in de aankondiging (Aw art. 2.140 lid 1), motivering van de percelen (Aw art. 1.5 lid 3), gegevens per deelnemer gescheiden (AVG art. 32 en 28), verwerkersafspraken per deelnemer (AVG art. 28 en 26), incidenten aan elke deelnemer melden (AVG art. 33 lid 2), los uittreden met eigen gegevens (Data Act art. 23, 25 en 29) en, vanaf SEAL 3, eigen sleutels per deelnemer. Gescheiden gegevens en los uittreden gelden vanaf SEAL 2. Eisen die niet gelden, staan erbij met reden.
5. **De gewone eisenset per perceel** komt uit dezelfde bibliotheek en regels als voor één organisatie (`contracten/regels/selecteer.py`), met het aantal organisaties in de scope.

Alles is deterministisch. Er zit geen taalmodel in de keuze van niveau, percelen of eisen.

## Draaien

```
python3 gezamenlijk/bundel.py                 # alle voorbeelden -> gezamenlijk/uitvoer/*.md
python3 gezamenlijk/bundel.py mijn-regio.yaml
python3 -m pytest -q gezamenlijk/
```

## Drie voorbeelden (verzonnen scenario's, echte gemeenten)

| Voorbeeld | Uitkomst |
|---|---|
| [Zaaksysteem, drie gemeenten](uitvoer/zaaksysteem-drie-gemeenten.md) | Iedereen SEAL 3: één perceel. Rijswijk wijkt af (exit geoefend), met reden en rol, maar komt op hetzelfde niveau. |
| [Sociaal domein met Veilig Thuis](uitvoer/sociaal-domein-regio-met-veilig-thuis.md) | Drie gemeenten SEAL 3, Veilig Thuis SEAL 4 (afgeschermde adressen). Voorstel: twee percelen. Eén perceel zou de gemeenten 3 zwaardere eisen geven. |
| [Back-up voor vijf gemeenten](uitvoer/back-up-vijf-gemeenten.md) | Iedereen SEAL 4: één perceel. Aanname van het team: samen kopen maakt het hoogste niveau beter betaalbaar. |

De classificaties en afwijkingen in de voorbeelden zijn aannames van het team.

## Waarom dit telt

Dit is de redenering van het team, niet onderzocht. De Europese markt kan het hoogste niveau nog niet overal leveren. Eén gemeente alleen is een te kleine klant om dat te veranderen. Als regio's met dezelfde gedeelde classificatie samen uitvragen, wordt de vraag groot genoeg voor combinaties van Europese aanbieders, en betaalt niemand voor een niveau dat hij niet nodig heeft.

## Bestanden

- `regels.yaml`: regels G-*, eisen voor gezamenlijke inkoop met bron, koppeling familie naar tendersoort, welke velden mogen afwijken.
- `bundel.py`: berekening en rapport.
- `voorbeelden/*.yaml`: invoer. `uitvoer/*.md`: gegenereerd, niet met de hand bewerken.
- `test_gezamenlijk.py`: zet de regels vast.
- `voorbeeldcontract/`: voorbeeldcontract (docx en pdf) voor een verzonnen zaaksysteem in de regio Haaglanden met drie percelen (SEAL 2, 3 en 4). `bundel.py` maakt dit niet. `gez.js` en `geis.json` horen bij de eenmalige aanmaak; het script verwijst naar paden buiten de repo en draait hier niet zonder aanpassing.

Licentie: code MIT ([../LICENSE](../LICENSE)), regels en tekst CC BY 4.0 ([../LICENSE-docs](../LICENSE-docs)).
