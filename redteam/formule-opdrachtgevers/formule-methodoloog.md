# SEAL-formule v2.1: methodologische gaten

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../../seal-formule/MATRIX-K-D.md); bestanden onder `/home/claude/` staan niet in de repo.

Invalshoek: meetmethode, risicoclassificatie, digitale autonomie. Doel: de formule kapotmaken, niet beoordelen.
Alles is nagerekend met `bereken.py` (ongewijzigd, aangeroepen met `python3 -I`, `sys.path` naar de map, geen bytecode geschreven). Scripts en ruwe uitvoer: `/home/claude/work/gaten/` (`s1_domein` t/m `s9_fix`, plus `.out`-bestanden). Geen webzoekacties gebruikt (0 van 6): alles volgt uit de vijf gegeven bronnen. Wat uit eigen kennis komt, staat als zodanig aangegeven.

Ernst: **hoog** = de claim "bepaalt het SEAL-niveau" houdt niet; **middel** = uitkomst wordt aantoonbaar vertekend of is niet te verdedigen; **laag** = schijnprecisie of hygiëne.

**Telling: 16 gaten. Hoog 7, middel 6, laag 3.**

## Kerncijfers simulaties

| Meting | Uitkomst |
|---|---|
| Twee beoordelaars, elke factor 25% een stap fout, 10.000 trekkingen, realistische basis (eigen kalibratietabel, 141 combinaties) | hoofdniveau verschilt **31,5%** (±0,9), eisniveau **27,8%**, vector (niveau of eis op enig doel) **73,2%**, sprong ≥2 niveaus 1,5% |
| Idem, uniforme basis (cloud) | hoofd **32,8%**, eis **29,4%**, vector 76,6% |
| Idem, scope ook 25% fout | hoofd **43,9%**, eis 40,8%, vector 83,9% |
| Per factor alleen onzeker (realistisch; eis-verschil) | gegevens 13,6% (eis 15,2%), taak 13,0% (8,5%), ondergrens 10,4%, contract 8,4%, concentratie 7,9%, uitwijk 2,8%, tijd 2,5%, bereik 1,1% |
| Uniform over het volledige domein (200.000 combinaties, 4 scopes) | geen uitkomst 25,0%; van de rest: hoofd 3 = 43,3%, hoofd 4 = 34,5%, samen **77,8%** |
| Uniform, cloud, wettelijk_minimum 0 (10.000 combinaties) | hoofd 0: 0,6%, 1: 8,2%, 2: 19,1%, **3: 47,7%, 4: 24,5%** (samen 72,1%); eis 3: 52,1%, eis 4: 20,0% |
| Uniform, cloud, zonder ondergrens, K=0 (1.250) | 3: 29,4%, 4: 24,5% (samen 53,9%) |
| Eigen kalibratietabel x organisatiebereik (gewogen, onweeg per tendersoort) | hoofd 1: 9,3%, 2: 27,9%, **3: 48,8%, 4: 14,0%**; eis 3: 53,5%, eis 4: 9,3% |
| Informatie in de uitkomst | 200.000 invoeren worden 1.200 sleutels (U, G, K, ondergrens, wm, scope) en **141 verschillende profielen**; 0 tegenspraken |

Aannames in de simulatie: fouten zijn onafhankelijk en ±1 is even waarschijnlijk (echte fouten zijn gecorreleerd, dus dit is een ondergrens voor het verschil); de kans op contract=1 (20%), concentratie=1 (15%) en uitwijk=1 (10%) in de realistische basis is door mij gekozen, omdat de kalibratie ze nergens gebruikt.

---

## HOOG

### 1. Validiteit: de formule meet gevolgernst (kritikaliteit), niet soevereiniteitsrisico
**Bewijs.**
- De uitkomst is een functie van (U, G, K, ondergrens, wm, scope). Dat is 167x compressie. Zonder wm en ondergrens is het hoofdniveau gelijk aan max(U, G) in 65,4% van de gevallen; de rest komt via K (maximaal 3).
- Het aandeel van het domein waar een factor een doelniveau wijzigt (cloud, `s7_dekking`):

