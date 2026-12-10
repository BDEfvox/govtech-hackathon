# Alles in één scherm: links kiezen, rechts zien

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Onderzoek van 10 december 2026 naar Stripe en Apple. De vraag: hoe ziet een scherm eruit waarin de gebruiker links een paar keuzes maakt en rechts direct en rustig het resultaat ziet veranderen (bij ons: niveau en eisenset), zonder stappen, met uitleg die pas komt als je erom vraagt?

Kort antwoord (ons voorstel, afgeleid uit wat hieronder staat):

```
1280px                                                    390px
+---------------------+  +----------------------------+   +--------------------+
| Wat koopt u in?     |  | SEAL-2 · 17 eisen          |   | SEAL-2 · 17 eisen  |
| [soort aankoop  v]  |  | 3 erbij, 1 eraf   [Toon]   |   | eisenlijst         |
| Gegevens   ( ) ( )  |  |----------------------------|   | ...                |
| Niveau [0 1 2 3 4]  |  | Eis 1                bron >|   |--------------------|
| voorstel: 2  Waarom?|  | Eis 2  nieuw         bron >|   | [Keuzes] [Contract]|
|                     |  | Eis 3  open plek     bron >|   +--------------------+
+---------------------+  +----------------------------+
 vast, ±360px             schuift, één lijst
```

Let op: "helderheid, terughoudendheid, diepte" is de oude Apple-drieslag. Op de huidige pagina met ontwerpprincipes staan er acht: doel, eigen regie, verantwoordelijkheid, vertrouwdheid, aanpasbaarheid, eenvoud, vakmanschap, plezier ([design-principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)).

Gebruikte afkorting: HIG = `https://developer.apple.com/design/human-interface-guidelines/`. "Kantoor" = de jurist van het centrale Kantoor.

## Principes

