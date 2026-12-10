# Red team SEAL-formule v2.1: inhoudelijke gaten (nieuw ten opzichte van kritiek/)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../seal-formule/MATRIX-K-D.md); de map `onderzoek/seal-formule/` is nu `seal-formule/`.

Basis: /mnt/project-files/onderzoek/seal-formule/ (seal-formule.yaml, "rapport-v2.md", lijst-functies-seal.md, motivering-per-categorie.md, bereken.py). Niets gewijzigd. Alle getallen hieronder zijn opnieuw gerekend met `bereken.py` (44 tests slagen; ik doorliep 150.000 invoercombinaties over scope cloud, beheer en software). Punten die al in kritiek/ staan (integriteit ontbreekt, uitwijk als vinkje, `vereist_seal` = hoofdniveau, dep.V op 3, kalibratie als opzoektabel, hyperscaler-jurist op SOV-1 als ondernemerseis) herhaal ik niet, behalve waar ik er iets nieuws aan toevoeg.

Kernoordeel: de formule berekent een getal. De opdracht vraagt om een niveau dat zich vertaalt naar eisen die niet te omzeilen zijn. Die vertaling ontbreekt, en waar ze impliciet bestaat (welk doel eis is) laat ze precies de omzeilroutes open.

---

## I1. SOV-1 (zeggenschap over de onderneming) is nooit een eis: moederbedrijf en extraterritoriale wetgeving glippen erdoor
Ernst: hoog

Bewijs:
- seal-formule.yaml, `formule.vorm.eis`: "Kan alleen op SOV-2, SOV-3, SOV-4 en SOV-7". `bereken.py`: `EIS_DOELEN = ("SOV-2","SOV-3","SOV-4","SOV-7")`. SOV-1, SOV-5, SOV-6 zijn dus op elk niveau gunning, ook op niveau 3.
- Test: `bereken(taak=4,bereik=4,tijd=4,gegevens=2)` (DigiD) en dan `voldoet({'SOV-2':3,'SOV-3':3,'SOV-4':3,'SOV-7':3,'SOV-1':0,'SOV-5':0,'SOV-6':0}, uitkomst)` geeft `(True, {})`. Een aanbieder met SEAL-0 op eigendom/zeggenschap en op toeleveringsketen voldoet aan de "eis" voor DigiD.
- De rechtvaardiging in yaml `vorm.waarom` ("geen aanbieder haalt aantoonbaar SEAL-4") geldt alleen voor niveau 4. Bij U ≤ 3 is SOV-1 hooguit 3, en SEAL-3 is volgens rapport §4 door vier partijen gehaald. De uitzondering voor SOV-1 en SOV-5/6 is dus op niveau 2 en 3 niet onderbouwd.
- Tegenspraak met motivering-per-categorie.md, SEAL-3: "De leverancier staat onder Europese zeggenschap, dus een bevel van buiten de EU bereikt hem niet." Dat is SOV-1/SOV-2-materie, maar de formule maakt SOV-1 geen eis. Het beloofde effect volgt dus niet uit de eisen die de formule oplegt.
- Rapport §4 zegt dat het totaal-SEAL het laagste over alle doelen is [bron]. De formule toetst alleen 4 doelen. De marktclaim "meerdere aanbieders haalden SEAL-3" gaat over het totaal, en wordt gebruikt als bewijs voor haalbaarheid van een lichtere toets.

Gevolg: een Europese dochter met Amerikaanse moeder (of Europese entiteit met buitenlandse eigenaar, zeggenschapsrechten of change-of-control) kan alle knock-outs halen. Dit is de kern van autonomy washing: het label is "SEAL-3", de zeggenschap blijft buiten de EU.

