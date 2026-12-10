# Review SEAL-formule v2 (seal-formule.yaml + bereken.py)

> **Historisch.** Stand 9 december 2026. Paden en aantallen horen bij de toenmalige doorrekening van formule v2.

Reviewer: inkoopadviseur ICT / CISO-invalshoek. Alles hieronder is met scripts in `/home/claude/work/kritiek2/` gerekend (s1_25.py, s2_enum.py, s3_analyse.py, s4_more.py, s5_voorstellen.py, s6_sanne.py, variant.py; keuzes25.md = vooraf vastgelegde invoer). Het domein is volledig doorgerekend: 200.000 invoercombinaties (5 x 5 x 5 x 2 x 5 x 2 x 2 x 2 x 5 x 4 scopes). Alle 14 voorbeelden in de YAML slagen met bereken.py. Wat ik niet kon toetsen: de externe feiten (EC Cloud III, NDS/Gartner, NCTV, juridische artikelen). Geen juridisch oordeel.

## 0. Kern in vijf regels
1. Vorm van de uitkomst is nu goed (vector + vorm). Het scalair is demoot tot label, 0 interne tegenspraken over het hoofdniveau (`eerlijk`-regel klopt in 200.000/200.000).
2. De vorm-regel (eis/gunning) is niet-ordinaal en onderbouwd met niets: SOV-1 op niveau 3 is gunning, SOV-2 op niveau 1 is eis; gunning heeft geen mechaniek (gewichten ongebruikt, voldoet() negeert het).
3. De klif is niet weg maar verplaatst: de contractklif is opgelost, maar de ondergrens-schakelaar geeft 2.578 sprongen van 2 niveaus in het hoofdniveau (alle andere sprongen: 0).
4. v2 argumenteert op twee plekken tegenovergesteld: "SEAL-4 niet overgenomen voor Dep.V want niemand haalt het" maar U=4 geeft toch een eis 4 op vier doelen; en "SEAL-2-vloer niet overgenomen" terwijl G>=2 die vloer feitelijk invoert.
5. Op de 25 systemen 24/25, maar de 25 zijn geen onafhankelijke toets (zie 2.1).

## 1. Afloop van de kritiekpunten

