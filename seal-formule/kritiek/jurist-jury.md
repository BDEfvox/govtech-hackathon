# Kritiek op de SEAL-formule (jurist + jury), 9 dec 2026

> **Historisch.** Stand 9 december 2026. Bestandsverwijzingen en kritiek horen bij de eerste formule. De huidige demo gebruikt de [matrix K × D](../MATRIX-K-D.md).

Gelezen: seal-formule.yaml (heel), fw.txt (framework v1.2.1, heel), onderbouwing.md (r. 1-120). Webbronnen: 11 acties (zie "Bronnen"). Geen jurist-oordeel; ik ben een taalmodel. Juridische punten zijn aandachtspunten, geen advies. Wat uit eigen geheugen komt (artikelnummers, IPI) is gemarkeerd "controleren".

Samenvatting: de formule is zwak waar hij het meest beweert. (a) Het getal dat de inkoper krijgt is een scalar, maar het framework en de formule zelf rekenen per doel; de scalar vernietigt het onderscheid. (b) Die scalar is rekenkundig max(U, G, ondergrens, min(3,U+C)); de acht doelen zijn decoratie. (c) SEAL-3 en SEAL-4 zijn in de praktijk "alleen EU-aanbieders": dat is de juridische kern en de formule behandelt het niet. (d) De uitkomst op TenderNed wordt bepaald door eigen standaardwaarden, niet door feiten.

---

## A. Rekenkundige en interne fouten

### 1. Scalar "hoogste over de doelen" + toets "op ELK doel >= vereiste niveau" is intern tegenstrijdig. Ernst: HOOG
- YAML r.88 (`vereist_seal: hoogste waarde over de acht doelen`) en r.90 (`voldoet alleen als het aangeboden niveau op ELK doel >= het vereiste niveau is`). Met "het vereiste niveau" = het ene getal moet een aanbieder bij DigiD (4) óók op SOV-5 (hardware, per_doel = 3) en SOV-8 (per_doel = 0) SEAL-4 halen. Dan zijn de verlagingen voor SOV-5, SOV-6, SOV-8 (die uit het NDS-rapport komen) puur cosmetisch.
- Het framework (fw.txt r.52-58, r.154-155) zegt iets anders: de tender specificeert een minimum per doel; de aanbieder moet elk eigen minimum halen. De uitvoer van de formule hoort dus een vector van 8 te zijn, geen getal.
- Bron: fw.txt par. 1 en 4; eigen redenering.
- Voorstel: uitvoer = vector [SOV-1..SOV-8]; toets per doel tegen eigen minimum; de scalar alleen als label ("hoogste doel = X") en nooit als toets.

### 2. De acht doelen zijn rekenkundig overbodig: scalar = max(U, G, ondergrens, min(3,U+C)). Ernst: HOOG
- Controle per doel: SOV-1 = U; SOV-2/7 = max(U,G); SOV-3 = max(G,U-1) <= max(U,G); SOV-4 = U (U=4) of min(3,U+C) >= U; SOV-5, SOV-6 <= U. Het maximum is dus altijd max(U,G) behalve wanneer contract (C) of ondergrens (3) hoger uitkomt. Alle "factor stuurt doel"-kunst (r.79-86) verdwijnt in de scalar.
- Gevolg bij een jury: "waarom acht regels als er één volstaat?" Antwoord kan alleen zijn: omdat de vector de uitvoer is (punt 1).
- Voorstel: zie punt 1; en laat per doel een eigen invoer zwaarder wegen (bijv. SOV-5/6 op leveranciersketen/open standaarden, niet op U-1).

