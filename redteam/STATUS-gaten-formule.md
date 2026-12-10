# Status van alle gaten in de SEAL-formule (versie 3.0)

> **Historisch.** Stand 9 december 2026 (commit `6bdc953`). Paden en aantallen kunnen verouderd zijn: formule v3 is vervangen door [matrix K × D versie 2](../seal-formule/MATRIX-K-D.md) met een vloer van SEAL-2.

Concept, niet getoetst, geen juridisch advies. Opgesteld met hulp van AI. Niets uit een niet-openbare DACC-matrix gebruikt. Contractconstructies (de 47 uit het leveranciersrapport, deel B) zijn hier niet opgenomen; die horen bij contracten/.

## Hoe te lezen

- Bronnen: R = formule-rekenkundig.md; I = formule-inhoudelijk.md; VNG = formule-opdrachtgever-vng.md (27 gaten); MET = formule-methodoloog.md (16 gaten); LEV-C = formule-leverancier-loopholes.md deel C (14 gaten); RV2-J en RV2-C = seal-formule/kritiek/review-v2.md, jurist en CISO, alleen de punten met status niet of deels (16 plus 19).
- Een letter achter een id (R2a) betekent dat een gat uit meerdere delen bestaat. Dubbele gaten uit verschillende bronnen staan samen op een regel.
- Status: opgelost (met de regel in bereken.py of de YAML), deels, bewust niet (met reden), open.
- Controle: waar het kan is het tegenvoorbeeld uit de bron opnieuw uitgevoerd met bereken.py (versie 3.0, `python3 -I`). Parameters staan in de volgorde taak, bereik, tijd, vervangtijd. Uitkomst is streefniveau en eisniveau.
- De test `python3 -m pytest -q -p no:cacheprovider test_bereken.py` geeft 91 groen.

## Tabel