Oplossing: bij niveau >= 2 SOV-1 (en bij beheer/support SOV-4 voor operators en talentpool) als eis opnemen, begrensd op het niveau dat de markt bewezen haalt (3). Houd de begrenzing op 3 alleen voor 4. Formuleer de eis als uitsluitend-eis: geen enkele partij buiten de EU (aandeelhouders, moeder, uiteindelijk belanghebbende) heeft zeggenschap of een instructiebevoegdheid die een besluit over de dienst kan afdwingen. Toets `voldoet()` dan op alle doelen binnen scope, conform het framework (totaal = laagste).

---

## I2. Geen vertaling van niveau naar tendereisen: "sleutel", "uitsluitend", sub-verwerkers, support en updates ontbreken
Ernst: hoog

Bewijs:
- In geen van de vijf bestanden staat een eistekst per niveau of per doel. De uitvoer van `bereken.py` is een dict met getallen en `vorm`-strings ("eis", "gunning"). De opdracht (niveau bepalen, herleidbaar, uitlegbaar) eindigt dus bij een cijfer; wat de inkoper in het bestek schrijft is vrij.
- Het enige inhoudelijke stuk over wat een niveau beschermt, motivering-per-categorie.md, is zacht en intern tegenstrijdig. SEAL-2: "De gegevens staan in de EU en wij houden zelf de sleutels van de versleuteling. De tegenstander krijgt dus geen persoonsgegevens ... ook niet als hij de leverancier in zijn macht heeft." Dit staat nergens in yaml of framework-citaat en wordt nergens als eis afgedwongen. Er staat niet dat alleen de opdrachtgever de sleutel heeft, dat de leverancier geen kopie of back-upsleutel (key escrow, HSM bij de leverancier, sleutelbeheer door een dochter) mag hebben, of dat gegevens in gebruik (in-memory, niet versleuteld) ook beschermd zijn. "Nederland heeft de sleutel" en "een buitenlandse partij mag ook een sleutel hebben" voldoen beide aan de zin.
- SEAL-3 in dezelfde tekst: "Beheer, ondersteuning en beveiligingstoezicht zitten in de EU", maar `vorm.eis` dekt alleen SOV-2/3/4/7 en geen woord over sub-verwerkers, remote support vanuit derde landen (follow-the-sun), of updates (code signing, patch pipeline) buiten de EU. Scope `software` ("afhankelijk van licentie en updates") heeft SOV-5 en SOV-6 (hardware-, keten- en lock-in) alleen als gunning (I1).
- `onderbouwing.open_keuze`: "Vloer SEAL-2 niet overgenomen". Het enige dat de formule tegenhoudt om met een niveau te lage garanties te accepteren is dus het getal zelf.

Gevolg: elk niveau kan door een aanbieder naar eigen definitie worden ingevuld. Wie het niveau uitlegt als "gegevens in de EU en een sleutel" voldoet ook met een buitenlandse partij die de sleutel kan reconstrueren, een buitenlandse support-keten of een moeder die via sub-verwerking toegang houdt.

Oplossing: per doel en niveau een vaste eistekst met bewijslijst opnemen als onderdeel van de formule (yaml-sectie `eistekst`), met minimaal: (a) sleutelbeheer uitsluitend bij de opdrachtgever of een door hem aangewezen EU-partij onder uitsluitend EU-recht, zonder escrow, zonder back-upkopie bij de leverancier, en met een verbod op toegang tot gegevens in gebruik behalve met confidential computing onder eigen sleutel; (b) uitsluitend: geen andere partij, ook niet via moederbedrijf, groepsmaatschappij, sub-verwerker of onderaannemer, kan toegang verkrijgen of een instructie afdwingen op grond van wetgeving buiten de EU (extraterritoriaal bereik); (c) support, beheer en updates uitsluitend door personeel en systemen binnen de EU, inclusief code-signing en distributiekanaal; (d) sub-verwerkers- en onderaannemerslijst met doorgifte van dezelfde eis (flow-down) en meldplicht bij wijziging; (e) auditrecht en recht op beëindiging bij wijziging van zeggenschap.

---

