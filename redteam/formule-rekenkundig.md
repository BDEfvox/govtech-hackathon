# Red team SEAL-formule 2.1: rekenkundige gaten

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../seal-formule/MATRIX-K-D.md); de map `onderzoek/seal-formule/` is nu `seal-formule/`.

Opdrachtgever-rol, alleen lezen. Niets in `onderzoek/seal-formule/` gewijzigd. Alles gedraaid op een kopie in /tmp met `python3 -I`; `pytest -p no:cacheprovider` geeft 44 groen (de tests missen de gaten hieronder, zie R12).

Notatie invoer: `bereken(taak, bereik, tijd, uitwijk, gegevens, contract, concentratie, ondergrens, wettelijk_minimum, scope)`. Uitkomst: hoofdniveau (H) en eisniveau (E). "Gemeten" = werkelijk uitgevoerd.

## Wat wel standhoudt (gemeten, 200.000 combinaties)

Brute force over taak, bereik, tijd (0-4), uitwijk, contract, concentratie (0-1), gegevens (0-4), ondergrens (0,3), wettelijk_minimum (0-4) en scope cloud/beheer/software = 200.000 combinaties; scope geen apart.
- Monotoniteit: 0 schendingen op H, E en elk doel afzonderlijk bij verhoging van taak, bereik, tijd, gegevens, contract, concentratie, ondergrens, wettelijk_minimum. Alleen uitwijk verlaagt (bedoeld).
- H springt nooit met 2 bij een stap van een invoer. H = 4 komt nooit voor zonder U = 4, G = 4 of wettelijk_minimum = 4. E = 4 nooit zonder G = 4 of wm = 4. Bij H >= 3 is E altijd >= 3, dus de motivering wordt nooit gemist.
- Ongeldige invoer (None, "1", 1.0, True, -1, 5, nan, "Cloud", "cloud ", "") geeft een ValueError. Dat is goed.
- Het rapport zegt dat een doorrekening over alle combinaties niet is gedaan; dat klopt nu wel en levert geen monotoniteitsfout op.

## Gaten

### R1. Scope-wissel laat gegevens verdwijnen: staatsgeheim op SEAL 0 of "geen SEAL"  (hoog)
- `taak=0, bereik=0, tijd=0, gegevens=4, scope=software` geeft H = 0, E = 0, bepalend = [], geen waarschuwing. Zelfde invoer met scope cloud of beheer geeft H = 4, E = 4.
- `gegevens=3, taak=1, bereik=1, tijd=1, scope=software`: H = 1, E = 0 (cloud: 3 en 3).
- `scope=geen` met `taak=4, bereik=4, tijd=4, gegevens=4`: H = None, E = None. `voldoet({}, uitkomst)` geeft dan `(True, {})`.
- Omvang: van de 50.000 cloud-combinaties daalt H bij wissel naar software in 13.608 gevallen (27%): 62 keer met 4 niveaus, 1.128 keer met 3, 3.802 keer met 2, 8.616 keer met 1 (E vergelijkbaar). Beheer geeft altijd hetzelfde als cloud (0 verschil).
- Oorzaak: `G = gegevens if scope in (cloud, beheer) else 0`. De scope is een vrij vinkje van de invuller en wordt niet getoetst. Software die de opdrachtgever zelf draait kan wel telemetrie, licentie-activering of updates via de leverancier hebben; staatsgeheim of bijzondere persoonsgegevens verdwijnen toch uit de som.
- Oplossing: (a) G altijd meetellen voor SOV-2, 3 en 7 zodra gegevens >= 3, ongeacht scope; (b) bij scope software of geen en gegevens >= 3 een harde waarschuwing of weigering ("scope nog eens bevestigen met tweede persoon"); (c) scope niet als vrije invoer maar afleiden uit 3 ja/nee-vragen (host de leverancier, heeft de leverancier toegang, levert de leverancier updates); (d) `voldoet()` bij `eis` zonder inhoud niet "True" laten teruggeven maar `None`.