| Nr | Bron-id | Gat | Ernst | Status in v3 | Hoe opgelost of waarom niet | Controle |
|---|---|---|---|---|---|---|
| 1 | R1, I5, VNG-6, LEV-C5, MET-3 | Bij scope software of geen tellen de gegevens niet mee; een vinkje wist de eisen. | hoog | opgelost | scope_van() uit drie ja/nee-vragen. Bij software of geen met gegevens >= 1 telt toegang, tenzij toegang_uitgesloten bewezen is (bereken.py r. 70-78 en r. 88; YAML toegang_regel). | bereken(0,0,0,0,gegevens=4,scope=software): streef 4, eis 4 (bron: 0 en 0). Taak 1, bereik 1, tijd 1, vervangtijd 1, gegevens 3: 3 en 3 (bron: 1 en 0). |
| 2 | I6, VNG-24, LEV-C6 | Inhuur, werkplek, pentest en print krijgen geen SEAL terwijl de leverancier toegang heeft. | middel | opgelost | Dezelfde toegangsregel. De standaardscope ict-werkplek (gegevens 1) rekent nu als beheer. Bij gegevens 0 blijft scope geen. | Pentest, scope geen, gegevens 2: scope_gerekend beheer, 2 en 2. lijst-functies-seal.md: werkplek van streepje naar 2. Kalibratie: 0 van 7.815 tenders zonder uitkomst (was 2.346). |
| 3 | R7 | voldoet() valideert de aangeboden niveaus niet: None geeft een crash, een onbekend doel wordt genegeerd, 99 met audit telt als gehaald. | middel | open | Vraagt een wijziging van bereken.py. Zie voorstel V1. Bij scope geen geeft voldoet() al een ValueError (r. 202-203). | voldoet({SOV-2: None}, uitkomst): TypeError. voldoet({SOV-2: 99, SOV-3: 3, SOV-4: 3, SOV-7: 3, SOV-1: 3}, uitkomst, audit): (True, {}). |
| 4 | LEV-C4 | Hosting via een groepsmaatschappij, zodat de dienst als beheer wordt aangeboden. | middel | deels | YAML scope_vragen.host vraagt nu ook naar onderaannemer, groepsmaatschappij en back-ups. De code kan de echte keten niet toetsen; bewijs (gegevensstroomregister) hoort bij het contractenwerk. | Tekstcontrole; geen aanroep mogelijk. |
| 5 | R2a | Wettelijk minimum werd onderschreden: bij scope geen kwam er geen uitkomst, en minimum 1 was geen eis. | hoog | opgelost | Scope geen met wettelijk_minimum wordt beheer met waarschuwing (r. 79-81). Een eis begint bij niveau 1, dus minimum 1 is een eis (r. 150). | bereken(0,0,0,0,wettelijk_minimum=4,bron,scope=geen): streef 4, eis 4 (bron: geen uitkomst). Minimum 1: eis 1 op SOV-2, 3, 4, 7 (bron: eis 0). |
| 6 | R2b, VNG-25, MET-4, RV2-C9 | De vindplaats van een wettelijk minimum, gegevens 4 en ondergrens worden niet gecontroleerd; omhoog gokken omzeilt het plafond; geen steekproef. | hoog | deels | bereken.py eist een niet-lege wettelijk_bron (r. 62-63). YAML: register van vindplaatsen bij beheer, rubriceringsbesluit en tweede ondertekenaar bij gegevens 4, portfolio-alarm en herscoring. Een gesloten tabel in de code is nog niet gemaakt. | bereken(0,0,0,0,wettelijk_minimum=4,wettelijk_bron=x): streef 4, eis 4. De bron x wordt dus geaccepteerd. Zonder bron: ValueError. |
| 7 | R2c | Wettelijk minimum werkt niet op SOV-5 en SOV-6. | middel | bewust niet | SOV-5 en SOV-6 zijn gunning omdat de markt voor een eis ontbreekt (YAML vorm.waarom). SOV-8 is duurzaamheid. | bereken(0,0,0,0,wettelijk_minimum=4,bron): SOV-5 en SOV-6 blijven 0. |
| 8 | R3, MET-10, VNG-14, RV2-C7, RV2-C12 | Uitwijk, contract en concentratie waren vrije vinkjes zonder bewijs die het niveau verlaagden; uitwijk verlaagde ook SOV-2 en SOV-7. | hoog | opgelost | Alle drie zijn vervallen in v3. De as vervangtijd (0-4) begrenst de uitvalimpact (r. 86-87). | Bron-tegenvoorbeeld taak 4, bereik 0, tijd 4, gegevens 2: nu ValueError. De parameters uitwijk, contract en concentratie bestaan niet meer in bereken(). |
| 9 | VNG-13, LEV-C7, LEV-C11 | Nieuw in v3 de uitweg: vervangtijd laag invullen, een exitplan op papier, een eigen tweede regio als vervanging, of splitsen in percelen. | hoog | deels | Bewijsplicht in de uitvoer bij vervangtijd 0 of 1 (r. 90-92). YAML invulregel: vervanging telt zonder leverancier en zonder zijn groep; percelen bij hetzelfde concern tellen als een geheel. Echte toetsing van het exitplan vraagt een auditor (contracten). | bereken(4,4,4,0): U 2 met bewijsplicht (vervangtijd 3 geeft U 4). Test test_vervangtijd_begrenst_impact. |
| 10 | R4, I7 | De eis sprong van 0 naar 2 (klif); niveau 1 bestond niet als eis. | hoog | opgelost | Eis begint bij niveau 1 op SOV-2, 3, 4, 7 en bij niveau 3 op SOV-1 (r. 150). Het eisniveau springt hooguit 1 stap. | test_geen_sprong_streef_en_eis groen over het hele rooster (91 tests groen). Gegevens 0 naar 1 met ondergrens 3: 2 en 2, geen sprong. |
| 11 | RV2-J13 | SEAL-1 als eis is betekenisloos (het schuift alleen SEAL-0 aanbieders af). | middel | bewust niet | Een eis vanaf 1 voorkomt de klif (zie R4). SEAL-1 is het niveau waarop EU-recht formeel van toepassing is; dat is een lage drempel maar wel een eis. | Kaartviewer (taak 1): streef 1, eis 1. |
| 12 | I1, VNG-1, R5b | SOV-1 was nooit een eis: een aanbieder met niveau 0 op zeggenschap voldeed bij DigiD. | hoog | opgelost | SOV-1 is eis vanaf niveau 3 (EIS: r. 150). SOV-5 en SOV-6 blijven gunning. Op niveau 2 is SOV-1 gunning. | DigiD: voldoet({SOV-1: 0, SOV-2: 3, SOV-3: 3, SOV-4: 3, SOV-7: 3}, uitkomst, audit) geeft (False, {SOV-1: (0, 3)}) (bron: True). |
| 13 | RV2-J7 | SOV-1 als eis is een eis aan de ondernemer, zonder toetsbare maatstaf en juridisch niet getoetst. | hoog | open | Alleen een jurist kan dit beoordelen (proportionaliteit, art. 67 en 58 Richtlijn 2014/24). De eistekst hoort bij contracten/. Staat in het rapport onder open punten. | Niet met bereken.py te controleren. |
| 14 | R5a, MET-12a | Staatsgeheim in de cloud gaf geen eis op zelfstandig draaien (SOV-4) of continuiteit (SOV-1). | hoog | opgelost | Staatsgeheim-regel: bij G = 4 zijn SOV-1 en SOV-4 minstens 3 (r. 119-124). | bereken(0,0,0,0,gegevens=4): SOV-1 3, SOV-4 3, SOV-2, 3, 7 op 4 (bron: SOV-1 0, SOV-4 0). |
| 15 | MET-12b | Gegevens 3 met uitval 0 geeft wel eis op SOV-2, 3, 7 maar niets op SOV-4: wie bijzondere gegevens uitbesteedt kan toch niet migreren. | middel | open | Alleen bij G = 4 is dit nu opgelost. Voorstel V4 (SOV-4 minstens G-1 bij G >= 3). Effect gemeten op de grid: 564 van 5.200 profielen veranderen, het eisniveau nooit. | bereken(0,0,0,0,gegevens=3): SOV-4 0, eis 3 op SOV-2, 3, 7. |
| 16 | R5c | U = 3 en U = 4 geven dezelfde eis (3); vitaal en zwaar zijn in de eis niet te onderscheiden. | middel | bewust niet | Het plafond van 3 is een bewuste keuze: niemand haalt SEAL-4 aantoonbaar. Het verschil blijft zichtbaar in het streefniveau (4) en in de gunning. | bereken(3,4,4,3,gegevens=2): streef 3, eis 3. bereken(4,4,4,3,gegevens=2): streef 4, eis 3. |
| 17 | R5d, VNG-2, MET-11 | Twee niveaus naast elkaar (streef en eis). De uitvoer heeft nog het veld hoofdniveau (gelijk aan streefniveau) dat als eis gelezen kan worden. | hoog | deels | vereist_seal is weg; streefniveau en eisniveau staan apart, de sleutel hoofdniveau is nog een alias. Schrappen vraagt een wijziging van bereken.py (voorstel V2). Rapport v3 noemt alleen eisniveau en streefniveau. | bereken(4,4,4,3,gegevens=2): streefniveau 4, eisniveau 3, hoofdniveau 4. |
| 18 | R6, MET-5, RV2-C2 | Een vitaal proces (taak 4) kon met klein bereik of lage tijd op SEAL-0 uitkomen. | middel | opgelost | Taak 4 vraagt bereik >= 3 en tijd >= 3, anders ValueError (r. 59-61). Impact is min(taak, max(bereik, tijd)). K is 1 alleen bij vervangtijd 4. | bereken(4,1,1,3) en bereken(4,0,0,0): ValueError (bron: U 1 en 0). bereken(4,3,3,3): U 3; bereken(4,4,3,3): U 4. |
| 19 | R8, RV2-C25a | De ondergrens is geen echte vloer maar een verzwaring van een niveau, hooguit 3, en heet misleidend. | middel | bewust niet | De ondergrens blijft min(ondergrens, max(U, G) + 1), want een sprong van 0 naar 3 bracht de klif terug. YAML noemt het 'verzwaring'. De uitvoer waarschuwt bij elke gekozen verzwaring. Een harde vloer kan via wettelijk_minimum. | bereken(0,0,0,0,ondergrens=3): streef 1, eis 1. |
| 20 | VNG-12, I8a, I9b, LEV-C8, RV2-J11 | Ondergrens niet afgebakend: BAG, BGT, WOZ ontbreken, forensische geneeskunde en BOA-systemen onduidelijk, herkwalificeren door de inschrijver, beleid versus wet. | middel | opgelost | YAML ondergrens.3 somt politie, OM, DJI, reclassering, defensie, inlichtingendiensten, brandweer, GHOR, meldkamer, BOA-handhaving en alle basisregistraties op, inclusief kopieen en afgeleiden; de aanbestedende dienst bepaalt. YAML wettelijk_minimum noemt wet en rijksbreed beleid met vindplaats; CADA is geen wet. Signaalwoorden BRK, BAG, BGT toegevoegd. | Politie opsporing (taak 3, bereik 4, tijd 2, vervangtijd 3, gegevens 3, ondergrens 3): streef 4, eis 3 (bron: 3 en 3; CISO verwachtte 4). |
| 21 | R9a | Per tendersoort is taak een plafond: een landelijke SaaS met BSN blijft op 2. | middel | bewust niet | Taak is het plafond van de uitvalimpact. Wie een hogere taak verdedigt, vult die in; de kalibratie is een startwaarde. | bereken(2,4,2,3,gegevens=2): streef 2, eis 2. |
| 22 | R9b, VNG-7 | Bereik hangt in de kalibratie van het soort organisatie af (zorg, onderwijs, nutsbedrijven krijgen 2); gelijke behandeling. | middel | deels | YAML bereik-schaal herschreven met ankers (heel Nederland, regio, gemeente). De kalibratie leidt bereik nog af uit de organisatie; het blijft een startwaarde die de invuller moet overschrijven. Lijst-functies is als voorbeeld gemarkeerd. | Kalibratie: de bereik-tabel is ongewijzigd (alleen Rijk 4, regio 3, gemeente 2, rest 2). |
| 23 | R9c, RV2-C19 | Signaalwoorden misten varianten (e-Herkenning, Digi-D, Meld kamer, BRK, EPD) en zoeken alleen in de titel; 24/7 en staatsgeheim zoeken ook in de beschrijving. | middel | deels | Varianten toegevoegd in YAML (digi-?d, e-?herkenning, meld-? ?kamer, p2000, brk, bag, bgt, epd, zorgdossier, waterkering). Woordgrenzen stonden er al. Zoeken in titel en beschrijving blijft bewust voor 24/7 en staatsgeheim. | kalibreer.py: 7.721 van 7.815 tenders (98,8%) raken nog geen signaalwoord. SEAL-4: 85 tenders, 31 met signaalwoord. |
| 24 | R9d, RV2-C22, RV2-J4 | Contract stond overal op 0 in de kalibratie en beloonde slecht ontwerp. | middel | opgelost | Contract en concentratie zijn vervallen. De kalibratie heeft nu per tendersoort een vervangtijd (YAML per_tendersoort). | Scenario alles niet te vervangen (vervangtijd 4): streef 2: 25,7%, 3: 72,0%, 4: 2,3% (kalibratie-samenvatting.md). |
| 25 | R10 | Rapport en code zeiden niet hetzelfde (klif, vereist_seal). | laag | opgelost | Rapport v3 is nieuw geschreven. test_yaml_parameters_en_gewichten_gelijk_aan_code controleert YAML tegen code. | pytest: 91 groen. |
| 26 | R11 | Motivering hangt aan het eisniveau, niet aan het streefniveau. | laag | opgelost | In het hele grid komt streefniveau >= 3 met eisniveau < 3 niet voor, dus de motivering mist nooit een geval. | Gemeten over 5.200 cloud- en beheercombinaties: 0 gevallen. |
| 27 | R12 | De testdekking verborg R1 tot en met R4. | laag | opgelost | Rooster nu met wettelijk minimum 0, 1, 3, 4, alle vijf scopes en toegang_uitgesloten. Tests voor geen sprong, monotonie, scopewissel en elke ValueError. | pytest: 91 groen. |
| 28 | I2, VNG-3, RV2-J9 | Geen eistekst, vragenlijst of bewijslijst per doel en niveau (sleutelbeheer, uitsluitend, sub-verwerkers, support, updates). | hoog | bewust niet | Dit is bestektekst en hoort bij het contractenwerk (map contracten/ en redteam/eisen.md), niet bij de formule. De formule meldt dat het een niveau is, geen bestektekst (YAML beheer.niet_in_formule). De bewijsklasse (audit, certificaat, contract) staat wel in de code. | voldoet() met zelfverklaring: eis 2 of hoger geldt als niveau 1. |
| 29 | I3, RV2-J8, LEV-C12 | Gunning had geen rekenregel en een aangeboden niveau werd op zijn woord geloofd. | hoog | opgelost | sovereignty_score() (r. 217-233): gewogen score met de framework-gewichten. Boven niveau 1 telt alleen met bewijs (audit, certificaat, contract). voldoet() past dezelfde regel toe bij een eis vanaf 2. | voldoet({alle doelen 4}, uitkomst met eis 2, zelfverklaring): False met tekort (1, 2). sovereignty_score zonder bewijs gelijk aan score met overal niveau 1. |
| 30 | I4 | Hetzelfde SEAL-label kan voor een andere dienst, regio of scope gelden. | hoog | deels | De uitvoer bevat geldt_voor (hele dienst, regio, tenant, onderaannemer, groepsmaatschappij), scope_gerekend en de doelenlijst. Een label met de scope erin ('SEAL-3 op SOV-2, 3, 4, 7, scope beheer') staat nog niet in de code (voorstel V7). | bereken(...)[geldt_voor] en [scope_gerekend] aanwezig (test_uitvoer_bevat_verplichte_velden). |
| 31 | I8b, I9c, RV2-C14 | Integriteit en bevoorrechte toegang ontbreken als factor: een partij die niets leest maar wel wijzigt, of openbare maar gezaghebbende gegevens (BAG), blijft laag. | middel | open | Bevoorrechte toegang loopt nu via scope (toegang telt vanaf gegevens 1). Een integriteitsfactor vraagt een wijziging van bereken.py en een deskundige (voorstel V5). | bereken(3,2,2,3,gegevens=0): streef 2, eis 2 voor een gezaghebbende openbare dataset zonder ondergrens. |
| 32 | I9a | BRP-brongegevens mogen volgens het Rijksbeleid niet in een publieke cloud, maar de formule geeft een SEAL-niveau. | hoog | deels | De uitvoer waarschuwt bij elke verzwaring dat het Rijksbrede cloudbeleid publieke cloud uitsluit. Een aparte uitkomst 'niet in publieke cloud' bestaat niet; dat is een beleidsbesluit, geen niveau. | bereken(...,ondergrens=3)[waarschuwingen] bevat de tekst. |
| 33 | I10, VNG-8, MET-6 | Meerdere functies onder een contract, percelen en een vitaal proces onder een platform. | hoog | deels | bereken_pakket() rekent per functie en neemt per doel het hoogste (geen fantoomniveaus). YAML invulregels: erfregel, anti-splitsing, gekoppeld perceel krijgt minstens n. Bereik en taak optellen bij gelijktijdige uitval is niet gebouwd. | bereken_pakket: functie A (4,3,3,1) en B (0,4,4,1) geven eis 3, niet 4. |
| 34 | I11 | Het meldkamervoorbeeld liet de verzwaring weg en het niveau hing af van een uitwijkvinkje. | middel | opgelost | Uitwijk bestaat niet meer. De ijkset heeft 'Meldkamer regio' met ondergrens 3. | Meldkamer regio (4,3,4,3,2, ondergrens 3): streef 4, eis 3. Zonder ondergrens en in drie dagen vervangbaar: 2 en 2. |
| 35 | I12a, VNG-9, VNG-22, LEV-C3, RV2-C24 | Marktclaims en het plafond staan als vaste tekst in de code; parameters hebben geen eigenaar of vervaldatum; de marktwaarschuwing geeft de lobby een argument. | hoog | deels | PARAMETERS heeft bron, en geldig tot 2027-06-30; de bron is gemerkt 'tweedehands gelezen'. YAML beheer: eigenaar (rol), kwartaalreview, vervaldatum, register. De uitvoer meldt een verlopen parameter nog niet (voorstel V3). De marktzin wijst nu ook de route (combinatie van partijen of eigen beheer). | bereken(...)[parameters] toont bron en datum; test_yaml_parameters_en_gewichten_gelijk_aan_code controleert gelijkheid. |
| 36 | I12b | CADA-domeinen schrijven minimaal niveau 2 voor, de formule geeft bij ondergrens 3 en lage U en G minder. | middel | bewust niet | CADA is nog geen wet. Zodra er een wet is, gaat het als wettelijk_minimum met vindplaats. Dat staat in YAML wettelijk_minimum.uitleg. | bereken(0,0,0,0,ondergrens=3): streef 1; met wettelijk_minimum 2 en bron: 2. |
| 37 | I13, VNG-21, MET-16, RV2-J20 | Herleidbaarheid: uitleg per score, bewijsveld, invuller, tijdstip en yaml-versie ontbreken in de uitvoer. | middel | deels | De uitvoer bevat nu invoer, versie, parameters, bewijsplicht en waarschuwingen. YAML beheer.dossier somt de verplichte velden op. Uitleg per score is niet afgedwongen in de code (voorstel V6). | bereken(...) bevat versie 3.0, invoer en parameters (test_uitvoer_bevat_verplichte_velden). |
| 38 | VNG-4, MET-2, RV2-C8 | De schalen laten twee lezingen toe; twee beoordelaars verschillen in ongeveer een derde van de gevallen; de uitkomst is gevoelig. | hoog | deels | YAML: schaalteksten scherper (taak, bereik, gegevens, tijd, ondergrens), ankervoorbeelden per trede, acht vragen in gewone taal, twijfelregel (hoogste kiezen), ijkset van 12 voorbeelden en gevoeligheid(). De betrouwbaarheid is niet opnieuw gemeten. | gevoeligheid(3,2,2,3,2) meldt dat bereik, tijd, vervangtijd en gegevens een stap omhoog het eisniveau veranderen. 30 voorbeelden en ijkset-voorbeelden groen. |
| 39 | RV2-J3, RV2-C10 | Taak, bereik en tijd overlappen (taak 4 bevat 'andere overheden', dat is bereik). | middel | deels | Taak 4 vraagt nu bereik >= 3 en tijd >= 3: de overlap is een validatie geworden. Taak 4 is gebonden aan de NCTV-lijst of schriftelijke bevestiging; de zin over andere overheden blijft als uitzondering. | bereken(4,2,3,3) en bereken(4,3,2,3): ValueError. |
| 40 | VNG-5, RV2-C5 | Gegevens 2 is een verdoken vloer en de klasse is dubbelzinnig (hoogste klasse of gangbare klasse; volume). | hoog | opgelost | YAML gegevens-schaal: hoogste klasse die erin kan staan, ook bij een deel; ook volgens de bronhouder; volume apart noteren; verzuim en gezondheid in HR is 3. De vloer (G = 2 geeft minimaal eis 2) staat in open_keuze. | Taak 0, bereik 0, tijd 0, gegevens 2: streef 2, eis 2 (bewust). |
| 41 | VNG-11 | Taak 4 en de NCTV-lijst: de definitie is circulair en voor een inkoper niet in te zien. | hoog | opgelost | YAML taak 4: alleen als de dienst op de gepubliceerde lijst staat of het ministerie het schriftelijk bevestigt; anders hooguit 3 met een notitie bij ketenafhankelijkheid. | Tekstregel; de code dwingt bereik >= 3 en tijd >= 3 af. |
| 42 | VNG-10, RV2-J6, LEV-C13 | Een eis van niveau 3 is feitelijk EU-only en de motivering ontbreekt; juridische aanval op de eis. | hoog | deels | YAML motivering_sjabloon: factor, wet, marktverkenning (leeg veld betekent niet gebruiken als eis), proportionaliteit, beoordelaar, gevoeligheid. De code meldt alleen dat motivering verplicht is bij eisniveau >= 3. Niet door een jurist getoetst. | bereken(4,4,4,3,gegevens=2)[motivering_verplicht] is True. |
| 43 | RV2-J10 | Derde landen (GPA, artikel 25, Kolin, IPI) zijn niet behandeld. | hoog | open | Vraagt juridisch advies en valt buiten de formule. Staat als open punt in het rapport. | Niet met bereken.py te controleren. |
| 44 | VNG-15 | De vraag naar tijd is voor een inkoper niet te beantwoorden (bijvoorbeeld bij een back-up). | middel | deels | YAML invulhulp: de vraag is herschreven rond wettelijke taak of termijn, met 'weet u het niet: kies de snellere'. Tijd telt ook mee in de grens met de vervangtijd, dus de vraag blijft nodig bij elke taak. | Tekstregel. |
| 45 | VNG-16 | Geen 'weet ik niet' en geen batch-invoer voor 200 applicaties. | middel | deels | YAML invulregel: bij twijfel de hoogste score kiezen en 'twijfel' noteren. Een waarde onbekend en een CSV-ingang vragen bereken.py (voorstel V8). | bereken(None, ...) geeft ValueError (bewust). |
| 46 | VNG-17 | Sanne kan de formule niet in vijf minuten zonder hulp invullen (vaktaal, negen invoeren). | middel | deels | YAML invulhulp met tien vragen in gewone taal, elk met een keuzelijst. Niet getest met echte gebruikers. | Tekstregel; vervangt de oude negen getallen niet in de code. |
| 47 | VNG-18, VNG-19, RV2-J16 | AI-diensten, aggregatie en mitigaties (klantsleutels, open broncode, EU-support) ontbreken. | middel | open | Vraagt nieuwe invoer in bereken.py en toetsing door een AVG- en AI Act-deskundige (voorstel V5). Niet gedaan om geen ongetoetste regels in de formule te zetten. | bereken(1,1,1,1,gegevens=2): AI-chatbot en gewone SaaS geven hetzelfde: streef 2, eis 2. |
| 48 | VNG-20 | BIO, BIA, DPIA, GEMMA en de Cyberbeveiligingswet worden niet hergebruikt. | middel | deels | YAML invulhulp.bio_mapping: vertrouwelijkheid naar gegevens, maximaal toelaatbare uitvalduur naar tijd, DPIA hoog risico naar gegevens 3, velden gemma_functie en bron_register, Cbw-eis als wettelijk minimum. De mapping is niet door een beveiligingsdeskundige getoetst. | Tekstregel. |
| 49 | VNG-23 | Gegevens van andere overheden, ketens en onderaannemers tellen niet mee. | middel | deels | YAML gegevens-schaal: hoogste klasse volgens de bronhouder. Onderaannemersbewijs voor SOV-4 en SOV-5 hoort bij de eistekst (contracten). | Tekstregel. |
| 50 | VNG-26 | De lijst-functies leest als antwoord, met inconsistenties tussen rijen. | laag | opgelost | lijst-functies-seal.md heet nu 'Voorbeeld-invullingen' met de kernaanname per rij in de YAML; opnieuw berekend met v3. | Alle 47 rijen opnieuw gerekend: alleen werkplek is veranderd (streepje wordt 2). |
| 51 | VNG-27, MET-7, RV2-J19, RV2-C16 | Kalibratie en voorbeelden zijn geen onafhankelijke validatie; geen vooraf vastgelegde weerlegging. | hoog | open | YAML validatieplan met vijf weerleggingscriteria (W1 tot en met W5) en een dag met vijf deskundigen. Het plan is niet uitgevoerd; dat kan alleen met mensen buiten het team. | ijkset: 12 voorbeelden berekend; kalibratie op 7.815 tenders. Beide zijn eigen aannames. |
| 52 | RV2-C17, RV2-C18 | SEAL-4 en SEAL-3 in de kalibratie zijn onbetrouwbaar of niet gecontroleerd. | laag | deels | Kalibratie opnieuw gedraaid. De tabel is niet gevalideerd; alleen de steekproeven in kalibratie-samenvatting.md. | SEAL-3: 1.186 (15,2%), SEAL-4: 85 (1,1%); van de 85 hebben 31 een signaalwoord. |
| 53 | MET-1, RV2-J15 | De formule meet gevolgernst en afhankelijkheid, niet blootstelling aan buitenlandse wetgeving (kans maal gevolg). | hoog | deels | Vervangtijd brengt afhankelijkheid binnen. Blootstelling (eigenaar, host, subverwerker) is geen invoer; het rapport v3 zegt dat de uitkomst een kritikaliteitsklasse plus gegevens is. De vragen N, E en B uit MET-1 zijn niet overgenomen zonder deskundige. | Twee systemen met gelijke scores (Amerikaanse SaaS en Europese open source) krijgen dezelfde uitkomst. |
| 54 | MET-8, RV2-J17 | Verborgen kardinaliteit (U-1, U+K) en negen invoeren; geen opzoektabel per doel. | middel | deels | Rapport v3 toont de tabel U naar doelniveaus en de YAML noemt de formules per doel. Een hercoderingstest is niet gebouwd. | Tabel gegevens tegen U in het rapport, met bereken.py berekend. |
| 55 | MET-9, RV2-J18 | Standaard hoog (gegevens 2 geeft eis 2), autonomy washing en geen portfolio-alarm. | middel | deels | Vloer G = 2 is benoemd in open_keuze. YAML beheer.portfolio_alarm: boven 35% eis 3 herscoring van 20%; marktverkenning is verplicht vanaf eis 3. Alarm is niet in de code. | Kalibratie: 16,3% van de tenders heeft eis 3 of hoger. |
| 56 | MET-13 | K verhoogt de eis bij lage impact (kaartviewer met vervangtijd 4). | middel | deels | K komt nu alleen van vervangtijd 4 en is niet meer splitsbaar. Bij U <= 1 geeft K nog een eis van 2 op SOV-4. Voorstel V9 met K alleen bij U >= 2; dat raakt 176 eisniveaus op de grid en vraagt een keuze van de opdrachtgever. | bereken(1,2,1,4,gegevens=0): streef 2, eis 2 op SOV-4. |
| 57 | MET-14 | Schijnprecisie: acht doelen zijn feitelijk drie coordinaten. | laag | opgelost | Rapport v3 zegt dat het profiel een afleiding van U, G en K is. | Rapportcontrole. |
| 58 | MET-15, RV2-C6 | Bereik en tijd kosten invulwerk en veranderen weinig; factoren zonder effect. | laag | bewust niet | Taak is het plafond, bereik en tijd bepalen daaronder de impact; tijd stuurt ook de grens met vervangtijd. Weglaten zou de vervangtijd-as breken. | Gemeten op het grid: bereik zonder effect in 84,4%, tijd 76,6%, vervangtijd 46,6%, taak 23,3%, gegevens 7,0%. |
| 59 | LEV-C1 | Gunningsdoelen (55% van de score) hebben geen ondergrens; punten voor onverifieerbare beloften. | hoog | deels | Boven niveau 1 telt alleen met bewijs (sovereignty_score). Een ondergrens van 30% per doel en een boete bij een niet nagekomen toezegging zijn beleidskeuzes en contractregels (contracten/). | sovereignty_score({alle doelen 4}, uitkomst) zonder bewijs: gelijk aan overal 1. |
| 60 | LEV-C2, LEV-C9 | Kill switch, wijziging van zeggenschap en nulconstructies op niveau 0 en 1 blijven toegestaan. | hoog | bewust niet | Basiseisen op elk niveau zijn contractvoorwaarden en horen bij contracten/. SOV-1 is nu eis vanaf 3. | Kaartviewer: eis 1; basiseisen staan niet in bereken.py. |
| 61 | LEV-C10 | Gebruiksdrift: na gunning komen zwaardere gegevens in de dienst. | middel | deels | YAML invulregel (nieuwe classificatie bij wijziging, melding door de leverancier) en beheer.hertoets (jaarlijks). Contractueel vastleggen hoort bij contracten/. | Tekstregel. |
| 62 | LEV-C14 | De classificatie wordt omgebogen via een andere titel of tendersoort. | middel | opgelost | YAML invulregel: de classificatie volgt het feitelijke gebruik, de kalibratie is een startwaarde. | Tekstregel. |
| 63 | RV2-C11 | Tijdbanden: zeven NCTV-banden zijn vijf geworden terwijl de tekst 'volgen' zegt. | laag | deels | YAML-commentaar zegt nu 'vereenvoudigd van zeven naar vijf banden'. Bandgrenzen zijn niet gewijzigd. Voorstel twee weken en zes maanden staat onder open_keuze. | Tekstregel. |
| 64 | RV2-J14, RV2-C13, RV2-C25b | Koppeling factor en doel onduidelijk: SOV-5 hardware, SOV-8 niet als keuze benoemd. | laag | opgelost | YAML eigen_aanname noemt SOV-8 en de SOV-5-lezing. De ondergrens-waarden 0 en 3 zijn bewust. | Tekstregel. |
| 65 | RV2-C23 | Duplicaten in de TenderNed-data. | laag | bewust niet | Het gaat om de data, niet om de formule. | Niet van toepassing. |
| 66 | NIEUW-1 | Bij het afronden gevonden: gevoeligheid() gaf een ValueError zodra een buurwaarde taak 4 met bereik of tijd onder 3 gaf. | middel | opgelost | bereken.py r. 261-265: ongeldige buurinvoer wordt overgeslagen (try/except ValueError). Zie het rapport over de wijziging. | gevoeligheid(taak=3,bereik=2,tijd=2,vervangtijd=3,gegevens=2) crashte; geeft nu eisniveau 2 en meldt bereik, tijd, vervangtijd en gegevens omhoog. test_gevoeligheid groen. |
| 67 | NIEUW-2 | Bij het afronden gevonden: kalibreer.py stopte met een ValueError voor signaalwoord meldkamer bij een gemeente (taak 4, bereik 2). | laag | opgelost | YAML: meldkamer-regel krijgt bereik_min 3, en kalibratie.taak4_minimum; kalibreer.py trekt bereik en tijd op tot 3 bij taak 4. | python3 -I kalibreer.py draait weer; 7.815 tenders. |