## I3. De combinatie "eis op 3, gunning naar 4" is te omzeilen: gunning heeft geen rekenregel en niets is toetsbaar
Ernst: hoog

Bewijs:
- yaml `gewichten_score`: gewichten staan er, maar rapport §7 punt 8 en yaml `open_keuze` zeggen dat de score niet wordt uitgerekend. `bereken.py` kent geen scorefunctie. De "gunning naar 4" is dus alleen een label.
- `voldoet()` controleert alleen de eisdoelen; een aanbieder die op de eis precies 3 haalt scoort op een gunning die niemand toetst. Zonder rekenregel en zonder bewijslijst kan een aanbieder SEAL-4 op SOV-1/5/6 zelf verklaren, of de score krijgt die de beoordelaar subjectief toekent. Een aanbieder die verwacht dat niemand 4 haalt kan er ook voor kiezen niets te doen.
- Omzeilroutes: (a) eigen verklaring van het niveau zonder externe certificering of toets (nergens een toetsende partij, bijvoorbeeld een onafhankelijke assessor, genoemd); (b) de aanbieder biedt voor de knock-out een product aan dat 3 haalt en levert in de uitvoering een ander product of een andere regio (zie I4); (c) splitsen van de uitvraag in percelen of deelopdrachten waardoor U of bereik per deel lager uitvalt en de eis wegvalt (U=1 geeft eis 0, U=2 eis 2: zie I7); (d) de eis stopt bij 3 omdat "niemand 4 haalt", maar yaml `plafond` laat 4 wel toe bij G=4 of wettelijk minimum 4. De markt die voor niveau 4 geen aanbieders heeft (motivering SEAL-4 hard: "bouwt de staat het zelf") wordt dan wel gevraagd; het plafond is dus beleid en geen markt-argument.
- DigiD-voorbeeld: `eis` 3 op SOV-2/3/4/7, SOV-1 gunning 4, wegingen niet toegepast. Een leverancier die op alles 3 haalt en op SOV-1 0 scoort, voldoet en verliest in de gunning niets omdat die niet berekend wordt.

Oplossing: een vaste gunningsregel in de formule (puntenschaal per doel: aangeboden niveau minus eisniveau, maal gewicht, plafond op het streefniveau), een verplichte bewijslijst per niveau (externe assessor, geen eigen verklaring), een boetebeding of ontbinding bij afwijking tussen aangeboden en geleverde dienst, en een regel dat percelering of splitsing niet mag leiden tot een lager niveau dan voor de samengestelde opdracht zou gelden.

---

## I4. Zelfde SEAL, andere scope: het niveau hangt niet vast aan dienst, tenant, regio, keten of entiteit
Ernst: hoog

Bewijs:
- `voldoet(aangeboden, uitkomst)` in bereken.py neemt een dict doel -> niveau. Er is geen koppeling aan welke dienst, welke contractpartij, welke regio of datacenterlocatie, welke tenant of welke versie dat niveau geldt. De opdracht noemt expliciet "zelfde SEAL, andere scope".
- Het framework scoort een clouddienst (rapport stap 0), niet een bedrijf. De formule heeft in scope `beheer` en `software` andere doelsets dan in `cloud` (yaml `scope`), maar het label "SEAL-3" is in de uitvoer hetzelfde (`hoofdniveau`). Een niveau 3 voor scope beheer (5 doelen, zonder SOV-5/6/8) is niet gelijk aan een niveau 3 voor cloud (8 doelen). In het bestek wordt dit door de inkoper niet gezien.
- `hoofdniveau` en `vereist_seal` zijn het hoogste streefniveau; wat een aanbieder moet aantonen is per doel een ander getal en bij DigiD (4 versus 3) zelfs niet gelijk aan wat in de uitvoer als "vereist" staat.
- Een aanbieder die op een Europese dienst-X SEAL-3 heeft behaald (zoals de EC-winnaars op hun eigen cloudplatform) kan dit label aan een andere dienst, een andere regio, of een gebundeld pakket (SaaS bovenop een buitenlands platform) hangen; de formule vraagt niet om dezelfde scope en dezelfde entiteit.

