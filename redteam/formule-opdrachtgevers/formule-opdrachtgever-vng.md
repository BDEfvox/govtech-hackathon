# SEAL-formule v2.1: gatenlijst van de opdrachtgever (VNG Realisatie)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../../seal-formule/MATRIX-K-D.md); de rekenscripts onder `/tmp/` staan niet in de repo.

Doel: vinden waarom ik dit NIET aan 342 gemeenten, provincies, waterschappen en het Rijk kan geven. Gelezen: seal-formule.yaml, bereken.py, rapport v2, lijst-functies-seal.md, framework v1.2.1 (fw.txt). Alle doorrekeningen met `bereken.py` (python3 -I, bestanden onaangeroerd; rekenscripts in /tmp/gatenwerk). Bronnen buiten de stukken: 2 webzoekacties (Cyberbeveiligingswet in werking 15 aug 2026 volgens Rijksoverheid-koppen; BIO2 v1.3 voor alle overheidslagen), alleen koppen gezien, niet nagelezen.

Notatie invoer: t=taak, b=bereik, ti=tijd, uw=uitwijk, g=gegevens, c=contract, k=concentratie, o=ondergrens, wm=wettelijk_minimum. Uitkomst: H=hoofdniveau, E=eisniveau.

Wat wel klopt (geteld, 25.000 combinaties taak/bereik/tijd/gegevens/contract/concentratie/ondergrens/wm): geen sprong >1 niveau, nooit een daling bij stijgende factor. Daar zit het gat niet.

## Samenvatting

| Ernst | Aantal |
|---|---|
| Hoog | 11 |
| Middel | 12 |
| Laag | 4 |
| Totaal | 27 |

---

## A. Eenduidigheid: 10 uitvragen, twee redelijke inkopers

Inkoper A leest streng en neemt de zwaarste variant, inkoper B leest letterlijk en neemt het gangbare geval. Beide invullingen zijn verdedigbaar met de tekst van de YAML.

| # | Uitvraag | Invoer A | Invoer B | A: H / E (eisen) | B: H / E (eisen) | Verschil komt door |
|---|---|---|---|---|---|---|
| 1 | Zaaksysteem (SaaS) | t3 b2 ti2 g3 k1 | t2 b2 ti1 uw1 g2 | 3 / 3 (SOV-2,3,4,7 op 3) | 2 / 2 (alle op 2) | taak 3 ("wettelijke termijn in gevaar": bijna elke zaak heeft er een) vs 2; g3 (sommige zaaktypen sociaal domein) vs g2 (gangbaar); concentratie (zaak+dms+formulieren = 3 functies?) |
| 2 | Parkeervergunningen-app | t2 b2 ti1 g2 o3 | t1 b1 ti1 g1 | 3 / 3 (4 doelen op 3) | 1 / 0 (geen eis) | ondergrens "openbare orde/veiligheid" (handhaving?); kenteken wel/niet persoonsgegeven (g2 vs 1); bereik inwoners vs afdeling |
| 3 | Hosting 126 applicaties | t3 b2 ti3 g3 k1 o3 | t2 b2 ti2 g2 k1 | 3 / 3 (SOV-2,3,4,7 op 3) | 3 / 3 maar SOV-2,3,7 op 2, SOV-4 op 3 | "zwaarste functie" onder 126 apps: A pakt BRP-app, B pakt typisch; zelfde H, andere eisen op 3 van 4 doelen |
| 4 | GGD-dossier | t3 b3 ti2 g3 cloud | idem, scope software | 3 / 3 (4 doelen) | 3 / 3 maar SOV-3 n.v.t., G=0 | scope: SaaS of pakket in eigen datacenter met leverancier op afstand. Bij B telt "medisch" niet mee (zie gat 6) |
| 5 | Raadsinformatiesysteem | t3 b2 ti2 g2 | t1 b1 ti1 g1 | 2 / 2 | 1 / 0 | gemeenteraad-taak is wettelijk (t3) of "ondersteunend" (t1); bereik raad vs organisatie; geheime stukken (g2) vs openbaar (g1) |
| 6 | Belastingpakket | t3 b2 ti1 g2 c1 | t3 b1 ti1 g2 c0 | 3 / 3 (SOV-4 op 3) | 2 / 2 (SOV-2,3,7 op 2) | bereik "afdeling" vs "inwoners"; contract vastzittend (is "12 maanden vervangen" te schatten?) |
| 7 | BAG-registratie | t3 b3 ti1 g0 o3 | t2 b2 ti0 g0 | 3 / 3 (SOV-2,3,4,7) | 2 / 2 (SOV-2,4,7) | ondergrens noemt "BRP, BRK" maar niet BAG; open data = g0 maar bronhouderstaak wettelijk |
| 8 | Chatbot op website | t1 b2 ti1 g2 | t0 b2 ti0 g1 | 2 / 2 | 1 / 0 | gesprekken bevatten door inwoners ingetikte persoonsgegevens (g2) of "gewoon publieke vragen" (g1); "comfort" (t0) of "dienst" (t1) |
| 9 | E-mail | t3 b2 ti3 g3 | t2 b2 ti2 g2 | 3 / 3 | 2 / 2 | mailbox bevat alles: hoogste (g3) of gangbaar (g2); tijd 1 dag vs 3 dagen |
| 10 | Back-updienst | t1 b2 ti1 g3 | t3 b2 ti0 g2 | 3 / 3 (SOV-2,3,7) | 2 / 2 (SOV-2,3,4,7) | taak van een back-up: "niets valt stil" (t1) of "herstel na ramp" (t3); tijd-tot-schade bestaat niet voor een back-up; g = hoogste of gangbare klasse |

