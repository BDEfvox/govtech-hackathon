# Eigen matrix: kritikaliteit K1-K4 × gegevens D1-D4 → SEAL-niveau

**Status: versie 2, in gebruik; ontwerp van 9 dec 2026 22:40.** De demo en de kern rekenen met deze matrix ([matrix-k-d.yaml](matrix-k-d.yaml), [kd-per-soort.yaml](kd-per-soort.yaml), [matrix.py](matrix.py), [sites/demo/js/matrix.js](../sites/demo/js/matrix.js)); waar deze tekst en de code verschillen, volgt de demo de code. In de demo zijn K en D een startwaarde per tendersoort; de antwoorden in stap 1 en de aangevinkte gegevens kunnen K, V en D alleen verhogen. De hoofdstukken 6 tot en met 8 zijn de stand en de open punten van 9 december. Het Kantoor in deze tekst is een concept en niet gebouwd. Opgesteld met hulp van AI, niet getoetst door een jurist of inkoopdeskundige. Dit is onze eigen matrix; er is niets overgenomen uit de niet-openbare DACC-matrix. Eerdere versies staan in de git-geschiedenis van dit bestand.

Schaal: overal is 4 het hoogste (SEAL 4, K4, D4) en 1 het laagste. Het SEAL-niveau is minimaal 2 (ondergrens ATLAS/SVB).

## 0. K en D staan vast per soort (Octavian, 9 dec 22:38)

**K staat vast per soort applicatie, D staat vast per soort gegeven.** De ambtenaar scoort K en D niet zelf per tender. Hij kiest alleen welke soort applicatie hij inkoopt en welke soorten gegevens erin zitten. De site zoekt K en D op in twee vaste tabellen:
- **K-tabel per applicatiesoort** (bijv. zaaksysteem, DigiD-koppeling, intranet), op basis van de 107 tendersoorten (`tendersoorten.js`).
- **D-tabel per gegevenssoort** (bijv. BSN, gezondheid, openbare kaart), op basis van de catalogus van 108 datasoorten (`onderzoek/beschermingsniveau-per-datasoort.xlsx`).
- Bevat een tender meerdere gegevenssoorten, dan telt de hoogste D.
- **Het Kantoor stelt de tabellen vast.** Dat doet het met de toetsvragen (B voor K, V voor D) en de definities hieronder. Een wijziging van een tabel geldt voor iedereen.
- Past een soort niet, dan zet de ambtenaar een + of − met reden (tenderspecifiek of fout in het systeem). Dat gaat naar het Kantoor. Tot het Kantoor beslist, kan het sjabloon niet geprint worden.

Zo is de uitkomst voor dezelfde soort overal gelijk, en kan niemand laag scoren om kosten te besparen.

## 1. Waar de matrix in de workflow zit

Zie `docs/workflow/README.md` (PR 19). De matrix is stap 3 en 4:

1. De ambtenaar kiest de **soort applicatie** (tendersoort) en de **soorten gegevens**. De site zoekt K en D op in de vaste tabellen (zie 0).
2. Bij het vaststellen van de tabellen gebruikt het Kantoor stap 0 (Kritiek, Kern, Ondersteunend), de **B-vragen** (hoe lang kunnen we zonder) en de **V-vragen** (wat als het op straat ligt).
3. Hoofdstukken 2 en 3 hieronder zijn de regels waarmee het Kantoor elke soort indeelt.
4. **Matrix** K × D geeft het SEAL-niveau. Daarna komen het wettelijk minimum en de verzwaring erbovenop.
5. SEAL-niveau → SMART-eisen → sjabloon. Een SEAL-eis wint altijd van een functionele eis.

Mensen blijven verantwoordelijk:
- Vindt de ambtenaar dat K of D voor zijn tender niet klopt, dan geeft hij een reden: **tenderspecifiek** of **fout in het systeem**. Dat gaat net als een + of − op een eis naar het **Kantoor**.
- Staat ergens **Onbekend** of "weet ik niet", dan rekent de site voorlopig met de hoogste waarde. Het sjabloon blijft "onderhevig aan wijziging" en kan niet geprint worden tot het uitgezocht is.
- Bij het vaststellen van de tabellen scoren meerdere juristen of experts elke soort onafhankelijk. Daarna volgt consensus.
- Er beslist geen AI. Alles is een vaste rekenregel.

## 2. K: hoe lang kunnen we zonder?

