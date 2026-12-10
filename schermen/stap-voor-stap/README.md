# Stap voor stap (voor de ambtenaar)

De vertrouwde Rijksoverheid-vormgeving van de site op de nieuwe kern: vier pagina's met vragen, het niveau,
alle eisen op één pagina, het Kantoor en een contractsjabloon met Word-download. Dossier en Kantoor staan in
de gedeelde opslag (`../gedeeld/opslag.js`); eigen toestand is alleen uw naam en welke vragen u beantwoordde.

Openen: dubbelklik `index.html`, of start een server in de hoofdmap en ga naar `schermen/stap-voor-stap/`.
Bewijs: `node schermen/stap-voor-stap/doorloop.mjs` (Chrome nodig) vergelijkt scherm en Word-bestand met de kern
en maakt `schermfotos/`.

Bestanden: `app.js` (opslag, routes, fouten), `vragen.js` (start, vragen, niveau), `eisen.js` (overzicht,
eis, wijzigen), `afronden.js` (Kantoor, sjabloon, document).

## Maat van de standaardtaak (geteld door `doorloop.mjs`)
Zaaksysteem, één eis weg en één erbij, ingestuurd, tot het contractsjabloon:
**13 schermen (was 27), 33 klikken, 262 toetsaanslagen, ongeveer 1000 woorden in beeld.**
Alleen toetsenbord: 419 toetsaanslagen, 0 klikken. Een scherm is een eigen adres; na insturen blijft het Kantoor hetzelfde scherm.

## Niet af
- Open plekken blijven `[INVULLEN: …]`: het scherm heeft geen bronnen voor `maakMeetbaar`.
- Vragen bij wettelijke voorwaarden (NIS2) worden getoond, niet beantwoord.
- Een ander niveau kiezen dan het voorstel kan hier niet.
- De werkbank op deze tak leest de gedeelde opslag nog niet; de doorloop speelt de jurist na in een tweede tabblad.
- Alleen getest in Chrome; niet met een schermlezer en niet met echte gebruikers.