Resultaat: H verschilt in 8 van 10 uitvragen, het eisprofiel in 10 van 10. Drie keer verschilt de uitkomst met een volledig niveau op de knock-out (1, 2, 5, 8 zelfs van "eis" naar "geen eis"). Dit zijn geen slordige invullers: elk verschil volgt uit een zin in de schaaldefinitie die twee lezingen toelaat. De formule is dus niet eenduidig, ondanks "dezelfde invoer, dezelfde uitkomst" (rapport par. 1). Rapport par. 7 punt 3 erkent dit en lost het op met "scoor met meerdere mensen, consensus", wat bij 342 organisaties met 1 inkoper niet uitvoerbaar is.

---

## B. Gaten

### Hoog

**1. Hoog. Vier van de acht doelen kunnen nooit een eis worden; dat is strijdig met het framework en met de eigen bronscenario van de formule.**
Bewijs: framework par. 1: "The tender specifications indicate a minimum SEAL level ... for each of the Sovereignty Objectives. Tenders that do not offer the required levels consistently across all objectives will be rejected." De formule maakt alleen SOV-2/3/4/7 een eis (`EIS_DOELEN`). Doorrekening DigiD (t4 b4 ti4 g2): per doel SOV-1=4, SOV-5=3, SOV-6=3, eis alleen op SOV-2,3,4,7 op 3. `voldoet()` met een aanbieder die op SOV-1, SOV-5, SOV-6 en SOV-8 niveau 0 heeft (alles anders 3) geeft `(True, {})`: een DigiD-leverancier onder buitenlandse zeggenschap of met niet-EU-keten wint. Terwijl de factor U in de YAML zelf is gedefinieerd als "wat valt stil als de leverancier moet staken", en dat is letterlijk de eerste bijdragende factor van SOV-1 ("ability to sustain secure operations against requests to cease or suspend the service"). De onderbouwing "SOV-1 gaat over de onderneming zelf" slaat de plank mis: voor U=4 is SOV-1 het doel waar de uitvalimpact het hardst op slaat.
Oplossing, regel: *"SOV-1 is een minimumeis als U >= 3: eis = min(3, U). SOV-5 en SOV-6 blijven gunning, maar de uitkomst vermeldt 'geen eis op SOV-5/6/8: bewust gunning, vul de motivering in'. Bij U = 4 en elke eis 3 op SOV-1 geldt het plafond van 3 net als bij de andere doelen."* Laat een jurist beoordelen of een SOV-1-eis proportioneel is; maak het in elk geval een zichtbare keuze per tender in plaats van een stille code-uitzondering.

**2. Hoog. De uitkomst "vereist_seal" en "hoofdniveau" zeggen iets anders dan wat je als eis mag stellen.**
Bewijs: `bereken()` geeft `vereist_seal = hoofd` (het hoogste streefniveau). DigiD: vereist_seal=4, eisniveau=3. Zaaksysteem, vastzittend contract (t3 b2 ti2 g2 c1): vereist_seal=3, maar de eis is 3 alleen op SOV-4 en 2 op SOV-2/3/7. Het framework rekent het totaal van een aanbieder als het LAAGSTE over doelen (rapport par. 4); een "hoofdniveau" als maximum bestaat daar niet. Een inkoper die "vereist SEAL-3" in het bestek zet, overvraagt op drie doelen; bij DigiD zet hij 4 in het bestek terwijl niemand die kan halen. Het veld heet bovendien in de opdracht-zin "het SEAL-niveau bepalen".
Oplossing, uitvoerregel: *verwijder `vereist_seal` en toon als kop: "Minimumeis per doel: SOV-1 x, SOV-2 x, SOV-3 x, SOV-4 x, SOV-7 x. Gunning (streefwaarde): SOV-5 x, SOV-6 x, SOV-8 x." Het getal "hoofdniveau" heet voortaan "zwaarste eis" en mag niet als eis in het bestek.*

**3. Hoog. De uitkomst stopt bij een getal; de gegeven eisen per niveau zijn nergens aan de uitkomst gekoppeld.**
Bewijs: framework par. 3 geeft alleen de omschrijving per SEAL (algemeen) en par. 4 de bijdragende factoren; er staat geen eistekst per doel per niveau in. De formule levert getallen (`per_doel`, `eis`) maar geen bestektekst, vragenlijst of bewijsset per doel en niveau ("wat toon je aan voor SOV-4 op 3?"). Rapport par. 7 punt 8: "Er is geen vragenlijst of bewijslijst". `voldoet(aangeboden, ...)` neemt een `aangeboden` niveau als gegeven aan: niemand bepaalt dat. Een eis die niet toetsbaar is, is niet af te dwingen en niet uit te leggen aan een inschrijver die bezwaar maakt.
Oplossing: *voeg `eistekst.yaml` toe met per doel en niveau (1-4) de tag-vraag (framework par. 4: "questions tagged with the Sovereignty Objective"), het te leveren bewijs en wie toetst. Zolang die ontbreekt moet de uitkomst afsluiten met: "Dit is een niveau, nog geen bestektekst: vul de eisen per doel uit [eistekst] aan."*

