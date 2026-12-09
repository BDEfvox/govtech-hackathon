# Hosting en Technisch Applicatiebeheer (HenT), gemeente Amsterdam (TenderNed TN-534511)

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
Gegenereerd door `regels/maak_casussen.py` met `regels/selecteer.py`, zonder taalmodel. Bron: `cases/tenderned-hent-amsterdam.md`.

## Invoer

- **Niveau: SEAL-3 (AANNAME).** Aanname: 126 applicaties, waaronder bijzondere persoonsgegevens en processen van de IBD-lijst. Per applicatie kan het profiel afwijken; voor de hostinglaag geldt het hoogste. De DACC-matrix kan anders uitvallen.
- **Tendersoort:** ict-datacenter, ict-beheer
- **Scope:** hosting, beheer. Hosting (servers, opslag, back-up) en technisch applicatiebeheer voor 126 applicaties van de gemeente; leverancier bewaart en beheert productiegegevens. Advies- en projectdiensten zitten er ook in, maar de hostinglaag bepaalt de eisenset.
- **Omvang (R-OMVANG):** applicaties: 126, organisaties: 1; klasse groot
- **Veldgroepen:** bsn, gezondheid, naam, adres; **datasoorten (direct):** -

## Uitkomst

- Bibliotheek: 119 eisen. **Gekozen: 50.** Afgevallen: 69.
- Afgevallen naar groep: andere-tendersoort 38, hoger-niveau 6, vervangen 25
- Wettelijk-altijd gekozen: 1 (nooit afgevallen op scope, datasoort of voorwaarde).
- Open vragen (wettelijke voorwaarde nog niet beantwoord): 2.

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
| versleuteling-3 | Versleuteling en sleutelbeheer | pve | Dekt het risico dat een buitenlandse overheid of leverancier gegevens kan lezen: de sleutel blijft bij de opdrachtgever of in Nederland. | geen | nee | Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen. |
| backup | Back-up en herstel | pve | Dekt het risico van dataverlies door storing, ransomware of fout van de leverancier. | geen | nee | Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. |
| personeel | Personeel en beheer | geschiktheid | Dekt het risico dat personeel met toegang tot gevoelige gegevens misbruik maakt of onder druk wordt gezet. | kan-markt-beperken (Toegang tot gegevens op dit niveau zonder screening van personeel laat een kwaadwillende medewerker ongezien bij gevoelige gegevens; de eis geldt alleen voor wie werkelijk toegang heeft.) | nee | Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig. |
| audit-2 | Controle en audits | pve | Dekt het risico dat controle alleen op papier plaatsvindt, terwijl de werkelijke naleving niet wordt getoetst. | alleen-verwerker | nee | GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen. |
| beschikbaarheid | Beschikbaarheid | pve | Dekt het risico dat de dienst uitvalt en de opdrachtgever zijn taak niet kan uitvoeren. | geen | nee | Hilversum eist 99,5 procent per maand. |
| helpdesk | Ondersteuning en afspraken | pve | Dekt het risico dat storingen of vragen niet binnen redelijke tijd worden opgepakt. | geen | nee | Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. |
| verzoeken | Verzoeken van buitenlandse autoriteiten | contract | Dekt het risico dat inzage- of verwijderverzoeken van betrokkenen niet binnen de AVG-termijn kunnen worden afgehandeld. | geen | nee | De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. Deze eis maakt zichtbaar wanneer dat risico zich voordoet. |
| jurisdictie-3 | Zeggenschap en rechtsmacht | pve | Dekt het risico dat een vreemde overheid via het recht van de leverancier, ook buiten de EER, toegang tot gegevens afdwingt. | kan-markt-beperken | nee | Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht. |
| zeggenschap | Wijziging van zeggenschap | pve | Dekt het risico dat een niet-Europese eigenaar of moeder zeggenschap uitoefent over de dienst of de gegevens. | kan-markt-beperken | nee | Een overname kan het niveau van de dienst in één keer verlagen. De opdrachtgever moet dan weg kunnen. |
| subverwerkers-2 | Subverwerkers en onderaannemers | contract | Dekt het risico dat onderaannemers dezelfde eisen niet naleven of buiten de EER gegevens verwerken. | alleen-verwerker | nee | De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. |
| keten-3 | Inzicht in de keten | pve | Dekt het risico dat de dienst steunt op een onderdeel waarvan de leverancier buiten Europees bereik valt. | kan-markt-beperken | nee | GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien. |
| dataoverdracht | Overdracht van gegevens | contract | Dekt het risico dat de opdrachtgever bij einde van de overeenkomst zijn gegevens niet of onbruikbaar terugkrijgt. | geen | nee | Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. |
| exitplan-3 | Exitplan | pve | Dekt het risico dat overstappen onmogelijk is door vendor lock-in of een leverancier die onder buitenlandse druk stopt. | kan-markt-beperken | nee | Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan. |
| vernietiging | Vernietiging van gegevens | contract | Dekt het risico dat gegevens na afloop bij de leverancier achterblijven. | alleen-verwerker | nee | De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar. |
| prijs | Prijs en facturering | contract | Dekt het risico van onvoorziene kosten en prijsstijgingen tijdens de looptijd. | geen | nee | Vast onderdeel van elke overeenkomst. |
| aansprakelijkheid | Aansprakelijkheid en verzekering | contract | Dekt het risico dat schade door een datalek of storing niet op de veroorzaker kan worden verhaald. | geen | nee | GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens kan een hoger bedrag passen; dat is een keuze voor de jurist. |
| beeindiging-2 | Opzegging en ontbinding | contract | Dekt het risico dat de opdrachtgever niet kan stoppen bij een datalek, sanctie of wijziging van zeggenschap. | geen | nee | De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. |
| ict-exit-data-act | Overstappen naar een andere aanbieder | contract | Dekt het risico dat de opdrachtgever bij het overstappen naar een andere clouddienst wordt gehinderd (Data Act). | geen | ja | Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken. |
| ict-beschikbaarheid | Beschikbaarheid, herstel en servicecredits | pve | Dekt het risico dat een essentiele ICT-dienst uitvalt waar de NIS2-plicht op rust. | alleen-nis2 | vraag: nis2 | Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar. |
| ict-escrow | Broncode-escrow en continuïteit | pve | Dekt het risico dat maatwerksoftware onbruikbaar wordt als de leverancier stopt. | kan-markt-beperken | nee | Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht. |
| ict-soc-meldplicht | Melden van incidenten en datalekken | pve | Dekt het risico dat een aanval op de leverancier pas laat bij de opdrachtgever bekend wordt. | alleen-verwerker | nee | De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft. |
| ict-leverancier-supply | Productzekerheid en kwetsbaarhedenbeheer | contract | Dekt het risico dat een aanval via de leveranciersketen de opdrachtgever bereikt. | alleen-nis2 | vraag: nis2 | Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk. |
| sanctiebestendigheid | Bestendigheid tegen sancties en blokkades | pve | Dekt het risico dat de dienst stopt doordat een buitenlandse overheid sancties of handelsbeperkingen oplegt aan de leverancier. | kan-markt-beperken | nee | Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort. |
| buitenlandse-bevelen | Buitenlandse bevelen en de CLOUD Act | contract | Dekt het risico dat een buitenlandse bevel persoonsgegevens bij de leverancier opeist zonder dat de opdrachtgever het weet. | kan-markt-beperken | nee | Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken. |
| combinatievorming | Combinaties en onderaanneming toestaan | gunning | Dekt het risico dat te weinig Europese aanbieders alleen kunnen inschrijven, en stimuleert samenwerking in een combinatie. | geen | nee | Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar. |
| percelen-datacompartiment | Percelen per datacompartiment | pve | Dekt het risico dat een hoog niveau voor de hele opdracht wordt geeist terwijl het voor een klein deel nodig is. | geen | nee | Niet alle gegevens in één systeem hebben hetzelfde niveau nodig. Met percelen kan de gevoelige laag bij een Europese aanbieder en de rest bij een andere partij. Dat houdt de eisen in verhouding. |
| marktconsultatie | Marktconsultatie bij zware eisen | pve | Dekt het risico dat een niveau wordt geeist dat de markt niet kan leveren, waardoor de aanbesteding mislukt. | geen | nee | De Europese markt is nog niet voor alle onderdelen klaar voor SEAL-3 en SEAL-4. Een eis die niemand kan leveren, levert niets op. Een consultatie laat dat vooraf zien. |
| groeipad-seal | Groeipad naar een hoger SEAL-niveau binnen de looptijd | gunning | Dekt het risico dat een hoog niveau nu niet haalbaar is, door een groeipad naar een hoger niveau mogelijk te maken. | geen | nee | De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn. |
| gunning-soevereiniteit | Gunningscriterium soevereiniteit boven het minimum | gunning | Dekt het risico dat inschrijvers boven het minimumniveau niet worden beloond, waardoor de markt niet gestimuleerd wordt. | geen | nee | Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is. |
| exit-portabiliteit | Exit en portabiliteit met open standaarden | pve | Dekt het risico dat gegevens bij de uitstap niet in een bruikbaar formaat worden overgedragen. | geen | nee | Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar. |
| dpf-onafhankelijk | Geen afhankelijkheid van het Data Privacy Framework | pve | Dekt het risico dat doorgifte naar de VS blijft steunen op een besluit dat kan worden ingetrokken. | kan-markt-beperken | nee | Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen. |
| ketenafhankelijkheid-laag | Afhankelijkheden per laag en niet-EU-aandeel | pve | Dekt het risico dat een lager gelegen onderdeel (hosting, software) onder niet-Europees recht valt, terwijl de bovenste laag Europees lijkt. | kan-markt-beperken | nee | Een Europese naam zegt niet wie de technologie levert. Alleen per laag zie je waar de afhankelijkheid zit. |
| bewijs-actueel | Actueel bewijs en jaarlijkse herijking | geschiktheid | Dekt het risico dat een inschrijver een niveau claimt met een verouderd of ontbrekend certificaat. | kan-markt-beperken (Zonder actueel bewijs van de gestelde niveaus is niet te toetsen of de overige eisen worden gehaald; het bewijs is een geldig document, geen extra bijzondere eis.) | nee | Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu. |
| europese-jurisdictie-uitsluiting | Europese jurisdictie als toelatingseis bij vitale diensten | pve | Dekt het risico dat een niet-Europese aanbieder met een Europese tussenlaag toch onder vreemd recht blijft vallen. | kan-markt-beperken | nee | Voor vitale diensten is Europese rechtsmacht een randvoorwaarde. Een uitsluiting moet daarom vooraf in het bestek staan en onderbouwd zijn. |
| bijlage-a | Bijlage A: Gegevens in dit contract | contract | Dekt het risico dat onduidelijk is voor welke gegevens en op welk niveau het contract geldt. | geen | nee | Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. |
| bijlage-b | Bijlage B: Verwerkersovereenkomst (kern) | contract | Dekt het risico dat verwerkingen en doelen niet vastliggen, wat de verwerkersovereenkomst onbruikbaar maakt. | alleen-verwerker | nee | De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen. |
| bijlage-c | Bijlage C: Service levels | contract | Dekt het risico dat dienstniveaus niet meetbaar zijn, waardoor ze niet af te dwingen zijn. | geen | nee | Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. |
| bijlage-d | Bijlage D: Subverwerkers en locaties | contract | Dekt het risico dat de lijst van onderaannemers niet bekend is of niet wordt bijgehouden. | alleen-verwerker | nee | Zonder deze lijst is het niveau van de keten niet te beoordelen. |
| bijlage-e | Bijlage E: Soevereiniteitsverklaring | contract | Dekt het risico dat bewijsstukken van het niveau niet als vaste bijlage bij het contract zijn gevoegd. | geen | nee | De vijf punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader. |
| bijlage-f | Bijlage F: Exitplan | contract | Dekt het risico dat het beveiligingsniveau, de maatregelen en meldprocedure niet vastliggen. | geen | nee | Op niveau 3 en 4 wordt het plan jaarlijks getest. |

