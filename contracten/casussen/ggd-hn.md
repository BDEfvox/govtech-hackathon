# Standaardprogrammatuur via een reseller, GGD Hollands Noorden (TenderNed TN-580905)

Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
Gegenereerd door `regels/maak_casussen.py` met `regels/selecteer.py`, zonder taalmodel. Bron: `cases/tenderned-standaardprogrammatuur-ggd-hn.md`.

## Invoer

- **Niveau: SEAL-2 (AANNAME).** Aanname: licenties voor kantoor- en beveiligingssoftware bij een GGD (gezondheidszorg). De software draait bij de GGD zelf; welke gegevens erin komen hangt van het product af. SEAL-2 is hier gekozen als gelijk niveau aan de BAG-casus, zodat alleen de scope verschilt. De DACC-matrix kan anders uitvallen.
- **Tendersoort:** ict-werkplek
- **Scope:** standaardsoftware. Licenties via een reseller onder een raamovereenkomst; de GGD draait de software zelf. De leverancier bewaart geen gegevens van de GGD en heeft er geen toegang toe. Het aantal applicaties is niet bekend, dus R-OMVANG wordt niet toegepast.
- **Omvang (R-OMVANG):** organisaties: 1; klasse onbekend, R-OMVANG niet toegepast
- **Veldgroepen:** -; **datasoorten (direct):** persoonsgegevens

## Uitkomst

- Bibliotheek: 119 eisen. **Gekozen: 21.** Afgevallen: 98.
- Afgevallen naar groep: andere-tendersoort 35, hoger-niveau 27, scope 20, vervangen 16
- Wettelijk-altijd gekozen: 0 (nooit afgevallen op scope, datasoort of voorwaarde).
- Open vragen (wettelijke voorwaarde nog niet beantwoord): 1.

## Gekozen eisen

| Id | Eis | Vorm | Verband (risico) | Let op | Wettelijk altijd | Reden |
|---|---|---|---|---|---|---|
| voorwerp | Voorwerp van de overeenkomst | contract | Dekt het risico dat onduidelijk is wat er geleverd wordt en voor welke gegevens strengere eisen gelden. | geen | nee | Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan één datacompartiment, zodat duurdere eisen alleen gelden waar ze nodig zijn. |
| rangorde | Rangorde van documenten | contract | Dekt het risico van tegenstrijdige documenten, waardoor algemene voorwaarden van de leverancier de eisen terzijde schuiven. | geen | nee | Zonder rangorde is onduidelijk welke tekst wint. Haagse en Hilversumse stukken gebruiken deze opzet. |
| duur | Duur | contract | Dekt het risico van een onbepaalde looptijd of stilzwijgende verlenging zonder hernieuwde keuze. | geen | nee | Een vaste looptijd met verlengopties is gebruikelijk; ESB noemt 3 jaar en 5 maanden met maximaal 5 keer 24 maanden. |
| voorwaarden | Toepasselijke voorwaarden | contract | Dekt het risico dat leveranciersvoorwaarden de gestelde eisen in stilte overrulen. | geen | nee | Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst zelf blijft daardoor kort. |
| geheimhouding | Geheimhouding | contract | Dekt het risico dat medewerkers van de leverancier gegevens delen of lekken. | geen | nee | GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen. |
| beveiliging-1 | Informatiebeveiliging | pve | Dekt het risico van datalekken door onvoldoende technische en organisatorische beveiliging. | geen | nee | Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Ze maken beveiliging controleerbaar. |
| helpdesk | Ondersteuning en afspraken | pve | Dekt het risico dat storingen of vragen niet binnen redelijke tijd worden opgepakt. | geen | nee | Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. |
| prijs | Prijs en facturering | contract | Dekt het risico van onvoorziene kosten en prijsstijgingen tijdens de looptijd. | geen | nee | Vast onderdeel van elke overeenkomst. |
| aansprakelijkheid | Aansprakelijkheid en verzekering | contract | Dekt het risico dat schade door een datalek of storing niet op de veroorzaker kan worden verhaald. | geen | nee | GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens kan een hoger bedrag passen; dat is een keuze voor de jurist. |
| beeindiging-2 | Opzegging en ontbinding | contract | Dekt het risico dat de opdrachtgever niet kan stoppen bij een datalek, sanctie of wijziging van zeggenschap. | geen | nee | De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. |
| ict-soc-meldplicht | Melden van incidenten en datalekken | pve | Dekt het risico dat een aanval op de leverancier pas laat bij de opdrachtgever bekend wordt. | alleen-verwerker | nee | De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft. |
| ict-leverancier-supply | Productzekerheid en kwetsbaarhedenbeheer | contract | Dekt het risico dat een aanval via de leveranciersketen de opdrachtgever bereikt. | alleen-nis2 | vraag: nis2 | Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk. |
| combinatievorming | Combinaties en onderaanneming toestaan | gunning | Dekt het risico dat te weinig Europese aanbieders alleen kunnen inschrijven, en stimuleert samenwerking in een combinatie. | geen | nee | Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar. |
| groeipad-seal | Groeipad naar een hoger SEAL-niveau binnen de looptijd | gunning | Dekt het risico dat een hoog niveau nu niet haalbaar is, door een groeipad naar een hoger niveau mogelijk te maken. | geen | nee | De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn. |
| gunning-soevereiniteit | Gunningscriterium soevereiniteit boven het minimum | gunning | Dekt het risico dat inschrijvers boven het minimumniveau niet worden beloond, waardoor de markt niet gestimuleerd wordt. | geen | nee | Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is. |
| bewijs-actueel | Actueel bewijs en jaarlijkse herijking | geschiktheid | Dekt het risico dat een inschrijver een niveau claimt met een verouderd of ontbrekend certificaat. | kan-markt-beperken (Zonder actueel bewijs van de gestelde niveaus is niet te toetsen of de overige eisen worden gehaald; het bewijs is een geldig document, geen extra bijzondere eis.) | nee | Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu. |
| bijlage-a | Bijlage A: Gegevens in dit contract | contract | Dekt het risico dat onduidelijk is voor welke gegevens en op welk niveau het contract geldt. | geen | nee | Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. |
| bijlage-c | Bijlage C: Service levels | contract | Dekt het risico dat dienstniveaus niet meetbaar zijn, waardoor ze niet af te dwingen zijn. | geen | nee | Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. |
| bijlage-d | Bijlage D: Subverwerkers en locaties | contract | Dekt het risico dat de lijst van onderaannemers niet bekend is of niet wordt bijgehouden. | alleen-verwerker | nee | Zonder deze lijst is het niveau van de keten niet te beoordelen. |
| bijlage-e | Bijlage E: Soevereiniteitsverklaring | contract | Dekt het risico dat bewijsstukken van het niveau niet als vaste bijlage bij het contract zijn gevoegd. | geen | nee | De vijf punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader. |
| bijlage-f | Bijlage F: Exitplan | contract | Dekt het risico dat het beveiligingsniveau, de maatregelen en meldprocedure niet vastliggen. | geen | nee | Op niveau 3 en 4 wordt het plan jaarlijks getest. |