**4. Hoog. De schalen laten twee lezingen toe; 8 van 10 uitvragen geven twee verschillende uitkomsten (tabel A).**
Oorzaken die ik per schaal zou dichtspijkeren (exacte teksten):
- *taak 3*: nu "een taak die in de wet staat kan niet worden uitgevoerd, of een wettelijke termijn wordt overschreden". Vrijwel elk systeem heeft een wettelijke termijn. Nieuw: *"3 = de dienst is nodig om een wettelijke taak uit te voeren EN binnen de duur die u bij 'tijd' invult wordt een wettelijke termijn overschreden (denk aan 8 weken Wabo, 6 weken bezwaar) of een uitkering/zorg/veiligheidsplicht niet nagekomen. Alleen een back-up of ondersteunend systeem dat zo'n dienst mogelijk maakt: scoor die op de dienst waar het voor dient."*
- *gegevens*: zie gat 5.
- *bereik*: zie gat 7.
- *"zwaarste functie"* en *concentratie*: zie gat 8.
- *ondergrens*: zie gat 12.
Oplossing voor de kern: *"Bij twijfel tussen twee scores kies je de hoogste en schrijf je een zin waarom twijfel bestond; de uitkomst markeert 'twijfel' en de reviewer (gat 21) beoordeelt alleen gemarkeerde scores."* Plus 20 voorbeeldsystemen met gevalideerde scores (ijkset) als bijlage bij elke schaal, door VNG vastgesteld.

**5. Hoog. "Gegevens" doet bijna al het werk en is dubbelzinnig; gewone persoonsgegevens (g=2) is een vloer.**
Bewijs: t0 b0 ti0 g2: H=2, E=2, eis op SOV-2, 3 en 7 op 2. Over alle 125 combinaties van taak/bereik/tijd geeft g=2 altijd eisniveau >= 2 (125 van 125). Elke SaaS met inlog van medewerkers heeft "gewone persoonsgegevens"; de chatbot (uitvraag 8) of kantine-app wordt zo een knock-out op 2. Rapport par. 3 geeft dit zelf toe ("werkt als een vloer SEAL-2"), YAML zegt "Vloer SEAL-2 niet overgenomen". Dat is tegenstrijdig. Daarnaast: volume telt niet (10 inwoners of de hele BRP = g2), "bedrijfsvertrouwelijk" zit in dezelfde klasse als persoonsgegevens, en "hoogste klasse in het systeem of gangbare klasse" is onbepaald (uitvragen 1, 9, 10).
Oplossing, schaaltekst: *"gegevens = de hoogste klasse die in de dienst kan staan, ook als maar bij een deel van de dossiers. 0 openbaar; 1 intern zonder persoonsgegevens, of alleen naam/e-mail/inloggegevens van eigen medewerkers; 2 persoonsgegevens van inwoners, klanten of derden, ook BSN, of bedrijfsvertrouwelijk; 2+ (zet 'volume groot' = ja) als het gaat om meer dan 100.000 personen of een basisregistratie; 3 bijzondere (art. 9) of strafrechtelijke (art. 10) persoonsgegevens, of Dep.V; 4 staatsgeheim."* Het volume-vinkje verhoogt niet het niveau maar komt in de verantwoording en kan door VNG tot een regel worden gemaakt.

**6. Hoog. Scope "software" zet gegevens op 0, ook bij medische gegevens met leverancier-toegang op afstand.**
Bewijs: `G = gegevens if scope in ("cloud","beheer") else 0`. t1 b1 ti1 g3: scope cloud H=3, E=3 (SOV-2,3,7 op 3); scope software H=1, E=0, geen enkele eis, SOV-3 n.v.t. (zelfde GGD-dossier, uitvraag 4). Leveranciers van pakketten doen support op afstand, telemetrie, updates en vaak hosting-op-aanvraag; SOV-2 (toegang afdwingbaar) en SOV-7 (logs) zijn voor die leverancier precies relevant en staan wél in de scope software, maar met G=0. Kalibratie: ws-scada, ict-maatwerk en rijk-rws-ot zijn software; bij ict-maatwerk is g=2 dus daar wordt de eis stilletjes genegeerd.
Oplossing, regel en vraag: *vraag "Heeft de leverancier (ook op afstand, ook tijdelijk, ook via updates of telemetrie) toegang tot systeem of gegevens? ja/nee". Bij ja telt G volledig mee (scope 'beheer' of 'software met toegang'), bij nee G=0. Nieuwe regel: `G = gegevens als toegang_leverancier == ja, anders 0`; scope bepaalt alleen welke doelen gelden.*