## Afvallers met reden

Eisen die bij een andere tendersoort horen (38) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).

### Vervalt door de scope (0)

Geen.

### Vervalt door de omvang van de inkoop (0)

Geen.

### Vervalt door de datasoort (0)

Geen.

### Vervalt door een wettelijke voorwaarde (0)

Geen.

### Vervangen door een strengere variant op dit niveau (25)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| geen-persoonsgegevens | Geen persoonsgegevens | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-0). |
| locatie-1 | Plaats van verwerking | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| beveiliging-0 | Informatiebeveiliging | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-0). |
| versleuteling-1 | Versleuteling | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| versleuteling-2 | Versleuteling en sleutelbeheer | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| audit-1 | Controle | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| jurisdictie-2 | Blootstelling aan niet-EU-recht | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| subverwerkers-1 | Subverwerkers en onderaannemers | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| exitplan-1 | Exitplan | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| beeindiging-0 | Opzegging en ontbinding | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| ict-datakwaliteit-terugmelden | Gegevens uit basisregistraties gebruiken en terugmelden | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| open-data-hergebruik | Hergebruik en open data | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| bouw-uav-2012 | Toepassing van UAV 2012 en uitvoeringsvoorwaarden | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| bouw-ketenaansprakelijkheid | Ketenaansprakelijkheid loonheffingen | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| mvi-duurzaamheid | Duurzaamheidseisen en levenscycluskosten | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| social-return | Social return | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| cao-naleving | Naleving cao en arbeidsvoorwaarden | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| wagen-zero-emissie | Schone voertuigen | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| inhuur-dba | Arbeidsrelatie, zzp en schijnzelfstandigheid | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| inhuur-waadi | Uitzendkrachten en registratie | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| inhuur-tarieven | Maximumtarieven en rapportage | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| accountant-controle | Medewerking aan accountantscontrole | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| ov-concessie | Concessie, reisinformatie en vervoerderverplichtingen | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |
| subsidie-awb | Voorwaarden en terugvordering van subsidies | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-2). |
| ws-dijk-aanbesteding | Prestatiecontract en risicoverdeling bij dijkversterking | R-NIVEAU | Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-1). |

### Geldt pas op een ander niveau (6)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| locatie-4 | Plaats van verwerking | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is de volledige opslag en verwerking binnen de EU, inclusief metagegevens en back-ups, niet vereist. |
| audit-4 | Controle en audits | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is een frequente, ook onaangekondigde controle niet in verhouding tot het risico. |
| keten-4 | Keten zonder kritieke afhankelijkheden buiten de EU | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is een volledige ketenanalyse met kritieke afhankelijkheden niet in verhouding tot het risico. |
| rijk-vir-bi | Gerubriceerde informatie en screening | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 is er geen gerubriceerde informatie. |
| rijk-wiv | Geheimhouding rond inlichtingen- en veiligheidsdiensten | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 zijn er geen gegevens van inlichtingen- en veiligheidsdiensten. |
| diplomatiek-onschendbaar | Onschendbaarheid van diplomatieke berichten | R-NIVEAU | Geldt pas vanaf SEAL-4: Onder niveau 4 zijn er geen diplomatieke berichten. |
