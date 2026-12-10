# Kritiek op de SEAL-formule (seal-formule.yaml + bereken.py), CISO/BCM-invalshoek

> **Historisch.** Stand 9 december 2026. Paden en aantallen horen bij de toenmalige doorrekening van de eerste formule.

Alles hieronder is met scripts in `/home/claude/work/kritiek/` (a1_enum.py, a2_varianten.py, a3_U.py, a4_voorstel.py, a5_v2.py, a6_manip.py, a7_v2.py, a9_v2b.py, c1..c5, tabel2.py) gerekend; de replica van bereken.py geeft op alle 5000 combinaties identieke uitkomsten (0 afwijkingen). De 10 voorbeelden in de YAML slagen allemaal. Beschrijvingen van tenders staan niet in de csv: waar een treffer alleen uit de beschrijving komt, kan ik de signaalwoord-treffer niet zelf verifiëren (aangegeven).

Wat niet uit de bestanden te verifiëren is: de externe feiten (EC Cloud III-gunning, NDS-Gartner-rapport, NCTV-duurbanden, BIO/ISO 22301-klassen). Die staan in de YAML als "gevonden", ik heb ze hier niet kunnen toetsen; BIO/ISO-opmerkingen zijn uit algemene kennis.

## Samenvatting in één alinea

De mediaan is niet het zwakste punt: op mijn eigen 25 systemen scoort hij 23/25 en verslaat hij max (16), min (19), gewogen som (21), "taak begrensd door tijd" (22) en een lex-tabel (20). De formule gaat stuk op andere plekken: (1) `vereist_seal` is feitelijk max(U, G, ondergrens, contract-kick); SOV-3/5/6/8 en SOV-7 zijn voor het eindgetal overbodig, en het scalair verleidt tot een niet haalbare eis op SOV-5; (2) de kalibratie toetst een opzoektabel (96,8% van de rijen heeft geen signaalwoord en is een zuivere functie van soort + organisatie), en de weinige signaalwoord-treffers zijn voor een groot deel fout (van 89 SEAL-4-rijen is 21% plausibel); (3) de formule bestrijkt in de praktijk 47% niet-cloudtenders (hardware, print, inhuur); (4) dataklasse G=3 plakt Dep.V en "BSN op grote schaal" op één niveau, onder de NDS-ambitie; (5) het contract-effect heeft een klif (2 niveaus) en een ongemeten parameter (contract=0 in alle 7815 rijen: met contract=1 zou 54% van de rijen van 2 naar 3 gaan); (6) uitwijk is een 1-bit, niet te toetsen, goedkope hefboom omlaag.

---

## Deel 1. Doorrekening 5000 combinaties

Verdeling uitkomst over het hele (uniforme) domein: 0: 114, 1: 386, 2: 454, 3: 2838, 4: 1208. Dit is een eigenschap van de ruimte, niet van de praktijk.

