# De site volgt de workflow nog niet

> **Historisch.** Stand 9 december 2026, 23:35. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)). De actieve demo gebruikt de matrix K × D. Zie ook [de open punten](../open-punten.md).

Stand: woensdag 9 december 2026, laat op de avond. Deadline: donderdag 10 december 2026, 14:00.
Dit is een leesrapport. Er is niets gebouwd, gewijzigd, gecommit of gepusht.

## Stand na de eenvoudige site (9 dec 2026, 23:35, concept-PR 34)

Gemeten op branch `claude/project-thread-j83cot` (commit na 4df76d4), in de nieuwe site `sites/wizard/ambtenaar.html` (vier stappen + rapport). De oude site (`sites/wizard/index.html`) staat er nog, maar is niet meer de route van de ambtenaar; gaten die alleen daar bestaan, staan als "vervalt".

- **Opgelost (31):** 1, 2, 3, 6, 9, 10, 12, 13, 14, 16, 18, 19, 20, 21, 23, 24, 25, 32, 36, 37, 38, 39, 47, 56, 60, 62, 63, 64, en voor de nieuwe site 4 (alles op één scherm, de rest afgeleid), 8 (BSN in bulk D3, levensgevaar D4, gegevensset als geheel per soort), 33 (kern-eis weghalen wacht op het Kantoor en blijft tot dan in het contract).
- **Deels (13):** 5 en 31 (richtlijnen herkennen soort en gegevens en geven een melding als ze botsen met de beschermingseisen; de beschermingseis gaat voor; nog geen eis per richtlijn), 7 (D per gegevenssoort in 6 soorten, niet per catalogus-item), 22 (ondergrens 2 geldt als wet, verzwaring per soort; geen wettelijk minimum per tender), 34 (open vragen staan als "Nog uitzoeken" in het rapport), 40 (Word is nog HTML als .doc, zonder huisstijl), 42 (reden verplicht, minimaal 3 tekens, niet op inhoud getoetst), 43, 44 (naam en functie van wie aftekent, geen inlog), 48 (aanvraag voor het Kantoor als bestand), 61 (rapport staat als concept zolang iets bij het Kantoor ligt of onbekend is; eisen zelf nog niet goedgekeurd), 67, 68 (tests/test_eenvoudig.js en test_matrix.js).
- **Open (17):** 26, 27, 28, 29, 30 (geen database, geen goedkeuringsstatus per eis, SMART niet vastgelegd), 35, 41, 49, 50, 51, 52, 53, 54, 57, 58, 59 (Kantoor en Wetwacht als dienst), 66 (gedeeld register).
- **Vervalt of geparkeerd (7):** 11, 17, 45, 46, 55 (alleen in de oude route), 15 en 65 (bondgenoten: geparkeerd door Octavian, 9 dec 22:24).


## Kern: de ergste gaten voor de demo en de jury

1. De site rekent het SEAL-niveau niet met de matrix K x D uit het schema, maar met de oudere SEAL-formule v3. K1 t/m K4 en D1 t/m D4 komen nergens op het scherm voor (gat 6, 9, 18).
2. Er lopen minstens vier rekenwijzen door elkaar. In één voorbeeldcasus ziet de ambtenaar op het ene scherm "SVB-profiel B" (indicatief SEAL-3) en op het volgende scherm "Voorstel: SEAL-4", zonder uitleg (gat 19).
3. De ambtenaar kan elk voorstel zonder reden verlagen tot SEAL-0 en daarna gewoon downloaden. Het wettelijk minimum staat in de bereikbare route altijd op 0 (gat 22, 24).
4. Er is geen database met goedgekeurde eisen. Nul van de 141 eisen heeft de status goedgekeurd en 91 dragen letterlijk "niet getoetst door jurist". Toch gaan ze zo het contractsjabloon in (gat 27, 28).
5. Het vak "Richtlijnen" is vrije tekst die niets stuurt. Een richtlijn die lijnrecht tegen de SEAL-eisen ingaat, geeft geen enkel signaal. De regel "SEAL-eis wint" bestaat niet (gat 5, 31).
6. Het Kantoor bestaat in de site alleen als een knop die een JSON-bestand downloadt. Er is geen Kantoor-scherm, geen inlog, geen naam bij een wijziging, en een goedkeuring bereikt de eisenset nooit (gat 46, 50, 51, 53).
7. De site toont bij 7 eisen van het voorbeeld "onderhevig aan wijziging door het Kantoor" op basis van ingebakken demogegevens, zonder het woord demo (gat 56).
8. De printpoort toetst het verkeerde: alleen een zelf toegevoegde eis blokkeert, en dan tot een nieuwe build. Een toegevoegde eis komt daarna alsnog in geen enkel document (gat 39, 61, 62).
9. Het scherm meldt 71 eisen, het Word-document bevat er 64. Scherm en Word gebruiken twee verschillende selecties (gat 37).
10. Van het crisisdoel met bondgenoten bestaat niets (gat 65).

## Waartegen is gemeten

Het rapport voegt drie onderzoeksnotities samen. Alle drie zijn code-audits van dezelfde stand van de site: de branch van PR 11, commit `c7c1805`. De workflow is gelezen uit `docs/workflow/README.md` (commit `c59647a`) en `docs/workflow/workflow-schema.html`. Paden hieronder zijn relatief aan de hoofdmap van de repository, bijvoorbeeld `sites/wizard/js/niveau.js:41`.

**Gemeten** betekent: zelf gezien in de broncode, in een Node-script, of in de gebouwde pagina `sites/wizard/dist/index.html` in een headless browser. **Aangenomen** betekent: afgeleid, niet nagespeeld. De Word-inhoud is gemeten via de functie die de downloadknop gebruikt, niet door het bestand in Word te openen.

De vier soorten gat zijn:

- (a) ontbreekt helemaal;
- (b) deels aanwezig;
- (c) staat in de code maar is niet bereikbaar of zichtbaar;
- (d) bestaat maar wijkt af van de workflow of spreekt haar tegen.

Over de nummering, eenmalig: het schema telt tien stappen, `docs/workflow/README.md` telt er negen. Het schema splitst "matrix" (4) en "SEAL-niveau" (5). Daardoor heet dezelfde stap in het schema 6 (SMART-eisen), 7 (sjabloon), 8 (aanpassen), 9 (Kantoor) en 10 (printen), en in `docs/workflow/README.md` 5, 6, 7, 8 en 9. Dit rapport volgt het schema.

## De bronnen spreken elkaar zelf tegen

Dit is geen gat in de site, maar het bepaalt wel of iets een gat is. Er zijn drie bronnen: het schema met de code van PR 20 (`seal-formule/matrix-k-d.yaml`), de tekst van `docs/workflow/README.md`, en het matrixdocument versie 2 van 9 december 22:40. Die versie 2 is een voorstel dat nog op een besluit wacht en nog niet in de repository staat.

| Punt | Schema en PR 20 | Matrixdocument versie 2 | Gevolg voor de lijst |
|---|---|---|---|
| K1 x D1 | SEAL 0 | SEAL 2 als ondergrens; SEAL 0 en 1 vervallen | Gat 23 is alleen een gat tegen versie 2 |
| Tijdgrens K3 | tot 72 uur | hooguit een dag | Gat 12: de site klopt met geen van beide |
| Tijdgrens K2 | tot 2 weken | hooguit een week | Gat 12 |
| Wie bepaalt K en D | de ambtenaar beantwoordt drie vragen tegelijk | de ambtenaar scoort niet zelf; vaste tabellen per tendersoort en datasoort, vastgesteld door het Kantoor | Bepaalt of gat 9 en 10 "vraag ontbreekt" of "tabel ontbreekt" heten |
| Onbekend | geen niveau, eerst uitzoeken | voorlopig rekenen met de hoogste waarde en niet printbaar; een tabel in hetzelfde document zegt weer "geen niveau" | Gat 16: de site doet geen van beide |
| K4 | keuze nog open: eis 3 met streef 4, of harde eis 4 | besloten: eis 3, streef 4 | Gat 21 |
| Bondgenoten in K | `docs/workflow/README.md` stap 3: telt mee in de kritikaliteit | geparkeerd, telt niet mee, "beleid, geen rekenregel" | Gat 15 en 65 vragen eerst een besluit |