Oplossing: het aangeboden niveau moet worden vastgelegd per (dienst, versie, regio, contractpartij, volledige keten van sub-verwerkers) en gelden voor precies wat geleverd wordt. Voeg aan de uitvoer `scope` en doelset expliciet toe ("SEAL-3 op SOV-2/3/4/7, scope beheer") en laat het label alleen met die scope-aanduiding verschijnen. Bij gelaagde diensten (SaaS op IaaS) is het niveau het laagste over de keten.

---

## I5. Scope `software`: gegevens tellen niet (G=0), SOV-3 vervalt, en staatsgeheim levert soms geen enkele eis op
Ernst: hoog

Bewijs:
- bereken.py: `G = gegevens if scope in ("cloud","beheer") else 0`; `SCOPE["software"]` bevat geen SOV-3.
- `bereken(taak=1,bereik=1,tijd=1,gegevens=4,scope="software")` geeft hoofdniveau 1 en `eisniveau` 0: geen enkele eis voor staatsgeheime gegevens. Over de 150.000 combinaties heb ik 564 gevallen met G=4 in scope software en eisniveau <= 1 (bij wettelijk minimum 0).
- GGD Hollands Noorden-casus standaardsoftware (medisch dossier, G=3, taak 2, bereik 2, tijd 2): `bereken(..., scope="software")` geeft U=2, G=0, eis 2 op SOV-2/4/7 en geen eis op SOV-3 (zeggenschap over data). Een leverancier met remote support, telemetrie of een cloud-gekoppelde licentie (de realiteit bij standaardsoftware) ziet dezelfde bijzondere persoonsgegevens, maar de formule scoort dit als een product dat de opdrachtgever zelf draait. Ook de lijst-functies-seal.md-regel "Softwareontwikkeling op maat" (2) en "SCADA waterbeheer" (3) en rws-ot (software, G=1) hebben deze blinde vlek.
- yaml `scope.software.omschrijving` ("afhankelijk van licentie en updates") ontkent zelf dat de leverancier bij gegevens kan, maar standaardsoftware met onderhoudscontract en remote toegang is vrijwel nooit zonder die toegang.

Oplossing: G niet standaard op 0 zetten bij software. Voeg de invoer `leverancier_toegang` toe (geen, remote support/telemetrie, beheer) en zet G alleen op 0 bij "geen" met een schriftelijke reden. Voeg SOV-3 toe aan scope software zodra er remote toegang is, en laat G=4 altijd een eis geven, ongeacht scope.

---

## I6. Scope `geen` negeert privilege: werkplekbeheer, inhuur, printen en post-/scandiensten
Ernst: middel

Bewijs:
- lijst-functies-seal.md: "Werkplekken en eindgebruikersapparatuur (inclusief beheer)", "Printen, scannen en postverwerking" en "ICT-inhuur (programmeurs, architecten, testers)" krijgen "–". yaml `scope.beheer`: "leverancier beheert en heeft toegang, maar host niet zelf". Werkplekbeheer met Intune of beheeragent, een scandienst die alle post leest en ingehuurde beheerders met beheerrechten voldoen aan die omschrijving, maar kalibratie.csv zet `ict-werkplek` op `geen` (2.347 van de 7.815 tenders, 30%, plus 909 print en 384 inhuur: samen 47% van de tenders buiten SEAL).
- motivering-per-categorie.md: "Ingehuurde mensen wonen hier." Dat is een aanname zonder bron; inhuur via een buitenlands bureau of offshore kan wel degelijk onder buitenlandse jurisdictie vallen.

Oplossing: scope bepalen op toegang en niet op productsoort: elke leverancier met bevoorrechte toegang tot systemen of gegevens valt minimaal in `beheer`. Maak `geen` alleen beschikbaar als de invuller aangeeft dat er geen toegang tot gegevens en geen bevoorrechte toegang is.