### 3. Tijd en uitwijk, taak en bereik, G en ondergrens tellen dubbel. Ernst: MIDDEN
- `taak 4` = "vitale of landelijke voorziening" bevat al bereik 4; `tijd` (aanvaardbare uitvalduur) is al het gevolg van een bestaande uitwijk; `uitwijk` trekt er daarna nog 1 af (mediaan - uitwijk). Dit is dubbel (en gamebaar: wie "24/7" opgeeft of "uitwijk beproefd" zet, stuurt de uitkomst).
- G telt mee in SOV-2/3/7 én in de signaalwoorden (`medisch` -> gegevens_min 3) én via ondergrens (BRP) in dezelfde doelen.
- De mediaan van drie gecorreleerde schalen is statistisch geen "robuust tegen één uitschieter" maar ruis: twee hoge waarden ("hele gemeente" en "24/7") volstaan, terwijl taak (de eigenlijke ernst) laag kan zijn.
- Bron: eigen redenering, YAML r.21-40, 75.
- Voorstel: K = één kritikaliteitsklasse via een beslisboom met drie gesloten vragen (wettelijke/primaire taak? vitaal proces volgens NCTV? uitval > X uur aanvaardbaar?); bereik alleen als tiebreak; uitwijk niet als aftrek maar als toets (aantoonbaar getest, datum, eigenaar).

### 4. Contractfactor C beloont slecht contractontwerp en kalibratie draait op C=0. Ernst: MIDDEN
- "Vastzittend" (geen exitregeling) verhoogt het vereiste SEAL-niveau (SOV-4, SOV-6, tot 3). De inkoper kan hetzelfde verlichten door een exitregeling in dit contract te eisen. Het hoort een eis te zijn, geen niveauverhoging. Bovendien: bijna elk SaaS-contract incl. verlengingen > 4 jaar -> C=1 voor U>=2 -> SEAL-3.
- Kalibratie (Onderbouwing r.56) zet contract overal op 0. De 1.526 SEAL-3 en 89 SEAL-4 zijn dus een ondergrens; de echte verdeling is niet bekend. "73% SEAL-2" zegt weinig.
- Bron: YAML r.47, 91; Onderbouwing r.56; eigen redenering.
- Voorstel: C eruit als niveaufactor; vervang door verplichte eis "exit- en migratieplan + dataportabiliteit" (SOV-4/6 als eis in plaats van niveau); beperk C-verhoging tot bestaande afhankelijkheid bij verlenging.

### 5. Inconsistentie met Gartner/NDS: formule soms lager, soms hoger. Ernst: MIDDEN
- Gartner (Tweede Kamer 2026D34381): SEAL-4 voor IaaS/PaaS tot en met Dep. Vertrouwelijk. Formule: DV = G 3 -> 3 (tenzij U=4). Dat is lager dan het Rijksbeleid (onderschatting t.o.v. beleid), terwijl ict-netwerk/ict-iaas in het gemeente-domein juist omhoog gaan (530/535 en 139/140 naar 3, ten opzichte van de eerdere 2). Inconsistent beeld: niet te verklaren met één principe.
- Gartner zegt zelf: geen SEAL-koppeling aan werklast, alleen platform-ambitie; framework heeft geen status voor landen (fn 26 in rapport). SaaS valt uitdrukkelijk buiten NDS-scope.
- Bron: https://www.tweedekamer.nl/downloads/document?id=2026D34381 (samenvatting via lezer; origineel controleren).
- Voorstel: formuleer expliciet waarom een toepassing lager mag dan het platform (bijv. versleuteling met klantbeheerde sleutels = SOV-3 mitigatie) en laat G=3 voor DV alleen gelden als dat in de classificatie staat.

---

## B. Aanbestedingsrecht