Daar komt bij dat `docs/workflow/README.md` zelf zegt dat de definities van K, D en de matrix "nog open" zijn. De opdracht voor dit rapport noemt de schemavariant. Daarom is tegen het schema gemeten, en staat erbij waar versie 2 tot een ander oordeel leidt.

Eén ding valt op. De site lijkt qua opzet meer op versie 2 (de ambtenaar scoort niet zelf, er is een tabel per tendersoort) dan op het schema (drie vragen). Maar de tabel in de site is die van formule v3 en geen K-tabel, en hij dekt 47 van de 107 tendersoorten.

## De lijst van gaten per workflowstap

### Stap 1. Ambtenaar wil een product

Geen gat gevonden in de stap zelf. De site opent zonder inlog; dat er geen rollen of accounts zijn, staat bij stap 8 (gat 44).

### Stap 2. Waarvoor is de tender: categorie en tenderspecifieke richtlijnen

**1. Richtlijnen zijn een los tekstvak, geen gegeven.** De workflow vraagt dat de ambtenaar de tenderspecifieke richtlijnen opgeeft. De site heeft één tekstvak van vier regels, zonder uitleg, zonder lijst van richtlijnen, zonder herkenning. Bewijs: `sites/wizard/js/schermen-a.js:382-383`, opslag op `:615`. Soort: (b). Gemeten in code en browser.

**2. De richtlijnentekst verdwijnt waarschijnlijk na herladen.** Het veld `richtlijnen` ontbreekt in de beginstand, en het herstel van de state neemt alleen sleutels over die daarin staan. Hetzelfde geldt voor het vrije onderwerp bij "Anders". Bewijs: `sites/wizard/js/app.js:19`, `:63-67`. Soort: (d). Aangenomen: afgeleid uit de code, niet in de browser nagespeeld.

**3. De ambtenaar ziet zijn richtlijnen nergens terug.** De tekst staat alleen in de JSON-export en in de terugkoppeling voor het Kantoor. Niet op het resultaatscherm en niet in het Word-document. Bewijs: `sites/wizard/js/schermen-b.js:886`, `:945`; `sites/wizard/js/kantoor.js:13`, `:93`; `sites/wizard/js/selectie.js:242`. Soort: (c). Gemeten in de browser (zoektest op het scherm en op de Word-inhoud).

### Stap 3. Drie vragen tegelijk

**4. De drie stromen zijn niet parallel.** Het schema toont drie vragen naast elkaar. De site is één lineaire wizard (Uitbesteding, Gegevens, Controle, Indeling, Resultaat) waarin alleen de gegevensstroom eigen schermen heeft. Richtlijnen is een tekstvak op scherm 1, kritikaliteit heeft geen scherm. Bewijs: commentaar "Eén route: de gegevensroute" in `sites/wizard/js/schermen-a.js:301`; `sites/wizard/tests/test_gegevensroute.js:2`. Soort: (b). Gemeten.

#### Stap 3a. Richtlijnen

**5. Een richtlijn stuurt geen enkele eis.** De workflow vraagt eisen "per richtlijn". In de site worden eisen gekozen op niveau, tendersoort, scope, omvang en datasoorten. Een eis heeft geen veld richtlijn; het woord komt in `selecteer.py` en `selectie.yaml` niet voor. Gemeten proef: met in het vak de tekst dat de leverancier in de Verenigde Staten moet hosten, veranderde er niets aan de 71 eisen en kwam er geen melding. Bewijs: `sites/wizard/js/niveau.js:171-178`; `sites/wizard/js/selectie.js:79-164`. Soort: (a). Gemeten.

Wat er wel is en erop lijkt: het blok "Wat hoort erbij?" met vinkjes per tendersoort (`sites/wizard/js/schermen-a.js:391-401`). Dat zijn kenmerken van de dienst, geen richtlijnen.

#### Stap 3b. Gegevens D1 t/m D4

**6. D1 t/m D4 en de schadevraag bestaan niet.** Het schema vraagt: "wat kan iemand ermee als ze op straat liggen?". De site vraagt per kolom het soort gegevens en deelt in vijf eigen soorten in (openbaar, wettelijk, persoonsgegevens, bijzonder, staatsgeheim), plus BIV-scores en een V-niveau. Een zoektocht op D1 t/m D4 in alle scripts en op het resultaatscherm geeft nul treffers. Bewijs: `sites/wizard/js/niveau.js:41`; `sites/wizard/js/regels.js`; `sites/wizard/js/schermen-a.js:1833-1834`. Soort: (a) voor het begrip, (d) voor de inhoud. Gemeten.

**7. Er is geen D-tabel per datasoort.** De catalogus heeft 2.370 items, elk met één van de vijf soorten, zonder D-klasse en zonder rol voor het Kantoor bij het vaststellen. Bewijs: `sites/wizard/js/catalogus-*.js` (geteld in Node). Soort: (a). Gemeten. De 108 datasoorten uit het onderzoeksbestand zijn niet met de catalogus vergeleken.

**8. De grenzen liggen anders dan in het schema.** Vier afwijkingen:

- BSN telt als gewone persoonsgegevens (klasse 2). Het schema zet "BSN in bulk" op D3. De site kent geen aantal of omvang.
- Klasse 4 komt alleen uit de soort staatsgeheim. Het schema zet ook levensgevaar zonder staatsgeheim op D4, zoals afgeschermde adressen.
- In de oude regels geeft "geheim" altijd SEAL-4.
- De site beoordeelt per kolomnaam, niet de gegevensset als geheel. Combinatieregels tillen een kolom wel tot hooguit klasse 3.

Bewijs: `sites/wizard/js/sealformule-regels.js` (vraag gegevens); `sites/wizard/js/niveau.js:43-45`, `:57-61`; `sites/wizard/js/combinaties.js`. Soort: (d). Gemeten in code. Niet per catalogus-item nagegaan hoe afgeschermde adressen nu zijn ingedeeld.

Een gevolg: simpel hernoemen (klasse 0 en 1 naar D1, 2 naar D2, enzovoort) geeft voor BSN in bulk en afgeschermde adressen een te lage D. De afbeelding vraagt inhoudelijk werk per soort.

#### Stap 3c. Kritikaliteit K1 t/m K4

**9. K1 t/m K4 en de vraag "hoe lang kunnen we zonder" ontbreken.** Scherm 1 heeft precies vier velden: organisatie, tendersoort, onderwerp bij "Anders", en richtlijnen. Er is geen vraag over uitvalduur of kritikaliteit. K-klassen bestaan alleen in Python in PR 20 (`seal-formule/matrix.py`), zonder JavaScript-versie. Soort: (a). Gemeten in de browser.

**10. Stap 0 is een verborgen veld dat niets doet.** Het schema zegt: stap 0 kiest de groep (Kritiek, Kern, Ondersteunend, Onbekend). In de site staat `kritikaliteit` standaard op "kern", zonder invoerveld. De waarde komt alleen uit een voorbeeldcasus of uit de onboarding. Het veld beïnvloedt het voorstel niet: "ondersteunend" en "kritiek" geven voor dezelfde tender allebei SEAL-2. Bewijs: `sites/wizard/js/app.js:19`; `sites/wizard/js/niveau.js:25-36`. Soort: (c). Gemeten in Node.