### 1. [HOOG] `vereist_seal` is een vermomd max(U, G, ondergrens, contractkick); acht doelen zijn voor het getal decoratie
Bewijs: voor alle 5000 combinaties geldt vereist = max(U, G, ondergrens, 3 als (contract en U==2)) (0 afwijkingen). Per doel: SOV-2 en SOV-7 zijn identiek (max(U,G)) in alle 5000; SOV-3 = max(G,U-1) is nooit hoger dan SOV-2; SOV-5 (U-1) en SOV-6 (U-1+C, max 3) zijn alleen mede-maximum als alles 0 is (114 combinaties); SOV-8 is constant 0. SOV-4 is in slechts 204 combinaties de enige maximumwaarde, en dat is precies de contract-kick bij U=2.
Gevolg: wie het scalair publiceert ("SEAL-4") en dat als minimum op alle acht doelen zet (zo deed EC Cloud III het met één getal), vraagt SOV-5 op 4, dat volgens de eigen onderbouwing nooit boven 3 komt. De vector is het product, het scalair is misleidend.
Voorstel: `vereist_seal` schrappen als hoofdresultaat; publiceer de vector. Voorbeeld DigiD volgens v2 (zie punt 26): SOV-1..8 = 4,4,3,4,3,3,4,2 (de 3'en en de 2 zijn de doelen die niet op 4 gezet worden).

### 2. [HOOG] De mediaan laat de ernst (taak) overstemmen door twee generieke factoren
Bewijs: van 125 (taak,bereik,tijd)-triples heeft 30 een mediaan hoger dan taak; 18 triples hebben taak<=1 en U>=2; 9 triples hebben taak=0 ("niets van belang; comfort") met U>=2, en (0,4,4) geeft U=4 en SEAL 4 (bereken: `bereken(0,4,4,0,0,0)` per doel 4,4,3,4,3,3,4,0; vereist 4). Omgekeerd verdwijnt een enkele 4 (vitaal) zodra twee factoren lager zijn: 27 van de 61 triples met een 4 eindigen op <=2; taak=4 met mediaan <=2 in 9 triples. Informatieverlies: 125 combinaties (6,97 bit) worden 5 waarden (2,20 bit). Incoherente invoer wordt niet gesignaleerd: 20 triples met taak<=1 en tijd>=3, 10 met taak=4 en bereik<=1 (taak 4 is volgens de eigen definitie "landelijk"), 10 met taak=4 en tijd<=1.
Bereik beslist de mediaan alleen in 20 van de 125 triples en maakt voor 20 van de 25 (taak,tijd)-paren iets uit; maar in de kalibratie is bereik voor 72% van de rijen constant 2.
Voorstel: U = min(taak, mediaan(taak,bereik,tijd)) - uitwijk. Taak is plafond (ernst kan niet door omvang of snelheid worden overtroffen), mediaan blijft de demper naar beneden. Dit verandert 30 van 125 triples, alleen omlaag (16x met 1, 9x met 2, 4x met 3, 1x met 4). Eerlijk: op mijn 25 systemen levert dit op U-niveau 19/25 tegen 18/25 voor de mediaan, dus geen meetbare winst; de reden is logisch, niet empirisch.

### 3. [HOOG] Mediaan versus alternatieven op 25 vooraf beoordeelde systemen
De verwachte niveaus en redenen zijn vóór het doorrekenen vastgelegd in `verwachting25.py` (factorscores zijn mijn inschatting, dus ook mijn inschattingsfout; de lijst is bovendien sterk door G en ondergrens bepaald). Treffers op eindniveau (met dezelfde G/ondergrens/contract-keten, alleen de samenvoeging van taak/bereik/tijd wisselt):

| variant | treffers /25 | missers (verwacht -> uitkomst) |
|---|---|---|
| mediaan (huidig) | 23 | belasting 2->3; politie 4->3 |
| maximum | 16 | 9x te hoog: o.a. intranet-app 1->4, wifi 0->1, SCADA 3->4, P-Direkt 3->4, website 1->2, open data 1->2 |
| minimum | 19 | 5x te laag: BRP 4->3, 112 4->3, SOC 3->2, IAM 3->2, politie 4->3; belasting 2->3 |
| gewogen som (2t+b+ti)/4, afgerond | 21 | zaaksysteem 2->3, belasting 2->3, politie 4->3, intranet 1->2 |
| gelijke som afgerond | 22 | belasting, politie, intranet 1->2 |
| taak begrensd door tijd (min(t,ti)) | 22 | BRP 4->3, belasting, politie |
| min(t,ti+1) | 22 | zaaksysteem, belasting, politie |
| lexicografische beslistabel (taak, dan tijd, dan bereik) | 20 | zaaksysteem 2->3, website 1->0, open data 1->0, belasting, politie |
| v2 (zie punt 26) | 25 | geen (let op: 2 daarvan door correctie dataschaal, zie punt 5) |

Ook op U alleen (zonder G): mediaan 18/25, taak<=tijd 20/25, max 9/25, min 16/25, sommen 17-18/25, lex 17/25. Verschil met mediaan over alle 125 triples: max en min 90 (waarvan 42 met >=2 niveaus), taak<=tijd 60 (28 met >=2), lex 87 (26 met >=2). Lex veroorzaakt bovendien zelf 36 sprongen van 2 niveaus. Conclusie: het vervangen van de mediaan door een van deze varianten is niet onderbouwd; de 25 systemen onderscheiden ze nauwelijks (n=25, verschillen van 1-3 systemen). Wees hier niet te zeker over een van beide kanten.

De volledige tabel (per systeem, per variant):

| systeem | (t,b,ti,u,g,c,o) | verwacht | mediaan | max | min | gew.som | taak<=tijd | lex | v2 |
|---|---|---|---|---|---|---|---|---|---|---|
| DigiD (Logius) | 4,4,4,0,3,0,0 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| BRP-brongegevens (RvIG) | 4,4,3,0,3,0,3 | 4 | 4 | 4 | **3** | 4 | **3** | 4 | 4 |
| Zaaksysteem gemeente | 3,2,2,0,2,0,0 | 2 | 2 | **3** | 2 | **3** | 2 | **3** | 2 |
| 112-meldkamer (GMS) | 4,3,4,0,2,0,3 | 4 | 4 | 4 | **3** | 4 | 4 | 4 | 4 |
| Gemalen-SCADA waterschap | 3,3,4,0,1,0,0 | 3 | 3 | **4** | 3 | 3 | 3 | 3 | 3 |
| E-mail gemeente (M365) | 2,2,3,0,2,0,0 | 2 | 2 | **3** | 2 | 2 | 2 | 2 | 2 |
| HR/salaris-systeem gemeente | 1,2,2,0,3,0,0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Parkeer-app | 1,2,1,0,2,0,0 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| Website gemeente (info) | 1,2,1,0,0,0,0 | 1 | 1 | **2** | 1 | 1 | 1 | **0** | 1 |
| Raadsinformatiesysteem | 1,2,1,0,2,0,0 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| GGD-dossier (jeugd/infectie) | 3,3,2,0,3,0,0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Gemeentelijke belastingen OZB | 2,2,1,0,3,0,0 | 2 | **3** | **3** | **3** | **3** | **3** | **3** | 2 |
| Sociaal domein (Wmo/Jeugd) | 3,2,2,0,3,0,0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Open data-portaal | 1,2,1,0,0,0,0 | 1 | 1 | **2** | 1 | 1 | 1 | **0** | 1 |
| Wifi gastnetwerk | 0,1,0,0,0,0,0 | 0 | 0 | **1** | 0 | 0 | 0 | 0 | 0 |
| SOC (uitbesteed) | 3,2,3,0,2,0,0 | 3 | 3 | 3 | **2** | 3 | 3 | 3 | 3 |
| Back-up gemeente | 3,2,2,0,3,0,0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| IAM / identity provider | 3,2,3,0,2,0,0 | 3 | 3 | 3 | **2** | 3 | 3 | 3 | 3 |
| Burgerzaken-applicatie gemeente | 3,2,3,0,3,0,0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Politie opsporingsdossiers | 3,4,2,0,3,0,3 | 4 | **3** | 4 | **3** | **3** | **3** | **3** | 4 |
| Gerubriceerd systeem Defensie | 3,4,2,0,4,0,3 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Besturing Maeslantkering (OT) | 4,4,4,0,1,0,0 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| DMS/documentbeheer gemeente | 2,2,1,0,2,0,0 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| Intranet/kantine-app rijk | 1,4,1,0,1,0,0 | 1 | 1 | **4** | 1 | **2** | 1 | 1 | 1 |
| Salarisplatform rijk (P-Direkt) | 3,4,2,0,3,0,0 | 3 | 3 | **4** | 3 | 3 | 3 | 3 | 3 |
| treffers | | 25 | 23 | 16 | 19 | 21 | 22 | 20 | 25 |

(Vet = afwijking van mijn verwachte niveau. v2 = voorstel uit punt 26; de G-correctie op politie en belastingen is een definitiewijziging, geen validatie.)

### 4. [MIDDEL] Kliffen: één stap in één factor kan 2 niveaus kosten
Bewijs: 1436 gevallen waarin één +-1-stap of schakelaar de uitkomst >=2 niveaus verplaatst. 1000 daarvan zijn de ondergrens-schakelaar (0->3 tegen +3 bij U=G=0, 2 bij U of G=1, enz.); de overige 436 (t 96, b 96, ti 96, uitwijk 148) zijn een echte klif in de contractregel: C telt alleen bij U>=2 en SOV-4 = min(3, U+C), dus (taak 1, bereik 2, tijd 2, contract 1) = 3, maar bereik 2->1 geeft 1 (3 -> 1). Idem (2,2,2,uitwijk 0,G 0,contract 1) = 3; uitwijk 1 geeft 1.
Voorstel: kicker voor alle U (C telt altijd, `min(3,U+C)`; bij U=4 geen kick). Resultaat: 0 sprongen van 2 niveaus buiten de ondergrens-schakelaar (v2b), tegen 436 nu. Prijs: een zwak vastzittend comfort-systeem krijgt SEAL 1 in plaats van 0.

### 5. [HOOG] Dataklasse G: Dep.V onder de NDS-ambitie, "BSN op grote schaal" ongedefinieerd, en G=2 is een verdoken vloer
Bewijs: G=3 bundelt "bijzondere of strafrechtelijke persoonsgegevens, BSN op grote schaal, of departementaal vertrouwelijk". De YAML citeert zelf dat het NDS-rapport SEAL-4 als ambitie noemt voor IaaS/PaaS "tot en met Dep.V"; de formule geeft Dep.V (G=3) hooguit 3, tenzij U=4. Mijn systeem "politie opsporingsdossiers" (Dep.V/strafrechtelijk, U=3): verwacht 4, uitkomst 3. Andersom is "BSN op grote schaal" geen meetbaar criterium (geen drempel); mijn gemeentelijke belastingen (BSN, uitval een week ok): verwacht 2, uitkomst 3. G=4 komt in 6 van 7815 kalibratierijen voor, nooit alleen.
G=2 (gewone persoonsgegevens) geeft 2 als vloer: 4187 van 7815 rijen (53,6%) hebben G=2; in 3405 van de 5733 SEAL-2-rijen (59%) bepaalt G (U<=2) de uitkomst, dus taak/bereik/tijd doen er niet toe. De YAML zegt de EC-vloer 2 "niet over te nemen" om lage impact laag te houden; voor alles met persoonsgegevens is de vloer er via G alsnog. Inhoudelijk verdedigbaar (SEAL-2 is "Data Sovereignty", GDPR afdwingbaar), maar benoem het, en zeg niet dat de vloer niet is overgenomen.
Voorstel: G=4 = Dep.V en hoger (rubricering); G=3 = bijzondere categorieen art. 9/10 AVG; BSN-verwerking met drempel (bijv. >100.000 personen of koppeling met bijzondere categorieen) of schrappen uit G=3.

### 6. [MIDDEL] Factoren met weinig of geen effect, en wat wel domineert
Aandeel van de 5000 combinaties waarin enige andere waarde van de factor de uitkomst verandert: gegevens 94,8%, ondergrens 38,2%, taak/bereik/tijd elk 26,2%, uitwijk 21,9%, contract 8,2% (alleen bij U=2, G<=2, ondergrens 0: 204 van 2500). SOV-8 heeft nooit effect. 2084 van 5000 combinaties worden bepaald door G (G>U), 1158 door de ondergrens alleen. De uitvalimpactfactoren, de kern van de formule, bepalen dus in een minderheid van de gevallen de uitkomst. Er is geen monotoniebreuk (factor omhoog, uitkomst omlaag): 0 gevallen, behalve uitwijk (bedoeld).

---

## Deel 2. Manipuleerbaarheid

### 7. [HOOG] Uitwijk is de goedkoopste hefboom omlaag: 1 vinkje, niet te toetsen
Bewijs: voor elke combinatie met U=4 en G<4 geeft uitwijk=1 uitkomst 3 (DigiD 4->3, Maeslantkering 4->3, 112 4->3 via taak-1 of uitwijk). Uitwijk 0->1 verandert de uitkomst in 548 van 2500 combinaties (21,9%), 474x met 1 niveau en 74x met 2 (de klif uit punt 4). "Beproefd" heeft geen bewijsregel (geen oefening, datum, ketenpartners), "aanvaardbare uitvalduur" overlapt de tijdfactor (dezelfde informatie telt dubbel: kortere tolerantie in tijd, en een uitwijk die juist die tolerantie verlengt).
Voorstel: uitwijk telt alleen met een oefenrapport <=12 maanden, door een tweede partij getoetst; 3 waarden (0 geen, 1 beproefd handmatig/gedeeltelijk, 2 volledig alternatief systeem of tweede leverancier); uitwijk verlaagt niet SOV-2/3/7 (dataconfidentialiteit blijft; dat doet de formule al via G).

### 8. [MIDDEL] Gevoeligheid: de uitkomst is bij 93,1% van de combinaties met één stap te veranderen
Aandeel combinaties waarin >=1 enkele +-1-stap (of schakelaar) de uitkomst verandert: 93,1% over het hele domein; per factor: gegevens 51,6%, ondergrens 38,2%, uitwijk 21,9%, taak/bereik/tijd 12,4% elk, contract 8,2%. In een realistische deelverzameling (G 1..3, geen ondergrens, contract 0; n=750): 100% heeft minstens een hefboom; G 74%, uitwijk 37%, taak/bereik/tijd 20% elk. Bij G=2 bepaalt de vloer 77% van de combinaties (uitkomst 2); in die gevallen doet taak/bereik/tijd er in 42% iets toe.
Per uitkomstniveau (1 stap kan omlaag / omhoog): uitkomst 4: 96% / 0%; 3: 57% / 48% (omlaag vooral ondergrens 34%, G 11%; omhoog G 33%); 2: 83% / 100% (omhoog: contract 45%, G 70%, taak/bereik/tijd 19% elk); 1: 61% / 100%.
Per systeem (1 stap op een factor, excl. ondergrens-schakelaar), laagst/hoogst: DigiD 3/4 (uitwijk), Zaaksysteem 2/3 (bereik+), SCADA 2/4 (uitwijk, taak+), parkeer-app 1/3 (alleen G), website 0/2 (uitwijk, taak+), IAM 2/3 (taak-), SOC 2/3. Met twee stappen kunnen zaaksysteem, e-mail, DMS en intranet-app een niveau lager.

### 9. [HOOG] Specifieke manipulatieroutes
- Ondergrens-schakelaar: 0->3 in een vinkje (+3 bij U=G=0; 1158 combinaties worden hierdoor alleen bepaald). In de kalibratie vuurt hij op signaalwoorden in de aanbestedingstekst die de inkoper zelf schrijft: voeg "justitie" toe en een tender wordt 3 (71 rijen zijn 3 uitsluitend door de ondergrens).
- Contractregel: "vervangen > 12 maanden EN (looptijd > 4 jaar OF geen exitregeling)": contract 1 duwt 45% van de 2-combinaties naar 3 (alleen U=2). Een inkoper die de looptijd op 4 jaar zet of een papieren exitregeling toevoegt zet C op 0 en haalt 3 -> 2.
- Soortkeuze (kalibratie): `ict-iaas` [3,3] geeft 139 van 140 rijen SEAL 3; `ict-saas` [2,2] geeft 575 van 590 rijen SEAL 2. Dezelfde data, hetzelfde systeem: het etiket bepaalt het niveau.
- Bereik uit organisatienaam (kalibratie): "regio" in de naam geeft +1 (Microsoft-licenties VR Midden- en West-Brabant, GGD: 3; gemeente: 2).
- Taak-splitsing: de factoren gelden per tender, niet per leverancier of per storingsdomein; een systeem opdelen in percelen met lagere taak per perceel heeft geen tegenmaatregel (zie punt 15).
- Omhoog (om op een EU-aanbieder te sturen): G 2->3 via "BSN op grote schaal" (ongedefinieerd), taak 3 "primaire taak", ondergrens-vinkje, contract=1.
Voorstel: factoren afleiden uit een register (selectielijst/BIA, verwerkingsregister, contractendatabase) met eigenaar en datum; afwijking van het register alleen met motivering door CISO/FG; steekproefsgewijze toets.

---

## Deel 3. Schalen en koppeling met het framework

### 10. [MIDDEL] Overlap taak en bereik
Taak 4 is gedefinieerd als "vitale of landelijke voorziening waar andere organisaties van afhangen", terwijl bereik 4 "landelijk" is en bereik 3 "regio of keten van organisaties": taak 3-4 bevat dus al een bereikstoets (dubbeltelling, en daarom zijn de incoherente triples bij punt 2 mogelijk). In de csv: van 72 rijen met taak 4 hebben er 50 bereik 4 (69%); correlatie taak-tijd 0,84 (de default-tabel zet ze samen), taak-bereik 0,00 (bereik komt uit de organisatie, niet uit de taak). De mediaan telt dus twee keer min of meer dezelfde informatie ("hoge taak, groot bereik") en een derde, tijd, die in de data nauwelijks losstaat van taak.
Voorstel: taak scherp maken als ernst (schade) en uit de definitie van taak 3-4 alle verwijzing naar landelijk/keten halen; bereik alleen als schaalcorrectie.

### 11. [MIDDEL] Tijdbanden versus RTO/MTPD-klassen (BIO, ISO 22301, NCTV)
- De YAML zegt dat de schaal de NCTV-banden volgt (1-4 u, 4-8 u, 8-24 u, 24-72 u, tot 1 week, 1-4 weken, langer = 7 banden) maar maakt er 5 van: 4-8 u en 8-24 u vallen samen in niveau 3, 1-4 weken en langer samen in niveau 0. Dat zijn net de banden waarin de meeste gemeentelijke BIA's zitten (werkdag, volgende werkdag); niveau 3 omvat een factor 6 in uren.
- Niveau 4 "hooguit enkele uren (24/7)" mist de klasse <1 uur / near-zero (112, C2000, DigiD-authenticatie). Voor die systemen is een uitwijk van uren al te laag.
- De variabele is volgens de tekst een aanvaardbare uitvalduur (MTPD-achtig), maar de bedreiging die SEAL adresseert (verzoek tot staken, sancties, wegvallende leverancier) duurt weken tot maanden, niet uren. Voor dat scenario is de relevante maat migratieduur (exit-tijd) versus MTPD, niet MTPD zelf. De contractfactor (12 maanden) is daarvoor een grove benadering en alleen aan U>=2 gekoppeld.
- ISO 22301 schrijft geen vaste klassen voor (RTO/MTPD/RPO volgen uit de BIA per activiteit); BIO werkt met BIV-niveaus laag/midden/hoog (BBN 1-3). Een vijfpuntsschaal met vaste uurgrenzen moet expliciet naar een van beide worden vertaald; nu staat de koppeling alleen in de onderbouwing, niet in de schaaldefinitie. (Uit algemene kennis, niet verifieerbaar in de bestanden.)
- In de csv komt tijd 0 in 413 rijen voor en 4 in 176; U=0 nooit (zie punt 17).
Voorstel: vijf klassen op NCTV/BIA-grenzen: <1 u, 1-8 u, 8-24 u (of 8-72 u), 3 d-1 w, >1 w; of een extra factor "exit-tijd/MTPD" (tijd waarin je werkelijk kunt vervangen, in maanden, tegenover de aanvaardbare uitval).

### 12. [MIDDEL] "Uitwijk -1" is te grof
Een binaire factor die altijd precies 1 niveau afhaalt, ongeacht het niveau (4->3 voor een meldkamer, 1->0 voor een website, waarmee SEAL 0 "geen soevereiniteit" ontstaat voor een systeem met tolerantie van een week), zonder rekening te houden met: duur van de uitwijk versus tolerantie; onafhankelijkheid van dezelfde leverancier (uitwijk bij dezelfde cloud is geen uitwijk tegen een staking van die cloud); capaciteit (haalt de handmatige route het volume?). Zie punt 7 voor het 3-waarden-voorstel; voeg toe "uitwijk bij dezelfde leverancier telt niet".

### 13. [MIDDEL] Koppeling factor -> SOV-doel, per doel nagelopen tegen de bijdragende factoren (fw.txt par. 4)

| doel | bijdragende factoren in het framework (kort) | formule | oordeel |
|---|---|---|---|
| SOV-1 Strategic | zeggenschap bestuurders in EU, change of control, EU-financiering/investering/banen, EU-initiatieven, en "ability to sustain secure operations against requests to cease or suspend the service, or if vendor support is withdrawn" | U | Alleen de laatste bullet (1 van 6) hangt aan uitvalimpact. Change-of-control is precies het risico bij een vastzittend contract, maar C telt niet mee bij SOV-1 (alleen bij SOV-4/6). Voorstel: SOV-1 = min(3, U+C) tot U=4, net als SOV-4. |
| SOV-2 Legal | nationaal recht, blootstelling aan CLOUD Act e.d., kanalen waarlangs niet-EU-autoriteiten toegang kunnen afdwingen, internationale regimes (beperken gebruik/transfer), IP-locatie | max(U,G) | G past (toegang afdwingen). U past voor "regimes die gebruik beperken" (sancties). Redelijk; maar SOV-2 en SOV-7 zijn daardoor identiek (punt 1). |
| SOV-3 Data & AI | cryptografische controle klant, zicht op toegang/audit, verwijdering, opslag-/verwerkingsconfinement in EU, EU-controle over AI-modellen en datapijplijnen | max(G, U-1) | G past. U-1 heeft geen onderbouwing in de bullets en is nooit bepalend (SOV-2>=SOV-3). AI wordt door geen enkele factor gedragen: `ict-ai` krijgt in de kalibratie standaard [1,1,0,2] -> SEAL 2 voor 9 van 9 rijen, onafhankelijk van modeltraining op eigen data. |
| SOV-4 Operational | migratiegemak/lock-in, EU-operators kunnen beheren zonder niet-EU-leverancier, EU-talentpool, EU-support, documentatie/broncode, locatie van kritieke onderleveranciers | U (4) of min(3,U+C) | C past goed (migratie/lock-in). Onderleveranciers/talentpool/broncode zijn niet in factoren uit te drukken; de formule zegt niets over hoe die gescoord worden. |
| SOV-5 Supply chain | herkomst hardware, firmware, softwareoorsprong en updates, afhankelijkheid van niet-EU-leveranciers, zicht op sub-supplierketen | max(0,U-1) | De YAML-toelichting ("herkomst hardware") is te smal: software-oorsprong, firmware en leveranciersketen horen erbij. De cap 3 is een marktaanname, geen factor-koppeling. |
| SOV-6 Technology | open standaarden/API's, open licenties, transparantie ontwerp, EU-onafhankelijkheid HPC | U-1 (+C) | C past (lock-in). U-1 slaat weinig: waarom bepaalt uitvalimpact de eis aan open licenties? HPC is voor vrijwel alle tenders irrelevant. |
| SOV-7 Security | certificeringen, GDPR/NIS2/DORA-naleving, SOC onder EU-jurisdictie, patch-autonomie, onafhankelijke audits | max(U,G) | Past voor G. Voor SOC/IAM/back-up (privileged positie) ontbreekt een factor: zie punt 14. |
| SOV-8 Environmental | het framework: autonomie en weerbaarheid op lange termijn "in relation to energy usage, dependency and raw material scarcity", energie-efficientie, circulair, rapportage, hernieuwbare energie | 0 ("duurzaamheid, niet via kritikaliteit") | Het framework definieert SOV-8 mede als afhankelijkheid van energie en grondstoffen, dus wel degelijk een continuiteitsdoel. "Buiten SEAL" (NDS) is een beleidskeuze; het is geen lezing van het framework. Voorstel: max(0,U-2). |

### 14. [MIDDEL] Ontbrekende factor: integriteit en bevoorrechte positie
De factoren dekken beschikbaarheid (taak, tijd, bereik, uitwijk) en vertrouwelijkheid (gegevens). Integriteit (BIV) ontbreekt: een gemanipuleerd open-data-portaal, een gemanipuleerde besturing van een kering (Maeslantkering: gegevens=1 dus G draagt niets; alleen U=4 draagt), of gemanipuleerde BRP-mutaties zijn ernstiger dan uitval. Open data (G=0, U=1) krijgt SEAL 1 ongeacht de integriteitsschade. Evenzo bevoorrechte positie (blast radius): een SOC, IAM of back-up kan alles lezen of stilleggen, maar de formule beoordeelt ze als losse systemen (de kalibratie geeft ze via de soort-tabel standaard taak 3, dus 3, maar dat is een tabelwaarde, geen afleiding; `ict-iam` 29 rijen -> 29x SEAL 3, `ict-soc` 105 -> 105x 3).
Voorstel: factor I (integriteit 0-4) met SOV-3 = max(G,I), SOV-7 = max(U,G,I); en privilege P (0/1) die taak met +1 verhoogt voor beheer-, identiteits-, logging- en back-upsystemen.

### 15. [HOOG] Ontbrekend: concentratierisico (dezelfde leverancier voor veel functies)
De factoren gelden per tender. Een gemeente met 30 functies op U=2 bij dezelfde cloud heeft in werkelijkheid een gezamenlijke uitval van 30 functies bij een staking: de storingsdomeinen (tenant, account, regio, leverancier) tellen niet mee. Voorbeeld: M365 + Entra ID (IAM) + back-up + e-mail bij een leverancier zijn elk SEAL 2-3, maar samen is de uitval gelijk aan alles. De contractfactor C vangt alleen vendor lock-in per contract op.
Voorstel: U_leverancier = max over alle functies in hetzelfde storingsdomein (zelfde leverancier/tenant), of K=1 als >=5 functies met U>=2 of >=30% van de functies met U>=2 bij dezelfde leverancier staan; K telt als C (contract) in SOV-1/4/6.

---

## Deel 4. Kalibratie op kalibratie.csv (7815 rijen)

### 16. [HOOG] De kalibratie toetst een opzoektabel, niet de formule
Bewijs: 7562 van 7815 rijen (96,8%) raken geen enkel signaalwoord. Voor die rijen is de uitkomst een zuivere functie van (soort, bereik): 93 verschillende combinaties, 0 combinaties met meer dan één uitkomst. De "formule" wordt dus alleen getoetst op de 253 rijen met signaal; de rest is de tabel `per_tendersoort` (47 regels) plus een bereik uit de organisatienaam. De vergelijking met "eerdere inschatting" (84,3% gelijk) is cirkelredenering: zelfde auteur, zelfde soortindeling.
U=0 komt in 0 rijen voor, taak=0 in 0 rijen, SEAL 0 in 0 rijen: de onderste twee niveaus van de schaal zijn in de kalibratie ongebruikt. Verdeling: 1: 467 (6,0%, uitsluitend ict-web 232, ict-gis 201, ict-iot 30, prov-gis 4), 2: 5733 (73,4%), 3: 1526 (19,5%), 4: 89 (1,1%). Bij 73% is de uitkomst dus "2", en dat is G=2 (punt 5), niet de impactanalyse.
Voorstel: kalibreer op een steekproef met werkelijk beoordeelde factoren (min. 100 tenders handmatig door twee beoordelaars, inter-beoordelaarsovereenstemming meten), en toets de signaalwoorden afzonderlijk met precisie/recall.

### 17. [HOOG] De 89 SEAL-4-rijen: slechts 19 (21%) zijn plausibel
Alle 89 komen uit U=4 (6 daarnaast G=4); 30 zonder signaalwoord (soort-default tijd 4 + bereik 4 uit de organisatie), 59 met. Mijn handmatige classificatie per rij (script c3_klass.py; lijst met index per rij in het script; sommige oordelen zijn uit de titel, zonder beschrijving):

| klasse | n | wat |
|---|---|---|
| ONZIN (valse treffer, verkeerd bereik of inhuur) | 15 | substring "eherkenning" in *Mutatieherkenning* (satellietdata, EZ/RVO) en *Koudeherkenning* (Defensie); "meldkamer" bij TU Eindhoven *Meldkamersysteem Gebouw Atlas*, TU Delft *Meldkamer RID*, ZAAM *meldkamer- en alarmdiensten* (schoolalarm), Erasmus MC camera/incidentsysteem; digid/digipoort in de beschrijving bij *Zaaksysteem, DMS en KCS* Hoeksche Waard, *Applicatie Sociaal domein* Waalwijk, *Enterprise Service Bus* Regio Rivierenland (bereik 4 afgedwongen terwijl de organisatie regionaal is), *multi-websiteomgeving NWO*, vier postdiensten/postverwerking-tenders (Pijnacker-Nootdorp, GBT Twente, Lelystad, Leidschendam-Voorburg), en *Projectleider GIS Meldkamer* (inhuur) |
| OUT (buiten scope: geen data/IT-dienst) | 21 | 8x civiel onderhoud/revisie (Maeslant-dokdeuren, Ramspol, Sluizencomplex Terneuzen, bruggen/sluizen; 2 dubbel), munitie en wapens (4), ballenlijnen, spare parts wapensysteem, reconnaissance-vliegtuigcapaciteit, marktscans (2), faalkansanalyse, advies/toetsingsprocedure, facilitaire dienstverlening |
| HW (levering/onderhoud hardware) | 17 | portofoons/mobilofoons/C2000-randapparatuur (11), netwerkapparatuur Politie, KVM, satelliettelefoons, datacentermiddelen, IRNA |
| DUB | 17 | o.a. meldkamer die geen 112 is (DCMR, Amsterdam GGD-meldkamer, Den Haag), marktconsultatie glasvezel, radiodekking in ziekenhuizen |
| PLA (plausibel hoog) | 19 | GMS-beheer, telefoniesystemen GMU/Meldkamer Utrecht, NL-Alert broker, Push-to-Talk Politie, SCADA-bovenlaag HIJK en besturingssystemen RWS, Digipoort, Politie ARBI |

Dus 15 aantoonbaar onzin (17%), met buiten scope en hardware 53 van 89 (60%) die niet onder een cloud-soevereiniteitsformule horen. 17 van de 89 hebben taak=3 en komen toch op 4 doordat Rijk-organisatie (bereik 4) en soort-default (tijd 4) samen de mediaan op 4 trekken. Bovendien dubbelen 2 titels. Mechanisme: SEAL 4 ontstaat in de data bijna uitsluitend door twee defaults samen (soort-tijd 4 en Rijk-bereik 4), niet door de taak.

### 18. [HOOG] 30 willekeurige SEAL-3-rijen (random.seed(3) op de 1526 rijen): 4 aantoonbaar fout, 15 dubieus
Aantallen: 3 ONZIN + 1 HW = 4 (13%); 15 DUB (50%); 11 PLA (37%).
- ONZIN: *Geautomatiseerde ondertitelingssoftware* (NPO) heeft U=2, G=2 en komt alleen op 3 door de ondergrens-regel (signaalwoord politie/justitie/opsporing in de beschrijving); *Raamovereenkomst inhuur ICT-professionals* (EZ voor Justitiele ICT-organisatie): inhuur, U=1, G=2, 3 uitsluitend door "justiti"; *Adviseur telecom en infrabeheer* (DCMR): inhuur van een adviseur, via soort `ict-contact` U=3.
- HW: *DAS ICT hardware - Netwerkcomponenten* (schoolbestuur) = levering hardware, 3 via soort `ict-netwerk` [3,3].
- DUB (deels): schoolbesturen met netwerk/PaaS (soort-default taak 3: alle 530 van 535 `ict-netwerk`-rijen zijn 3), *Microsoft Licenties* VR/GGD (3 uitsluitend omdat de organisatienaam "regio"/"ggd" bevat en dus bereik 3), camerahandhaving/-systeem (G=3 als soort-default `vei-camera`, zonder dat kentekens bijzondere persoonsgegevens zijn), mobiele telefonie waterschap.
Dit is een steekproef van 30 (95%-betrouwbaarheidsinterval op 13% ruwweg 5-30%); de richting is duidelijk, het exacte percentage niet.

### 19. [HOOG] Signaalwoorden en bereikregels: bewezen valse substringtreffers
- `eherkenning` is een substring van *Mutatieherkenning* en *Koudeherkenning*: 2 rijen, beide SEAL 4 (taak, bereik en tijd afgedwongen op 4). Het woordgrenzenpatroon `\b` staat alleen bij digid en 112, niet bij eherkenning.
- `sluis` zit in *Maassluis* en *Gemeente Sluis*: 3 scada-treffers (Zaaksysteem, outsourcing ICT-beheer, Mobiele telefonie; de treffer staat niet in de titel, dus vermoedelijk de plaatsnaam in de beschrijving, niet verifieerbaar) krijgen tijd 4 en taak>=3.
- `nationa` zit in "Internationaal": *Stichting Lokaal en Internationaal Funderend Onderwijs (SILFO)* (8 rijen) en *Stichting voor Christelijk Nationaal Schoolonderwijs Ede* (3 rijen) krijgen bereik 4 ("landelijk"), terwijl het schoolbesturen zijn; `rijk` zit in *Rijksuniversiteit Groningen* (11 rijen, bereik 4).
- `medisch` in de organisatienaam (UMC/AMC/Radboud) zet G=3 op koeriersdiensten, postdiensten, hardware en netwerkdiensten van ziekenhuizen: 15 van de 26 medisch-treffers zijn post/koerier/hardware/netwerk, 13 daarvan bij een ziekenhuisnaam.
- digid/digipoort/mijnoverheid in de beschrijving zet taak 4, tijd 4 en bereik 4: 9 van de 12 treffers komen alleen uit de beschrijving; een systeem dat met DigiD koppelt is niet daarmee vitaal. De YAML-eigen voorbeeldwaarde "Zaaksysteem gemeente = 2" wordt hierdoor door *Zaaksysteem, DMS en KCS* Hoeksche Waard tegengesproken (SEAL 4).
- basisregistratie|brp: matcht BGT/BAG (open data, G=0) en *Landmeetkundige diensten*: ict-gis-tenders met G=0 en tijd 1 komen op 3 (ondergrens + taak_min 3). De YAML-ondergrens zegt alleen "brongegevens van een basisregistratie (BRP, BRK)". 140 rijen raken een ondergrens-signaal; daarvan 71 zijn 3 uitsluitend door de ondergrens; 33 ondergrens-signalen treffen soort inhuur/print/werkplek/pentest. Van 104 GIS-/landmeetkundige titels komen 15 op 3.
- Signaalwoorden bij 24/7 enz.: alle 25 treffers komen uit de beschrijving (0 in de titel).
Voorstel: woordgrenzen (`\b`) overal, alleen titel of expliciete eisen-tekst scannen, org-regels op exacte entiteit (RIJKS-lijst), signaalwoorden alleen als bonus als de tendersoort ook past (vitaal alleen voor soorten ict-*/vei-*), en `medisch` alleen met een verwerkingscontext (dossier/patientgegevens), niet de organisatienaam.

### 20. [MIDDEL] Bereik uit de organisatienaam
Bereik wordt voor 72% van de rijen op 2 gezet (5624), 3 voor 1276, 4 voor 915. Een ministerie dat hardware, print of inhuur koopt krijgt bereik 4 ("landelijk"), terwijl dat "wie merkt het" niet is; zie de YAML-eigen "Rijksbrede lunch-app" (taak 1). In de data: 793 rijen hebben bereik 4 zonder signaalwoord, 250 daarvan zijn soort werkplek/print/inhuur. De mediaan met bereik 4 trekt U omhoog zodra tijd of taak 4 (of in combinatie 3+4) is.

### 21. [HOOG] Tendersoorten die niet onder een cloud-soevereiniteitsformule horen
De YAML zegt "alleen data- en IT-tenders", maar de csv bevat naar soort: ict-werkplek 2347 (waarvan 1960 met hardwaretrefwoord in de titel), fac-print 909, inh-ict 384, ict-pentest 34 = 3674 rijen (47,0%) die losse hardware, print/post, inhuur of pentest zijn. Een kale titelzoektocht (hardware/apparatuur 2683; inhuur/advies/marktconsultatie 366; post/koerier/druk 268; civiel/onderhoud/munitie/luchtfoto/landmeet 337; eerste treffer wint, crude regex) komt op 3654 (46,8%). Daarnaast: rijk-defensie (munitie, wapens, onderdelen, 5/5 SEAL 4), rijk-rws-ot (civiele onderhoudscontracten, 17/17 SEAL 4), vei-crisis (portofoons/randapparatuur), marktconsultaties/marktscans, studies/adviezen, losse licentieleveringen.
Een formule voor "cloud-soevereiniteit" geldt voor diensten waarbij een leverancier de verwerking, het beheer of de toegang uitvoert. Voorstel: poortvraag vooraf (beheert of host een niet-EU-bedrijf data/systemen van de overheid, of heeft het toegang?) en een scope-tabel: IN = SaaS/IaaS/PaaS, managed services, SOC, IAM, back-up, netwerkdiensten met beheer, OT-beheerdiensten; UIT = hardwarelevering zonder beheer, print/post/koerier, inhuur, advies, marktscans, civiel onderhoud, munitie/wapens.

### 22. [HOOG] Contract=0 in alle 7815 rijen: de kalibratie meet een parameter niet die 54% van de verdeling bepaalt
Contract kost niets in de csv (alles 0). Maar 4241 rijen (54,3%) zijn U=2, G<=2, uitkomst 2, en gaan bij contract=1 naar 3. Als de gebruikelijke SaaS/M365-contracten "vastzittend" zijn (vervangen >12 maanden, looptijd >4 jaar of geen exit), verschuift SEAL 3 van 19,5% naar ruwweg 74% van de tenders. De verdeling in de samenvatting zegt daarom niets over wat de formule in productie doet. Bovendien is de regel (lock-in telt als U>=2) een klif (punt 4).

### 23. [LAAG] Duplicaten en tellingen
406 rijen zijn duplicaat op (organisatie, titel) (774 rijen in dubbele groepen); 2048 rijen delen een titel met een andere rij. Dit blaast kleine groepen op (*Ramspol* ook met een `*`; *Geo-applicaties Opmeer* dubbel; 2 dubbelen in de 89 SEAL-4). De kalibratie telt tenders, geen systemen.

---

## Deel 5. Markt

### 24. [HOOG] Een eis per doel is haalbaar, maar het scalair en de markt-melding zijn dat niet
Wat ik in de bestanden kan toetsen: de YAML stelt dat bij EC Cloud III de totaal-SEAL van een aanbieder de laagste over de doelen is, dat drie partijen SEAL 3 haalden en niemand SEAL 4, en dat het NDS-rapport zegt dat SOV-5 (en 6) genuanceerd is omdat volledige hardware-onafhankelijkheid onrealistisch is. Dat is consistent met de formule, die SOV-5 en SOV-6 op U-1 (max 3) zet, en met `toets_leverancier` op vectorniveau. Een uitkomst 4 betekent in de formule dus niet "SEAL-4 op alle doelen" maar bijvoorbeeld voor DigiD (v2-vector 4,4,3,4,3,3,4,2): 4 op SOV-1, 2, 4, 7 en 3 op SOV-3, 5, 6.
Problemen:
a) `vereist_seal` in bereken.py/YAML is `max` en de marktwaarschuwing hangt aan dat scalair ("geen aanbieder haalt SEAL-4"). Een tender die één minimum voor alle doelen opgeeft (zoals EC Cloud III deed) vraagt dus SOV-5 op 4, wat per de eigen onderbouwing niet bestaat. De waarschuwing zegt "geen aanbieder SEAL-4" maar de totaal-SEAL (laagste over doelen) is niet het criterium; of er een aanbieder is die 4 haalt op SOV-1/2/4/7 en 3 op de rest, staat niet in de bestanden (geen per-doel-uitkomsten van de gunning).
b) SEAL-4 betekent volgens fw.txt "technology and operations under complete EU control, subject only to EU law, with no critical non-EU dependencies". Een eis van 4 op SOV-4 (EU-operators, EU-talentpool, EU-support, broncode) sluit in de praktijk uit: hyperscaler-"sovereign"-aanbod en elke aanbieder met niet-EU-moederbedrijf, en laat over: on-premises/eigen beheer, EU-eigen private cloud, of nationaal gehoste oplossingen. De marktmelding behandelt dit als info; voor een inkoper is het een uitsluiting van de markt (of een openbare aanbesteding waarop niemand inschrijft).
c) Uitkomst 4 zonder alternatieve route: de YAML laat het niveau ongewijzigd ("verandert het niveau niet"). Een BCM-organisatie moet erbij krijgen: "niveau 4 = niet te koop op de markt; kies: (i) eigen beheer/on-prem, (ii) eis 4 alleen op SOV-1/2/4/7 en 3 op de rest, (iii) risicoacceptatie met exitstrategie". Geen enkele daarvan staat in de formule.
d) In de data: 89 rijen SEAL-4, waarvan 19 plausibel (0,24% van de tenders). Het is dus een uitzonderingsklasse; maar 53 daarvan zijn onzin, buiten scope of hardware (punt 17), waardoor de marktmelding in de praktijk bij tenders verschijnt die haar niet nodig hebben (portofoons, munitie).
e) Niet gecontroleerd: dat de EC-, NDS- en NCTV-feiten in de YAML kloppen; de markttekst in bereken.py noemt "april 2026" en "meerdere EU-aanbieders" zonder bronvermelding in het bestand.