Bron: de B-vragen uit de classificatietoets (`data/toets.yaml` in de starter-repo). Elke vraag geeft 1 tot 5; **de hoogste telt**, nooit optellen. Ankers van Octavian: geen minuut zonder = hoogste, een maand zonder = laagste.

| Klasse | We kunnen er zonder | B-score (hoogste) | Voorbeeld |
|---|---|---|---|
| **K4** | geen minuut tot hooguit 4 uur | 5 (uren, max 4 werkuren, herstel < 4 uur) | DigiD, meldkamer 112, betalingen uitkeringen |
| **K3** | hooguit een dag | 4 (dagdeel, 8 werkuren, herstel tot 8 uur) | burgerzaken aan de balie, zaaksysteem sociaal domein |
| **K2** | hooguit een week | 3 (week, 16 werkuren, herstel 8-24 uur) | vergunningen, belastinginning |
| **K1** | een week tot een maand of langer | 1 of 2 | archief, enquête, intranet, planning |

Twee begrenzingen, beide al in formule v3:

**a. Proceskritikaliteit (stap 0) begrenst K.** Tijd alleen is niet genoeg: de kantinekassa kan ook geen uur uit, maar is geen DigiD.

| Stap 0 | K hooguit | K minstens |
|---|---|---|
| Kritiek | K4 | K3 als formeel aangewezen (vitaal, essentieel onder de Cyberbeveiligingswet) |
| Kern | K3 | – |
| Ondersteunend | K2 | – |
| Onbekend | geen K | site geeft geen niveau, laten uitzoeken |

**b. Vervangbaarheid begrenst K.** Wat we zonder deze leverancier snel kunnen vervangen of herbouwen, is minder kritiek. Reken met de bouwsnelheid van nu, ook met AI; de tijd zit meestal in gegevens overzetten, koppelingen en testen.
- binnen 3 dagen te vervangen: hooguit K1
- binnen 2 weken: hooguit K2
- binnen 3 maanden: hooguit K3
- langer dan een jaar of niet: één klasse hoger (hooguit K3; K4 alleen via de tijd)

## 3. D: wat kan iemand ermee als het op straat ligt?

Bron: de V-vragen uit de toets (Openbaar, Vertrouwelijk, Geheim), verfijnd naar wat een ander met de gegevens **kan**. Beoordeel de **hele gegevensset**, niet één record: honderdduizend adressen met BSN zijn iets anders dan één adres. Een combinatie van velden die iemand herkenbaar maakt telt (V5).

| Klasse | Wat kan een ander ermee | Toets | Voorbeeld |
|---|---|---|---|
| **D1** | niets | Openbaar (V8 ja, verder alles nee) | open data, gepubliceerde besluiten, kaarten |
| **D2** | hinder, herstelbare schade: spam, phishing, gezichtsverlies | Vertrouwelijk via V5 of V6 | naam, adres, e-mail, interne notities, bedrijfsvertrouwelijk |
| **D3** | zware schade die moeilijk te herstellen is: identiteitsfraude, afpersing, discriminatie, of een belangrijke dienst verstoren | Vertrouwelijk met V4 ja, of Geheim via V1, V2 of V7 | BSN in bulk, gezondheid, jeugdzorg, schulden, strafrecht, inloggegevens, bestuurlijk geheim (art. 87 Gemeentewet) |
| **D4** | levensgevaar, onomkeerbare schade of gevaar voor de staat | Geheim via V3, of staatsgeheim | afgeschermde adressen, getuigen, Veilig Thuis-meldingen, defensie, sleutels van vitale systemen |

Let op het verschil met de toets: **Geheim is niet altijd D4.** Een geheim gemeentelijk besluit over een grondaankoop (V1) is D3; pas levensgevaar (V3) of staatsgeheim is D4.

D1 geeft het laagste niveau voor het gegevensdeel. Het SEAL-niveau is dan alleen zo hoog als K vraagt, en minstens 2.

## 4. De matrix (cel = minimumeis)

| | **D1** niets | **D2** hinder | **D3** zware schade | **D4** levensgevaar / staat |
|---|---|---|---|---|
| **K1** maand zonder | 2 | 2 | 3 | 4 |
| **K2** week zonder | 2 | 2 | 3 | 4 |
| **K3** dag zonder | 3 | 3 | 3 | 4 |
| **K4** geen minuut zonder | 3, streef 4 | 3, streef 4 | 3, streef 4 | 4 |

Regel: de hoogste van de twee assen telt. D4 geeft altijd een harde eis 4.