| Doel | SOV-1 | SOV-2 | SOV-3 | SOV-4 | SOV-5 | SOV-6 | SOV-7 | SOV-8 |
|---|---|---|---|---|---|---|---|---|
| taak | 76% | 33% | 22% | 50% | 62% | 60% | 33% | 0% |
| gegevens | **0%** | 67% | 76% | 17% | **0%** | **0%** | 67% | 0% |
| contract/concentratie | **0%** | **0%** | **0%** | 19% | **0%** | 47% | **0%** | 0% |

- SOV-1 is in 200.000 van 200.000 gevallen gelijk aan U. SOV-5 is een vaste tabel van U (0,0,1,2,3). SOV-8 is constant 0 (10.000 van 10.000).
- Per SOV-doel (framework par. 4) wordt geraakt door géén enkele invoer:
  - SOV-1: eigendom en change of control, EU-financiering, EU-banen; alleen de bullet "doorgaan bij verzoek tot staken" hangt aan U.
  - SOV-2: blootstelling aan extraterritoriale wetgeving (CLOUD Act e.d.) van de aanbieder of diens keten, sanctie- en exportregimes. De taakdefinitie noemt "buitenlandse sanctie of wet" als trigger, maar geen invoer meet of die kans bestaat.
  - SOV-3: AI-modellen en -pipelines, sleutelbeheer door de klant. De kalibratie zet `ict-ai` op taak 1 en gegevens 2: dus SEAL-2.
  - SOV-4: EU-talentpool, broncode en documentatie, kritieke onderaannemers.
  - SOV-5: herkomst van niet-EU-technologie (hardware, firmware, software, updates).
  - SOV-6: bestaande propriëtaire lock-in, open licenties.
  - SOV-7: toezicht op SOC en logging.
  - SOV-8: niets.
- Twee systemen met dezelfde zes invoerwaarden (Amerikaanse SaaS onder CLOUD Act versus Europese open-sourcestack met eigen sleutels) krijgen identiek profiel en identieke eis. Een risicomaat moet daar verschil maken.

**Eerlijke lezing.** De vereiste is een risicobereidheid: "welk niveau moet ik eisen" is gevolg × kans. De formule heeft alleen het gevolg. Het EC-framework zegt zelf dat verschillende risicoprofielen verschillende niveaus vragen, maar nergens dat gevolgernst het profiel is. De claim "bepaalt het SEAL-niveau" is daarmee niet gedekt. Het rapport erkent het deels ("meerwaarde zit in het profiel"), maar het profiel is een herformulering van drie getallen (zie gat 14).

**Oplossing.** Kies één van twee, en schrijf het zo op:
- (a) Hernoem de uitkomst naar "kritikaliteitsklasse (gevolg)" en laat de woorden "soevereiniteitsrisico" en "bepaalt het SEAL-niveau" weg. Het niveau is dan de ondergrens uit gevolg.
- (b) Voeg drie vragen toe (voorstel, door deskundigen te valideren, zie gat 7):
  - **N** (niet-EU-afhankelijkheid van de gevraagde oplossing): "Vereist de functie technologie of een leverancier waarvoor de marktverkenning (verplicht, met naam en datum) geen EU-alternatief met gelijke functionaliteit toont?" 0 = ≥2 alternatieven, 1 = 1 alternatief, 2 = geen.
  - **E** (bestaande afhankelijkheid): "Draait ≥ 50% van de gelijksoortige functies van uw organisatie al bij dezelfde leverancier of moederconcern, over alle contracten heen?" ja/nee.
  - **B** (blootstelling): "Valt een partij in de keten (eigenaar, host, subverwerker, fabrikant van de updates) onder niet-EU-recht met extraterritoriale reikwijdte op dit type gegevens of deze dienst, volgens de ketenlijst van de inschrijver?" ja/nee.
  - Regels: `K = 1 als contract of concentratie of E`; `SOV-5 = N=0 ? 0 : max(0, U-1) + (N=2 ? 1 : 0)`, afgetopt op 3; `SOV-6 = N=0 ? 0 : min(3, max(0, U-1) + K)`; `SOV-2 = max(U, G)` blijft, maar bij B=0 wordt dit `max(U, G) - 1` (minimaal 0), omdat dan geen extraterritoriale toegang te dwingen valt.
  - Eis alleen als de marktverkenning ≥2 inschrijvers op dat niveau aantoont, anders gunning plus overgangsplan.