## Tellingen per status

Samengevoegde gaten (regels in de tabel): 67, waarvan 2 nieuw gevonden bij dit werk (NIEUW-1 en NIEUW-2).

| Status | Regels in de tabel | Bron-gaten (ids, strengste status telt) |
|---|---|---|
| opgelost | 23 | 40 |
| deels | 27 | 52 |
| bewust niet | 10 | 11 |
| open | 7 | 14 |
| totaal | 67 | 117 |

Bron-gaten: R 12, I 13, VNG 27, MET 16, LEV-C 14, RV2-J 16, RV2-C 19, samen 117. Een id met meerdere delen telt voor zijn strengste deel.

Per bron (aantal bron-gaten, ids met meerdere delen op het strengste deel):

| Bron | opgelost | deels | bewust niet | open | totaal |
|---|---|---|---|---|---|
| R | 7 | 3 | 1 | 1 | 12 |
| I | 6 | 4 | 1 | 2 | 13 |
| VNG | 8 | 15 | 1 | 3 | 27 |
| MET | 4 | 9 | 1 | 2 | 16 |
| LEV-C | 5 | 7 | 2 | 0 | 14 |
| RV2-J | 4 | 6 | 2 | 4 | 16 |
| RV2-C | 6 | 8 | 3 | 2 | 19 |