Telling over 45 punten (jurist/jury 20, CISO 25; CISO #26 is een voorstel, niet meegeteld): **opgelost 8, deels 21, niet 14, bewust niet 2.**

### 1a. Jurist + jury (20)
| # | punt | status | toelichting |
|---|---|---|---|
| 1 | scalar vs vector, toets per doel | opgelost | per_doel + vorm; toets per doel. Rest: sleutel `vereist_seal` in code = hoofdniveau (zelfde naam, andere betekenis); marktwaarschuwing hangt aan het label |
| 2 | acht doelen decoratie (= max) | bewust niet | YAML `eerlijk` zegt het zelf; geverifieerd: hoofd = max(U,G,og,wm,U+K) in 200.000/200.000 |
| 3 | dubbeltelling taak/bereik/tijd/uitwijk | niet | taak 4 bevat nog "voorziening waar andere overheden van afhangen" (= bereik 3); uitwijk nog steeds -1 op tijd |
| 4 | contract beloont slecht ontwerp; kalibratie contract=0 | deels | klif weg, concentratie erbij; maar nog steeds niveauverhoging i.p.v. exit-eis, en `per_tendersoort` heeft nog geen contractkolom |
| 5 | inconsistent met Gartner/NDS | bewust niet | `open_keuze` noemt Dep.V op 3. Eerlijk vermeld, maar de motivering is zelf tegenstrijdig (zie 2.5) |
| 6 | SEAL 3/4 knock-out = EU-only | deels | motivering+marktverkenning bij hoofd>=3, marktwaarschuwing bij 4. Geen GPA/art. 25-waarschuwing, geen per-doel-rechtvaardiging, motivering hangt aan het label |
| 7 | SOV-1 is ondernemerskenmerk | deels | gunning behalve U=4; bij U=4 is SOV-1 weer een knock-out (4 op eigendom/financiering/banen) |
| 8 | alleen knock-out, geen Score | deels | `vorm` + `gewichten_score` bestaan, maar gewichten worden nergens gebruikt; SOV-2/7 blijven zwaarste eis terwijl het framework ze laag weegt |
| 9 | toetsbaarheid: vragenblok/bewijslijst | niet | niet in YAML of code |
| 10 | derde landen, Kolin, GPA | niet | alleen de algemene disclaimer in de kop |
| 11 | ondergrens is geen wettelijke ondergrens | deels | `wettelijk_minimum` apart + ondergrens pas bij U>=2/G>=2 + woordgrenzen. Label "ondergrens" en "veiligheid" blijven vaag; geen stap-0-checklist |
| 12 | framework = cloud, niet alles | opgelost | scope-tabel + stap 0. Kwaliteit van de tabel: zie 4.2 |
| 13 | SEAL = aanbodniveau; SEAL-0/1 betekenisloos als eis | deels | `eigen_aanname` benoemd; maar SEAL-1 komt 44.480x voor als "eis" (zie 2.4) |
| 14 | SOV-5 niet alleen hardware | niet | YAML-commentaar bij SOV-5 nog "herkomst hardware" |
| 15 | uitval is niet soevereiniteit (geen E-as) | niet | geen blootstelling/integriteitsas |
| 16 | ontbrekende factoren | deels | concentratie toegevoegd; aggregatie, AI, klantsleutel-mitigatie, staatsgeheim-route ontbreken (G=4 geeft SEAL-4 "suggestie") |
| 17 | geen K x D tabel | niet | nog 9 invoeren |
| 18 | autonomy washing | deels | motivering bij >=3, rem op 4, ondergrens beperkt. Maar SEAL-2-vloer via G>=2 (zie 2.5) en 24/7-signaal uit beschrijving blijven |
| 19 | kalibratie bewijst niets | niet | kalibratie-tabel onveranderd, geen blinde validatie |
| 20 | invoer door taalmodel | deels | invulregel (uitleg + onafhankelijk scoren + consensus); geen bewijsveld/log in code, standaardwaarden blijven aanwezig |

Subtotaal: opgelost 2, deels 9, niet 7, bewust 2.

### 1b. CISO-rekenwerk (25)
| # | punt | status | toelichting |
|---|---|---|---|
| 1 | vereist_seal = vermomd max, vector is product | opgelost | zie J1 |
| 2 | mediaan: ernst overstemd | deels | taak is plafond (nu zonder meer geverifieerd: alleen omlaag, 30/125 triples). Incoherente invoer (taak 4 + bereik 0) wordt niet gesignaleerd |
| 3 | alternatieven voor mediaan (25 systemen) | opgelost | aanbeveling overgenomen |
| 4 | contractklif | opgelost | contract/concentratie nu bij elke U; 0 sprongen van 2 via K (maar zie ondergrens) |
| 5 | dataschaal | deels | BSN=2 overgenomen; Dep.V=3 bewust; G=2 als verdoken vloer niet benoemd |
| 6 | factoren zonder effect | niet | informatief; geen wijziging (zie 2.3: nog erger) |
| 7 | uitwijk goedkope hefboom | deels | "zonder deze leverancier" en "12 maanden geoefend" toegevoegd; nog binair, geen toetser, verlaagt nog SOV-2/3/7 |
| 8 | gevoeligheid 93% | niet | v2 niet robuuster, zoals CISO zelf zei |
| 9 | manipulatieroutes | deels | ondergrens-gating, woordgrenzen; geen register-eis/steekproef, geen perceelsplitsing-regel |
| 10 | overlap taak/bereik | niet | definities ongewijzigd |
| 11 | tijdbanden vs NCTV | deels | banden herschreven (<=4u, <=1d, <=3d, <=1w), maar 7 NCTV-banden worden 5 terwijl YAML "volgen" zegt |
| 12 | uitwijk -1 te grof | deels | zie 7 |
| 13 | koppeling factor-doel | deels | scope erbij; SOV-5 "hardware" blijft; SOV-1 krijgt geen K; SOV-8 niet expliciet in `eigen_aanname` |
| 14 | integriteit/privilege | niet | |
| 15 | concentratie | opgelost | `concentratie` + K. Beperking: alleen binnen dit contract |
| 16 | kalibratie = opzoektabel | niet | |
| 17 | SEAL-4 rijen onzin | deels | scope + woordgrenzen helpen; tabel zelf niet gevalideerd |
| 18 | SEAL-3 steekproef fout | deels | idem |
| 19 | substringtreffers | deels | `\b` overal, titel-only; 24/7 en staatsgeheim blijven "beide" |
| 20 | bereik uit organisatienaam | opgelost | exacte kolomwaarde |
| 21 | niet-cloud tendersoorten | opgelost | scope `geen`; wel per soort, niet per tender (ict-netwerk blijft `beheer` ook bij hardwarelevering) |
| 22 | contract=0 in kalibratie | niet | |
| 23 | duplicaten | niet | betreft de data, niet de formule |
| 24 | markt/SEAL-4 zonder route | deels | waarschuwing, maar "verandert het niveau niet" en geen alternatieve route |
| 25 | kleine inconsistenties | deels | `reden`/`redenen` opgelost; ondergrens nog 0/3; SOV-8-keuze niet in `eigen_aanname` |

Subtotaal: opgelost 6, deels 12, niet 7, bewust 0.

## 2. Doorrekening

### 2.1 De 25 systemen (invoer vooraf vastgelegd in keuzes25.md)
Regels: scope cloud tenzij leverancier niet host (SCADA, Maeslant = software; SOC, wifi = beheer); invoer t/b/ti/o uit tabel25; gegevens volgens de v2-schaal (belastingen BSN-alleen = 2, niet 3); verwacht = CISO-kolom.

**Treffers 24/25.** Mis: *Politie opsporingsdossiers* (verwacht 4, v2 3): taak 3, bereik 4, tijd 2, G=3 (strafrechtelijk, Dep.V = 3), ondergrens 3. Het is ontwerp (open_keuze), maar niet fout te noemen alleen via `wettelijk_minimum: 4` met vindplaats te omzeilen.
Gevoeligheid: met de oorspronkelijke tabel25-gegevensschaal (belastingen G=3) is het 23/25 (belastingen 3 i.p.v. 2). Dat is dezelfde twee treffers die de CISO "dataschaalcorrectie" noemde: v2 heeft de ene correctie overgenomen (BSN=2), de andere niet (Dep.V=4).
Alles-cloud (scope genegeerd): 24/25. Scope verandert hier dus alleen de vector, niet het hoofdniveau.

Vectoren (SOV-1..8; - = n.v.t.):
DigiD/BRP/112: 4,4,3,4,3,3,4,0 | Zaaksysteem, M365, DMS, belastingen: 2,2,2,2,1,1,2,0 | Burgerzaken/IAM/GGD/P-Direkt: 3,3,(2-3),3,2,2,3,0 | Parkeer-app: 1,2,2,1,0,0,2,0 | Website/open data: 1,1,0,1,0,0,1,0 | SCADA (software): 3,3,-,3,2,2,-,- | SOC (beheer): -,3,2,3,-,-,3,- | Maeslant (software): 4,4,-,4,3,3,-,- | Defensie: 3,4,4,3,2,2,4,0 | Wifi: -,0,0,0,-,-,0,-.

**Waarom 24/25 weinig zegt:** (i) de 25 zijn door dezelfde kring opgesteld die het plafond-idee voorstelde; (ii) HR/salaris, back-up en P-Direkt komen op 3 uitsluitend omdat G=3 is ingevuld, niet door de impactformule (U=1-2); (iii) n=25, een treffer is 4 procentpunt.

### 2.2 Alle invoercombinaties (200.000)
- **Sprongen van 2 niveaus (hoofdniveau, 1 stap in 1 factor of 1 schakelaar): 2.578 stuks, alle via de ondergrens** (gegevens 1.264, taak 720, bereik 270, tijd 216, uitwijk 108). Zonder ondergrens: 0. Voorbeeld: taak 2, bereik 0, tijd 1, ondergrens 3: tijd 1->2 geeft 1 -> 3. Contract/concentratie: 0 sprongen. Per doel (niet alleen hoofd) geeft de ondergrens-schakelaar zelf 5.776 sprongen van 2-3 (SOV-3 van 1 naar 3 enz.).
- **Niet-monotoon: 0** voor taak, bereik, tijd, gegevens, contract, concentratie, ondergrens, wettelijk_minimum (zowel niveau als eis->geen eis). Uitwijk daalt alleen, zoals bedoeld.
- **Invoer zonder effect:** een andere waarde van de factor verandert vector+vorm niet in: uitwijk 87,3%, tijd 79,3%, bereik 72,5%, ondergrens 71,4%, gegevens 66,1%, contract en concentratie 65,4% (en zijn onderling verwisselbaar: dezelfde K), taak 38,9%, wettelijk_minimum 34,6%. Gegevens heeft in scope `software` nooit effect (100%): wie "staatsgeheim" invult bij software krijgt zonder waarschuwing hetzelfde profiel. Uitwijk werkt precies dan wanneer tijd > bereik en taak >= tijd (bewezen over alle 125 x 2), in 16% van de cloud-combinaties.
- **SEAL-2-vloer:** in scope cloud/beheer is bij G>=2 het hoofdniveau altijd >=2, ook bij U=0 (alle combinaties met G>=2 in scope cloud/beheer, ook zonder ondergrens/wm/K). De YAML-regel "Vloer SEAL-2 voor alles (EC) niet overgenomen" is daarmee voor alles met persoonsgegevens (de default G=2 van bijna elke ICT-soort) onwaar.
- **Vorm vreemd:**
  - Niveau en vorm lopen niet gelijk op: SOV-1 is gunning op niveau 1-3 en eis op 4; SOV-5/6 gunning op 1 en eis op 2-3; SOV-2/3/4/7 zijn eis al op niveau 1. Dus SEAL-1 als knock-out op SOV-2 maar SEAL-3 als streefwaarde op SOV-1.
  - SEAL-1 als eis: 44.480 voorkomens. SEAL-1 = "EU-recht formeel van toepassing"; het schuift alleen SEAL-0 aanbieders af.
  - SOV-8 is "gunning" op niveau 0 (code: SOV-8-test voor de niveau-0-test), terwijl de YAML zegt "niveau 0 = geen eis".
  - Eén vinkje verandert de vorm: uitwijk zet SOV-1 van eis naar gunning (1.600x) en haalt eis helemaal weg op SOV-2 (224x), SOV-3 (96x), SOV-4 (96x), SOV-7 (64x); contract/concentratie zet SOV-6 van gunning naar eis (6.200x) en SOV-4 van "geen eis" naar eis (1.488x).
  - Gunning heeft geen werking: `gewichten_score` staat in de uitvoer maar wordt nergens berekend; `voldoet()` kijkt alleen naar eis. Aanbieder met SEAL-3 overal behalve SOV-1=0 voldoet op burgerzaken.
- **Hoofdniveau-claim in YAML klopt:** `eerlijk` en `rem_op_overvragen` (4 alleen bij U=4, G=4, wm=4) zijn waar in alle 200.000.
- **Code vs YAML:** (a) `wettelijk_minimum` komt alleen op SOV-2/3/4/7; YAML zegt "de formule mag er nooit onder komen": met wm=4 is SOV-5 = 0 en SOV-1 = 1. (b) wm bij scope `geen` wordt stil genegeerd (hoofd None, `voldoet({})` = True). (c) marktwaarschuwing in code ook bij hoofd 3, met "meerdere EU-aanbieders"; YAML: alleen bij 4, bron zegt "drie partijen". (d) `voldoet()` valideert niets: SEAL 7 of -5 wordt geaccepteerd. (e) de 14 voorbeelden testen alleen hoofdniveau; het eigenlijke product (vector en vorm) heeft geen test.

### 2.3 voldoet() met het EC-profiel (SEAL-3 op alle doelen)
| systeem | eis-vector | EC-profiel |
|---|---|---|
| DigiD | 4 op SOV-1,2,4,7; 3 op 3,5,6 | **geweigerd** (tekort op 1,2,4,7) |
| BRP-brongegevens | idem | geweigerd |
| Defensie Stg (G4) | 4 op SOV-2,3,7 | geweigerd |
| Burgerzaken (U3, ondergrens 3) | 3 op 2,3,4,7; 2 op 5,6 | toegelaten |
| Zaaksysteem (met en zonder contract) | 2 (3 op SOV-4 bij contract) | toegelaten |
| Politie opsporing | 3 op 2,3,4,7 | toegelaten |

Weigeren bij DigiD is consistent met de vector, maar de uitkomst is dat de enige bekende aanbiedersklasse uit EC Cloud III (drie partijen op SEAL-3) niet kan inschrijven op een vitaal proces; de YAML meldt het en doet er niets mee. Toelaten bij burgerzaken en zaaksysteem is rekenkundig terecht; of het inhoudelijk terecht is hangt af van de invoer (G=2 voor burgerzaken is laag voor een BRP-bronhouder; ondergrens 3 vangt het op).

## 3. Drie rollen

### (a) Sanne, 5 minuten
Eenduidigheid per schaal; getest met +-1 op de 25 systemen (hoofdniveau verandert): taak 15/25, gegevens 15/25, concentratie 8/25, tijd 5/25, uitwijk 4/25, bereik 2/25. Wie samen taak/tijd/gegevens +-1 mag kiezen, geeft in 17 van 25 systemen een bandbreedte van 2 niveaus (bijv. SOC, IAM, burgerzaken 2-4; M365 1-3).
1. **Taak 2 vs 3 vs 4 niet te scheiden.** "merkbaar verstoord" (2) en "wettelijke taak ligt stil" (3) overlappen (zaaksysteem, paspoortbalie: beide). Taak 4 bevat "voorziening waar andere overheden van afhangen", dat is een bereik-eigenschap. Twee inkopers scoren zaaksysteem 2 vs 3; U = min(taak, .) maakt taak de enige hefboom, dus 15/25 systemen zijn taak-gevoelig.
2. **Gegevens 2 vs 3 en tijd met/zonder uitwijk.** HR/salaris: "gewoon + BSN" (2) of "verzuim/gezondheid" (3): Sanne A scoort U1/G2 = 2, Sanne B G3 = 3. Bij tijd staat niet of de aanvaardbare duur met of zonder bestaande uitwijk wordt gescoord; wie de uitwijk al in tijd verwerkt en daarna uitwijk=1 aanvinkt, telt twee keer (IAM: 3 -> 2 als beide meetellen).
3. **Concentratie en scope.** "Meerdere functies onder dit contract" (alleen dit contract? M365+Entra+back-up zijn drie contracten) en beheer/software/cloud voor OT met leveranciersbeheer op afstand: SCADA als software of beheer geeft andere eisen (SOV-5/6 versus SOV-3/7) bij gelijk hoofdniveau. Ondergrens "veiligheid" is niet af te bakenen (camera, handhaving, veiligheidsregio).

### (b) Amerikaanse hyperscaler-jurist
1. **Eis aan de ondernemer, niet aan de prestatie, en zonder maatstaf.** SOV-1 is bij U=4 een knock-out op eigendom/financiering/banen (art. 67 lid 3 / art. 58 Richtlijn 2014/24: controleren). SEAL-niveaus zijn volgens het framework zelf holistisch ("material weaknesses lower the level"); er is geen vragenlijst of bewijslijst in het voorstel. Een minimumeis zonder toetsbare meetlat is niet transparant.
2. **Niveau 3-4 = feitelijk EU-only, onderbouwd door een eigen formule zonder externe bron.** YAML onderbouwing zelf: "Geen enkele openbare bron koppelt uitvalimpact ... aan een SEAL-niveau". Geen mitigatie telt (klantsleutels, EU-operator, ringfenced entiteit), terwijl dat het mildere middel is. Voor G=2 (gewone persoonsgegevens) geeft v2 al een SEAL-2-eis op SOV-2/3/4/7, terwijl voor die gegevens een Commissie-adequaatheidsbesluit en AVG-hoofdstuk V bestaan: de formule legt strenger op dan het recht en noemt dat niet (juridisch punt, controleren).
3. **Willekeur bij het inkoperniveau.** Een vinkje (uitwijk, ondergrens, contract) wijzigt eis in gunning of 2 in 3; de inkoper bepaalt de invoer, de formule rechtvaardigt achteraf. Geen GPA/art. 25-toets, geen Kolin-onderscheid, geen markttoets bij niveau 2.

### (c) Kleine EU-cloudaanbieder
1. **SOV-5/6 als eis vanaf 2.** Het hoogstgewogen framework-doel (SOV-5: 20%) wordt knock-out vanaf niveau 2 (11 van mijn 25 systemen). Sub-supplier audit rights (Dell, Intel, Nvidia) heeft een kleine aanbieder niet; grote EU-spelers wel. De vorm-regel bevoordeelt schaal: de gunning-uitzondering geldt juist alleen bij de lage niveaus.
2. **SOV-1 als eis bij U=4 en K-verhoging.** Eigenaar/financiering (VC met niet-EU-investeerders, change-of-control) is een ondernemingskenmerk dat een scale-up niet kan oplossen. Concentratie en contract verhogen SOV-4/6; een regionale aanbieder die 20 gemeenten hosting biedt triggert `concentratie` bij elke klant.
3. **Bewijslast zonder rubric en gunning zonder regels.** Zes tot zeven doelen met bewijs per tender; de streefwaarde bij gunning heeft geen puntenregel, dus een aanbieder weet niet wat 0, 1 of 3 punten oplevert. Bij U=4 is het resultaat een eis die alleen een combinatie van partijen haalt, zonder consortiumregeling.

## 4. De regel U en de scope-tabel

### 4.1 U in één zin en een eenvoudiger vorm
Eén zin voor de huidige regel: "De uitvalimpact is de middelste van taak, bereik en (door uitwijk verkorte) tijd, maar nooit hoger dan de taak." Dat is uit te leggen.
**Gelijkwaardige eenvoudiger vorm (bewezen):** `U = min(taak, max(bereik, tijd - uitwijk))`.
- Controle: 0 afwijkingen over alle 5 x 5 x 5 x 2 = 250 combinaties (ook zonder de `max(0, ...)`, want bereik >= 0).
- Bewijs: mediaan(a,b,c) = min(max(a,b), max(a,c), max(b,c)); min(a, mediaan) = min(a, max(a,b), max(a,c), max(b,c)) = min(a, max(b,c)), omdat max(a,b) >= a en max(a,c) >= a.
- Zin: "De taak bepaalt het plafond; daaronder telt het grootste van het aantal getroffenen en de tijdsdruk." Dit is beter uit te leggen en laat zien wat de mediaan verborg: bereik en tijd zijn onderling vervangbaar (OF), en in de kalibratie is bereik voor alle Rijkstenders 4, dus daar is U = taak. Het "mediaan is robuust tegen een uitschieter"-argument uit v1 geldt dus niet meer; de enige uitschieter waartegen het beschermt is een te hoge taak.
- Verschil met pure mediaan: 30 van 125 triples, alleen omlaag.

### 4.2 Scope-tabel tegen de bijdragende factoren (framework par. 4)
| scope | doelen v2 | verdedigbaar? |
|---|---|---|
| cloud | 1-8 | ja (SOV-8 op 0 is een beleidskeuze, staat niet expliciet in `eigen_aanname`) |
| beheer | 2,3,4,7 | **SOV-1 ontbreekt ten onrechte**: factor "continuiteit bij verzoek te staken of als leveranciersondersteuning wordt ingetrokken" en "change of control" gaan over de beheerder zelf; het is de kill-switch van een managed service. SOV-5 (updates/herkomst van beheertooling) is arguable. |
| software | 1,2,4,5,6 | **SOV-7 ontbreekt ten onrechte**: "maintenance autonomy: security patches onafhankelijk van niet-EU-leveranciers" en onafhankelijke audits zijn precies het risico van zelf gedraaide software. SOV-3 (telemetrie, AI-functies) weggelaten zonder motivering; en `G=0` negeert telemetrie/licentieserver/ondersteuning op afstand. |
| geen | - | verdedigbaar als framework-scope, maar SOV-5's eerste twee factoren zijn juist hardware/firmware; losse hardware valt dus uit het enige doel dat erop past. De waarschuwing "gebruik BIO/GIBIT" staat alleen in de code. |
Daarnaast is de scope per tendersoort vast (`ict-netwerk` = beheer, ook voor hardwarelevering), niet per tender.

## 5. Wijzigingsvoorstellen (gerangschikt)

Effect op de 25 = berekend met `variant.py` (basis: 24/25, 116 eis-doelen).

**1. SEAL-4 als eis begrenzen (tegenspraak weghalen).** In `formule.vorm` toevoegen:
> `eis_plafond: "een eis (vorm 'eis') wordt gesteld op min(niveau, 3), tenzij wettelijk_minimum == 4 of G == 4; het berekende niveau 4 blijft de streefwaarde (gunning)"`
en in `open_keuze` de regel over Dep.V ongewijzigd laten (nu consistent).
Effect: berekend hoofdniveau 24/25 ongewijzigd; eis-niveau van DigiD, BRP, 112, Maeslant gaat 4 -> 3 (Defensie blijft 4). Gemeten op het eis-niveau 20/25 (de CISO verwachtte 4 op vijf systemen). EC-profiel voldoet dan ook bij DigiD. Het is een beleidskeuze: kies dit of schrap het argument "niemand haalt SEAL-4" uit open_keuze; niet beide laten staan.

**2. Ordinale vorm-regel.** Vervang `vorm.regel` door:
> `"SOV-2, SOV-3, SOV-4, SOV-7: eis vanaf niveau 2, gunning op niveau 1. SOV-1, SOV-5, SOV-6, SOV-8: altijd gunning. Niveau 0 is overal geen eis (ook SOV-8)."`
Effect: eis-doelen 116 -> 77; vector en hoofdniveau ongewijzigd (24/25); de eisen wijzigen bij 17 systemen (SOV-1/5/6-knock-outs en SEAL-1-eisen verdwijnen). Voorwaarde: schrijf een puntenregel voor gunning (niveau/4 x gewicht) en laat `voldoet()` de score berekenen.

**3. Ondergrens zonder klif.** Vervang in `vloeren`:
> `"minstens ondergrens als (U >= 2 of G >= 2)"` -> `"minstens min(ondergrens, max(U, G) + 1) als ondergrens > 0"`
Effect: 2.578 hoofd-sprongen van 2 niveaus -> 0 (cloud: 924 -> 0; per doel 2.112 -> 0). 25: 24/25 ongewijzigd (alle ondergrens-systemen zitten al op >= 3). Voorbeeld "Open kaart politie" wordt 2 (nu 1); herschrijf dat voorbeeld of accepteer. Combineer met voorstel 2 zodat SEAL-1 nooit een eis is.

**4. Schaaldefinities eenduidig.** Nieuwe tekst:
> taak 2: "inwoners, bedrijven of medewerkers merken verstoring; de wettelijke taak gaat met omwegen door" / taak 3: "een wettelijke of primaire taak kan ook met omwegen niet worden uitgevoerd" / taak 4: "uitval bedreigt leven of openbare orde, of is een vitaal proces volgens NCTV" (zin over 'andere overheden' schrappen; die staat bij bereik 3) / tijd: "aanvaardbare uitvalduur uit de BIA (MTPD), gescoord zonder uitwijk" / gegevens 3: "elke bijzondere categorie (AVG art. 9/10), ook verzuim- of gezondheidsgegevens in HR; BSN zonder bijzondere categorie is 2" / concentratie: "dezelfde leverancier voor meerdere functies, ook onder verschillende contracten".
Effect: geen getalswijziging (invoer), wel minder variatie: taak en gegevens veroorzaken nu elk 15/25 hoofdniveau-verschillen bij +-1.

**5. Scope-tabel corrigeren.** `beheer.doelen: [SOV-1, SOV-2, SOV-3, SOV-4, SOV-7]`, `software.doelen: [SOV-1, SOV-2, SOV-4, SOV-5, SOV-6, SOV-7]`, en een regel: "software met ondersteuning of updates op afstand = beheer; gegevens tellen dan mee".
Effect: 25: SOC +SOV-1 (3), SCADA en Maeslant +SOV-7 (3 en 4, eis); hoofdniveau 24/25 ongewijzigd; eis-doelen 116 -> 118.

**6. Uitwijk alleen op continuiteit.** In `formule.per_doel`: `U_vertrouwelijk = min(taak, max(bereik, tijd))` gebruiken in SOV-2, SOV-3, SOV-7; `U` (met uitwijk) alleen in SOV-1, 4, 5, 6. Voeg toe: "uitwijk telt alleen met oefenrapport <= 12 maanden, getoetst door een tweede partij".
Effect: 25: geen (alle uitwijk 0). Voorbeeld "Meldkamer met beproefde uitwijk" wordt 4 (nu 3); een oefening verlaagt niet de blootstelling aan buitenlandse toegangsdwang.

**7. U-regel vereenvoudigen.** `formule.U: "min(taak, max(bereik, tijd - uitwijk))"`, en tijd_eff vervalt. Effect: geen (bewezen, 0/250 afwijkingen); `mediaan3` uit bereken.py. De uitleg wordt: "taak is het plafond; daaronder telt bereik of tijdsdruk, de hoogste".

**8. Consistentie en tests.**
> `wettelijk_minimum: op alle doelen binnen scope behalve SOV-8, en bij scope 'geen' een waarschuwing "wettelijk minimum ingevuld maar niet toepasbaar"`
> `open_keuze: "Vloer SEAL-2: niet als regel, maar via G >= 2 geldt SOV-2/7 >= 2 voor elke dienst met persoonsgegevens."`
> `voldoet(): valideer 0..4 en geef gunning-doelen apart terug; sleutel 'vereist_seal' verwijderen; testen op vector en vorm toevoegen`
Effect: 25: geen; verwijdert 4 tegenspraken YAML/code (zie 2.2).

## 6. Tegenspraken YAML/code (kort)
1. "Vloer SEAL-2 niet overgenomen" vs G>=2 geeft die vloer wel.
2. "Niveau 0 = geen eis" vs SOV-8 is in code gunning op 0.
3. "Wettelijk minimum: formule mag er nooit onder komen" vs SOV-1/5/6 blijven eronder (wm=4: SOV-5 = 0).
4. Dep.V op 3 "omdat niemand SEAL-4 levert" vs U=4 eist 4 op SOV-1/2/4/7.
5. Marktwaarschuwing alleen bij 4 (YAML) vs ook bij 3 met "EU-aanbieders" (code).
6. "tijdbanden volgen de NCTV-indeling" vs zeven NCTV-banden worden vijf.
7. Rekenfouten: geen gevonden; bereken.py is gelijk aan de YAML-regels op alle 200.000 combinaties (herimplementatie `variant.py` zonder opties: 0 afwijkingen op steekproef 10%).