### 6. SEAL-3/4 als knock-out = feitelijk "alleen EU-aanbieders": niet objectief gerechtvaardigd door een impactformule. Ernst: HOOG
- SEAL-3 = "marginal control by non-EU third parties", SEAL-4 = "subject only to EU law, no critical non-EU dependencies" (fw.txt r.135-140). Gartner: niet-EU-hyperscalers SEAL 0-1, EU-dochters van niet-EU 1-2, EU-aanbieders 2-3/3-4. Een minimum van 3 sluit dus alle hyperscalers en hun EU-dochters uit; Cloud III (SEAL-2 vloer) kreeg zelf slechts 3 van 5/4 contractanten op 3 (Onderbouwing r.46). De formule rekent 1.526 tenders naar 3 en 89 naar 4 en noemt dat niet.
- Toetsing: gelijke behandeling, non-discriminatie, proportionaliteit (Aw 2012 art. 1.4 beginselen, art. 1.10 proportionele eisen: controleren; art. 18 Richtlijn 2014/24). Onrechtstreekse discriminatie naar nationaliteit/zeggenschap vraagt een objectieve rechtvaardiging (veiligheid/openbare orde, art. 346 VWEU/GPA art. III veiligheidsuitzondering: controleren). De ACM-handreiking: eisen moeten "objectief, proportioneel, non-discriminatoir" zijn en zegt niet dat EU-only algemeen is toegestaan; PIANOo is aanspreekpunt. Dirk Zwager: eerdere rechters en de Commissie van Aanbestedingsexperts stonden aan de kant van leveranciers bij soevereiniteitsachtige eisen; het DYKA-arrest (HvJ EU, begin 2025) geeft ruimte bij objectieve rechtvaardiging, maar dat is een verwachting van de auteurs, geen vaste lijn.
- De formule levert geen rechtvaardigingsdossier: ze schrijft niet op waarom bij U=3 een EU-only markt nodig is.
- Bronnen: https://www.acm.nl/system/files/documents/handreiking-digitale-autonomie.pdf ; https://www.dirkzwager.nl/kennis/artikelen/staat-het-aanbestedingsrecht-in-de-weg-aan-soevereine-ict-of-data-soevereiniteit
- Voorstel: (a) uitvoer bevat een verplicht veld "motivering per doel" (feit, risico, waarom dit niveau, waarom lichtere eis niet volstaat); (b) knock-out alleen voor doelen die direct met de prestatie te maken hebben (SOV-2, 3, 4, 7), niet voor ondernemingskenmerken (zie punt 7); (c) bij uitkomst >= 3 verplichte marktconsultatie vóór publicatie en waarschuwing "knock-out beperkt de markt tot X aanbieders"; (d) alternatief: eis op 2 en SEAL-3/4 als gunningscriterium (Score) waar niet aangetoond is dat 3 nodig is.

### 7. SOV-1 (strategisch: eigenaarschap, EU-financiering, banen) als minimumeis is het zwakst: eis aan de ondernemer, niet aan de prestatie. Ernst: HOOG
- De framework-factoren voor SOV-1 (fw.txt r.167-176): bodies met zeggenschap in de EU, financiering uit EU-bronnen, investering en banen in de EU, deelname aan EU-initiatieven, consistentie met EU-doelen, en één factor over continuïteit bij verzoek te staken. De formule (YAML r.79) beperkt SOV-1 tot dat laatste en kent U toe. Dat is een verkeerde lezing van het doel én verhult dat de rest een ondernemingskenmerk is.
- Geschiktheidseisen mogen alleen gaan over beroepsbevoegdheid, financiële en technische draagkracht (art. 58 Richtlijn 2014/24: controleren) en moeten in verhouding staan tot de opdracht. EU-eigendom of EU-banen als minimumeis of als gunningscriterium zonder koppeling aan het onderwerp van de opdracht is juridisch het kwetsbaarst (art. 67 lid 3: koppeling aan voorwerp: controleren). Dat een Commissie-instrument (SEAL/Score) het zelf gebruikt, geeft geen vrijbrief aan een lidstaat-aanbesteder; de Commissie "moedigt aan" het framework te gebruiken (zie bron), het is niet verplicht en niet door een lidstaat getoetst.
- Voorstel: SOV-1 niet als knock-out, maar als score/gunning waar het kan, of herschrijven tot toetsbare prestatie-eisen: "voortzetting van de dienst bij sanctie/besluit buitenlandse overheid" (gedragseis met bewijs: contractuele garantie, juridisch advies, escrow), niet "wie is de eigenaar".

