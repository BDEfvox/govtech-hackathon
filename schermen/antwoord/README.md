# Antwoordpagina (variant `antwoord`, voor de ambtenaar)

Open `index.html` (dubbelklikken of via een server op de hoofdmap).

**Het idee**
Eén veld, "Wat wil je inkopen?", en daarna één pagina die antwoordt zoals een zoekmachine met bronnen.
Bovenaan het niveau en waarom in twee zinnen, met genummerde bronnen die openklappen; de eisen zíjn het antwoord.
Wat nog niet is gezegd vraagt de pagina onder het antwoord, één vraag tegelijk; het antwoord loopt mee.
Daaronder vervolgvragen als knoppen: wat als zonder BSN, waarom valt een eis af, berekening, Kantoor, contract.

**Principes en waar ze zitten**
| Principe (bron) | Waar |
|---|---|
| Diepte door lagen, blok in een bak, pillen, accent alleen voor links, focus en keuze (`systeem/ui/thema.css`) | `thema.css`: startveld, vraagkaart, bronkaarten |
| Weinig tekst, alles één klik diep (idem) | bronnen, eisgroepen, "Lees de eis", redenvakken, sjabloon |
| Eén vraag tegelijk; "weet ik niet" is een antwoord (`gesprek-een-vraag-tegelijk.md` 1, 4) | de vraagkaart; ja / nee / weet ik niet |
| De uitkomst loopt mee, ook als er niets verandert (idem 6) | niveau en aantal in de kop van de vraagkaart; "Net veranderd"; schermlezer |
| Vul in wat je al weet, sla over wat niet geldt (idem 7) | tendersoort uit de vraag (`stelVoor`), zichtbaar en te wijzigen |
| Voorlopig is met woord en gestreepte rand te zien, niet alleen kleur (idem, "Onzekerheid") | het antwoordblok |
| Controleren en wijzigen (idem, "Controleren") | de pillen onder de titel |

**De maat** (standaardtaak tot en met het contractsjabloon, geteld door `doorloop.mjs`)
2 schermen (vraag, antwoord), 15 toestanden, 26 klikken, 90 toetsaanslagen (30 vraag, 19 organisatie en aantal, 41 reden),
ongeveer 1200 woorden (1214 op 1280, 1168 op 390). Woorden = elke zichtbare regel die nieuw is per toestand;
ingeklapte delen en de tekst van het sjabloon tellen niet mee.

**Bewijs**: `node schermen/antwoord/doorloop.mjs` (file:// en server, 1280 en 390, plus randgevallen); foto's in `schermfotos/`.

**Nog niet af**
- Open plekken (`[INVULLEN: …]`) zijn niet te vullen of te beoordelen: het scherm heeft geen bronnen voor `maakMeetbaar`.
- Zelf een ander niveau vragen, en vragen over wettelijke voorwaarden beantwoorden, kan niet.
- Word-download verschijnt vanzelf zodra de kern die kan maken; nu webpagina, Markdown en printen.
- Het Kantoor besluit niet in dit scherm; één dossier en één wachtrij, alleen in deze browser.
- Niet getest met een schermlezer, niet in Firefox of Safari, niet bij gebruikers.
