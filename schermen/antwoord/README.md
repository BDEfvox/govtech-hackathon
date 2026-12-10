# Antwoordpagina (variant `antwoord`, voor de ambtenaar)

Open `index.html` (dubbelklikken of via een server op de hoofdmap).

**Het idee**
Eén veld, "Wat wil je inkopen?", en daarna één pagina die antwoordt zoals een zoekmachine met bronnen.
Bovenaan het niveau en waarom in twee zinnen, met genummerde bronnen die openklappen; de eisen zíjn het antwoord.
Wat nog niet is gezegd vraagt de pagina onder het antwoord, één vraag tegelijk; het antwoord loopt mee.
Daaronder vervolgvragen als knoppen: wat als zonder BSN, waarom valt een eis af, berekening, Kantoor, contract.

**Onderzoek: de opgemeten regels van `systeem/ui/thema.css`**
| Regel en maat | Waar |
|---|---|
| 1, 3 drie vlakken, doorschijnende tinten, schaduw van vijf lagen (tokens overgenomen) | `thema.css`, licht en donker |
| 2, 4 verzonken bak; gevuld met hoek 26px om blok 20px alleen met een kin | vraagkaart (kin: lopende uitkomst, plakt onderaan), schakelaar |
| 5 pillen 32px/14px, velden 40px, hoofdknop omgekeerd; smal of aanraken 40px | alle knoppen |
| 6, 8 accent alleen voor links, focus en gekozen bron; korte beweging, uit bij "minder beweging" | overal |
| Weinig tekst, alles één klik diep | bronnen, eisgroepen, "Lees de eis", redenvakken, sjabloon |

Afwijkingen: leestekst 17 tot 19px in Source Sans 3 (het antwoord is de pagina) en suggesties 36px.
Uit `gesprek-een-vraag-tegelijk.md`: één vraag tegelijk, "weet ik niet" is een antwoord, de uitkomst loopt mee,
voorlopig met woord en gestreepte rand, antwoorden terug te openen via de pillen onder de titel.

**De maat** (standaardtaak tot en met het contractsjabloon, geteld door `doorloop.mjs`)
2 schermen (vraag, antwoord), 15 toestanden, 26 klikken, 90 toetsaanslagen (30 vraag, 19 organisatie en aantal, 41 reden),
ongeveer 1250 woorden (1260 op 1280, 1214 op 390). Woorden = elke zichtbare regel die nieuw is per toestand;
ingeklapte delen en de tekst van het sjabloon tellen niet mee.

**Bewijs**: `node schermen/antwoord/doorloop.mjs` (file:// en server, 1280 en 390, plus randgevallen); foto's in `schermfotos/`.

**Nog niet af**
- Twee uitlegzinnen zijn van het scherm, omdat de naslag SEAL, K en D zelf niet uitlegt ("SEAL zegt hoeveel…", "Twee dingen tellen…"), net als de kopjes van de vier bronkaarten.
- Open plekken (`[INVULLEN: …]`) zijn niet te vullen of te beoordelen: het scherm heeft geen bronnen voor `maakMeetbaar`.
- Zelf een ander niveau vragen, en vragen over wettelijke voorwaarden beantwoorden, kan niet.
- Word-download verschijnt vanzelf zodra de kern die kan maken; nu webpagina, Markdown en printen.
- Het Kantoor besluit niet in dit scherm; één dossier en één wachtrij, alleen in deze browser.
- Niet getest met een schermlezer, niet in Firefox of Safari, niet bij gebruikers.