### R2. wettelijk_minimum is geen ondergrens in alle situaties  (hoog)
De YAML zegt: "wettelijke minimumeisen blijven de ondergrens; de formule mag er nooit onder komen". Gemeten:
- `wettelijk_minimum=4, scope=geen` (rest 0): H = None, alleen een tekstwaarschuwing. Het minimum wordt dus onderschreden.
- `wettelijk_minimum=1` (rest 0): H = 1, E = 0. Een wettelijk minimum van 1 is geen eis, alleen gunning. Pas bij 2 wordt het een knock-out (E springt 0 -> 2 bij wm 1 -> 2, 4.580 combinaties).
- wm werkt alleen op SOV-2, 3, 4, 7: op SOV-1, 5 en 6 is een wettelijk minimum niet af te dwingen. Bij scope software ontbreekt SOV-3 helemaal.
- `wettelijk_minimum=0` betekent zowel "geen" als "niet ingevuld". De vindplaats (de YAML eist "alleen invullen met vindplaats") wordt nergens afgedwongen of vastgelegd. Omhoog gokken: `taak=0, bereik=0, tijd=0, wettelijk_minimum=4` geeft H = 4, E = 4, bepalend "wettelijk minimum", zonder bewijs; de rem op overvragen (H4 alleen bij U, G of wm = 4) is zo met een vrij getal te omzeilen. Omlaag gokken: weglaten van wm = 4 geeft H = 0 bij dezelfde invoer.
- Oplossing: wettelijk_minimum als object {niveau, vindplaats} met verplichte vindplaats bij niveau > 0; bij scope geen en wm > 0 een fout (geen None); wm 1 ook als eis laten gelden of de eisdrempel expliciet zetten; wm op alle doelen laten werken waar het wettelijk van toepassing is.

### R3. Gokken door de invuller: vijf onverifieerbare vlaggen verlagen het niveau  (hoog)
De vlaggen uitwijk (1 = verlagend), contract, concentratie, ondergrens en wettelijk_minimum (laten staan op 0 = verlagend) zijn vrije invoer zonder bewijs.
- Gemeten over alle 49.375 invoeren waarbij een eerlijke invuller minstens een van de vlaggen anders had: de gok (uitwijk=1, contract=0, concentratie=0, ondergrens=0, wm=0) verlaagt H in 24.246 gevallen (49%): 16.482 keer met 1, 5.060 met 2, 2.176 met 3, 528 met 4. E: 7.080 keer met 2, 2.428 met 3, 2.176 met 4.
- Eén vlag is genoeg. `taak=4, bereik=0, tijd=4, gegevens=2`: H = 4. Met `uitwijk=1`: H = 3. `taak=4, bereik=3, tijd=4, gegevens=2`: 4 -> 3 met uitwijk=1. Het mechanisme van uitwijk (een band af op tijd) werkt alleen als bereik < tijd_eff, dus juist bij "snel merkbaar, klein bereik" (meldkamer) is het vinkje bepalend.
- Uitwijk verlaagt ook SOV-2 en SOV-7 (buitenlandse wetgeving, toezicht) via U, terwijl een geoefende uitwijk daar niets aan verandert. `taak=4, bereik=0, tijd=4, gegevens=0` met uitwijk: SOV-2/7 van 4 naar 3. Conceptuele fout: uitwijk hoort alleen SOV-1 (en SOV-4) te raken.
- Een enkele stap uitwijk 0 -> 1 verlaagt E met 2 in 548 combinaties (door de klif, zie R4).
- Oplossing: uitwijk alleen op SOV-1 en SOV-4 laten werken; uitwijk, contract en concentratie met verplichte bewijsvelden (datum laatste oefening, contractnummer en einddatum, aantal functies) en tweede invuller; in de uitvoer een "gevoeligheidsregel": wat gebeurt met H en E als elk van deze vlaggen omslaat, en markeer tenders waarbij een vlag het eisniveau verandert.