### 25. [LAAG] Kleine inconsistenties in documentatie en code
- SOV-8 staat in het framework als volwaardig SEAL-doel (par. 2, 4); de YAML zet het op 0 omdat het NDS-rapport het "buiten SEAL" plaatst. Dat is een beleidskeuze en hoort als zodanig in de lijst `eigen_aanname`, niet als doel-mapping.
- `bereken()` levert `redenen` en `reden` als dezelfde dict onder twee sleutels. De `ondergrens` accepteert alleen 0 of 3; er is geen tussenwaarde (bijv. 2 voor afnemers van basisregistratiegegevens).
- De regel `rem_op_overvragen` (SEAL-4 alleen bij U=4 of G=4) klopt: 0 uitzonderingen in 5000 combinaties en in 7815 rijen.

---

## Deel 6. Beter alternatief

### 26. Voorstel v2 (uitgeschreven) en cijfers
Behoud wat werkt (mediaan, vector per doel, ondergrens-idee), corrigeer wat bewijsbaar stuk is. Concreet:

```
U   = begrens( min(taak, mediaan(taak, bereik, tijd)) - uitwijk , 0, 4 )     # taak is plafond; uitwijk 0/1/2, met bewijs
C   = 1 als (contract = 1 of concentratie K = 1), anders 0                    # telt voor ELKE U (geen klif)
G   : 0 openbaar, 1 intern, 2 gewone PG, 3 bijzondere categorieen (art. 9/10), 4 Dep.V en hoger
I   : integriteit 0..4 (optioneel; standaard 0)
SOV-1 = U              (U=4)   ;  min(3, U + C)  (U<4)
SOV-2 = max(U, G)
SOV-3 = max(G, I)
SOV-4 = U              (U=4)   ;  min(3, U + C)  (U<4)
SOV-5 = max(0, U - 1)          # marktplafond 3
SOV-6 = U - 1 (U=4) ; min(3, max(0,U-1) + C) (U<4)
SOV-7 = max(U, G, I)
SOV-8 = max(0, U - 2)
ondergrens (uit domeinregister, niet door de inkoper): SOV-1,2,3,4,7 >= 3
uitvoer = VECTOR (SOV-1..8); scalar alleen als "maximum over de doelen" voor weergave
```
Resultaat (script a9_v2b.py, 5000 combinaties):
- 0 sprongen van 2 niveaus door één stap buiten de ondergrens-schakelaar (v1: 436).
- Uitkomstverdeling 0: 91, 1: 401, 2: 600, 3: 2764, 4: 1144 (v1: 114/386/454/2838/1208); wijkt in 401 van 5000 combinaties af van v1 (alleen daar waar taak overstemd werd of de contract-klif zat).
- 25 systemen: 25/25 (v1 23/25). Eerlijk: 2 treffers volgen uit de dataschaalcorrectie (Dep.V=4, BSN-alleen=2 in de invoer van politie en belastingen); zonder die invoerwijziging is v2 23/25, gelijk aan v1. De mediaanvervanging `min(taak, mediaan)` levert op de 25 geen aantoonbare winst (U-niveau 19/25 tegen 18/25).
- Gevoeligheid (>=1 stap verandert uitkomst): 94,8% (v1 93,1%). v2 maakt de formule dus niet robuuster tegen scorefouten; dat vraagt registerbronnen en bewijsregels (punt 7, 9), niet een andere rekenregel. Gewicht verschuift van bereik/tijd (12,4% -> 6,5%) naar taak (17,8%) en contract (8,2% -> 15,2%).
- Vectoren v2: DigiD 4,4,3,4,3,3,4,2; 112-meldkamer 4,4,3,4,3,3,4,2; gemalen-SCADA 3,3,1,3,2,2,3,1; SOC 3,3,2,3,2,2,3,1; zaaksysteem gemeente 2,2,2,2,1,1,2,0; parkeer-app 1,2,2,1,0,0,2,0.

Aanbevolen volgorde van ingrijpen: (1) scope-poort en publiceren van de vector (punt 1, 21), (2) G-schaal herzien (punt 5), (3) signaalwoorden repareren of laten vervallen voor de kalibratie (punt 19), (4) uitwijk en register-eis (7, 9), (5) contractklif en concentratie (4, 15), (6) pas daarna de mediaan aanpassen (2); dat laatste is het minst bewezen.
