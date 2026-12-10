# Document eerst: het contract is het scherm

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Ontwerponderzoek van 10 december 2026 naar Notion, Google Docs, Juro, Ironclad en PandaDoc.
Vraag: hoe ziet het eruit als het contract zelf het scherm is, je per clausule ziet waarom die er staat, haar met een reden weghaalt of toevoegt, en een jurist in de kantlijn goedkeurt?

Herkomst: **gemeten** (berekende stijl in headless Chrome), **hulppagina** (in woorden beschreven door de maker), **afgeleid** (onze conclusie of schatting). Alle vijf editors zitten achter een inlog: kantlijnopmerkingen, suggesties, zijpaneel en goedkeurknoppen zijn **niet opgemeten**.

## Het antwoord in één beeld (afgeleid)

```
┌ Hosting zaaksysteem · SEAL-3 · concept 4 · 3 wijzigingen wachten op het Kantoor     [Afdrukken] ┐
├ inhoud ──┬─ het contract (720px) ───────────────────────┬─ kantlijn (320px) ───────────────────┤
│ 1 Data ● │ 7.1  De leverancier herstelt binnen          │ 7.1 Voorstel uit bron                 │
│ 2 Beheer │      [ 4 uur ▾ ] na een storing.        (i)  │ "…binnen vier uur…" · document X      │
│ 3 Exit ● │                                              │ [Akkoord] [Andere waarde]             │
│          │ 7.2  ~~De leverancier meldt …~~  weggehaald  │ Jurist org · "Staat al in de VWO."    │
│          │                                              │ Wacht op Kantoor [Akkoord] [Afwijzen] │
│          │ 7.3  De data staat in de EER.     toegevoegd │ Jurist org · reden …                  │
└──────────┴──────────────────────────────────────────────┴───────────────────────────────────────┘
(i) opent in dezelfde kantlijn: Waarom staat dit hier · regel · bron met citaat · wat u verliest zonder
```

## Principes

1. **Elke clausule is een zelfstandig blok met eigen eigenschappen.** Bron: https://www.notion.com/blog/data-model-behind-notion
   Voor ons: tekst, bron, regel, reden en status hangen aan de eis. Weghalen verandert de status; blok en geschiedenis blijven bestaan (afgeleid).
2. **Witruimte volgt uit de buren: wat bij elkaar hoort, staat dichter.** Bron: https://www.notion.com/blog/updating-the-design-of-notion-pages
   Alle rollen: leden van één artikel staan strak, tussen artikelen komt lucht; geen kaartjes om elke eis.
3. **Details openen naast de tekst, en de tekst blijft zichtbaar en bedienbaar.** Bron: https://www.notion.com/releases/2022-07-20
   Ambtenaar: "waarom" opent rechts, nooit als nieuwe pagina. Jurist: klik de volgende eis en het paneel wisselt mee.
4. **Een voorstel verandert niets tot iemand het aanneemt.** Bron: https://support.google.com/docs/answer/6033474
   Jurist van de organisatie: toevoegen en weghalen zijn voorstellen in de tekst, doorgestreept of gekleurd, tot het Kantoor beslist.
5. **Opmerkingen staan naast hun plek en zijn ook als lijst te openen en te filteren.** Bron: https://www.notion.com/help/comments-mentions-and-reminders
   Kantoor: kantlijn bij lezen, lijst "open" bij afwerken. Afgehandeld verdwijnt uit beeld en is terug te halen.
6. **De vaste standaard staat per clausule vast, en afwijken is zichtbaar anders.** Bron: https://support.ironcladapp.com/en-us/articles/18170794-create-ironclad-ai-playbooks-in-workflow-designer
   Kantoor: ziet alleen wat van de vaste set afwijkt. Ambtenaar: ongewijzigde eisen hebben geen enkel label.
7. **Verplicht weglaten en verboden opnemen vragen allebei om een uitzondering.** Bron: zelfde artikel (hulppagina: aanwezigheidsregel per clausule).
   Jurist: een eis uit de vaste set weghalen heet "uitzondering aanvragen", met verplichte reden.