### 8. Knock-out versus gunning: de formule gebruikt alleen de ene helft van het framework. Ernst: HOOG
- Het framework heeft twee sporen: SEAL als minimumniveau per doel (knock-out) én een Sovereignty Score als gunningscriterium met weging (SOV-1 15, 2 10, 3 10, 4 15, 5 20, 6 15, 7 10, 8 5%) (fw.txt r.60-64, r.280-290). De formule laat de Score weg. De inkoper die vraagt "wat mag ik eisen" krijgt alleen het scherpste, juridisch risicovolste middel; het zachte middel (gunning) ontbreekt.
- Het framework zegt zelf dat de weging SOV-2 en SOV-7 laag houdt "omdat de procedure al significante waarborgen bevat" (fw.txt r.294-296). De formule maakt precies SOV-2 en SOV-7 de zwaarste doelen (max(U,G)). Dat is het omgekeerde van de redenering in het framework, en niet uitgelegd. Ook krijgt SOV-5 in het framework het hoogste gewicht (20%), de formule het laagste (U-1) zonder motivering anders dan "EU-markt beperkt" (haalbaarheid, geen risico).
- Bron: fw.txt par. 5.
- Voorstel: uitvoer per doel: "eis (knock-out)", "gunning (score met gewicht)", "geen". Voorbeeld: eis op SOV-2/3/4/7 vanaf risico, SOV-1/5/6 alleen via gunning (zoals PIANOo-handreiking EMVI3 al doet, zie bron).

### 9. Geschiktheidseis / minimumeis / gunning: de formule zegt niet welke van de drie. Ernst: MIDDEN
- "Vereist SEAL" is in het framework een minimumeis aan het aanbod ("rejected", fw.txt r.56-58). Dat vraagt: duidelijk, toetsbaar, transparant. SEAL-beoordeling is echter holistisch ("taking all contributing factors into consideration ... material weaknesses ... lowering", fw.txt r.265-268): geen vaste meetlat. Een aanbesteder die "SEAL-3" als eis noteert zonder eigen vragenlijst en scoreregels, geeft geen toetsbare eis (transparantiebeginsel). De formule levert alleen het getal.
- Voorstel: de uitvoer koppelt aan een concreet vragenlijstblok per doel (de Commissie-set/ SOV-tagging) en een bewijslijst; zonder blok geen "eis".

### 10. Derde landen: Kolin, GPA en artikel 25, IPI. Ernst: MIDDEN
- Kolin (C-652/22, 22 okt 2024): aanbieders uit derde landen zonder verdrag met de EU hebben geen recht op gelijke behandeling; de aanbestedende dienst beslist per geval of toelating en kan inschrijvingen vergelijkend aanpassen. Bron: https://www.nortonrosefulbright.com/en-hk/knowledge/publications/f79ec950/ecj-confirms-public-tenders-restrictions-for-companies-from-third-countries (Qingdao, C-266/22, niet gelezen/geverifieerd). Dit helpt tegen niet-GPA-landen, niet voor VS/UK/Japan/Zwitserland/Canada/Korea e.a. (GPA/vrijhandel; art. 25 Richtlijn 2014/24: gelijke behandeling van gedekte aanbieders boven drempel: controleren). Een knock-out SEAL >= 3 die de VS-aanbieders treft staat dan tegenover GPA-verplichtingen; de uitzondering is de veiligheidsuitzondering, en die vraagt een echte veiligheidsmotivering.
- Kolin zegt ook: algemene nationale regels hierover zijn een zaak van de Unie (exclusieve bevoegdheid); een algemene Nederlandse formule die "automatisch" uitsluit loopt daar risico. De beslissing per tender moet bij de aanbestedende dienst blijven, gemotiveerd.
- IPI (Verordening (EU) 2022/1031: controleren) is een instrument van de Commissie bij grote opdrachten; geen reden voor een inkoper om zelf uit te sluiten.
- Voorstel: de uitvoer zegt expliciet "dit is een indicatie; de aanbestedende dienst blijft verantwoordelijk voor motivering per tender, ook ten aanzien van GPA-partijen", en de drempel waarboven GPA geldt wordt als waarschuwing getoond.

