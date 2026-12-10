# SaaS-applicatie BAG, gemeente Purmerend (TenderNed TN-569372)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn. Dit is de vastgezette selectie voor de proefopname met 119 eisen. Zie de [actuele casus](../../contracten/casussen/bag-purmerend.md).

<!-- Vastgezette kopie van contracten/casussen/bag-purmerend.md uit de bibliotheek van 119 eisen (main vóór PR 23). De actuele casus (141 eisen) staat in contracten/casussen/. -->

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
Gegenereerd door `regels/maak_casussen.py` met `regels/selecteer.py`, zonder taalmodel. Bron: `cases/tenderned-bag-purmerend.md`.

## Invoer

- **Niveau: SEAL-2 (AANNAME).** Aanname: BAG-gegevens zijn grotendeels openbaar, maar het is een wettelijke basisregistratie met gebruikersaccounts (persoonsgegevens). SEAL-2 is ook het minimum dat de Europese Commissie zelf hanteert. De DACC-matrix kan anders uitvallen.
- **Tendersoort:** ict-saas
- **Scope:** saas. Een SaaS-applicatie voor vier gemeenten: de leverancier host en beheert de gegevens. Gegevens zijn register-data (openbaar) plus accounts van medewerkers (naam, e-mail).
- **Omvang (R-OMVANG):** applicaties: 1, organisaties: 4; klasse klein
- **Veldgroepen:** naam, email; **datasoorten (direct):** openbaar

## Uitkomst

- Bibliotheek: 119 eisen. **Gekozen: 46.** Afgevallen: 73.
- Afgevallen naar groep: andere-tendersoort 27, hoger-niveau 27, omvang 3, vervangen 16
- Wettelijk-altijd gekozen: 3 (nooit afgevallen op scope, datasoort of voorwaarde).
- Open vragen (wettelijke voorwaarde nog niet beantwoord): 4.

## Gekozen eisen