8. **Een akkoord vervalt alleen als de goedgekeurde tekst zelf verandert.** Bron: https://support.ironcladapp.com/en-us/articles/18171271-ironclad-ai-playbooks-faqs
   Kantoor: nooit twee keer hetzelfde beoordelen. Ambtenaar: ziet vóór een wijziging "hierdoor vervalt het akkoord op 7.2".
9. **Wat niet bewerkt mag worden zit vast, de invulvelden erin blijven open.** Bron: https://support.pandadoc.com/en/articles/9714578-restrict-editing-of-content-blocks-new-experience
   Ambtenaar: vult alleen de open plekken. Clausuletekst wijzigen is werk voor een jurist.
10. **Een suggestie toont de wijziging zelf, opgemaakt zoals het document.** Bron: https://intercom.help/juro/en/articles/5653051-collaborating-on-contracts-commenting-suggesting
    Alle rollen: toegevoegd is onderstreept, weg is doorgestreept, vervangen toont oud en nieuw; geen apart wijzigingsoverzicht nodig om het te begrijpen.
11. **Vergelijk voor en na, dan pas vervangen.** Bron: https://www.notion.com/blog/the-design-thinking-behind-notion-ai
    Ambtenaar: een voorstel van het taalmodel staat naast de lege plek met citaat; invullen is een aparte klik.
12. **Het juiste gereedschap verschijnt bij de plek waar je bent.** Bron: zelfde artikel.
    Ambtenaar: geen werkbalk. Wijs een eis aan en er verschijnen "Waarom", "Opmerking" en (voor juristen) "Weghalen".

## Opgemeten maten

Gemeten op 10 dec 2026 op 1280×900 en 390×844. Contrast zelf berekend.

| Onderdeel | Waarde | Waar gemeten |
|---|---|---|
| Documentraster | 280 / **720** / 280px | notion.notion.site/master-subscription-agreement |
| Broodtekst | 16/24px, 400, #2c2c2b op wit (13,98:1) | idem; systeemlettertype (`ui-sans-serif`) |
| Documenttitel | 40/48px, 700 | idem |
| Tussenkop | 24/31,2px, 600 | idem |
| Alinea van één regel | blok 40px hoog; dus ±16px lucht (afgeleid) | idem, binnen een toelichtingsblok |
| Toelichtingsblok | vlak #f9f8f7, geen zichtbare rand, hoek 10px, binnenruimte 12px | idem |
| Scheidingslijn | 1px, rgb(28 19 1/.11) | idem |
| Link in tekst | inktkleur op 70% (5,31:1), onderstreping .8px op 40% | idem |
| Bovenbalk | 44px; kruimelpad 14px in knop van 24px, hoek 6px | idem |
| Pictogramknop | 28px hoog, hoek 6px, achtergrond .1s ease-in-out | idem |
| Hoofdknop | 32px, hoek 6px, gewicht 500, #2c2c2b met #f0efed | idem |
| Schaduw | geen op knoppen, kaders en tekstblokken in het document | idem |
| Zoekveld | 46px hoog; bij Juro 63px, hoek 10px | support.google.com en intercom.help/juro |
| Inhoudsstreepjes | smalle streepjes rechts, ±14px uit elkaar | idem (geschat van schermfoto) |
| Telefoon (iPhone-herkenning) | tekstkolom 354px, marge 18px, 16/22px | idem, 390px |
| Smal venster met bureaubladherkenning | marges blijven 96px, kolom 198px, titel breekt in het woord | idem, 390px |
| Artikelkolom hulp | 804px; 16/24px; H1 42/48 (390: 26/32, marge 24px) | notion.com/help/suggested-edits |
| Zachte tekst | zwart op 54% (4,59:1) | idem, kruimelpad |
| Noot in kader | 14/20px, #31302e op #f6f5f4 (12,11:1) | idem |
| Artikelkolom | 702px; 16/24; H1 32/40; H2 24/32 met 32px erboven | support.google.com/docs/answer/6033474 |
| Uitklaprij | 53px (14px boven en onder), lijn #e1e3e1, kop #0b57d0 (6,39:1) | idem |
| Artikelkolom | 640px; 16/24; H1 32/40; H2 20/26 (390: 350px, marge 20px) | intercom.help/juro, "Handling approvals" |
| Tabel op telefoon | blijft 638px breed in een venster van 390px | idem |
| Pagina van een document | A4 = 794×1123px bij 96dpi, marge 2,5cm ≈ 94px | afgeleid (CSS-eenheden), niet gemeten |