**Ondergrens ATLAS/SVB (Octavian, 9 dec 22:31).** Het niveau is nooit lager dan SEAL 2 (profiel A). Is het ATLAS-profiel voor deze dienst bepaald, dan is het ook nooit lager dan dat profiel: A = 2, B = 3, C = 4 (C als streef, zie K4). SEAL 0 en 1 vervallen.

**Besluit K4 (Octavian, 9 dec 22:27):** eis 3 met streefniveau 4 als gunningscriterium. Geen aanbieder haalt SEAL 4 nu aantoonbaar; een harde 4 geeft bij K4-tenders nul inschrijvingen. Met streef 4 als gunningscriterium beloon je wie het wel haalt, ook via een combinatie of consortium. Dat stimuleert de EU-markt, wat de kern van ons verhaal is.

## 5. Wat na de cel nog bovenop komt

- **Wettelijk minimum.** Schrijft een wet of beleid een niveau voor, dan is dat de ondergrens. Vindplaats verplicht. De ATLAS/SVB-ondergrens telt hier ook als wet.
- **Verzwaring.** Openbare orde, veiligheid, justitie, opsporing of defensie, en brongegevens van een basisregistratie: één niveau hoger, hooguit 3.
- **Zeer gevoelig en moeilijk vervangbaar.** D3, vervangtijd langer dan 3 maanden en minstens K2: streef 4, eis blijft 3.
- **Profiel per doel.** De cel is het hoogste niveau. Per soevereiniteitsdoel (SOV-1 t/m SOV-8) kan de eis lager zijn; dat rekent `bereken.py` uit.
- **Integriteit (I)** verandert de cel niet, maar telt per doel: I5 (wettelijke verplichtingen) geeft minstens 3 op SOV-3 en SOV-7, I4 (vertrouwen) minstens 2. Voorstel, nog niet gebouwd.

## 6. Geparkeerd

- **Bondgenoot-regel** (Octavian 9 dec 22:24): telt niet mee in K of de matrix. De code in `bereken.py` staat standaard uit (`bondgenoot=0`).
- **Crisisdoel**: elke bondgenoot minstens één functie op SEAL 4 om te delen. Beleid, geen rekenregel.

## 7. Wat nog moet

- Octavian: K-tabel en D-tabel bevestigen. (K4 is besloten: eis 3, streef 4.)
- In code: ondergrens 2 en ATLAS-profiel als ondergrens in `bereken.py` en `MATRIX`.
- Daarna in code: `tijd` in `bereken.py` laten volgen uit de B-score (5→4, 4→3, 3→2, 2→1, 1→0), stap 0 als grens, D uit de V-antwoorden; tests en kalibratie opnieuw.
- Front-end: de toets noemt gegevenssets ook D1, D2. Op de site die sets "gegevensset 1, 2" noemen, zodat D1-D4 alleen onze gevoeligheidsklasse is.
- Jurist laten toetsen.

## 7b. Nog te definiëren om de toets per soort te kunnen invullen (9 dec 22:45)

Met voorstel; elk punt wacht op Octavian.
1. **De lijsten.** Applicatiesoorten = de 107 tendersoorten; gegevenssoorten = de 108 datasoorten. Voorstel: deze twee lijsten vastzetten.
2. **Applicatie naar proces.** De toets scoort processen, niet apps. Per applicatiesoort vastleggen welk proces hij draagt (GEMMA-procestype) en welke stap 0 daarbij hoort.
3. **Welke B-vragen tellen voor K.** Voorstel: alleen B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel). B2 imago, B5 kosten en B6 moraal niet, anders komt de kantinekassa op K4.
4. **Grens tussen D2 en D3.** "Vertrouwelijk" in de toets omvat beide. Voorstel D3: V4 = ja, of bijzondere of strafrechtelijke persoonsgegevens (AVG art. 9 en 10), of BSN van meer dan 1.000 personen, of financiële of inloggegevens. De grens van 1.000 is een eigen keuze.
5. **Integriteit (I).** I = 5 (fraude of verkeerde besluiten met grote gevolgen) geeft minstens SEAL 3; I verandert verder de cel niet.
6. **Vervangtijd per applicatiesoort.** Omdat K vast is, staat ook de vervangtijd per soort vast. Voorstel standaard: eenvoudige website of facilitair 2 weken; standaard-SaaS (M365, zaaksysteem) 3 tot 12 maanden; maatwerk, ketens en basisregistraties langer dan een jaar. Onbekend = langer dan een jaar. Lager alleen met exitplan als bewijs.
7. **ATLAS-profiel per applicatiesoort.** Het Kantoor vult per soort één keer de zes stelknoppen in, beginnend bij de workloadfamilies uit hoofdstuk 6 van de SVB-handreiking. Burgerimpact = gebruiken inwoners de dienst direct. Identiteit, sleutelbeheer, logging en herstel krijgen altijd minstens profiel B.
8. **Wie scoort.** Voorstel: drie mensen van het Kantoor onafhankelijk; geen consensus = hoogste score.
9. **Onbekend.** De proceseigenaar zoekt het binnen 10 werkdagen uit. Tot dan rekent de site met de hoogste waarde en markeert 'twijfel' (zelfde regel als formule v3); het sjabloon is niet printbaar.
10. **Herbeoordeling.** Jaarlijks; direct na een wetswijziging uit Wetwacht; na een ernstig incident; en als er zwaardere gegevens in een dienst komen (gebruiksdrift).

