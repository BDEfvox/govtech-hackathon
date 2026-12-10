<a id="challenge-brief-inkooptafel-onegov-hackathon-digitale-autonomie"></a>

# Opdrachtbriefing Inkooptafel (OneGov Hackathon, digitale autonomie)

*Stand: 9 december 2026, avond. Deze briefing geeft het team een gedeeld beeld van de opdracht. Bij elke bewering staat een bron in [§15](#15-sources). Bij **(niet geverifieerd)** konden we de bewering niet controleren aan de hand van een primaire bron.*

> **Reporegel van de opdrachtgevers.** Materiaal dat alleen via Alkemio wordt gedeeld, komt niet in deze repository, in prompts of in de presentatie voor de jury. Dit geldt voor de DACC-eisenbibliotheek (de checklist van de jury), de demotool en de Kadernota bestuurlijke bandbreedtes. *Correctie 9 dec, avond:* het SVB-materiaal (ATLAS v0.7, handreikingen, checklists, 113 maatregelen), de classificatietoets en de casussen staan openbaar in de starter-repo van GovTechNL ([`govtechnl/onegov3-inkooptafel`](https://github.com/govtechnl/onegov3-inkooptafel)) onder CC BY 4.0. Die mogen dus met bronvermelding in de repo. Zie `docs/classificatietoets-en-onze-opdracht.md`, §6. Deze briefing gebruikt alleen openbare bronnen en de openbaar leesbare opdrachtpagina.

---

<a id="0-the-challenge-in-one-page"></a>

## 0. De opdracht op één pagina

> **Wat er veranderde (9 dec 2026, 18:24, gesprek met de opdrachtgever).** Door een miscommunicatie bleek de tekst van de challengepagina op Alkemio een andere vraag te beschrijven dan de vraag van de opdrachtgever.
>
> **De echte vraag.** SEAL-niveaus bestaan nu alleen als brede richtlijnen. Voorbeelden zijn het EU Cloud Sovereignty Framework en het DICTU *Toetsingsinstrument Soevereiniteit Clouddiensten*. Of een oplossing eraan voldoet, kan nu pas achteraf worden gecontroleerd.
>
> **De opdracht heeft twee delen.**
>
> 1. Bepaal per aanbesteding het SEAL-niveau.
> 2. Zet de eisen bij dat niveau zonder mazen en meetbaar (ongeveer SMART) in het bestek, met vastgelegd bewijs en een vast bewijsmoment. Doe dit vóór publicatie.
>
> **Wat dat betekent voor de oude aannames.**
>
> - ~~SEAL is invoer, stap 2 valt buiten de opdracht.~~ Bepaal het niveau per aanbesteding met vaste regels voor elk soevereiniteitsdoel (SOV-1..8). Leg per doel vast of het gaat om een minimumeis of een gunningscriterium. Een taalmodel beslist het niveau nog steeds niet.
> - ~~Eén SEAL-niveau voor de hele oplossing (oude teambeslissing).~~ Maak een profiel met een niveau per doel. De inkoper mag alleen afwijken met een reden en mag nooit onder de wettelijke ondergrens komen.
>
> **Taakverdeling in het team.**
>
> - Octavian is verantwoordelijk voor de SEAL-formule (het profiel per doel), de clausulebibliotheek en de selectie met vaste regels (`seal-formule/`, `contracten/`).
> - ‘Ons systeem’ (`systeem/`) maakt elke gekozen clausule meetbaar voor één aanbesteding. Het vult open plekken in met een waarde uit een letterlijk citaat en legt het bewijs, het bewijsmoment, het SOV-doel en de zekerheid vast. Zie [systeem/ONTWERP-MEETBAAR.md](../systeem/ONTWERP-MEETBAAR.md).
>
> **Bronnen.** Wet en norm, eerdere aanbestedingen als precedent (nooit als bron voor zichzelf) en documenten van de inkoper.

**De vraag op de opdrachtpagina, in eigen woorden.** ~~Hoe geven we de inkoper de eisen die passen bij het vereiste SEAL-niveau en bij wat er wordt ingekocht, met uitleg bij elke weggelaten eis?~~ Hoe bepalen we het SEAL-profiel per aanbesteding en leggen we de passende eisen vóór publicatie meetbaar vast in het bestek? Leg nog steeds uit waarom elke weggelaten eis afvalt.

De opdrachtpagina beschrijft drie stappen. ~~We bouwen stap 3. Stappen 1 en 2 zijn invoer.~~ Stap 1 levert de invoer. Het team bouwt stap 2 en stap 3 volgens de taakverdeling hierboven.

| Stap | Wat gebeurt er? | Bestaande hulpmiddelen | Onze taak |
|---|---|---|---|
| **01 Classificeren** | Hoe kritiek is het proces of de dienst? Hoe gevoelig zijn de gegevens? Dit levert een profiel op. | De *classificatietoets* (bèta) van Amsterdam/DACC, de twee assen van de DACC-matrix of ATLAS van de SVB. | Alleen invoer voor de volgende stappen. |
| **02 SEAL-niveau** | De DACC-matrix geeft een indicatief niveau op basis van *kritikaliteit* K1–K4 × *dataclassificatie* D1–D4. ATLAS koppelt de profielen A/B/C indicatief aan SEAL-2/3/4. Afwijken mag met een reden en nooit onder de wettelijke ondergrens. | DACC-inkoopeisentool (het deel met de matrix). | ~~Alleen invoer.~~ Octavian bepaalt per aanbesteding met vaste regels het niveau per SOV-doel en of het een minimumeis of een gunningscriterium wordt. **Een taalmodel mag dit niet bepalen.** |
| **03 Gerichte eisenset** | Kies uit openbare bronnen de eisen die passen bij ~~het SEAL-niveau~~ het SEAL-profiel en bij wat er wordt ingekocht. Maak de bron per eis herleidbaar, leg uit waarom elke weggelaten eis afvalt, zorg dat de set kan worden geëxporteerd en demonstreer dit met meerdere casussen. | De DACC-tool toont nu *alle* eisen voor een niveau. De inkoper streept zelf door wat buiten de opdracht valt. ATLAS (113 maatregelen per profiel) selecteert ook alleen op profiel. | ~~Dit is de hele opdracht.~~ Octavian selecteert clausules met vaste regels. Ons systeem maakt de gekozen clausules vóór publicatie meetbaar voor deze aanbesteding, met vast bewijs en een vast bewijsmoment. |

**Harde grenzen op de opdrachtpagina**

- Een taalmodel mag het SEAL-niveau, de classificatie of de **selectie** niet bepalen. Het mag wel helpen om eisen in de bronnen te vinden en te ordenen, zolang elke eis zijn bron houdt en elke beslissing toetsbaar blijft.
- De teams krijgen de DACC-eisenbibliotheek niet. De jury gebruikt die als checklist en **vergelijkt onze uitvoer ermee**. Het is dus belangrijk dat de eisen dekken wat een goede inkoper zou vragen.
- De opdrachtgevers zijn VNG Realisatie en DACC / AMS Institute. De verantwoordelijke voor datagovernance bij de Gemeente Amsterdam is aanwezig als inhoudelijk expert voor de classificatietoets.

**De twee hoofdproblemen**

1. ~~**Selectie.** Kies uit alle mogelijke eisen de eisen die passen bij dit SEAL-niveau en deze inkoop. Leg uit waarom elke andere eis afvalt.~~ **Het SEAL-profiel bepalen.** Bepaal per aanbesteding met vaste regels het niveau en de vorm per SOV-doel. Selecteer daarna passende clausules en leg uit waarom andere clausules afvallen.
2. ~~**Toetsbaarheid** (inzicht van het team, 9 dec). Zet elk breed beschreven SEAL-niveau vooraf om in directe, meetbare criteria met vast bewijs. Leg die vóór publicatie vast in de aanbestedingsstukken.~~ **Meetbare eisen vastleggen.** Een inkoper kan nu hooguit achteraf globaal toetsen of een aanbod bij een niveau past. Vul daarom de gekozen clausules vóór publicatie in met waarden uit letterlijke citaten. Leg per clausule zonder mazen in het bestek vast wat de leverancier moet aantonen, met welk bewijs en op welk moment. Leg ook het SOV-doel en de zekerheid vast. Zie [§8.5](#85-hoofdprobleem-seal-niveaus-zijn-nog-geen-toetsbare-eisen).

**De persona’s op de opdrachtpagina.** Een ICT-inkoopadviseur bij een middelgrote gemeente besteedt een nieuw *zaaksysteem* aan. De gemeenteraad wil digitale autonomie laten meewegen, maar het beleid geeft haar geen eisen die ze in het *bestek* kan zetten. Ze neemt daarom delen uit eerdere aanbestedingen over en hoopt dat die kloppen. *"Ik wil niet weten wat autonomie is. Ik wil weten wat ik mag eisen."* Haar collega beheert meer dan 200 applicaties en heeft geen gedeelde methode om te bepalen welke echt kritiek zijn.

**Eerdere teambesluiten uit de vragenronde van 9 dec**

- ~~Het SEAL-niveau geldt voor de hele oplossing (zoals in Eis 3 van Hilversum) en niet per afzonderlijke eis.~~ Het team gebruikt een profiel met een niveau per soevereiniteitsdoel. Zie [§8.3](#83-seal-niveaus-eu-cloud-sovereignty-framework). Het EU-kader stelt een minimum per soevereiniteitsdoel. Het enkele label "SEAL-4" betekent binnen dat kader SEAL-4 op elk doel.
- De uitvoer is een **volledig Programma van Eisen met bewijs**. Per eis staat hoe en wanneer de inkoper die toetst, bijvoorbeeld met een conformiteitsverklaring, certificaat, document of audit.
- **Betrouwbaarheid staat voorop.** De inkoper moet erop kunnen vertrouwen dat elke eis klopt, een bron heeft en juridisch houdbaar is.

---

<a id="1-why-this-exists-now"></a>

## 1. Waarom deze opdracht er nu is

| Wanneer | Wat gebeurde er? | Waarom is dit van belang? |
|---|---|---|
| Vanaf feb 2025 | Met het Amerikaanse Executive Order 14203 kreeg eerst de aanklager van het Internationaal Strafhof (ICC) sancties en later ook rechters. AP meldde dat Microsoft de ICC-mail van de aanklager had afgesloten. Microsoft ontkende dat het diensten aan het ICC had stopgezet. Dit is omstreden. AP meldde op 12 dec 2025 dat getroffen rechters geen toegang meer hadden tot hun bankzaken, betaalkaarten en accounts bij Amazon en Google. | Dit bracht een risico in het publieke debat. Een buitenlandse overheid kan diensten laten afsluiten waarvan Nederlandse instellingen afhankelijk zijn. |
| 18 mrt 2025 | De Tweede Kamer nam de motie-Kathmann aan voor een aanbesteding van een *rijkscloud* in volledig Nederlandse handen. | Politieke opdracht. |
| Okt 2025 | Het VNG-positionpaper over digitale autonomie stelt voor om gegevens en applicaties te classificeren waar soevereiniteit nodig is en om gezamenlijke criteria op te stellen. | Gemeenten willen gezamenlijke criteria, zodat elke gemeente ze niet zelf hoeft te bedenken. |
| Okt 2025 | De Europese Commissie publiceert het **Cloud Sovereignty Framework v1.2.1** met SEAL-0…SEAL-4. Ze gebruikt het in haar eigen cloudaanbesteding van €180 miljoen (gegund in apr 2026, minimaal SEAL-2). | Hier komt "SEAL" vandaan. |
| Dec 2025 | In de kabinetsvisie *Digitale autonomie en soevereiniteit van de overheid* staan een risicogerichte aanpak en het uitgangspunt "open waar het kan, beschermen waar het moet". Bepaalde aanbieders bij voorbaat uitsluiten "past niet binnen het landenneutrale kabinetsbeleid". | De eisen die we opstellen moeten uitgaan van risico’s en landenneutraal zijn. |
| Nov 2025 → okt 2026 | Kyndryl (VS) sloot in nov 2025 een akkoord om Solvinity over te nemen. Solvinity verzorgt de hosting van DigiD en MijnOverheid en levert ook publieke cloud aan Amsterdam. De staat verbood de overname eind mei 2026. Het bezwaar van Solvinity werd in okt 2026 afgewezen. | De soevereiniteit van een leverancier kan *tijdens* een contract veranderen. Het aanbestedingsrecht biedt geen regeling voor een overname op het niveau van het moederbedrijf (zie [§6](#6-wanneer-liggen-de-eisen-en-afspraken-vast)). |
| 11 jun 2026 | De notitie van het NDS-programma Cloud van het Rijk gebruikt het EU-kader als *leidraad*. De overheidsbrede cloud moet streven naar **SEAL-4**. "een werkplek op SEAL3 vereist … een clouddienst die tenminste ook SEAL3 behaalt". | Eerste Nederlandse toepassing van SEAL aan de vraagkant. |
| 3 jul 2026 | De *Herziening rijksbreed cloudbeleid* is bindend voor het Rijk en een advies voor andere organisaties. Opslag en verwerking vinden plaats binnen de EER en Zwitserland. Publieke cloud is **verboden** voor staatsgeheimen en TBB 1–3. Voor kritieke organisaties wordt jurisdictie buiten de EU **afgeraden**. Een exitplan is verplicht. | Harde wettelijke ondergrenzen voor aanbestedingen van het Rijk. |
| Jul 2026 | De VNG-*Handreiking Eisen aan gemeentelijke Cloudvoorzieningen* (concept na marktconsultatie) volgt BIV → BBN → een catalogus van 59 eisen (G01–G38, S01–S10, P01–P11). Die vermeldt knock-out-eis of wens, SaaS of PaaS/IaaS, en bewijs per eis. | **Dit openbare voorbeeld komt het dichtst bij wat wij bouwen.** Zie [§9](#9-openbare-bronnen-voor-eisen). |
| 10 jul 2026 | ACM, AFM, AP, DNB en RDI publiceren *De route naar digitale autonomie*. "niet elk proces vereist hetzelfde niveau van autonomie". Gebruik "concrete besliskaders … per type proces". | Toezichthouders steunen een aanpak met niveaus op basis van risico. |
| 15 aug 2026 | De Cyberbeveiligingswet (NIS2) treedt in werking. Daardoor is BIO2 verplicht voor overheidsorganisaties die onder de wet vallen. | Wettelijke ondergrens voor beveiliging. |
| 20 nov 2026 | De datastrategie van de Unie van Waterschappen streeft naar minimaal **SEAL2** voor alles en **SEAL3** voor kritieke en privacygevoelige processen. | De eerste vastgestelde SEAL-doelen voor een hele sector. |
| 7 dec 2026 | BZK, DICTU en EZK lanceren de *Soeverein-app* voor zelfbeoordeling per criterium. | Een verwant hulpmiddel waarmee organisaties hun eigen niveau kiezen. |
| **11 dec 2026** | De **ALV van de VNG stemt** over voorstellen. Voor IaaS/PaaS geldt dat het vereiste SEAL-niveau "wordt bepaald aan de hand van de proces- en gegevensclassificatie". Dit wordt pas bindend als een latere ALV het opneemt in de GIBIT. Het concept van het classificatiemodel wordt in Q1 2027 verwacht. | Over twee dagen. De officiële koppeling BIV→SEAL voor gemeenten is aangekondigd en moet nog worden gemaakt. |

---

<a id="2-who-trades-what-the-parties"></a>

## 2. Wie geeft en ontvangt wat?

| Partij | Rol | Geeft | Ontvangt |
|---|---|---|---|
| **Aanbestedende dienst** (Rijk, gemeente, provincie, waterschap, publiekrechtelijke instelling, Aw art. 1.1) | Inkoper | Aanbestedingsstukken, antwoorden, gunningsbeslissing, overeenkomst, betaling | Inschrijvingen en daarna een geleverde ICT-dienst |
| Bij de aanbestedende dienst: **inkoopadviseur / inkoper** | Begeleidt de procedure en schrijft of verzamelt de stukken | | |
| **Budgethouder / proceseigenaar** | Is verantwoordelijk voor de behoefte en het budget. De proceseigenaar kiest het beveiligingsniveau (BIO) en controleert of de leverancier aan de eisen voldoet (BIO2 5.22.01) | | |
| **CISO, privacyfunctionaris / FG, architect, jurist** | Classificatie (BIV), DPIA, beveiligings- en privacy-eisen, juridische toets | | |
| **Ondernemer → gegadigde → inschrijver** (Aw art. 1.1) | Leverancier. Een *gegadigde* is kandidaat in een niet-openbare procedure. Een *inschrijver* heeft een inschrijving ingediend | Vragen, UEA, inschrijving, bewijs, getekende overeenkomst | Gunning, overeenkomst, betaling |
| **Combinatie / onderaannemer / derde** (art. 2.92, 2.94) | Gezamenlijke inschrijvers, onderaannemers, partijen op wie een inschrijver een beroep doet voor hun capaciteit | Verklaringen, UEA per partij | |
| **Holding / moedermaatschappij** | Staat garant voor de inschrijver als deze een beroep doet op haar financiële draagkracht (Hilversum Bijlage 7) | Holdingverklaring | |
| **TenderNed** (Aw art. 4.13) | Digitaal aanbestedingssysteem van de overheid voor publicatie, stukken, vragen en antwoorden en de digitale kluis | | |
| **PIANOo** | Expertisecentrum voor overheidsinkoop (handreikingen, Gids Proportionaliteit, drempelbedragen, MVI-criteriatool) | Handreikingen | |
| **Klachtenmeldpunt** (per aanbestedende dienst) → **Commissie van Aanbestedingsexperts** (art. 4.27) | Behandelen klachten. De Commissie geeft een niet-bindend advies | Advies | |
| **Rechter (kort geding)** | Geeft een bindende uitspraak. Een kort geding tijdens de opschortende termijn blokkeert ondertekening (art. 2.131) | Uitspraak | |
| **Opstellers van normen** | VNG (GIBIT, GEMMA, modelverwerkersovereenkomst, handreikingen), BZK/Rijk (ARBIT, ARVODI, BIO2, cloudbeleid), Forum Standaardisatie (lijst met open standaarden), Europese Commissie (SEAL-kader) | Teksten met eisen en contractbepalingen | |

---

<a id="3-the-process-as-a-path"></a>

## 3. Het aanbestedingsproces stap voor stap

Een Europese aanbesteding volgt deze volgorde. De artikelnummers verwijzen naar de Aanbestedingswet 2012 (Aw).

```
VOORBEREIDEN ──── PUBLICEREN ───── VRAGEN ───────── INDIENEN ─── BEOORDELEN ────── GUNNEN ────────── CONTRACTEREN ──── UITVOEREN
behoefte,         aankondiging +   NvI-rondes,       digitale     uitsluiting →     gunningsbesluit   tekenen na de      contractwijziging
BIV/SEAL,         aanbestedings-   rectificaties     kluis        geschiktheid →    (met redenen) →   opschortende       alleen volgens
marktconsultatie, stukken          (+ verlenging)    sluit        toets aan PvE →   20 dagen wachten termijn; melding    art. 2.163a-g
concept-PvE       (TenderNed)                                     gunningscriteria  incl. verificatie gunning ≤30 dagen
                  ▲ eisen nog aanpasbaar ▲         │◄──────── eisen liggen vast ──►│                 │◄── contract ligt vast ──►
```

| # | Fase | Wat gebeurt er? | Belangrijkste regel |
|---|---|---|---|
| 1 | **Behoefte en classificatie** | Bepaal de behoefte, classificeer het proces en de gegevens (BIV), kies het soevereiniteitsniveau en stel het budget (*raming*) vast | BIO2 5.12.01 (classificeer met een expliciete risicoafweging), 5.19.01 (baseer de beveiligingseisen in de aanbesteding op die risicoafweging) |
| 2 | **Marktconsultatie** (optioneel) | Vraag de markt wat er beschikbaar is. Toets bij SEAL of een eis ruimte laat voor echte concurrentie | Art. 2.25. Advies mag worden gebruikt zolang het de concurrentie niet verstoort (richtlijn art. 40–41) |
| 3 | **Procedurekeuze** | Boven de EU-drempel volgt een Europese procedure. Onder de drempel volgt een nationale, *meervoudig onderhandse* of *enkelvoudig onderhandse* procedure | Drempelbedragen 2026–2027 (leveringen en diensten, excl. btw): **€140.000** voor de centrale overheid, **€216.000** voor decentrale overheden (gemeenten, provincies, waterschappen), €750.000 voor sociale diensten, €5.404.000 voor werken |
| 4 | **Vooraankondiging** (optioneel) | Eerdere bekendmaking. Hiermee kunnen termijnen worden verkort tot 29 dagen, met een minimum van 22 dagen | Art. 2.71 lid 5–6 |
| 5 | **Aankondiging + aanbestedingsstukken** | Aankondiging op TenderNed. Alle stukken zijn vanaf dag één gratis en digitaal beschikbaar | Art. 2.66, 2.67 |
| 6 | **Vragen → Nota van Inlichtingen (NvI)** | Inschrijvers stellen vragen. Iedereen ontvangt de antwoorden in een NvI. Die wordt onderdeel van de aanbestedingsstukken | Art. 2.53. Antwoorden uiterlijk **10 dagen** vóór de uiterste inschrijfdatum (2.54) |
| 7 | **Rectificatie** | Formele correctie van de aankondiging of stukken. Bij belangrijke wijzigingen moet de termijn evenredig worden verlengd | Art. 2.67, 2.73 lid 1(d) en lid 2 |
| 8 | **Inschrijving** | Inschrijvingen gaan in de digitale kluis. Minimumtermijn bij een openbare procedure is **45 dagen**. Bij een niet-openbare procedure is dat 30 dagen voor aanmelding en 40 dagen voor inschrijving | Art. 2.71 |
| 9 | **Beoordeling** | Volgorde: (1) volledig en geldig, (2) uitsluitingsgronden en geschiktheid, (3) voldoen aan alle eisen (knock-out), (4) gunningscriteria | Aanbestedingsleidraad Hilversum §2.9.3, Aw 2.26 |
| 10 | **Gunningsbeslissing** | Gemotiveerde beslissing aan alle inschrijvers, met de kenmerken en relatieve voordelen van de winnende inschrijving | Art. 2.130 |
| 11 | **Standstill (Alcatel-termijn)** | Minimaal **20 kalenderdagen**. Bij een kort geding in deze periode wacht de aanbestedende dienst met ondertekenen tot de rechter uitspraak doet | Art. 2.127, 2.131 |
| 12 | **Verificatie** (tijdens de opschortende termijn) | De aanbestedende dienst vraagt bewijs bij de gunningsbeslissing. De beoogde winnaar staaft zijn eigen verklaringen in het UEA met stukken (certificaten, referenties, GVA, belastingverklaring). Daarna volgt een verificatiegesprek, vóór de definitieve gunning | Hilversum §2.9.2, §3.8, §2.9.5 |
| 13 | **Definitieve gunning + overeenkomst** | Partijen tekenen de overeenkomst. De NvI’s, het verificatieverslag en de inschrijving worden onderdeel van de overeenkomst | Bij ondertekening zonder opschortende termijn kan de overeenkomst worden vernietigd (art. 4.15) |
| 14 | **Aankondiging gegunde opdracht** | Aankondiging van de gunning binnen **30 dagen** | Art. 2.134 |
| 15 | **Uitvoering** | Contractbeheer, audits en exit. Wijzigingen zijn alleen mogelijk op grond van de limitatieve lijst in art. 2.163a–g | Zie [§6](#6-wanneer-liggen-de-eisen-en-afspraken-vast) |

**Soorten procedures** (art. 2.25–2.39). Bij een *openbare procedure* mag iedereen inschrijven (Hilversum ESB). Bij een *niet-openbare procedure* volgt eerst een selectie, waarna maximaal N gegadigden inschrijven (Amsterdam HenT). De *mededingingsprocedure met onderhandeling* en de *concurrentiegerichte dialoog* zijn bedoeld voor complexe of innovatieve behoeften. De minimumeisen en gunningscriteria staan vast en de rest kan veranderen. Er zijn ook een *innovatiepartnerschap* en een *onderhandelingsprocedure zonder aankondiging*. Die laatste kan alleen in uitzonderingsgevallen.

---

<a id="4-the-documents-what-is-exchanged"></a>

## 4. Welke documenten worden uitgewisseld?

Als voorbeeld gebruiken we de ESB-aanbesteding van Hilversum in `aanbestedingen/aanbesteding-hilversum-esb/`.

**Van de aanbestedende dienst naar de markt**

| Document | Wat is het? | Bestand uit Hilversum |
|---|---|---|
| **Aankondiging** (eForms-aankondiging, bijv. EF16) | Officiële aankondiging op TenderNed/TED met reikwijdte, procedure, termijnen en criteria | `TN588272 - EF16 …` (3 versies: origineel + 2 rectificaties) |
| **Aanbestedingsleidraad** | De regels voor procedure en planning, uitsluitingsgronden en geschiktheidseisen, het **Programma van Eisen**, de gunningscriteria en de beoordelingsmethode | `Aanbestedingsleidraad ESB versie 1.3.pdf` |
| **Programma van Eisen (PvE)** | De eisen. In Hilversum staan in §4.2 van de leidraad **70 eisen** in 9 groepen (algemeen, functioneel, technisch, standaarden, privacy & security, communicatie, managementinformatie, financieel, servicemanagement) | In de aanbestedingsleidraad |
| **Conceptovereenkomst** | Ontwerp van de overeenkomst | `Bijlage B` |
| **Algemene inkoopvoorwaarden** | Standaardvoorwaarden: **GIBIT 2025** (gemeenten), **ARBIT-2022** (Rijk, IT), **ARVODI-2025** (Rijk, diensten) | `Bijlage C - GIBIT 2025.pdf` |
| **Verwerkersovereenkomst** | Overeenkomst voor gegevensverwerking volgens art. 28 AVG (VNG-model) | `Bijlage F` |
| Overige bijlagen | Social return, checklist, notitie over belangenverstrengeling, klachtenprocedure, koppelingen die onder de opdracht vallen | `Bijlage A, D, G, H, I` |
| **Nota('s) van Inlichtingen** | Vragen en antwoorden die bindend zijn en deel uitmaken van de aanbestedingsstukken | `Nota van Inlichtingen 1/2 …xlsx` |

**Van de markt naar de aanbestedende dienst (de inschrijving)**

| Document | Wat is het? | Bestand uit Hilversum |
|---|---|---|
| **UEA** (Uniform Europees Aanbestedingsdocument / ESPD) | Eigen verklaring over uitsluitingsgronden en geschiktheid. Alleen de beoogde winnaar levert bewijs | `uea_588272_…pdf` |
| **Conformiteitenlijst + inschrijfformulier** | Onvoorwaardelijk "Ja" op alle eisen. Hilversum vraagt **één "Ja" per hoofdstuk**. Het formulier bevat ook delen over de holding, sancties tegen Rusland en ondertekening | `Bijlage 2` |
| **Invulformulier tarieven** | Prijsformulier (fictieve inschrijfsom) | `Bijlage 3` |
| **Antwoordformulier gunningscriteria** | Antwoorden over kwaliteit (Hilversum vraagt een concept-implementatieplan van 6 pagina’s) | `Bijlage 4` |
| Referenties en verklaringen over onderaanneming en holding | Bewijs van geschiktheid | `Bijlage 5, 6, 7` |
| Na voorlopige gunning: **bewijsstukken** | ISO 27001-certificaat, Gedragsverklaring Aanbesteden, belastingverklaring, uittreksel van de Kamer van Koophandel | Aanbestedingsleidraad §3.8 |

**Na gunning** volgt de reeks gunningsbeslissing → (opschortende termijn) → ondertekende overeenkomst (inclusief verificatieverslag) → aankondiging van de gunning op TenderNed.

---

<a id="5-criteria-what-kinds-of-requirements-exist-and-how-they-are-judged"></a>

## 5. Soorten eisen en hun beoordeling

| Type | Gaat over | Gevolg | Artikel | Voorbeeld |
|---|---|---|---|---|
| **Uitsluitingsgronden** | De leverancier | Verplichte uitsluiting (fraude, corruptie, onbetaalde belastingen…) of facultatieve uitsluiting (faillissement, ernstige beroepsfout…) | 2.86, 2.87 | Hilversum §3.3, incl. EU-sancties tegen Rusland |
| **Geschiktheidseisen** | Wat de leverancier kan | Voldoet of voldoet niet. Eisen moeten verband houden met en in verhouding staan tot de opdracht (2.90 lid 8). Omzet maximaal **3× de opdrachtwaarde** (2.90 lid 5) | 2.90–2.97 | ISO 27001 *of vergelijkbaar* (Hilversum §3.6.4) |
| **Selectiecriteria** | Rangschikking van gegadigden (niet-openbare procedures) | Bepalen wie een uitnodiging krijgt | 2.27(d) | Amsterdam: max. 5 gegadigden |
| **Eisen / technische specificaties** (PvE) | De inschrijving | **Knock-out** bij elk voorbehoud | 2.75–2.78b | Hilversum Eis 1–70 |
| **Gunningscriteria** | De inschrijving | Leveren een score op. De standaard is de beste prijs-kwaliteitverhouding (*BPKV/EMVI*). De aanbestedende dienst moet de weging publiceren | 2.114, 2.115 | Hilversum: prijs 30% / kwaliteit 70% |
| **Uitvoeringsvoorwaarden** | Uitvoering van de opdracht | Contractuele verplichtingen (sociaal, economisch, innovatiegericht) | 2.80 | Social return |
| **Contractbepalingen** | Contractvoorwaarden | Via GIBIT/ARBIT + conceptovereenkomst | | GIBIT art. 22 gegevens, 25 SBOM, 29 exit, 32 beveiliging |

**Zo beoordeelde Hilversum de inschrijvingen** (aanbestedingsleidraad §2.9.3). Stap 1 volledig en geldig → stap 2 uitsluiting en geschiktheid → stap 3 voldoen aan *alle* eisen ("Een voorbehoud op een Eis wordt beschouwd als het niet voldoen aan de Eis") → stap 4 gunningscriteria. Alleen de beoogde winnaar levert bewijs van geschiktheid.

Voor hetzelfde soevereiniteitsrisico kan de inkoper kiezen voor een **knock-out-eis** (streng, beperkt concurrentie en moet proportioneel zijn) of een **gunningscriterium** met een score (minder streng en beloont betere inschrijvingen). Een minimumscore bij de kwaliteitsbeoordeling is ook toegestaan (HvJ EU *Montte*, C-546/16). De Europese Commissie gebruikt in haar eigen SEAL-aanbesteding beide vormen. Een minimum-SEAL per doel is een knock-out-eis en een gewogen soevereiniteitsscore (*Sovereignty Score*) is een gunningscriterium.

---

<a id="6-when-is-it-final-the-lock-points"></a>

## 6. Wanneer liggen de eisen en afspraken vast?

In de praktijk liggen eisen vanaf publicatie grotendeels vast. Juridisch is er nog enige ruimte voor wijzigingen. Zie de [`docs/onderzoek/onwijzigbaarheid-juridische-analyse.md`](onderzoek/onwijzigbaarheid-juridische-analyse.md).

| Fase | Ligt vast | Kan nog wijzigen | Hoe | Risico |
|---|---|---|---|---|
| Vóór publicatie | Niets | Alles | Marktconsultatie | Laag |
| **Publicatie → uiterste inschrijfdatum** (openbaar/niet-openbaar) | In beginsel de essentiële voorwaarden (HvJ EU *Borta* C-298/15, punt 70) | **Niveau 1** verduidelijking of kennelijke fout → NvI. **Niveau 2** belangrijke wijziging → rectificatie + evenredige verlenging (2.73, richtlijn 47(3)). **Niveau 3** wijziging die de groep potentiële inschrijvers verandert → intrekken en opnieuw aanbesteden (*Borta* 74) | NvI, rectificatie, intrekking | Een NvI "cannot change … the meaning of the essential contractual conditions" (*Commission v NL*, C-368/10, punt 55). Een NvI mag dus de betekenis van essentiële contractvoorwaarden niet wijzigen |
| **Onderhandeling / dialoog / innovatiepartnerschap** | **Minimumeisen en gunningscriteria vanaf de start** (richtlijn 29(3), Aw 2.126a lid 3) | Overige specificaties, met schriftelijke kennisgeving en tijd om te reageren | Onderhandelingsrondes | Onderhandelen over inschrijvingen die niet aan de eisen voldoen (*Nordecon*) |
| **Na de uiterste inschrijfdatum** | Eisen, gunningscriteria, wegingen, inschrijvingen (*Manova* C-336/12, *Commission v Ireland* C-226/09) | Alleen verduidelijking van inschrijvingen, op gelijke wijze voor iedereen (2.55, *SAG ELV* C-599/10) | Verzoek om verduidelijking | Zelfs herstel van een kennelijke fout na de deadline was een fundamenteel gebrek → opnieuw aanbesteden (Rb. Midden-Nederland, **Gemeente Hilversum**, ECLI:NL:RBMNE:2026:1293) |
| Elk moment vóór de overeenkomst | N.v.t. | De hele procedure | Gemotiveerde *intrekking* | De rechter kan de intrekking terugdraaien (ECLI:NL:RBMNE:2025:776) |
| **Na ondertekening** | Contractvoorwaarden | Alleen via de limitatieve lijst in art. 2.163a–g: de-minimiswijziging (<drempel en <10%), **vooraf vastgelegde herzieningsclausules/opties (2.163c)**, aanvullend werk (≤50%), onvoorziene omstandigheden, rechtsopvolging en niet-wezenlijke wijzigingen | Vooraf opgestelde clausules | Een wezenlijke wijziging vereist een nieuwe aanbesteding (*Pressetext* C-454/06). Een overname op het niveau van het moederbedrijf geldt meestal niet als wijziging van opdrachtnemer (*Pressetext* 51). Borg een soevereiniteitseis daarom met contractbepalingen |

**Grossmann-regel (HvJ EU C-230/02).** Inschrijvers die vóór de deadline geen bezwaar maken tegen onduidelijke of disproportionele eisen, verliezen meestal het recht om dat later te doen (bijv. ECLI:NL:RBOBR:2025:5624). Die regel beschermt de aanbestedende dienst niet tegen *fundamentele gebreken* of voorwaarden die pas na gunning begrijpelijk werden.

**Wat het hulpmiddel vooraf moet regelen**

1. Zorg voor duidelijke, precieze en ondubbelzinnige eisen. Publiceer voor SEAL de beoordelingsmethode en een **minimum per doel**. Een los label "SEAL-4" roept interpretatievragen op (Hilversum NvI 1, vraag 28).
2. Geef per regel het type aan: *knock-out-eis*, *gunningscriterium* (eventueel met een drempel), *uitvoeringsvoorwaarde* of *optie/herzieningsclausule*.
3. Werk de contractuele mogelijkheden vooraf uit. Leg opties voor een hoger SEAL-niveau, een meldplicht en herbeoordeling bij wijziging van zeggenschap, beëindiging en exit vast (GIBIT art. 29).
4. Stel de wettelijk vereiste motiveringen op voor afwijkingen van de Gids, samenvoegen of opdelen in percelen en de proportionaliteit van het gekozen soevereiniteitsniveau.

---

<a id="7-legal-guardrails-for-writing-requirements"></a>

## 7. Juridische regels voor het schrijven van eisen

| Regel | Korte omschrijving | Bron | Wat moet het hulpmiddel doen? |
|---|---|---|---|
| **Proportionaliteit** | Alleen eisen "die in een redelijke verhouding staan tot het voorwerp van de opdracht" | Aw art. 1.10 lid 1 | Stem de eisen af op de reikwijdte en waarde van de opdracht. Waarschuw bij een zware eis voor een kleine inkoop |
| **Gids Proportionaliteit** | Verplichte richtlijn (3e herziening, jan 2022). Hoofdstuk 3–4 bevat bindende *voorschriften*. Motiveer afwijkingen in de aanbestedingsstukken ("pas toe of leg uit") | Aw 1.10 lid 3–4, PIANOo | Toets de opgestelde geschiktheidseisen aan de Gids. Stel een motivering op bij afwijkingen |
| **Technische specificaties** | Moeten gelijke toegang bieden en mogen de concurrentie niet onterecht belemmeren | Aw 2.75 lid 6, richtlijn 42(2) | Geef de voorkeur aan functionele eisen en prestatie-eisen boven het voorschrijven van middelen |
| **Geen merken of herkomst** | Geen verwijzing naar een fabricaat, bron, herkomst, merk, octrooi of type zonder rechtvaardiging. Voeg bij verwijzingen naar normen **"of gelijkwaardig"** toe | Aw 2.76 lid 2–4 | Voeg automatisch "of gelijkwaardig" toe. Signaleer productnamen (bijv. "MS Entra ID of GovConext" in Hilversum Eis 32) |
| **Gelijkwaardige certificaten en keurmerken** | Accepteer gelijkwaardige certificaten en ander bewijs | Aw 2.78a–b, richtlijn 62(1) | Gebruik "ISO 27001 *of gelijkwaardig*" en laat meer dan één certificerende instelling toe |
| **Leverancierseisen die verband houden met de opdracht** | Alleen eisen aan de inschrijver en inschrijving "die verband houden met en … in een redelijke verhouding staan tot het voorwerp van de opdracht" | Aw 2.90 lid 8 | Koppel SEAL-criteria op leveranciersniveau (eigendom, zeggenschap) aan de geleverde dienst |
| **Non-discriminatie / GPA** | Behandel leveranciers uit GPA-landen gelijk. Behandel hen niet minder gunstig "on the basis of the degree of foreign affiliation or ownership" | Richtlijn 18, 25, GPA art. IV | Vermijd knock-out-eisen op basis van nationaliteit of eigendom. Geef de voorkeur aan **functionele** soevereiniteitseisen, zoals afdwingbaar EU-recht, bescherming tegen extraterritoriale toegang, sleutels in beheer van de klant, activiteiten vanuit de EU en de mogelijkheid om over te stappen. Ook het kabinetsbeleid is landenneutraal |
| **Toegankelijkheid** | Houd in technische specificaties rekening met toegankelijkheid | Aw 2.75 lid 4, Wet digitale overheid | EN 301 549 is een wettelijke ondergrens voor software voor het publiek. Op dit moment geldt WCAG 2.1 A en AA ([Digitoegankelijk](https://www.digitoegankelijk.nl/wetgeving/wat-is-verplicht), gecontroleerd op 9 dec 2026). Een update naar WCAG 2.2 is aangekondigd |
| **Open standaarden** | Gemeenten, provincies, Rijk, waterschappen en uitvoeringsorganisaties moeten de relevante standaarden van de lijst van Forum Standaardisatie uitvragen of in het jaarverslag uitleggen waarom ze dat niet doen | Forum Standaardisatie, Instructie Rijksdienst art. 3 (Rijk, ≥ €50.000) | Selecteer alleen standaarden die *relevant zijn voor de opdracht* (Hilversum vroeg voor een ESB om standaarden voor verkiezingen en waterbeheer, zie [§10](#10-lessen-uit-de-voorbeeldaanbestedingen)) |

---

<a id="8-from-classification-to-seal"></a>

## 8. Van classificatie naar SEAL

<a id="81-biv-and-bio2-security"></a>

### 8.1 BIV en BIO2 (beveiliging)

- **BIV** staat voor *Beschikbaarheid*, *Integriteit* en *Vertrouwelijkheid*. De *proceseigenaar* kiest de classificatie op basis van risico (BIO).
- **BIO 1.04** koppelde BIV aan drie *basisbeveiligingsniveaus*: BBN1 (B/I/V laag), BBN2 (midden), BBN3 (V hoog, bijv. Departementaal Vertrouwelijk).
- **BIO2 v1.3** (Stcrt. 2026, 7416) **verving de BBN’s door een aanpak die expliciet uitgaat van risico’s**. Maatregel 5.12.01 vraagt om informatie te classificeren "met een expliciete risicoafweging", met een vastgestelde methode voor impactclassificatie. Sinds 15 aug 2026 is BIO via de Cyberbeveiligingswet verplicht voor overheidsorganisaties die onder de wet vallen. Voor andere organisaties is het bindende zelfregulering. **(niet geverifieerd)** Welke gemeenten precies onder de Cbw vallen.
- BIO2-maatregelen die eisen aan leveranciers worden: **5.19.01** (beveiligingseisen in aanbestedingen op basis van risico), **5.20.03** (leverancier bewijst naleving via onafhankelijke audits), **5.20.04** (auditrecht), **5.20.06** (beoordeel de afhankelijkheid van de leverancier vóór het sluiten van het contract en neem verplicht een exitstrategie op), **5.21.03** (eisen gelden ook voor toeleveranciers), **5.23.01** (cloudbeleid en voorwaarden voor beëindiging).
- Alleen voor het Rijk gelden de VIR-BI 2025-classificaties (Departementaal Vertrouwelijk = TBB 4, Staatsgeheim Confidentieel/Geheim/Zeer Geheim = TBB 3/2/1). Publieke cloud is verboden voor staatsgeheimen en TBB 1–3.

<a id="82-the-classification-tools-named-in-the-challenge"></a>

### 8.2 Classificatiehulpmiddelen uit de opdracht

| Hulpmiddel | Eigenaar / status | Schalen | Openbaar? |
|---|---|---|---|
| **Amsterdamse dataclassificatietoets** (bèta, "Werkversie") | Gemeente Amsterdam met collega’s van de G4, gepubliceerd via DACC | Kritikaliteit van het proces: *Kritiek* (formeel kritiek, of ernstige gevolgen na 72 uur uitval zonder terugvaloptie) / *Kern* / *Ondersteunend* / *Onbekend*. **B en I: 1–5** (Laag, Beperkt, Merkbaar, Hoog, Zeer hoog), met vragen van de IBD. De *hoogste* score telt. Optellen of middelen gebeurt niet. **V: Openbaar / Vertrouwelijk / Geheim**. Beoordeling per kritiek gegevenselement | Ja (pdf op de DACC-site) |
| **DACC-matrix** | DACC (Digitale Autonomie Competentiecentrum: AMS Institute, VNG, Digicampus, BZK, TU Delft, De Digitale Doetank, Gemeente Amsterdam) | Kritikaliteit **K1–K4** × dataclassificatie **D1–D4** → indicatief SEAL-niveau | **Geen openbare bron gevonden.** Alleen op de opdrachtpagina. Benoem dit als ‘indicatief, volgens de opdrachtgevers’ |
| **ATLAS** | SVB (Sociale Verzekeringsbank). Conceptmateriaal, geen vastgesteld beleid | Profielen A/B/C → indicatief SEAL-2/3/4. Een *maatregelenbibliotheek* met 113 maatregelen en checklists | ~~Geen openbaar ATLAS-document gevonden.~~ *Correctie 9 dec:* ATLAS v0.7, de handreikingen en `data/svb-maatregelen.yaml` staan openbaar in de starter-repo van GovTechNL (`resources/svb/`), onder CC BY 4.0. Alleen de Kadernota is uitsluitend via Alkemio gedeeld |
| **VNG Handreiking cloud** (jul 2026, concept) | VNG | BIV → hoogste score bepaalt BBN1/2/3. Daarnaast GEMMA-soevereiniteitsniveaus van **S1** (hoogste: crisis, openbare orde) tot **S4** (cloud uit de markt, hyperscaler toegestaan). S loopt in omgekeerde richting van SEAL | Ja |

**Citaat uit de classificatietoets (p. 8).** *"Het SEAL-niveau volgt niet automatisch uit de BIV-score; de toets gaat over de concrete dienst die wordt ingekocht."* Volgens de inhoudelijk expert van de opdrachtgevers hangt SEAL dus behalve van de gegevens ook af van *wat er wordt ingekocht*. Daarom moet stap 3 rekening houden met de **reikwijdte van de opdracht**.

<a id="83-seal-levels-eu-cloud-sovereignty-framework"></a>

### 8.3 SEAL-niveaus (EU Cloud Sovereignty Framework)

Bron is het *Cloud Sovereignty Framework, Version 1.2.1, Oct. 2025* van de Europese Commissie, DG Digitale Diensten, met de *Implementation guidance* (vermeld op 1 jun 2026).

| Niveau | Naam (v1.2.1) | Definitie (letterlijk) |
|---|---|---|
| **SEAL-0** | "No Sovereignty" | "Service, technology or operations under exclusive control of non-EU third parties, governed entirely in non-EU jurisdictions." |
| **SEAL-1** | "Jurisdictional Sovereignty" | "EU law formally applies with limited practical enforceability; service, technology or operations under exclusive control of non-EU third parties." |
| **SEAL-2** | "Data Sovereignty" | "EU law applicable and enforceable, with material non-EU dependencies remaining; service, technology or operations under indirect control of non-EU third parties." |
| **SEAL-3** | "Digital Resilience" | "EU law applicable and enforceable, EU actors exercising meaningful but not full influence; service, technology or operations under marginal control of non-EU third parties." |
| **SEAL-4** | "Full Digital Sovereignty" | "Technology and operations under complete EU control, subject only to EU law, with no critical non-EU dependencies." |

De uitvoeringsrichtsnoeren noemen SEAL-3 "Technological Sovereignty" en formuleren sommige definities iets anders, bijvoorbeeld "EU jurisdictions apply" in plaats van "EU law applicable and enforceable". De namen en citaten in de tabel komen uit versie 1.2.1 van het kader.

**Acht soevereiniteitsdoelen en hun gewicht bij gunning.** SOV-1 Strategie (15%), SOV-2 Recht en jurisdictie (10%), SOV-3 Gegevens en AI (10%), SOV-4 Uitvoering (15%), SOV-5 Leveringsketen (20%), SOV-6 Technologie (15%), SOV-7 Beveiliging en naleving (10%), SOV-8 Milieuduurzaamheid (5%). Elk doel heeft factoren die meetellen. Voor SOV-3 zijn dat bijvoorbeeld sleutelbeheer uitsluitend door de klant en verwerking uitsluitend in de EU. Voor SOV-4 zijn dat migratie zonder leveranciersafhankelijkheid en activiteiten uitsluitend in de EU. Voor SOV-5 tellen de herkomst van hardware, firmware en software en het zicht op toeleveranciers mee. Voor SOV-6 gaat het onder meer om open API’s, open licenties en mogelijkheden voor audits.

**Bedoeld gebruik, met letterlijke citaten**

- "The tender specifications indicate a minimum SEAL level that the cloud service provider must reach **for each Sovereignty Objective**."
- "Tenders that do not offer the required (minimum) levels of assurance consistently across all objectives will be rejected."
- "The overall SEAL level is the lowest SEAL level achieved in any of the objectives." (uitvoeringsrichtsnoeren)
- "The Sovereignty Score contributes to the quality score of the tender, as an Award Criterion."
- Het bewijs steunt vooral op **zelfbeoordeling en eigen verklaringen**, aangevuld met ondersteunend bewijs en openbare documentatie.
- Geleerde lessen uit de uitvoeringsrichtsnoeren: SEAL-4 "is not today relevant … considering existing dependence to specific supply chains (chips, hardware)". Voor de eigen aanbesteding van de Commissie gold **SEAL-2** als ondergrens.

**Twee aandachtspunten voor het team**

1. **SEAL meet soevereiniteit. BIV/BIO meet beveiliging.** Het zijn twee verschillende zaken. De VNG zegt het zo: "Compliance staat daarmee niet gelijk aan soevereiniteit". Ons hulpmiddel heeft beide nodig: een beveiligingsondergrens (BIO2, Cbw, AVG) én soevereiniteitseisen.
2. **Het kader is geschreven voor clouddiensten.** Maak in het hulpmiddel duidelijk dat toepassing op een ESB, zaaksysteem of hostingcontract berust op vergelijking met clouddiensten.

<a id="84-so-where-does-biv--seal-come-from"></a>

### 8.4 Waar komt de koppeling BIV → SEAL vandaan?

**Er is geen vastgesteld Nederlands beleid dat BIV aan een SEAL-niveau koppelt.** Het volgende bestaat al.

| Bron | Status | Inhoud |
|---|---|---|
| Amsterdamse classificatietoets | Gepubliceerde bèta | SEAL volgt **niet** automatisch uit BIV |
| DACC-matrix K×D, SVB ATLAS A/B/C | Opdrachtmateriaal, niet openbaar | Indicatieve koppeling aan SEAL-2/3/4 |
| Voorstel voor de VNG-ALV (stemming 11 dec 2026) | Voorstel | Voor IaaS/PaaS volgt SEAL uit de proces- en gegevensclassificatie. Het model wordt in Q1 2027 verwacht. Pas bindend na een wijziging van de GIBIT |
| VNG Handreiking cloud (jul 2026) | Concept | BIV → BBN → vereiste maatregelen. Bij BBN3: "Gebruik van non-EU oplossingen is niet toegestaan" (SEAL wordt niet genoemd) |
| Unie van Waterschappen (nov 2026) | Vastgestelde sectorstrategie | Streeft overal naar SEAL2 en naar SEAL3 voor kritieke en privacygevoelige processen |
| NDS-notitie van het Rijk (jun 2026) | Verkennende notitie | SEAL per applicatie, aan de vraagkant. De overheidscloud streeft naar SEAL4 |
| EU-voorstel voor CADA COM(2026) 502 | Voorstel, nog geen wet | Lidstaten stellen per activiteit in de publieke sector "Union assurance levels" 1–4 vast op basis van gevoeligheid en kritikaliteit. Dit zijn andere niveaus dan SEAL |

~~Voor ons volstaat dit: **SEAL is invoer** en stap 2 valt buiten de opdracht.~~ Stap 2 hoort bij de opdracht. Octavians formule bepaalt per aanbesteding het niveau en de vorm per soevereiniteitsdoel met vaste regels. Een taalmodel bepaalt dit niet. De inkoper mag alleen gemotiveerd afwijken en nooit onder de wettelijke ondergrens komen. Leg voor controle achteraf vast *waar het niveau vandaan komt* (DACC-matrix, ATLAS-profiel, eigen risicoafweging).

<a id="85-core-problem-seal-levels-are-not-yet-verifiable-requirements"></a>

### 8.5 Hoofdprobleem: SEAL-niveaus zijn nog geen toetsbare eisen

**Het probleem volgens het team (9 dec).** De SEAL-niveaus zijn algemene beschrijvingen. Een inkoper kan hooguit achteraf globaal toetsen of een inschrijving bij een niveau past. Om een niveau in een aanbesteding te gebruiken, moet de inkoper *vóór publicatie* meetbare criteria opstellen. Wat moet precies aantoonbaar zijn, welk bewijs is nodig en wanneer? Zonder zulke criteria blijft "SEAL-3" alleen een label.

**Wat de bronnen laten zien**

- **De definities gebruiken woorden zonder vaste grens.** SEAL-2 staat "material non-EU dependencies" toe. SEAL-3 vraagt om "meaningful but not full influence" en "marginal control of non-EU third parties" ([§8.3](#83-seal-niveaus-eu-cloud-sovereignty-framework)). Het kader geeft geen grens voor "material", "meaningful" of "marginal".
- **Ook de meeste beschrijvingen per niveau zijn kwalitatief.** De tabel in de uitvoeringsrichtsnoeren over "the main requirements met by each level" bevat onder meer:
  - SOV-5 bij SEAL-2: "Majority of the supply chains are documented". Bij SEAL-3: "The majority of services are designed in the EU".
  - SOV-1 bij SEAL-3: "Complete guarantee of operations continuity".
  - SOV-6 bij SEAL-3: "Open-source majority and predominance of European contributors".

  Het kader definieert "Majority", "complete" en "predominance" niet. Enkele beschrijvingen zijn direct toetsbaar. SOV-7 vraagt om "EAL2 level security" bij SEAL-2 en "EAL 4-5" bij SEAL-4 (gecertificeerde evaluatieniveaus van Common Criteria). SOV-3 vraagt bij SEAL-3 om "Logs recorded in real time in the EU".
- **De beoordeling berust op een oordeel.** "The Contracting Authority will determine the assurance level given by the tenderer for each objective by taking all the above contributing factors into consideration. Material weaknesses identified in one or more contributing factor will result in lowering the overall assurance level recognized for the objective." (kader §4). De beoordelaar gebruikt "the answers of the tenderer supplemented by supporting document … and by public information made available by the tenderer".
- **De Commissie benoemt dit zelf.** De uitvoeringsrichtsnoeren noemen het kader "generic". Een van de geleerde lessen luidt: "relying on self-assessment and self-declaration requires a significant effort for contracting authorities during the evaluation of the declaration of the bidders. Further standardising the questions and the evidence to provide would certainly relieve the contracting authority from this workload." De Commissie gebruikte in haar eigen aanbesteding 43 vragen.
- **Hilversum laat het gevolg in de praktijk zien.** Eis 3 luidt alleen "SEAL-4 conform het Cloud Sovereignty Framework". Een inschrijver vroeg of alle hardware Europees moest zijn. Het antwoord was informeel (NvI 1, vraag 28, zie [§10](#10-lessen-uit-de-voorbeeldaanbestedingen)).

**Waarom dit juridisch van belang is**

- **Duidelijkheid.** Eisen moeten duidelijk, precies en ondubbelzinnig zijn (*Succhi di Frutta* C-496/99 P, punt 111, *Borta* C-298/15, punt 69). Zo begrijpt elke inschrijver ze op dezelfde manier ([§6](#6-wanneer-liggen-de-eisen-en-afspraken-vast)).
- **Moment waarop de eisen vastliggen.** Zet het niveau om in meetbare criteria vóór publicatie. Na de uiterste inschrijfdatum kan de inkoper niet meer toelichten wat "SEAL-3" had moeten betekenen. De eisen liggen dan vast (*Manova* C-336/12). Zelfs het herstel van een kennelijke fout leidde op dat moment tot een nieuwe aanbesteding (ECLI:NL:RBMNE:2026:1293).
- **Beoordeling van knock-out-eisen.** In stap 3 toetst de inkoper per eis of de inschrijving voldoet ([§5](#5-soorten-eisen-en-hun-beoordeling)). Als de inkoper niet kan toetsen of een inschrijving voldoet, kan die de eis niet op dezelfde manier op elke inschrijver toepassen. Dat brengt de gelijke behandeling in gevaar.
- **Meetbare eisen blijven functioneel.** De criteria moeten functioneel en proportioneel blijven en gelijkwaardige oplossingen toelaten. Gebruik geen merken of uitsluitingen op basis van nationaliteit en gebruik "of gelijkwaardig" ([§7](#7-juridische-regels-voor-het-schrijven-van-eisen)).

**Omzetting naar meetbare criteria (voorstel van het team, nog niet besloten).** Voor elk SOV-doel op het vereiste SEAL-niveau stelt het hulpmiddel één of meer criteria op. Elk criterium bevat:

- de **toets** waarmee de inkoper bepaalt of de inschrijving voldoet aan een knock-out-eis, of de gepubliceerde schaal voor een gunningscriterium
- het **bewijs** en hoe sterk dat bewijs is (zie hieronder)
- het **bewijsmoment** (bij inschrijving, na voorlopige gunning of tijdens de overeenkomst)
- de **bron** (de factor of omschrijving uit het kader waarop het criterium is gebaseerd en de openbare tekst waaruit de concrete formulering komt).

**Bewijs van zwak naar sterk**

1. Eigen verklaring.
2. Contractuele verplichting, na gunning afdwingbaar met een auditrecht (bijv. BIO2 5.20.04, GIBIT).
3. Een document, zoals een architectuurbeschrijving, register of plan.
4. Een test of demonstratie, bijvoorbeeld een exporttest.
5. Een onafhankelijke audit of een onafhankelijk certificaat, zoals ISO 27001 of een Common Criteria EAL-certificaat.

Sommige zaken zijn pas tijdens de overeenkomst te toetsen, zoals continuïteit en wijziging van zeggenschap. Leg die vooraf vast als *uitvoeringsvoorwaarden* en contractbepalingen met auditrechten en mogelijkheden voor exit (zie [§6](#6-wanneer-liggen-de-eisen-en-afspraken-vast)).

**Bestaande openbare eisen die delen van SEAL al meetbaar maken.** *We moeten deze koppeling nog toetsen.*

| SOV-doel en formulering uit het kader | Meetbare openbare eis | Bewijs (zoals in de bron) |
|---|---|---|
| SOV-2 Recht en jurisdictie | VNG G11 "EU/EER-jurisdictie of gelijkwaardig beschermingsniveau", G14 "Verplichting tot juridisch betwisten van datavorderingen" | Contract, Verklaring |
| SOV-4 Uitvoering, "migration without lock-in" | VNG G07 "Volledige data-export inclusief metadata", G09 "Contractueel vastgelegde exit- en migratievoorwaarden", GIBIT art. 29 exit | Testrapport, Contract |
| SOV-5 Leveringsketen, "sub-supplier visibility" | VNG S03 "Transparantie subverwerkers", S09 "Meldplicht subverwerkers", GIBIT art. 25 SBOM | Register, Rapport |
| SOV-7 Beveiliging en naleving | Uitvoeringsrichtsnoeren: "EAL2 level security" (SEAL-2), "EAL 4-5" (SEAL-4) | Common Criteria-certificaat |

Ook deze openbare eisen steunen vaak op zwak bewijs ("Verklaring", "Contract"). Toon daarom bij elke eis hoe sterk het bewijs is.

---

<a id="9-public-requirement-sources-our-building-blocks"></a>

## 9. Openbare bronnen voor eisen

| Bron | Beheerder / status | Vorm | Wat levert de bron op? |
|---|---|---|---|
| **EU Cloud Sovereignty Framework** v1.2.1 + uitvoeringsrichtsnoeren | Europese Commissie | PDF | SEAL-definities, 8 SOV-doelen en factoren per doel. De basis voor soevereiniteitseisen |
| **VNG Handreiking *Eisen aan gemeentelijke Cloudvoorzieningen*** (jul 2026) | VNG, concept na marktconsultatie | PDF (verwijst ook naar het rekenblad "PvE en EMVI gemeentelijke cloud") | **59 eisen met ID, eis/wens, toepassingsgebied (algemeen / SaaS / PaaS-IaaS), risico, borging, bewijs en wat de inschrijver bij de inschrijving moet aanleveren**. Gekoppeld aan BBN1–3, met een toelichting op EMVI. Een direct bruikbaar datamodel |
| **GIBIT 2025** | VNG, vastgesteld op 12 feb 2026, vrijwillige voorwaarden voor gemeenten | PDF | Contractbepalingen over standaarden (art. 8), AI (14), rechten op en toegang tot gegevens (21–22), SBOM (25), overname (26), exit (29), verwerker (31), beveiliging (32, standaard back-up RPO 28 uur / RTO 16 werkuren) en open source (hoofdstuk IV, EUPL 1.2) |
| **ARBIT-2022 / ARVODI-2025** | Rijk | PDF / wetten.overheid.nl | Vergelijkbare voorwaarden van het Rijk (ARBIT bevat geen artikel over SBOM of open source) |
| **BIO2 v1.3** | BZK / OBDO | Staatscourant | Maatregelen voor leveranciers (5.19–5.23) |
| **Herziening rijksbreed cloudbeleid** (3 jul 2026) | Rijk | PDF | Harde ondergrenzen voor het Rijk (EER+CH, TBB-regels, exitplan) |
| **"pas toe of leg uit"-lijst van Forum Standaardisatie** | Forum Standaardisatie, verplicht beleid | Web + **open data (CC0) met SPARQL-eindpunt** | Standaarden zijn machineleesbaar en te selecteren op toepassingsgebied |
| **ICO Wizard** | CIP / PIANOo | Online hulpmiddel, export naar Word | Beveiligingseisen op basis van de BIO voor BBN 1–2. Een eerder voorbeeld van een hulpmiddel dat eisen opstelt |
| **Grip op SSD** v3.0 | CIP | PDF | Eisen voor veilige softwareontwikkeling |
| **VNG-modelverwerkersovereenkomst** | VNG Beheergroep VWO | Document | Standaardbijlage voor de AVG |
| **Haven, Common Ground, GEMMA** | VNG | Web | Verwijzingen voor platformonafhankelijkheid en architectuur |
| **Digitoegankelijk / EN 301 549 (WCAG 2.1 A en AA, update naar 2.2 aangekondigd)** | Logius | Web | Wettelijke ondergrens voor toegankelijkheid |
| **PIANOo MVI-criteriatool** | Rijkswaterstaat / PIANOo | Online hulpmiddel | Voorbeeld voor het ontwerp van de gebruikersinterface. Biedt kant-en-klare minimumeisen en gunningscriteria per productgroep op drie ambitieniveaus (basis / significant / ambitieus), elk met een uniek nummer. De tool waarschuwt: "Het zonder nadere afweging overnemen van eisen en criteria is niet de bedoeling." |
| **TenderNed open data** | PIANOo, CC0 | Dataset + API (account nodig). Losse documenten zijn te downloaden | Echte aanbestedingsteksten om mee te testen |
| **RVICTO-MDA 2026** (Rijk, TenderNed 414368) | Raamovereenkomst van het Rijk | Aanbestedingsdocument | Voorbeeld waarin SEAL als *wens* meetelt onder het subcriterium "Risico's/Kansen", zonder knock-out-eis |

De tabel met cloudeisen van de VNG heeft precies de kolommen die nodig zijn voor een PvE met bewijs.

| ID | Eis/Wens | Toepassingsgebied | Risico | PvE-bepaling | Toelichting | Borging | Bewijs | Aan te leveren bij aanbesteding |
|---|---|---|---|---|---|---|---|---|
| G11 | Eis | Algemeen | R3 "non-EU jurisdiction" (jurisdictie buiten de EU) | EU/EER-jurisdictie of gelijkwaardig beschermingsniveau | Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming | Contractueel | Contract | Juridische structuur |

---

<a id="10-lessons-from-the-example-tenders"></a>

## 10. Lessen uit de voorbeeldaanbestedingen

**Gemeente Hilversum, Enterprise Service Bus (2026, openbaar, circa €790.000)**

- **Eis 3 "SEAL-4 conform het Cloud Sovereignty Framework"** bestaat uit één regel zonder methode, doelen of bewijs. In NvI 1 (vraag 28) vroeg een inschrijver of alle hardware Europees moest zijn en of een stappenplan was toegestaan. Het antwoord was informeel ("Als de hardware voor Europese fabrikanten in Europa wordt geproduceerd valt dat onder Seal-4"). De vraag over het stappenplan bleef onbeantwoord. → *Geef per eis een methode, een uitwerking per doel en het vereiste bewijs.*
- **Eis 36–49 nemen de lijst van Forum Standaardisatie over**, waaronder Aquo (waterbeheer) en EML_NL (verkiezingen) voor een integratiebus. In NvI 2 (vraag 54) legde de gemeente uit dat de standaarden waren opgenomen "omdat wel verwacht wordt van Opdrachtnemer dat die die standaarden kent". → *De gemeente verwachtte kennis van de standaarden. Een knock-out-eis sloot daar niet op aan. Selectie op basis van de reikwijdte van de opdracht voorkomt dit.*
- **NvI 2, vraag 55.** Een inschrijver vroeg welk beveiligingskader geldt (BIO/BIO2, ISO 27001, NEN?) en welke certificeringen nodig zijn. Het antwoord luidde "Zie paragraaf 3.6.4" (ISO 27001 of ISAE 3000). → *De ondergrens voor beveiliging was onduidelijk.*
- **Open source als knock-out-eis (Eis 1).** Ongeveer 15 vragen gingen over proportionaliteit en toegang tot de markt (NvI 1, vragen 30–38, NvI 2, vragen 49–54). Het klachtenmeldpunt van de gemeente verklaarde een klacht ongegrond. → *Zorg bij elke strenge eis vooraf voor een schriftelijke motivering.*
- **Conformiteitenlijst.** Eén "Ja" per hoofdstuk. → *Dit laat niet zien hoe de inschrijver aan elke eis afzonderlijk voldoet. Een lijst met bewijs per eis zou dat verbeteren.*
- Dezelfde gemeente verloor bij een andere aanbesteding een rechtszaak (RBMNE:2026:1293) omdat ze na de deadline een prijsformule had hersteld. → *Fouten zijn achteraf niet te herstellen.*

**Gemeente Amsterdam, HenT-hosting (2025–2026, niet-openbaar, geraamd op €153 miljoen, gewonnen door KPN).** De gemeente had toen geen vastgesteld soevereiniteitsbeleid. Er waren daarom **geen harde soevereiniteitseisen**. De gemeente nam wel wensen en ruimte in de opdracht op om diensten terug te halen bij hyperscalers en te kiezen voor soevereine hosting op eigen locatie. Kwaliteit 60% / duurzaamheid 10% / prijs 30%. → *Zonder vastgesteld beleid vallen inkopers terug op wensen.*

**Rijk RVICTO-MDA (2026).** Per nadere opdracht zijn soevereiniteitseisen toegestaan voor systemen die van belang zijn voor de nationale veiligheid of voor bedrijfskritieke systemen. Ze tellen mee in de beoordeling onder "Risico's/Kansen", met een verwijzing naar SEAL-0…4. → *In de praktijk telt soevereiniteit ook mee via een score.*

---

<a id="11-the-problem-restated"></a>

## 11. De opgave voor de inkoper

> Een inkoper weet **wat er wordt ingekocht** (de reikwijdte) ~~en hoe soeverein de oplossing moet zijn (SEAL-niveau uit stap 2)~~. Stap 2 bepaalt hoe soeverein de oplossing moet zijn per SOV-doel. De inkoper heeft een **volledige, proportionele, juridisch houdbare en toetsbare set eisen** nodig die direct in de aanbestedingsstukken past. De inkoper moet kunnen uitleggen waarom elke eis wel of niet in de set staat. Toetsbaar betekent hier dat het SEAL-profiel vóór publicatie is uitgewerkt in meetbare criteria met vast bewijs ([§8.5](#85-hoofdprobleem-seal-niveaus-zijn-nog-geen-toetsbare-eisen)).

**Wat een betrouwbare eisenset inhoudt**

1. **Herkomst.** Elke eistekst komt letterlijk uit een genoemde openbare bron. Leg het document, de versie, het artikel of ID, de URL en de datum van raadpleging vast. Verzin niets.
2. **Selectie met vaste regels.** Dezelfde invoer geeft altijd dezelfde uitvoer. De regels zijn expliciet en controleerbaar. Een model neemt geen selectiebeslissingen.
3. **Uitleg bij weglating.** Leg bij elke afgevallen eis uit waarom die afvalt. Ze geldt bijvoorbeeld niet voor SaaS, ligt onder het SEAL-niveau, is niet relevant voor de opdracht of staat al in de algemene voorwaarden. De opdracht vraagt hier uitdrukkelijk om.
4. **Het juiste type.** Geef aan of het gaat om een geschiktheidseis, knock-out-eis, gunningscriterium, uitvoeringsvoorwaarde of contractbepaling. Het type heeft juridische gevolgen.
5. **Aantoonbaar.** Bij elke eis staat welk bewijs nodig is en wanneer de inschrijver of leverancier dat moet leveren (bij inschrijving, na voorlopige gunning of tijdens de overeenkomst).
6. **Juridisch getoetst.** Signaleer problemen met proportionaliteit, voeg "of gelijkwaardig" toe, vermijd knock-out-eisen op basis van merk of herkomst en neem de wettelijke ondergrenzen altijd op.
7. **Meetbaar.** Bij elke soevereiniteitseis kan de inkoper op basis van vastgelegd bewijs toetsen of de inschrijving voldoet of een score geven op een gepubliceerde schaal. Werk het label "SEAL-n" altijd uit.

---

<a id="12-design-implications-current-thinking-not-decided"></a>

## 12. Gevolgen voor het ontwerp (voorlopig)

**Invoer.** ~~Het SEAL-niveau en de herkomst ervan, eventueel met een reeks niveaus per doel.~~ Octavians formule bepaalt per aanbesteding het SEAL-profiel. Het profiel bevat per SOV-doel een niveau en de vorm (minimumeis of gunningscriterium). Leg ook de herkomst van het profiel vast. Verder gebruikt het ontwerp een profiel van de opdracht (bijv. SaaS / PaaS / IaaS / op eigen locatie / hosting / ontwikkeling, module of kernsysteem, wel of geen persoonsgegevens, koppelingen, contractwaarde en looptijd, en of het Rijk of een gemeente inkoopt). Het type inkoper bepaalt of ARBIT of GIBIT en het cloudbeleid van toepassing zijn. BIV/BBN geeft de ondergrens voor beveiliging.

**Catalogus.** Een geordende verzameling eisen met versiebeheer. Per eis bevat die het ID, de letterlijke tekst, de bron en versie, het SOV-doel of de SOV-doelen, het minimale SEAL-niveau, labels voor het toepassingsgebied, het BBN, een aanduiding voor de wettelijke ondergrens, het type, het bewijs, het bewijsmoment en de regel die bepaalt wanneer de eis geldt.

**Uitwerking naar meetbare eisen** ([§8.5](#85-hoofdprobleem-seal-niveaus-zijn-nog-geen-toetsbare-eisen)). Voor elke combinatie van SEAL-niveau en SOV-doel bevat de catalogus criteria die het niveau meetbaar maken. Elk criterium heeft een toets, bewijs met een aanduiding van de sterkte, een bewijsmoment en de bijbehorende formulering uit het kader. Het hulpmiddel werkt "SEAL-3" zo altijd uit tot een lijst met toetsbare criteria.

**Selectie.** Controleerbare regels in een beslistabel geven per eis de uitkomst *opgenomen*, *weggelaten met reden* of *menselijke beslissing nodig*. Een taalmodel mag alleen helpen zoeken in bronnen en mogelijke eisen voor de catalogus voorstellen, altijd met een citaat. Het model beslist niet.

**Uitvoer.** PvE-tekst om direct over te nemen, een conformiteitenlijst per eis, een bewijslijst, een overzicht van weggelaten eisen, notities over proportionaliteit, korte motiveringen en contractbepalingen (exit, wijziging van zeggenschap, opties voor een hoger SEAL-niveau). Export naar Word, Excel en JSON.

**Demonstratiecasussen** (de opdracht vraagt om meerdere). Een *zaaksysteem* als SaaS voor een middelgrote gemeente (de casus van de persona), een kleine module met een hoog niveau (waarbij slechts een deel van de lijst nodig is), een ESB (Hilversum) en een hostingcontract (Amsterdam).

**Kwaliteitscontrole.** Toets de uitvoer aan de eisen in de voorbeeldaanbestedingen en de openbare VNG-catalogus. De jury vergelijkt de uitvoer met de DACC-bibliotheek. Meet daarom hoeveel relevante eisen de uitvoer dekt.

---

<a id="13-open-questions-for-the-challenge-owners"></a>

## 13. Open vragen voor de opdrachtgevers

1. Mogen we de definities van K1–K4 en D1–D4 en de waarden in de matrix openbaar citeren (in de presentatie en de repository)? Wat is hun status?
2. Hoe vertalen we de uitkomst van de classificatietoets (Kritiek/Kern/Ondersteunend, B/I 1–5, V met drie niveaus) naar K en D?
3. Betekent "SEAL-n" een minimum voor **elk** SOV-doel, of één niveau voor het geheel? Moet SOV-8 (duurzaamheid) meetellen?
4. Hoe verhouden de DACC-matrix, het classificatiesysteem van de VNG-ALV, de S1–S4- en BBN-niveaus uit de Handreiking en het *referentiekader* van BZK zich tot elkaar?
5. Welke kenmerken van de opdracht vinden jullie het belangrijkst bij de selectie (leveringsmodel, kritikaliteit van het onderdeel, gegevens, contractwaarde)?
6. Welke wettelijke ondergrenzen moet het hulpmiddel altijd opnemen (BIO2/Cbw, AVG, toegankelijkheid volgens de Wdo, lijst van Forum Standaardisatie, rijksbreed cloudbeleid)?
7. Alleen gemeenten (GIBIT), of ook het Rijk (ARBIT/ARVODI)?
8. Welke casussen nemen jullie mee, en hoe vergelijkt de jury onze set met de DACC-bibliotheek (dekking, precisie, uitleg)?
9. Moet soevereiniteit in knock-out-eisen, gunningscriteria of beide worden verwerkt? Kunnen inkopers werken met een reeks minimumniveaus, één per doel?
10. In welk formaat nemen inkopers de uitvoer over (Word, Excel, TenderNed, Negometrix/Mercell)?
11. Welk bewijs accepteren jullie per SEAL-niveau en per doel: een eigen verklaring, contractbepaling, document, test, onafhankelijke audit of certificaat?
12. Mogen we "SEAL-n" vertalen naar een set meetbare knock-out-criteria, of moet een aanbesteding de eigen vragenlijst van het kader en de beoordeling op basis van een oordeel behouden, eventueel met de meetbare criteria als gunningscriteria?

---

<a id="14-glossary"></a>

## 14. Begrippenlijst

| Begrip | Betekenis |
|---|---|
| Aanbesteding | Procedure voor het plaatsen van een overheidsopdracht |
| Aanbestedende dienst | Overheidsorganisatie of publiekrechtelijke instelling die een opdracht aanbesteedt |
| Aanbestedingsleidraad | Document met de regels van een aanbesteding |
| Aanbestedingswet 2012 (Aw) | Nederlandse wet voor overheidsaanbestedingen |
| ARBIT / ARVODI / GIBIT | Standaardinkoopvoorwaarden voor respectievelijk ICT bij het Rijk, diensten bij het Rijk en ICT bij gemeenten |
| BBN | Basisbeveiligingsniveau (niveau 1–3 in BIO 1.x, vervallen in BIO2) |
| BIO / BIO2 | Baseline Informatiebeveiliging Overheid (basisnorm voor informatiebeveiliging bij de overheid) |
| BIV | Beschikbaarheid, Integriteit, Vertrouwelijkheid |
| BPKV / EMVI | Beste prijs-kwaliteitverhouding / economisch meest voordelige inschrijving |
| Bestek / PvE | Specificatie / Programma van Eisen |
| Cbw | Cyberbeveiligingswet (Nederlandse NIS2-wet, van kracht sinds 15 aug 2026) |
| Conformiteitenlijst | Lijst waarin de inschrijver onvoorwaardelijk met "Ja" bevestigt dat de inschrijving aan de eisen voldoet |
| DACC | Digitale Autonomie Competentiecentrum |
| Eis / wens | Voorwaarde die bij niet voldoen leidt tot uitsluiting / criterium dat een score oplevert |
| Gegadigde / inschrijver | Kandidaat / partij die een inschrijving heeft ingediend |
| Geschiktheidseis | Eis aan de geschiktheid van de leverancier |
| Gids Proportionaliteit | Verplichte richtlijn voor proportionaliteit |
| Gunning / gunningscriterium | Toewijzing van de opdracht / criterium om inschrijvingen te beoordelen |
| NvI | Nota van Inlichtingen (officieel document met vragen en antwoorden) |
| Rectificatie | Formele correctie van een aanbestedingsaankondiging |
| SEAL | Sovereignty Effective(ness) Assurance Level, 0–4 (EU Cloud Sovereignty Framework) |
| SOV-1…8 | De acht soevereiniteitsdoelen in dat kader |
| Standstill / Alcatel-termijn | Wachttijd van 20 dagen tussen gunningsbeslissing en overeenkomst |
| TBB | Te Beschermen Belangen (classificatieniveaus van het Rijk) |
| TenderNed | Digitaal aanbestedingsplatform van de overheid |
| UEA | Uniform Europees Aanbestedingsdocument (ESPD) |
| Uitvoeringsvoorwaarde | Voorwaarde voor de uitvoering van de overeenkomst |
| VNG | Vereniging van Nederlandse Gemeenten |

---

## 15. Sources

**Challenge**
- Inkooptafel challenge page: https://alkem.io/onegov-hackathon/challenges/inkooptafel
- DACC: https://digitaleautonomie.pleio.nl/
- Amsterdamse dataclassificatietoets (beta): https://digitaleautonomie.pleio.nl/project/view/8af92b12-c274-4284-8441-c785eb77032e/beta-amsterdamse-dataclassificatietoets

**SEAL and EU**
- Cloud Sovereignty Framework v1.2.1: https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf
- Implementation guidance: https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en?filename=Cloud+Sovereignty+Framework+-+Implementation+guidance.pdf
- Commission explainer (1 Jun 2026): https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en
- CADA proposal COM(2026) 502: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026PC0502
- Directive 2014/24/EU: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32014L0024
- WTO GPA: https://www.wto.org/english/docs_e/legal_e/rev-gpr-94_01_e.htm

**Dutch policy**
- Visie Digitale autonomie en soevereiniteit: https://open.overheid.nl/documenten/c49a2705-3f3d-44be-8a7d-2cecd2183604/file
- VNG positionpaper (Oct 2025): https://vng.nl/sites/default/files/2025-10/position-paper-digitale-autonomie.pdf
- VNG Handreiking *Eisen aan gemeentelijke Cloudvoorzieningen* (Jul 2026): https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf
- VNG ALV 11 Dec 2026 papers: https://vng.nl/sites/default/files/2026-11/complete-set-vergaderstukken-najaars-alv-11-december-2026.pdf
- Rijk notitie *Verkenning Overheidsbrede Soevereine Clouddiensten* (11 Jun 2026): https://open.overheid.nl/documenten/cbd6e900-b7d2-4660-acfd-812ac04b91dd/file
- Herziening rijksbreed cloudbeleid (3 Jul 2026): https://www.tweedekamer.nl/downloads/document?id=2026D35295
- Toezichthouders, *De route naar digitale autonomie* (10 Jul 2026): https://www.rdi.nl/documenten/2026/07/10/de-route-naar-digitale-autonomie
- Unie van Waterschappen datastrategie: https://unievanwaterschappen.nl/wp-content/uploads/UVW_sectorale-datastrategie_new-v2.pdf
- Amsterdam Meerjarenstrategie Digitale Autonomie 2026–2030: https://amsterdam.raadsinformatie.nl/document/16563456/1/Meerjarenstrategie+Digitale+Autonomie+2026-2030
- Kathmann motion: https://www.tweedekamer.nl/kamerstukken/moties/detail?id=2025Z04719&did=2025D10895

**Security**
- BIO2 v1.3 (Stcrt. 2026, 7416): https://zoek.officielebekendmakingen.nl/stcrt-2026-7416-n1.html
- Cyberbeveiligingsbesluit (Stb. 2026, 189): https://zoek.officielebekendmakingen.nl/stb-2026-189.html
- BIO 1.04zv (superseded, BBN definitions): https://repository.officiele-overheidspublicaties.nl/externebijlagen/exb-2024-4985/1/bijlage/exb-2024-4985.pdf

**Procurement law and guidance**
- Aanbestedingswet 2012 (official): https://wetten.overheid.nl/BWBR0032203 (copy used: https://www.lawcat.nl/wetten/BWBR0032203)
- PIANOo thresholds: https://www.pianoo.nl/nl/regelgeving/drempelbedragen-europees-aanbesteden
- Gids Proportionaliteit (3rd revision): https://www.pianoo.nl/nl/regelgeving/document/12664/gids-proportionaliteit
- PIANOo on non-substantial changes: https://www.pianoo.nl/nl/inkoopproces/fase-2-doorlopen-aanbestedingsprocedure/aankondigen/niet-wezenlijke-wijziging
- Grossmann C-230/02: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62002CJ0230
- Borta C-298/15: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62015CJ0298
- Pressetext C-454/06: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62006CJ0454
- ECLI:NL:RBMNE:2026:1293 (Hilversum, post-deadline fix): https://omgevingsweb.nl/jurisprudentie/eclinlrbmne20261293-rechtbank-midden-nederland-20-03-2026-c-16-604070-kg-za-25-616/

**Requirement sources**
- GIBIT 2025: https://vng.nl/sites/default/files/2026-03/gibit-2025-artikelen.pdf
- ARVODI-2025: https://www.pianoo.nl/sites/default/files/media/documents/2025-03/arvodi-2025-maart2025.pdf
- Forum Standaardisatie list: https://www.forumstandaardisatie.nl/open-standaarden/verplicht ; open data: https://www.forumstandaardisatie.nl/open-data-lijst-open-standaarden
- ICO Wizard: https://www.pianoo.nl/nl/ico-wizard-voor-informatiebeveiligingseisen
- MVI criteriatool: https://www.mvicriteria.nl
- TenderNed data export: https://www.tenderned.nl/cms/nl/vraag/exporteer-data-uit-tenderned-voor-bijvoorbeeld-rapportages-analyses-archivering
- RVICTO-MDA tender document: https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/414368/documenten/13865234/content

**Context**
- ICC / Microsoft (heise, Jun 2025): https://www.heise.de/en/news/Microsoft-denies-mail-blockade-at-the-International-Criminal-Court-10429628.html
- ICC judges and banks (AP via US News, 12 Dec 2025): https://www.usnews.com/news/world/articles/2025-12-12/cut-off-by-their-banks-and-even-iced-out-by-alexa-sanctioned-icc-staffers-remain-resolute
- Solvinity takeover ban upheld (security.nl, Oct 2026): https://www.security.nl/posting/957588