## Voorstellen voor bereken.py

Deze wijzigingen heb ik niet zelf gedaan. De opdracht liet alleen een aantoonbare fout toe, en dat was alleen gevoeligheid() (zie regel NIEUW-1). Elk voorstel noemt het regelnummer in bereken.py versie 3.0 en de exacte nieuwe tekst.

**V1. voldoet() en sovereignty_score() controleren de aangeboden niveaus (R7).** Voeg in beide functies direct na `bewijs = bewijs or {}` in:

```
for doel, n in aangeboden.items():
    if doel not in DOELEN:
        raise ValueError(f"onbekend doel {doel!r}")
    if not isinstance(n, int) or isinstance(n, bool) or not 0 <= n <= 4:
        raise ValueError(f"niveau voor {doel} moet een geheel getal van 0 tot 4 zijn, kreeg {n!r}")
```
Een doel dat ontbreekt terwijl er een eis is, telt al als 0 (r. 209). Nieuwe tests: None, 99, -1 en "SOV-9" geven een ValueError.

**V2. Het veld hoofdniveau verdwijnt (R5d, VNG-2, MET-11).** Verwijder `hoofdniveau=None,` op r. 166 en `hoofdniveau=streef,` op r. 193. Geen cijfers veranderen. Geen enkele test gebruikt het veld.