### R4. Klif in de eis: sprongen van 2 niveaus, niveau 1 bestaat niet als eis  (hoog; rapport zegt het tegenovergestelde)
Rapport 2.1: "Geen sprongen van twee niveaus meer." Dat geldt voor H, niet voor E. Een eis begint pas bij 2, dus een stap van 1 factor geeft E 0 -> 2:
- `taak=1, bereik=0, tijd=1` (U = 1, E = 0); alleen `contract=1` erbij: SOV-4 wordt 2, E = 2. Een vinkje maakt van "geen eis" een knock-out.
- `gegevens 0 -> 1` met `ondergrens=3`: E 0 -> 2. `wm 1 -> 2`: E 0 -> 2.
- Gemeten per invoer, aantal stappen met E +2: taak 5.890, wettelijk_minimum 4.580, gegevens 2.256, ondergrens 2.216, bereik 1.590, contract 1.224, concentratie 1.224, tijd 1.096.
- Ook SEAL-1 komt nooit als eis voor (E in {0, 2, 3, 4}): de verdeling (H, E) is (1,0): 8.726 combinaties, (2,2): 24.086. Een lage score op een doel is daarmee nooit bindend, terwijl het framework per doel een minimum kent.
- Oplossing: kies bewust: of eis vanaf niveau 1 (dan zijn alle sprongen 1), of expliciet een drempel met uitleg waarom 1 niet bindt; documenteer de klif in het rapport en laat de uitvoer tonen "de volgende stap omhoog maakt dit een eis".

### R5. Profiel per doel is onderling inconsistent bij staatsgeheim en bij U = 4  (hoog)
- Staatsgeheim in de cloud: `gegevens=4`, rest 0: SOV-2, 3 en 7 = 4 (eis), maar SOV-4 (zelfstandig draaien, migreren) = 0 (vorm "geen"), SOV-6 = 0 (zelfde K=0), SOV-1 = 0. Het meest geheime systeem mag volledig vastzitten zonder eis op uitwijkbaarheid. Met `contract=1`: SOV-4 = 1, nog steeds geen eis.
- DigiD-achtig: `taak=4, bereik=4, tijd=4, gegevens=2`: H = 4 maar E = 3, en SOV-1 (dienst overeind houden) heeft vorm "gunning", E = 0. `voldoet({SOV-1: 0, SOV-2: 3, SOV-3: 3, SOV-4: 3, SOV-7: 3}, uitkomst)` geeft `(True, {})`: een aanbieder die op het eerste doel (continuïteit bij een verzoek tot staken) 0 haalt, voldoet bij het meest vitale proces. Het rapport verdedigt dit ("SOV-1 gaat over de onderneming zelf") maar voor U = 4 is SOV-1 precies het risico.
- U = 3 en U = 4 geven gelijke eisen op SOV-2, 4 en 7 (allemaal 3): `bereken(3,4,4,gegevens=2)` en `bereken(4,4,4,gegevens=2)` hebben beide E = 3. De 4 in H is alleen label (5.824 combinaties met H=4, E=3); het onderscheid tussen vitaal (NCTV) en zwaar bestaat dus niet in de eis. Nuttig voor proportionaliteit, schadelijk als de lezer H als eis leest.
- Oplossing: bij U = 4 en bij G >= 3 ook SOV-1 en SOV-4 als eis (op 2 of 3) of een verplichte onderbouwde uitzondering; bij G = 4 ook SOV-4 >= 2; in de uitvoer H niet als "vereist_seal" aanbieden zonder E ernaast (het veld `vereist_seal = hoofd` is misleidend: voor DigiD staat vereist_seal 4, de eis is 3).

