# SaaS-applicatie BAG, gemeente Purmerend (TenderNed TN-569372)

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
Gegenereerd door `regels/maak_casussen.py` met `regels/selecteer.py`, zonder taalmodel. Bron: `cases/tenderned-bag-purmerend.md`.

## Invoer

- **Niveau: SEAL-2 (AANNAME).** Aanname: BAG-gegevens zijn grotendeels openbaar, maar het is een wettelijke basisregistratie met gebruikersaccounts (persoonsgegevens). SEAL-2 is ook het minimum dat de Europese Commissie zelf hanteert. De DACC-matrix kan anders uitvallen.
- **Tendersoort:** ict-saas
- **Scope:** saas. Een SaaS-applicatie voor vier gemeenten: de leverancier host en beheert de gegevens. Gegevens zijn register-data (openbaar) plus accounts van medewerkers (naam, e-mail).
- **Omvang (R-OMVANG):** applicaties: 1, organisaties: 4; klasse klein
- **Veldgroepen:** naam, email; **datasoorten (direct):** openbaar

## Uitkomst

- Bibliotheek: 141 eisen. **Gekozen: 66.** Afgevallen: 75.
- Afgevallen naar groep: andere-tendersoort 27, hoger-niveau 30, omvang 2, vervangen 16
- Wettelijk-altijd gekozen: 3 (nooit afgevallen op scope, datasoort of voorwaarde).
- Kern-eisen gekozen (R-KERN, vallen alleen af op niveau): 29.
- Open vragen (wettelijke voorwaarde nog niet beantwoord): 4.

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
| versleuteling-2 | Versleuteling en sleutelbeheer | nee | Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien, mits de leverancier of zijn dochter niet zelf een kopie heeft. |
| backup | Back-up en herstel | nee | Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. Een back-up op een andere locatie of met andere sleutels is anders de achterdeur voor alle eisen. |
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
| jurisdictie-2 | Blootstelling aan niet-EU-recht | nee | Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn. Een verklaring zonder minimum en zonder gevolg liet een leverancier onder de CLOUD Act toch volledig voldoen. |
| kettingbeding | Doorleggen aan onderaannemers | nee | Een eis die alleen voor de contractpartij geldt, is te omzeilen door een onderaannemer. Een kettingbeding legt dezelfde eis op elke schakel. |
| subverwerkers-2 | Subverwerkers en onderaannemers | nee | De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. Een Onderaannemer is breder dan een subverwerker en omvat de eigen groep van de leverancier. |
| dataoverdracht | Overdracht van gegevens | nee | Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. Zonder verbod op achterhouden en zonder een volledig begrip van gegevens zit er een gat in de uitstap. |
| exitplan-1 | Exitplan | nee | Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten. Een plan van de leverancier zelf zonder goedkeuring en zonder voortzettingsplicht is waardeloos. |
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
| ict-open-standaarden | Open standaarden | vraag: aanbesteder | Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel. |
| ict-toegankelijkheid | Digitale toegankelijkheid | vraag: digitale-dienst | Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever. |
| ict-soc-meldplicht | Melden van incidenten en datalekken | nee | De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft. |
| ict-leverancier-supply | Productzekerheid en kwetsbaarhedenbeheer | vraag: nis2 | Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk. |
| arch-bewaren-vernietigen | Bewaren, vernietigen en overbrengen van archiefbescheiden | ja | Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat. |
| accountant-controle | Medewerking aan accountantscontrole | ja | Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken. |
| ict-telemetrie-uitgaand | Telemetrie, diagnostiek en servicegegevens | nee | Telemetrie, crashrapporten en licentiecontroles zijn een route waarlangs gegevens de EU verlaten, ook als de dienst zelf in de EU draait. |
| ict-geen-uitschakeling | Geen uitschakeling op afstand en een licentie die niet kan vervallen | nee | Een leverancier of zijn moedermaatschappij kan een dienst stilleggen door een licentie in te trekken of een functie uit te zetten. Dat moet contractueel en technisch zijn uitgesloten. |
| ict-noodtoegang-support | Ondersteuning en noodtoegang | nee | Een ondersteuningssessie is de gewone route waarlangs personeel van buiten de EU bij gegevens kan komen. |
| ict-toegangslogging | Vastlegging van alle toegang door Leverancier | nee | Zonder eigen, onveranderbare logging kan een opdrachtgever niet zien wie bij haar gegevens is geweest. |
| ict-modelhosting-eu | Hosting en zeggenschap van AI-modellen binnen de EU | nee | Een model in de EU dat via een API van de moedermaatschappij in de VS wordt aangeroepen, haalt het doel van de eis onderuit. |
| ict-product-einde-ondersteuning | Einde van een product en einde van ondersteuning | nee | Een moedermaatschappij kan een product stopzetten of duurder maken. Zonder afspraak zit de opdrachtgever dan vast. |
| ict-geen-achterdeur | Geen achterdeur en geen medewerking aan onderschepping | nee | Een bevel kan ook gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens. |
| sanctiebestendigheid | Bestendigheid tegen sancties en blokkades | nee | Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort. |
| buitenlandse-bevelen | Buitenlandse bevelen en de CLOUD Act | nee | Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken. |
| combinatievorming | Combinaties en onderaanneming toestaan | nee | Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar. |
| gunning-soevereiniteit | Gunningscriterium soevereiniteit boven het minimum | nee | Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is. |
| exit-portabiliteit | Exit en portabiliteit met open standaarden | nee | Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar. |
| dpf-onafhankelijk | Geen afhankelijkheid van het Data Privacy Framework | nee | Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen. |
| bewijs-actueel | Actueel bewijs en jaarlijkse herijking | nee | Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu. |
| bijlage-a | Bijlage A: Gegevens in dit contract | nee | Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. De lijst is een voorbeeld: wat er niet in staat, valt er niet buiten. |
| bijlage-b | Bijlage B: Verwerkersovereenkomst (kern) | nee | De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen. |
| bijlage-c | Bijlage C: Service levels | nee | Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. Zonder meetmethode en uitsluitingslijst is een percentage niet te controleren. |
| bijlage-d | Bijlage D: Subverwerkers en locaties | nee | Zonder deze lijst is het niveau van de keten niet te beoordelen. Ook elke Groepsmaatschappij met Toegang staat erin. |
| bijlage-e | Bijlage E: Soevereiniteitsverklaring | nee | De zes punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader, met een zesde punt voor bevelen. De verklaring is nu ondertekend door een bestuurder en heeft een gevolg bij onjuistheid. |
| bijlage-f | Bijlage F: Exitplan | nee | Op niveau 3 en 4 wordt het plan jaarlijks getest. Een plan van de leverancier zonder goedkeuring van de opdrachtgever bindt niemand. |