### 11. Ondergrens-domein is geen "wettelijke ondergrens". Ernst: HOOG
- De opdracht zegt: wettelijke minimumeisen blijven ondergrens. De YAML noemt "ondergrens: openbare orde, veiligheid, justitie, opsporing, defensie, basisregistraties" (r.51-53) en geeft zelf toe dat dit "afgeleid van beleid en CADA-voorstel (aanname)" is (r.68). Het label "ondergrens" suggereert een wettelijke vloer. De echte wettelijke vloer (AVG art. 28, 44-49, BIO2, NIS2/Cbw, Wwke, Archiefwet, Rijkscloudbeleid 3 jul 2026, VIR-BI) is geen invoer van de formule; die komt er niet in.
- Bovendien is "veiligheid" te vaag (veiligheidsregio, verkeersveiligheid, voedselveiligheid) en wordt het gevuld met een regex (`politie` zonder woordgrens geeft een treffer op "politieke"; `rijk` in organisatienaam; `regio` boven `gemeente`): kalibratie met zulke regexen produceert vals-positieven (SEAL-3 voor "politiek" tender).
- Voorbeeld "Open kaart politie" -> 3 (YAML r.171): lage impact, openbare gegevens, toch 3. Dit is het schoolvoorbeeld van autonomy washing op sector in plaats van risico.
- Voorstel: (a) twee stappen: stap 0 "wettelijk minimum" (checklist, geen getal, doorverwijzing naar de bron); stap 1 risico-niveau; (b) ondergrens per domein niet automatisch maar als "verhoogde aandacht -> toets door CISO/jurist" met verplichte motivering; (c) verwijder het open-kaart-voorbeeld of laat het "3 tenzij onderbouwd lager" zijn.

---

## C. Trouw aan het framework