### R6. U = min(taak, max(bereik, tijd_eff)) laat vitale taken verdwijnen  (middel)
- `taak=4, bereik=1, tijd=1` (vitaal proces volgens de YAML-definitie, maar klein bereik, snel merkbaar na een dag): U = 1, H = 1, E = 0, gunning alleen.
- `taak=4, bereik=0, tijd=0`: H = 0, E = 0, geen waarschuwing. Een proces op de NCTV-lijst kan zo op SEAL-0.
- `taak=3, bereik=1, tijd=0`: U = 1; een wettelijke taak die na een week stilvalt heeft geen eis (tenzij G of ondergrens).
- Het gedrag volgt uit het ontwerp (max van bereik en tijd), maar taak 4 is per definitie "vitaal of andere overheden kunnen hun wettelijke taak niet uitvoeren": dat contrasteert met een uitkomst 0 of 1.
- Oplossing: vloer U >= taak - 1 voor taak >= 3 (of: taak = 4 geeft U >= 3), en een waarschuwing "taak 4 met U < 3: controleer bereik en tijd" in de uitvoer.

### R7. voldoet() valideert niets  (middel)
- Waarden buiten 0-4 worden geaccepteerd: `voldoet({"SOV-2": 99, "SOV-3": 3, "SOV-4": 3, "SOV-7": 3}, uitkomst)` geeft True; `{"SOV-2": -1}` bij scope geen geeft True.
- `None` als niveau geeft een TypeError (crasht in plaats van afkeuren). Onbekende sleutels ("SOV-9") worden stil genegeerd; een ontbrekend doel telt als 0 (goed) maar wordt niet gemeld.
- Bij scope geen is `eis` alleen None-waarden, dus elke aanbieder voldoet. Samen met R1 betekent dat dat een verkeerde scope-keuze de hele toets uitschakelt.
- Oplossing: valideer `aangeboden` (int 0-4, bekende doelen), meld ontbrekende doelen apart en geef bij scope geen een expliciete status "niet van toepassing" in plaats van True.

### R8. Ondergrens is geen ondergrens  (middel)
- De naam en de invoerwaarde 3 suggereren een vloer van 3 (YAML: "systeem voor openbare orde ... of basisregistratie"), maar de formule geeft hooguit max(U, G) + 1: `ondergrens=3` met rest 0 geeft H = 1, E = 0. `taak=3, bereik=1, tijd=0, ondergrens=3, gegevens=0` geeft H = 2.
- Zonder gegevens-invoer (G = 0, wat bij scope software en geen altijd zo is) werkt de verzwaring nauwelijks; bij scope geen wordt ondergrens zonder melding genegeerd (alleen wm krijgt een waarschuwing). Het bekende gat "politie opsporing: verwacht 4, formule 3" blijft zo bestaan.
- Een invuller die ondergrens weglaat verliest 1 niveau; zie R3.
- Oplossing: hernoem naar `verzwaring`, of maak er echt een vloer van op de eisdoelen; waarschuw bij ondergrens > 0 met scope geen of software.

### R9. Tendersoort-standaardwaarden bepalen de uitkomst, niet de tender  (middel)
Gemeten uit de YAML en bereken.py:
- Per tendersoort is taak een plafond voor U. ict-saas, ict-m365, ict-contact, ict-dms, ict-beheer, rijk-subsidies, rijk-kamerstukken hebben taak 2: bij elk bereik (ook landelijk, bereik 4) en gewone persoonsgegevens blijft H = 2. Bij contract=1 wordt het 3. `bereken(2,4,2,gegevens=2)` geeft H = 2. Een Rijksbreed SaaS-platform met BSN zit dus structureel op 2 tot iemand taak ophoogt.
- Bereik komt uit de exacte tekst van "soort organisatie". Alleen vijf waarden zijn gemapt; de rest valt op standaard 2: Onderwijs en onderzoek (8.501), Overig publiekrechtelijk (7.877), Corporatie/nutsbedrijf (3.293), Regionaal of lokaal (2.602), Onbekend (2.321), Zorg (1.402) = 25.996 van 75.758 aankondigingen (34,3%). Zorg en nutsbedrijven (mogelijk vitaal) krijgen bereik 2.
- Gegevens is 2 voor bijna alle soorten, 1 of 0 voor sommige (ict-web, ict-netwerk 1, ict-gis 0). Medische of justitiegegevens komen er alleen uit via een titelwoord.
- Scope geen voor ict-pentest, ict-werkplek, fac-print en inh-ict: een pentest-leverancier of werkplekbeheerder heeft doorgaans uitgebreide toegang (zie R1); de scope is per soort ingesteld, niet per tender. ict-werkplek (G = 1) kan bijvoorbeeld een cloudgebaseerd werkplekplatform zijn.
- Contract staat in de kalibratie altijd op 0, uitwijk altijd 0; in het scenario contract=1 gaat 82% naar SEAL-3 (rapport par. 6), maar de echte verdeling is daardoor onbekend.
- Signaalwoorden missen veelvoorkomende varianten (gemeten met de regexen uit de YAML): "e-Herkenning" (alleen "eherkenning"), "Digi-D", "Meld kamer", "P2000", "BRK" (alleen BRP en basisregistratie), "EPD", "Zorgdossier", "Ziekenhuis informatiesysteem", "WMO-administratie", "waterkering". De woorden zoeken in de titel en niet in de beschrijving, behalve de beschikbaarheidsregel; 96,8% van de rijen raakt geen enkel woord.
- Oplossing: gebruik de standaardwaarden alleen als voorinvulling met zichtbare markering; vul bereik ook voor Zorg, Onderwijs, Corporatie en Onbekend met een eigen map of een veilige hogere standaard met "onbekend"-status; voeg varianten toe (`e-?herkenning`, `digi-?d`, `\bbrk\b`, `\bepd\b`); laat scope per tender bevestigen.

