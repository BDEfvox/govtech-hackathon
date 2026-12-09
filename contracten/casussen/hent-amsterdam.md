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

- Bibliotheek: 141 eisen. **Gekozen: 73.** Afgevallen: 68.
- Afgevallen naar groep: andere-tendersoort 37, hoger-niveau 6, vervangen 25
- Wettelijk-altijd gekozen: 1 (nooit afgevallen op scope, datasoort of voorwaarde).
- Kern-eisen gekozen (R-KERN, vallen alleen af op niveau): 35.
- Open vragen (wettelijke voorwaarde nog niet beantwoord): 2.

## Gekozen eisen

| Id | Eis | Wettelijk altijd | Reden |
|---|---|---|---|
| begrippen | Begrippen | nee | Zonder definities is te veel rekbaar: waar Gegevens, Toegang en Leverancier ophouden, begint de maas. Dit artikel maakt ze zo breed dat de rest van het contract ze niet meer kan ontlopen. |
| antiomzeiling | Geen omzeiling | nee | Elke eis kan met een constructie worden omzeild die de letter volgt en de strekking negeert. Deze algemene bepaling laat de strekking leidend zijn en legt de bewijslast bij Leverancier. |
| voorwerp | Voorwerp van de overeenkomst | nee | Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan alle Gegevens in plaats van aan een lijst, zodat logs, telemetrie en afgeleide gegevens er niet buiten vallen. Leden 3 en 4 regelen een latere hogere classificatie. |
| rangorde | Rangorde van documenten | nee | Zonder rangorde is onduidelijk welke tekst wint. De opzet van Haagse en Hilversumse stukken laat gaten: de Inschrijving staat te laag, een eigen verwerkersovereenkomst van de leverancier kan winnen en online voorwaarden worden niet genoemd. Deze tekst dicht die gaten. |
| duur | Duur | nee | Een vaste looptijd met verlengopties is gebruikelijk. Zonder lid 3 kan een wijziging in recht na gunning de opdrachtgever vastzetten. Lid 2 voorkomt dat de leverancier de duur eenzijdig verlengt. |
| voorwaarden | Toepasselijke voorwaarden | nee | Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst blijft daardoor kort. De leden 2, 4 en 5 sluiten de wegen af waarlangs voorwaarden van de leverancier of een buitenlands bevel het contract alsnog kunnen uithollen. |
| verwerkersrelatie | Verwerkersrelatie | nee | Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker. Leverancier kan zich niet achter een eigen rol als verantwoordelijke verschuilen en kan de verwerkersovereenkomst niet als vrijbrief gebruiken. |
| doelbinding | Gebruik van gegevens | nee | Lid 1 volgt de AVG en de Hilversumse eis. De overige leden sluiten het gebruik van telemetrie, afgeleide gegevens, AI-training en menselijke beoordeling uit; die vallen bij een smalle definitie van gegevens buiten de eis. |
| telemetrie | Telemetrie en servicegegevens | nee | Telemetrie, crashrapporten en licentiecontroles zijn de praktische route waarlangs gegevens bij een leverancier komen zonder dat iemand ze zo noemt. Een apart artikel sluit die route af. |
| geheimhouding | Geheimhouding | nee | GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen. De tekst zorgt dat de plicht ook geldt voor de hele keten en niet kan worden doorbroken door een buitenlands bevel. |
| locatie-2 | Plaats van verwerking | nee | Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups, logs, beheer en support binnen de ruimte blijven. Lezen op afstand is geen opslag, maar wel Toegang; de tekst sluit die uitweg af. |
| beveiliging-1 | Informatiebeveiliging | nee | Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Zonder reikwijdte tot de hele keten zegt een certificaat weinig. |
| incidenten | Beveiligingsincidenten | nee | De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt. Een smal begrip incident liet bevelen, groepsmaatschappijen en sleutelverlies buiten de melding. |
| versleuteling-3 | Versleuteling en sleutelbeheer | nee | Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen. Een sleutel in beheer bij de leverancier of een kopie bij zijn moeder maakt die bescherming leeg. |
| backup | Back-up en herstel | nee | Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. Een back-up op een andere locatie of met andere sleutels is anders de achterdeur voor alle eisen. |
| personeel | Personeel en beheer | nee | Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig, en personeel van een EU-dochter dat instructies van een buitenlandse moeder volgt, telt niet. |
| audit-2 | Controle en audits | nee | GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen. De tekst dekt de hele keten en laat de leverancier niet bepalen wat nodig is. |
| bewijs | Bewijs en toetsing | nee | Veel eisen vragen een verklaring of aantonen, zonder te zeggen wat de leverancier overlegt, wie controleert en hoe vaak. Zonder bewijsmiddel per eis blijft een eis een belofte. |
| beschikbaarheid | Beschikbaarheid | nee | Hilversum eist 99,5 procent per maand. Zonder meetmethode, vergoeding en ontbindingsrecht is de garantie vrijblijvend. |
| helpdesk | Ondersteuning en afspraken | nee | Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. Support is de praktische route voor Toegang vanuit het buitenland; die route moet in het contract dicht zijn. |
| logboek | Logboek van toegang | nee | Zonder een logboek dat de leverancier niet kan aanpassen, is niet te zien of de eisen over Toegang worden nageleefd. De opdrachtgever moet het logboek zelf beheren. |
| toegang | Toegang tot de gegevens | nee | Dit is de kern van de eisen: alleen de opdrachtgever kan bij de gegevens. Het artikel stelt dat uitdrukkelijk, ook tegenover de eigen groep van de leverancier. |
| verzoeken | Verzoeken van buitenlandse autoriteiten | nee | De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. De oorspronkelijke eis maakte melding afhankelijk van wat de wet toelaat en aanvechten van wat mogelijk is. Dat liet de leverancier zelf bepalen wat hij deed. |
| conflict-van-recht | Buitenlands recht en overmacht | nee | Frasen als voor zover de wet dat toelaat en redelijke inspanning maken een eis vrijblijvend. Dit artikel zorgt dat de leverancier zich nooit kan beroepen op een buitenlands bevel of een sanctie. |
| meldplichten | Meldplichten | nee | Een meldplicht met het voorbehoud voor zover de wet dat toelaat is waardeloos als de wet juist melden verbiedt. Dit artikel vervangt de melding dan door een vaste verklaring van de bestuurders (warrant canary) en geeft een gevolg bij uitblijven. |
| opschortingsmiddel | Geen uitschakeling op afstand | nee | Een kill switch of licentiecontrole is de snelste manier om een dienst stil te leggen als een buitenlandse overheid dat wil. Dit artikel sluit die route af, ook voor de fabrikant achter de leverancier. |
| jurisdictie-3 | Zeggenschap en rechtsmacht | nee | Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht van de hele groep, niet alleen van de contractpartij. Een EU-bv met een buitenlandse moeder voldeed formeel aan de oude tekst. |
| zeggenschap | Wijziging van zeggenschap | nee | Een overname kan het niveau van de dienst in een keer verlagen. De opdrachtgever moet er dan op tijd van weten, weg kunnen en kunnen voorkomen dat de nieuwe eigenaar ondertussen al toegang heeft. |
| kettingbeding | Doorleggen aan onderaannemers | nee | Een eis die alleen voor de contractpartij geldt, is te omzeilen door een onderaannemer. Een kettingbeding legt dezelfde eis op elke schakel. |
| subverwerkers-2 | Subverwerkers en onderaannemers | nee | De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. Een Onderaannemer is breder dan een subverwerker en omvat de eigen groep van de leverancier. |
| keten-3 | Inzicht in de keten | nee | GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien. Zonder verificatie en termijn is de opgave van de leverancier zelf het enige bewijs. |
| dataoverdracht | Overdracht van gegevens | nee | Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. Zonder verbod op achterhouden en zonder een volledig begrip van gegevens zit er een gat in de uitstap. |
| exitplan-3 | Exitplan | nee | Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan. De omvang van de inkoop verandert niets aan het risico van de gegevens. |
| vernietiging | Vernietiging van gegevens | nee | De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar. Vernietigen voordat de overdracht is gelukt kan juist tot verlies leiden. |
| prijs | Prijs en facturering | nee | Vast onderdeel van elke overeenkomst. Zonder lid 1 en 2 kan de leverancier de kosten van de soevereiniteitseisen later doorberekenen. |
| aansprakelijkheid | Aansprakelijkheid en verzekering | nee | GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens en soevereiniteitsschendingen staat de schade daar niet mee in verhouding. Het hogere bedrag is een keuze voor de jurist. |
| sancties | Sancties | nee | Zonder sanctie is een eis een wens. Alleen geheimhouding had een boete en ontbinding dekte niet alle soevereiniteitsartikelen. Dit artikel is het centrale stelsel van herstel, boete, opschorting, ontbinding en exit op kosten van de leverancier. Bedragen zijn invulpunten. |
| overdracht | Overdracht van de overeenkomst | nee | Een overdracht binnen de groep of een bedrijfsoverdracht kan de leverancier vervangen door een partij die niet aan de eisen voldoet. Het aanbestedingsrecht legt aan vervanging na gunning eigen grenzen. |
| beeindiging-2 | Opzegging en ontbinding | nee | De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. De oude tekst noemde alleen een deel van de artikelen; sleutels, personeel, audit en exit stonden er niet in. |
| ict-exit-data-act | Overstappen naar een andere aanbieder | ja | Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken. |
| ict-subverwerkers | Subverwerkers en wijzigingen | nee | Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten. |
| ict-beschikbaarheid | Beschikbaarheid, herstel en servicecredits | vraag: nis2 | Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar. |
| ict-ai-geen-training | Geen gebruik van onze gegevens om modellen te trainen | nee | Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel. |
| ict-escrow | Broncode-escrow en continuïteit | nee | Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht. |
| ict-soc-meldplicht | Melden van incidenten en datalekken | nee | De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft. |
| ict-leverancier-supply | Productzekerheid en kwetsbaarhedenbeheer | vraag: nis2 | Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk. |
| ict-telemetrie-uitgaand | Telemetrie, diagnostiek en servicegegevens | nee | Telemetrie, crashrapporten en licentiecontroles zijn een route waarlangs gegevens de EU verlaten, ook als de dienst zelf in de EU draait. |
| ict-geen-uitschakeling | Geen uitschakeling op afstand en een licentie die niet kan vervallen | nee | Een leverancier of zijn moedermaatschappij kan een dienst stilleggen door een licentie in te trekken of een functie uit te zetten. Dat moet contractueel en technisch zijn uitgesloten. |
| ict-noodtoegang-support | Ondersteuning en noodtoegang | nee | Een ondersteuningssessie is de gewone route waarlangs personeel van buiten de EU bij gegevens kan komen. |
| ict-toegangslogging | Vastlegging van alle toegang door Leverancier | nee | Zonder eigen, onveranderbare logging kan een opdrachtgever niet zien wie bij haar gegevens is geweest. |
| ict-sleutels-hsm | Sleutels, HSM en sleutelketen | nee | Wie de sleutels heeft, bepaalt wie de gegevens kan lezen. De sleutelketen bestaat uit meer dan de sleutel zelf. |
| ict-modelhosting-eu | Hosting en zeggenschap van AI-modellen binnen de EU | nee | Een model in de EU dat via een API van de moedermaatschappij in de VS wordt aangeroepen, haalt het doel van de eis onderuit. |
| ict-step-in | Overname van de dienst, het beheer en de sleutels | nee | Alleen een recht op nakoming helpt niet als de dienst al weg is. Een opdrachtgever moet de dienst kunnen overnemen. |
| ict-technische-zelfstandigheid | Zelfstandige dienst zonder afhankelijkheid van de groep buiten de EU | nee | Een dienst met een Europees label kan feitelijk door de moeder buiten de EU worden bestuurd. |
| ict-geen-achterdeur | Geen achterdeur en geen medewerking aan onderschepping | nee | Een bevel kan ook gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens. |
| sanctiebestendigheid | Bestendigheid tegen sancties en blokkades | nee | Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort. |
| buitenlandse-bevelen | Buitenlandse bevelen en de CLOUD Act | nee | Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken. |
| combinatievorming | Combinaties en onderaanneming toestaan | nee | Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar. |
| percelen-datacompartiment | Percelen per datacompartiment | nee | Niet alle gegevens in één systeem hebben hetzelfde niveau nodig. Met percelen kan de gevoelige laag bij een Europese aanbieder en de rest bij een andere partij. Dat houdt de eisen in verhouding. |
| marktconsultatie | Marktconsultatie bij zware eisen | nee | De Europese markt is nog niet voor alle onderdelen klaar voor SEAL-3 en SEAL-4. Een eis die niemand kan leveren, levert niets op. Een consultatie laat dat vooraf zien. |
| groeipad-seal | Groeipad naar een hoger SEAL-niveau binnen de looptijd | nee | De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn. |
| gunning-soevereiniteit | Gunningscriterium soevereiniteit boven het minimum | nee | Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is. |
| exit-portabiliteit | Exit en portabiliteit met open standaarden | nee | Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar. |
| dpf-onafhankelijk | Geen afhankelijkheid van het Data Privacy Framework | nee | Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen. |
| ketenafhankelijkheid-laag | Afhankelijkheden per laag en niet-EU-aandeel | nee | Een Europese naam zegt niet wie de technologie levert. Alleen per laag zie je waar de afhankelijkheid zit. |
| bewijs-actueel | Actueel bewijs en jaarlijkse herijking | nee | Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu. |
| europese-jurisdictie-uitsluiting | Europese jurisdictie als toelatingseis bij vitale diensten | nee | Voor vitale diensten is Europese rechtsmacht een randvoorwaarde. Een uitsluiting moet daarom vooraf in het bestek staan en onderbouwd zijn. |
| bijlage-a | Bijlage A: Gegevens in dit contract | nee | Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. De lijst is een voorbeeld: wat er niet in staat, valt er niet buiten. |
| bijlage-b | Bijlage B: Verwerkersovereenkomst (kern) | nee | De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen. |
| bijlage-c | Bijlage C: Service levels | nee | Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. Zonder meetmethode en uitsluitingslijst is een percentage niet te controleren. |
| bijlage-d | Bijlage D: Subverwerkers en locaties | nee | Zonder deze lijst is het niveau van de keten niet te beoordelen. Ook elke Groepsmaatschappij met Toegang staat erin. |
| bijlage-e | Bijlage E: Soevereiniteitsverklaring | nee | De zes punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader, met een zesde punt voor bevelen. De verklaring is nu ondertekend door een bestuurder en heeft een gevolg bij onjuistheid. |
| bijlage-f | Bijlage F: Exitplan | nee | Op niveau 3 en 4 wordt het plan jaarlijks getest. Een plan van de leverancier zonder goedkeuring van de opdrachtgever bindt niemand. |

## Afvallers met reden

Eisen die bij een andere tendersoort horen (37) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).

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
