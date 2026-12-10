# Bonuspunten C1-C6: wat we bouwden en hoe we het presenteren

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../sites/README.md)).

10 december 2026. Kopie van het gedeelde document; dat document is leidend. Na de inlevering zijn in deze kopie feitelijke fouten hersteld, dus ze kan op die punten afwijken.

## In één oogopslag

We hebben alle zes bonuspunten aangepakt: vijf staan op main (C1, C2, C3, C5, C6) en C4 is een eigen voorstel. In de demo staan ze als bijlagen bij het rapport. Alles is deterministisch: geen taalmodel beslist over niveau, eisen of uitkomst, en elke drempel die wij zelf kozen staat als aanname benoemd.

| Bonus | Wat de jury vraagt | Wat wij hebben | Waar te zien | Stand |
| --- | --- | --- | --- | --- |
| C1 | Levensvatbaarheid van een open-source-alternatief | Toets met 9 vaste regels (LV-1 tot LV-9) op openbare GitHub-gegevens | `levensvatbaarheid/` (PR 26, op main); "Verantwoording IV" in het printrapport | Werkt, 12 tests slagen. Drempels zijn aanname; nog geen echt project gemeten |
| C2 | Koppeling met het DACC Volwassenheidsmodel | Koppeling van procesniveau (model) naar systeemniveau (onze eisenset), beide richtingen | `contracten/volwassenheid/` (PR 27, op main) | Werkt, 7 tests slagen. Niet door DACC getoetst; voorbeeldscores verzonnen |
| C3 | Bruikbaar voor meerdere organisaties tegelijk | Gedeelde classificatie van 15 applicatiefamilies, percelen per niveau, eisen voor samen inkopen met wetsartikel | `gezamenlijk/` (PR 56, op main) | Werkt, 11 tests slagen. Voorbeelden verzonnen |
| C4 | Vertaling classificatietoets naar K1-K4 en D1-D4 | Eigen K×D-matrix met vaste K per applicatiesoort en D per gegevenssoort | `seal-formule/MATRIX-K-D.md`, `kd-per-soort.yaml` (op main) | Voorstel; definities wachten op het team |
| C5 | Landingsplaatsen per SVB-profiel | 7 soorten landingszones getoetst op Toestaan, Landen en Leveren met 11 regels uit de SVB-checklists | `docs/landingszones.md` (PR 25, op main) | Werkt. Drie-pijlerindeling is onze werkindeling |
| C6 | Eén keer vastleggen, meerdere keren verantwoorden | Verantwoordingsregister per tender dat overzichten voedt voor Cbw/NIS2, Wwke, AVG, Rijkscloudbeleid en bestuur | `sites/demo/js/register.js`; bijlage in het printrapport | Werkt in de demo; de eigen tests stonden in de verwijderde wizard |

Tests zijn op 10 december 2026 rond 05:45 opnieuw gedraaid op main . Niets in dit document komt uit materiaal dat alleen op Alkemio is gedeeld; de niet-openbare DACC-matrix is nergens gebruikt.

## C1. Is het open-source-alternatief levensvatbaar?

Een inkoper die open source overweegt, krijgt een vaste toets: kan ik hierop bouwen, of staat het project stil als twee mensen vertrekken?

**Wat we bouwden.** Een Python-toets (alleen standaardbibliotheek) die openbare GitHub-gegevens ophaalt en negen regels toepast. Elke regel geeft *voldoet*, *voldoet niet* of *onbekend*, met reden. Ontbreken gegevens, dan zegt de toets *onbekend* en gokt niet.

| Regel | Wat | Drempel | Soort |
| --- | --- | --- | --- |
| LV-1 | Actieve bijdragers in 12 maanden | ≥ 5 | hard |
| LV-2 | Aandeel grootste bijdrager | ≤ 50% | zacht |
| LV-3 | Aantal organisaties | ≥ 3 | zacht |
| LV-4 | Aandeel grootste organisatie | ≤ 60% | zacht |
| LV-5 | Aandeel werk uit EU/EER | ≥ 50% | zacht |
| LV-6 | Maanden met activiteit (van 12) | ≥ 9 | zacht |
| LV-7 | Laatste 6 maanden t.o.v. de 6 daarvoor | ≥ 0,5 | zacht |
| LV-8 | Maanden sinds laatste release | ≤ 12 | zacht |
| LV-9 | OSI-goedgekeurde licentie | ja | hard |