Productpagina's van Juro en Ironclad zijn ook geopend; dat is reclame-opmaak (koppen van 60 tot 72px) en geen editor, dus niet overgenomen. Donkere weergave is niet gemeten.

## Patronen

### Een lange taak opdelen
- **Inhoudsrail** (Notion: streepjes naast het document). Voor ons: links de artikelen, met een stip bij artikelen waar nog iets moet gebeuren, en bovenaan "5 open plekken · volgende".
- **Levensloop als vaste stappen** (PandaDoc: goedkeuring is een stap vóór verzenden; Juro: versiekaartjes "Draft, Sent, To review", gezien op de productpagina).
  Voor ons: Invullen → Jurist → Kantoor → Sjabloon, als één regel boven het document; de naam van wie aan zet is staat erbij.
- **Sorteren op wat aandacht vraagt** (Ironclad: te beoordelen, niet gevonden, acceptabel, gevonden). Wachtrij van het Kantoor: uitzonderingen op verplichte eisen eerst, dan eigen toevoegingen, dan ingevulde waarden.

### Laten zien waarom iets er staat
- **Notitie voor interne lezers bij een standaardpositie** (Ironclad). Voor ons in de kantlijn, vier vaste regels: *Waarom* (regel in gewone taal), *Bron* (titel en vindplaats), *Citaat* (letterlijk), *Zonder deze eis* (afgeleid veld).
- **Standaard dicht.** Notion kent een kantlijn "volledig" en "minimaal" (alleen pictogrammen). Ambtenaar start minimaal: alleen een (i). Juristen starten volledig.
- **Voorstel met uitleg** (Ironclad: per voorgestelde wijziging wat, waarom en welk probleem het oplost). Zo ook bij elke ingevulde waarde.

### Weghalen en toevoegen
- **Uitzondering aanvragen** (Ironclad: kies beoordelaar, typ toelichting, status zichtbaar). Voor ons: "Weghalen" klapt onder de clausule een reden-veld open (verplicht). De tekst wordt doorgestreept en blijft staan; "Ongedaan maken" ernaast.
- **Clausulebibliotheek met voorkeur en terugvaloptie** (Ironclad). Toevoegen met "+" tussen twee clausules: zoek in de vaste set, kies, geef reden. Zelf schrijven is de laatste optie en krijgt het label "niet uit de bibliotheek".
- **Wat het Kantoor aan de bibliotheek wijzigt, geldt voor nieuwe documenten** (Ironclad: alleen voor workflows na publicatie). Toon in elk contract de versie van de eisenset.

### Goedkeuren en afwijzen
- **Knoppen bij de plek** (Juro: klik een suggestie en er opent een venstertje naast de tekst met antwoorden, accepteren, afwijzen). Kantoor beslist in de kantlijn zonder het document te verlaten.
- **Afwijzen gaat terug naar de maker** (Juro, PandaDoc). PandaDoc en Google Drive bieden daarbij een optionele notitie. Bij ons is de reden bij afwijzen verplicht.
- **Alles zien met of zonder wijzigingen** vóór "alles accepteren" (Google Docs). Voor ons een schakelaar boven het document: *Met wijzigingen* · *Na akkoord* · *Vaste set*.
- **Alleen het verschil sinds de vorige keer** (Google Drive: sinds start, sinds uw akkoord, sinds u keek). Kantoor opent een teruggestuurd contract en ziet alleen wat nieuw is.
- **Een groep als beoordelaar** (Ironclad raadt dit aan, PandaDoc kent goedkeuringsgroepen). "Kantoor" is een wachtrij, niet één persoon; het besluit draagt wel een naam en tijd (PandaDoc bewaart wie en wanneer).
- **Intern en extern gescheiden** (Juro: twee tabbladen). Redenen en opmerkingen komen nooit in het sjabloon voor de leverancier.

