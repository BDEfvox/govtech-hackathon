# Controle: doet de webinterface in `sites/wizard/` wat het idee vraagt, en werkt alles wat erop staat?

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)). Zie ook het [overzicht van open punten](../open-punten.md).

Stand: `origin/main` = `bfd68d4` (Merge PR #47), gecontroleerd op 10 december 2026 in de nacht. Alleen gelezen en geklikt; niets gewijzigd, gecommit of gepusht. Na afloop: `git status` leeg, geen server of Chrome meer actief.

**Bewijs** staat in `B` = `(tijdelijke werkmap, niet in de repository)/controle-site-werking-bijlagen`:
- `B/doorklik-uitvoer.txt` en `B/doorklik/` (het bestaande doorklikscript, met schermfoto's);
- `B/eigen/*.mjs` (mijn scripts: Chrome headless via het DevTools Protocol, zonder npm);
- `B/uit/*-log.txt` (wat elk script zag) en `B/uit/<map>/*.png` (schermfoto's), `B/uit/<map>/downloads/` (de gedownloade bestanden).

## Kort

- **Beide pagina's werken van begin tot eind.** Geen JavaScript-fout in de console (alleen een onschuldige 404 op `favicon.ico`), geen verzoek naar buiten, bouw geeft geen verschil, 30 van 30 sitetests groen, doorklikscript 260 PASS en 0 FAIL.
- **Het niveau komt op beide pagina's uit de matrix K × D** (niet meer uit formule v3), met ondergrens 2. K ligt vast per tendersoort. Het voorbeeld zaaksysteem geeft op beide pagina's SEAL 3 met 72 eisen.
- **Waar het afwijkt van het idee:** "weet ik niet" rekent nergens met de hoogste waarde en blokkeert het printen niet; het Kantoor is alleen een JSON-bestand dat je downloadt; in de wizard kan de ambtenaar niet met reden afwijken van het niveau en een toegevoegde eis zet alle downloads op slot en komt in geen document; scherm en Word tellen in de wizard een ander aantal eisen.
- **De eenvoudige site (`ambtenaar.html`) staat dichter bij het idee dan de wizard.** De wizard heeft meer functies (upload van kolomkoppen, archief, onboarding, paneel Ons systeem, contractsjablonen).

## Tabel: stap van het idee × pagina

| Stap | `ambtenaar.html` (eenvoudige site) | `index.html` (wizard) |
|---|---|---|
| 1. Site openen | werkt zoals bedoeld | werkt zoals bedoeld |
| 2. Tender beschrijven: categorie + richtlijnen | werkt zoals bedoeld (tekst of Word/PDF; soort en gegevens worden herkend; 107 soorten) | werkt anders (categorie goed; richtlijnen zijn vrije tekst die niets stuurt) |
| 3. Drie stromen; K vast per soort, D per gegevenssoort | werkt zoals bedoeld (K uit tabel; D uit 6 gegevenssoorten; richtlijnen geven alleen een melding) | werkt anders (K uit tabel; D uit 5 kolomsoorten zonder "BSN" en "levensgevaar"; scherm toont nog oude SEAL-labels per soort) |
| 4. Matrix → SEAL, minimaal 2; onbekend = hoogste en niet printen | matrix: werkt zoals bedoeld, met tabel op het scherm. Onbekend: **ontbreekt** (niet te kiezen) | matrix: werkt, maar uitleg in jargon. Onbekend: **werkt anders** (wordt genegeerd). Lager kiezen: **kapot** |
| 5. Goedgekeurde SMART-eisen; SEAL-eis wint | werkt anders (eisen met reden; botsing geeft melding "gaat voor"; geen goedkeuringsstatus; bron niet op scherm) | werkt anders (eisen met reden en afvallers; "SEAL-eis wint" **ontbreekt**) |
| 6. Contractsjabloon | werkt zoals bedoeld (rapport en Word tonen dezelfde 72 eisen) | werkt anders (Word-contract bevat 65 van de 72 eisen van het scherm) |
| 7. + en − met reden | werkt zoals bedoeld | werkt anders (reden verplicht; toegevoegde eis komt in geen document) |
| 8. Naar het Kantoor; Wetwacht | werkt anders (alleen JSON-download; geen Wetwacht) | werkt anders (alleen JSON-download; 9 eisen "onderhevig aan wijziging" uit ingebakken demogegevens) |
| 9. Printen zodra elke eis rechtmatig is | werkt anders (print altijd; stempel Concept of Gereed) | werkt anders (blokkeert alleen bij een toegevoegde eis) |

---

## A. Bevindingen die de demo van 11:00 of de inlevering van 14:00 raken

### A1. WIJKT AF — Wizard: één klik op "Eis toevoegen" zet alle downloads en printen op slot, en de eis komt nergens in
- **Gedaan:** voorbeeld zaaksysteem → resultaat → "Eis toevoegen" met titel, tekst, keuze en toelichting (`B/eigen/wizard3.mjs`, `wizard4.mjs`).
- **Gezien:** melding "2 wijzigingen liggen bij het Kantoor. Downloaden en afdrukken kan zodra het Kantoor elke toegevoegde eis op rechtmatigheid heeft beoordeeld." Daarna staan 10 van de 12 knoppen uit (alle Word-downloads, CSV, JSON, register, print). De nieuwe eis staat niet in de contract-HTML en niet in de JSON-export (`B/uit/wizard4-log.txt`, regel "TOEVOEGEN"). Foto: `B/uit/wizard3-1280/04-kantoor-toegevoegd-1280.png`.
- **Code:** `sites/wizard/js/kantoor.js:82-88` (`magDownloaden`), `sites/wizard/js/schermen-b.js:717-718` (`kUit`, `KANTOOR_ACTIES`). De blokkade gaat alleen weg via `sites/wizard/js/kantoor-status.js`, een bestand dat bij het bouwen uit Wetwacht komt. In de browser kan niemand goedkeuren.
- **In de demo:** wie dit laat zien, kan daarna niets meer downloaden tot hij op "Weer weghalen" klikt. De blokkade zelf past bij het idee; dat er geen uitweg is en dat de eis nooit in een document komt, niet.
- **Kleinste herstel:** in het draaiboek van de demo zetten: na "Eis toevoegen" weer weghalen vóór het downloaden (0 minuten). Echt herstel (toegevoegde eis als concept-artikel in Word, gemarkeerd) 1 tot 2 uur.

### A2. KAPOT — Wizard: een lager niveau kiezen doet niets, zonder melding
- **Gedaan:** niveauscherm, voorstel SEAL-3, in "Zelf een ander niveau kiezen" SEAL-2 en SEAL-0 gekozen en op "Kies dit niveau" geklikt.
- **Gezien:** het scherm blijft staan, geen foutmelding, niets opgeslagen (`B/uit/wizard2-1280-log.txt`, regels "KIES seal0" en "KIES seal2"; foto `B/uit/wizard2-1280/12-indeling-lager-gekozen-1280.png`). De lijst biedt SEAL-0 en SEAL-1 aan, die nooit mogen.
- **Code:** `sites/wizard/js/schermen-b.js:1086-1088` (opties 0 t/m 4), `:1113-1120` (roept alleen `bevestig` en `kies` aan), `sites/wizard/js/niveau.js:167-175` (`kies` weigert lager). De functie voor "lager met reden, naar het Kantoor" bestaat (`sites/wizard/js/niveau.js:178-186`, `verlaag`) maar heeft geen knop of veld.
- **In de demo:** "de ambtenaar kan met een reden afwijken" is in de wizard niet te tonen; op `ambtenaar.html` wel (daar werkt het goed).
- **Kleinste herstel:** opties onder het voorstel weglaten en één zin tonen "Lager kan alleen via het Kantoor" (15 minuten). Volledig: reden + soort invullen en `CS.niveau.verlaag` aanroepen (1 uur).

### A3. WIJKT AF — Wizard: de uitleg van het niveau is jargon
- **Gezien:** "Voorstel: SEAL-3 voor het hele systeem. K-B: Alleen B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel) tellen; B2 imago, B5 kosten en B6 moraal niet, anders komt de kantinekassa op K4." (`B/doorklik/bag-gegevens-1280/03-scherm-indeling.png`). Geen matrixtabel, geen "extra punten voor niveau 4".
- **Code:** `sites/wizard/js/schermen-b.js:1093` toont `v.redenen[0]`. De gewone-taalzinnen bestaan al (`sites/wizard/js/matrix.js:205-212`, veld `uitleg`) en `ambtenaar.html` gebruikt ze wel (`sites/wizard/js/eenvoudig.js:268`).
- **In de demo:** op het belangrijkste scherm leest de jury een regel over de kantinekassa.
- **Kleinste herstel:** in `voorstelHtml` `v.uitleg` tonen in plaats van `v.redenen[0]`, en `v.redenen` onder "Meer" laten (10 tot 15 minuten, daarna `bouw.py`).

### A4. WIJKT AF — Wizard: scherm zegt 72 eisen, het Word-contract bevat er 65
- **Gedaan:** op de pagina de selectie van het scherm vergeleken met de eisen die de Word-generator gebruikt (`B/eigen/wizard4.mjs`).
- **Gezien** (`B/uit/wizard4-log.txt`, regels "SCHERM tegen WORD"):

| Casus | Scherm | Word | Op scherm, niet in Word | In Word, niet op scherm |
|---|---|---|---|---|
| zaaksysteem | 72 | 65 | `ict-subverwerkers`, `bijlage-a` t/m `-f` | – |
| BAG | 74 | 70 | `bijlage-a` t/m `-f` | `percelen-datacompartiment`, `groeipad-seal` |
| forensisch | 63 | 54 | `ict-exit-data-act`, `ict-subverwerkers`, `ict-sleutels-hsm`, `bijlage-a` t/m `-f` | – |

- **Code:** scherm: `CS.niveau.selecteer` (`sites/wizard/js/niveau.js:210`). Word: `CS.sjabloon.eisen` (`sites/wizard/js/sjabloon.js:781`). Twee selecties. De bijlagen staan in het contract wel als bijlage; de `ict-…`-eisen ontbreken echt.
- **In de demo:** wie het aantal op het scherm naast het document legt, ziet een verschil. Op `ambtenaar.html` bestaat dit niet: scherm, rapport en Word tellen alle drie 72 (of 71 na aanpassen).
- **Kleinste herstel:** niet meer vóór 14:00 op te lossen zonder risico (uren). Wel: in de demo geen aantallen naast elkaar leggen, of de downloads uit `ambtenaar.html` tonen.

### A5. WIJKT AF — "Weet ik niet" rekent niet met de hoogste waarde en houdt printen niet tegen (beide pagina's)
- **`ambtenaar.html`:** er is geen keuze "weet ik niet". De knop Volgende blijft uit tot een van de 107 soorten gekozen is, en alle 107 staan in de K-tabel. De melding "Niet alles is bekend" (`sites/wizard/js/eenvoudig.js:267`, `:318`) kan dus nooit verschijnen.
- **Wizard, onbekende kolom:** upload met de kolom `Xyzzy` → "Nog onbekend (1)" → Volgende gaat gewoon door; voorstel SEAL-3, geen twijfel. Met vijf onbekende kolommen: SEAL-2 (`B/uit/wizard5-log.txt`, "REKEN ict-zaak, 5 onbekende kolommen"). Onbekend wordt overgeslagen (`sites/wizard/js/niveau.js:89-97`), wat het niveau eerder verlaagt dan verhoogt. Foto: `B/uit/wizard2-1280/09-gegevens-1280.png`.
- **Wizard, tendersoort "Anders":** de matrix rekent dan met K4 en zet `twijfel` aan, maar D blijft 2, dus SEAL 3 (niet 4). Het scherm toont die twijfel niet en blokkeert niets (`sites/wizard/js/schermen-b.js:1082-1101` leest `v.twijfel` niet). Dit laatste is uit de code en een functieaanroep afgeleid; ik ben met "Anders" niet tot het resultaatscherm geklikt.
- **Kleinste herstel:** wizard: bij een onbekende kolom of `twijfel` een gele melding tonen en `kantoorBlok` aanzetten (45 minuten). `ambtenaar.html`: een zevende vinkje "Weet ik niet" dat D4 geeft en het rapport op Concept houdt (45 minuten). Of eerlijk benoemen in de pitch.

### A6. WIJKT AF — Het Kantoor is op beide pagina's alleen een bestand dat je downloadt
- **Gezien:** `ambtenaar.html`: knop "Naar het Kantoor sturen" downloadt `kantoor-aanvraag-<naam>.json` met niveauverzoek, + en −, reden, soort en aanvrager (`B/uit/ambtenaar-1280/downloads/`). Wizard: "Download terugkoppeling voor het Kantoor" downloadt `terugkoppeling-voor-het-kantoor.json`. Tijdens al het klikken ging er geen enkel verzoek naar een API, behalve `GET /api/status` van het paneel.
- **Waar het belandt:** `ambtenaar.html`: `localStorage` sleutel `cs-ambtenaar-1` en het bestand. Wizard: `sessionStorage` `cs-wizard`, `localStorage` `cs-kantoor-v1`, en het bestand. Niets komt terug: een besluit van het Kantoor bereikt de pagina niet.
- **Tekst op de knop klopt niet:** "Naar het Kantoor sturen" stuurt niets. *Later opgelost (a6bcff5): de knop heet nu "Aanvraag voor het Kantoor downloaden (concept)".*
- **Kleinste herstel:** knoptekst "Download aanvraag voor het Kantoor" (5 minuten). De branch `c4x8p2` voegt het inlezen van een besluitenbestand toe (zie D).

### A7. WIJKT AF — `ambtenaar.html`: stempel "Gereed" terwijl geen eis is goedgekeurd; printen kan altijd
- **Gezien:** zonder aanpassingen staat op het rapport de stempel GEREED, met 3 open vragen onder "Nog uitzoeken" en in de voet "nog niet getoetst door een jurist of het Kantoor" (`B/uit/ambtenaar-1280/` foto `11-rapport-schoon`, `rapport-gereed.pdf`). Met 5 punten bij het Kantoor: stempel CONCEPT, en printen en Word werken gewoon (`window.print` werd aangeroepen; `B/uit/ambtenaar-1280/rapport-concept.pdf`).
- **Code:** `sites/wizard/js/eenvoudig.js:347-350` (concept alleen bij Kantoor-punten of twijfel), `:317` ("U kunt het rapport nu al printen").
- **Tegen het idee:** stap 9 zegt printen zodra elke eis rechtmatig is; MATRIX-K-D §0 zegt niet printen tot het Kantoor beslist.
- **Kleinste herstel:** stempel altijd "Concept" zolang er open vragen zijn of de eisen niet zijn goedgekeurd (10 minuten). Branch `c4x8p2` regelt dit volledig ("definitief kan alleen als elke eis rechtmatig is").

### A8. ONTBREEKT — `ambtenaar.html`: bron per eis en afgevallen eisen staan niet op het scherm of in het rapport
- **Gezien:** elke eis toont titel en één zin reden. Geen bron (0 keer "Bron" in rapport en Word), geen lijst van eisen die door de regels afvielen. Alle 72 eisen hebben in de gegevens wel een bron en reden (`B/uit/ambtenaar-log.txt`, regel "EISEN": `zonderBron: 0`).
- **Raakt:** jurycriteria M2 (bron per eis) en M3 (reden bij elke afvaller) als de jury deze pagina bekijkt. De wizard toont afvallers met reden onder "Meer" en de bron in de Word-motivering en CSV/JSON, niet in de lijst op het scherm.
- **Kleinste herstel:** branch `origin/claude/project-thread-m85jzx` mergen: die voegt "Bron:" per eis en een hoofdstuk "Eisen die voor deze tender niet gelden" toe en **mergt zonder conflict** in main (getest met `git merge-tree`). 15 minuten plus opnieuw bouwen en testen.

### A9. Let op (kosten) — het paneel "Ons systeem" praat vanuit `dist/index.html` met de live API
- **Lokale mockserver:** werkt; het doorklikscript start een analyse, beoordeelt een voorstel en ziet alleen eigen verzoeken (`B/doorklik-uitvoer.txt`, 260 PASS).
- **Ingeleverde pagina:** `sites/wizard/js/ons-systeem.js:12` (`GEHOSTE_BASIS = 'https://ons-systeem.goals-app.workers.dev'`), `:275-289` (eerst de eigen server, anders de gehoste). `dist/index.html` als bestand geopend: "Verbonden met Ons systeem (ons-systeem.goals-app.workers.dev). Het taalmodel staat aan." Enige verzoek: `GET /api/status` (`B/uit/wizard4-log.txt`, "DIST als bestand").
- **Live API:** `GET /api/status` gaf HTTP 200 in 0,34 s: `versie 0.1.0`, `ai.beschikbaar: true`, provider greenpt, 18 bronnen, 2907 passages, catalogi sjabloon 135. Dezelfde telling als de lokale server. Welke commit er draait zegt de status niet.
- **In de demo:** elke klik op "Maak de eisen meetbaar" vanuit het bestand kost echte tokens. Het paneel zit onder "Meer" op het resultaatscherm en de startknop staat uit tot de vragen (naam, leveringsmodel) zijn ingevuld.
- **Niet getest:** een echte analyse op de live API (mocht niet).

### A10. WIJKT AF — `ambtenaar.html` op 390 px: de matrixtabel steekt 105 px uit
- **Gezien:** stap 2 met "Hoe is dit berekend?" open: pagina 105 px breder dan het venster (`B/uit/ambtenaar-390/` foto `04-niveau`). Dicht: 0 px. Rapport: 3 px.
- **Kleinste herstel:** `.e-matrix` in een `div` met `overflow-x:auto`, of kleinere letter onder 480 px (10 minuten). De wizard heeft op 390 px op geen enkel scherm horizontaal scrollen.

---

## B. Overige afwijkingen van het idee

### B1. WIJKT AF — De twee pagina's delen gegevens anders in
- `ambtenaar.html` kent zes gegevenssoorten, waaronder "BSN of ander persoonsnummer" (D3) en "in gevaar" (D4) (`sites/wizard/js/eenvoudig.js:68-81`).
- De wizard kent vijf kolomsoorten zonder die twee (`sites/wizard/js/schermen-a.js:65-70`). Upload met `BSN` en `Afgeschermd adres`: beide worden "persoonsgegevens" (D2). Alleen een bijzondere soort of een koppelsleutel tilt het naar D3; D4 komt alleen uit staatsgeheim (`sites/wizard/js/niveau.js:41-45`, `:89-97`).
- Gevolg: dezelfde tender kan op de twee pagina's een ander niveau krijgen. Het voorbeeld zaaksysteem komt toevallig gelijk uit (SEAL 3, 72 eisen).

### B2. WIJKT AF — Wizard: het controlescherm toont nog het oude niveau per soort
- "Openbare gegevens - SEAL-1", "Persoonsgegevens - SEAL-3", "Staatsgeheimen - SEAL-4" in de keuzelijsten (`sites/wizard/js/schermen-a.js:1645`; `B/uit/wizard2-1280-log.txt` regel 32). De matrix geeft voor persoonsgegevens D2 en dus vaak SEAL 2. SEAL-1 bestaat in het idee niet meer.
- Het archief toont voor het zaaksysteem "Niveaus: SEAL-4, SEAL-3, SEAL-1" (oude indeling per compartiment), terwijl het resultaat SEAL-3 is (`B/uit/wizard3-1280/05-archief-1280.png`).
- **Kleinste herstel:** het achtervoegsel in `:1645` weglaten (5 minuten); kolom "Niveaus" in het archief vullen met het bevestigde niveau (20 minuten).

### B3. ONTBREEKT — Wizard: richtlijnen sturen niets en "SEAL-eis wint" bestaat niet
- Richtlijn ingevuld: "De leverancier moet de gegevens in de Verenigde Staten hosten bij Microsoft Azure." Uitkomst: dezelfde eisen, geen melding, de tekst staat niet op het resultaatscherm (`B/uit/wizard2-1280-log.txt`).
- `ambtenaar.html` geeft hier wel een melding via vaste trefwoorden: "Uw richtlijnen noemen 'buiten de EU'. De eisen van uw beschermingsniveau gaan voor" en "geen exit … u moet altijd kunnen overstappen" (`sites/wizard/js/eenvoudig.js:161-176`; `B/uit/wizard5-ambt/`). Dat is een signaal, geen eis per richtlijn.

### B4. WIJKT AF — Kan de gebruiker K en D sturen?
- **K:** nee, op geen van beide pagina's. `kritikaliteit` in de state verandert niets (ondersteunend, kern en kritiek geven alle drie SEAL 2 voor dezelfde tender).
- **D op `ambtenaar.html`:** de gebruiker kan herkende gegevens uitvinken zonder reden. Voorbeeld zaaksysteem: BSN en personen uit, openbaar aan → D3 wordt D2, SEAL 3 wordt 2, niets naar het Kantoor (`B/uit/wizard5-log.txt`). Het idee laat de ambtenaar de gegevenssoorten kiezen, maar de tekst noemt BSN en de site waarschuwt niet.
- **Niveau op `ambtenaar.html`:** hoger mag vrij; lager vraagt een reden (minstens 3 tekens) en soort, gaat naar het Kantoor, en tot die tijd gelden de eisen van het voorstel. Dit is zoals bedoeld.

### B5. WIJKT AF — Wizard: wat het Kantoor al "open heeft" komt uit ingebakken demogegevens
- 9 eisen tonen "Deze eis is nog onderhevig aan wijziging door het Kantoor." (`sites/wizard/js/kantoor-status.js`, gegenereerd uit de Wetwacht-demo), zonder het woord demo. Ze houden het printen niet tegen.

### B6. WIJKT AF — Wizard: een weggehaalde eis telt nog mee op het scherm
- Na weghalen met reden: in Word staat de eis als vervallen (goed), maar de kop blijft "SEAL-3: 72 eisen" en de JSON-export telt 72 gekozen (`B/uit/wizard4-log.txt`, regel "WEGHALEN").

---

## C. Functies die niet bereikbaar zijn (punt 4 van de opdracht)

| Wat | Vastgesteld | Wat de gebruiker mist of merkt |
|---|---|---|
| Ingang "Ik weet het niveau al" | `CS.toonIngangen` wordt door geen pagina gezet (alleen door het doorklikscript); `sites/wizard/js/schermen-a.js:372`, `:391` | De route bestaat en werkt in de test, maar niemand ziet hem. `docs/JURYTOETS.md` M1 verwijst er nog naar. |
| Lichte route | `CS.lichteRouteActief` wordt alleen in twee tests gezet; `sites/wizard/js/schermen-a.js:179` | Niets zichtbaars. |
| Oude weergave per compartiment in `schermen-b.js` (aanpassen per eis, aftekenen met naam en functie, splitsadvies, "toch opnemen") | alleen bereikbaar via de lichte route; `sites/wizard/js/schermen-b.js:859`, `:1131-1198` | **Aftekenen ontbreekt in de wizard**: geen naam of functie van wie verantwoordelijk is. `ambtenaar.html` vraagt die wel. |
| Knop "Download geleerde aanpassingen" | staat op het resultaatscherm; geeft altijd `{"versie":1,"aanpassingen":[],"toevoegingen":[]}` omdat niets in de bereikbare route `CS.leren.registreer` aanroept (`sites/wizard/js/schermen-b.js:1002-1004`, `:1246`) | Een knop die een leeg bestand geeft. Herstel: de regel weghalen (5 minuten). |
| Niveau verlagen met reden | `CS.niveau.verlaag` heeft geen aanroeper in een scherm | Zie A2. |
| Onboarding | bereikbaar en het formulier werkt (niet ingeleverd in mijn test), maar de BIV-consensus telt niet mee in het niveau: `CS.niveau.voorstel` en `CS.matrix.voorstel` lezen haar niet | De melding "Uw organisatie heeft nog geen onboarding gedaan" op het resultaat wekt de indruk dat het uitmaakt. Onboarding vraagt bovendien Ondersteunend/Kern/Kritiek, terwijl K vastligt per soort. |
| Formule v3 | alleen terugval als `CS.matrix` ontbreekt (`sites/wizard/js/niveau.js:105-130`); alle 107 soorten staan in de matrix | Niet zichtbaar; geen probleem. |

---

<a id="d-de-niet-gemergde-branches-van-de-teamgenoot"></a>

## D. De twee branches vóór de samenvoeging

| Branch | Wat hij toevoegt aan `sites/wizard/` | Lost op | Mergen in main |
|---|---|---|---|
| `origin/claude/project-thread-m85jzx` (4 commits, 6 bestanden) | bron per eis in het rapport; hoofdstuk met eisen die niet gelden, met reden; echte `.docx` in huisstijl; eerst soort organisatie kiezen | A8 volledig; gat "Word is HTML als .doc" | **zonder conflict** |
| `origin/claude/project-thread-c4x8p2` (1 commit, 19 bestanden in `sites/wizard/`) | status per eis (concept/goedgekeurd), besluitenbestand van het Kantoor inlezen, "definitief alleen als elke eis rechtmatig is", open vragen met Ja/Nee/Weet niet, SMART-toets op een nieuwe eis, toets op de reden, D-klasse per catalogus-item, echte docx | A7 volledig; A5 en A6 deels; B4 deels | **conflict** in `sites/wizard/bouw.py` |

De twee branches **botsten in deze controle met elkaar** in `sites/wizard/ambtenaar.html`, `sites/wizard/eenvoudig.css`, `sites/wizard/js/docx.js`, `sites/wizard/js/eenvoudig.js` en `sites/wizard/dist/ambtenaar.html`. Beide alleen voor `ambtenaar.html`; aan de wizard (A1 t/m A4, B2, B3) doet geen van beide iets. Ik heb ze niet gedraaid, alleen de diff en de merge-proef bekeken.

---

## E. Wat goed werkt (OK)

- **Bouw:** `sites/wizard/bouw.py` met de venv-Python: geen verschil in getrackte bestanden; `sites/wizard/dist/` is bij.
- **Tests:** 30 van 30 `sites/wizard/tests/test_*.js` groen. (`test_sjabloon.js` schrijft `sites/wizard/tests/uitvoer/voorbeeld-seal3.doc` opnieuw; teruggezet.)
- **Doorklikscript:** 2 casussen × 2 routes × 2 breedtes: 260 PASS, 0 FAIL, 12 INFO (paneel staat ingeklapt onder "Meer"; ingang "Ik weet het niveau al" is verborgen).
- **Upload van kolomkoppen (wizard):** CSV met 9 koppen ingelezen en ingedeeld; de inhoud van de rijen staat nergens in state of opslag. Foutmeldingen kloppen voor kapot, versleuteld, oud `.xls`, PDF en leeg bestand. Groot bestand (4 MB xlsx, 20.000 regels csv, 500 kolommen) binnen enkele seconden. Het pad is wel drie stappen diep: Meer → Bestand of database → Excel of CSV.
- **Upload van Word/PDF (`ambtenaar.html`):** `.docx`, `.pdf`, `.txt` gelezen; kapot, oud `.doc`, scan en wachtwoord geven een duidelijke melding; 6 MB tekst wordt afgekapt op 40.000 tekens.
- **Downloads wizard:** alles-in-één, tender, PvE, motivering, contract, verantwoording, CSV, JSON en register leveren alle een bestand; print roept `window.print` aan.
- **Herladen halverwege:** stand blijft bewaard op beide pagina's (wizard ook de Kantoor-wachtrij).
- **Terugknop:** in de wizard gaat hij een scherm terug en vooruit weer verder.
- **Opnieuw beginnen (wizard):** vraagt eerst om bevestiging in de pagina.
- **Archief (wizard):** toont de tender en opent hem weer op het resultaat.
- **Toetsenbord:** Enter op knoppen werkt op beide pagina's; focus gaat naar de titel; focusrand zichtbaar; wizard heeft een skiplink vooraan.
- **Veilig:** HTML in naam, richtlijnen en ondertekenaar wordt niet uitgevoerd.
- **Privacy:** geen enkel verzoek buiten de eigen server op `ambtenaar.html`; in de wizard alleen `GET /api/status` van het paneel.
- **+ en − met reden:** bestaan op beide pagina's, reden verplicht, keuze "alleen deze tender" of "fout in het systeem". Wettelijke eisen kunnen niet weg. Op `ambtenaar.html` blijft een kern-eis staan tot het Kantoor akkoord geeft.

## F. Kleine punten

| Pagina | Punt | Herstel |
|---|---|---|
| `ambtenaar.html` | "Opnieuw beginnen" wist alles direct, zonder vraag (`sites/wizard/js/eenvoudig.js:528`) | 5 min |
| `ambtenaar.html` | de terugknop van de browser verlaat de site (geen geschiedenis per stap); de stand blijft wel bewaard | 30 min |
| `ambtenaar.html` | Volgende staat uit bij lege invoer, zonder uitleg waarom | 10 min |
| `ambtenaar.html` | ontbrekende reden kleurt het veld rood, zonder tekst en zonder `role="alert"` (`:452` zet alleen de rode rand en de focus) | 15 min |
| `ambtenaar.html` | "Word- of PDF-bestand kiezen" is niet met Tab te bereiken (label voor een verborgen veld); de skiplink komt in de tabvolgorde ná de inhoud | 10 min |
| wizard | paneel Ons systeem en alle losse downloads zitten onder "Meer" | – |
| beide | 404 op `favicon.ico` in de console (onschuldig) | 2 min |
| docs | `sites/wizard/README.md` noemt 11 van de 30 tests en zegt dat `documentinvoer.js` nog niet geladen wordt (wel zo); `docs/JURYTOETS.md` M1 noemt de verborgen route | 10 min |

## G. Wat ik niet kon of mocht testen

- Een echte analyse op de live API (alleen `GET /api/status` gedaan).
- Of de site ergens gehost staat en welke versie daar draait.
- De `.doc`-bestanden openen in Word; ik heb de HTML erin gelezen.
- Een echte printer of het printvenster; `window.print` is geteld en de afdruk is als PDF gemaakt met Chrome.
- Andere browsers dan Chrome, en een schermlezer.
- Wizard met tendersoort "Anders" tot het resultaat (afgeleid uit code en een functieaanroep).
- Onboarding inleveren en meerdere beoordelaars; archief importeren en exporteren; bestand slepen op het tekstvak.
- De twee branches zelf draaien.
- De juistheid van K- en D-waarden en van de eisteksten (andere controleurs).
