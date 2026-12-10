# Linear en GitHub Primer: een werkbank om voorstellen te beoordelen

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Gelezen en opgemeten op 10 december 2026. Vraag: hoe laat je een jurist (van de organisatie of van het centrale Kantoor)
snel en zeker een wachtrij voorstellen beoordelen, met toetsenbord, duidelijke status en een spoor van wie wat besloot?

**Wat wij nu hebben.** De ambtenaar haalt een eis weg of voegt er een toe, met keuze en toelichting (`sites/wizard/js/kantoor.js`,
status "bij het Kantoor"); een toegevoegde eis blokkeert downloaden tot zij is goedgekeurd. De jurist beslist in Wetwacht
(`goedgekeurd` of `afgekeurd`, met actie, naam, rol en reden; logboek met hashketen), nu alleen via de opdrachtregel.
Alles hieronder over een Kantoorscherm is dus een **voorstel**.

## Principes

1. **Beoordelen is een eigen invoerbak met een klein, vast aantal uitkomsten** (Linear Triage: 1 aannemen, 2 weigeren, 3 dubbel, H uitstellen). <https://linear.app/docs/triage>
   Kantoor: een wachtrij met vaste toetsen. Ambtenaar: ziet in welke bak het voorstel ligt.
2. **Wat de bak verlaat, is volledig**: Triage kan een prioriteit verplicht stellen vóór een item weg mag. <https://linear.app/docs/triage>
   Bij ons is de reden die poort, bij goedkeuren én afwijzen. (Linear biedt bij weigeren alleen een toelichting aan.)
3. **"Nog niet beslissen" is een echte uitkomst**: reageren zonder oordeel (GitHub: Comment) of uitstellen tot een tijdstip of nieuwe activiteit (Linear). <https://docs.github.com/en/pull-requests/reference/pull-request-reviews>
   Kantoor en jurist: "Terug met een vraag", naast goedkeuren en afwijzen. Wij hebben dat nog niet.
4. **Eerst waarom, dan het verschil**: lees de aanleiding vóór de regels; Linear deelt grote wijzigingen op in secties met per sectie het waarom. <https://linear.app/docs/reviews>
   Kantoor: boven elk voorstel eerst reden, tendersoort, organisatie en SEAL-niveau; daaronder oud en nieuw.
5. **Een oordeel hoort bij de versie die je zag**: verandert een bestand, dan vervalt het vinkje "Viewed"; goedkeuringen kunnen vervallen bij een nieuwe wijziging (instelbaar). <https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request>
   Kantoor: leg bij het besluit de versie van de eistekst vast; verandert die, dan staat het voorstel weer open.
6. **Opmerkingen eerst privé, dan samen als één besluit**: regelopmerkingen blijven "pending" tot de review is ingediend. (zelfde bron)
   Jurist: opmerkingen bij meerdere eisen verzamelen en in één keer terugsturen; de ambtenaar krijgt één bericht.
7. **Wie voorstelt, keurt niet goed** (GitHub: een auteur kan het eigen verzoek niet goedkeuren). (zelfde bron)
   Jurist van de organisatie: het Kantoor beoordeelt een zelf toegevoegde eis, ook als die van een jurist komt.
8. **Een besluit terugdraaien vraagt een reden en blijft zichtbaar** (Dismiss review). <https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/dismissing-a-pull-request-review>
   Kantoor: herzien is een nieuwe regel in het logboek, nooit een wijziging van de oude.
9. **Status nooit alleen met kleur**: ook woorden of een vorm. <https://primer.style/accessibility/design-guidance/color-considerations/>
   Alle rollen: "Goedgekeurd", "Afgewezen", "Bij het Kantoor" als tekst met icoon.
10. **Sneltoetsen zijn zichtbaar en uit te zetten**: `?` toont ze; losse lettertoetsen kunnen uit. <https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts>
    Kantoor: toets op de knop, `?` voor de lijst, een schakelaar "losse toetsen uit".