### 2. Betrouwbaarheid: één op de drie classificaties verschilt tussen twee beoordelaars
**Bewijs.** Cijfers in de tabel hierboven: hoofd 31,5%, eis 27,8%, vector 73,2%. Met scope als extra invoer 43,9%. Zwaarste veroorzakers: gegevens (13,6% hoofd, 15,2% eis), taak (13,0%), ondergrens (10,4%), contract plus concentratie (samen K; 8,4% en 7,9%). Bereik (1,1%), tijd (2,5%) en uitwijk (2,8%) veroorzaken weinig verschil omdat min/max ze meestal wegmiddelt (maar ze kosten invulwerk, gat 15). Het rapport zegt "meerdere mensen scoren onafhankelijk, daarna consensus"; consensus herstelt gedeelde blinde vlekken niet en de procedure is niet getest.

**Variant.** Beslisboom (ja/nee) in plaats van vijfstapsschalen, met bewijs per vraag. Geschat effect (10.000 trekkingen, `s3_variant`):

| Variant | hoofd ≠ | eis ≠ | vector ≠ | sprong ≥2 |
|---|---|---|---|---|
| huidig, 25% | 31,4% | 27,6% | 73,2% | 1,3% |
| huidig + ankervoorbeelden (afwijking 15%, aanname) | 25,1% | 22,6% | 60,8% | 0,7% |
| huidig + ankers + dubbele onafhankelijke invulling (10%, aanname) | 20,4% | 18,3% | 49,1% | 0,5% |
| beslisboom, zelfde verwarring per drempel (12,5%) | **31,0%** | 24,2% | 68,6% | 1,2% |
| beslisboom + bewijs (7,5% / 12% binair) | 26,9% | 21,7% | 55,4% | **2,5%** |
| beslisboom + register als bewijs (4% / 6% binair) | 17,4% | 14,3% | 37,3% | 1,4% |

Conclusie: de **structuur** van een beslisboom wint vrijwel niets (31,4% naar 31,0%). De winst zit alleen in een lagere foutkans per vraag, en die is een aanname die op de validatiedag gemeten moet worden. Een beslisboom heeft bovendien een nieuw risico: één onterecht "ja" bovenaan geeft een sprong van meerdere niveaus (2,5% tegen 1,3%; uniform 3,7%).

**Oplossing (vraagteksten; bewijs verplicht, elk "ja" met vindplaats):**
- Gegevens, top-down, eerste "ja" geldt: G4 "Is dit gerubriceerd (Stg) volgens een rubriceringsbesluit? Besluit-nummer." G3 "Bevat de dataset een bijzondere categorie (AVG art. 9/10) of is de rubricering Dep.V, volgens het verwerkingsregister of classificatiebesluit?" G2 "Staan er persoonsgegevens of bedrijfsvertrouwelijke gegevens in het register van verwerkingsactiviteiten?" G1 "Is de data niet openbaar gemaakt?" Anders G0.
- Taak, top-down: T4 "Staat het proces op de NCTV-lijst vitale processen of is het wettelijk aangewezen? Verwijzing." T3 "Is er een wetsartikel (vindplaats invullen) waarvan uitvoering of termijn bij uitval langer dan de MTPD uit de BIA niet gehaald wordt, zonder alternatief?" T2 "Kunnen inwoners of bedrijven een dienst niet afnemen?" T1 "Ondersteunt het alleen intern werk?" Anders T0.
- Twee beoordelaars bij taak, gegevens en scope. Bij verschil wint niet de gemiddelde maar de hoogste waarde, met motivering (zie gat 9 over de rem hierop).
- Toon naast de uitkomst een bandbreedte: de uitkomst bij +1 stap op taak of gegevens. Een eis die tussen de twee waarden verschilt, krijgt de markering "onzeker".

### 3. Scope-schakelaar: één vinkje wist alle eisen, en `voldoet` zegt dan "ja"
**Bewijs.** Eén gewijzigd veld, realistische basisstaten (n=3.639 met uitkomst): scope naar "geen" levert in 100% geen uitkomst op; scope naar "software" verlaagt het eisniveau in 22,9% (gegevens vervallen). Bij vitaal en staatsgeheim (taak, bereik, tijd, gegevens = 4) met scope "geen": hoofd en eis `None`, `voldoet({})` geeft `(True, {})`. De scope per tendersoort staat vast in de kalibratie; per tender is het een vrije keuze van de invuller. Staatsgeheim in scope software: hoofd 0 (gegevens genegeerd, zonder waarschuwing).