**7. Hoog. Bereik hangt in de standaardlijst af van het soort organisatie, niet van de dienst; dat is ongelijke behandeling.**
Bewijs: lijst-functies-seal.md: zaaksysteem gemeente 2, provincie/waterschap/regio 3, Rijk 3. Doorgerekend: zelfde zaaksysteem (t3 ti2 g2), b2 geeft H=2, b3 geeft H=3. De kalibratie zet bereik uit `soort organisatie` (gemeente 2, provincie 3, waterschap 3, Rijk 4). Een waterschap met 800 medewerkers en een gemeente met 400.000 inwoners krijgen verschillende eisen voor hetzelfde product; in een aanbesteding is dat moeilijk te motiveren (gelijke behandeling, proportionaliteit). Ook staat in de lijst een tegenstrijdigheid: "Kantoorautomatisering (M365)" Rijk=2, "Rijksbrede e-mail en kantoorautomatisering" Rijk=3. De lijst wordt als "standaardwaarden" gelezen en zal worden gekopieerd zonder invulling, dus de interne willekeur komt in 342 bestekken terecht.
Oplossing: *verwijder de kolommen per organisatietype uit de lijst (één kolom "voorbeeld, altijd zelf invullen") en de bereik-standaard uit de organisatie. Schaaltekst bereik: "0 een of enkele medewerkers; 1 een afdeling of team; 2 de hele eigen organisatie, of de inwoners/bedrijven van één gemeente, provincie of waterschap; 3 meerdere organisaties die gezamenlijk een taak uitvoeren (regio, GR, keten) of meerdere gemeenten; 4 heel Nederland (alle inwoners of alle overheden)."*

**8. Hoog. Gemengde contracten, percelen en "126 applicaties": de formule kent het niet.**
Bewijs: invulregel "scoor de zwaarste functie, concentratie=1". Hosting met 125 triviale apps (t1 b2 ti1 g1 k1) geeft H=2 (SOV-4 op 2). Komt er één DigiD-koppeling bij (t4 b4 ti4 g3 k1): H=4, E=3 op SOV-2,3,4,7. De hele tender gaat naar eis 3 (EU-only) door één functie; geen regel om die uit te splitsen. Er is geen perceelregel, geen invoer voor "welk deel van de contractwaarde". Concentratie: bij IaaS-hosting van 126 apps door één hoster is "functie" één dienst (hosting), dus k=0, terwijl dit de grootste concentratie is. Doorgerekend t3 b2 ti2 g3: k=0 geeft SOV-4=2, k=1 geeft SOV-4=3.
Oplossing, regel: *"Perceelregel: bij meer dan één dienst scoor per perceel. Bij een gedeeld perceel bepaalt de zwaarste functie, MAAR als die functie minder dan 20% van de gegunde waarde is, moet u eerst onderzoeken of een eigen perceel mogelijk is en vastleggen waarom niet. Concentratie = 1 als drie of meer applicaties of processen (niet leveranciersdiensten) van deze ene leverancier afhangen."* Plus: tool moet meerdere regels (functies) accepteren en de uitvoer per perceel maken.

**9. Hoog. De plafond-van-3, de marktwaarschuwing en andere beleidsfeiten zijn vastgezet in code zonder bronverwijzing of houdbaarheid.**
Bewijs: `markt`-tekst in bereken.py zegt als feit "bij de gunning van de Europese Commissie in 2026 haalde geen aanbieder SEAL-4". Rapport par. 7 punt 13: bronnen spreken elkaar tegen (17 april vs 17 juni 2026, vier of vijf contracten). Het plafond ("een eis is hooguit 3") berust op die ene marktobservatie en conflicteert met het Rijksambitiedoel (NDS Cloud-rapport: SEAL-4 voor IaaS/PaaS tot Dep.V; rapport par. 7 punt 4 "blijft een spanning"). Een Rijksorganisatie kan zo de eigen beleidslijn niet halen met de tool. Als de markt verandert (december 2026 is vandaag), blijft de code liegen. Bovendien staan regels dubbel: YAML en bereken.py ("met de hand in Python gezet"): eerste drift is een kwestie van tijd.
Oplossing: *verplaats `plafond`, `markt` en `wettelijk_minimum`-register naar een `parameters.yaml` met per parameter: waarde, bron-URL, datum controle, verantwoordelijke, vervaldatum (max 6 maanden). bereken.py leest dat bestand; een parameter na vervaldatum geeft in de uitvoer "VERLOPEN: laat beheer bevestigen". Regel voor Rijk: `plafond` mag per organisatie-niveau overschreven worden met vindplaats van het beleid.*

**10. Hoog. Een eis van niveau 3 is de facto EU-only; de motivering ontbreekt en de formule kan zelf als motivering gelden.**
Bewijs: rapport par. 7 punt 5: "Een SEAL-3-eis komt in de praktijk neer op alleen EU-aanbieders ... De formule geeft die niet. Derde landen (GPA, artikel 25, Kolin, IPI) zijn niet behandeld." `motivering_verplicht` is alleen een boolean. Bij 342 organisaties zal het uitvoervel "SEAL-3 volgens VNG-formule" de motivering vormen, terwijl de formule zelf zegt "niet getoetst door inkoopdeskundige of jurist" en "eigen voorstel". Een afgewezen inschrijver die bezwaar maakt, treft een tool zonder juridische status. Uitvragen 1, 5, 8, 9 hebben alle E>=2 op een wijze die van gewone persoonsgegevens afhangt.
Oplossing: *voor E>=3 genereert de tool een verplicht dossiersjabloon: (1) welke factor gaf het niveau, (2) welke wet, (3) marktverkenning: aantal aanbieders dat dit niveau aantoonbaar haalt (invoerveld, niet leeg), (4) overweging derde landen/GPA (verwijzing naar juridisch advies), (5) naam beoordelaar. Zonder (3) staat bovenaan "NIET GEBRUIKEN ALS EIS".* En laat een jurist de schalen toetsen voor release.