Eindoordeel: faalt een harde regel, dan *niet levensvatbaar*; faalt een zachte regel of zijn twee of meer regels onbekend, dan *nader onderzoek*; anders *levensvatbaar*.

**Motivering.** Open source lost afhankelijkheid alleen op als het project blijft bestaan. LV-5 koppelt aan het EU Cloud Sovereignty Framework: SOV-6 vraagt bij SEAL-3 om "predominance of European contributors". LV-9 volgt GIBIT, dat EUPL-1.2 noemt.

**Bewijs.**

- Code en regels: `levensvatbaarheid/` op main (PR 26), `regels.json`, 12 tests slagen.
- Drie voorbeelden in `levensvatbaarheid/voorbeelden/`: hobbyproject, bedrijfsproject en gemeenschapsproject, elk met een andere uitkomst.
- In de site: "Verantwoording IV. Overweegt u open source?" in het printrapport.
- Live te draaien: in `levensvatbaarheid/` met `python3 haal_op.py eigenaar/repo > meting.json` en daarna `python3 beoordeel.py meting.json`.

**Eerlijk: aanname.** Alle drempels zijn keuzes van het team, geen norm. "Meer dan de helft" bij LV-5 is onze lezing; het kader geeft geen getal. De drie voorbeelden zijn verzonnen; er is nog geen echt project gemeten. Commits zijn een ruwe maat voor werk.

**Pitchtekst.** "Overweegt u open source? Onze toets kijkt met negen vaste regels of er genoeg mensen, organisaties en Europese bijdragers achter zitten. Zo koopt u geen nieuwe afhankelijkheid in van één hobbyist."

## C2. Koppeling met het DACC Volwassenheidsmodel

Het DACC-model beoordeelt een primair proces; onze tool maakt een eisenset per systeem. Wij verbinden die twee, zonder het SEAL-niveau of de eisenselectie te veranderen.

**Wat we bouwden.**

1. Invoer: de uitkomst van de DACC-vragenlijst voor één proces (score en maximum per domein: strategie en bedrijfsvoering, technologie, leveranciersmanagement), plus de systemen onder dat proces, elk *onmisbaar* of *ondersteunend*.
2. Van systeem naar proces: het proces leunt minstens op het hoogste SEAL-niveau van een onmisbaar systeem.
3. Van proces naar systeem: past de volwassenheid per domein bij dat niveau? Zo niet, dan krijgt elk systeem per zwak domein de eisen die na gunning actief beheerd moeten worden, en de eisen die alleen op scope afvielen, om met onderbouwing toe te voegen.

Eisen die op niveau of tendersoort afvielen, komen nooit terug. De tool voegt zelf niets toe; de inkoper beslist.

**Motivering.** Een organisatie met zwak leveranciersmanagement kan een SEAL-3-contract niet handhaven. Het helpt niets om strenge eisen te stellen als niemand ze na gunning controleert. De koppeling laat zien waar de organisatie zelf moet groeien.

**Bewijs.**