**V3. Een verlopen parameter geeft een waarschuwing (I12a, VNG-9, VNG-22).** Boven in het bestand: `from datetime import date`. Na `waarschuwingen, bewijsplicht = [], []` (r. 67) invoegen:

```
if date.today().isoformat() > PARAMETERS["plafond_geldig_tot"]:
    waarschuwingen.append("VERLOPEN: plafond_eis geldt tot " + PARAMETERS["plafond_geldig_tot"] +
                          "; laat de beheerder de bron bevestigen of aanpassen.")
```
Gevolg: na 2027-06-30 hebben alle uitkomsten deze waarschuwing. Geen test gaat stuk: geen test eist een lege lijst waarschuwingen.

**V4. SOV-4 minstens G-1 bij G >= 3 (MET-12b).** Na r. 102 (`r["SOV-4"] = ...`) invoegen:

```
    if G >= 3:
        d["SOV-4"] = max(d["SOV-4"], G - 1)
        r["SOV-4"] += "; minstens G-1 omdat bijzondere gegevens zelfstandig migreren vragen"
```
Gemeten op 5.200 cloud- en beheercombinaties: 564 profielen veranderen, 0 eisniveaus.

**V5. Integriteit, AI en klantsleutels (I8b, I9c, RV2-C14, VNG-18, VNG-19, RV2-J16).** Drie nieuwe parameters met standaardwaarde, zodat bestaande aanroepen gelijk blijven: `integriteit=0` (alleen 0 of 3), `ai=False`, `sleutels_klant=False`. Plaats het na het staatsgeheim-blok (r. 124):