### Fouten en onzekerheid
- **Statuspil op de clausule plus balk boven het document** met wat er mis is, aangepast aan wat u zelf mag doen (Ironclad). Voor ons: balk "2 waarden staan niet letterlijk in het citaat", met spring-knop.
- **Niet gevonden is een eigen toestand** (Ironclad: "niet gedetecteerd"). Een lege plek toont "geen waarde in de bronnen: vul zelf in", nooit een gok.
- **Blokkeren waar het telt** (Ironclad: open clausule-akkoorden houden de volgende stap tegen; PandaDoc: alle suggesties afgehandeld vóór verzenden). Het sjabloon krijgt "CONCEPT" zolang er iets openstaat; afdrukken mag wel (afgeleid).
- **Onzekerheid in woorden bij de waarde**: "staat in citaat" of "controleer: niet letterlijk in citaat"; het percentage staat in de kantlijn.

### Het eindresultaat tonen
- **Vastzetten bij beoordeling** (Google Drive: bestand op slot, goedgekeurde versies in de geschiedenis). Na akkoord is het contract alleen-lezen; wijzigen maakt een nieuwe versie.
- **Zelfde scherm, kantlijn weg.** Het sjabloon is het document zonder markeringen, in A4-opmaak. Een bijlage "Verantwoording" somt per eis bron, reden en akkoord op, voor het eigen dossier.

### Telefoon
- Kantlijn wordt een paneel van onderaf; de markering in de tekst blijft. Inhoudsrail wordt een keuzelijst bovenaan. Marge 18 tot 20px (gemeten bij Notion en Juro).

## Wat we niet overnemen

- **Vrij typen in het contract** (Google Docs, Notion-suggestiemodus). Onze waarde zit in vaste eisen met bron; losse tekstwijzigingen breken die band.
- **Suggesties zonder reden.** Google laat de toelichting aan de gebruiker; bij ons is de reden verplicht bij weghalen, toevoegen en afwijzen.
- **Knoppen die alleen bij hover verschijnen** (Notion: ✔ en ✗ bij aanwijzen). Onvindbaar met toetsenbord en op telefoon; bij open besluiten staan ze er altijd.
- **Alleen kleur per auteur.** Wij schrijven "toegevoegd", "weggehaald" en de rol erbij; doorstrepen en onderstrepen werken ook zwart-wit.
- **"Alles accepteren" voor het Kantoor.** Uitzonderingen op verplichte eisen vragen per stuk een besluit.
- **Alles versleepbaar en elk blok omvormbaar** (Notion). Volgorde en nummering van een contract liggen vast.
- **Suggesties uit in het zijpaneel** (Notion kan niet suggereren in de peek-weergave): bij ons werkt elk besluit ook in het paneel.
- **Een AI die zelf contractpunten beoordeelt** (Ironclad, Juro). Bij ons kiezen vaste regels de eisen; het model stelt alleen waarden met citaat voor.
- **Notions weergave in een smal venster**: marges moeten op breedte reageren, niet op welk apparaat de browser zegt te zijn.

## Startpakket

Lettertype: Source Sans 3 (staat in `sites/wizard/lettertypen/`, vrije licentie) in plaats van Notions systeemlettertype en NotionInter; er is niets van hun merk, iconen of teksten overgenomen. Source Sans 3 oogt kleiner, dus broodtekst 17px (afgeleid, controleer op het scherm).