11. **De focus gaat na een verwijdering naar een logische plek**, niet terug naar het begin van de pagina. <https://primer.style/accessibility/design-guidance/focus-management/>
    Kantoor: na een besluit springt de focus naar het volgende voorstel.
12. **Wat niet bij de taak hoort, wijkt**: gedimde zijbalk, minder lijnen en iconen. <https://linear.app/now/behind-the-latest-design-refresh>
    Ambtenaar: één taak per scherm. Kantoor: wachtrij en voorstel zijn het felst, navigatie is gedempt.

## Opgemeten maten

GitHub: openbare pull requests in `primer/react` (#5142, #6999, #7820), uitgelogd, 1280×900 en 390×844. Linear: de eigen
vormgeving van `linear.app/docs/triage` (de app zelf zit achter een inlog; de docs bleven donker, ook met licht gevraagd).

| Onderdeel | Waarde | Waar gemeten |
|---|---|---|
| Basistekst GitHub | 14/21px, 400, Mona Sans, `#1f2328` op `#ffffff` (15,8:1) | pull request, beide breedtes |
| Bijtekst, tijdstippen | 14/21 en 12/18px, `#59636e` (6,1:1) | idem |
| Paginatitel | 32/40px, 600 (gesprek) of 400 (bestanden); op 390px bij bestanden 26/32,5px | idem |
| Tekstbreedte opmerking | 782px bij 1280, 324px bij 390 | alinea in de beschrijving |
| Opmerkingkaart | rand 1px `#d1d9e0`, radius 6px, kop 38px `#f6f8fa`, inhoud 16px rondom | gesprek |
| Statuslabel (gesprek) | 32px hoog, 14/16px, 600, padding 8/12, pil, wit op `#8250df` (5,1:1) | "Merged" |
| Statuslabel (bestanden) | 30px hoog, 14/20px, 500, padding 4/12, radius 28px | idem, andere tab |
| Klein label | 20px hoog, 12/18px, 500, padding 0/6, pil, alleen rand 1px | "Outdated" `#9a6700`, "Resolved" grijs |
| Tijdlijnstip | rond 32px, witte rand 2px; goedgekeurd wit op `#1f883d` (4,5:1), wijzigingen gevraagd wit op `#cf222e` (5,4:1), neutraal `#f6f8fa` | gesprek |
| Tijdlijnregel | "… approved these changes" / "… requested changes", 14/21px, 16px tussen regels | gesprek |
| Tabblad | 40px hoog, 14px, padding 8/12 à 16; actief met rand en radius 6px boven | kop van het verzoek |
| Verschil: code | 12/20px, `ui-monospace`; regel toegevoegd `#dafbe1`, weg `#ffebe9`; nummerkolom `#aceebb` / `#ffcecb` | bestanden (tekst erop 14:1) |
| Bestandskop | 41px hoog (117px bij 390), `#f6f8fa`, padding 4/8, radius 6px | bestanden |
| Bestandenboom naast verschil | 296px naast 904px; bij 390 geen boom | bestanden |
| Knoppen en velden | tokens 28 / 32 / 40px; radius 3 / 6 / 12px; compacte knop 28px, 12px, 500 | CSS-variabelen en diffknoppen |
| Schaduw | rand-schaduw `0 0 0 1px rgb(31 35 40/.15)`; zwevend `0 0 0 1px #d1d9e040, 0 6px 12px -3px #25292e0a, 0 6px 18px #25292e1f` | idem |
| Focusring | 2px `#0969da`, offset −2px (tokens; niet met Tab nagemeten) | CSS-variabelen |
| Beweging | meestal 0,08s; statuswissel 0,2s `cubic-bezier(.6,0,.2,1)` | pagina en tokens |
| Donker | pagina `#0d1117`, vlak `#151b23`, tekst `#f0f6fc` (17:1), bij `#9198a1`, rand `#3d444d` | bestanden, donker gevraagd |
| Linear: tekst | 15/24px, 400, spatiëring −0,165px, Inter, `#d0d6e0` op `#08090a` (13,6:1); bij `#8a8f98` (6,1:1) | docs-site |
| Linear: koppen | h1 32/36px 590 (−0,704px); h2 24/32px 590 (20/27px bij 390) | docs-site |
| Linear: leeskolom | 670px bij 1280, 342px bij 390 | docs-site |
| Linear: knop en vlak | pil 30–32px, 13px, 510, padding 0/12; radius 8px; rand 1px `#23252a` | docs-site |
| Linear: beweging | 0,1s en 0,25s `ease`; 0,16s `cubic-bezier(.25,.46,.45,.94)` | docs-site |

Niet opgemeten, alleen gelezen (zichtbaar na inloggen): de knop "Review changes" met Comment / Approve / Request changes, het
vinkje "Viewed", de voortgangsbalk, de "+" bij een regel en de hele Linear-app.

## Patronen die bij ons passen

**1. De wachtrij (werklijst).** *Zij:* Linear Triage, Inbox en Reviews; J/K of pijltjes door de lijst, G dan I naar de
Inbox, filteren, groeperen op status, afgehandeld onderaan vastzetten (<https://linear.app/docs/inbox>, <https://linear.app/docs/reviews>).
*Voor ons (voorstel):* links de lijst (± 320px, geschat), rechts het voorstel; per regel +/−, eistitel, organisatie,
SEAL-niveau, ouderdom en status. Boven: "7 open". Bij 390px eerst de lijst, dan het voorstel schermvullend.
Les uit Linears wijzigingslog: J/K moeten door de **rij** gaan, niet door de tekst rechts scrollen (<https://linear.app/changelog>).

**2. Toetsenbord (voorstel).** J/K volgend/vorig, G goedkeuren, A afwijzen, V vraag terug, H uitstellen, `/` zoeken, `?` hulp.
G en A **openen** het besluitvak met de cursor in "Reden"; pas Ctrl/⌘+Enter legt vast (GitHub dient zo een reviewopmerking
in). Eén toetsaanslag besluit dus nooit iets. Losse toetsen werken alleen als de lijst of het voorstel de focus heeft, nooit
in een tekstveld, en zijn uit te zetten (WCAG 2.1.4; die norm is niet zelf nagelezen, w3.org weigerde met 403).

**3. Het besluitvak.** *Zij:* één samenvatting, dan kiezen: Comment, Approve of Request changes, dan "Submit review".
*Voor ons:* vast onder het voorstel, altijd op dezelfde plek (ook als het volgende voorstel korter is; Linear herstelde zo een
verspringend vinkje). Drie keuzerondjes, verplicht redenveld, bij goedkeuren de actie (`wijzig`, `nieuw`, `vervalt`,
`geen-gevolg`) en bij wijzig of nieuw de tekst. Knop met werkwoord en voorwerp: "Leg goedkeuring vast", niet "OK"
(<https://primer.style/product/ui-patterns/saving/>). Niets automatisch opslaan; bij een fout blijft de invoer staan.

**4. Oud en nieuw.** *Zij:* regels met groen/rood plus `+`/`−` in de kantlijn, samengevoegd of naast elkaar, opmerking per
regel of reeks regels, een voorgestelde tekst als opmerking die de auteur kan overnemen.
*Voor ons:* eistekst als gewone lopende tekst (geen code-letter), per **zin of lid**; weg is doorgestreept met rood vlak,
nieuw onderstreept met groen vlak, plus "−" en "+" en een verborgen "verwijderd:" voor schermlezers. Onder 900px (geschat)
altijd samengevoegd. Opmerking per zin, met "Stel andere tekst voor" voor de jurist.

**5. Waarom iets zo is.** *Zij:* gekoppelde aanleiding naast de wijziging; per sectie eerst het waarom. Bij AI-suggesties staat
de reden achter hover (<https://linear.app/docs/triage-intelligence>).
*Voor ons:* reden, bron en letterlijk citaat **zichtbaar** boven het verschil, met link naar de context van het citaat. Een
voorstel van het systeem draagt het woord "Systeemvoorstel"; een toelichting van een mens de opgegeven naam en rol.

**6. Fouten en onzekerheid.** *Zij:* Linear toont risico in vier woorden (Low, Typical, High, Very high) met uitleg, wie het
meldde en wanneer, tot acht deelgebieden, hoogste eerst; het vervangt de gewone beoordeling niet. Primer: melding bij de plek
van de fout, banner bovenaan het stuk waar het over gaat, succesmeldingen spaarzaam
(<https://primer.style/product/ui-patterns/notification-messaging/>).
*Voor ons:* bij elk percentage van ons altijd één zin "waarom laag" ("citaat niet letterlijk gevonden") en een woordniveau;
"geen bron", "niet gedraaid" en "mock" als eigen label, niet als 0%. Geen "gelukt!"-melding na een besluit: de status in de
lijst en de logregel zijn de bevestiging.

**7. Voortgang bij een lange beoordeling.** *Zij:* bestand voor bestand, "Viewed" klapt dicht en vult een balk.
*Voor ons:* bij een pakket van meerdere eisen per eis "Gelezen"; de teller "3 van 7 gelezen" is een hulp, geen akkoord.

**8. Het spoor.** *Zij:* één tijdlijn van boven naar beneden: wie, wat (in een werkwoord), wanneer, met een stip met icoon;
exacte tijd leesbaar zonder hover; een gebeurtenis kan een vaste link krijgen (<https://primer.style/product/components/timeline/>).
Beoordelaars staan daarnaast in de zijbalk met hun stand.
*Voor ons:* "Voorgesteld door …", "Vraag gesteld", "Goedgekeurd door … (jurist), versie 2026-12-09.1", "Overgenomen door …",
elk met reden en datum; onderaan "Logboek gecontroleerd: keten klopt". Het printbare sjabloon krijgt dezelfde regels als bijlage.

**9. Het eindresultaat en de poort.** *Zij:* de status staat bovenaan; ontbrekende goedkeuringen houden samenvoegen tegen als
dat is ingesteld; wie mag omzeilen, ziet eerst de onvervulde eisen en bevestigt nog een keer.
*Voor ons:* boven het sjabloon "Klaar om te downloaden" of "Nog 2 eisen bij het Kantoor", met links naar die twee. Een
uitzondering ("toch downloaden") bieden we niet.

## Wat we niet overnemen

- **Een naam tonen als bewezen identiteit.** GitHub koppelt een besluit aan een ingelogd account; onze `door` en `--naam` zijn
  opgegeven, niet gecontroleerd. Dus geen profielfoto of vinkje; schrijf "opgegeven naam".
- **Automatisch toepassen van AI-suggesties** (Triage Intelligence kan dat). Een jurist beslist; Wetwacht weigert AI-namen al.
- **Bulk goedkeuren** (Linear: X en Cmd+A, dan één actie). Elk juridisch besluit krijgt een eigen reden; bulk alleen voor uitstellen.
- **"Request changes" dat niets tegenhoudt** (bij GitHub afhankelijk van instellingen) en **beheerders die toch samenvoegen**.
- **Toetsen als cijfers 1/2/3**: kort, maar niet te raden voor wie af en toe beoordeelt. Letters van Nederlandse woorden.
- **12px code, de dichtheid van een ontwikkelaarsscherm en donker als standaard**: te klein en te vreemd voor juridische tekst en voor de ambtenaar.
- **Vaktermen** (merge, triage, review): Linear zegt zelf "verzin geen termen" (<https://linear.app/method/introduction>). Wij zeggen
  wachtrij, voorstel, beoordelen, vastleggen.

## Startpakket

Licht en donker uit Primer (opgemeten), pil en gewichten uit Linear. Voorvoegsel `--wb-` zodat niets botst met `thema.css`.
Lettertype: **Source Sans 3** (`sites/wizard/lettertypen/`, vrij) in plaats van Mona Sans of Inter; omdat het kleiner oogt, is de
basis 1px groter gezet dan gemeten (geschat). Geen logo's, iconen of merkletters overnemen.

```css
:root{
  --wb-font:"Source Sans 3",system-ui,sans-serif; --wb-mono:ui-monospace,Menlo,Consolas,monospace;
  --wb-tekst:15px; --wb-tekst-klein:13px; --wb-lees:16px; --wb-titel:32px; --wb-rh:1.5;
  --wb-w:400; --wb-w-nadruk:510; --wb-w-kop:590;
  --wb-bg:#ffffff; --wb-vlak:#f6f8fa; --wb-inkt:#1f2328; --wb-bij:#59636e; --wb-lijn:#d1d9e0;
  --wb-link:#0969da; --wb-focus:#0969da;
  --wb-goed:#1f883d; --wb-af:#cf222e; --wb-klaar:#8250df; --wb-let-op:#9a6700; --wb-let-op-vlak:#fff8c5; --wb-op-vol:#ffffff;
  --wb-nieuw:#dafbe1; --wb-nieuw-sterk:#aceebb; --wb-weg:#ffebe9; --wb-weg-sterk:#ffcecb;
  --wb-r-klein:3px; --wb-r:6px; --wb-r-groot:12px; --wb-pil:9999px;
  --wb-knop-klein:28px; --wb-knop:32px; --wb-veld:40px; --wb-status:32px; --wb-label:20px; --wb-stip:32px;
  --wb-1:8px; --wb-2:16px; --wb-3:24px; --wb-leesbreedte:670px; --wb-lijst:320px /* geschat */;
  --wb-schaduw-zweef:0 0 0 1px #d1d9e040,0 6px 12px -3px #25292e0a,0 6px 18px #25292e1f;
  --wb-snel:.08s ease-in-out; --wb-wissel:.2s cubic-bezier(.6,0,.2,1);
}
@media (prefers-color-scheme:dark){:root{
  --wb-bg:#0d1117; --wb-vlak:#151b23; --wb-inkt:#f0f6fc; --wb-bij:#9198a1; --wb-lijn:#3d444d;
  --wb-link:#4493f8; --wb-focus:#1f6feb; --wb-goed:#238636; --wb-af:#da3633; --wb-klaar:#8957e5;
  --wb-let-op:#d29922; --wb-let-op-vlak:#bb800926;
  --wb-nieuw:#2ea04326; --wb-nieuw-sterk:#3fb9504d; --wb-weg:#f851491a; --wb-weg-sterk:#f851494d;
}}
:focus-visible{outline:2px solid var(--wb-focus);outline-offset:-2px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
```

## Bronnen (gelezen op 10 december 2026)

- Linear: `linear.app/method/introduction`; `/docs/` `triage`, `inbox`, `triage-intelligence`, `reviews`, `creating-issues`,
  `comment-on-issues`; `/now/` `how-we-redesigned-the-linear-ui`, `behind-the-latest-design-refresh`, `mobile-diffs`; `/changelog`.
- Primer (`primer.style`): `product/components/` `state-label`, `timeline`, `banner`; `product/ui-patterns/` `notification-messaging`,
  `saving`; `product/getting-started/foundations/` `color-usage`, `typography`; `accessibility/design-guidance/` `color-considerations`, `focus-management`.
- GitHub Docs: pull request reviews, reviewing proposed changes, dismissing a review, keyboard shortcuts.
- Opgemeten: `github.com/primer/react/pull/5142` (en `/files`), `/pull/6999`, `/pull/7820`, `linear.app/docs/triage`.
- Niet gelezen: `w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html` (403). Bestaan niet (meer):
  `linear.app/docs/` `issue-status`, `peek`, `triage-rules`; `github.blog/changelog/label/pull-requests/`.
