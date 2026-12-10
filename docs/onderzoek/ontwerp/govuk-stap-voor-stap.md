# Stap voor stap door een lange aanvraag: GOV.UK en NL Design System

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Gelezen en opgemeten op 10 december 2026. Vraag: hoe leid je iemand zonder vakkennis zonder fouten door een lange taak, en wat is daarover gemeten?
Rollen: **A** = ambtenaar die inkoopt, **J** = jurist van de organisatie, **K** = jurist van het Kantoor met een wachtrij.

## Wat zij hebben gemeten

| Wat is gedaan | Uitkomst | Bron |
|---|---|---|
| Carer's Allowance: de afknapper (disclaimer) van het eind naar het begin | Voltooiing van 60% naar ruim 80%; uitval op die pagina van 5% naar 9%; je bereikt haar na 30 seconden in plaats van 25 minuten | [DWP 2015](https://dwpdigital.blog.gov.uk/2015/06/12/carers-allowance-its-not-perfect-it-can-be-improved/), [GDS](https://gds.blog.gov.uk/2015/07/21/fail-them-faster/) |
| Zelfde dienst: voortgangsbalk ([12 stappen](https://design-system.service.gov.uk/patterns/question-pages/#using-progress-indicators)) en tussenoverzicht per onderdeel weggehaald | Voltooiing en invultijd gelijk; wel vroegen mensen daarna nog om te weten hoeveel er komt | [User research 2014](https://userresearch.blog.gov.uk/2014/09/17/6-case-studies-using-research-and-data-to-improve-a-live-service/) |
| Zelfde dienst: niet-verplichte velden weg, vragen over opleiding samengevoegd | Kortere invultijd en vollediger antwoorden; bij "werk" hielp herschikken níét, omdat het zoeken van loonstroken bleef | idem |
| Zelfde dienst: controlepagina vóór verzenden | Kortere invultijd (geen getal genoemd) | [DWP 2016](https://dwpdigital.blog.gov.uk/2016/07/08/a-live-service-is-not-the-end-of-the-story/) |
| Vragen "kom ik in aanmerking?", 46 mensen in 6 rondes | Alleen ja/nee knelde; "weet ik niet" toegevoegd | [Design notes](https://designnotes.blog.gov.uk/2017/03/30/weve-published-the-check-before-you-start-pattern/) |
| RVO eLoket, 5 particulieren | Allen konden verzenden; sterretjes verwarden, bevestiging van opslaan ontbrak, na wijzigen wilde men terug naar de controlepagina | [gebruikersonderzoeken.nl](https://gebruikersonderzoeken.nl/docs/onderzoek-bekijken/formulieren/rvo-eloket-uitgebreide-aanvraag/) |
| Den Haag, vergunningaanvraag (aantal deelnemers niet vermeld) | Allen die de startpagina zagen lazen "Dit heeft u nodig"; allen zeiden te stoppen bij een waarschuwing die het gevolg noemt (leges kwijt) | [gebruikersonderzoeken.nl](https://gebruikersonderzoeken.nl/docs/onderzoek-bekijken/formulieren/den-haag-vergunningsaanvraag-ondernemers/) |

## Principes

1. **Begin met één ding per pagina: één mededeling, beslissing of vraag.** [Service Manual](https://www.gov.uk/service-manual/design/form-structure)
   - A: elke keuze die het niveau bepaalt is een eigen scherm. J: één eis met bron en citaat per beslisscherm.
   - K: juist níét; dezelfde bron staat samenvoegen toe als onderzoek dat uitwijst, met als voorbeeld interne gebruikers die snel herhalen en wisselen. Ons voorstel (nog te testen): wachtrij en detail op één scherm.
2. **Stel een vraag alleen als je weet waarom, zeg dat waarom, en vraag niets twee keer.** [Question pages](https://design-system.service.gov.uk/patterns/question-pages/), [NL](https://nldesignsystem.nl/richtlijnen/formulieren/vragen/leg-uit-waarom/)
   - A: onder elke vraag één zin "dit bepaalt …". J en K: wat A invulde staat er al; nooit opnieuw typen.
3. **Laat "weet ik niet" kiezen als dat een geldig antwoord is.** [Question pages](https://design-system.service.gov.uk/patterns/question-pages/)
   - A: de regels nemen dan zichtbaar de voorzichtige kant. J: ziet die vragen als aandachtspunt. K: ziet dat een wijziging op onzekerheid rust.
4. **Zeg vroeg wat een afknapper is en wat je nodig hebt.** [Check suitability](https://design-system.service.gov.uk/patterns/check-a-service-is-suitable/), [Fail them faster](https://gds.blog.gov.uk/2015/07/21/fail-them-faster/)
   - A: "dit hulpmiddel past niet bij uw inkoop" vóór vraag 1, niet bij het sjabloon. J en K: wat niet beoordeeld kan worden, komt niet in hun lijst.
5. **Voorkom de fout, en controleer pas als iemand verdergaat.** [Validation](https://design-system.service.gov.uk/patterns/validation/). NL staat ook controle bij het verlaten van een veld toe ([NL](https://nldesignsystem.nl/richtlijnen/formulieren/foutmeldingen/controleren/)).
   - A: ruime invoer accepteren, niets rood tijdens het typen. J en K: de verplichte reden pas controleren bij "voorstellen" of "afwijzen".
6. **Een foutmelding zegt wat er mis is en hoe je het oplost, in de woorden van de vraag.** [Error message](https://design-system.service.gov.uk/components/error-message/)
   - A: "Vul in hoeveel gebruikers het systeem krijgt", niet "Veld verplicht". J en K: "Schrijf op waarom u deze eis weghaalt".
7. **Terug en wijzigen kost niets: antwoorden blijven staan en je komt terug waar je was.** [Check answers](https://design-system.service.gov.uk/patterns/check-answers/)
   - A: "Wijzig" vanuit het overzicht keert terug naar het overzicht, tenzij er nieuwe vragen ontstaan. J en K: na een besluit terug op dezelfde plek in de lijst.
8. **Maak duidelijk hoe een besluit tot stand kwam en hoe je het betwist.** [Service Manual](https://www.gov.uk/service-manual/design/introduction-designing-government-services) (noemt ook algoritmes en kunnen overrulen)
   - A: bij het niveau staat welke antwoorden het bepaalden. J: kan een eis met reden toevoegen of weghalen. K: ziet regel, bron en reden naast elkaar.
9. **Markeer de uitzondering, niet het normale.** [Task list](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/), [NL verplichte velden](https://nldesignsystem.nl/richtlijnen/formulieren/voorkom-fouten/verplichte-velden/)
   - A: "Klaar" is gewone tekst, alleen wat openstaat krijgt een label; "(niet verplicht)" in plaats van sterretjes. J en K: alleen afwijkingen van de standaardset krijgen kleur.
10. **Schrijf kort en saai; los uitleg liever op in het scherm.** [Writing for interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces)
    - A: geen jargon zonder uitleg. J en K: ook vakmensen willen gewone taal, volgens dezelfde pagina.

## Opgemeten maten

Headless Chrome, 1280 en 390 px; "DS" = voorbeeldpagina van het GOV.UK Design System. Waarde zonder tweede getal geldt voor beide breedtes.

| Onderdeel | Waarde (1280 → 390) | Waar gemeten |
|---|---|---|
| Inhoud / tekstkolom / zijmarge | 960 / 630 (twee derde), 74 tekens per regel → 360; marge 15 px | DS, gov.uk/renew-adult-passport |
| Broodtekst | 19/25 px, gewicht 400, `#0b0c0c` op wit (19,6:1) | DS, live diensten |
| Vraag als paginakop | 36/40 → 27/30, 700; live "Where do you live?" 48/50 → 32/35 | DS; registertovote.service.gov.uk |
| Kop boven de vraag (naam van de dienst) | 24/30 → 21/25, 400, `#484949` (9,0:1) | gov.uk/check-uk-visa/y |
| Hulptekst | 19/25, `#484949`, 15 px tot het veld | DS, live |
| Terug-link | 16/20, bovenaan, 15 px marge | DS |
| Hoofdknop | 38 px hoog, 19/19, wit op `#0f7a52` (5,35:1), radius 0, schaduw `0 2px 0 #083d29`; op 390 volle breedte; 32 px eronder | DS, gov.uk |
| Startknop | 24 px/700, 43 hoog → 21 px, 40 hoog, volle breedte; ongeveer 150 woorden erboven | gov.uk/register-to-vote |
| Tekstveld | 40 px hoog, 19/25, rand 2 px `#0b0c0c`, radius 0, padding 5 px; breedte past bij het antwoord (dag: 52 px) | DS |
| Keuzerondje | rondje 40 px, rand 2 px, stip 20 px; raakvlak 44 px | DS, live |
| Focus op link | vlak `#ffdd00`, schaduw `0 -2px #ffdd00, 0 4px #0b0c0c` | DS (knop niet gemeten) |
| Focus op keuzelijst | outline 3 px `#ffdd00` en inset 2 px donker | gov.uk |
| Foutsamenvatting | rand 5 px `#ca3535`, padding 20 → 15, kop 24/30 → 21/25, links 19 px/700 rood (5,2:1), 50 px eronder | DS |
| Fout bij de vraag | streep links 5 px rood, 15 px inspringing; melding 19 px/700; veld rand 2 px rood | DS |
| Takenlijstrij | 47 px, lijn 1 px boven en onder, 10 px padding, hele rij klikbaar | DS |
| Statuslabel | 19/25, 30 hoog, `#0f385c` op `#d2e2f1` (9,1:1), padding 2/8/3, radius 1; "Completed" zonder vlak | DS |
| Controleregel | sleutel (700) · waarde · "Change"; kolommen 209 en 295 px, lijn onder, 10 px padding, 46 hoog; op 390 gestapeld (111) | DS |
| Bevestigingsvlak | `#0f7a52`, wit, padding 35 → 15, titel 48/50 → 32/35, nummer 36/40 → 27/30 | DS |
| Linkkleur | `#1a65a6` (6,1:1), onderstreept | DS |
| Overgangen en radius | geen: 0 s; hoeken vierkant | DS (vraag, takenlijst, labels) |
| NL-documentatiesite | tekst Source Sans Pro 19,2/28,8, kolom 552 px (53 tekens); kop Fira Sans 38,4/48 | nldesignsystem.nl |

NL Design System heeft geen vaste uitstraling: elke organisatie legt er een eigen thema op. De richtlijnen voor formulieren staan op "beta".

## Patronen

### Een lange taak opdelen
- **Startpagina.** *Wat:* wat de dienst doet, voor wie, hoe lang, wat je bij de hand moet hebben, één startknop, hervatten. *Wanneer:* vóór elke dienst; geen lange lijst voorwaarden ([Start](https://design-system.service.gov.uk/patterns/start-using-a-service/)). Noem vooral wat je kan blokkeren; [DWP](https://dwpdigital.blog.gov.uk/2014/07/24/improving-to-the-carers-allowance-guide/) zag na een eenvoudiger startpunt 22% meer online aanvragen.
  *Bij ons:* "Eisen voor uw inkoop": geschatte tijd (eerst meten), "Dit heeft u nodig", wat u krijgt, wie daarna keurt, knop "Beginnen".
- **Takenlijst.** *Wat:* alle taken met status, gegroepeerd, bij begin en bij elke terugkeer. *Wanneer:* alleen als mensen niet in één keer klaar zijn of zelf de volgorde willen kiezen; eerst versimpelen ([pattern](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/), [component](https://design-system.service.gov.uk/components/task-list/)). Let op: de versie van 2023 is volgens GOV.UK zelf nog niet met gebruikers getest.
  *Bij ons:* de hoofdweg (beschrijven → niveau → controleren → versturen) ligt vast; daarvoor raadt GOV.UK de takenlijst af: gewone vraagpagina's, opslaan en hervatten, de stappen genoemd op de startpagina. Alleen bij de open plekken kan een takenlijst passen, als die in willekeurige volgorde en over meer sessies in te vullen zijn (statussen "Nog niet klaar" en "Klaar"). "Bij de jurist" en "Bij het Kantoor" zijn geen taken van A: die horen op de status- of bevestigingspagina (hun [blog](https://designnotes.blog.gov.uk/2017/04/04/weve-published-the-task-list-pattern/) zegt: toon ook de stappen buiten het systeem).
- **Voortgang.** *Wat:* eerst zonder testen; zo nodig alleen "Vraag 2 van 6" als tekst, geen klikbare balk ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/#using-progress-indicators), [NL](https://nldesignsystem.nl/richtlijnen/formulieren/meerdere-stappen/voortgang-tonen/): ook in de paginatitel).
  *Bij ons:* tekst boven de vraag; geen totaal noemen als antwoorden het aantal veranderen.

### Laten zien waarom iets zo is
- *Wat:* de reden bij de vraag, extra uitleg uitklapbaar. *Wanneer:* [uitklappen](https://design-system.service.gov.uk/components/details/) alleen voor wat weinigen nodig hebben; sommige mensen klikken het niet aan.
  *Bij ons:* de ene reden ("SEAL-3 omdat u persoonsgegevens van burgers noemde") en de bronnaam staan open; alleen het volledige citaat en de rekenstappen zitten één klik diep.

### Laten goedkeuren of afwijzen
Een patroon voor goedkeuren of afwijzen zat **niet** in de gelezen bronnen. Dit zijn onderdelen die we zelf samenstellen (afgeleid):
- [Controlepagina](https://design-system.service.gov.uk/patterns/check-answers/) met "Wijzig" per regel; bij veel dingen van dezelfde soort een samenvattingskaart; bij een grote taak per onderdeel, zeker als verschillende mensen delen invullen.
- De knop noemt de daad ([Button](https://design-system.service.gov.uk/components/button/)): "Verstuur naar de jurist", "Keur wijziging goed". Eén hoofdknop per scherm; geen uitgeschakelde knoppen.
- Rode knop alleen voor iets onomkeerbaars, met een bevestigingsstap. Afwijzen met reden is herstelbaar, dus geen rode knop.
  *Bij ons voor K:* links de wachtrij als tabel met status, rechts de wijziging als "was / wordt", reden, bron, dan "Goedkeuren" of "Afwijzen" (met reden), en daarna vanzelf de volgende.

### Fouten en onzekerheid tonen
- **Foutsamenvatting.** *Wat:* bovenaan "Er is een probleem", per fout een link naar het veld, dezelfde tekst bij het veld, focus naar de samenvatting, "Fout: " in de paginatitel. *Wanneer:* altijd, ook bij één fout ([component](https://design-system.service.gov.uk/components/error-summary/), [NL](https://nldesignsystem.nl/richtlijnen/formulieren/foutmeldingen/samenvatting/)).
  *Bij ons:* zo ook bij het versturen met lege open plekken.
- **Geen fout maar een grens.** Niet bevoegd, niet geschikt of storing is geen rode veldmelding maar een eigen pagina met wat je nu kunt doen ([Error message](https://design-system.service.gov.uk/components/error-message/)).
  *Bij ons:* "Voor deze inkoop vinden we geen passende eisen. Neem contact op met uw jurist."
- **Onzekerheid.** "Weet ik niet" als antwoord; een [waarschuwing](https://design-system.service.gov.uk/components/warning-text/) alleen voor iets belangrijks, met het gevolg erbij. *Bij ons:* "Eis 7 heeft nog geen citaat. Zonder citaat blijft de plek leeg in het contract." Niet blokkeren als dat juridisch niet hoeft.
- **Opslaan.** Zeg dat het gelukt is en keer terug op de laatste plek (RVO). Knop "Opslaan en verder" als er echt wordt opgeslagen.

### Een eindresultaat tonen
- *Wat:* [bevestigingspagina](https://design-system.service.gov.uk/patterns/confirmation-pages/) met kenmerk, wat er nu gebeurt en wanneer, contact, bewaarmogelijkheid (PDF); ze moet later terug te openen zijn ([1,4% en 2,5% van de bezoekers kwam erop binnen](https://designnotes.blog.gov.uk/2015/12/10/do-users-return-to-your-service-after-finishing/)). NL vraagt hetzelfde ([NL](https://nldesignsystem.nl/richtlijnen/formulieren/bevestigingspagina/)); bij RVO wist men zonder die uitleg niet wat er volgde.
  *Bij ons:* na versturen "Ingediend, kenmerk …, uw jurist kijkt nu; u hoort het per …". Het printbare sjabloon is een eigen scherm met status "concept" of "goedgekeurd" en een vaste link.

## Wat we niet overnemen

- **Kroon, blauwe kopbalk, GDS Transport:** merk van de Britse overheid.
- **Eén ding per pagina voor K en voor lijsten van 17 tot 21 eisen:** doorklikken kost dan alleen tijd; alleen A bij de eerste invoer en elk echt besluit krijgt een eigen pagina.
- **Het grote groene bevestigingsvlak** zolang er nog gekeurd moet worden: dat leest als "klaar en goed". GOV.UK noemt zelf als [open vraag](https://design-system.service.gov.uk/patterns/confirmation-pages/) hoe je bevestigt wat deel is van een grotere taak.
- **Takenlijst als antwoordenoverzicht** (raadt GOV.UK zelf af) en **veel statussen** (hoe meer, hoe slechter te onthouden).
- **Cookiebalk** van de live diensten: duwt op 390 px de vraag ongeveer een half scherm omlaag.
- **Onze huidige donkere hoofdknop en pillen** passen niet in dit scherm; dit is bewust het vierkante, hoge-contrast alternatief. Donkere modus is niet gemeten en dus niet in het startpakket.

## Startpakket

Lettertype: **Source Sans 3** (vrij, al in `sites/wizard/lettertypen/`) in plaats van GDS Transport. De kleuren en maten zijn gemeten; `--tekst: 20px` is een **schatting**, omdat Source Sans 3 kleiner oogt dan het origineel. Het blok geldt alleen binnen `.stap-voor-stap`, voor een eigen scherm dat `systeem/ui/thema.css` niet laadt (dat gebruikt deels dezelfde namen en heeft een donkere modus).

```css
.stap-voor-stap{
  --font:"Source Sans 3",system-ui,sans-serif;
  --ink:#0b0c0c; --muted:#484949; --bg:#fff; --vlak:#f4f8fb; --lijn:#cecece;
  --link:#1a65a6; --link-hover:#0f385c;
  --knop-vlak:#0f7a52; --knop-schaduw:#083d29; --knopink:#fff;
  --fout:#ca3535; --focus:#ffdd00;
  --label-ink:#0f385c; --label-vlak:#d2e2f1;
  --tekst:20px; --regel:1.32;          /* origineel 19/25 */
  --klein:16px; --kop-m:24px; --kop-l:36px; --kop-xl:48px;
  --s1:5px; --s2:10px; --s3:15px; --s4:20px; --s5:25px; --s6:30px; --s7:40px; --s8:50px; --s9:60px;
  --pagina:960px; --kolom:630px; --marge:15px;
  --veld:40px; --knop-hoog:38px; --keuze:40px; --raakvlak:44px;
  --rand:2px; --foutrand:5px; --radius:0px;
  --focus-link:0 -2px var(--focus),0 4px var(--ink);
}
@media (max-width:640px){.stap-voor-stap{--kop-m:21px;--kop-l:27px;--kop-xl:32px;
  --s4:15px;--s5:15px;--s6:20px;--s7:25px;--s8:30px;--s9:40px}}
```

## Bronnen (gelezen 10 december 2026)

- **GOV.UK Design System** (`design-system.service.gov.uk`): patronen question-pages, complete-multiple-tasks, check-answers, validation, start-using-a-service, confirmation-pages, check-a-service-is-suitable; componenten task-list, error-summary, error-message, details, warning-text, button, radios; stijlen type-scale, spacing, layout, colour.
- **Service Manual** (`gov.uk/service-manual`): design/form-structure, design/introduction-designing-government-services, design/writing-for-user-interfaces, measuring-success/measuring-completion-rate, service-standard/point-4.
- **NL Design System** (`nldesignsystem.nl/richtlijnen/formulieren/`): meerdere-stappen (+voortgang-tonen, samenvatting), voorkom-fouten (+verplichte-velden, keur-niet-te-snel-af), foutmeldingen (+samenvatting, controleren, duidelijk), vragen (+leg-uit-waarom, voorkom-dubbel-werk), bevestigingspagina, status.
- **Blogs en onderzoek:** de links in de tekst, plus designnotes "One thing per page" (2015) en "iterate the task list pattern" (2023).
- **Opgemeten:** gov.uk/renew-adult-passport, gov.uk/register-to-vote, registertovote.service.gov.uk/country-of-residence, gov.uk/check-uk-visa/y, voorbeeldpagina's van het Design System (vraag, takenlijst, controle, foutsamenvatting, foutveld, bevestiging, labels), nldesignsystem.nl (foutsamenvatting). Niets ingevuld of verzonden.
- **Niet gevonden of leeg** (geen blokkades): vijf geraden of verouderde adressen (twee Service Manual, één designnotes, twee NL) en de bijna lege overzichtspagina `/voorbeelden/` van NL.
