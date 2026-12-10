## V2.6 Sjabloonteksten (nieuw; eigenaar H levert teksten, G de generator)
```js
CS.sjabloonTeksten = {
  status: 'concept',
  disclaimer: 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.',
  bronnen: [ { id: 'arbit', label: 'ARBIT-2022', url: 'https://...' } ],      // alleen openbare bronnen
  overeenkomst: { titel: 'Overeenkomst uitbesteding {{aankoop}}', aanhef: [ '...' ], overwegingen: [ '...' ], slot: [ '...' ] },
  artikelen: [ {
    id: 'soevereiniteit-jurisdictie', titel: 'Toepasselijk recht en rechtsmacht', hoofdstuk: 'Soevereiniteit',
    niveaus: ['seal2','seal3','seal4'],          // in welke sjablonen het artikel komt
    alsSoort: null,                              // of bv. ['persoonsgegevens','bijzonder']: alleen als het compartiment zulke gegevens bevat
    leden: [ 'Tekst van lid 1 met {{opdrachtgever}} en [INVULLEN: ...].', 'Lid 2 ...' ],
    toelichting: 'Voor de inkoper: waarom dit artikel hier staat en waar u op moet letten.',
    bron: 'EU Cloud Sovereignty Framework, SOV-2' } ],
  bijlagen: [ { id, titel, niveaus, alsSoort, inhoud: [ 'alinea of lid' ], toelichting } ]     // o.a. verwerkersovereenkomst-kern, exitplan, SLA
};
```
Plaatshouders die G invult: `{{opdrachtgever}}` (organisatie), `{{aankoop}}`, `{{niveau}}` (bv. SEAL-3), `{{niveaunaam}}`, `{{gegevens}}` (opsomming gegevens in dit compartiment),
`{{aantalMaatregelen}}`, `{{datum}}`. Alles wat de inkoper zelf moet invullen staat als `[INVULLEN: wat]`. Een artikel met dezelfde functie mag per niveau
in een andere variant bestaan (aparte artikel-objecten met elk hun eigen `niveaus`), zodat SEAL-4 aantoonbaar strenger is dan SEAL-2.
G toont op het scherm en in het document: conceptstempel + disclaimer bovenaan, artikelen genummerd, toelichtingen als kader "Toelichting voor de inkoper",
bijlage "Gegevens in dit contract" (namen van kolommen/gegevens, soort, BIV) en bijlage "Verantwoording van de indeling" (per gegeven de redenen en handmatige wijzigingen),
en de zin dat de {{aantalMaatregelen}} maatregelen van dit niveau uit de SVB-maatregelenbibliotheek (concept) als eisen worden toegevoegd.
`CS.sjabloon.maak(state, compartiment)` geeft ook `voorbeeldHtml` (alleen de body-inhoud, voor `.document` op het scherm). Voor `uitzoeken` komt geen contract maar een actielijst.

## V2.7 Eigenaren en laadvolgorde (definitief)