```css
:root{
  --font:"Source Sans 3",system-ui,sans-serif;
  /* gemeten: notion.site */
  --ink:#2c2c2b; --bg:#ffffff; --vlak:#f9f8f7; --primink:#f0efed;
  --lijn:rgb(28 19 1/.11); --onderstreep:rgb(55 53 47/.4);
  --kolom:720px; --balk:44px; --r-knop:6px; --r-blok:10px; --knop:32px; --knop-icoon:28px; --knop-klein:24px;
  --titel:700 40px/48px var(--font); --kop:600 24px/31px var(--font);
  --blok-pad:12px; --t-hover:.1s ease-in-out;
  --alinea-lucht:16px;  /* afgeleid uit een blokhoogte van 40px */
  /* gemeten: notion.com/help */
  --zacht:rgb(0 0 0/.54);
  /* aangepast voor Source Sans 3 (gemeten bij Notion: 16/24) */
  --tekst:400 17px/26px var(--font); --klein:400 14px/20px var(--font);
  /* eigen keuze; kleuren komen uit systeem/ui/thema.css, contrast op wit */
  --kantlijn:320px; --rail:200px;
  --toegevoegd:#016b1d;   /* 6,73:1, onderstreept */
  --weggehaald:#a23544;   /* 6,71:1, doorgestreept */
  --wacht:#825503;        /* 6,46:1 */
  --accent:#016a71;       /* 6,36:1 */
  --open-plek:rgb(197 131 0/.14);  /* inkt erop 12,09:1 */
}
.document{max-width:var(--kolom);font:var(--tekst);color:var(--ink)}
.eis + .eis{margin-top:var(--alinea-lucht)}
.eis ins{color:var(--toegevoegd);text-decoration:underline}
.eis del{color:var(--weggehaald);text-decoration:line-through}
@media (max-width:900px){ .document{padding:0 18px} .kantlijn{position:fixed;inset:auto 0 0 0;max-height:70vh} }
@media print{ .kantlijn,.rail,.balk{display:none} ins{color:inherit;text-decoration:none} del{display:none} }
```

De afdrukregel hierboven is alleen voor een definitief sjabloon: een concept met open wijzigingen drukt de markeringen mee af.

## Bronnen

Alle gelezen en gemeten op 10 december 2026.

- Notion: [blokmodel](https://www.notion.com/blog/data-model-behind-notion) · [pagina-opmaak](https://www.notion.com/blog/updating-the-design-of-notion-pages) · [ontwerp van Notion AI](https://www.notion.com/blog/the-design-thinking-behind-notion-ai) · [blokken](https://www.notion.com/help/what-is-a-block) · [suggesties](https://www.notion.com/help/suggested-edits) · [opmerkingen](https://www.notion.com/help/comments-mentions-and-reminders) · [zijpaneel](https://www.notion.com/releases/2022-07-20)
- Google: [suggesties](https://support.google.com/docs/answer/6033474) · [opmerkingen](https://support.google.com/docs/answer/65129) · [goedkeuringen](https://support.google.com/drive/answer/9387535)
- Juro: [opmerken en suggereren](https://intercom.help/juro/en/articles/5653051-collaborating-on-contracts-commenting-suggesting) · [goedkeuren](https://intercom.help/juro/en/articles/5653139-handling-approvals)
- Ironclad: [playbook maken](https://support.ironcladapp.com/en-us/articles/18170794-create-ironclad-ai-playbooks-in-workflow-designer) · [overzicht](https://support.ironcladapp.com/en-us/articles/18171266-ironclad-ai-playbooks-overview) · [vragen](https://support.ironcladapp.com/en-us/articles/18171271-ironclad-ai-playbooks-faqs) · [gebruik](https://support.ironcladapp.com/en-us/articles/18171323-use-playbooks-in-workflows-and-contract-reviews) · [clausulebibliotheek](https://ironcladapp.com/journal/contracts/clause-library)
- PandaDoc: [blokken vastzetten](https://support.pandadoc.com/en/articles/9714578-restrict-editing-of-content-blocks-new-experience) · [goedkeuringsstroom](https://support.pandadoc.com/en/articles/14809559-approval-workflow-new-experience) · [suggesties](https://support.pandadoc.com/en/articles/9714806-suggesting-edits-in-draft-documents)
- Gemeten: https://notion.notion.site/master-subscription-agreement · https://notion.notion.site/msa-faq · https://www.notion.com/help/suggested-edits · https://support.google.com/docs/answer/6033474 · https://intercom.help/juro/en/articles/5653139-handling-approvals · https://juro.com/negotiation (doorgestuurd naar /negotiate) · https://ironcladapp.com/product/workflow-designer (doorgestuurd naar /product/create-contracts)
- Niet gelezen: https://www.pandadoc.com/workflow-approval-software/ (geblokkeerd, 429; overgeslagen) · Juro-artikelen 11376342 (playbook) en 13925221 (AI-goedkeuring) (niet gevonden).
- Niet gemeten: toen ik de Notion-pagina vaker laadde voor extra metingen aan blokafstanden, bleef zij op een laadicoon staan (mogelijk afgeremd); daarna niet meer geprobeerd.