**11. Hoog. Taak 4 en de NCTV-lijst: Sanne kan het niet weten, en de definitie is circulair.**
Bewijs: taak 4 = "staat op de NCTV-lijst van vitale processen, of andere overheden kunnen hun wettelijke taak niet uitvoeren zonder deze voorziening". De lijst is voor een inkoper niet in te zien; de tweede helft dekt elke landelijke voorziening. Taak 4 is cruciaal: alleen met t=4 kan U=4 worden (en dan E=3 + gunning 4). Met de formule kan een aarzelende invuller niet 4 afleiden, een eager invuller wel. Er is geen controlelijst en geen verwijzing waar de lijst staat.
Oplossing, schaaltekst: *"4 = alleen als de dienst in de gepubliceerde lijst 'vitale processen' van het ministerie/NCTV staat (VNG publiceert deze lijst als bijlage met datum), of als het ministerie van uw taak dit schriftelijk heeft bevestigd. In alle andere gevallen maximaal 3, ook als andere overheden afhankelijk zijn: schrijf dat in het veld 'ketenafhankelijkheid'."* Zonder zo'n lijst: schaaltekst weglaten en taak 4 handmatig laten goedkeuren door een tweede persoon.

### Middel

**12. Middel. Verzwaringsregel "ondergrens" is niet afgebakend.**
Bewijs: uitvraag 2 (parkeren): met o3 H=3, E=3 op vier doelen; zonder H=1 E=0. Uitvraag 7 (BAG): tekst noemt alleen "(BRP, BRK)"; BAG, BGT, WOZ, HR, BRT, BRO, BRV vallen er letterlijk buiten. "openbare orde, veiligheid, justitie, opsporing of defensie" bevat handhaving, parkeerbeheer, BOA-systemen, camera's, AVG-meldingen.
Oplossing, tekst: *"ondergrens = 3 als: (a) een systeem van politie, OM, DJI, reclassering, defensie, inlichtingendiensten, brandweer, GHOR of meldkamer; (b) een systeem voor handhaving door BOA's of toezichthouders waarmee strafbare feiten worden vastgelegd; of (c) brongegevens van een basisregistratie waarvan u bronhouder bent (BRP, BRK, BAG, BGT, WOZ, HR, BRT, BRO, BRV, BRI). Parkeervergunningen, vergunningverlening en burgerzaken-formulieren zonder opsporing: nee."*

**13. Middel. "Contract vastzittend" is voor een nieuwe tender onbekend en door de inkoper zelf manipuleerbaar.**
Bewijs: zaaksysteem zelfde invoer, c0 H=2, c1 H=3 (voorbeeld in rapport). De definitie "vervangen kost >12 maanden EN (looptijd incl. verlengingen >4 jaar OF geen exitregeling)" beschrijft het toekomstige contract, dat de inkoper zelf schrijft: kortere looptijd of een exitclausule zet K op 0 zonder dat de afhankelijkheid verandert. Voor een nieuwe tender kan de inkoper niet weten of vervangen >12 maanden kost. Voor verlenging van een bestaand contract is het juist wel te weten maar de formule onderscheidt niet nieuw en bestaand.
Oplossing, nieuwe vraag: *"Is dit een (1) nieuwe aanbesteding of (2) verlenging/ herziening van een lopend contract? Bij (2): de migratie naar een andere leverancier duurt volgens uw eigen migratie- of exit-plan meer dan 12 maanden: ja/nee/geen plan (=ja). Bij (1): vul 'looptijd + verlengopties in jaren' en 'exit-test in bestek opgenomen ja/nee'; K=1 als looptijd >4 jaar of geen exit-test.'"*

**14. Middel. Uitwijk is vrijwel een dode invoer.**
Bewijs: over alle taak/bereik/tijd-combinaties (tijd>0) verandert uitwijk U in 20 van 100; bij bereik >= 2 (elk systeem voor de hele organisatie) in 4 van 60. Taak 3 b2: U per tijd [2,2,2,3,3]; uitwijk helpt alleen bij tijd 3 of 4. Voor DigiD (b4) nooit. Rapport par. 7 punt 9: een vinkje dat niemand toetst en toch het niveau verlaagt. Inkoper investeert in oefeningen, zonder effect; inkoper met een vinkje "ja" krijgt in de weinige gevallen waar het wel werkt een korting zonder bewijs.
Oplossing, regel: *"Uitwijk=1 verlaagt U met 1 (niet onder 0) voor taak <=3; niet voor taak 4. Vereist het vastleggen van: datum laatste oefening (max 12 mnd), naam uitwijkplan, naam verantwoordelijke. Zonder datum is uitwijk=0."* Valideer of de verlaging mag met een jurist; alternatief: uitwijk weghalen.