**11. De site meldt ten onrechte dat het "uw keuze" was.** Op het Controle-scherm staat: "Proceskritikaliteit Kritiek: uw keuze bij het scherm Uitbesteding." Die keuze bestaat op dat scherm niet. Bewijs: `sites/wizard/js/indeling.js:675`. Soort: (d). Gemeten in de browser.

**12. De tijdvraag is onbereikbaar en heeft andere grenzen.** De vraag staat in de code met de grenzen 4 uur, een dag, 3 dagen, een week. Het schema zegt 4 uur, 72 uur, 2 weken, een maand. De vraag hangt aan een ingang die alleen verschijnt als `CS.toonIngangen` waar is, en dat wordt nergens gezet. Bewijs: `sites/wizard/js/sealformule-regels.js` (vraag tijd); `sites/wizard/js/schermen-a.js:301`, `:320`. Soort: (c) en (d). Gemeten.

**13. Vervangbaarheid telt verborgen mee.** De workflow noemt vervangbaarheid als onderdeel van K. In de site is het een vaste waarde per tendersoort uit een kalibratietabel. De ambtenaar ziet of bevestigt hem niet. De bijbehorende bewijsplicht (onderbouwen met een exitplan) wordt berekend maar niet getoond. Bewijs: `sites/wizard/js/niveau.js:25-36`; `sites/wizard/js/schermen-b.js:1052-1073`. Soort: (b). Gemeten.

**14. De tabel dekt 47 van de 107 tendersoorten.** Voor de andere 60 (onder meer heel Sociaal domein, Fysiek en Facilitair) valt de site stil terug op de oude matrix, en zonder gegevens op "geen voorstel". De tabel is bovendien niet door het Kantoor vastgesteld en bevat formulefactoren, geen K-klassen. Bewijs: `sites/wizard/js/sealformule-regels.js` (kalibratie); `sites/wizard/js/niveau.js:67-84`, `:113-118`. Soort: (b). Gemeten (geteld in Node).

**15. Bondgenoten en verdragen tellen niet mee in K.** `docs/workflow/README.md` stap 3 zegt dat ze meetellen. In de site is er geen vraag, geen veld en geen rekenregel. De enige treffers zijn een datasoort in de catalogus en contractteksten. Bewijs: grep op "bondgeno" en "verdrag"; `sites/wizard/js/catalogus-rijk.js:273`. Soort: (a). Gemeten. Let op: het matrixdocument versie 2 parkeert dit juist.

**16. "Onbekend" leidt gewoon tot een niveau.** Het schema zegt: geen niveau, eerst uitzoeken. De oude regels van de site doen dat netjes. De actieve route niet: kolommen met soort "onbekend" worden overgeslagen, en een lege kritikaliteit wordt stil "kern". Gemeten: een casus met "Onbekend 3" op het Controle-scherm krijgt daarna "Voorstel: SEAL-2". Onbekende kolommen verlagen zo in de praktijk het voorstel. Dat is het omgekeerde van "reken met de hoogste waarde". Niets wordt als niet printbaar gemarkeerd. Bewijs: `sites/wizard/js/niveau.js:55`; `sites/wizard/js/schermen-b.js:191-199`, `:1060`. Soort: (d) voor gegevens, (a) voor kritikaliteit. Gemeten in Node en browser.

**17. Onboarding en consensus gebruiken andere schalen.** De workflow noemt onboarding nergens. De site heeft een scherm waar meerdere mensen BIV per gegevenssoort en kritikaliteit in drie klassen per groep tendersoorten scoren. Dat staat in de opslag van één browser, voedt het verborgen veld uit gat 10, en gebruikt geen K1 t/m K4 of D1 t/m D4. Bewijs: `sites/wizard/js/consensus.js:3-9`, `:58-66`; `sites/wizard/js/schermen-onboarding.js:8`. Soort: (d) als het bedoeld is als invoer voor de matrix; anders staat het los van de workflow. Gemeten in code; het scherm is gezien, de beslisregels zijn niet nagelopen.

### Stap 4. Eigen matrix K x D

**18. De matrix is niet aangesloten.** De site rekent met SEAL-formule v3: uitvalimpact U, gegevens G, en acht doelen. De README zegt het zelf: `sites/wizard/js/niveau.js` is de enige plek waar het voorstel ontstaat, en als de matrix klaar is hoeft alleen `voorstel(state)` vervangen te worden. De formule kent bovendien een as "bereik" (soort organisatie) die de workflow niet kent. Bewijs: `sites/wizard/README.md`, kop "Koppeling met de K x D-matrix"; `sites/wizard/js/niveau.js:88-111`. Soort: (a) voor de matrix, (d) voor de rekenwijze. Gemeten.

**19. Er leven meerdere rekenwijzen naast elkaar, met verschillende uitkomsten.**

- Formule v3 op het Indeling-scherm.
- De oude matrix "soort gegevens tegen proceskritikaliteit". Die bepaalt het voorstel voor de 60 niet-gekalibreerde tendersoorten en de labels in de keuzelijsten op het Controle-scherm.
- Het SVB-profiel op het Controle-scherm, dat uit die oude matrix volgt.
- Een vast veld `seal` per tendersoort in de data.

Gemeten verschillen: het vaste veld wijkt bij 14 van de 47 gekalibreerde tendersoorten af van de formule. De casus "BAG-applicatie als dienst" toont eerst "SVB-profiel B" en daarna "Voorstel: SEAL-4". Voor een SaaS-tender met persoonsgegevens en kern-kritikaliteit geeft de formule 2, de oude matrix 3 en de schemamatrix 2. Bewijs: `sites/wizard/js/regels.js:157-164`; `sites/wizard/js/schermen-b.js:1530`; `sites/wizard/js/indeling.js:636-690`; `sites/wizard/js/tenderinvoer.js:28`. Soort: (d). Gemeten in Node en browser. De schemakolom in die vergelijking rust op een eigen aanname van de onderzoeker (stap 0 naar K zonder tijd).

**20. "Hoogste van K en D bepaalt" bestaat niet als regel.** K en D bestaan niet, dus de regel ook niet. Verwant is dat de formule per doel het maximum van U en G neemt en dat de hoogste gegevensklasse telt. Maar U is geen K. Bewijs: `sites/wizard/js/sealformule.js`; `sites/wizard/js/niveau.js:46-63`. Soort: (a) als regel, (b) in de geest. Gemeten.

### Stap 5. SEAL-niveau 0 t/m 4

**21. Bij "eis 3, streef 4" maakt de site er een SEAL-4-eisenset van.** De formule kent het onderscheid tussen eisniveau en streefniveau. De site neemt het streefniveau als hét niveau. Gemeten: een casus met streef 4 en eis 3 krijgt "Voorstel: SEAL-4", de knop "Bevestig SEAL-4" en "SEAL-4: 73 eisen". Dit raakt 9 van de 47 gekalibreerde tendersoorten. Bewijs: `sites/wizard/js/niveau.js:109`. Soort: (d). Gemeten. Het schema noemt de keuze nog open; versie 2 heeft hem beslist.

**22. Het wettelijk minimum voor het niveau staat altijd op 0.** Voorrangsregel 1 van het schema: het wettelijk minimum is altijd de ondergrens. De formule kan dat, met verplichte vindplaats. Maar de bereikbare route vult hard `wettelijk_minimum: 0` in. De vraag "Schrijft een wet een minimumniveau voor?" staat alleen in het onbereikbare formuleblok. Bewijs: `sites/wizard/js/niveau.js:35`; `sites/wizard/js/schermen-formule.js:58-70`. Soort: (c), in de praktijk (a). Gemeten. Wel actief is een verzwaring "ondergrens 3" voor 8 tendersoorten; dat is iets anders dan het wettelijk minimum.

