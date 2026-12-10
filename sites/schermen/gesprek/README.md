# Inkoopgesprek (rol: de ambtenaar)

**Idee.** De formele beslissing als een gesprek: één korte vraag tegelijk, met bovenaan het SEAL-niveau, de telling
en wat het niveau bepaalt ("Voorlopig" tot het dossier definitief is). Gevraagd wordt alleen wat de uitkomst nog kan
veranderen; de rest staat als "overgeslagen" in het overzicht. Daarna: eisen, Kantoor, contractsjabloon.

**Openen.** Dubbelklik `index.html` (Chrome), of via een server vanuit de hoofdmap. J / N / W of cijfers, Enter = verder.
**Bewijs.** `node sites/schermen/gesprek/doorloop.mjs [--fotos]` (vergelijkt met `kern/index.js`, ook het Word-bestand).

**Wat erin zit**
- Dossier en Kantoor in `../gedeeld/opslag.js`; dossiers hervatten op het beginscherm.
- Snel: een uitgewerkt voorbeeld (op het beginscherm, of bij de gekozen soort).
- Kantoor: status, vraag van het Kantoor beantwoorden, link naar de werkbank, voorbeeld-Kantoor zolang het leeg is.
- Definitief maken (twee stappen) zodra de poort open is; Word, webpagina, tekst, CSV en printen.

**Maat** (door het script geteld)
| Route tot en met het Word-bestand | tikken | getypte tekens | toestanden |
|---|---|---|---|
| Uitgewerkt voorbeeld | 4 | 0 | 3 |
| Zaaksysteem, alleen de vragen die tellen | 13 | 31 | 8 |
| Hele standaardtaak (wijzigen, eis erbij en eraf, versturen) | 45 | 209 | 19 |

Het aantal toetsaanslagen bij alleen toetsenbord (hele taak): 209 tekens, 44 antwoordtoetsen en Enter, 157 keer Tab.
Bij soorten met lichtere gegevens in de tabel (bijvoorbeeld SaaS) zijn het acht gegevensvragen in plaats van twee.

**Nog niet af**
- BRP, DigiD, NIS2 en SaaS hebben geen uitleg: de kern heeft die begrippen niet (alleen BSN, SEAL, K, D).
- Open plekken zijn hier niet in te vullen (ze blijven `[INVULLEN]`).
- Geen ander niveau kiezen; de vragen over wettelijke voorwaarden staan alleen als lijst voor de jurist.
- Alles blijft in deze browser. Schermlezers en andere browsers dan Chrome zijn niet getest.