**15. Middel. "Tijd tot schade" is voor Sanne niet te beantwoorden en bepaalt het resultaat bijna nooit.**
Bewijs: bij bereik >= 2 bepaalt tijd U in 3 van 15 (taak,bereik)-paren; bij taak <= 2 nooit. Taak 3 b2: U=2 bij ti0-2, 3 bij ti3-4. Banden volgen de NCTV-indeling (rapport erkent 5 banden i.p.v. 7) maar de vraag "na hoeveel tijd ontstaat schade" is voor een back-up (uitvraag 10) en een chatbot ongedefinieerd.
Oplossing: *"Vraag tijd alleen als taak >=3. Nieuwe vraagtekst: 'Na hoeveel tijd zonder deze dienst kunt u een wettelijke taak niet meer uitvoeren of een wettelijke termijn niet meer halen? 4 = binnen 4 uur, 3 = binnen een dag, 2 = binnen 3 dagen, 1 = binnen een week, 0 = langer. Weet u het niet: kies de snellere.' Bij taak <=2 wordt tijd niet gevraagd."*

**16. Middel. Er is geen "weet ik niet"; Ahmed en Sanne moeten gokken.**
Bewijs: `_controle` weigert None en strings; bereken() kent geen onbekend. Ahmed met 200 applicaties en 12 invoerwaarden = 2.400 oordelen, geen batch-ingang, geen CSV, geen standaardwaarden per applicatietype behalve de eigen lijst (die onder gat 7 valt). Elke twijfel is een stille gok, of een crash.
Oplossing: *invoer accepteert `onbekend` als waarde; het systeem rekent door met het hoogste scenario, markeert het veld "onbekend" en toont in de uitkomst: "Onzeker: <veld>. Uitkomst gebaseerd op zwaarste aanname; vul aan of laat de reviewer beoordelen." Voeg `bereken_csv()` toe: kolommen applicatie, leverancier, dienst-type, per-factor; met kolom "afgeleid uit register" voor contract en concentratie (concentratie = aantal applicaties per leverancier uit eigen register).*