1. **Keuze en gevolg staan tegelijk in beeld.** ([Stripe Checkout-demo](https://checkout.stripe.dev/): schakelaars links, betaalpagina rechts)
   Ambtenaar: niveau en aankoop links, eisen rechts. Jurist: eis weghalen en meteen de nieuwe lijst. Kantoor: wachtrij links, het voorgestelde verschil rechts.
2. **Zet status bij het ding waarover hij gaat, niet in een melding.** ([HIG feedback](https://developer.apple.com/design/human-interface-guidelines/feedback))
   "Nieuw", "open plek" en "wacht op Kantoor" staan op de eisregel zelf; geen pop-up na een keuze.
3. **Toon zo snel mogelijk iets en laat nooit een leeg vlak staan.** ([HIG loading](https://developer.apple.com/design/human-interface-guidelines/loading))
   De eisen uit vaste regels verschijnen meteen; alleen een citaat dat nog gezocht wordt, krijgt een plaatshouder met "citaat zoeken". De rest blijft bruikbaar.
4. **Vraag niet wat je al weet, en laat kiezen in plaats van typen.** ([HIG entering-data](https://developer.apple.com/design/human-interface-guidelines/entering-data))
   Organisatie en bestuurslaag vooraf ingevuld; niveau staat al op het voorstel. De ambtenaar kiest, typt alleen de omschrijving en een reden.
5. **Details komen pas als iemand erom vraagt.** ([HIG layout](https://developer.apple.com/design/human-interface-guidelines/layout): "progressive disclosure")
   Ambtenaar ziet eis in één zin; bron, citaat en regel klappen open. Voor de jurist mag "Toon alle bronnen" als blijvende voorkeur.
6. **Een uitklapknop zegt wat erachter zit en staat bij wat hij opent.** ([HIG disclosure-controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls))
   "Waarom niveau 2?" onder de niveaukeuze, niet "Meer info" onderaan. Apple raadt ook hooguit één uitklapknop per weergave aan; wij: per eis één, en één eis tegelijk open (afgeleid).
7. **Hulp staat op het punt van de keuze, als vraag.** ([apple.com MacBook Air kopen](https://www.apple.com/shop/buy-mac/macbook-air): blok "Need help choosing…?" direct onder de opties)
   Onder niveau: "Twijfelt u over de gegevens?" Opent uitleg over de keuzes zonder de keuzes te wissen.
8. **Houd mensen op de hoogte en maak herstellen makkelijk.** ([design-principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), "Agency")
   Elke wijziging is terug te draaien ("Terug naar voorstel", "Eis terugzetten"); bevestigen alleen bij indienen bij het Kantoor.
9. **Beweging is kort, laat zien wat veranderde en mag nooit ophouden.** ([HIG motion](https://developer.apple.com/design/human-interface-guidelines/motion))
   Nieuwe eisen faden in en lichten even op; niets schuift lang. Bij "minder beweging" alleen een kleurmarkering.
10. **Nooit betekenis met kleur alleen.** ([HIG feedback](https://developer.apple.com/design/human-interface-guidelines/feedback): toegankelijke terugkoppeling)
    Status is altijd een woord plus een stip: "erbij", "eraf", "afgewezen".
11. **Contrast regel je in het kleurensysteem, niet per scherm.** ([Stripe, accessible color systems](https://stripe.com/blog/accessible-color-systems): vijf tinten uit elkaar is genoeg voor kleine tekst)
    Vaste paren tekst/vlak in de tokens; ontwerpers kiezen geen losse grijzen.
12. **Foutmeldingen staan bij het probleem, zonder verwijt, met wat je kunt doen.** ([HIG writing](https://developer.apple.com/design/human-interface-guidelines/writing))
    "Geen citaat gevonden voor de responstijd. Vul zelf een waarde in of laat de plek open."

## Opgemeten maten

Headless Chrome, 1280 en 390px, berekende stijlen. "Afgelezen" = van een schermfoto. Contrast zelf berekend.

| Onderdeel | Waarde | Waar gemeten |
|---|---|---|
| Keuzepaneel naast voorbeeld | paneel 364px; voorbeeld ±850px; tussenruimte ±17px (laatste twee afgelezen) | Checkout-demo, 1280 |
| Keuzeregel | 40px hart op hart; label 14px/400 `#353a44` (11,4:1) | Checkout-demo |
| Groepskop in paneel | 14px/600 | Checkout-demo |
| Schakelaar | 32×20px, radius 10, aan `#0072e9` (4,6:1), overgang 0,4s ease | Checkout-demo |
| Na een klik | schakelaar meteen; dan een laadbalk (breedte 0,2s linear); hoogte voorbeeld 0,2s | Checkout-demo |
| Wachttijd tot nieuw voorbeeld | tussen ±0,5 en ±1,7s (afgeleid uit momentopnamen, één klik) | Checkout-demo |
| Telefoon | paneel weg; voorbeeld volle breedte; onderbalk "Features · Style · land" | Checkout-demo, 390 |
| Uitleg naast voorbeeld | tekst 416px, rechtervlak 720×640px, `sticky` op 40px | docs checkout quickstart, 1280 |
| Meelopende markering | actieve coderegels: achtergrond 0,2s ease-in-out | quickstart, bij scrollen |
| Lopende tekst | 16/26px 400 `#3c4257` (10,0:1) | docs.stripe.com |
| Code in donker vlak | 13/20px op `#212d63` (12,4:1) | quickstart |
| Tekstkolom gids | 684px; inhoudsopgave rechts 250px, `sticky` 56px | docs accept-a-payment |
| Keuzelijst / kleine knop | 28px hoog, radius 6 / 4; 14px 600 / 500; rand als schaduwring 1px `#d4dee9` | quickstart |
| Zoekveld | 32px hoog, radius 8, overgang schaduw 0,15s | docs.stripe.com |
| Telefoon quickstart | pagina rendert 980px breed: niet aangepast (in onze emulatie) | quickstart, 390 |
| Kop / tekst prijzen | 32/35px 300, -0,64px `#061b31`; 16/22px 300 `#50617a` (6,3:1) | stripe.com/pricing |
| Prijsregel | 16/19px 400, tekst en getal samen ("1.5% + €0.25") | stripe.com/pricing |
| Knoppen marketing | 48px (groot) en 40px (nav), radius 4, wit op `#533afd` (6,2:1); 0,3s `cubic-bezier(.25,1,.5,1)` | pricing, atlas |
| Zijmenu prijzen | 297px, `sticky` op 108px | stripe.com/pricing |
| Configurator, kolommen | beeld links 792px `sticky` op 109px; opties rechts 328px | apple.com, 1280 |
| Sectiekop | 24/28px 600; eerste woord zwart, rest grijs (afgelezen) | apple.com |
| Optiekaart | 328px breed, 83–142 hoog, radius 12, rand 1px `#86868b` (3,6:1), 15px binnen en ertussen | apple.com |
| Gekozen optie | rand 2px `#0071e3` (4,7:1), geen vulling, geen schaduw | apple.com |
| Nog niet te kiezen | latere secties staan uit tot de vorige gekozen is; betaalblok op 42% dekking | apple.com |
| Hulpblok onder opties | 328×107px, vraag als kop + één zin + knop | apple.com |
| Voor schermlezers | `aria-live="polite"` meldt dat de beeldengalerij is bijgewerkt | apple.com |
| Telefoon configurator | één kolom, opties 341px breed, marge 24px | apple.com, 390 |
| Leesbladzijde | tekst 539px, 17/25px, -0,37px; kop 48/52 700; menu's 200px `sticky` | HIG layout, 1280 |
| Leesbladzijde telefoon | tekst 341px, 17/25px; kop 32/36 | HIG layout, 390 |
| Voorbeeldwaarden formulier | radius 4px, afstandseenheid 2px, tekst `#30313d`, fout `#df1b41`; invoer op telefoon minstens 16px | [Appearance API](https://docs.stripe.com/elements/appearance-api) (gelezen, niet gemeten) |

## Patronen

### 1. Vast keuzepaneel, levend resultaat
- **Wat:** smal paneel (±360px) met korte, gegroepeerde regels; groot vlak ernaast dat het echte eindproduct toont. Geen knop "Bereken" of "Volgende".
- **Wanneer zij:** de Checkout-demo, waar elke schakelaar de betaalpagina verandert.
- **Voor ons:** hooguit drie groepen (aankoop, gegevens, niveau). Niveau als segmentknop 0–4: vijf segmenten is de grens die Apple voor iPhone noemt ([HIG segmented-controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)). Aan/uit-vragen als keuzerondjes of vinkjes met een zichtbaar woord, geen rij schakelaars.
- **Per rol:** ambtenaar ziet de drie groepen; de jurist krijgt daaronder "Eigen eis toevoegen"; Kantoor heeft links de wachtrij in plaats van keuzes.

### 2. Zeg wat er veranderde
- **Wat:** Stripes demo verving het totaalbedrag zonder markering; op een lange eisenlijst zou niemand zien wat er gebeurde (onze waarneming). De quickstart markeert de bijbehorende regels wel.
- **Voor ons:** boven de lijst vaste kop "SEAL-2 · 17 eisen" en daaronder "3 erbij, 1 eraf [Toon]". Nieuwe eisen 2s licht gemarkeerd plus het woord "nieuw"; vervallen eisen ingeklapt onderaan, niet stil verdwenen. Dezelfde zin in een `aria-live="polite"`-regio. Aantallen zonder rolanimatie.

### 3. Reken door zonder knipperen
- **Wat:** de bediening reageert meteen, een dunne balk toont dat het resultaat volgt, het oude resultaat blijft staan.
- **Voor ons:** vaste regels zijn direct klaar, dus geen balk. Alleen bij citaten zoeken: balk op de betreffende eis, met tekst ("citaat zoeken"), bepaald als dat kan ([HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators)). Een nieuwe keuze breekt de oude berekening af.

### 4. Waarom is dit zo (bron en reden)
- **Wat:** Stripe zet uitleg naast het voorbeeld en markeert het stuk dat erbij hoort; Apple zet een hulpvraag onder de opties; Stripe zet een klein info-teken achter een lastig label.
- **Voor ons:** klik op een eis: de regel klapt open met reden ("hoort bij niveau 2 omdat…"), letterlijk citaat en bronlink. Op breed scherm mag het citaat in een derde kolom naast de lijst, met de eis gemarkeerd. Uitleg staat nooit alleen in een zweeftip: die werkt niet op aanraken.

### 5. Lange taak zonder stappen
- **Wat:** Stripes quickstart is één doorlopende pagina met genummerde kopjes en een voorbeeld dat blijft staan; Apple stapelt secties op één pagina.
- **Voor ons:** kiezen, aanpassen en indienen op dezelfde pagina. Alles blijft instelbaar; wat nog mist ("2 open plekken") staat als teller naast de eindknop. Anders dan Apple zetten we niets op slot.

### 6. Goedkeuren, afwijzen, fouten en onzekerheid
- **Wat:** Apple waarschuwt alleen bij onverwacht en onomkeerbaar verlies en legt uit waarom iets niet kan ([HIG feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)); Stripe toont een ongeldig veld met een rand van 2px in de foutkleur (Appearance API).
- **Kantoor:** per voorstel oud en nieuw onder elkaar, reden van de aanvrager erboven, "Goedkeuren" en "Afwijzen" als werkwoorden; afwijzen vraagt een reden op dezelfde plek; daarna "Ongedaan maken" in plaats van "Weet u het zeker?". Geen van beide sites liet een goedkeurstroom zien; dit is afgeleid.
- **Onzekerheid:** "voorstel" naast het niveau tot de ambtenaar het bevestigt; open plek als leeg vakje met stippelrand en de tekst "nog geen citaat", nooit een verzonnen waarde.

### 7. Het eindresultaat
- **Wat:** Stripes voorbeeldvlak ís het product; Atlas somt onder "What's included" op wat je krijgt; Apple toont onderaan een samenvatting met één knop.
- **Voor ons:** het rechtervlak kan wisselen tussen "Eisen" en "Contract" (segmentknop), zodat het printbare sjabloon geen aparte stap is. Boven het contract: niveau, aantal eisen, wat open staat, en één knop "Afdrukken".

### 8. Op de telefoon
- **Wat:** Stripe vervangt het paneel door een onderbalk; Apple maakt er één kolom van.
- **Voor ons:** resultaat eerst, met onderaan "Keuzes" dat een blad van onderen opent; de kop "SEAL-2 · 17 eisen" blijft boven het blad zichtbaar, zodat gevolg en keuze nog samen in beeld zijn (afgeleid).

## Wat we niet overnemen

- **Apples volgorde beeld links, opties rechts.** Bij ons zijn de keuzes het begin en de lijst is lang; links kiezen past bij leesrichting en bij onze vraag. Het principe (één kant blijft staan) nemen we wel over.
- **Secties op slot tot de vorige is gekozen.** Dat zijn stappen in vermomming.
- **Grijze, grote sectiekoppen** (3,6:1) en optieranden als enig verschil tussen kiesbaar en niet.
- **Liquid Glass, grote productbeelden, galerij:** ons resultaat is tekst. Glas hoort volgens Apple niet in de inhoudslaag.
- **Stripes dunne letters (300) en merkpaars:** minder leesbaar voor lange eisteksten, en het is hun merk.
- **Donker codevlak als blikvanger:** een contract lees je op licht papier.
- **Rij schakelaars:** Apple gebruikt schakelaars voor aan/uit in lijstregels ([HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)); onze vragen hebben benoemde antwoorden.
- **Vaste kolommen op telefoon** (de quickstart op 980px), cookiebalken en chatbolletjes.

## Startpakket

Namen sluiten aan op `systeem/ui/thema.css`. Lettertype: **Source Sans 3** (vrij, in `sites/wizard/lettertypen/`) in plaats van Söhne en SF Pro, die we niet overnemen. Source Sans oogt kleiner, daarom 17px basis (onze keuze).

```css
:root{
  --font:"Source Sans 3",system-ui,sans-serif;
  /* kleur: uit de metingen */
  --bg:#ffffff;--blok:#ffffff;--under:#f5f5f7;
  --ink:#1d1d1f;      /* 16,8:1 */
  --muted:#50617a;    /*  6,3:1 */
  --line:#d4dee9;     /* haarlijn, alleen sier */
  --line2:#86868b;    /* rand van een keuze, 3,6:1 */
  --accent:#0071e3;--aink:#0066cc;   /* 4,7:1 en 5,6:1 */
  --badt:#df1b41;
  /* tekst */
  --t-body:17px/25px var(--font);
  --t-label:15px/20px var(--font);   /* gemeten 14px, +1 voor Source Sans */
  --t-groep:600 15px/20px var(--font);
  --t-sectie:600 24px/28px var(--font);
  --t-kop:600 32px/36px var(--font);
  --lees:684px;
  /* indeling (voorbeeld-stijl: grid met --paneel en 1fr) */
  --paneel:364px;--goot:17px;--plak-top:40px;--rand-telefoon:24px;
  --rij:40px;--veld:40px;--knop:32px;--knop-groot:48px;
  --r-veld:8px;--r-kaart:12px;--r-klein:4px;
  --ring:0 0 0 1px var(--line);
  /* beweging */
  --t-kleur:.15s ease;--t-markeer:.2s ease-in-out;--t-vorm:.3s cubic-bezier(.25,1,.5,1);
}
.keuzes{position:sticky;top:var(--plak-top);align-self:start}
.keuze[aria-checked=true]{box-shadow:inset 0 0 0 2px var(--accent)}
input,select,textarea{font-size:max(16px,1em);min-height:var(--veld)}
@media (pointer:coarse){button,.keuze{min-height:44px}}   /* aanraakdoel, HIG */
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
```

## Bronnen (gelezen en gemeten op 10 december 2026)

Gelezen:
- Apple HIG: `design-principles`, `layout`, `entering-data`, `pickers`, `segmented-controls`, `toggles`, `disclosure-controls`, `progress-indicators`, `feedback`, `loading`, `split-views`, `writing`, `motion` (achter het HIG-adres hierboven).
- <https://docs.stripe.com/payments/accept-a-payment>, <https://docs.stripe.com/elements/appearance-api>
- <https://stripe.com/pricing> en <https://stripe.com/atlas> (kwamen uit op de Nederlandse versie)
- <https://stripe.com/blog/accessible-color-systems>, <https://stripe.com/blog/connect-front-end-experience>, <https://stripe.dev/blog/markdoc>

Gemeten: <https://checkout.stripe.dev/> (ook na "View demo"), <https://docs.stripe.com/checkout/quickstart>, <https://docs.stripe.com/payments/accept-a-payment>, stripe.com/pricing, stripe.com/atlas, <https://www.apple.com/shop/buy-mac/macbook-air> (Amerikaanse winkel), HIG `layout`.

Niet gelukt of niet gedaan: geen pagina meldde een blokkade. `stripe.com/guides/payment-form-best-practices` gaf 404. Een openbare blogpost van Stripe over formulierontwerp heb ik niet gevonden (alleen de blogoverzichten bekeken). De uitlegvensters van Apple openden niet in de test, dus daarvan zijn geen maten. Stripe Atlas is alleen als openbare productpagina bekeken; de aanvraag zelf zit achter een account. Hover, toetsenbord, donker en schermlezer zijn niet getest.
