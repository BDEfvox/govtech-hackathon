# Document: het contractsjabloon is het scherm

**Historisch.** Stand 10 december 2026. Dit scherm en de werkbank van het Kantoor zijn prototypes. De actieve site staat in [sites/demo/](../../demo/README.md).

**Het idee.** Geen wizard: vanaf de eerste seconde staat het hele contract er, met het strengste niveau zolang niets bekend is.
Bovenaan de vragen (soort inkoop, gegevens; "weet ik niet" is een gewoon antwoord), ernaast het niveau met waarom en wat het laatste antwoord veranderde.
Daaronder de wachtstand bij het Kantoor met één actie, de eisen (waarom, weghalen, toevoegen, open plekken invullen) en het ondertekenblok.
Bovenaan altijd: Download Word, Afdrukken (het document zonder bediening) en het sjabloon.

**Voor wie.** De ambtenaar en de jurist van de organisatie ("U werkt als"). Alleen de jurist maakt definitief, als de poort van de kern open is.
Het Kantoor beslist op `../werkbank/`; besluiten en vragen komen vanzelf in beeld (gedeelde opslag). Zolang het Kantoor leeg is, kan voor een demo het voorbeeld-Kantoor.

**Openen.** Dubbelklik `index.html` (Chrome), of start een server in de hoofdmap en open `/sites/schermen/document/`.
Bewijs: `node sites/schermen/document/doorloop.mjs` (headless Chrome, 1280 en 390 breed, `file://` en server). Met `--fotos` schrijft hij ook `schermfotos/` en `maat.json`; zonder die vlag niets in de repository.

Niveau, eisen, tellingen, redenen, begrippen, ondertekenblok en downloads komen uit `kern/`.
Het scherm heeft alleen woorden bij vaste codes (status, soort zaak, vorm van een eis), bovenaan `document.js`.

## De maat (door het script geteld: leeg document tot Word-download, zaaksysteem met één eis eraf en één erbij)
| Venster | Toestanden | Klikken | Toetsaanslagen | Woorden in beeld | zonder eistekst |
|---|---|---|---|---|---|
| 1280×800 | 6 | 18 | 181 | 1566 | 1359 |
| 390×844 | 6 | 18 | 181 | 1181 | 1109 |

## Nog niet af
- Zoeken naar waarden in de bronnen is weggehaald: het kon alleen met een eigen kopie van het corpus. Een voorstel dat al in het dossier staat, toont het scherm wel.
- Twee tabbladen die op hetzelfde moment bewaren overschrijven elkaar (de gedeelde opslag is één sleutel). De doorloop wacht daarom tussen twee besluiten.
- Zelf een hoger of lager niveau vragen (wijziging "niveau") zit niet in het scherm.
- Andere gevonden waarden bij een voorstel worden niet getoond.
- Op de telefoon is de vaste balk hoog (ongeveer een zesde van het scherm).
- Niet getest met een schermlezer, met echte gebruikers of in Firefox en Safari. Geen donkere weergave.