**17. Middel. Sanne kan dit niet in 5 minuten zonder hulp.**
Taalgebruik zonder uitleg: "tijd tot schade", "bereik" (overlapt "taak"; rapport punt 11), "uitwijk beproefd in de laatste 12 maanden", "concentratie", "ondergrens", "wettelijk_minimum", "NCTV-lijst", "SEAL", "SOV-4". Negen getalinvoeren + scope + 3 vinkjes, geen voorbeeld in context. De gegevens die ze niet heeft: NCTV-lijst, contract-migratietijd, een BIV-classificatie van de app (zie gat 20), of de leverancier toegang heeft.
Oplossing: *vervang door 8 vragen in gewone taal, in deze volgorde, elk met een keuzelijst en een voorbeeldzin:*
1. *"Wie bedient u met deze dienst?" (enkele collega's / een afdeling / de hele organisatie of de inwoners / meerdere organisaties / heel Nederland)* = bereik.
2. *"Wat is het ergste dat gebeurt als de dienst een week uitvalt?" (niets / werk loopt achter / inwoners kunnen niets meer regelen / een wettelijke taak of termijn raakt in gevaar / op de lijst vitale processen)* = taak.
3. *(alleen bij 'wettelijke taak') "Hoe snel is dat?" (zie gat 15)* = tijd.
4. *"Welke gegevens staan erin?" (schaal gat 5 met voorbeelden)*
5. *"Heeft de leverancier toegang tot uw systeem of gegevens?" (gat 6)*
6. *"Hangen drie of meer processen van deze leverancier af?" (gat 8)*
7. *"Kunt u bij uitval een werkwijze zonder leverancier overbruggen en hebt u dit het afgelopen jaar geoefend?" (gat 14)*
8. *"Staat dit systeem in uw register met een BIO-classificatie?" (gat 20: neemt scores over)*

**18. Middel. Geen invoer voor AI-diensten.**
Bewijs: SOV-3 heet "Data & AI Sovereignty" (framework par. 2) maar de formule heeft geen AI-factor. Kalibratie ict-ai = [1,1,0,2]: een LLM-dienst op ambtelijke gegevens krijgt hetzelfde als elke SaaS met g2. Chatbot A/B (uitvraag 8): H=2 vs 1. Missen: worden gegevens gebruikt om te trainen, staat het model buiten EU, besluitvorming of burgerinteractie (AI Act), logging van prompts in derde land.
Oplossing, regel en vraag: *vraag "Verwerkt de dienst gegevens met een AI-model van de leverancier of een derde (ook chatbot, samenvatten, zoeken)?" Bij ja: SOV-3 = min(3, max(G, U-1) + 1) en SOV-2 = min(3, max(U, G) + 1), met vermelding "AI-verzwaring". Hoogste niveau vereist 'eis' op SOV-3 pas als er ook gegevens met g>=2 zijn.* Dit is een voorstel; laat de AI-regels toetsen door iemand van AVG en AI Act.

**19. Middel. Geen mitigaties; alleen verzwaringen.**
Bewijs: rapport par. 7 punt 10. Back-up met klantgestuurde sleutels (uitvraag 10, g3): de formule geeft nog steeds SOV-2/3/7 op 3, zoals bij een leesbare database in een leverancierscloud. Open-source in eigen beheer, zelf gehost zonder leverancier, krijgt scope "software" of "geen" en wordt stilzwijgend anders behandeld; met een supportcontract bij een EU-bedrijf heeft SOV-6 geen verlaging, terwijl broncode beschikbaar is (framework SOV-6 bijdrager "open licenses"). Klantsleutels, broncode-escrow, exit-test, EU-support worden niet beloond, dus geen prikkel.
Oplossing, regel: *vraag "Beheert u zelf de versleutelingssleutels (leverancier kan niet bij de inhoud)? ja/nee" en "Is de broncode openbaar (open licentie) of in escrow? ja/nee". Bij sleutels=ja: SOV-3 en SOV-7 mogen met 1 omlaag (niet onder 2 bij g>=3); bij open broncode: SOV-6 en SOV-4 mogen met 1 omlaag. Elke verlaging vereist een bewijsveld.* Alleen toepassen na toetsing door beveiligingsdeskundige; het is een voorstel.

**20. Middel. De formule hergebruikt BIO/BIV, GEMMA, Cyberbeveiligingswet en DPIA niet; Sanne begint opnieuw.**
Bewijs: geen enkel veld, geen mapping. Gemeenten hebben per systeem een BIV-classificatie (beschikbaarheid, integriteit, vertrouwelijkheid, uit BIO1/BBN), vaak een BIA en een DPIA waar gegevens al zijn gerangschikt. Rapport par. 4 citeert dat BIO2 geen vaste gegevensklassen meer kent (stcrt-2026-7416); mijn zoekactie bevestigt BIO2 v1.3 voor alle overheidslagen. Cyberbeveiligingswet is sinds 15 aug 2026 van kracht (Rijksoverheid, koppen); de formule heeft er geen veld voor (entiteit essentieel/belangrijk, ketenrisico leveranciers, meldplicht), `wettelijk_minimum` is een los getal. De lijst-functies gebruikt eigen functienamen (28 categorieën) i.p.v. GEMMA-applicatiefuncties of TenderNed-codes. Dat is dubbel werk én een bron van afwijking.
Oplossing, mapping (tweede invoerpad, bij twijfel hoogste winnen):
- *Vertrouwelijkheid uit BIO: openbaar/laag = g0-1; midden (persoonsgegevens) = g2; hoog (bijzondere, strafrechtelijke) = g3; staatsgeheim/Dep.V = g3-4.*
- *Beschikbaarheid uit BIO of BIA: 'maximaal tolerabele uitvalduur' = tijd (<4 uur = 4, <1 dag = 3, <3 dagen = 2, <1 week = 1, langer = 0).*
- *DPIA uitkomst 'hoog risico' of art. 9/10-gegevens = g3.*
- *Veld `gemma_functie` en `bron_register` (CMDB ID); veld `cbw_status` (essentieel / belangrijk / niet); Cbw-eis krijgt de vorm van `wettelijk_minimum` met vindplaats.*
Controleer in de bron (niet gedaan) welke BIO2-onderdelen de mapping toelaten.

**21. Middel. Geen datastructuur voor verantwoording; een wethouder of de rekenkamer kan het niet navolgen.**
Bewijs: `bereken()` geeft een dict zonder wie, wanneer, welke versie, welke bron, welke uitleg per score. De invulregel eist "een zin uitleg per score" en "meerdere mensen scoren, daarna consensus", maar nergens staat waar dat wordt opgeslagen. De `redenen` zijn formuletekst ("min(3, U+K) met U=2, K=1"), geen mensentaal. Bij het formuleverslag: geen formuleversie, frameworkversie, parameter-datum, geen invoer terug in de uitvoer behalve U, G, K.
Oplossing, dossier (alle velden verplicht in de uitvoer): *organisatie; uitvraag-ID; naam en rol invuller en reviewer; datum; formuleversie 2.1 en frameworkversie 1.2.1 en datum parameters; alle ruwe antwoorden met per antwoord de uitleg in een zin en de bron (bijv. BIA-nummer); de tussenwaarden U, G, K; per doel het niveau, de eis/gunning en de zin 'omdat <factor> op <waarde> staat'; alle twijfel-markeringen; resultaat van tweede scorer en de consensus; vinkje 'afwijking van de tool: ja/nee + reden'.* Zin op de kop: "Dit is een indicatie, geen besluit; het besluit is van [naam, functie]."

**22. Middel. Beheer: niemand is eigenaar van schalen, vloeren en waarschuwingen; frameworkwijziging is niet opgevangen.**
Bewijs: de YAML noemt geen eigenaar, reviewfrequentie of wijzigingslog; "wijzigingen_v2" verwijst naar `kritiek/` van het team zelf. Het framework is v1.2.1 (okt. 2025), de hardgecodeerde SOV-1..8 en gewichten (framework par. 5) staan in zowel YAML als code. Bij frameworkversie 1.3 of 2.0: andere doelen of gewichten, de tool rekent door met oude. `EIS_DOELEN`, `SCOPE`, `GEWICHT` zitten in code. Het NCTV-/CADA-/Rijkscloudbeleid verandert ook (CADA is nog een voorstel, rapport).
Oplossing: *VNG Realisatie benoemt eigenaar (rol), reviewcyclus per kwartaal en na elke publicatie van EC-framework, CADA, NCTV of Rijkscloudbeleid. Uitvoer toont "geldig tot <datum>"; ouder dan 6 maanden geeft "VERLOPEN". Parameters in één bestand (zie gat 9) met semver; bij wijziging van een schaaltekst of regel wordt de hoofdversie omhoog gezet en moeten lopende dossiers met "oud: v2.1" worden gemarkeerd.*

**23. Middel. Gegevens van andere overheden, ketens, onderaannemers en gemeenschappelijke regelingen.**
Bewijs: `gegevens` kijkt alleen naar de eigen classificatie. Een gemeente die als verwerker data van het Rijk (Dep.V) of van een andere overheid verwerkt, mist de klasse die de bron oplegt. Voor ketens/GR's (bereik 3) is niet gezegd wie scoort. Onderaannemers (SOV-4 bijdrager: "location and legal control of critical suppliers or subcontractors") komen niet voor als factor; een Nederlandse reseller op een niet-EU-hyperscaler lijkt in de invoer gelijk aan een EU-aanbieder, terwijl het eis- en toetsmoment zit in `aangeboden`. Er is niet gezegd wie de aanbieder beoordeelt.
Oplossing: *gegevensvraag uitbreiden: "Hoogste klasse volgens uzelf OF volgens de organisatie van wie de gegevens zijn (bronhouder, Rijk, ketenpartner): neem het hoogste." Voor GR/keten: "scoort de organisatie die de aanbesteding uitvoert; de deelnemende organisaties leveren per stuk hun hoogste gegevensklasse aan". Eistekst (gat 3) moet het onderaannemersbewijs voor SOV-4 en SOV-5 bevatten.*

### Laag

**24. Laag. Scope-keuze kantelt de uitkomst en "inhuur" vs "beheer" is onscherp.**
Bewijs: twee beheerders op locatie, g2: scope beheer H=2 met E=2 op SOV-2,3,7; scope geen: geen uitkomst (`None`). Beheerders met beheerrechten op een Dep.V-systeem vallen onder "inhuur", dus buiten het framework, terwijl ze dezelfde toegang hebben als een beheerdienst.
Oplossing, regel: *scope = "beheer" zodra de leverancier (ook personen) beheerrechten of toegang tot gegevens met g>=2 heeft, ook bij inhuur op uren. "Geen" alleen als geen toegang tot productiesysteem of gegevens.*

**25. Laag. Wettelijk minimum zonder bron.**
Bewijs: t0 b0 ti0 g0 wm4: H=4, E=4 op SOV-2,3,4,7. De YAML zegt "alleen invullen met vindplaats", de functie controleert dat niet en heeft geen veld; het plafond-van-3 wordt zo met één getal omzeild.
Oplossing: *wm vereist een veld `vindplaats` (artikel/beleidsdocument/datum) uit een register dat de beheerder bijhoudt (gat 22). Zonder vindplaats in het register: foutmelding.*

**26. Laag. Taak en bereik overlappen en de lijst-functies leest als antwoord.**
Bewijs: rapport par. 7 punt 11 en lijst-functies-seal.md: kopregel zegt "standaardwaarden, contract vervangbaar", maar de tabel toont één getal per functie dat Ahmed voor 200 applicaties zal overnemen zonder invullen. Tegenstrijdigheden: gat 7. Daarnaast bevat de lijst 4 "–" regels ("werkplek incl. beheer" als geen SEAL), terwijl werkplekbeheer door een leverancier met toegang tot alle gebruikersdata (scope beheer in de eigen kalibratie? daar staat ict-werkplek scope geen) valt onder gat 24.
Oplossing: *titel "Voorbeeld-invullingen, alleen ter illustratie; bij gebruik altijd zelf invullen" en per rij de kernaanname (bereik, gegevens). Verwijder getallen uit de lijst die niet gevalideerd zijn.*

**27. Laag. De kalibratie en testset zeggen weinig over de werkelijkheid.**
Bewijs: rapport par. 6: 0 van 75.758 aankondigingen noemen SEAL; 96,8% rijen zonder signaalwoord (standaard per soort); alle contracten op 0; de 25-systemenlijst is door een criticus zelf opgesteld. Het cijfer "24 van 25" en "44 tests groen" zijn geen onafhankelijke validatie van de keuzes (alle voorbeelden komen uit hetzelfde team).
Oplossing: *VNG stelt een onafhankelijke ijkset van minimaal 50 systemen op, scoort die met 3 externe inkopers, en publiceert de overeenstemming per schaal (Cohen's kappa); release pas bij >= 0,7.*

---

## C. Wat ik NIET aan 342 organisaties zou geven (voorwaarden voor vrijgave)

1. Gat 1, 2, 3 repareren (eisen op elk doel, geen "hoofdniveau" als eis, eistekst per doel/niveau).
2. Gat 4, 5, 6, 7, 11 repareren (schaaltekst) en een ijkset met 20 voorbeelden.
3. Gat 9, 10, 21, 22: parameters met bron en vervaldatum; verantwoordingsdossier; juridische toets; eigenaar en reviewcyclus.
4. Gat 8, 16, 17: percelen/batch en een invulscherm van 8 vragen met "weet ik niet".

Zonder punt 1 tot en met 3 levert de tool een getal waar niemand verantwoordelijk voor kan zijn; met een tweede inkoper levert dezelfde uitvraag een ander getal (tabel A).