**23. Geen ondergrens 2 en geen profiel als ondergrens.** Alleen een gat tegen versie 2. De site stelt SEAL-1 voor bij 4 van de 47 gekalibreerde soorten en SEAL-0 via de oude matrix. Het SVB-profiel wordt getoond maar niet als ondergrens gebruikt. Bewijs: `sites/wizard/js/indeling.js:669-677`. Soort: (a) tegen versie 2; tegen het schema geen gat. Gemeten.

**24. De ambtenaar kan zonder reden verlagen tot SEAL-0.** De workflow vraagt bij afwijken een reden die naar het Kantoor gaat. In de site accepteert `kies()` elk niveau zonder voorwaarde. Gemeten: voorstel SEAL-4, "Zelf een ander niveau kiezen" op SEAL-0, en direct "SEAL-0: 21 eisen voor het hele systeem" met een actieve downloadknop en een lege onderbouwing. Het Kantoor-mechanisme in de site werkt op eisen, niet op het niveau. Bewijs: `sites/wizard/js/niveau.js:146-151`. Soort: (d). Gemeten in browser en Node.

Samen betekenen gat 22 en 24 dat de voorrangsregel die in het schema bovenaan staat, in de bereikbare site nergens wordt bewaakt.

**25. De uitleg is in formuletaal en verdwijnt op het resultaat.** Op het Indeling-scherm staat "Waarom dit niveau", met U, G en doelen. Vier problemen:

- De letter K betekent daar "vervangen duurt langer dan een jaar" (0 of 1). In de workflow betekent K de kritikaliteitsklasse.
- De ingevulde factoren en hun herkomst (tabel per tendersoort, soort organisatie) worden niet getoond. De ambtenaar ziet "U=2" maar niet waarom.
- Bewijsplicht, marktwaarschuwing en het profiel per doel worden berekend maar niet getoond.
- Het resultaatscherm toont alleen "SEAL-2 (voorstel bevestigd)", zonder redenen.

Bewijs: `sites/wizard/js/niveau.js:97-109`; `sites/wizard/js/schermen-b.js:1052-1073`; `sites/wizard/js/schermen-formule.js:72-101`. Soort: (b) voor uitleg, (a) voor herleidbaarheid naar K en D, (c) voor de herkomst van de invoer. Gemeten.

### Stap 6. SMART-eisen samenvoegen uit de database

**26. Er is geen database.** De workflow vraagt een database die het Kantoor beheert. De bron is een gegenereerd YAML-bestand met 141 eisen dat bij het bouwen als JavaScript in de pagina wordt gebakken. Een wijziging bereikt de ambtenaar alleen via generator, YAML, JavaScript, bouw en opnieuw uitrollen. De eisen staan er bovendien twee keer in, in twee vormen (één voor scherm en CSV, één voor Word). Bewijs: `contracten/regels/eisen.yaml:1-4`; `sites/wizard/tools/regels_naar_js.py:1-18`; `sites/wizard/bouw.py`; `sites/wizard/js/selectieregels.js:4`. Soort: (d). Gemeten: geen netwerkverzoek voor eisen tijdens het draaien.

**27. Geen enkele eis is goedgekeurd.** Het veld `status` heeft de waarden "afgeleid; redteam 9 dec 2026; niet getoetst door jurist" (91 keer), "afgeleid" (32) en "gevonden" (18). Nul keer goedgekeurd. De selectie kijkt niet naar de status. Bewijs: `sites/wizard/js/selectie.js:79-164`; telling op `CS.selectieregels.eisen`. Soort: (d). Gemeten. Wie de workflow letterlijk leest, mag met deze catalogus nul eisen gebruiken.

**28. Geen goedkeurder, datum of versie per eis.** Een eis heeft twintig velden, waaronder bron, reden en motivering, maar geen goedkeurder, goedkeuringsdatum, versie of "geldig vanaf". Het enige versiegegeven geldt voor het hele bestand. Bewijs: `contracten/regels/eisen.yaml:1`; `contracten/regels/selectie.yaml:4`. Soort: (a). Gemeten.

**29. SMART wordt niet vastgelegd en niet gecontroleerd.** Er is geen veld voor norm, termijn of bewijsmiddel en geen controle. Een tekstheuristiek over de 141 eisen geeft: 35 met een vaste norm, 66 met minstens één lege plek `[INVULLEN: ...]`, 48 zonder norm en zonder bewijswoord. Het volledige Word-document van een SEAL-4-casus bevat 234 keer `[INVULLEN:`. De site markeert die plekken, maar telt of blokkeert ze niet. Bewijs: `sites/wizard/js/sjabloon.js:93-97`. Soort: (a) voor de controle, (b) voor de inhoud. Gemeten, maar de tellingen zijn een regex en geen juridische lezing; met een ruimere definitie vallen ze hoger uit.

**30. Het woord SMART komt in de bediening niet voor.** Zie ook gat 43 voor zelf toegevoegde eisen. Bewijs: grep in `schermen-b.js`, `kantoor.js`, `selectie.js`, `sjabloon.js`, `app.js`, `schermen-a.js`, `index.html`. Soort: (a). Gemeten.

**31. "Functionele eis" en "SEAL-eis wint" bestaan niet.** Voorrangsregel 2 van het schema. Het veld `soort` kent alleen artikel en bijlage. Geen van de zeven selectieregels vergelijkt eisen onderling. Er is geen detectie van tegenspraak en dus ook geen melding over wat is weggevallen en waarom. Bewijs: `contracten/regels/selectie.yaml:5-11`; `sites/wizard/js/selectie.js:107-162`. Soort: (a). Gemeten. Wat erop lijkt: de regel R-KERN beschermt kern-eisen tegen wegvallen door andere selectieregels (`sites/wizard/js/selectie.js:37-49`). Dat is voorrang boven regels, niet boven functionele eisen. De workflow definieert "functionele eis" zelf ook niet.

**32. Het wettelijk minimum voor eisen heeft twee strijdige definities.** Op het scherm en in CSV en JSON is alleen een eis met `wettelijk.altijd` beschermd. In Word zijn ook eisen met de voorwaarde "verwerker" of "persoonsgegevens" beschermd. Gevolg, gemeten: de eis `verwerkersrelatie` (AVG artikel 28) is op het scherm weg te halen, de CSV meldt "weggehaald", en hij staat nog in het Word-document. Na het weghalen van alle 68 weghaalbare eisen houdt de CSV 3 eisen over en Word 15, en downloaden blijft toegestaan. Bovendien zijn alle 31 "altijd"-eisen aan een tendersoort gebonden. Voor een algemene inkoop is de ondergrens op het scherm dus leeg. Bewijs: `sites/wizard/js/sjabloon.js:638-643`, `:489-494`; `sites/wizard/js/schermen-b.js:918`, `:926-927`; `sites/wizard/js/kantoor.js:42`; `sites/wizard/js/selectie.js:203`. Soort: (d). Gemeten.

**33. Kern-soevereiniteitseisen zijn vrij weg te halen.** 34 van de 71 eisen in de gemeten casus zijn kern en niet wettelijk. De eis "Plaats van verwerking" weghalen lukt, werkt direct door in Word en blokkeert niets. Het commentaar in de code zegt het letterlijk: "Een weggehaalde eis laat alleen goedgekeurde eisen over en blokkeert dus niet." Bewijs: `sites/wizard/js/kantoor.js:83-84`. Soort: (d). Gemeten.

