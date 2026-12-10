# Simulatie met 30 gebruikers

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: dit verslag hoort bij een eerdere demoversie en noemt een testscript buiten de repo; het huidige script is `tools/gebruikerstest/sim30.js` (zie [tools/README.md](../../../tools/README.md)).

Script: `/tmp/e2e/sim30.js` (Playwright, Chrome, bestand `index.html`). Elk scenario start met een lege sessie. "Gehaald" betekent: resultaatscherm met een werkende downloadknop en het verwachte aantal kolommen. Console-fouten en waarschuwingen zijn in alle 30 scenario's voor en na 0.

Resultaat voor de fixes: 28 van 30 gehaald (2 niet, 3 met gebrek). Na de fixes: 30 van 30, zonder gebreken.

| Nr | Scenario | Voor | Na | Console voor/na |
|---|---|---|---|---|
| 1 | Gemeente, SaaS, xlsx-voorbeeld | Ja | Ja | 0/0 |
| 2 | Ministerie, HR-dienst, tabs uit Excel | Ja | Ja | 0/0 |
| 3 | Waterschap, SCADA, puntkomma's | Ja | Ja | 0/0 |
| 4 | Vrije invoer organisatie + tender Anders | Ja | Ja | 0/0 |
| 5 | Tender Anders met typfout | Ja | Ja | 0/0 |
| 6 | Typfouten in kolomnamen | Ja | Ja | 0/0 |
| 7 | Hoofdletters en spaties | Ja | Ja | 0/0 |
| 8 | Engelse kolomnamen | Ja | Ja | 0/0 |
| 9 | Eén kolom | Ja | Ja | 0/0 |
| 10 | 300 kolommen | Ja | Ja | 0/0 |
| 11 | Lege invoer, dan alsnog plakken | Ja, met gebrek: melding "Kies minstens één gegeven" bij leeg plakvak | Ja: melding "Plak minstens één kolomnaam." | 0/0 |
| 12 | Dubbele namen | Ja | Ja | 0/0 |
| 13 | Schemaquery-resultaat (tabel+kolom) | Ja | Ja | 0/0 |
| 14 | Catalogus aanklikken (Ik weet het niet) | Ja | Ja | 0/0 |
| 15 | Smal scherm 375px, xlsx | Ja | Ja | 0/0 |
| 16 | Alleen toetsenbord | Ja | Ja | 0/0 |
| 17 | Terug en vooruit (browserknoppen) | Ja | Ja | 0/0 |
| 18 | Herladen midden in de flow | Ja | Ja | 0/0 |
| 19 | Splitskeuze (perceel/buiten) | Ja | Ja | 0/0 |
| 20 | Eis wijzigen op resultaat | Ja | Ja | 0/0 |
| 21 | Archief openen na afronden | Ja | Ja | 0/0 |
| 22 | Provincie, AI, bijzondere persoonsgegevens | Ja | Ja | 0/0 |
| 23 | Hoog College, gerubriceerd | Ja | Ja | 0/0 |
| 24 | Waarden in plaats van koppen geplakt | Nee: waarden als kolomnamen, geen waarschuwing, geen sjabloon | Ja: waarschuwing "Dit lijken waarden", na opnieuw plakken gehaald | 0/0 |
| 25 | Openbaar lichaam, CSV-bestand | Ja | Ja | 0/0 |
| 26 | Plak met aanhalingstekens en komma's | Nee: aanhalingstekens en komma in naam splitsen verkeerd (5 kolommen in plaats van 4) | Ja: 4 kolommen | 0/0 |
| 27 | Plak met CRLF, lege regels, kopregel | Ja | Ja | 0/0 |
| 28 | Kop met gegevensrijen, kommagescheiden | Ja, met gebrek: gegevensrijen werden kolomnamen (3 regels als 3 kolommen) | Ja: alleen de kop gelezen, 3 kolommen | 0/0 |
| 29 | Azure-route, query kopiëren | Ja | Ja | 0/0 |
| 30 | Waterschap 375px, plakken, toetsenbord | Ja, met gebrek: lange kolomnaam geeft 2000 px horizontaal scrollen op 375 px | Ja: geen horizontaal scrollen | 0/0 |

## Opgelost (6 fixes)

1. Plakken met komma's op meerdere regels werd niet gesplitst. Nu wel, en een komma tussen aanhalingstekens blijft bij elkaar (`splitKomma` in `js/schermen-a.js`). Scenario 26.
2. Plakken van een kop met gegevensrijen eronder (gelijke aantallen, 3 of meer kolommen) leest nu alleen de kop. Gegevens uit de rijen komen zo niet in de sessie. Scenario 28.
3. Waarschuwing als de geplakte namen op getallen of datums lijken: "Dit lijken waarden, geen kolomnamen. Plak de bovenste rij met de namen." Scenario 24.
4. Foutmelding bij leeg plakvak is nu "Plak minstens één kolomnaam." Zonder gekozen bron: "Kies waar uw gegevens staan." Scenario 11.
5. Lange kolomnamen breken af op een smal scherm (`overflow-wrap` in `stijl-extra.css`). Scenario 30.
6. `dist/index.html` opnieuw gebouwd met `bouw.py`.

## Niet opgelost

- 300 kolommen: 299 staan op "Nog onbekend". De gebruiker moet de bulkkeuze gebruiken. Werkt, maar kost tijd.
- Dubbele namen (scenario 12) worden stil samengevoegd. Er is geen melding dat 3 namen zijn overgeslagen.
- Resultaat met alleen onbekende gegevens geeft geen download. Dat is bedoeld, maar de gebruiker krijgt pas bij het resultaat te zien dat er nog niets is.
- Een sessie is niet te delen via een link: een deeplink naar `#stap=resultaat` zonder sessie komt op de startpagina uit. Bedoeld gedrag.
- `node tests/test_sjabloon.js` faalt op "gegenereerde bijlagen bevatten alle kolommen". Dit faalde ook voor de wijzigingen en valt buiten de gevraagde tests.

## Controle

`node --check js/schermen-a.js` slaagt. `node tests/test_eisen.js`, `test_v5.js`, `test_indeling.js` en `test_lezer.js` slagen.