## 8. Wat ATLAS van de SVB toevoegt (gelezen 9 dec 22:35)

Bron: `resources/svb/` in de starter-repo: README, Handreiking Soevereiniteitsprofielen (par. 2.2-2.4.1) en `data/svb-maatregelen.yaml`. Concept van de SVB, geen vastgesteld beleid; hergebruik buiten de challenge nog niet bevestigd. De Kadernota (alleen Alkemio) is niet gebruikt.

ATLAS beoordeelt zes stelknoppen, elk op **vier standen**, en vat dat samen in profiel A, B of C (indicatief SEAL-2, SEAL-3, selectief SEAL-4).

| ATLAS-stelknop | Bij ons |
|---|---|
| Gegevensgevoeligheid en toegangsrisico | D |
| Maatschappelijke en continuïteitsimpact | K (hoe lang zonder) |
| Bedrijfskritikaliteit | K (stap 0) |
| Exit-, uitwijk- en doorstartvermogen | vervangtijd |
| Leveranciers- en platformafhankelijkheid | deels vervangtijd (anti-splitsing, groep telt mee) |
| Directe burgerimpact en uitlegbaarheid | ontbreekt |

Wat het ons oplevert:
1. **Steun voor de opzet.** Vier standen per as, "de zwaarste telt" (geen optelsom), en "C alleen selectief": dat is onze matrix en ons K4-besluit (eis 3, streef 4).
2. **Vertaling naar de maatregelen.** SEAL 2 = profiel A, 3 = B, 4 = C. Zo koppelt onze uitkomst direct aan de 113 SVB-maatregelen (28 A, 44 B, 41 C) die de contractgenerator al gebruikt.
3. **Per onderdeel beoordelen.** ATLAS zegt: beoordeel componenten apart (identiteit, sleutelbeheer, logging, herstel kunnen C vragen terwijl de rest B is). Dat past bij onze compartimenten en de erfregel.
4. **Bewijs.** De checklists A, B, C maken elke maatregel toetsbaar met kern-, verdieping- en signaalpunten. Bruikbaar voor de bewijsplicht en voor het Kantoor.

Besloten (Octavian, 9 dec 22:31): **ATLAS en SVB zijn de ondergrens.**
- Minimaal SEAL 2 (profiel A); SEAL 0 en 1 vervallen. Ook EU-aanbestedingen vragen minimaal SEAL-2.
- Is het ATLAS-profiel bepaald, dan geldt het als ondergrens (A 2, B 3, C 4 als streef). Zo telt **burgerimpact** via de ATLAS-stelknop toch mee.
- De SVB-maatregelen van dat profiel zitten altijd in de eisenset.
- **Telt als wet** (Octavian, 9 dec 22:33): de ATLAS/SVB-ondergrens werkt als een wettelijk minimum. Een ambtenaar kan hem niet met een − verlagen; alleen het Kantoor kan er met reden van afwijken. Vindplaats: het ATLAS-profiel en de SVB-maatregel.
- **Geen mechanisch model.** ATLAS laat de weging aan mensen; wij rekenen vast. Ons antwoord: de rekenregel geeft een startwaarde, een mens tekent en kan met reden afwijken via het Kantoor.

## 9. Stand in de demo en de code (10 dec 2026)

De hoofdstukken hierboven zijn het ontwerp van 9 december. De scenario's in [kern/test/scenarios/](../kern/test/scenarios/) citeren die tekst; waar tekst en code verschillen, staat dat daar als open besluit. Dit is wat de code nu doet:

