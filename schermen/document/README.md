# Document: het contractsjabloon is het scherm

**Het idee.** Er is geen wizard: vanaf de eerste seconde staat het hele contractsjabloon er, met het strengste niveau zolang niets bekend is.
Bovenaan het document staan de keuzes die het bepalen (soort inkoop, gegevens); het niveau staat ernaast in de kantlijn en beweegt mee.
Elke eis is een blok: de tekst links, en rechts in de kantlijn waarom hij er staat, de bron, wie iets wijzigde en wat het Kantoor besloot.
Weghalen streept door en vraagt een reden, toevoegen gebeurt in het hoofdstuk, open plekken zijn invulvelden in de tekst met citaat en bron.
Een balk zegt in één zin of het document definitief mag, en zo nee waarom niet (de eerste reden van de kern).

**Voor wie.** De ambtenaar en de jurist van de organisatie, in hetzelfde scherm ("U werkt als"). De ambtenaar ziet eisen kort, de jurist de hele tekst. De rol "Jurist van het Kantoor" zit erin om het pad af te maken (besluiten in de kantlijn); het echte Kantoor is een ander scherm.

**Openen.** Dubbelklik `index.html`, of start een server in de hoofdmap (`python3 -m http.server`) en open `/schermen/document/`.
Bewijs: `node schermen/document/doorloop.mjs` (headless Chrome; 116 controles, schermfoto's in `schermfotos/`, de maat in `maat.json`).

## Principes uit `docs/onderzoek/ontwerp/document-eerst.md` en waar ze zitten
- **1 Blok met eigenschappen:** elke eis is één blok met tekst, bron, reden en status; weghalen verandert de status, het blok blijft staan.
- **2 Witruimte volgt uit de buren:** leden strak, lucht tussen hoofdstukken, geen kaartjes om eisen.
- **3 Details naast de tekst:** "Waarom" en een open plek openen in de kantlijn bij die eis; de tekst blijft bedienbaar; Escape sluit.
- **4 en 10 Een voorstel verandert niets:** toegevoegd is onderstreept, weg is doorgestreept, altijd met het woord erbij; een kern-eis blijft staan tot het Kantoor beslist.
- **5 en 6 Naast hun plek en als lijst; afwijken is zichtbaar anders:** noot in de kantlijn bij de eis en alle zaken bij elkaar onder "Het Kantoor"; een ongewijzigde eis heeft geen enkel label.
- **9 Vast met open velden:** eistekst is niet te typen; alleen de invulvelden zijn open.
- **11 Vergelijk, dan pas vervangen:** een voorstel uit de bronnen staat in het veld en met citaat in de kantlijn; "Akkoord" is een aparte klik.
- **12 Gereedschap bij de plek:** "Waarom" en "Weghalen" staan bij elke eis, altijd zichtbaar (niet alleen bij aanwijzen).
- **Patronen:** inhoud links met "volgende open plek"; "niet gevonden" is een eigen toestand; stempel CONCEPT; het sjabloon is hetzelfde document zonder kantlijn, op A4; op de telefoon staat de kantlijn onder de eis en wordt de inhoud een keuzelijst.
- **Maten:** kolom 720px, kantlijn 300px (onderzoek: 320; smaller zodat de inhoud op 1280 past), tekst 17/26, titel 40/48, kop 24/31, vlak #f9f8f7 met hoek 10px en 12px binnenruimte, knop 32px met hoek 6px, balk 44px, geen schaduwen, marge 18px op 390.

## De maat (door `doorloop.mjs` geteld, standaardtaak: leeg document tot contractsjabloon voor een zaaksysteem)
| Venster | Toestanden | Klikken | Toetsaanslagen | Woorden in beeld | waarvan buiten de eistekst |
|---|---|---|---|---|---|
| 1280×800 | 11 | 21 | 181 | 1757 | 1203 |
| 390×844 | 11 | 21 | 181 | 1267 | 962 |

Van de 181 toetsaanslagen zijn er 151 de twee redenen en de tekst van de nieuwe eis. "Woorden in beeld" telt alles wat in het venster staat, elke tekst één keer; het is een bovengrens, geen leesplicht.
Buiten de standaardtaak controleert het script ook: open plek invullen, zoeken in de bronnen, besluiten van het Kantoor, definitief maken, toetsenbord, contrast, afdrukken en openen via een server.

## Nog niet af
- Het niveau zelf hoger of lager vragen (wijziging "niveau") zit niet in het scherm; de kern kan het wel.
- Kantoor: "goedkeuren met aangepaste tekst" en signalen van Wetwacht ontbreken; andere gevonden waarden bij een voorstel worden niet getoond.
- Word-export ontbreekt (de voorlopige kern heeft hem niet); downloaden kan als webpagina, Markdown en CSV.
- `bronnen.js` (2,2 MB) is een kopie van het corpus uit `systeem/data/corpus.json` (via `maak-bronnen.mjs`), omdat de kern geen bronnen meelevert.
- Een lange noot naast een korte eis geeft witruimte in de tekstkolom. Geen donkere weergave. Niet getest met een schermlezer of met echte gebruikers. De schermwoorden bij vaste codes van de kern (status, soort zaak, "volgt uit") staan bovenaan `document.js`; die horen in de kern.