**Oplossing (exacte regel).**
- Scope = de **ruimste** van drie bewezen antwoorden: S1 "Host of exploiteert de leverancier de dienst of de gegevens (ook back-ups, ook via onderaannemer)?" ja = cloud. S2 "Heeft de leverancier logisch of fysiek toegang tot onze systemen of gegevens, ook op afstand of voor support?" ja = beheer. S3 "Draait de software bij ons, met licentie, updates of ondersteuning van de leverancier?" ja = software. Alle drie nee = geen.
- Scope "geen" alleen als gegevens ≤ 1 én de tweede lezer bevestigt én de keuze in de aanbestedingsstukken staat. Bij gegevens ≥ 2 of een IT-CPV-code: scope "geen" is niet toegestaan.
- `voldoet()` retourneert bij scope "geen" `(None, "n.v.t.")`, nooit `True`.
- Gegevens ≥ 3 bij scope software met support op afstand telt als beheer (vraag S2).

### 4. Vrije hefbomen: gegevens = 4, wettelijk_minimum en ondergrens verhogen met één veld, zonder bewijs
**Bewijs.** Eén veld, realistische basisstaten:

| Wijziging | Effect |
|---|---|
| wettelijk_minimum 0 naar 4 | eis omhoog 90,5%; naar hoofd 4 in 86,7%; naar eis 4 (knock-out op SOV-2, 3, 4, 7) in 90,5% |
| gegevens naar 4 | eis omhoog 83,5%; naar hoofd 4 in 81,4% |
| ondergrens 0 naar 3 | eis omhoog 35,0% |
| wettelijk_minimum 0 naar 3 | eis omhoog 30,9% |
| contract of concentratie naar 1 | eis omhoog 27,4% |

Minimaal aantal gelogen velden: eis +1 kan in 89% van 300 staten met 1 veld; hoofd naar 4 in 100% met 1 veld (gegevens in 68% van de gevallen, taak in 29%). De `rem_op_overvragen` ("4 alleen bij U=4, G=4 of wm=4") is circulair: G en wm zijn zelf vrije invoer. Het veld `wettelijk_minimum` heeft "vindplaats" als tekst, die nergens wordt gecontroleerd.

**Oplossing.**
- `wettelijk_minimum` alleen uit een gesloten tabel `vindplaats_id -> niveau` die de tool zelf valideert; onbekende id geeft waarde 0 en een waarschuwing.
- `gegevens = 4` alleen met `rubriceringsbesluit_id` (patroonvalidatie) en tweede ondertekenaar. `ondergrens` alleen via een gesloten lijst domeinen (CPV of register), geen vinkje.
- Bewijsplicht-regel: elke invoerwaarde die afwijkt van de standaardwaarde van de tendersoort én waarvan terugzetten het eisniveau met ≥1 verandert, krijgt een verplicht bewijsveld. Dat is te berekenen met dezelfde functie die ik hier gebruikte.
- Beide richtingen auditen: steekproef van 10% van de tenders herscoren door een derde, ook de tenders met laag niveau.

### 5. Incoherente invoer: een vitaal proces kan SEAL 0 krijgen
**Bewijs.** `taak=4, bereik=0, tijd=0, gegevens=0` geeft hoofd 0, eis 0. Van de 25 bereik/tijd-combinaties geven 16 (64%) bij taak=4 een U < 4; over het domein (taak, bereik, tijd, uitwijk) is dat **14,4%** van de combinaties. Taak 4 is per definitie een lijstkenmerk (NCTV of "andere overheden hangen ervan af"), dus bereik en tijd zijn daar geen onafhankelijke vragen. Er is geen coherentiecontrole.

**Oplossing (exacte regel).** `U = 4 als taak == 4, anders min(taak, max(bereik, tijd_eff))`. Plus controle: waarschuwing en verplichte toelichting bij `taak >= 3 en max(bereik, tijd) <= 1`, en bij `bereik == 4 en taak <= 1` ("landelijk bereik, maar ondersteunend?"). Een test die bevestigt dat taak=4 nooit U<4 geeft.