**34. Open voorwaarde-vragen worden nergens gesteld.** De selectie zet `open_vraag` op een eis waarvan de wettelijke voorwaarde niet is beantwoord, bijvoorbeeld NIS2. De schermen lezen dat veld niet. In vijf van de zes voorbeeldcasussen staan 1 tot 4 open vragen. Bewijs: `sites/wizard/js/selectie.js:145-153`. Soort: (c). Gemeten.

**35. Een deel van de weggevallen eisen staat niet op het scherm.** 36 van de 70 afvallers (regel R-TENDER) zijn onzichtbaar op het scherm en staan alleen in CSV en JSON. Bewijs: `sites/wizard/js/selectie.js:117`. Soort: (b). Gemeten.

### Stap 7. Contractsjabloon met eisen

**36. Twee verborgen routes leveren geen sjabloon.** De routes "Ik weet het niveau al" en "SEAL-formule" en de lichte route staan uit. Wie de eerste toch forceert, krijgt 69 eisen en alleen CSV en JSON: geen Word, geen contractsjabloon, geen print. Bewijs: `sites/wizard/js/schermen-a.js:155`, `:301`, `:320`; `sites/wizard/js/schermen-b.js:1038`. Soort: (c). Gemeten.

**37. Scherm en Word gebruiken twee verschillende selecties.** Het scherm en de CSV gebruiken `CS.selectie.selecteer` (zeven regels). Word gebruikt `CS.sjabloon.selecteer` (alleen niveau, tendersoort en soort). Het scherm meldt "SEAL-4: 71 eisen", het Word-document bevat er 64. Per casus verschillen de sets met één tot drie eisen in beide richtingen, zoals `ict-subverwerkers` alleen op het scherm en `groeipad-seal` alleen in Word. Bewijs: `sites/wizard/js/sjabloon.js:234-246`. Soort: (d). Gemeten. Niet onderzocht welke van de twee per verschil gelijk heeft.

**38. Een weggehaalde eis verdwijnt uit Word zonder reden.** De reden van de ambtenaar staat in de CSV, niet in het document. Het woord "weggehaald" komt in het document niet voor. Een ander artikel blijft verwijzen naar het artikel dat er niet meer in staat. Bewijs: `sites/wizard/js/sjabloon.js:259-308`. Soort: (b) en (d). Gemeten. De workflow eist juist bij deze weglating een reden.

**39. Een zelf toegevoegde eis komt in geen enkel document.** Hij staat alleen in de lijst op het scherm. Niet in Word, niet in CSV, en ook niet nadat de status op goedgekeurd is gezet. Bewijs: `nieuweEis` komt alleen voor in `sites/wizard/js/kantoor.js:57` en `sites/wizard/js/schermen-b.js:935`; `sites/wizard/js/selectie.js:199`. Soort: (d). Gemeten. Samen met gat 62: de ambtenaar wordt geblokkeerd voor een eis die daarna toch niet wordt afgedrukt.

**40. Geen huisstijl, en het Word-bestand is HTML.** De map `contracten/` bevat docx-sjablonen per niveau, ook voor één gemeente. De site verwijst er niet naar. De download is een HTML-document met de extensie `.doc`. Bewijs: `sites/wizard/js/sjabloon.js:147-165`, `:1385-1396`. Soort: (a) voor huisstijl. Gemeten. De docx-bestanden zijn niet geopend of vergeleken.

### Stap 8. Ambtenaar en jurist van de eigen organisatie: eis erbij of eraf, met reden

Het toevoegen en weghalen zelf bestaat en werkt, met verplichte keuze en toelichting. De gaten zitten eromheen.

**41. "Fout in het systeem" heeft geen gevolg.** De workflow zegt: dan moet het overal anders. De keuze wordt opgeslagen en geëxporteerd en verder nergens gelezen, ook niet in Wetwacht. Omgekeerd maakt een goedkeuring door het Kantoor altijd een nieuwe versie van de regelset, ook als de ambtenaar "alleen voor deze tender" koos. De tweedeling uit de workflow bestaat dus alleen als etiket. Bewijs: `sites/wizard/js/kantoor.js:6`, `:28-37`; `wetwacht/terugkoppeling.py:84-99`; `wetwacht/besluiten.py:130`. Soort: (b) en (d). Gemeten.

**42. De reden wordt niet op inhoud getoetst.** Een toelichting van één teken volstaat. Bewijs: `sites/wizard/js/kantoor.js:23-27`. Soort: (b). Gemeten in de browser.

**43. Een nieuwe eis wordt niet op SMART of tegenspraak getoetst.** Een eis met titel "a" en tekst "b" wordt aanvaard. Er is geen vergelijking met bestaande eisen. Bewijs: `sites/wizard/js/kantoor.js:51-60`. Soort: (a). Gemeten in de browser.

**44. Geen rollen, geen accounts, geen naam bij een wijziging.** Het schema zegt "ambtenaar + jurist eigen organisatie". De site kent geen inlog. De opgeslagen wijziging heeft geen naam, functie of rol. De organisatie is een vrij invulveld. Er is geen stap waarin een jurist van de eigen organisatie meeleest. Bewijs: `sites/wizard/js/kantoor.js:28-37`; `sites/wizard/js/schermen-b.js:882-887`; `systeem/src/worker/index.js:55-57`. Soort: (a). Gemeten. Dit raakt het grondprincipe: wie een eis weghaalde, is niet vast te stellen.

**45. Een eis die bij het Kantoor ligt, kan niet bewerkt worden.** Bij een toegevoegde eis is er één knop: "Weer weghalen". De workflow vraagt alleen erbij en eraf, dus tegen `docs/workflow/README.md` is dit geen gat. Het is wel een gat tegen de wens "bij het Kantoor mag bewerkt maar niet geprint worden", die in de opdracht staat en niet letterlijk in de workflow. Bewijs: `sites/wizard/js/schermen-b.js:934-937`. Soort: (a) tegen de wens. Gemeten.

**46. Er zit een tweede, oude aanpasroute in de code met andere redenen.** Die route kent "Rechtmatigheid" en "Alleen voor deze tender of organisatie", laat eistekst bewerken, en schrijft naar "geleerde aanpassingen" in de browser in plaats van naar het Kantoor. Een geleerde tekst wordt bij een volgende tender automatisch toegepast. Dat is een tweede terugkoppellus buiten het Kantoor om. De route is in de gebouwde site niet bereikbaar. De knop "Download geleerde aanpassingen" staat wel op het scherm. Bewijs: `sites/wizard/js/schermen-b.js:726-740`, `:1196-1228`; `sites/wizard/js/leren.js:35-39`; `sites/wizard/js/sjabloon.js:821-829`. Soort: (d) en (c). Gemeten in code; of importeren van geleerde aanpassingen bereikbaar is, is niet gemeten.

**47. Aftekenen bestaat maar is onbereikbaar.** Er is code die naam, functie, tijdstip en een kenmerk over de inhoud vastlegt en een ondertekeningsblok in Word zet. In de gebouwde site is de bediening niet te bereiken. Naam en functie zijn bovendien vrije tekst, en aftekenen is geen voorwaarde voor downloaden. Bewijs: `sites/wizard/js/sjabloon.js:759-768`, `:1348-1352`; `sites/wizard/js/schermen-b.js:853-855`, `:1099-1100`. Soort: (c). Gemeten.

### Stap 9. Het Kantoor, met Wetwacht en de terugkoppeling