---

## I7. Knock-out-klif: de claim "geen sprongen van twee niveaus meer" geldt voor het hoofdniveau, niet voor de eis
Ernst: middel

Bewijs:
- Rapport §5: "Geen sprongen van twee niveaus meer"; "nieuwe doorrekening ... niet gedaan". Ik deed die: 0 sprongen op `hoofdniveau`, maar 18.408 stappen (één factor één trap hoger) waarbij `eisniveau` met 2 stijgt (0 naar 2).
- Voorbeeld: `bereken(taak=1,bereik=1,tijd=1,gegevens=1)` geeft eisniveau 0; met `gegevens=2` (BSN, gewone persoonsgegevens) geeft het eisniveau 2, op SOV-2/3/7 (niveau 1 is gunning, niveau 2 is knock-out). Ook ondergrens 3 bij U=2,G=2 geeft meteen eis 3 op alle vier doelen.
- Dit is de grootste stap voor een aanbieder (van "meedoen zonder eis" naar "uitgesloten als niet SEAL-2"), en juist daar zit de inkopersdiscretie: één score hoger of lager ("zijn het gewone of bijzondere persoonsgegevens?") beslist over uitsluiting.

Oplossing: de klif expliciet benoemen in het rapport en een tussentrede toevoegen (niveau 1 als eis op SOV-2 voor G=2, dus wettelijk AVG-niveau), of de eisen voor niveau 2 afhankelijk maken van een schriftelijke onderbouwing van G en U door twee onafhankelijke scorers.

---

## I8. Casus GGD forensisch en politie-opsporing: het niveau valt te laag uit en hangt van een vinkje af
Ernst: middel