- **K en D per soort** staan in [kd-per-soort.yaml](kd-per-soort.yaml): 107 tendersoorten en D voor 7 gegevensgroepen. De demo toont er 81: soorten zonder ICT-dienst haalt [alleen-ict.js](../sites/demo/js/alleen-ict.js) uit de keuzelijst. Geen soort heeft een ATLAS-profiel (`atlas: null`).
- **Wat de ambtenaar verandert.** De waarden per soort zijn een ondergrens. De antwoorden in stap 1 (B3, B4, B7 en kritiek, kern of ondersteunend) kunnen K verhogen, het antwoord over vervangbaarheid kan V verhogen en aangevinkte gegevens kunnen D verhogen. Verlagen via de antwoorden kan niet ([matrix.js](../sites/demo/js/matrix.js)). De ambtenaar kiest dus meer dan alleen een soort.
- **Afwijken.** Het Kantoor is een concept en niet gebouwd. In de demo kiest de ambtenaar zelf een ander niveau: een geheel getal van 0 tot en met 4, met een naam en een onderbouwing van minstens 20 tekens (spaties aan begin en eind tellen niet; [tenderniveau.js](../sites/demo/js/tenderniveau.js)). Printen kan altijd; alleen een tenderspecifieke eis komt pas op papier na aftekening door de jurist ([eisenrapport.js](../sites/demo/js/eisenrapport.js)).
- **Onbekend.** De tabel in hoofdstuk 2 zegt "geen niveau". De code doet dit:
  - In de K-toets geeft stap 0 'onbekend' K4 met de melding 'twijfel' ([matrix-k-d.yaml](matrix-k-d.yaml), `K-S0-onbekend`).
  - In de D-toets geeft een ontbrekend of 'weet ik niet'-antwoord op V1–V8 voorlopig D4 met 'twijfel', als D4 nog niet vaststond (`D-TWIJFEL`).
  - In het tendervoorstel van de demo geeft een onbekende tendersoort K4 met twijfel, D2 en V3: eis 3, streef 4. Bij een bekende soort is 'onbekend' in stap 0 geen antwoord: K blijft de waarde van de soort, zonder twijfel. Onbekende gegevens tellen in het tendervoorstel (nog) niet mee.
- **Vervangtijd in de K-toets** ([matrix-k-d.yaml](matrix-k-d.yaml), `K-V-0` t/m `K-V-4`). De volgorde telt. Band 4 (langer dan een jaar of onbekend) verhoogt K met één, hooguit tot K3, vóór stap 0; een K4 blijft K4. Daarna legt stap 0 de onder- en bovengrens. Band 0–2 begrenst K pas daarna (hooguit K1, K2 of K3) en kan dus ook de ondergrens K3 van een formeel kritiek proces verlagen: in band 0 wordt dat K1. Band 3 begrenst niet.
- **Vervangbaarheid (V1–V4)** is sinds 10 december een derde laag naast K en D in het tendervoorstel ([matrix.js](../sites/demo/js/matrix.js)). Dat is een andere regel dan de vervangtijd in de K-toets. De startklasse komt uit de vervangtijdband van de soort: band 0–1 geeft V1, 2–3 geeft V2 en 4 geeft V3. Het antwoord in stap 1 kan V alleen verhogen. De eisen van V zijn ondergrenzen: V1 en V2 vragen niets boven de vloer, V3 minstens eis 3, V4 minstens eis 3 en streef 4. Het hoogste van K, D en V telt. V4 kan dus samengaan met eis 4 uit K of D, en ook bij D1 kan V de eis verhogen.
- **ATLAS en wettelijk minimum.** In [matrix.py](matrix.py) en matrix.js zijn een ATLAS-profiel en een wettelijk minimum aparte invoer bovenop de matrix, geen deel ervan. De demo geeft geen wettelijk minimum door en geen soort heeft een ATLAS-profiel; de vloer SEAL-2 komt in de demo uit de matrix zelf.
- **De voorbeelden in de K-tabel** zijn ankers. De vaste tabel wijkt op punten af: meldkamersystemen en uitkeringen staan op K3, het sociaal domein op K2 en belastinginning op K3. K1 betekent een week of langer zonder.
- **Integriteit 5** geeft in [matrix.py](matrix.py) en matrix.js minstens eis 3. Integriteit per soevereiniteitsdoel is niet gebouwd. [bereken.py](bereken.py) hoort bij de vervangen formule v3.
- **SVB-maatregelen.** Van de 113 concept-SVB-maatregelen zijn er 82 aan een of meer eisen gekoppeld; de andere 31 hebben een vastgelegde bestemming en reden ([contracten/README.md](../contracten/README.md)). Niet elke maatregel zit dus in de selectie.