- `contracten/volwassenheid/` op main (PR 27): `koppel.py`, `domeinen.yaml`, drie voorbeeldprocessen, 7 tests slagen.
- Uitvoer per proces als Markdown en JSON in `contracten/volwassenheid/uitvoer/`.
- Openbare bronnen over het model: [VNG](https://vng.nl/nieuws/nieuw-model-geeft-gemeenten-meer-grip-op-digitale-autonomie), [AMS Institute](https://www.ams-institute.org/news/dacc-launches-maturity-model-for-assessing-the-digital-autonomy-of-core-processes/), [het model](https://volwassenheidsmodel.digitaal-autonoom.nl/).

**Eerlijk: aanname.** De scoreschaal en de niveaunamen van het model zijn niet openbaar; daarom vragen we score én maximum. De grenzen laag/midden/hoog (0,4 en 0,7), welke klasse bij welk SEAL-niveau past en welke eis bij welk domein hoort, zijn keuzes van het team. De voorbeeldscores zijn verzonnen. DACC heeft de koppeling niet getoetst.

**Pitchtekst.** "Het Volwassenheidsmodel kijkt naar het proces, wij naar het contract. Onze koppeling zegt: dit proces vraagt SEAL-3, maar uw leveranciersmanagement is daar nog niet klaar voor. Dit zijn de eisen die u na gunning echt moet bewaken."

## C3. Meerdere organisaties tegelijk: gezamenlijke inkoop

De jury vraagt om een tool die bruikbaar is voor meerdere organisaties tegelijk, met een gedeelde classificatie van veelvoorkomende applicatiefamilies. Wij leveren dat, inclusief percelen per niveau.

**Wat we bouwden.** Vijf vaste regels:

- **G-GEDEELD:** elke deelnemer begint bij dezelfde classificatie. Vijftien applicatiefamilies (zaaksysteem, sociaal domein, back-up en meer) hebben een vaste K, D en SEAL-eis met onderbouwing.
- **G-AFWIJKING:** afwijken mag, maar alleen met reden én naam van wie het vaststelde. Een afwijking naar beneden gaat naar het Kantoor.
- **G-ZWAKSTE-SCHAKEL:** een gedeelde omgeving is zo sterk als de zwakste schakel, dus per perceel geldt het hoogste niveau.
- **G-PERCELEN:** verschillen de niveaus, dan stelt de tool een perceel per niveau voor (Aanbestedingswet 2012 art. 1.5 lid 3) en laat zien hoeveel zwaardere eisen één perceel zou opleveren.
- **G-AANSLUITEN:** alle deelnemers en toetreders staan in de aankondiging (Aw art. 2.140 lid 1).

Daarnaast eisen die alleen bij samen inkopen gelden, elk met een openbare bron: samenwerkingsovereenkomst (Aw art. 2.11a), gegevens per deelnemer gescheiden (AVG art. 28 en 32), incidenten aan elke deelnemer melden (AVG art. 33), los uittreden met eigen gegevens (Data Act art. 23, 25 en 29) en vanaf SEAL-3 eigen sleutels per deelnemer.

**Motivering.** De Europese markt kan het hoogste niveau nog niet overal leveren, en één gemeente is een te kleine klant om dat te veranderen. Als regio's met dezelfde classificatie samen uitvragen, wordt de vraag groot genoeg voor Europese combinaties. Percelen per niveau zorgen dat niemand betaalt voor een niveau dat hij niet nodig heeft.

**Bewijs.** Map `gezamenlijk/` op main (PR 56), 11 tests slagen. Drie voorbeelden:

| Voorbeeld | Uitkomst |
| --- | --- |
| Zaaksysteem, drie gemeenten | Iedereen SEAL-3: één perceel. Rijswijk wijkt af met reden en rol, maar komt op hetzelfde niveau. |
| Sociaal domein met Veilig Thuis | Drie gemeenten SEAL-3, Veilig Thuis SEAL-4: twee percelen. Eén perceel gaf de gemeenten 3 zwaardere eisen. |
| Back-up voor vijf gemeenten | Iedereen SEAL-4: één perceel. Samen maakt het hoogste niveau betaalbaar. |

**Eerlijk: aanname.** De scenario's zijn verzonnen, met echte gemeenten uit Haaglanden. De classificatie per applicatiefamilie is een teamvoorstel. De wetsartikelen zijn nagekeken op wetten.overheid.nl, maar niet door een jurist of inkoopdeskundige.

**Pitchtekst.** "Eén gemeente kan de Europese markt niet veranderen, vijf samen wel. Onze tool deelt één classificatie, maakt percelen per niveau en laat zien wat samen inkopen u bespaart."

## C4. Van classificatietoets naar K1-K4 en D1-D4

De jury vraagt een vertaling van de classificatietoets naar de assen kritikaliteit (K) en gegevens (D). Omdat de DACC-matrix niet openbaar is, hebben we een eigen, openbare matrix gemaakt die rechtstreeks op de vragen van de toets leunt.

**Wat we bouwden.**

- **K (hoe lang kunnen we zonder?)** komt uit de B-vragen van de toets; de hoogste score telt, nooit optellen. K4 = hooguit 4 uur, K3 = hooguit een dag, K2 = hooguit een week, K1 = langer.
- **D (wat kan een ander ermee als het op straat ligt?)** komt uit de V-vragen. D1 = niets, D2 = hinder, D3 = zware schade, D4 = levensgevaar of gevaar voor de staat. Geheim is niet altijd D4.
- **K staat vast per applicatiesoort, D per gegevenssoort** (`kd-per-soort.yaml`). Dat is de ondergrens. In stap 1 kan de ambtenaar daarnaast drie vragen uit de toets beantwoorden (B3, B4, B7, met vijf vaste antwoorden) en kiezen of de dienst kritiek, kern of ondersteunend is. Die antwoorden kunnen K alleen verhogen, nooit verlagen (PR 80). Voorbeeld: zaaksysteem K2 zonder antwoorden; "hooguit 4 uur" bij B3 geeft K3 en SEAL-3.

| | D1 niets | D2 hinder | D3 zware schade | D4 levensgevaar / staat |
| --- | --- | --- | --- | --- |
| K1 maand zonder | 2 | 2 | 3 | 4 |
| K2 week zonder | 2 | 2 | 3 | 4 |
| K3 dag zonder | 3 | 3 | 3 | 4 |
| K4 geen minuut zonder | 3, streef 4 | 3, streef 4 | 3, streef 4 | 4 |

Onze eigen matrix: cel = minimaal SEAL-niveau. Nooit lager dan SEAL-2 of het ATLAS-profiel (A = 2, B = 3, C = 4).

**Motivering.** Vaste K en D per soort maken de uitkomst overal gelijk: niemand kan laag scoren om kosten te besparen. Bij K4 eisen we SEAL-3 met SEAL-4 als gunningscriterium, omdat een harde 4 nu nul inschrijvingen geeft; zo belonen we Europese combinaties die het wel halen.

**Bewijs.** `seal-formule/MATRIX-K-D.md` en `seal-formule/kd-per-soort.yaml` op main. De demo toont de matrix, het niveau en in de uitleg welk antwoord K verhoogde.

**Eerlijk: aanname.** Dit is ons voorstel, geen vertaling naar de DACC-matrix zelf: die hebben we bewust niet gebruikt. De klassegrenzen en de cellen zijn keuzes van het team; de definities van K en D wachten op vaststelling door het team. Een jury die precies de DACC-vertaling verwacht, krijgt hier een openbaar alternatief.

**Pitchtekst.** "Twee vragen uit de toets: hoe lang kunt u zonder, en wat gebeurt er als het op straat ligt? Die zetten wij om in K en D, en de matrix geeft het niveau. Vast per soort, dus voor elke gemeente hetzelfde."

## C5. Landingsplaatsen per SVB-profiel

Per SVB-profiel (A, B, C) laten we zien welke soort landingszone de data mag dragen, en waarom een zone afvalt, met het criterium uit de openbare SVB-checklists erbij.

**Wat we bouwden.** Zeven soorten landingszones, getoetst op drie pijlers met elf regels:

- **Toestaan:** mag de data daar staan (locatie, rechtsmacht, zeggenschap)?
- **Landen:** kan de zone de workload technisch dragen (sleutels, control plane)?
- **Leveren:** kan de leverancier bewijs en exit leveren (export, audit)?

| Zone | Hoogste profiel |
| --- | --- |
| Eigen datacenter, eigen beheer | C (SEAL-4) |
| Gedeeld overheidsdatacenter | C (SEAL-4) |
| Europese cloud met kwalificatie tegen buitenlandse rechtsmacht (zoals SecNumCloud 3.2) | C (SEAL-4) |
| Europese cloud zonder zo'n kwalificatie | B (SEAL-3) |
| Niet-Europese hyperscaler, aparte EU-entiteit met EU-control plane | B (SEAL-3) |
| Niet-Europese hyperscaler, standaard EU-regio | A (SEAL-2) |
| SaaS met opslag of verwerking buiten de EER | geen |

Elke afwijzing noemt het criterium, bijvoorbeeld: standaard EU-regio haalt B niet omdat beheer op afstand van buiten de EER mogelijk is (B D1.3) en de opdrachtgever geen primaire sleutelzeggenschap heeft (B D2.1).

**Motivering.** Dit is precies de angst die we wegnemen: "mag dit nog in de Amerikaanse cloud?" De ambtenaar krijgt een antwoord met reden en bron, in plaats van een gevoel. Voor een concreet aanbod vult hij de eigenschappen in en toetst opnieuw.

**Bewijs.**

- `docs/landingszones.md` op main (PR 25), gegenereerd door `node systeem/scripts/landingszones-overzicht.mjs`.
- Code en data: `systeem/src/landingszones.js`, `systeem/data/landingszones.json`.
- In de site: hoofdstuk 2 van het printrapport, "Welke oplossingen passen", noemt de zones die bij het niveau passen.

**Eerlijk: aanname.** De eigenschappen per soort zone zijn typische aannames, geen oordeel over een bepaald product. De indeling Toestaan/Landen/Leveren komt uit de challenge; wat elke pijler precies toetst, is onze werkindeling en nog niet met de SVB afgestemd. De SVB-checklists zijn concept v0.4.

**Pitchtekst.** "Mag het in de Amerikaanse cloud? Bij SEAL-2 ja, bij SEAL-3 alleen via een aparte Europese entiteit, bij SEAL-4 niet. En bij elk nee staat het criterium uit de SVB-checklist erbij."

## C6. Eén keer vastleggen, meerdere keren verantwoorden

Wat de ambtenaar één keer per tender vastlegt, voedt alle verantwoordingen die de organisatie moet afleggen. Niemand voert iets opnieuw in.

**Wat we bouwden.** Een verantwoordingsregister (`sites/demo/js/register.js`) dat per tender vastlegt:

- het profielbesluit: SEAL-niveau, voorstel en onderbouwing;
- de gekozen eisen als maatregelen, met bron;
- elke + of − als uitzondering, met reden;
- elke weggehaalde eis als restrisico, geaccepteerd zodra het Kantoor goedkeurt.

Het Kantoor is een concept en is niet gebouwd. De demo geeft het register alleen het niveau en de gekozen eisen mee.

Uit dat ene register volgen overzichten voor de bestuursrapportage, Cbw/NIS2, Wwke, Rijkscloudbeleid en AVG. Elk overzicht verwijst naar records. De indeling per wet gaat met vaste trefwoorden op de bron van de eis, zonder taalmodel.

**Motivering.** Gemeenten verantwoorden dezelfde maatregel nu vaak drie keer: voor de CISO, de FG en de raad. Een register dat bij de inkoop ontstaat, scheelt dat werk en maakt de keten herleidbaar: van wet naar eis naar contract naar verantwoording.

**Bewijs.**

- `sites/demo/js/register.js` (oorspronkelijk PR 28 in de inmiddels verwijderde wizard).
- In de site: "Verantwoording I. Eén keer vastleggen, per wet verantwoorden" in het printrapport. De demo heeft geen knop om het register te downloaden of tenders op te tellen.

**Eerlijk: aanname.** Of een wet voor een organisatie geldt, beoordeelt de jurist, niet de tool. Het register wordt niet bewaard en er is geen gedeelde database. De trefwoordindeling per wet is een teamkeuze.

**Pitchtekst.** "Eén keer invullen bij de inkoop, en u heeft meteen uw verantwoording voor NIS2, de AVG en de raad. Elke regel wijst terug naar de eis en de wet."

## Presenteren: volgorde en juryvragen

De pitch is maximaal 3 minuten, dus de bonussen krijgen samen hooguit één dia en 20 seconden. Noem ze in deze volgorde, omdat ze het verhaal over afhankelijkheid van de Amerikaanse cloud dragen:

1. **C5 landingszones:** het direct herkenbare antwoord op "mag het in de Amerikaanse cloud?".
2. **C3 gezamenlijke inkoop:** samen inkopen maakt de Europese markt groot genoeg voor SEAL-4.
3. **C6 register:** één keer invullen, overal verantwoorden.
4. **C1, C2 en C4** alleen noemen op de dia; uitleg bij vragen.

**Dia-tekst (voorstel).** "Bonus: landingszones per profiel (C5), gezamenlijke inkoop met percelen per niveau (C3), één register voor NIS2, AVG en raad (C6), open-source-toets (C1), koppeling Volwassenheidsmodel (C2), eigen K×D-matrix (C4). Alles met vaste regels, geen AI-besluit."

| Juryvraag | Antwoord |
| --- | --- |
| Zijn de drempels in C1 en C2 onderbouwd? | Nee, het zijn teamkeuzes, open in `regels.json` en `domeinen.yaml`. Een inkoper past ze aan met reden. |
| Waarom niet de DACC-matrix voor C4? | Die is niet openbaar. Onze matrix is openbaar en leunt op de B- en V-vragen van de toets; de DACC-matrix kan er later naast. |
| Is C3 al af? | Gebouwd, getest (11 tests) en op main. De voorbeelden zijn verzonnen scenario's. |
| Klopt C5 voor leverancier X? | De tool oordeelt over soorten zones, niet over merken. Voor een concreet aanbod vult u de eigenschappen in en toetst opnieuw. |
| Beslist AI ergens? | Nee. Alles zijn vaste regels; een jurist tekent elke eis af voordat de tender te downloaden is. |

**Vooraf regelen.** Wie C1 live wil tonen, meet vooraf één echt open-source-project, zodat er niet alleen verzonnen voorbeelden zijn.

Concept, opgesteld met hulp van AI. Geen juridisch advies. Tekst onder CC BY 4.0.