```
    if integriteit == 3:
        for doel in ("SOV-4", "SOV-7"):
            d[doel] = max(d[doel], 3)
            r[doel] += "; minstens 3 omdat integriteit (bewijswaarde, gezaghebbende gegevens) zwaar telt"
    if ai:
        for doel in ("SOV-2", "SOV-3"):
            d[doel] = min(3, d[doel] + 1) if G < 4 else d[doel]
            r[doel] += "; een niveau hoger door verwerking met een AI-model van de leverancier of een derde"
    if sleutels_klant and G >= 3 and bewijs_sleutels:
        for doel in ("SOV-3", "SOV-7"):
            d[doel] = max(2, d[doel] - 1)
            r[doel] += "; een niveau lager omdat de klant de sleutels beheert (met bewijs)"
```
Daarvoor ook `bewijs_sleutels=False` als parameter. De validatie van de nieuwe parameters in `_controle`. Alle drie vragen toetsing door een deskundige (AVG, AI Act, beveiliging) voordat ze in gebruik gaan.

**V6. Uitleg, invuller, datum en yaml-hash in de uitvoer (I13, VNG-21, MET-16, RV2-J20).** Nieuwe parameters `uitleg=None, invuller="", datum=""`. Na de controles (r. 56) invoegen:

```
    uitleg = uitleg or {}
    for naam in ("taak", "gegevens", "vervangtijd"):
        verplicht = (naam == "taak" and taak >= 3) or (naam == "gegevens" and gegevens >= 3) or (naam == "vervangtijd" and vervangtijd <= 1)
        if verplicht and not str(uitleg.get(naam, "")).strip():
            raise ValueError(f"uitleg voor {naam} is verplicht bij deze score")
```
En in `basis` (r. 161) toevoegen: `"uitleg": uitleg, "invuller": invuller, "datum": datum`. De hash van seal-formule.yaml hoort in de aanroeper, niet in de rekenfunctie.