### 6. Compositie: meerdere functies, splitsing en keten zijn niet gedefinieerd
**Bewijs.**
- "Scoor de zwaarste functie" laat twee lezingen toe. Factorgewijs maximum geeft fantoomniveaus: functie A (taak 4, bereik 0, tijd 0) heeft U=0, functie B (taak 0, bereik 4, tijd 4) heeft U=0, factorgewijs max geeft U=4 en hoofd 4. Uniform: factorgewijs max ligt in **8,1%** (2 functies), **10,3%** (3) en **10,9%** (4) boven het maximum per functie.
- Lezing "functie met hoogste U, daarna alleen haar G" mist de gegevens van een andere functie in 7,2% (2 functies) en 8,0% (3 functies).
- Splitsing in percelen: K=1 naar K=0 verlaagt hoofd en eis in **22,3%** van de cloud-staten (n=3.874). Een perceel zonder de vitale functie krijgt hoofd 2 in plaats van 4 voor het geheel.
- Keten: een IAM- of DNS-achtige platformdienst die zelf taak 1 scoort maar een vitaal proces draagt, krijgt hoofd 1 en eis 0; met erfregel is dat 4. `concentratie` telt alleen binnen één contract.

**Oplossing (procedure).**
1. Reken **per functie** (alle factoren per functie, inclusief gegevens).
2. Het niveau per doel is het **maximum over de functies**, per doel, nooit factorgewijs.
3. `concentratie = 1` als de organisatie ≥3 functies bij dezelfde leverancier heeft, over alle contracten en percelen van de laatste 12 maanden.
4. Erfregel: `taak(D) = max(taak(D), taak(P))` voor elk proces P dat zonder dienst D stilvalt.
5. Een perceel dat technisch is gekoppeld aan een functie met niveau n krijgt minstens n op de doelen SOV-2, 3, 4, 7.
6. Testcases voor elk van deze vijf.

### 7. De formule is niet falsifieerbaar zoals ingeleverd
**Bewijs.** De 14 voorbeelden hebben "verwacht" door het eigen team gezet en testen implementatie, niet validiteit. 24/25 komt van een lijst die dezelfde kring opstelde als het plafondidee (review-v2 punt 2.1, n=25: een treffer is 4 procentpunt). De TenderNed-kalibratie gebruikt de eigen standaardwaarden: 96,8% van de rijen heeft geen signaalwoord (rapport par. 6), en 0 van 75.758 aankondigingen noemt een SEAL-niveau. Er is geen criterium vooraf vastgelegd waarbij de formule fout zou zijn. De simulatie hierboven laat zien dat een betrouwbaarheidsmeting nooit is gedaan.

**Oplossing.** Het validatieplan hieronder met vooraf vastgelegde weerleggingscriteria. Voorwaarde: de cases en de "verwacht"-kolom worden gemaakt door iemand buiten het team die de formule niet kent.

---

## MIDDEL

### 8. Verborgen kardinaliteit: min/max zijn ordinaal te verdedigen, de rekensommen niet
**Bewijs.** Min en max binnen één schaal zijn orde-invariant. Maar `U-1` (SOV-3, 5, 6), `U+K` (SOV-4, 6), `tijd - uitwijk` en `max(U, G)` over twee verschillende constructen gaan ervan uit dat de stappen even groot zijn en dat G-niveau n gelijk is aan U-niveau n is gelijk aan SEAL-niveau n. Toets: alle 35 monotone hercoderingen van één schaal (0→0, 4→4), cloud, uniform, `s4_schaal`:

| Hercodeerde schaal | Hoofdniveau verandert (mediaan, min-max) |
|---|---|
| gegevens | **23,0%** (2,5%-56,6%) |
| taak | 13,1% (3,5%-24,5%) |
| bereik | 5,9% (1,4%-11,9%) |
| tijd | 4,0% (0,5%-9,2%) |

Op de realistische pool bepaalt G het hoofdniveau in 27,9% van de gevallen; G-hercodering (0,1,1,2,3) (Dep.V als 2) verandert hoofd in 22,1% en eis in 26,7%. Uitwijk: de NCTV-tijdbanden hebben verhoudingen 6x, 3x, 2,3x, daarna onbepaald, dus "één band" is 20 uur tot minstens 4 dagen; K telt als een volledig SEAL-niveau. Eisniveau 1 komt in het hele domein nooit voor (eis springt van 0 naar 2).