| Id | Eis | Vorm | Verband (risico) | Let op | Wettelijk altijd | Reden |
|---|---|---|---|---|---|---|
| voorwerp | Voorwerp van de overeenkomst | contract | Dekt het risico dat onduidelijk is wat er geleverd wordt en voor welke gegevens strengere eisen gelden. | geen | nee | Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan één datacompartiment, zodat duurdere eisen alleen gelden waar ze nodig zijn. |
| rangorde | Rangorde van documenten | contract | Dekt het risico van tegenstrijdige documenten, waardoor algemene voorwaarden van de leverancier de eisen terzijde schuiven. | geen | nee | Zonder rangorde is onduidelijk welke tekst wint. Haagse en Hilversumse stukken gebruiken deze opzet. |
| duur | Duur | contract | Dekt het risico van een onbepaalde looptijd of stilzwijgende verlenging zonder hernieuwde keuze. | geen | nee | Een vaste looptijd met verlengopties is gebruikelijk; ESB noemt 3 jaar en 5 maanden met maximaal 5 keer 24 maanden. |
| voorwaarden | Toepasselijke voorwaarden | contract | Dekt het risico dat leveranciersvoorwaarden de gestelde eisen in stilte overrulen. | geen | nee | Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst zelf blijft daardoor kort. |
| verwerkersrelatie | Verwerkersrelatie | contract | Dekt het risico dat de leverancier persoonsgegevens voor eigen doelen of zonder AVG-afspraken verwerkt. | alleen-verwerker | nee | Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker. |
| doelbinding | Gebruik van gegevens | contract | Dekt het risico dat gegevens voor andere doelen dan de opdracht worden gebruikt. | alleen-verwerker | nee | Lid 1 volgt de AVG en de Hilversumse eis. Lid 2 maakt dat concreet voor huidige clouddiensten. |
| geheimhouding | Geheimhouding | contract | Dekt het risico dat medewerkers van de leverancier gegevens delen of lekken. | geen | nee | GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen. |
| locatie-2 | Plaats van verwerking | pve | Dekt het risico dat gegevens buiten de EER staan en daar onder een vreemd recht vallen. | geen | nee | Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups en beheer binnen de EER blijven. |
| beveiliging-1 | Informatiebeveiliging | pve | Dekt het risico van datalekken door onvoldoende technische en organisatorische beveiliging. | geen | nee | Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Ze maken beveiliging controleerbaar. |
| incidenten | Beveiligingsincidenten | contract | Dekt het risico dat een datalek te laat of niet bij de opdrachtgever komt, waardoor de meldtermijn van de AVG wordt gemist. | alleen-verwerker | nee | De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt. |
| versleuteling-2 | Versleuteling en sleutelbeheer | pve | Dekt het risico dat de leverancier of een derde de gegevens kan lezen, doordat de sleutel bij de leverancier ligt. | geen | nee | Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien. |
| backup | Back-up en herstel | pve | Dekt het risico van dataverlies door storing, ransomware of fout van de leverancier. | geen | nee | Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. |
| audit-2 | Controle en audits | pve | Dekt het risico dat controle alleen op papier plaatsvindt, terwijl de werkelijke naleving niet wordt getoetst. | alleen-verwerker | nee | GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen. |
| beschikbaarheid | Beschikbaarheid | pve | Dekt het risico dat de dienst uitvalt en de opdrachtgever zijn taak niet kan uitvoeren. | geen | nee | Hilversum eist 99,5 procent per maand. |
| helpdesk | Ondersteuning en afspraken | pve | Dekt het risico dat storingen of vragen niet binnen redelijke tijd worden opgepakt. | geen | nee | Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. |
| verzoeken | Verzoeken van buitenlandse autoriteiten | contract | Dekt het risico dat inzage- of verwijderverzoeken van betrokkenen niet binnen de AVG-termijn kunnen worden afgehandeld. | geen | nee | De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. Deze eis maakt zichtbaar wanneer dat risico zich voordoet. |
| jurisdictie-2 | Blootstelling aan niet-EU-recht | pve | Dekt het risico dat een niet-Europese overheid via haar eigen recht gegevens kan opeisen bij de leverancier. | kan-markt-beperken | nee | Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn. |
| subverwerkers-2 | Subverwerkers en onderaannemers | contract | Dekt het risico dat onderaannemers dezelfde eisen niet naleven of buiten de EER gegevens verwerken. | alleen-verwerker | nee | De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. |
| dataoverdracht | Overdracht van gegevens | contract | Dekt het risico dat de opdrachtgever bij einde van de overeenkomst zijn gegevens niet of onbruikbaar terugkrijgt. | geen | nee | Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. |
| exitplan-1 | Exitplan | pve | Dekt het risico van afhankelijkheid van een leverancier zonder uitstapweg. | geen | nee | Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten. |
| vernietiging | Vernietiging van gegevens | contract | Dekt het risico dat gegevens na afloop bij de leverancier achterblijven. | alleen-verwerker | nee | De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar. |
| prijs | Prijs en facturering | contract | Dekt het risico van onvoorziene kosten en prijsstijgingen tijdens de looptijd. | geen | nee | Vast onderdeel van elke overeenkomst. |
| aansprakelijkheid | Aansprakelijkheid en verzekering | contract | Dekt het risico dat schade door een datalek of storing niet op de veroorzaker kan worden verhaald. | geen | nee | GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens kan een hoger bedrag passen; dat is een keuze voor de jurist. |
| beeindiging-2 | Opzegging en ontbinding | contract | Dekt het risico dat de opdrachtgever niet kan stoppen bij een datalek, sanctie of wijziging van zeggenschap. | geen | nee | De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. |
| ict-exit-data-act | Overstappen naar een andere aanbieder | contract | Dekt het risico dat de opdrachtgever bij het overstappen naar een andere clouddienst wordt gehinderd (Data Act). | geen | ja | Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken. |
| ict-subverwerkers | Subverwerkers en wijzigingen | contract | Dekt het risico dat een clouddienst ongemerkt onderaannemers gebruikt die persoonsgegevens zien. | alleen-verwerker | nee | Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten. |
| ict-beschikbaarheid | Beschikbaarheid, herstel en servicecredits | pve | Dekt het risico dat een essentiele ICT-dienst uitvalt waar de NIS2-plicht op rust. | alleen-nis2 | vraag: nis2 | Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar. |
| ict-ai-geen-training | Geen gebruik van onze gegevens om modellen te trainen | contract | Dekt het risico dat gegevens van de opdrachtgever worden gebruikt om modellen van de leverancier te trainen. | alleen-verwerker | nee | Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel. |
| ict-open-standaarden | Open standaarden | pve | Dekt het risico dat gegevens vastzitten in een gesloten formaat. | geen | vraag: aanbesteder | Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel. |
| ict-toegankelijkheid | Digitale toegankelijkheid | pve | Dekt het risico dat inwoners met een beperking de dienst niet kunnen gebruiken. | geen | vraag: digitale-dienst | Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever. |
| ict-soc-meldplicht | Melden van incidenten en datalekken | pve | Dekt het risico dat een aanval op de leverancier pas laat bij de opdrachtgever bekend wordt. | alleen-verwerker | nee | De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft. |
| ict-leverancier-supply | Productzekerheid en kwetsbaarhedenbeheer | contract | Dekt het risico dat een aanval via de leveranciersketen de opdrachtgever bereikt. | alleen-nis2 | vraag: nis2 | Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk. |
| arch-bewaren-vernietigen | Bewaren, vernietigen en overbrengen van archiefbescheiden | contract | Dekt het risico dat archiefstukken in strijd met de Archiefwet worden bewaard of vernietigd. | geen | ja | Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat. |
| accountant-controle | Medewerking aan accountantscontrole | geschiktheid | Dekt het risico dat de jaarrekening niet controleerbaar is door ontbrekende gegevens of toegang. | geen | ja | Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken. |
| sanctiebestendigheid | Bestendigheid tegen sancties en blokkades | pve | Dekt het risico dat de dienst stopt doordat een buitenlandse overheid sancties of handelsbeperkingen oplegt aan de leverancier. | kan-markt-beperken | nee | Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort. |
| buitenlandse-bevelen | Buitenlandse bevelen en de CLOUD Act | contract | Dekt het risico dat een buitenlandse bevel persoonsgegevens bij de leverancier opeist zonder dat de opdrachtgever het weet. | kan-markt-beperken | nee | Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken. |
| combinatievorming | Combinaties en onderaanneming toestaan | gunning | Dekt het risico dat te weinig Europese aanbieders alleen kunnen inschrijven, en stimuleert samenwerking in een combinatie. | geen | nee | Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar. |
| gunning-soevereiniteit | Gunningscriterium soevereiniteit boven het minimum | gunning | Dekt het risico dat inschrijvers boven het minimumniveau niet worden beloond, waardoor de markt niet gestimuleerd wordt. | geen | nee | Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is. |
| exit-portabiliteit | Exit en portabiliteit met open standaarden | pve | Dekt het risico dat gegevens bij de uitstap niet in een bruikbaar formaat worden overgedragen. | geen | nee | Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar. |
| dpf-onafhankelijk | Geen afhankelijkheid van het Data Privacy Framework | pve | Dekt het risico dat doorgifte naar de VS blijft steunen op een besluit dat kan worden ingetrokken. | kan-markt-beperken | nee | Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen. |
| bijlage-a | Bijlage A: Gegevens in dit contract | contract | Dekt het risico dat onduidelijk is voor welke gegevens en op welk niveau het contract geldt. | geen | nee | Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. |
| bijlage-b | Bijlage B: Verwerkersovereenkomst (kern) | contract | Dekt het risico dat verwerkingen en doelen niet vastliggen, wat de verwerkersovereenkomst onbruikbaar maakt. | alleen-verwerker | nee | De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen. |
| bijlage-c | Bijlage C: Service levels | contract | Dekt het risico dat dienstniveaus niet meetbaar zijn, waardoor ze niet af te dwingen zijn. | geen | nee | Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. |
| bijlage-d | Bijlage D: Subverwerkers en locaties | contract | Dekt het risico dat de lijst van onderaannemers niet bekend is of niet wordt bijgehouden. | alleen-verwerker | nee | Zonder deze lijst is het niveau van de keten niet te beoordelen. |
| bijlage-e | Bijlage E: Soevereiniteitsverklaring | contract | Dekt het risico dat bewijsstukken van het niveau niet als vaste bijlage bij het contract zijn gevoegd. | geen | nee | De vijf punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader. |
| bijlage-f | Bijlage F: Exitplan | contract | Dekt het risico dat het beveiligingsniveau, de maatregelen en meldprocedure niet vastliggen. | geen | nee | Op niveau 3 en 4 wordt het plan jaarlijks getest. |