### 12. Het framework is voor clouddiensten in één procedure; de formule past het op alles toe. Ernst: HOOG
- fw.txt r.37: "Sovereignty Objectives relevant for the provision of Cloud services requested in this procedure". De doelen gaan over cloudproviders (SOV-3 "cloud...", SOV-8 "cloud services", SOV-7 SOC's). De Commissie moedigt gebruik elders aan, maar het is niet voor andere categorieën uitgewerkt (EC-pagina). NDS/Gartner: SaaS buiten scope en het framework heeft geen status voor lidstaten. PIANOo/VNG-handreiking: scope SaaS/PaaS/IaaS én eigen datacenters, niet expliciet voor andere ICT.
- De kalibratie draait toch op `inh-ict` (inhuur: [1,0,0,2] -> SEAL-2 via G), `ict-pentest`, `ict-gis`, `ict-iot`, `fac-print`, `ict-tenderplatform`, `ict-netwerk` (hardware), `ict-maatwerk`, `ict-web`. "SEAL van een inhuurkracht" bestaat niet; SOV-5 (hardware/firmware), SOV-6 (open standaarden), SOV-8 zijn voor inhuur/advies betekenisloos; bij hardware is SOV-3/4/7 deels betekenisloos.
- Voorstel: tabel "toepasbaarheid" per categorie: cloud (IaaS/PaaS/SaaS, hosting): volledig; maatwerk/standaardsoftware met externe updates/telemetrie: SOV-2/3/5/6/7 deels; hardware/netwerk: alleen SOV-5/6/7 (firmware/updates); inhuur/advies: geen SEAL, wel beveiligings- en geheimhoudingseisen (VOG, geheimhouding, locatie van verwerking, AVG art. 28), advies ook onafhankelijkheid van een leverancier (belangenconflict). De formule dient bij niet-cloud "niet van toepassing" te geven, of een lichtere "afhankelijkheidscheck".

### 13. SEAL is aanbod-niveau, de formule noemt het "vereist niveau van de functie". Ernst: MIDDEN
- SEAL meet hoeveel EU-controle een aanbieder levert. Er bestaat geen kolom "functie -> SEAL". Het onderzoek geeft zelf toe dat geen enkele bron koppelt (Onderbouwing r.3). Dat is eerlijk, maar `vereist_seal` en de woorden "mag eisen" in de challenge suggereren een rechtvaardigingsstatus die een eigen aanname niet heeft. De jury verwacht een "indicatief" label (K x D -> 2/3/4).
- SEAL-0 en SEAL-1 zijn als vereist niveau betekenisloos (0 = "exclusive non-EU control"), en ze staan in de uitvoer (6% van de tenders = SEAL-1). De challenge noemt 2/3/4.
- Voorstel: uitvoer {"geen SEAL-eis (alleen wettelijk)", 2, 3, 4}; bij 4 verplicht "marktwaarschuwing + alternatief".

### 14. SOV-0 en SEAL-namen: klein. Ernst: LAAG
- Eigen lezing van het pdf klopt: SOV-0 één keer genoemd, niet beschreven (fw.txt r.151). SEAL-3 = "Digital Resilience" (r.135) klopt met de YAML. De onderbouwingstekst bevat nog een restant twijfel over "technologische soevereiniteit"; pdf geeft die twijfel op. Geen actie behalve de twijfelzin schrappen.
- SOV-5 gaat niet alleen over hardware maar ook software-herkomst, updates, firmware en zicht op onderleveranciers (fw.txt r.215-225); `SOV-5: herkomst hardware` (YAML r.83) is een versmalling; voor SaaS/maatwerk juist het kernrisico.

---

## D. Conceptueel: uitval is niet gelijk aan soevereiniteit

### 15. Beschikbaarheid (BIV-B) als hoofdfactor vervangt twee andere risicodimensies. Ernst: HOOG
- Soevereiniteitsrisico = buitenlandse zeggenschap over data, dienst en leverancier: (i) toegang afdwingen (CLOUD Act: vertrouwelijkheid), (ii) dienst stilleggen (kill switch/sancties: beschikbaarheid), (iii) manipuleren/onttrekken van updates (integriteit), (iv) afhankelijkheid/overname (continuïteit). De formule dekt (ii) via U en (i) grof via G (5 klassen). (iii) en (iv) ontbreken, behalve via C.
- Een functie met lage uitvalimpact kan zeer hoge gevoeligheid hebben (G dekt dat) of juist een beperkt soevereiniteitsprobleem bij hoge uitval (een lokaal stroomstoringsprobleem is geen kill switch). Wat telt is de kans dat een buitenlandse partij ingrijpt: een factor die van de organisatie en taak afhangt (internationale strafrechtspraak, sanctie-gevoelig, inlichtingen), niet van uitvaltijd. ICC/Microsoft is dat voorbeeld, en dat feitencomplex is bovendien betwist (Onderbouwing r.42).
- Bron: eigen redenering; fw.txt SOV-1, SOV-2 factoren.
- Voorstel: drie assen in plaats van één: K (kritikaliteit: uitval), D (vertrouwelijkheid/aggregatie), E (blootstelling aan buitenlandse druk: heeft de organisatie taken/relaties waarop een derde land druk kan zetten? ja/nee), plus eigen contractdimensie als eis. Combineer in een tabel, niet in een mediaan.

### 16. Ontbrekende factoren. Ernst: MIDDEN
- Dienstmodel (SaaS/IaaS/on-prem: waar klant versleuteling en exit kan afdwingen); omvang van gegevens (aggregatie: G=2 bij 17 miljoen inwoners is niet G=2 bij 200 personen); AI-gebruik (SOV-3 AI-deel; `ict-ai` krijgt [1,1,0,2]); concentratierisico over de portfolio (zelfde leverancier voor tien functies: per tender niet zichtbaar); versleuteling door klant (mitigatie die D verlaagt); de bestaande afdwingbare mitigaties (kms met klantbeheerde sleutel, EU-operator). Geen enkele mitigatie verlaagt in de formule het niveau behalve uitwijk.
- G 4 (staatsgeheim) -> SEAL-4: staatsgeheim mag niet in commerciële cloud (eigen rijksregels); een SEAL-niveau is daar het verkeerde instrument. De uitkomst "SEAL-4" suggereert dat het kan.
- Voorstel: invoer "versleuteling met klantsleutel + EU-sleutelbeheer" als verlager van SOV-2/3 (maximaal -1) met bewijs; D4 buiten SEAL-route ("niet in SEAL-aanbesteding, ga naar BBN/ISR-route").

---

## E. Jury: waar valt de formule in drie minuten om

### 17. "Dit is niet K x D." Ernst: HOOG
- De challenge noemt K1-K4 x D1-D4 (of ATLAS A/B/C -> SEAL-2/3/4). De formule heeft zes ingangen, 0-4-schalen (vijf klassen), mediaan, aftrek, `min(3, ...)`-regels en acht doelen. Geen tabel; niet te controleren door een inkoper met een kolom en een rij. Het ontbreken van de brug K x D -> getal is het eerste wat een jurylid ziet.
- Voorstel (eigen, te valideren): eerst K (1-4) uit twee vragen (taak, aanvaardbare uitvalduur) en D (1-4); dan tabel met basisniveau; uitzonderingen als aparte, kleine kolom. Schets (SEAL-niveau; "-" = geen SEAL-eis, alleen wettelijk): D1 openbaar: K1 -, K2 -, K3 2, K4 3. D2 intern/gewoon pers.: K1 2, K2 2, K3 3, K4 3. D3 bijzonder/bedrijfsvertrouwelijk: K1 2, K2 3, K3 3, K4 4*. D4 staatsgeheim/gerubriceerd: buiten SEAL-route. 4* = alleen met marktcheck. Deze getallen zijn mijn voorstel, geen bronwaarde.

### 18. Autonomy washing: waar zit het? Ernst: HOOG
- Per constructie: (a) ondergrens op domein, (b) standaardwaarden per tendersoort (G=2 voor bijna alles) die SEAL-2 geven aan nagenoeg elke ICT-tender, ook bij U=0..1: `max(U,G)` -> 2. Dat is de EC-vloer die de formule zegt niet over te nemen (YAML r.71): de belofte "lage uitvalimpact mag laag niveau" klopt alleen als G<=1, dus bij hooguit 7% van de tenders (6% SEAL-1 + 0), (c) 73% SEAL-2 en 19,5% SEAL-3 op eigen defaults; (d) signaalwoorden zoals `hoge beschikbaarheid`, `24/7`, `bedrijfskritisch` zetten tijd_min 3 uit de tendertekst zelf: aanbestedende diensten schrijven dat standaard op -> inflatie; (e) `rijk`/`ministerie` -> bereik 4 voor alle Rijkstenders ongeacht functie ("Rijksbrede lunch-app" lukt alleen omdat taak 1 en tijd 1 de mediaan laag houden).
- Rem op overvragen (YAML r.91) beperkt alleen de stap 3 -> 4. De steile stap 2 -> 3 (EU-only) heeft geen rem, terwijl daar de marktgrens ligt.
- Onderschatting: DV-gegevens 3 (lager dan Rijk 4), uitwijk haalt een meldkamer van 4 naar 3 (een handmatige uitwijk voor meldkamers is zelden beproefd op landelijke schaal), aggregatie en AI ontbreken, contract=0 in kalibratie.
- Voorstel: rem op elke stap >= 3: verplichte motivering + marktconsultatie + "SEAL-X alleen op doelen waar het risico zit" (vector). Verplichte controle: percentage tenders per niveau mag niet worden gebruikt als validatie (de verdeling volgt uit eigen defaults).

### 19. Kalibratie bewijst niets en roept zelf tegenstrijdigheid op. Ernst: MIDDEN
- 7.815 tenders gescoord met per-tendersoort-standaardwaarden: de verdeling is een functie van die tabel. "Plausibel" is geen bewijs; vergelijking met "eerdere eigen inschatting" is circulair. Geen enkel TenderNed-stuk noemt SEAL (0 van 75.758), dus er is niets om tegen te toetsen.
- 34 van 56 vei-crisis op 4: kamers 112/meldkamer zijn vitaal (NCTV B), maar het gegeven dat een crisis-tender (bijv. alarmering-software) 4 krijgt is een gevolg van regex `meldkamer` en `tijd_min 4`.
- Voorstel: valideer met 20-30 echte voorbeelden door een inkoper en een jurist (blind), rapporteer overeenstemming; toon de verdeling met ± band bij elke aanname (C=1, G±1).

### 20. "Geen taalmodel beslist" is waar voor `bereken.py`, maar de invoer is door een taalmodel afgeleid. Ernst: MIDDEN
- De signaalwoorden en standaardwaarden zijn door AI opgesteld (YAML r.3). De formule is deterministisch, maar de invoerclassificatie in de kalibratie wordt niet door een mens gezet. In de productie-app moet de inkoper elke invoer zelf en met motivering invullen; anders beslist feitelijk de tabel.
- Voorstel: in de tool: elke invoer verplicht door mens, met bewijsveld; tabel met standaardwaarden alleen als suggestie, nooit voorgevuld; log van invoer en versie (YAML `versie: 1`).

---

## Zes zwaarste punten (volgorde)
1 (scalar vs vector), 6 (SEAL 3/4 = EU-only knock-out zonder rechtvaardiging), 7 (SOV-1 is ondernemerskenmerk), 8 (alleen knock-out, geen Score/gunning), 12 (framework = cloud, niet inhuur/hardware), 17/18 (geen K x D; autonomy washing via defaults/ondergrens).

## Bronnen (11 acties; gebruik met voorbehoud)
- ACM handreiking digitale autonomie: https://www.acm.nl/system/files/documents/handreiking-digitale-autonomie.pdf
- Dirk Zwager, aanbestedingsrecht en soevereiniteit (DYKA): https://www.dirkzwager.nl/kennis/artikelen/staat-het-aanbestedingsrecht-in-de-weg-aan-soevereine-ict-of-data-soevereiniteit
- Norton Rose Fulbright, Kolin: https://www.nortonrosefulbright.com/en-hk/knowledge/publications/f79ec950/ecj-confirms-public-tenders-restrictions-for-companies-from-third-countries
- Tweede Kamer 2026D34381 (Gartner NDS): https://www.tweedekamer.nl/downloads/document?id=2026D34381
- PIANOo, Handreiking Eisen aan gemeentelijke cloudvoorzieningen (jul 2026): https://www.pianoo.nl/sites/default/files/media/documents/2026-07/handreiking-eisen-aan-gemeentelijke-cloudvoorzieningen-juli2026.pdf (S1-S4 los van BBN, geen matrix, soevereiniteit zowel als eis als EMVI3)
- EC, Sovereign cloud framework explained: https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en (moedigt gebruik aan, SEAL-2/3/4 drempels, 48 criteria; scope niet gespecificeerd)
- Niet bereikt: Commissie van Aanbestedingsexperts-adviezen zelf, Gids Proportionaliteit, Qingdao-arrest, IPI-tekst, artikel 25 en artikelnummers Aw: alles gemarkeerd "controleren".
- Gezocht maar niet gelezen: DYKA (Taylor Wessing), CMS-artikel derde landen.