## Afvallers met reden

Eisen die bij een andere tendersoort horen (35) zijn niet per stuk getoond; reden voor allen: de eis hoort bij een tendersoort die hier niet van toepassing is (reden per eis in `eisen.yaml`, veld `afvalreden_tender`).

### Vervalt door de scope (20)

| Id | Eis | Regel | Reden |
|---|---|---|---|
| verwerkersrelatie | Verwerkersrelatie | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| doelbinding | Gebruik van gegevens | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| locatie-2 | Plaats van verwerking | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| incidenten | Beveiligingsincidenten | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| versleuteling-2 | Versleuteling en sleutelbeheer | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| backup | Back-up en herstel | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| audit-2 | Controle en audits | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| beschikbaarheid | Beschikbaarheid | R-SCOPE | Vervalt: er is bij deze scope geen doorlopende dienst met beschikbaarheidsverplichting (scope: standaardsoftware). |
| verzoeken | Verzoeken van buitenlandse autoriteiten | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| jurisdictie-2 | Blootstelling aan niet-EU-recht | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| subverwerkers-2 | Subverwerkers en onderaannemers | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| dataoverdracht | Overdracht van gegevens | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| exitplan-1 | Exitplan | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| vernietiging | Vernietiging van gegevens | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| sanctiebestendigheid | Bestendigheid tegen sancties en blokkades | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| buitenlandse-bevelen | Buitenlandse bevelen en de CLOUD Act | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |
| percelen-datacompartiment | Percelen per datacompartiment | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| exit-portabiliteit | Exit en portabiliteit met open standaarden | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| dpf-onafhankelijk | Geen afhankelijkheid van het Data Privacy Framework | R-SCOPE | Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: standaardsoftware). |
| bijlage-b | Bijlage B: Verwerkersovereenkomst (kern) | R-SCOPE | Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: standaardsoftware). |

### Vervalt door de omvang van de inkoop (0)

Geen.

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
