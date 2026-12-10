# Alles in één scherm (voor de ambtenaar)
Links een vaste kolom met de keuzes, rechts het eindproduct: niveau, eisenset, contract.
Geen stappen en geen knop "Volgende": elke keuze rekent meteen door via de kern.
Boven het resultaat staat in woorden wat er veranderde ("3 eisen erbij, 3 eraf"), ook voor schermlezers.
Reden, tekst en bron klappen per eis open; hulp staat als vraag bij de keuze zelf.
Op de telefoon staat het resultaat eerst en schuiven de keuzes als lade omhoog.

**Openen:** dubbelklik `index.html`, of `python3 -m http.server 8000` in de hoofdmap, dan
`http://localhost:8000/schermen/een-scherm/`. **Bewijs:** `node schermen/een-scherm/doorloop.mjs`.

## Principes uit docs/onderzoek/ontwerp/alles-in-een-scherm.md

- 1 en patroon 1: keuzepaneel van 364 px naast een levend resultaat, geen rekenknop.
- 2 en 10: status als woord op de eisregel zelf (nieuw, open plek, wettelijk, ligt bij het Kantoor).
- 3: een leeg dossier toont al een voorlopig resultaat, nooit een leeg vlak.
- 5 en 6: één eis tegelijk open; "Waarom SEAL-3?", "Welke eisen?" zeggen wat erachter zit.
- 7: "Welke soort is het?" en "Twijfelt u?" staan bij de keuze en wissen niets.
- 8: weghalen en niveau vragen zijn in te trekken; alleen "alles wissen" vraagt bevestiging.
- 9 en patroon 2: nieuwe eisen lichten 2 s op en houden het woord "nieuw"; minder beweging: alleen kleur.
- 11: vaste kleurparen in `scherm.css`; maten (rij 40 px, stralen 4/8/12, 0,3 s) uit het startpakket.
- 12: de reden wordt gevraagd waar de keuze staat, met de melding van de kern.
- Patroon 7 en 8: contract is een tabblad met Afdrukken; op 390 px een lade onder de kop.
## Maat (door `doorloop.mjs`, leeg scherm tot gedownload contract)

| | klikken | toetsaanslagen | meetmomenten | woorden in beeld |
|---|---|---|---|---|
| 1280, muis | 30 | 332 | 17 | 1440 |
| 390, muis | 32 | 332 | 19 | 1137 |
| 1280, toetsenbord | 0 | 576 | 17 | 1459 |

Eén scherm met drie tabbladen (geen stappen); het contract is altijd 1 klik ver. Toetsaanslagen zijn vooral twee redenen,
een omschrijving en een eigen eis. Woorden: elke regel tekst die op een meetmoment in beeld staat, één keer.

## Nog niet af

- Geen citaten: de browser heeft geen bronnen, dus open plekken zeggen "nog geen citaat" (zelf invullen kan wel).
- Geen echt Kantoor: zaken blijven in deze browser; daardoor kan niets definitief worden en is er geen knop voor.
- Geen Word (de voorlopige kern weigert het); wel afdrukken, HTML en CSV.
- Noodoplossing: "3 erbij, 1 eraf" leidt het scherm zelf af; de kern heeft daar nu `verschil(voor, na)` voor. "Bepaalt het niveau" komt uit `niveau.bepaaldDoor` van de kern.
- Niet met een echte schermlezer of op een echte telefoon geprobeerd.