**48. Een wijziging gaat nergens heen.** De wachtrij staat in de opslag van één browsertabblad. Er is een kopie in de browser "zodat een backend de wijzigingen later kan inlezen", maar niets leest die. "Naar het Kantoor" is een knop die `terugkoppeling-voor-het-kantoor.json` downloadt; iemand moet dat bestand zelf aanleveren. De enige server in de repository heeft geen routes voor het Kantoor. Bewijs: `sites/wizard/js/kantoor.js:2`, `:97-105`; `sites/wizard/js/geheugen.js:202-209`; `sites/wizard/js/schermen-b.js:899`, `:1362-1369`; `systeem/src/api.js:255-290`. Soort: (b). Gemeten: in een tweede browser is de wachtrij leeg en er gaat geen netwerkverzoek uit.

**49. Het Kantoor heeft geen scherm.** Beoordelen kan alleen via de commandoregel (`python3 -m wetwacht beoordeel`). Een jurist heeft dus een terminal, Python en schrijfrechten op de repository nodig. De adresregel `#stap=kantoor` valt terug op de startpagina. Bewijs: `wetwacht/__main__.py:227-249`. Soort: (c). Gemeten.

**50. De identiteit van de beoordelaar is vrije tekst.** Wetwacht eist naam, rol en reden, weigert de rol ambtenaar en namen die op een AI lijken, en houdt een logboek met hashketen bij. Maar de naam wordt niet gecontroleerd. De hashketen bewijst dat het logboek niet is aangepast, niet wie besloot. Bewijs: `wetwacht/besluiten.py:16-18`, `:37-41`, `:57-79`, `:108-120`. Soort: (b). Gemeten.

**51. Een goedkeuring bereikt de eisenset nooit.** Het schema toont een pijl van het Kantoor terug naar de database: "gelden daarna voor iedereen". Een goedkeuring schrijft een regel in `regelset-wijzigingen.yaml`. Niets leest dat bestand: geen generator, geen `selecteer.py`, geen site. Het ontwerp zegt uitdrukkelijk dat `eisen.yaml` nooit wordt aangeraakt. Een nieuwe eis staat in de overlay als losse tekst, zonder id, titel, niveaus, tendersoorten of bron, en is zo niet om te zetten in een selecteerbare eis. Bewijs: `wetwacht/besluiten.py:4`, `:90-150`; `wetwacht/test_wetwacht.py:157`. Soort: (a) in effect, (b) in opzet. Gemeten door een goedkeuring te draaien.

**52. Versiebeheer en melding aan lopende tenders bestaan alleen op de commandoregel.** Er is een versienummer in de overlay en een commando `overneem`. De site kent geen versie van de eisenset en meldt niets aan een opgeslagen tender. Bewijs: `wetwacht/besluiten.py:98-105`, `:145-153`; `sites/wizard/js/kantoor.js:89-95`. Soort: (c). Gemeten.

**53. Een besluit komt alleen terug via een nieuwe build.** De status van een eigen eis komt uit het ingebakken bestand `sites/wizard/js/kantoor-status.js`. Er is geen import van een besluit in de browser. Een ambtenaar hoort dus nooit iets terug tenzij de hele site opnieuw wordt gepubliceerd. Bewijs: `sites/wizard/js/kantoor.js:72-76`; `sites/wizard/bouw.py:14-19`. Soort: (d). Gemeten.

**54. Een afkeuring is onzichtbaar.** Bij een afgekeurde eis toont de site dezelfde zin als bij een open eis. De reden van de jurist komt niet mee terug. De eis blijft blokkeren tot de ambtenaar hem zelf terugneemt. Bewijs: `sites/wizard/js/schermen-b.js:936`; `sites/wizard/js/kantoor.js:85-86`; `wetwacht/terugkoppeling.py:110-131`. Soort: (d). Gemeten in code.

**55. De sleutel van een terugkoppeling is niet uniek per organisatie.** De site zoekt een besluit terug op tijdstip plus een volgnummer dat in elke browser bij `w-1` begint. Een botsing is onwaarschijnlijk, maar niet uitgesloten. Bewijs: `sites/wizard/js/kantoor.js:16-20`, `:74`. Soort: (b). Gemeten in code.

**56. De getoonde Kantoor-status is demodata, gepresenteerd als echt.** Het statusbestand is gegenereerd uit de demo van Wetwacht, met besluiten van een fictieve jurist. Daardoor toont de site bij 7 eisen van het voorbeeld aan elke gebruiker "Deze eis is nog onderhevig aan wijziging door het Kantoor", zonder het woord demo. Bewijs: `sites/wizard/js/kantoor-status.js:1-156`; `wetwacht/__main__.py:172-173`; `sites/wizard/js/schermen-b.js:928`. Soort: (d). Gemeten in de browser.

**57. Wetwacht draait nog niet elke ochtend.** De ophaal- en koppelcode is echt en deterministisch, met een dagelijkse planning. Maar het workflowbestand staat niet op de standaardbranch, er is geen branch met dagelijkse uitvoer, en de map `wetwacht/data` bestaat niet. De README zegt zelf: "nog niet gedraaid". Of de parsers volledige antwoorden van de bronnen aankunnen, is niet aangetoond; de fixtures zijn ingekort. Bewijs: `.github/workflows/wetwacht.yml:3-42`; `wetwacht/README.md`; `wetwacht/ONTWERP.md:3`. Soort: (b). Gemeten, behalve dat geplande taken alleen vanaf de standaardbranch draaien: dat is bekend gedrag van het platform en hier niet gemeten.

**58. Europees recht valt buiten Wetwacht.** Bewaakt worden vijf Nederlandse wetten en besluiten, twee rechtsgebieden en het Staatsblad. De AVG, NIS2, de Data Act, de AI Act en het Hof van Justitie staan op "later". Juist daar steunen de soevereiniteitseisen op. Bewijs: `wetwacht/bewaking.yaml:1-20`; `wetwacht/koppeltabel.yaml:5-8`. Soort: (b). Gemeten.

**59. Wetwacht-voorstellen zijn in de site niet te zien, en de koppeling is handwerk.** De site toont geen wet, geen uitspraak en geen link; alleen de ene vaste zin per geraakte eis. De dagelijkse taak maakt geen statusbestand en bouwt de site niet. In de demo raken 13 van de 15 open voorstellen geen enkele eis. Eén wetswijziging markeert alle eisen die op die wet steunen. Bewijs: `sites/wizard/js/schermen-b.js:892`, `:928`; `wetwacht/demo/juristenwachtrij.md:1-108`; `wetwacht/koppel.py:33-58`. Soort: (c) voor het scherm, (b) voor de koppeling. Gemeten; dat de verhouding op echte data vergelijkbaar is, is aangenomen.

### Stap 10. Printen en definitief maken

**60. Er is geen stap "definitief maken".** Het woord komt in de bediening niet voor. Er is geen overgang van concept naar definitief. Elk document draagt altijd het stempel "CONCEPT. Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist." en er is geen pad dat het stempel weglaat. Bewijs: `sites/wizard/js/sjabloon.js:128-135`. Soort: (a). Gemeten.

**61. De poort toetst iets anders dan "elke eis rechtmatig".** Voorrangsregel 4 van het schema. De functie `magDownloaden()` telt alleen zelf toegevoegde eisen die nog niet zijn goedgekeurd. Daardoor geldt:

- Zonder eigen toevoeging is alles direct te downloaden, terwijl geen van de 141 eisen als rechtmatig is gemarkeerd (gat 27).
- Weggehaalde eisen blokkeren niet, ook kern-eisen niet (gat 33). De melding zegt dan wel "1 wijziging ligt bij het Kantoor".
- Een eis met een open Wetwacht-voorstel toont "onderhevig aan wijziging" en blokkeert niet.

Bewijs: `sites/wizard/js/kantoor.js:78-88`; `sites/wizard/js/schermen-b.js:709-714`, `:888-891`. Soort: (d). Gemeten. De poort staat omgekeerd aan de workflow: de ongetoetste catalogus telt als rechtmatig en alleen de eigen toevoeging als verdacht.