**V7. Een label met de scope in de uitvoer (I4).** Na het berekenen van `eisniveau` (r. 172): `label = f"eis {eisniveau}, streef {streef}, scope {scope_eff}, doelen {', '.join(binnen)}"` en dat meegeven in de return op r. 193 als `label=label`. Zo verschijnt de scope altijd naast het getal.

**V8. Onbekende waarden en een batch (VNG-16).** Een nieuwe functie `bereken_onbekend(**invoer)` onder `bereken`: vervang elke `None` door 3 (bij `vervangtijd` door 4; bij `taak` 3), roep `bereken(**invoer)` aan en voeg per vervangen veld een waarschuwing toe: `"onbekend: <veld>, gerekend met <waarde>"`. Daarnaast `bereken_csv(pad)` die een CSV met kolommen applicatie, taak, bereik, tijd, vervangtijd, gegevens, scope per regel doorrekent en een kolom `onzeker` toevoegt. Taak 4 wordt nooit ingevuld voor een onbekende waarde, omdat dat bereik en tijd >= 3 vraagt.

**V9. K telt alleen bij U >= 2 (MET-13). Alleen na een keuze van de opdrachtgever.** Op r. 101 `min(3, U + K)` vervangen door `min(3, U + (K if U >= 2 else 0))` en op r. 105 `min(3, max(0, U - 1) + K)` door `min(3, max(0, U - 1) + (K if U >= 2 else 0))`. Gemeten: 522 profielen en 176 eisniveaus veranderen op de grid. Het haalt de eis van 2 weg bij een kaartviewer met vervangtijd 4, maar ook bij andere lage-impactsystemen die echt niet te vervangen zijn.