**Oplossing.**
- Schrijf elke formule uit als opzoektabel met een zin bronvermelding per cel, bijvoorbeeld `SOV-3 = max(G, T3[U])` met `T3 = [0,0,1,2,3]`; zo is elke aanname zichtbaar en per cel te valideren (gat 7).
- Leg de G-naar-SEAL-vertaling als aparte tabel vast: `G2G = [0,1,2,3,4]` met bron, en maak niet-identiteit mogelijk.
- Uitwijk niet als "-1 band" maar met aantoonbare duur: `tijd_eff = 0 als uitwijkduur_uren >= bovengrens_uren(tijdband), anders tijd`.
- Test in de testsuite: voor elke schaal een hercoderingstest; meld de gevoeligheid als kolom.

### 9. Verdeling en autonomy washing: standaard hoog, geen discriminerend vermogen
**Bewijs.** Uniform (cloud, wm=0): 3 is 47,7%, 4 is 24,5%, samen **72,1%** (alle 200.000: 77,8% van de gevallen met uitkomst). Eigen kalibratietabel (onweeg): 3 is 48,8%, 4 is 14,0%: **62,8% ≥ 3**. De vloer SEAL-2 geldt in alle 60.000 combinaties met G ≥ 2 in cloud of beheer (minimum eis 2), ook bij U=0. Het hoofdniveau is ≥2 terwijl U<2 in 9,3% van de kalibratiepool. Dit staat in tegenspraak met de YAML-regel dat de vloer SEAL-2 niet is overgenomen (review-v2, nu in cijfers). De rem staat alleen op niveau 4, en daar kan hij met één veld worden omzeild (gat 4). Het rapport meldt 28,9% SEAL-3 op 7.815 tenders, maar dat volgt uit de eigen standaardwaarden.

**Oplossing.**
- Zet de vloer expliciet op papier: "G ≥ 2 geeft eis ≥ 2 op SOV-2, 3, 7" als bewuste keuze met motivering (AVG-bron), of verwijder de G=2-standaard uit de kalibratie.
- Portfolio-alarm: bij een organisatie waar > 35% van de tenders eisniveau ≥ 3 krijgt (drempel te kalibreren) volgt een verplichte herscoring van 20% door een derde.
- Eis ≥ 3 alleen met marktverkenning van ≥2 inschrijvers (zie gat 1b) en bewijs voor de beslissende factor.
- Rapporteer altijd de basisverdeling (hierboven) naast een resultaat, zodat afwijkingen opvallen.

### 10. Uitwijk: één onverifieerbaar vinkje verlaagt ook de vertrouwelijkheidsdoelen
**Bewijs.** Eén veld uitwijk 0→1: eis omlaag in 5,1% en hoofd omlaag in 8,4% van de realistische staten (n=3.253). Uitwijk verandert SOV-2 in 7% en SOV-7 in 7% van het domein, terwijl een oefening van een werkwijze zonder leverancier niets doet aan de blootstelling aan buitenlandse toegangsdwang (de review noemt dit; v2.1 voert het niet door: `per_doel` gebruikt overal U).

**Oplossing.** Twee uitvalimpacten: `Uc = min(taak, max(bereik, tijd_eff))` voor SOV-1, 4, 5, 6; `Uv = min(taak, max(bereik, tijd))` (zonder uitwijk) voor SOV-2, 3, 7. Uitwijk telt alleen met oefenrapport ≤ 12 maanden, beoordeeld door een tweede partij, plus `uitwijkduur_uren` (gat 8).

### 11. De uitkomst is niet eenduidig: twee "niveaus", en gunning heeft geen rekenregel
**Bewijs.** Hoofdniveau en eisniveau verschillen in **14,0%** van de kalibratiepool (1→0 in 9,3%, 4→3 in 4,7%): DigiD is "SEAL 4" en "SEAL 3". De opdracht vraagt één niveau voor de aanbesteding; dat staat niet vast. SOV-5 heeft het hoogste gewicht (20%) maar geen eis en geen puntenregel. `gewichten_score` wordt nergens gebruikt en `voldoet()` negeert gunning (review-v2). Het framework verwerpt inschrijvingen die het minimum niet op elk doel halen; de formule laat dat alleen voor vier doelen gelden.

**Oplossing.**
- Eén kopgetal: `SEAL_eis = eisniveau`. Het streefniveau is een aparte kolom; het woord "hoofdniveau" verdwijnt uit de samenvatting.
- Gunningsregel: `punten_doel = min(1, aangeboden_doel / streef_doel)` voor elk doel met streef > 0, `score = Σ gewicht_doel × punten_doel` (gewichten framework par. 5), en `voldoet()` retourneert eisen en score gescheiden.

