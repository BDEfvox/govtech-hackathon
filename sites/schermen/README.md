# Schermen (niet actief)

> **Niet actief.** Het nieuwe systeem op `kern/`, naast de actieve variant `sites/demo/`.
> Overzicht van alle varianten: [`sites/README.md`](../README.md).

Vijf schermen op één kern (`kern/`). Elk scherm toont wat de kern zegt en rekent of telt niet zelf.
Begin bij `sites/schermen/index.html`: daar kiest u een rol en ziet u de stand die de schermen delen.

**Openen.** Dubbelklik `sites/schermen/index.html` (Chrome), of start een server in de hoofdmap
(`python3 -m http.server 8000`) en open `http://localhost:8000/sites/schermen/`. Geen bouwstap, geen verzoeken naar buiten.

## De schermen per rol

| Rol | Scherm | Het idee |
|---|---|---|
| Ambtenaar | `gesprek/` | Eén vraag tegelijk; de voorlopige uitkomst loopt bovenaan mee. |
| Ambtenaar | `vrij/` | Het dossier is één tekst van zes zinnen; elke zin is een keuze. |
| Ambtenaar, jurist van de organisatie | `document/` | Het contractsjabloon is het scherm; elke wijziging staat in de kantlijn. |
| Ambtenaar | `stap-voor-stap/` | De vertrouwde vormgeving van de Rijksoverheid, op de nieuwe kern. |
| Jurist van het Kantoor, jurist van de organisatie | `werkbank/` | De wachtrij van het Kantoor, en per dossier of het definitief kan. |

Elke map heeft een eigen `README.md` (het idee, de toegepaste ontwerpprincipes uit `docs/onderzoek/ontwerp/`, de maat)
en een `doorloop.mjs` die het scherm in headless Chrome van begin tot eind doorloopt en met de kern vergelijkt.
Alle doorlopen in één keer: `./toets.sh --schermen` vanuit de hoofdmap (ongeveer vier minuten; met `--fotos` achter een
los script ververst het zijn schermfoto's).

**De keten over de rollen heen.** `node sites/schermen/doorloop-rollen.mjs` doorloopt in één browser, per rol een eigen
tabblad, drie ketens door de echte schermen (ambtenaar → Kantoor → definitief, ook met een vraag terug en een
afwijzing) en vergelijkt het eindresultaat met de kern.

## Eén stand voor alle schermen

`gedeeld/opslag.js` bewaart de dossiers en het ene Kantoor in de browser (localStorage). Wat de ambtenaar in het ene
scherm naar het Kantoor stuurt, staat daarna in de werkbank; het besluit komt terug in het dossier.
Er is geen server en geen aanmelding: de rol kiest u zelf. Dat is genoeg voor een demo, niet voor gebruik in het echt.
Elk dossier en het Kantoor staan onder een eigen sleutel, zodat twee tabbladen elkaars werk niet overschrijven.
De browser geeft ruimte voor ongeveer vijftien dossiers; is de opslag vol, dan gaat het oudste weg en zegt de ingang welk.

Zonder oordeel van het Kantoor is geen eis rechtmatig en wordt geen dossier definitief. Voor een demo is er het
voorbeeld-Kantoor van de kern: één zichtbaar besluit waarin een als voorbeeld gemerkte jurist de bibliotheek goedkeurt.

## Hoe deze vijf zijn gekozen

Er zijn zeven schermen gebouwd, elk vanuit een ander ontwerpidee, en daarna vergeleken op twee manieren:

1. **De maat**, door het eigen doorloopscript geteld: klikken en toetsaanslagen tot het contractsjabloon.
2. **Een nagespeelde gebruikerstoets.** Een taalmodel bekeek de schermfoto's in drie rollen (inkoper zonder
   IT-kennis, jurist, jurylid) en gaf punten voor begrijpelijk, moeite, uitlegbaar, eerlijk en indruk (hooguit 35).
   Dit zijn geen echte gebruikers; de uitkomst is een eerste schifting, geen bewijs.

| Scherm | Punten | Klikken / toetsaanslagen | Besluit |
|---|---|---|---|
| gesprek | 32 | 40 / 209 | gekozen |
| antwoord | 29 | 26 / 90 | niet gekozen |
| document | 29 | 21 / 181 | gekozen |
| werkbank | 29 | (andere rol) | gekozen: het enige scherm voor het Kantoor |
| vrij | 27 | 22 / 191 | gekozen: het snelst bij het niveau (drie klikken) en het meest afwijkende idee |
| stap-voor-stap | 27 | 44 / 262 | gekozen: bewaart de vormgeving van de Rijksoverheid |
| een-scherm | 27 | 30 / 332 | niet gekozen |

De cijfers zijn die van de eerste versies (commit `b2c21d1`); de gekozen schermen zijn daarna afgewerkt.

### Na de afwerking

Elk doorloopscript telt zijn eigen standaardtaak tot en met de download van het Word-bestand. De taken verschillen
(het ene script haalt ook een eis weg en voegt er een toe), dus de rijen zijn niet één op één te vergelijken.

| Scherm | Standaardtaak tot en met Word | Kortste route |
|---|---|---|
| gesprek | 45 klikken, 209 getypte tekens, 19 toestanden | via een uitgewerkt voorbeeld 4 tikken; met alleen de vragen die tellen 13 tikken en 31 tekens |
| vrij | 26 klikken, 191 toetsaanslagen, 1 scherm | het niveau met reden na 3 klikken; via een voorbeeld 2 |
| document | 18 klikken, 181 toetsaanslagen, 1 scherm | |
| stap-voor-stap | 34 klikken, 262 toetsaanslagen, 14 schermen (was 27) | |
| werkbank | zes zaken beoordelen en een dossier definitief maken: 7 klikken en 541 toetsaanslagen, waarvan ongeveer 400 voor de redenen | |

### Niet gekozen

Beide staan nog volledig in de geschiedenis (toen nog in `schermen/`, nu `sites/schermen/`): `git show b2c21d1:schermen/antwoord/index.html`, of
`git checkout b2c21d1 -- schermen/antwoord schermen/een-scherm` om ze terug te zetten.

**antwoord.** Eén veld "Wat wil je inkopen?" en daarna één pagina die antwoordt zoals een zoekmachine met bronnen.
Het vroeg de minste toetsaanslagen. Niet gekozen omdat het idee overlapt met `gesprek/` (ook één vraag tegelijk onder
een meelopend antwoord), dat hoger scoorde, en met het bestaande scherm in `systeem/ui/`, dat dezelfde stijl heeft.

![antwoord](niet-gekozen/antwoord.png)

**een-scherm.** Links een vaste kolom met alle keuzes, rechts het eindproduct dat meteen meerekent.
Niet gekozen omdat het de meeste toetsaanslagen vroeg en in de toets onderaan eindigde; wat het goed doet
(in woorden zeggen wat er veranderde) zit nu in de kern (`verschil`).

![een-scherm](niet-gekozen/een-scherm.png)