## Afvallers met reden

Eisen die bij een andere tendersoort horen (27) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).

### Vervalt door de scope (0)

Geen.

### Vervalt door de omvang van de inkoop (2)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| percelen-datacompartiment | Percelen per datacompartiment | R-OMVANG | Vervalt: percelen per datacompartiment heeft pas zin bij meerdere applicaties met een verschillend profiel; deze inkoop heeft 1 applicatie(s), omvangklasse klein. |
| groeipad-seal | Groeipad naar een hoger SEAL-niveau binnen de looptijd | R-OMVANG | Vervalt: deze eis legt een zwaar beheer-, test- of bewijstraject op dat pas in verhouding staat bij een inkoop van 20 of meer applicaties; hier 1 applicatie(s), omvangklasse klein. |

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

### Geldt pas op een ander niveau (30)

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
| ict-sleutels-hsm | Sleutels, HSM en sleutelketen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is de volledige sleutelketen in een HSM onder regie van de organisatie niet vereist. |
| ict-step-in | Overname van de dienst, het beheer en de sleutels | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 volstaat het exitplan; overname van de dienst is niet in verhouding tot het risico. |
| ict-technische-zelfstandigheid | Zelfstandige dienst zonder afhankelijkheid van de groep buiten de EU | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is een dienst zonder afhankelijkheid van de groep buiten de EU niet vereist. |
| marktconsultatie | Marktconsultatie bij zware eisen | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 is de leveranciersmarkt groot genoeg en is een aparte consultatie niet in verhouding. |
| ketenafhankelijkheid-laag | Afhankelijkheden per laag en niet-EU-aandeel | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 volstaat het overzicht van onderaannemers uit artikel "Subverwerkers en onderaannemers". |
| europese-jurisdictie-uitsluiting | Europese jurisdictie als toelatingseis bij vitale diensten | R-NIVEAU | Geldt pas vanaf SEAL-3: Onder niveau 3 of bij een niet-vitale dienst volstaat weging via het gunningscriterium. |