**62. Eén toegevoegde eis blokkeert alles tot een nieuwe build.** De workflow zegt: printen hoeft niet elke keer langs het Kantoor. In de site blokkeert elke toegevoegde eis alle download- en printknoppen, ook met de reden "alleen voor deze tender". De goedkeuring kan de browser alleen via een nieuwe build bereiken (gat 53). De enige uitweg is de eis terugnemen. Bewijs: `sites/wizard/js/kantoor.js:7`, `:62-67`, `:82-88`. Soort: (d). Gemeten.

**63. De poort lekt.** De blokkade is een vlag op de knoppen; de downloadfuncties controleren zelf niets. In de afdrukweergave van de browser staan de niet-beoordeelde eis en de hele eisenlijst gewoon op de pagina. Bewijs: `sites/wizard/js/sjabloon.js:1398-1414`; `sites/wizard/stijl.css:325-337`. Soort: (b). Gemeten met een nagebootste afdrukweergave; een echte afdruk is niet gemaakt.

**64. Niemand wordt vastgelegd als degene die definitief maakt.** Voorrangsregel 5: ambtenaar of jurist beslist. Er is geen naam, geen handeling, alleen het conceptstempel dat blijft staan. Het archief bewaart tenders zonder status definitief. Bewijs: `sites/wizard/js/schermen-archief.js`; `sites/wizard/js/geheugen.js`. Soort: (a). Gemeten.

### Buiten de tien stappen

**65. Van het crisisdoel met bondgenoten bestaat niets.** `docs/workflow/README.md` vraagt dat elke bondgenoot minstens één functie op SEAL 4 heeft, en dat daarmee geprioriteerd kan worden welke diensten en tenders eerst omhoog moeten. De site heeft geen register van bondgenoten, geen overzicht van functies per niveau, geen prioriteitenlijst en geen veld bij een tender. Het archief toont per tender wel de niveaus, maar alleen binnen één browser en zonder telling of sortering. Bewijs: grep op "bondgeno" en "verdrag" in site, backend, Wetwacht en regels; `sites/wizard/js/geheugen.js:67-108`. Soort: (a). Gemeten. Twee kanttekeningen. De workflow definieert zelf niet wat een bondgenoot of een functie is. En de formule begrenst de minimumeis op 3 "omdat geen aanbieder SEAL-4 aantoonbaar haalt", wat wegstuurt van het doel.

**66. Er is geen gedeeld register per organisatie.** Alles staat in de opslag van één browser, met handmatig exporteren en importeren van een JSON-bestand. De organisatienaam is de sleutel, zonder toegangscontrole. Twee collega's die tegelijk werken, hebben twee waarheden. Bewijs: `sites/wizard/js/geheugen.js:12-30`, `:142-160`. Soort: (b). Gemeten.

**67. Het grondprincipe "niets op verantwoordelijkheid van de AI" wordt door de inhoud niet gehaald.** De techniek houdt zich eraan: selectie en poort zijn deterministisch, zonder taalmodel, en de twee plekken waar een model kan meedoen (vrije tekst omzetten naar velden, bronnen zoeken) doen alleen voorstellen. Het probleem zit in de inhoud. Alle eisteksten zijn met AI opgesteld, door geen jurist getoetst, en gaan zonder menselijke goedkeuring het sjabloon in. Het conceptstempel meldt dat niemand de verantwoordelijkheid heeft genomen; het legt haar niet bij een mens. Er bestaat wel een goedkeuring per eis door een mens, in het aparte onderdeel "Ons systeem". Maar dat is optioneel, staat los van het sjabloon en van de poort, en de goedkeurder is de ambtenaar zelf. Bewijs: `sites/wizard/js/selectie.js:4`; `sites/wizard/js/vertaler.js:3-4`; `sites/wizard/js/ons-systeem.js:356-359`, `:411-415`, `:530`. Soort: (d). Gemeten in code; de externe dienst was niet bereikbaar en is niet gedraaid.

**68. Voor bijna alles in deze lijst bestaat geen test.** Getest zijn de oude matrix, formule v3 tegen de Python-versie, de selectieregels, de functies van de wachtrij, de consensuslogica en Wetwacht op fixtures. Niet getest:

- K, D en de matrix in de site; stap 0 als invoer; de tijdvraag; het wettelijk minimum in de route; het verbod op verlagen; onbekend; streef tegenover eis;
- richtlijn naar eis; SMART; functionele eisen en "SEAL wint"; goedkeuringsstatus per eis;
- gelijkheid van scherm en Word; de twee definities van wettelijk; een toegevoegde eis in de uitvoer; de reden van een weggehaalde eis in Word;
- de poort in de browser, definitief maken, huisstijl;
- het toepassen van de overlay, versies, de dagelijkse taak tegen echte antwoorden;
- bondgenoten.

Geen enkele test gebruikt een browser, en er is geen automatische testrun bij een wijziging. Sommige tests leggen het afwijkende gedrag vast als gewenst, bijvoorbeeld "weggehaalde eis blokkeert niet" (`sites/wizard/tests/test_kantoor.js:57`). Eén Wetwacht-test herschrijft bestanden die in versiebeheer staan (`wetwacht/test_wetwacht.py:162`, `:168`). Soort: (a). Gemeten met grep op trefwoorden; een test onder een andere naam kan gemist zijn.

De groene testrij zegt dus dat de site doet wat de vorige koers vroeg, niet dat de site de workflow van 9 december volgt.

## Waar de drie notities elkaar tegenspreken

- **Tests gedraaid of niet.** De eerste notitie draaide alle 24 testbestanden in `sites/wizard/tests/` en zag ze slagen. De tweede las ze alleen en draaide ze bewust niet. De derde draaide er twee, plus de 25 Wetwacht-tests, en spreekt over "de overige 27 testbestanden"; dat aantal past niet bij 24. Het aantal testbestanden is dus niet eenduidig vastgesteld.
- **Weggehaalde eis in Word.** De derde notitie zegt, op basis van een test, dat een weggehaalde eis uit Word verdwijnt en als afvaller met de reden van de ambtenaar blijft staan. De tweede mat in de pagina: de reden staat alleen in de CSV, niet in Word, en een eis met de voorwaarde "verwerker" blijft in Word staan. Dit rapport volgt de meting in de pagina (gat 32 en 38).
- **Afdrukken via de browser.** De tweede notitie noemt het zichtbare resultaat een aanname. De derde mat het met een nagebootste afdrukweergave. Dit rapport noemt het gemeten in die weergave (gat 63).
- **Demostatus.** De tweede notitie noemt de demodata een vermoeden en beschrijft de negen besluiten als "alle goedgekeurd, geen gevolg". De derde stelt vast dat het demodata is en beschrijft negen eisen met elk één open voorstel en één besluit. Dat het demodata is, staat vast; de precieze inhoud van het bestand is niet eenduidig beschreven.
- **Oude bewerkroute.** De tweede notitie toont waarom de oude route met aftekenen in de build onbereikbaar is. De derde houdt de mogelijkheid open dat hij via een andere stand toch te bereiken is. Dit rapport volgt de tweede, met dat voorbehoud.
- **Minimumeis op het scherm.** De eerste notitie zegt dat het verschil tussen streef en eis en de marktwaarschuwing niet worden getoond. De derde zag op het Indeling-scherm wel de zin dat de minimumeis op 3 is begrensd. Waarschijnlijk staat die zin tussen de redenen op het Indeling-scherm en niet op het resultaatscherm; dat is niet nagegaan.
- **Aantal geblokkeerde knoppen.** Negen acties volgens de tweede notitie, tien knoppen volgens de derde. Niet van belang voor het oordeel.