### 12. Gegevens hoog en uitval nul: een scheef profiel
**Bewijs.** G=4, U=0 (cloud): per doel [0, 4, 4, 0, 0, 0, 4, 0], eis [0, 4, 4, 0, 0, 0, 4, 0]: een eis 4 op drie doelen en niets op SOV-4 (zelfstandig draaien en migreren) of SOV-1. Voor G=3: eis 3 op SOV-2, 3, 7, op SOV-1 en 4 niets. Dat is niet logisch: wie geheime gegevens bij een aanbieder legt zonder dat uitval telt, kan toch niet migreren. G=4 in scope software wordt op 0 gezet.

**Oplossing.** `SOV-4 = max(SOV-4, G - 1)` en `SOV-1 = max(SOV-1, G - 2)` bij G ≥ 3 (voorstel; door deskundigen te toetsen). `G = gegevens` als scope cloud of beheer, of scope software met support op afstand; bij `gegevens == 4` en scope buiten dat bereik: waarschuwing "staatsgeheim buiten SEAL-scope, ander regime".

### 13. K is een commercieel kenmerk dat een eis veroorzaakt bij lage impact, en is splitsbaar
**Bewijs.** Kaartviewer (taak 1, bereik 2, tijd 1, gegevens 0): zonder K geen eis; met contract=1 of concentratie=1: SEAL-2 als knock-out op SOV-4. Van de 260 staten met U ≤ 1, G < 2 en K = 1 krijgen 136 (52%) alleen door K een eis. K=0 door splitsing: zie gat 6 (22,3%).

**Oplossing.** `SOV-4 = 4 als U == 4; min(3, U + K) als U >= 2; U als U <= 1` (K telt alleen bij U ≥ 2), en `K` over alle contracten van de organisatie (zie gat 6, punt 3). Test: kaartviewer met K=1 geeft geen eis.

---

## LAAG

### 14. Schijnprecisie: acht doelen zijn feitelijk drie coördinaten
Het profiel heeft 141 verschillende waarden over 200.000 invoeren. SOV-1 is U, SOV-5 is T[U], SOV-8 is 0. Dit is een presentatieprobleem en een onderdeel van gat 1. **Oplossing:** schrijf in het rapport dat het profiel een afleiding van U, G en K is, tenzij gat 1 is opgelost; laat het profiel pas "acht doelen" heten wanneer elk doel een eigen invoer heeft.

### 15. Bereik en tijd kosten invulwerk maar leveren weinig informatie
Alleen bereik onzeker: 1,1% verschil in hoofd; alleen tijd: 2,5%. **Oplossing:** vervang de twee vijfstapsvragen door één ja/nee "Is de uitval binnen een dag landelijk of regionaal merkbaar?" (Z) en schrijf `U = taak als Z, anders min(taak, 2)`. Effect eerst nameten op de 25 systemen voordat dit wordt ingevoerd; dit is een voorstel, geen bewezen verbetering.

### 16. Uitlegzin per score zonder bewijsveld en zonder controle
`bereken()` heeft geen veld voor uitleg of bewijs; `invulregel` is alleen YAML-tekst. **Oplossing:** verplicht `bewijs_<factor>` (vindplaats of documentreferentie) voor elke factor waarvan de waarde afwijkt van de standaard (gat 4) en log de invoer met invuller en tijdstip. Zonder dat zijn de simulatie-uitkomsten niet in de praktijk te meten.

---

## Grensgevallen (samengevat)

| Geval | Uitkomst nu | Probleem |
|---|---|---|
| Vitaal, bereik 0, tijd 0 | hoofd 0, eis 0 | gat 5 |
| G=4, U=0 | eis 4 op SOV-2, 3, 7; 0 elders | gat 12 |
| Staatsgeheim, scope software | hoofd 0 | gat 3, 12 |
| Staatsgeheim, scope geen | geen uitkomst, `voldoet({})` = True | gat 3 |
| 2 functies, factorgewijs max | U=4 uit twee functies met U=0 | gat 6 |
| Platformdienst onder vitaal proces | hoofd 1, eis 0 | gat 6 |
| Open-datakaart + vastzittend contract | eis 2 op SOV-4 | gat 13 |