Bewijs:
- GGD forensisch (forensisch arts, medisch en strafrechtelijk, bewijsketen; invoer taak 3, bereik 2, tijd 2, G=3): `bereken(...)` geeft SOV-4 (zelfstandig kunnen draaien en migreren) 2 en eisniveau 3, hetzelfde als een gewoon jeugdhulpdossier (tabel25.md: "GGD-dossier (jeugd/infectie)", 3). De ondergrens 3 ("justitie, opsporing") is een handmatige invoer: met `ondergrens=3` wordt SOV-4 3, zonder niet. Is een forensisch arts van de GGD "opsporing"? De yaml laat dat open.
- Integriteit en bewijswaarde (manipulatie van een proces-verbaal of sectiebevinding) bestaan als factor niet (staat al bij CISO #14); hier is het concreet: een buitenlandse partij die niets leest maar wel wijzigt, vindt de formule niet.
- Politie opsporing: lijst-functies-seal.md geeft "Justitieketen-ICT" 3, maar de politie zelf staat er niet; rapport §5 noemt "politie opsporing: verwacht 4, formule 3" nog steeds als open. Met taak 3 en ondergrens 3 komt het nooit boven 3; alleen een invuller die taak 4 kiest haalt 4.

Oplossing: factor integriteit toevoegen (zie CISO #14) en in yaml `ondergrens` de domeinen met naam opsommen (forensische geneeskunde, opsporing, vreemdelingenbewaring) zodat de invuller niet kiest; voor opsporingsdossiers G=3 plus ondergrens leidt tot eis 3 op SOV-3/SOV-4 en gunning 4, met expliciete motivering waarom niet hoger.

---

## I9. Casus BRP en BAG: een beleidsverbod wordt als SEAL-3 verkocht; de BAG valt buiten de ondergrens
Ernst: hoog (BRP), middel (BAG)

Bewijs:
- Rijkscloudbeleid 3 juli 2026 [bron in rapport §4]: brongegevens BRP en BRK niet in een publieke cloud. Dat is een verbod op de vorm van hosting, geen niveau. In de formule wordt dit `ondergrens: 3`, zodat Burgerzaken (BRP) een eis 3 op SOV-2/3/4/7 krijgt (rapport tabel §2). Een soevereine publieke cloud die SEAL-3 haalt voldoet dan formeel, terwijl het beleid publieke cloud uitsluit. De uitkomst "3" suggereert iets dat het beleid niet toestaat.
- yaml `ondergrens.3`: "brongegevens van een basisregistratie (BRP, BRK)". De BAG (basisregistratie adressen en gebouwen) en andere basisregistraties (BGT, NHR, BRO) staan er niet in. Purmerend als bronhouder van de BAG: `bereken(taak=3,bereik=2,tijd=2,gegevens=0)` geeft hoofdniveau 2, eis 2 op SOV-2/4/7 en geen eis op SOV-3 (G=0, want BAG is openbaar). Met `ondergrens=3` wordt het 3. De signaalwoord-regel in de kalibratie (`\bbasisregistratie\w*|\bbrp\b`, alleen titel) vangt BAG niet op "BAG" en alleen als het woord "basisregistratie" in de titel staat. Een openbare maar wettelijk bindende gegevensset met landelijk bereik, waarvan integriteit het hele punt is (bijvoorbeeld voor WOZ, vergunningen, hulpdiensten), valt zo naar 2.

Oplossing: voor BRP en BRK een aparte uitkomst "niet in publieke cloud" naast het SEAL-niveau; alle wettelijke basisregistraties met naam in `ondergrens`; en de integriteit als factor (zie I8) zodat openbare maar gezaghebbende gegevens niet op G=0 blijven hangen.

---

## I10. Hosting 126 applicaties Amsterdam: zwaarste functie telt, gelijktijdige uitval niet
Ernst: middel

Bewijs:
- yaml `invulregel`: "Bij meerdere functies onder een contract: scoor de zwaarste functie en zet concentratie op 1." Het voorbeeld "Hosting 126 applicaties" (taak 3, bereik 2, tijd 2, G=3, concentratie 1) geeft U=2: de uitval van de hostingpartij legt 126 applicaties tegelijk stil, maar `bereik` blijft "gemeente" (2) en taak blijft het maximum van één applicatie.
- K kan niet hoger tillen dan 3 (rapport stap 3) en tilt U niet maar alleen SOV-4/SOV-6. SOV-6 (lock-in) is bij concentratie juist het gevaar en blijft gunning (I1). Een gunning zonder rekenregel (I3) is dan geen bescherming.
- Als een van de 126 een vitaal proces is (taak 4), geeft `bereken(taak=4,bereik=3,tijd=3,gegevens=3,concentratie=1)` U=3 en eis 3. Bij tijd 4 dus 4 met eis begrensd op 3.

Oplossing: bij concentratie bereik en taak optellen (aantal ketens dat tegelijk uitvalt) in plaats van het maximum te nemen, en SOV-6 als eis op 2 of 3 bij K=1 met exitregeling en eigen kopie van gegevens als bewijs.

---

## I11. Meldkamer: het voorbeeld in het rapport laat de veiligheidsverzwaring weg en het niveau valt door uitwijk
Ernst: middel

Bewijs:
- Rapport §2, "Meldkamer met beproefde uitwijk": eis SOV-2/4/7 op 3, SOV-3 op 2. Het yaml-voorbeeld heeft geen `ondergrens`, hoewel een meldkamer onder "openbare orde, veiligheid" valt. Met `ondergrens=3` (zoals in de kalibratie voor `vei-crisis`) wordt ook SOV-3 eis 3. Het rapport toont dus een uitkomst die voor een echte meldkamer niet geldt.
- Zonder uitwijk is U=4 (eis 3, gunning 4); met één vinkje "beproefde uitwijk" is U=3. Bij DigiD heeft uitwijk geen effect, omdat bereik 4 de tijd overneemt; bij de meldkamer (bereik 3) wel. Het getoetste niveau van een meldkamer hangt dus af van een oefening die niemand valideert (CISO #7), en dit gebeurt op het enige 112-voorbeeld.

Oplossing: het voorbeeld corrigeren naar `ondergrens: 3` en uitwijk voor vitale processen (NCTV-lijst) niet laten tellen voor het niveau, alleen voor de gunning.

---

## I12. Bronclaims: marktbewijs uit tweede hand wordt als vaststaand feit in de code gezet
Ernst: middel

Bewijs:
- Rapport §7 punt 13: de EC-gunning is 17 april (vier contracten) of 17 juni 2026 (vijf contractanten): "Bronnen spreken elkaar tegen". Punt 6: "Webbronnen zijn via samenvattingen gelezen". Toch staat in yaml `onderbouwing.gevonden_in_bron` "gegund 2026 met drie partijen op SEAL-3 en een op SEAL-2" en `bereken.py` zet het als vaste tekst in de uitvoer: "SEAL-3 is bij de gunning van de Europese Commissie in 2026 door meerdere EU-aanbieders gehaald" en "geen aanbieder SEAL-4". Een niet-geverifieerde claim wordt een standaardzin in elk dossier.
- Rapport §4 en yaml gebruiken die claim om de begrenzing op 3 te rechtvaardigen. De begrenzing (de kern van I3) rust dus op een bron die het rapport zelf niet als betrouwbaar markeert.
- Rapport noemt het CADA-voorstel: "alleen niveau 2 tot 4 toegestaan" voor openbare orde, defensie, justitie. Bij die domeinen zet de formule `ondergrens` = één niveau boven max(U,G), hooguit 3: `bereken(taak=0,bereik=0,tijd=0,ondergrens=3)` geeft hoofdniveau 1 en geen enkele eis. Bij een bron die minimaal 2 voorschrijft is dat een lagere uitkomst dan de bron zelf.

Oplossing: de zin uit `bereken.py` vervangen door een verwijzing met datum en een "niet geverifieerd" vlag tot de bron is nagelezen; CADA-domeinen laten leiden tot een harde ondergrens 2 in plaats van "+1 op de rest".

---

## I13. Herleidbaarheid en uitlegbaarheid: de uitvoer bevat de invoer, de versie en de onderbouwing van de invuller niet
Ernst: middel

Bewijs:
- bereken.py: `bereken(taak, bereik, tijd, ...)` heeft geen parameter voor de uitleg per score. yaml `invulregel` eist "Elke score krijgt een zin uitleg van de invuller", maar de code dwingt dit niet af. De uitvoer-dict (`basis`) bevat U, G, K, scope, per_doel, eis, vorm, redenen, gewichten_score, maar niet de ruwe invoer, niet de formuleversie (2.1) en geen tijdstempel of invuller.
- `motivering_verplicht` is een boolean; de motivering zelf en de marktverkenning staan nergens in de uitvoer.
- Gevolg: een jurylid of bezwaarmaker kan het niveau niet reproduceren uit het dossier, en een latere formuleversie geeft stilzwijgend een ander antwoord op dezelfde invoer. "Herleidbaar" in de opdracht is alleen gehaald voor de rekenstap.

Oplossing: `bereken()` laat de invoer, per score een verplichte uitlegtekst (leeg of kort is een fout), formuleversie en hash van de yaml teruggeven; neem de uitvoer op in het aanbestedingsdossier.

---

## Prioriteit voor de jury
1. I1 en I2: zonder zeggenschap over de onderneming en zonder eistekst is "SEAL-3" een label dat een Europese dochter van een niet-Europees concern kan dragen.
2. I3 en I4: gunning zonder rekenregel en niveau zonder scope zijn de twee gemakkelijkste omzeilingen van "eis 3, gunning 4".
3. I5 en I9: standaardsoftware en BRP geven een uitkomst die afwijkt van het feitelijke risico of van het beleid.
4. De rest (I6, I7, I8, I10 tot en met I13) zijn middel en laten zich in één ronde herstellen.