## Wat wel bestaat

- De categoriekeuze dekt alle 107 tendersoorten in 8 groepen, plus "Anders", en is verplicht (`sites/wizard/js/schermen-a.js:364-384`, `:656`).
- De tendersoort stuurt de gegevensvragen en de verwachte datasoorten. De hoogste gegevensklasse telt.
- Formule v3 is getrouw overgezet uit Python en geeft op het Indeling-scherm een uitleg "waarom dit niveau".
- De eisenselectie is deterministisch, zonder taalmodel, en gelijk aan `selecteer.py`.
- Elke eis heeft een bron, een reden en een motivering. Elke eis die door een regel wegvalt, heeft een reden en een regelnummer.
- Wettelijke eisen staan in Word vooraan onder "Wettelijke ondergrens", met wetsartikel, en kunnen daar niet vervallen.
- Het resultaatscherm levert een contractsjabloon, een programma van eisen, een motivering en een verantwoording, plus CSV en JSON.
- Eis toevoegen en weghalen werkt, met verplichte keuze uit twee redenen en verplichte toelichting.
- De export van de site wordt door Wetwacht ingelezen als open voorstel. Dat is rondgedraaid en werkt.
- Wetwacht heeft echte ophaalcode voor wetgeving, Staatsblad en rechtspraak, een deterministische koppeling met letterlijke reden, en een besluitenlogboek met hashketen waarin een jurist met naam, rol en reden beslist.
- Site en Wetwacht staan op dezelfde branch. Dat is een correctie op een eerdere aanname dat Wetwacht los stond.
- Onboarding, archief en aftekenen bestaan als code.

Het ontbrekende zit vooral in vier dingen: de matrix met K en D, goedkeuring en identiteit, de weg terug van het Kantoor naar de eisenset, en een scherm voor het Kantoor.

## Niet gemeten en aannames

- Het Word-bestand is niet in Word geopend. Onbekend is hoe het oogt, of de redenen voor het niveau erin staan, en of er een waarschuwing in staat bij een zelf verlaagd niveau.
- `sites/wizard/js/sjabloon.js:994-1004` schrijft een "voorbeeldmatrix: soort gegevens tegen kritikaliteit" in een document. Of dat pad in de gegevensroute loopt, is niet getest. Als dat zo is, verwijst het document naar de oude matrix terwijl het niveau uit de formule komt.
- Het verlies van de richtlijnentekst na herladen (gat 2) is uit de code afgeleid.
- De schemakolom in de vergelijking van rekenwijzen (gat 19) rust op een eigen afbeelding van stap 0 naar K, zonder de tijd.
- Waarom de BAG-casus op SEAL-4 uitkomt terwijl hij "vooral openbare registergegevens" heet, is niet uitgezocht.
- De SMART-tellingen (gat 29) zijn een tekstheuristiek. Geen jurist of inkoper heeft de 141 eisen gelezen.
- De docx-sjablonen in `contracten/` zijn niet geopend.
- De externe dienst "Ons systeem" was vanuit de testomgeving niet bereikbaar. Of een taalmodel in de gepubliceerde omgeving wel beschikbaar is, is niet nagegaan.
- Of de drie Wetwacht-bronnen vanaf een runner bereikbaar zijn, is niet geprobeerd. De status van de pull requests op het platform zelf is niet opgevraagd.
- De onboarding is niet doorlopen en de beslisregels van de consensus zijn niet nagelopen.
- Niet gemeten: of een geïmporteerde tender de Kantoor-wachtrij en de blokkade herstelt.
- Niet onderzocht: of de generator van de eisen zelf een goedkeuringsstap kent, en of de Python-formule een bondgenoot-parameter heeft.
- "Geen test" rust op grep. De wens "bewerken wel, printen niet" staat niet letterlijk in de workflow.
- Tijdens de audits veranderde één gecompileerd Python-bestand in `contracten/regels/__pycache__/`, niet door de onderzoekers. Er is geen bronbestand gewijzigd.

## Voorstel voor volgorde

Dit is alleen een voorstel. Er is ongeveer een halve dag tot de deadline. Dat is te kort voor een database, accounts, een server of een Kantoor-scherm. Het voorstel kiest daarom voor: eerst beslissen, dan weghalen wat de jury op het verkeerde been zet, dan pas iets nieuws.

**Eerst, voordat er iets verandert: één besluit.** Kies waartegen de site gemeten wordt: het schema met PR 20, of versie 2 van het matrixdocument. Dat bepaalt gat 12, 16, 21 en 23, en of bondgenoten meetellen (gat 15). Zonder dit besluit is elk werk aan de niveaubepaling een gok.

**Daarna: wat nu onjuist of misleidend op het scherm staat.** Deze punten zijn klein van omvang en groot in de demo.

1. Gat 56: de zin "onderhevig aan wijziging door het Kantoor" op basis van demodata. Weghalen of als demo markeren.
2. Gat 11: de onjuiste melding "uw keuze bij het scherm Uitbesteding".
3. Gat 24: vrij verlagen tot SEAL-0 zonder reden. Minstens een verplichte reden.
4. Gat 19 en 21: profiel B gevolgd door voorstel SEAL-4, en streef 4 dat als harde eis wordt getoond. Eén niveau tonen, of het verschil in één zin uitleggen.
5. Gat 37: "71 eisen" op het scherm tegenover 64 in Word. Minstens het getal laten kloppen met het document.
6. Gat 39 en 62: een toegevoegde eis blokkeert alles en komt daarna in geen document. Voor de demo: geen eis toevoegen, of dit eerst oplossen.

**Dan, alleen als er tijd over is: de matrix zichtbaar maken.** De README noemt één vervangplek (`voorstel(state)` in `sites/wizard/js/niveau.js`), dus technisch is aansluiten klein. Het inhoudelijke werk is groter: een K per tendersoort voor alle 107, een afbeelding van de vijf soorten naar D met de uitzonderingen uit gat 8, en het opruimen van de oude matrix op het Controle-scherm. Een tussenvorm is de uitleg in K en D tonen naast het bestaande voorstel (gat 25). Begin hier niet aan als er donderdagochtend geen ruime marge meer is om te testen. Een half aangesloten matrix is erger dan gat 18.

**Niet meer bouwen voor donderdag, wel eerlijk benoemen in de presentatie.**

- Geen database en geen goedgekeurde eisen (gat 26, 27, 28). Zeg dat de catalogus een concept is en dat goedkeuring de volgende stap is.
- Het Kantoor als bestandsuitwisseling en commandoregel (gat 48 t/m 54). Laat de rondgang zien die werkt: export uit de site, inlezen in Wetwacht, besluit met naam en hashketen.
- Wetwacht draait nog niet dagelijks en dekt nog geen Europees recht (gat 57, 58).
- Richtlijn naar eis, functionele eisen en "SEAL wint" (gat 5, 31). Dit vraagt eerst een gegevensmodel.
- Rollen en identiteit (gat 44, 50), definitief maken (gat 60, 64), het crisisdoel (gat 65).

**Na de hackathon, in deze volgorde.** Eerst status en goedkeurder per eis, met een poort die daarop toetst (gat 27, 28, 61). Dan de weg terug van het Kantoor naar de eisenset (gat 51, 53). Dan één selectie voor scherm en Word en één definitie van wettelijk (gat 32, 37). Dan pas rollen, een Kantoor-scherm en het register voor bondgenoten.

De rode draad voor de jury: de techniek houdt zich al aan "de AI beslist niets", maar de workflow vraagt meer dan dat. Zij vraagt dat een mens aantoonbaar beslist. Dat aantonen is wat de site nog niet kan.