## Afvallers met reden

Eisen die bij een andere tendersoort horen (27) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).

### Vervalt door de scope (0)

Geen.

### Vervalt door de omvang van de inkoop (3)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| percelen-datacompartiment | Percelen per datacompartiment | R-OMVANG | Vervalt: percelen per datacompartiment heeft pas zin bij meerdere applicaties met een verschillend profiel; deze inkoop heeft 1 applicatie(s), omvangklasse klein. |
| groeipad-seal | Groeipad naar een hoger SEAL-niveau binnen de looptijd | R-OMVANG | Vervalt: deze eis legt een zwaar beheer-, test- of bewijstraject op dat pas in verhouding staat bij een inkoop van 20 of meer applicaties; hier 1 applicatie(s), omvangklasse klein. |
| bewijs-actueel | Actueel bewijs en jaarlijkse herijking | R-OMVANG | Vervalt: deze eis legt een zwaar beheer-, test- of bewijstraject op dat pas in verhouding staat bij een inkoop van 20 of meer applicaties; hier 1 applicatie(s), omvangklasse klein. |

### Vervalt door de datasoort (0)

Geen.

### Vervalt door een wettelijke voorwaarde (0)

Geen.

### Vervangen door een strengere variant op dit niveau (16)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| geen-persoonsgegevens | Geen persoonsgegevens | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-0). |
| locatie-1 | Plaats van verwerking | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| beveiliging-0 | Informatiebeveiliging | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-0). |
| versleuteling-1 | Versleuteling | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| audit-1 | Controle | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| subverwerkers-1 | Subverwerkers en onderaannemers | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| beeindiging-0 | Opzegging en ontbinding | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| open-data-hergebruik | Hergebruik en open data | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| bouw-uav-2012 | Toepassing van UAV 2012 en uitvoeringsvoorwaarden | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| social-return | Social return | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| cao-naleving | Naleving cao en arbeidsvoorwaarden | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| wagen-zero-emissie | Schone voertuigen | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| inhuur-waadi | Uitzendkrachten en registratie | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| inhuur-tarieven | Maximumtarieven en rapportage | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| ov-concessie | Concessie, reisinformatie en vervoerderverplichtingen | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| ws-dijk-aanbesteding | Prestatiecontract en risicoverdeling bij dijkversterking | R-NIVEAU | Op SEAL-2 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |

### Geldt pas op een ander niveau (27)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| locatie-4 | Plaats van verwerking | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is de volledige opslag en verwerking binnen de EU, inclusief metagegevens en back-ups, niet vereist. |
| versleuteling-3 | Versleuteling en sleutelbeheer | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is verzwaarde versleuteling en sleutelbeheer niet in verhouding tot het risico. |
| personeel | Personeel en beheer | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is beheer uitsluitend vanuit de EU niet vereist. |
| audit-4 | Controle en audits | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is een frequente, ook onaangekondigde controle niet in verhouding tot het risico. |
| jurisdictie-3 | Zeggenschap en rechtsmacht | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is een vestiging en zeggenschap binnen de EU niet vereist. |
| zeggenschap | Wijziging van zeggenschap | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is een meldplicht bij overname niet in verhouding tot het risico. |
| keten-3 | Inzicht in de keten | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is een overzicht van softwareonderdelen en diensten van derden niet vereist. |
| keten-4 | Keten zonder kritieke afhankelijkheden buiten de EU | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is een volledige ketenanalyse met kritieke afhankelijkheden niet in verhouding tot het risico. |
| exitplan-3 | Exitplan | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 volstaat het eenvoudige exitplan. |
| brp-verstrekkingsbeperking | Geheim adres en verstrekkingsbeperking | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen beschermde adressen in de gegevens. |
| reisdocument-biometrie | Biometrische gegevens bij reisdocumenten | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen biometrische gegevens. |
| cam-gemeentewet | Grondslag, bewaartermijn en inzage cameratoezicht | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is cameratoezicht niet aan de orde. |
| boa-bevoegdheden | Bevoegdheden en verantwoording BOA-uitrusting | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is er geen opsporingsapparatuur. |
| politiegegevens-verwerker | Verwerking van politiegegevens | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen politiegegevens. |
| bibob-geheimhouding | Vertrouwelijk omgaan met Bibob-adviezen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen Bibob-adviezen. |
| rijk-vir-bi | Gerubriceerde informatie en screening | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is er geen gerubriceerde informatie. |
| rijk-wiv | Geheimhouding rond inlichtingen- en veiligheidsdiensten | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 zijn er geen gegevens van inlichtingen- en veiligheidsdiensten. |
| diplomatiek-onschendbaar | Onschendbaarheid van diplomatieke berichten | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 zijn er geen diplomatieke berichten. |
| rijk-geheimhouding-belasting | Geheimhouding belastinggegevens | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen belastinggegevens. |
| suwinet-toegang | Toegang tot Suwinet en gegevens van uitvoeringsorganisaties | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is er geen koppeling met Suwinet. |
| rijk-digid-betrouwbaarheid | Betrouwbaarheid van digitale identiteitsmiddelen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is er geen digitale identiteit voor burgers. |
| rijk-pdirekt-personeel | Personeelsgegevens van ambtenaren | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen bijzondere personeelsgegevens. |
| ws-ot-beveiliging | Beveiliging van operationele technologie | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is er geen besturingssysteem van kunstwerken. |
| ws-waterkering-gegevens | Gegevens over primaire waterkeringen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 zijn er geen gegevens over primaire waterkeringen. |
| marktconsultatie | Marktconsultatie bij zware eisen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is de leveranciersmarkt groot genoeg en is een aparte consultatie niet in verhouding. |
| ketenafhankelijkheid-laag | Afhankelijkheden per laag en niet-EU-aandeel | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 volstaat het overzicht van onderaannemers uit artikel "Subverwerkers en onderaannemers". |
| europese-jurisdictie-uitsluiting | Europese jurisdictie als toelatingseis bij vitale diensten | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 of bij een niet-vitale dienst volstaat weging via het gunningscriterium. |
