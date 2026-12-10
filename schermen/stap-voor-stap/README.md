# Stap voor stap (voor de ambtenaar)

De vertrouwde Rijksoverheid-vormgeving van de site, nu op de nieuwe kern en zonder keuzestress.
Vooraf staat wat u nodig hebt en waar het op stukloopt; daarna één vraag of besluit per scherm.
Het niveau zegt wat het bepaalt, in de woorden van de kern.
Eisen staan per onderwerp ingeklapt; reden en bron staan op de pagina van de eis.
Het eind zegt eerlijk: dit is een concept, en dit zijn de redenen.

Openen: dubbelklik `index.html`, of start een server in de hoofdmap van de repo en ga naar `schermen/stap-voor-stap/`.
Bewijs: `node schermen/stap-voor-stap/doorloop.mjs` (Chrome nodig) vergelijkt scherm en download met de kern en maakt `schermfotos/`.

## Toegepast uit `docs/onderzoek/ontwerp/govuk-stap-voor-stap.md`
Kleuren, maten en schil komen bewust uit `site/` (768 px, blauwe balk); uit het onderzoek opbouw en patronen. Er is geen beweging.

| Principe | Waar |
| --- | --- |
| Eén ding per pagina | 12 vraagpagina's, elk besluit (weghalen, toevoegen, intrekken) apart |
| Zeg het waarom | hint onder elke vraag ("Dit bepaalt …") |
| "Weet ik niet" is een antwoord | bij soort, gegevens, leverancier, aantal en toegang, met het gevolg erbij |
| Afknapper en benodigdheden vooraf | startpagina |
| Controleren bij "verder", fout bovenaan en bij het veld | foutsamenvatting met focus en links, rode streep, "Fout:" in de titel |
| Wijzigen kost niets | controlepagina; "Wijzig" komt terug waar u was; antwoorden blijven in de browser |
| Hoe kwam het besluit tot stand | niveau: wat het bepaalt staat open, matrix en regels ingeklapt |
| Markeer de uitzondering | alleen wettelijk, toegevoegd en weggehaald krijgen een label |
| Eindpagina met kenmerk en wat nu | wachtrij en sjabloon; geen groen "klaar"-vlak zolang er gekeurd moet worden |

## Maat van de standaardtaak (geteld door `doorloop.mjs`)
Zaaksysteem, met één eis weg en één erbij, tot het contractsjabloon:
**27 schermen, 54 klikken, 262 toetsaanslagen, ongeveer 1370 woorden in beeld** (de kern vraagt elf soorten gegevens, elk op een eigen scherm).
Alleen met het toetsenbord: 443 toetsaanslagen, 0 klikken. Woorden: titel en inhoud per scherm bij het eerste bezoek, zonder kop, voet en wat dicht staat.

## Niet af
- Definitief maken kan niet: het scherm heeft geen Kantoor dat antwoordt, dus er is ook geen knop voor.
- Open plekken (85 in de standaardtaak) blijven `[INVULLEN: …]`: het scherm heeft geen bronnen voor `maakMeetbaar`.
- Geen Word-download (de voorlopige kern kan dat niet).
- Open vragen bij wettelijke voorwaarden (NIS2) worden getoond, niet beantwoord. Het niveau zelf aanpassen zit er niet in.
- Alleen getest in Chrome; niet met een schermlezer en niet met echte gebruikers.