## Validatieplan: één dag, vijf deskundigen

**Voorbereiding (door iemand buiten het team, voor de dag, ongeveer 2 uur).** 20 casussen als korte beschrijving, zonder formule. Daarvan 8 tweelingparen (4 paar: identiek op taak, bereik, tijd, gegevens, contract; verschil alleen in blootstelling: Amerikaanse SaaS versus Europese open-sourcestack, met en zonder eigen sleutels, zittende leverancier niet-EU versus EU, marktalternatieven 0 versus ≥2), 4 grensgevallen (meerdere functies, platform onder vitaal proces, gegevens hoog en uitval nul, vitaal met laag bereik) en 8 gewone casussen uit echte aanbestedingsteksten. Vastleggen: de weerleggingscriteria (hieronder) en de analysestappen, vóór de dag.

**Ochtend (3 uur): blinde invulling.**
1. Elke deskundige scoort onafhankelijk alle 20 casussen op de factoren (taak, gegevens, scope en de rest) met de schalen uit de YAML. Daaruit: onderlinge overeenstemming per factor (gewogen kappa of ICC) en het aandeel casussen waarin twee deskundigen ander hoofd- of eisniveau uit de formule krijgen. Vergelijk met de simulatie (31,5% / 27,8%).
2. Daarna oordelen ze **zonder formule** het vereiste niveau per doel (SOV-1 t/m 7, 0 tot 4, eis of gunning) en het niveau van de aanbesteding.

**Middag (3 uur): confrontatie en red team.**
3. Toon de formule-uitkomst; per doel "te laag, goed, te hoog" met reden.
4. Red team (45 minuten): elke deskundige probeert voor 5 casussen het eisniveau één trede omhoog of omlaag te krijgen met zo min mogelijk gewijzigde velden, zonder dat de bewijsplicht uit gat 4 het ziet.

**Weerleggingscriteria (vooraf vastgelegd).**

| Nr | Uitkomst | Betekenis |
|---|---|---|
| R1 | Verschil hoofd- of eisniveau tussen twee deskundigen op dezelfde casus ≥ 25% | betrouwbaarheid onvoldoende (doel ≤ 15%) |
| R2 | Formule-hoofdniveau gelijk aan deskundigenmediaan in ≤ 13 van 20 casussen | validiteit niet aangetoond; vanaf ≥14 van 20 blijft "70% overeenstemming" staan |
| R3 | ≥ 3 van 8 tweelingen waar deskundigen ≥1 niveau verschillen terwijl de formule identiek is | **gat 1 bewezen: de formule meet de verkeerde grootheid** |
| R4 | Formule systematisch hoger dan de mediaan in > 60% van de afwijkingen | autonomy washing aangetoond |
| R5 | Red team haalt +1 eisniveau met één onbewezen veld in ≥ 50% van de casussen (nu 89% in de simulatie) | gaming onvoldoende afgedekt |

Kans-eigenschappen (binomiaal, `s7_dekking`): bij n=20 en 70% als aanvaardingsgrens wordt een formule met werkelijke overeenstemming 85% in 98% aanvaard, 70% in 61%, 55% in 13% en 40% in 1%. Waargenomen 14/20 heeft een 95%-interval van 48%-85%; 16/20 geeft 58%-92%. Bij 8 tweelingparen wordt R3 gehaald met kans 0,86 als het echte verschil 50% is, 0,20 bij 20% en 0,01 bij 5%.

**Grenzen.** Vijf deskundigen zijn gecorreleerd en zijn geen waarheid; het plafond voor overeenstemming met de formule is de onderlinge overeenstemming tussen deskundigen. De dag kan de formule weerleggen, niet bewijzen. Voorspel de uitkomst van R1 en R3 op papier voordat de data binnenkomen.

## Onzekerheden in dit rapport
- De variantcijfers (ankers 15%, bewijs 7,5%, register 4%) zijn aannames over fouten per vraag, geen metingen.
- Het uniforme domein is geen schatting van de werkelijkheid; de kalibratiepool is zelf het product van de teamaannames (cirkel).
- De regels onder "Oplossing" bij gat 1, 12 en 15 zijn voorstellen die ik niet heb gevalideerd; de regels bij gat 3, 5, 6, 10, 11 en 13 kunnen direct in `bereken.py` en in de testsuite.