### R10. Rapport en code zeggen niet hetzelfde  (laag)
- Rapport: "Geen sprongen van twee niveaus." Onjuist voor E (R4).
- `vereist_seal = hoofd`: voor DigiD vereist_seal = 4 terwijl de knock-out 3 is.
- Rapport sectie 3: "Eerlijk gezegd: het hoofdniveau is het hoogste van U en G": waar, maar de vloeren (ondergrens, wm) en K tillen ook; niet het hele rapport is consistent over wat H is.
- Bepalend: het veld "afhankelijkheid van een leverancier" verschijnt nooit bij K = 0 (gecontroleerd op 150.000 combinaties), goed; maar bij bepalend = ["uitvalimpact"] bij U = 1 ontbreekt dat het 'alleen gunning' is.
- Oplossing: rapport corrigeren en `vereist_seal` hernoemen naar `streefniveau`.

### R11. Marktwaarschuwing en motivering op eisniveau, niet op streefniveau  (laag)
- Bij H = 4, E = 3 verschijnt de waarschuwing dat niemand SEAL-4 haalt (goed), maar `motivering_verplicht` hangt aan E >= 3. Bij E = 2, H = 3 kan niet voorkomen (gemeten), dus geen gat; wel: bij E = 2 en gunning met hoge Sovereignty Score-gewichten (SOV-5 20, SOV-1 15, SOV-6 15 = 50% van de score op doelen zonder eis) is geen motivering vereist. De gewichten staan los van de eis; een tender kan 50% van de score op gunningsdoelen leggen die de formule niet beoordeelt.
- Oplossing: motivering verplicht ook als een doel met gewicht >= 15 een streefniveau >= 3 heeft.

### R12. Testdekking verbergt R1 tot en met R4  (laag)
`test_bereken.py` gebruikt een rooster met ondergrens (0, 3), wettelijk_minimum (0, 3) en scopes cloud, beheer en software (nooit geen); wm 1, 2 en 4 en de combinatie scope geen met wm of gegevens worden niet getoetst; `voldoet` heeft geen negatieve tests (R7). Voeg rooster-uitbreiding toe: wm 0-4, scope geen, invarianten "E springt niet met meer dan 1", "scope-wissel verlaagt H niet met meer dan 1", "wm > 0 geeft nooit None".

## Voorrang voor herstel
1. R1 en R2 (scope en wm kunnen een niveau tot 4 stappen verlagen of een verplicht minimum negeren).
2. R3 (gokruimte) en R4 (klif, onjuiste claim in het rapport).
3. R5, R6, R7, R8, R9.
4. R10 tot en met R12.
