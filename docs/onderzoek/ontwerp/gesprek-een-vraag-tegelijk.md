# Gesprek, één vraag tegelijk (Typeform en TurboTax)

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Ontwerponderzoek van 10 december 2026 voor een alternatief scherm. De vraag: hoe maak je van een formele beslissing met gevolgen (welk SEAL-niveau, welke eisen) een gesprek van korte vragen in gewone taal, waarbij de gebruiker steeds ziet wat zijn antwoord met de uitkomst doet? Opgesteld met AI; niet getoetst bij gebruikers.

**Kort antwoord.** Vraag één ding tegelijk, zet onder elke vraag waarom die telt, houd bovenaan de voorlopige uitkomst in beeld met het antwoord dat haar bepaalt, en eindig met een overzicht waarin elk antwoord te wijzigen is. De site stelt de ambtenaar nu geen vragen over het niveau (`sites/wizard/js/niveau.js`): dit scherm is een alternatieve ingang naar dezelfde regels, geen nieuwe rekenregel.

## Principes

Rollen: **A** = ambtenaar die inkoopt, **J** = jurist van de organisatie, **K** = jurist van het Kantoor.

1. **Eén vraag staat in het midden, de rest is weg.** Typeform haalde alles weg wat van die ene vraag afleidt, maar wilde wel overzicht houden. [Smashing Magazine, door Typeform](https://www.smashingmagazine.com/2014/09/sci-fi-frustrations-flash-and-forms-the-typeform-story/)
   A: één vraag per scherm. J en K: geen vragenstroom, maar een lijst.
2. **Begin met één ding per pagina**; dat helpt onzekere gebruikers, werkt op een telefoon en gaat goed om met fouten, vertakkingen en tussentijds bewaren. [GOV.UK](https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/)
   A: elk antwoord is meteen opgeslagen en heeft een eigen adres, zodat "wijzig" er rechtstreeks heen kan.
3. **Zeg bij elke vraag waarom je haar stelt, en vraag alleen wat nodig is.** [GOV.UK vraagpagina's](https://design-system.service.gov.uk/patterns/question-pages/), [Intuit](https://www.intuit.com/blog/social-responsibility/inclusive-by-design-our-approach-to-accessible-product-development/)
   A: een regel "Waarom vragen we dit?". Een vraag die niets aan niveau of eisen kan veranderen, vervalt. J: dezelfde uitleg met regelnummer.
4. **"Weet ik niet" is een geldig antwoord.** [GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)
   A: derde knop naast ja en nee, met het gevolg erbij. J: ziet alle twijfels bovenaan.
5. **Gebruik korte woorden, geen vakjargon, en zeg waarom vóór hoe.** [Intuit, basisregels](https://contentdesign.intuit.com/foundations/basics-of-good-content/)
   A: "Wat gebeurt er als de dienst een week uitvalt?" en niet "kritikaliteit K". J en K: de vaktermen en codes, één klik diep.
6. **Laat de uitkomst meelopen.** TurboTax toont op elk scherm de lopende teruggave, zodat je ziet wat een keuze doet. [UXmatters](https://www.uxmatters.com/mt/archives/2014/05/designing-solutions-for-unpleasant-tasks.php) (analyse van buitenaf)
   A: vaste kop met voorlopig niveau en aantal eisen. J en K: dezelfde kop bij een wijziging: "van 52 naar 53 eisen".
7. **Sla over wat niet geldt en vul in wat je al weet.** TurboTax haalt vragen weg die niet bij de situatie horen. [VP Design Intuit](https://www.uxmatters.com/mt/archives/2017/11/interview-with-kurt-walecki-vp-of-design-at-intuit.php)
   A: K en D staan vast per soort (`MATRIX-K-D.md`). De ambtenaar kiest alleen de soort inkoop en de soorten gegevens; klopt de uitkomst niet, dan zet hij + of − met reden, en dat gaat naar het Kantoor.
8. **Kondig aan wat komt, per blok.** [UXmatters](https://www.uxmatters.com/mt/archives/2014/05/designing-solutions-for-unpleasant-tasks.php)
   A: "Drie vragen over gegevens, ongeveer een minuut." K: "4 voorstellen in de wachtrij".
9. **Een voortgangsbalk is niet vanzelf nuttig**; test eerst zonder, en gebruik anders een eenvoudige teller. [GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)
   A: "Gegevens, 2 van 3" in plaats van een percentage dat bij vertakkingen verspringt.
10. **Toets op toetsenbord en op duim.** Bij Typeform kiest een letter het antwoord en is Enter "bevestigen"; Tab is alleen verplaatsen. [Smashing Magazine](https://www.smashingmagazine.com/2014/09/sci-fi-frustrations-flash-and-forms-the-typeform-story/)
    A: J/N/W bij ja, nee, weet ik niet. K: een letter kiest Akkoord of Afwijzen, pas Enter voert het uit; pijltjes door de wachtrij (onze invulling).
11. **Rustig is de standaardtoon; geruststellen alleen als er iets op het spel staat** (geld, termijn, niet terug te draaien). [Intuit, toon](https://contentdesign.intuit.com/voice-tone/tone/)
    A: bij SEAL 3 of 4 en bij indienen zeg je wat het betekent en wat nu. Geen uitroeptekens. K: bij afkeuren feit, gevolg, volgende stap.
12. **Benoem de moeilijkheid zonder voor te schrijven hoe iemand zich voelt.** [Intuit, stem](https://contentdesign.intuit.com/voice-tone/voice/)
    A: "Niet zeker? Dat komt vaker voor. Kies 'weet ik niet'; de jurist zoekt het uit." Geen "Wat spannend!".

## Opgemeten maten

Headless Chrome, 1280×900 en 390×844, berekende stijlen, 10 december 2026. **TF** = openbaar contactformulier van Typeform (`tfsales.typeform.com/to/PxcVKQGb`); de donkerpaarse kleuren zijn het thema van dat formulier, niet een vaste Typeform-stijl. **TC** = TaxCaster, het openbare rekenhulpje van TurboTax; alleen het eerste scherm op 1280.

| Onderdeel | Waarde | Waar |
|---|---|---|
| Lettertype | systeemletter (`system-ui`) / merkletter Tally VF | TF / TC |
| Vraag, desktop | 26px op 34px, gewicht 400 (2014 noemde Typeform 24px) | TF 1280 |
| Vraag, telefoon | 20px op 26px, 400 | TF 390 |
| Toelichting onder de vraag | 18/24 (telefoon 16/22), contrast 10,4:1; vraag zelf 15,5:1 | TF |
| Tekstkolom | 720px, gecentreerd; vraagnummer hangt links buiten de kolom | TF 1280 |
| Zijmarge telefoon | 32px | TF 390 |
| Afstand vraag → toelichting → keuzes | ongeveer 11px en 34px; keuzes onderling 8px | TF 1280 |
| Keuzeknop | 44px hoog (68px bij twee regels), hoek 8px, ring 1px; gekozen: ring 2px | TF |
| Toets-letter in de keuze | 24×24px, hoek 4px, 12px halfvet (600); gekozen: omgekeerd gevuld | TF |
| Hoofdknop | 40px hoog, hoek 8px, 18px 600; telefoon: volle breedte onderaan, 42px | TF |
| Invoerveld | 50px, tekst 26px, alleen onderlijn (1px, bij focus 2px) | TF 1280 |
| Voortgang | dunne balk helemaal boven (ongeveer 3px, van schermfoto), in delen per blok; vult in 0,4s | TF |
| Vorige/volgende | twee knoppen van 32px rechtsonder | TF 1280 |
| Overgang | 0,25s `cubic-bezier(.215,.61,.355,1)` | TF |
| Venster | 1120×720, hoek 20px, schaduw `0 4px 16px rgb(76 85 91/.2)`, in 0,33s | TC |
| Uitkomstkop | vlak `#f5f5f2`, label 24/28,8 500, bedrag groter eronder, gecentreerd | TC |
| Blokkenlijst links | 4 stappen, 14/20, rijafstand 38px | TC |
| Blokpil en teller | "General info" wit op `#1d1d1d` plus "1 of 3" 14px `#585857` (7,1:1) | TC |
| Vraag / veld / rondje | 18/25,2 400; veld 38px; rondje 24px in rij van 40px; (?) naast elke vraag | TC |
| Doorknop | pil van 36px, `#0566ff` met wit (4,8:1), rechtsonder in het venster | TC |

## Patronen die bij ons passen

### De lange taak opdelen
**Zij:** TurboTax werkt met benoemde blokken ("General info → Initial estimate → Additional details → Final results") en een teller binnen het blok; tussen blokken staat een scherm "dit komt eraan" ([Appcues](https://www.appcues.com/blog/how-turbotax-makes-a-dreadful-user-experience-a-delightful-one)). Typeform is niet streng: op het tweede scherm stonden voor- en achternaam samen.
**Bij ons:** `Wat koopt u` → `Welke gegevens` → `Eisen` → `Controleren`. Vragen die samen één beslissing zijn (welke persoonsgegevens: BSN, gezondheid, kinderen) mogen op één scherm.

### Vraag, toelichting, keuzes
**Zij:** grote vraag, één zin eronder, keuzes als hele knoppen.
**Bij ons:** voor A: eerst de soort, dan korte gegevensvragen die al in `sites/wizard/js/tenderinvoer.js` staan ("Wordt het BSN verwerkt?"). Voor K: de B- en V-vragen waarmee het Kantoor een soort indeelt (`MATRIX-K-D.md`); die moeten nog in gewone taal. De opties met `toelichting` en `voorbeeld` in `sealformule-regels.js` horen bij de terugvalformule, maar tonen goed de vorm: keuze = knoptekst, voorbeeld = kleine regel eronder.

### De uitkomst die meeloopt
**Zij:** bedrag bovenaan, begint op $0 en verandert per antwoord (het veranderen zelf zagen we niet; bron: UXmatters en Appcues).
**Bij ons** is het geen optelsom: het niveau volgt uit een tabel K × D met ondergrenzen. Een teller die oploopt klopt dus niet. Toon:

> **Voorlopig: SEAL 3** · 52 eisen
> Bepaald door: *bijzondere persoonsgegevens* (regel D-BIJZONDER)
> Uw laatste antwoord: **niveau 2 → 3**, 9 eisen erbij · [bekijk]

(Getallen verzonnen als voorbeeld.) Verandert een antwoord niets, zeg dat ook: "Blijft SEAL 3." Zet vóór het kiezen bij een zware keuze alvast "maakt het SEAL 4". Begin zonder niveau ("nog niet te bepalen"), niet op 0: de ondergrens is 2.

### Waarom is dit zo
**Zij:** (?) bij elke vraag in TaxCaster; TurboTax geeft uitleg waarom een bedrag hoger of lager uitvalt ([Intuit](https://www.intuit.com/blog/social-responsibility/inclusive-by-design-our-approach-to-accessible-product-development/)) en noemt dat onderdeel "ExplainWhy" ([woordenlijst](https://contentdesign.intuit.com/word-list/#explainwhy)).
**Bij ons:** drie lagen, steeds één klik dieper: (1) een zin in gewone taal onder de vraag, (2) de `waarom`-tekst van de regel (`matrix-regels.js`), (3) bron met letterlijk citaat. A ziet laag 1, J en K beginnen bij laag 2. Alle teksten komen uit de regels en bronnen, niet uit een taalmodel.

### Onzekerheid en fouten
**Zij:** Typeform controleert bij Enter en vraagt om herstel (artikel 2014; bij onze ene proef met Enter zonder antwoord zagen we geen melding). Intuit: zeg wat er is en wat nu, zonder paniek.
**Bij ons:** "weet ik niet" rekent nu al voorzichtig: regel `D-TWIJFEL` geeft voorlopig D4 met melding "twijfel". Dat kan het niveau flink verhogen, dus toon het direct: "Voorlopig SEAL 4, omdat dit nog niet bekend is. De proceseigenaar zoekt het uit; tot dan kunt u niet printen." De kop krijgt dan een gestreepte rand en het woord *voorlopig*, niet alleen een kleur. Een invulfout staat bij het veld en noemt de oplossing.

### Controleren vóór indienen
**Zij:** een overzicht "Check your answers" met per rij een link "Change" ([GOV.UK](https://design-system.service.gov.uk/patterns/check-answers/)); TurboTax laat ook vooruit en terug springen.
**Bij ons:** rijen *vraag · antwoord · gevolg · wijzig*. Twijfels bovenaan. Na wijzigen terug naar dit overzicht, met wat er veranderde. Dit is ook het startscherm van J: dezelfde rijen plus regelnummer en wie wanneer antwoordde.

### Goedkeuren en afwijzen (J en K)
Geen van beide bronnen heeft een passend goedkeurpatroon; dit is **onze afleiding** uit de principes. Eén voorstel per scherm: wat verandert (van → naar), reden van de indiener, bron, aantal geraakte eisen; knoppen "Akkoord" en "Afwijzen", afwijzen vraagt een reden. Na de keuze het volgende voorstel met "2 van 4" en een terugweg. Niet automatisch doorschuiven op één toetsaanslag.

### Het eindresultaat
**Zij:** duidelijke afsluiting plus wat er daarna gebeurt; zelfs bij bijbetalen een volgende stap ([UXmatters](https://www.uxmatters.com/mt/archives/2014/05/designing-solutions-for-unpleasant-tasks.php)).
**Bij ons:** "SEAL 3, 53 eisen, 2 open vragen" → wie nu aan zet is (jurist, Kantoor) → printbaar sjabloon. Bij 2 open vragen heet het *concept*, niet *klaar*.

## Wat we niet overnemen

- **Doorschuiven zodra iemand een letter indrukt** (zo gedraagt het gemeten formulier zich). Bij een beslissing met gevolgen wil je eerst zien wat het antwoord doet; dus kiezen, gevolg lezen, dan "Verder". In 2014 koos Typeform zelf ook nog voor een aparte OK.
- **Lichtgrijze invultekst** in het veld: gemeten 2,7:1, te laag.
- **Alleen een onderlijn als invoerveld** en **verplicht-sterretjes**: GOV.UK raadt sterretjes af; markeer wat optioneel is.
- **Vieren en complimenten** ("Great job", [persbericht Intuit](https://investors.intuit.com/news-events/press-releases/detail/387/intuit-named-to-fast-companys-top-10-companies-in-design-list-for-2017)). Een hoger niveau is geen prestatie; Intuit zelf waarschuwt dat te veel opwinding betekenis wegneemt.
- **Sturen op een gunstige uitkomst.** TurboTax verkoopt "maximale teruggave". Wij tonen niet "zo komt u lager uit".
- **Een percentage als voortgang bij vertakkingen.** Typeform toont standaard het aantal beantwoorde vragen ("proportion"), niet een percentage ([API](https://www.typeform.com/developers/create/reference/create-form/)).
- **Terugspringen naar een overgeslagen vraag verbieden** (beperking van [Typeform Logic Jumps](https://www.typeform.com/developers/create/logic-jumps/)): bij ons moet elk antwoord bereikbaar blijven.
- **Pop-ups voor verkoop of hulpchat over de vraag heen** (gezien in TaxCaster).
- **Alles als gesprek.** De jurist die vijftig eisen naloopt heeft een lijst nodig. Bied ervaren inkopers ook "ik weet het niveau al" (TurboTax heeft eveneens een route buiten het interview).

## Startpakket

Gemeten maten (afstanden en gewichten afgerond naar ons raster), onze kleuren via de variabelen van `systeem/ui/thema.css`, dus licht en donker volgen vanzelf; laad dat bestand eerst. Lettertype: **Source Sans 3** (`sites/wizard/lettertypen/`) als vrije vervanger van `system-ui`/Tally VF. Voorvoegsel `--gesprek-` voorkomt botsingen.

```css
/* pad gezien vanuit de hoofdmap; pas aan aan de plek van het stijlblad */
@font-face{font-family:"Source Sans 3";font-weight:200 900;font-display:swap;
  src:url("sites/wizard/lettertypen/source-sans-3-latin-wght-normal.woff2") format("woff2")}
:root{
  --gesprek-font:"Source Sans 3",system-ui,sans-serif;
  --gesprek-vraag:400 26px/34px var(--gesprek-font);
  --gesprek-uitleg:400 18px/24px var(--gesprek-font);
  --gesprek-klein:400 14px/20px var(--gesprek-font);
  --gesprek-uitkomst:600 24px/29px var(--gesprek-font);
  --gesprek-kolom:720px; --gesprek-marge:32px;
  --gesprek-ruimte-kop:12px; --gesprek-ruimte-keuzes:32px; --gesprek-tussen:8px;
  --gesprek-keuze:44px; --gesprek-toets:24px; --gesprek-knop:40px;
  --gesprek-hoek:8px; --gesprek-hoek-toets:4px; --gesprek-hoek-venster:20px;
  --gesprek-ring:0 0 0 1px var(--line2);
  --gesprek-ring-gekozen:0 0 0 2px var(--accent);
  --gesprek-voortgang:3px;
  --gesprek-inkt:var(--ink); --gesprek-bijzaak:var(--muted); --gesprek-vlak:var(--card);
  --gesprek-uitkomstvlak:var(--raise); --gesprek-accent:var(--accent); --gesprek-twijfel:var(--warnt);
  --gesprek-overgang:.25s cubic-bezier(.215,.61,.355,1);
  --gesprek-balk:.4s ease;
}
@media (max-width:600px){:root{
  --gesprek-vraag:400 20px/26px var(--gesprek-font);
  --gesprek-uitleg:400 16px/22px var(--gesprek-font);
}}
@media (prefers-reduced-motion:reduce){:root{--gesprek-overgang:0s;--gesprek-balk:0s}}
```

Op de telefoon staat "Verder" over de volle breedte onderaan en blijft de uitkomstkop vast bovenaan (één regel: niveau en aantal).

## Bronnen (gelezen en opgemeten op 10 december 2026)

**Van de makers**
- https://www.smashingmagazine.com/2014/09/sci-fi-frustrations-flash-and-forms-the-typeform-story/ (door Typeform zelf, 2014)
- https://www.typeform.com/developers/create/logic-jumps/ · https://www.typeform.com/developers/create/reference/create-form/
- https://community.typeform.com/build-your-typeform-7/progressbar-skippes-forward-and-backward-9633
- https://contentdesign.intuit.com/foundations/basics-of-good-content/ · https://contentdesign.intuit.com/voice-tone/voice/ · https://contentdesign.intuit.com/voice-tone/tone/ · https://contentdesign.intuit.com/word-list/
- https://www.intuit.com/blog/social-responsibility/inclusive-by-design-our-approach-to-accessible-product-development/
- https://blog.turbotax.intuit.com/turbotax-news/turbotax-spotlight-building-an-accessible-product-with-cesar-villegas-49692/ (leesbare taal; tonen wat af is en wat rest)
- https://investors.intuit.com/news-events/press-releases/detail/387/intuit-named-to-fast-companys-top-10-companies-in-design-list-for-2017

**Van anderen**
- https://www.uxmatters.com/mt/archives/2014/05/designing-solutions-for-unpleasant-tasks.php · https://www.uxmatters.com/mt/archives/2017/11/interview-with-kurt-walecki-vp-of-design-at-intuit.php
- https://www.appcues.com/blog/how-turbotax-makes-a-dreadful-user-experience-a-delightful-one · https://producthabits.com/how-turbotax-used-design-and-emotion-to-solve-a-boring-problem-and-dominate-an-11b-industry/
- https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/ · https://design-system.service.gov.uk/patterns/question-pages/ · https://design-system.service.gov.uk/patterns/check-answers/

**Opgemeten:** https://tfsales.typeform.com/to/PxcVKQGb (eerste scherm op 1280 en 390, tweede op 1280; niets ingevuld of verzonden behalve de eerste keuze) · https://turbotax.intuit.com/tax-tools/calculators/taxcaster/

**Niet gelukt**
- help.typeform.com (artikelen over toetsenbord en logica): HTTP 403, overgeslagen.
- uxdesign.cc en medium.com (twee analyses): niet op te halen.
- TaxCaster verder dan het eerste scherm en op 390px: bij latere bezoeken kreeg de headless browser een andere pagina; niet omzeild. Het meelopen van het bedrag en de inhoud van de (?)-uitleg hebben we dus niet zelf gezien.
- De betaalde interviewstroom van TurboTax zit achter een login en is niet bekeken.
