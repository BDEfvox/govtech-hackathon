# Omzeilingsonderzoek SEAL-formule 2.1: eerst als leverancier, dan als dichter van de gaten

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: SEAL-formule v2.1 is vervangen door [matrix K × D](../../seal-formule/MATRIX-K-D.md); bestanden onder `/mnt/` en `/home/claude/` staan niet in de repo.

Concept, opgesteld met hulp van AI. Niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies. Hoort bij `seal-formule.yaml` v2.1, `bereken.py` en `motivering-per-categorie.md`. Bedragen, termijnen en percentages tussen [rechte haken] zijn voorstellen die de opdrachtgever zelf moet kiezen en motiveren.

## 0. Leeswijzer en voorbehouden

- **Opbouw.** Deel A: definities en algemene bepalingen (AB-1 t/m AB-8) die voor elke eis hieronder gelden. Deel B: constructies per doel (SOV-2, 3, 4, 7) en niveau (2, 3). Deel C: misbruik van de formule zelf. Deel D: voorstel voor wijziging van de formule. Deel E: bronnen en onzekerheden.
- **Hoe je een eis leest.** Elke constructie heeft: constructie, waarom de formule of het framework het toelaat, eistekst (uitsluitingsvorm), bewijsmiddel, sanctie en doorwerking/melding. Verwijzingen naar AB, D (definities), B (bewijsmiddelen) en S (sancties) horen bij de eistekst.
- **Eerlijke kanttekening over de bedoeling van het framework.** SEAL-2 en SEAL-3 laten *expliciet* indirecte respectievelijk marginale niet-EU-controle toe (fw.txt par. 3). Een eis die elke niet-EU-invloed verbiedt is in feite SEAL-4. Daarom is hieronder per niveau aangegeven wat nog mag (Marginale Afhankelijkheid, D-20) en wat nooit mag (de "nulconstructies": opschortingsmiddel, sleutel bij de leverancier, eenzijdige wijziging, onbeperkt "voor zover wettelijk verplicht"). Wie SEAL-3 anders definieert dan hier, moet de teksten aanpassen.
- **Juridische kanttekeningen (te laten toetsen).** (1) Eisen die op herkomst of eigendom van de leverancier sturen moeten voldoen aan proportionaliteit en non-discriminatie (Aanbestedingswet 2012 art. 1.8 en 1.10; EU-richtlijnen 2014/24 en 2014/25; bij ondernemers uit GPA-landen ook het GPA). Aanbevolen is om te formuleren naar *effect* (zeggenschap, toegang, bevelsrisico), niet naar nationaliteit; dat is hieronder gedaan. (2) Boetes zijn matigbaar door de rechter (art. 6:94 BW). (3) Buitengerechtelijke ontbinding: art. 6:267 BW. (4) Uitsluiting bij valse verklaring of ernstige tekortkoming: art. 2.87 Aw; vindplaats nog verifiëren. (5) Wijziging van de opdracht na gunning, ook door overgang van de opdrachtnemer, is aan aanbestedingsrechtelijke grenzen gebonden (richtlijn 2014/24 art. 72). (6) Een contract kan geen buitenlandse rechter of wet binden; het kan wel het risico en de gevolgen toewijzen. Daarom werken de eisen met contractuele gevolgen (ontbinding, exit, boete) naast technische en structurele maatregelen.
- **Webonderzoek.** Van de 8 toegestane zoekacties zijn er 4 gebruikt (S3NS/Bleu/Delos; AWS European Sovereign Cloud; Microsoft Sovereign Cloud/EU Data Boundary; SEAL-zelfverklaring). De zoekmachine gaf alleen titels en links, geen paginatekst. Wat hieronder over die constructies staat is dus op kop-niveau en uit algemene kennis; het is bedoeld als patroon, niet als feitelijke bewering over een bepaalde aanbieder. Zie deel E.

---

# DEEL A. Definities en algemene bepalingen

## A.1 Definities (D)

Hoofdletterwoorden in de eisen hieronder hebben deze betekenis. De opdrachtgever neemt deze lijst integraal op in de aanbestedingsdocumenten.

- **D-1 Opdrachtgever**: de aanbestedende dienst en elke overheidsinstantie die van de Dienst gebruik maakt.
- **D-2 Opdrachtnemer**: de wederpartij van de Opdrachtgever, en elke rechtspersoon of onderneming die de Dienst geheel of gedeeltelijk levert, ook als die niet zelf partij is bij de overeenkomst.
- **D-3 Groepsmaatschappij**: elke rechtspersoon of onderneming die rechtstreeks of middellijk, alleen of samen met anderen, Zeggenschap heeft over de Opdrachtnemer, daaronder Zeggenschap heeft over een ander, of met de Opdrachtnemer onder gemeenschappelijke Zeggenschap staat, ongeacht of het een groep is in de zin van art. 2:24b BW. Daaronder begrepen: moedermaatschappijen tot en met de Uiteindelijke Zeggenschapshebber, zustermaatschappijen, joint-venturepartners met Zeggenschap, en elke aandeelhouder met [10]% of meer van stemrechten of kapitaal.
- **D-4 Onderaannemer**: elke derde, in welke schakel van de keten ook, en diens Groepsmaatschappijen, die voor de Dienst werkzaamheden verricht of producten, software, firmware, hardware, licenties, hosting, tooling (waaronder beheer-, monitoring-, beveiligings-, ticket-, chat- en AI-tooling), personeel of data levert, of Toegang heeft tot de Dienst of Klantgegevens. Ook licentiegevers en "technologiepartners" zijn Onderaannemer.
- **D-5 EU-Entiteit**: rechtspersoon naar recht van een EU-lidstaat met statutaire zetel, hoofdbestuur en feitelijke leiding in de EU, die geen Niet-EU-Entiteit is volgens D-6 onder (b).
- **D-6 Niet-EU-Entiteit**: (a) elke rechtspersoon, onderneming of natuurlijke persoon die geen EU-Entiteit is; (b) elke entiteit die rechtstreeks of middellijk Zeggenschap heeft over, of onder Zeggenschap staat van, een entiteit als onder (a); en (c) elke entiteit met een vestiging, bezit of personeel in een Niet-EU-Staat waardoor een Niet-EU-Bevel haar redelijkerwijs kan bereiken, tenzij die vestiging aantoonbaar Afgeschermd is van de Dienst (geen Toegang, geen Zeggenschap, geen gedeelde systemen, geen instructielijn).
- **D-7 Zeggenschap**: het vermogen, rechtens of feitelijk, rechtstreeks of middellijk, alleen of samen met anderen, ongeacht of dat vermogen wordt uitgeoefend, om (a) bestuurders, commissarissen of sleutelfunctionarissen te benoemen, te schorsen, te ontslaan of daar een vetorecht over te hebben; (b) meer dan [10]% van stemrechten of kapitaal te houden, of over opties, converteerbare leningen, pandrechten, stemovereenkomsten of nominee-constructies te beschikken waardoor dat percentage bereikbaar is; (c) de Dienst, de technologie, het Updatekanaal, het Sleutelmateriaal, de prijsvorming, het personeel, investeringen, de strategie of de toegang tot de Dienst te bepalen, te blokkeren, te vertragen, te wijzigen, op te schorten of te beëindigen, of daarover bindende instructies te geven; (d) te beschikken over onmisbare IP, licenties, financiering, leveringen of diensten, zodat een ander feitelijk gedwongen kan worden. Zeggenschap bestaat ook via aandeelhoudersovereenkomsten, licentievoorwaarden, financieringsvoorwaarden, intragroepsovereenkomsten, leveringsrelaties en verwantschap of onderling overleg. Zeggenschap is niet afwezig omdat uitoefening nog een handeling, instemming of medewerking van een ander vergt.
- **D-8 Toegang**: elke mogelijkheid, technisch, organisatorisch of juridisch, rechtstreeks of middellijk, permanent of tijdelijk, met of zonder voorafgaande goedkeuring, om Klantgegevens, Sleutelmateriaal, systemen of de Dienst te lezen, waar te nemen, te kopiëren, af te leiden (ook uit Metagegevens of Telemetrie), te wijzigen, te verwijderen, te versleutelen, te blokkeren, te degraderen of te besturen. Daaronder begrepen: beheerders- en break-glass-accounts, onderhoud, support-sessies, schermdeling, agents, API's, back-ups, replicatie, debug- en crashdumps, fysieke toegang, en voorzieningen waarmee Toegang kan worden afgedwongen of uitgelokt (credentials, updates, rekenomgevingen, attestatiediensten). Toegang die alleen **Goedgekeurde Toegang** is, telt niet als Toegang van de ander. Goedgekeurde Toegang: vooraf, per gebeurtenis, door Opdrachtgever zelf verleend, op elk moment intrekbaar, technisch afgedwongen (de leverancier kan de ontzegging niet overrulen, ook niet in "noodgevallen"), en volledig gelogd naar een door Opdrachtgever beheerd logsysteem.
- **D-9 Klantgegevens**: alle gegevens die de Dienst van of namens Opdrachtgever ontvangt, opslaat, verwerkt of voortbrengt, in welke vorm ook, en alle gegevens die daaruit zijn afgeleid. Daaronder: inhoud, Metagegevens, Logs, Telemetrie, Back-ups, replica's, snapshots, supportdumps, crashdumps, foutrapporten, AI-invoer (prompts, context, bestanden), AI-uitvoer, embeddings, vectorindexen, fine-tunes en adapters, gebruiks- en prestatiegegevens, en gegevens in tooling van Onderaannemers (tickets, chats, monitoring). Gegevens zijn ook Klantgegevens als ze gepseudonimiseerd, geaggregeerd of "geanonimiseerd" zijn, tenzij een Onafhankelijke Auditor aantoont dat herleiding naar Opdrachtgever, gebruikers of inhoud onmogelijk is.
- **D-10 Metagegevens, Telemetrie, Logs**: gegevens over het gebruik, de configuratie, de toestand, de prestaties, de beveiliging of de toegang tot de Dienst, waaronder accountnamen, IP-adressen, resource-namen, bestandsnamen, querypatronen, foutmeldingen en facturatiegegevens.
- **D-11 Sleutelmateriaal**: alle cryptografische sleutels, wachtwoordzinnen, tokens, certificaten en geheimen waarmee Klantgegevens worden versleuteld, ontsleuteld, ondertekend of geauthenticeerd, inclusief wrapping-sleutels, herstelsleutels, noodsleutels, sleutelfragmenten, en de software, firmware, configuratie en beheeromgeving van de Sleutelkluis (HSM/KMS) die ze genereert, bewaart of gebruikt.
- **D-12 Bevoegd Personeel**: natuurlijke personen die in loondienst zijn van een EU-Entiteit zonder Niet-EU-Entiteit-Zeggenschap over hun taken, die gescreend zijn volgens [VOG/VGB, naar gelang het niveau], die schriftelijk hebben verklaard dat zij geen instructie- of rapportageplicht hebben aan een Niet-EU-Entiteit of Niet-EU-overheid over de Dienst, en die vanaf een locatie in de EU werken.
- **D-13 Support**: elke ondersteuning, escalatie, incidentrespons, onderhoud, probleemanalyse of kennisoverdracht, in elke lijn (1 t/m 3, inclusief engineering van de producent).
- **D-14 Opschortingsmiddel** (kill switch): elk technisch, contractueel of juridisch middel waarmee een partij anders dan de Opdrachtgever de Dienst, de Toegang van Opdrachtgever tot Klantgegevens, of het gebruik van software, licenties of updates kan beëindigen, opschorten, beperken, vertragen of degraderen. Daaronder: licentieserver-controles en tijdgebonden sleutels, remote disable, accountblokkade, throttling, feature flags, het inhouden van updates, certificaten of tokens, en intrekking op grond van sanctie-, exportcontrole-, gebruiksbeleid-, "compliance"- of veiligheidsbepalingen.
- **D-15 Updatekanaal**: elk kanaal waarlangs software, firmware, configuratie, modellen, kwetsbaarheidsdefinities of beleid de Dienst bereikt of wijzigt.
- **D-16 Wijziging van Zeggenschap**: elke gebeurtenis of rechtshandeling waardoor de Zeggenschap over de Opdrachtnemer, een Groepsmaatschappij of een Kritieke Onderaannemer wijzigt, ook indien voorwaardelijk of in stappen: aandelenoverdracht of -uitgifte, opties, converteerbare leningen, stemrechtovereenkomst, benoemings- of vetorechten, financieringsvoorwaarden, bestuurswijziging, fusie, splitsing, overname, verkoop van wezenlijke activa of IP, en wijziging van een licentie op kritieke technologie.
- **D-17 Niet-EU-Bevel**: elk bevel, verzoek, dagvaarding, wetsbepaling, nationale veiligheidsbrief, geheimhoudingsbevel of andere dwang van een autoriteit buiten de EU of van een internationaal regime, gericht aan wie dan ook in de keten, gericht op het verstrekken van gegevens of Toegang, het staken, opschorten of wijzigen van de Dienst, of het verrichten van handelingen ten aanzien van de Dienst.
- **D-18 Onafhankelijke Auditor**: een in de EU gevestigde, geaccrediteerde conformiteitsbeoordelaar of accountantsorganisatie die zelf geen Niet-EU-Entiteit is, geen Zeggenschapsband of financiële band met Opdrachtnemer of Onderaannemers heeft, door de Opdrachtgever is aangewezen of goedgekeurd, en die werkt op kosten van de Opdrachtnemer maar onder opdracht van de Opdrachtgever.
- **D-19 Kritieke Component / Kritieke Onderaannemer**: elk onderdeel (hypervisor, besturingssysteem, database, orkestratie, netwerk-OS, firmware, BMC/out-of-band controllers, HSM, identiteitsdienst, DNS, PKI, beheerplane, AI-model, beveiligingsagent) of elke Onderaannemer waarvan uitval, intrekking of wijziging de Dienst stillegt, degradeert of Toegang tot Klantgegevens opent.
- **D-20 Marginale Afhankelijkheid** (de uitleg van "marginal control" in SEAL-3): een afhankelijkheid van een Niet-EU-Entiteit die voldoet aan alle volgende voorwaarden: (a) het betreft uitsluitend een Kritieke Component uit een gesloten lijst die de Opdrachtgever in de bijlage vaststelt, of hardware, of niet-kritieke software; (b) de Niet-EU-Entiteit heeft geen Opschortingsmiddel, geen Toegang en geen Zeggenschap; (c) de licentie is onherroepelijk, perpetueel of voor de duur van de overeenkomst plus exitperiode, onaantastbaar bij sanctie, faillissement of Wijziging van Zeggenschap; (d) de broncode, bouwomgeving en ondertekeningsmiddelen zijn bij een Onafhankelijke Escrow-agent in de EU ondergebracht met vrijgave bij elke Triggergebeurtenis; (e) de Dienst blijft na volledige intrekking van alle niet-EU-medewerking, -licenties en -updates **[12]** maanden volledig functioneel, met door Bevoegd Personeel te ontwikkelen beveiligingspatches (Intrekkingstest, D-21).
- **D-21 Intrekkingstest**: een door de Onafhankelijke Auditor in aanwezigheid van de Opdrachtgever uitgevoerde, gedocumenteerde test (productie-equivalent) waarbij alle verbindingen, licentiecontroles, updatekanalen, supportkanalen en beheerverbindingen met alle Niet-EU-Entiteiten gelijktijdig worden verbroken, en de Dienst gedurende de testduur (niveau 2: [30] dagen werking plus aantoonbaar volledige gegevensexport; niveau 3: volledige werking plus patchen zonder niet-EU-medewerking, geëxtrapoleerd en deels gesimuleerd naar [12] maanden) aan de SLA voldoet.
- **D-22 Dienst / Dienstketen**: alle prestaties, systemen, software, hardware, personen en locaties die bijdragen aan het leveren van de dienst, inclusief beheerplane, identiteit, facturatie, licentiebeheer, support, monitoring, back-up en AI-onderdelen.
- **D-23 Wettelijk**: voortvloeiend uit het recht van de Europese Unie of het Nederlandse recht, en uitsluitend dat. Een verplichting naar niet-EU-recht is nooit "wettelijk" in deze overeenkomst.
- **D-24 Beheerplane**: alle systemen die de Dienst inrichten, configureren, authenticeren, autoriseren, orkestreren, factureren, licentiëren of bewaken (control plane, IdP, DNS, PKI/CA, orkestratie, licentieserver, update-distributie, monitoring).
- **D-25 Uitgesloten Partij**: iedere partij anders dan de Opdrachtgever, daaronder begrepen de Opdrachtnemer, diens Groepsmaatschappijen, Onderaannemers en hun Groepsmaatschappijen, moedermaatschappijen en licentiegevers, Bevoegd Personeel buiten de rol die het in de eis krijgt, en elke Niet-EU-Entiteit en elke autoriteit of overheid buiten de EU.
- **D-26 Triggergebeurtenis**: (a) een Niet-EU-Bevel dat Toegang, opschorting of wijziging beoogt; (b) Wijziging van Zeggenschap; (c) faillissement, surseance, ontbinding of liquidatie van Opdrachtnemer of Kritieke Onderaannemer; (d) beëindiging van de relatie met een Kritieke Onderaannemer; (e) een sanctie-, exportcontrole- of handelsmaatregel die de Dienst of een Kritieke Component raakt; (f) een beschikbare melding of verwachting van een daad als onder (a) tot en met (e).

## A.2 Algemene bepalingen (AB)

**AB-1 Omzeilingsverbod (algemene antiomzeilingsbepaling).**
"1. Het is de Opdrachtnemer verboden om een rechtshandeling, structuur, constructie, overeenkomst, volgorde van handelingen, onderdeel van de Dienst of nalaten te kiezen, te instandhouden of toe te laten, waarvan het doel of het redelijkerwijs te verwachten effect is dat een Uitgesloten Partij Zeggenschap of Toegang heeft of kan verkrijgen die op grond van een eis in deze overeenkomst of in de aanbestedingsstukken niet is toegestaan, of dat de werking van een eis wordt aangetast.
2. Een constructie die letterlijk aan de tekst van een eis voldoet maar in strijd is met lid 1, wordt behandeld als niet voldoend aan die eis. Bij de beoordeling gaat de inhoud boven de vorm; de eisen worden uitgelegd naar hun strekking, namelijk dat uitsluitend de Opdrachtgever zeggenschap en toegang heeft. Het woord 'daaronder begrepen' is voorbeeldmatig, nooit uitputtend.
3. Opdrachten, onderdelen van de Dienst, contracten of afroepen die redelijkerwijs bij elkaar horen, worden voor de toepassing van de eisen en van het SEAL-profiel samengeteld, ook als ze zijn gesplitst over meerdere overeenkomsten, percelen, raamovereenkomsten, afroepen, Groepsmaatschappijen of looptijden.
4. De Opdrachtnemer die zich op een uitzondering beroept, draagt de bewijslast van de uitzondering. Bij twijfel, onduidelijkheid of ontbrekend bewijs wordt de eis als niet voldaan beschouwd. Bepalingen uit algemene, product- of onlinevoorwaarden van de Opdrachtnemer of een Onderaannemer die hiervan afwijken, zijn niet van toepassing, ook niet indien de Opdrachtgever ze heeft geaccepteerd of ze door gebruik van de Dienst worden aanvaard.
5. Nietigheid of onafdwingbaarheid van een deel van een eis laat de rest onverlet. Partijen vervangen het onafdwingbare deel door een bepaling die zo dicht mogelijk bij de strekking van AB-1 lid 2 komt."

**AB-2 Doorwerking op Onderaannemers (kettingbeding).**
"1. De Opdrachtnemer legt elke eis in deze bijlage, met inbegrip van AB-1 tot en met AB-8, schriftelijk en ongewijzigd op aan iedere Onderaannemer, in elke schakel, en zorgt dat de Onderaannemer dit op zijn beurt doorlegt, voordat de Onderaannemer enige prestatie verricht of Toegang krijgt.
2. De Opdrachtnemer staat in voor de naleving door Onderaannemers als voor eigen handelen. Een tekortkoming van een Onderaannemer is een tekortkoming van de Opdrachtnemer; overmacht of een beroep op de Onderaannemer is uitgesloten.
3. Elke Onderaannemer verleent de Opdrachtgever rechtstreeks (derdenbeding, art. 6:253 BW) het recht om naleving te vorderen, te auditen, en de Kritieke Component te gebruiken en over te nemen bij een Triggergebeurtenis.
4. De Opdrachtnemer houdt een Onderaannemersregister bij met per Onderaannemer: naam, KvK of equivalent, Uiteindelijke Zeggenschapshebber, land van vestiging en moedermaatschappij, rol, Kritieke Component ja/nee, soort Toegang, locatie van verwerking. Het register is voor Opdrachtgever te allen tijde inzichtelijk en wordt bij elke wijziging bijgewerkt (AB-3).
5. Voor Onderaannemers die Toegang hebben of een Kritieke Component leveren is voorafgaande schriftelijke goedkeuring van de Opdrachtgever vereist. Goedkeuring wordt geweigerd indien de eis niet kan worden doorgelegd, en kan worden ingetrokken bij schending."

**AB-3 Meldplicht en wijzigingsverbod.**
"1. De Opdrachtnemer meldt een voorgenomen Wijziging van Zeggenschap en elke andere wijziging die een eis uit deze bijlage raakt, minimaal [90] dagen voor het sluiten of het van kracht worden, behalve als de wijziging buiten haar macht ligt; dan binnen [24 uur] nadat zij ervan wist of had kunnen weten.
2. De Opdrachtnemer meldt binnen [24 uur] elk Niet-EU-Bevel, elke dreiging daarvan, en elke Triggergebeurtenis. Als een geheimhoudingsbevel melding verbiedt, is de Opdrachtnemer verplicht (a) dat bevel met alle beschikbare rechtsmiddelen aan te vechten, en (b) maandelijks een verklaring te laten ondertekenen door een statutair bestuurder van de Opdrachtnemer én van de uiteindelijke moedermaatschappij dat er geen Niet-EU-Bevel is ontvangen. Het uitblijven van de verklaring geldt als melding van een Niet-EU-Bevel.
3. Zonder voorafgaande schriftelijke instemming van de Opdrachtgever mogen de Opdrachtnemer en zijn Onderaannemers de Dienst, de voorwaarden, de prijzen, de locaties, de Onderaannemers, de technologie of het Updatekanaal niet wijzigen op een wijze die een eis raakt, en mogen zij de overeenkomst niet overdragen of overnemen (art. 6:159 BW is niet van toepassing; contractsoverneming vereist instemming).
4. Na melding heeft de Opdrachtgever [60] dagen om te besluiten en het recht om te ontbinden of exit te activeren (S-3, S-4). Tijdens die periode mag geen wijziging worden doorgevoerd."

**AB-4 Bewijs en toetsing (B).**
- **B-1 Structuurbewijs**: gewaarmerkt organigram van de Opdrachtnemer, Groepsmaatschappijen en Kritieke Onderaannemers tot en met de Uiteindelijke Zeggenschapshebber, met KvK/handelsregisteruittreksel(en) en UBO-register-uittreksel, aandeelhoudersovereenkomsten, licentie- en intragroepsovereenkomsten (integraal, zonder zwartlakken ten aanzien van Zeggenschapsbepalingen), alle vetorechten en benoemingsrechten.
- **B-2 Auditverklaring**: verklaring met redelijke mate van zekerheid (type-2, bijv. ISAE 3000 of gelijkwaardig) van een Onafhankelijke Auditor, over het ontwerp én de werking gedurende [12] maanden, met scope die alle Kritieke Componenten en Onderaannemers omvat. Certificaten (ISO 27001, SOC 2, C5, SecNumCloud en dergelijke) bewijzen alleen wat hun scope-verklaring zegt en vervangen B-2 niet.
- **B-3 Bestuurdersverklaring**: schriftelijke verklaring, ondertekend door een statutair bestuurder van de Opdrachtnemer én van de Uiteindelijke Zeggenschapshebber, dat de verklaringen waar zijn, met de uitdrukkelijke bevestiging dat een onjuiste verklaring grond is voor S-3 en S-4. Persoonlijke aansprakelijkheid van de ondertekenaar blijft bestaan.
- **B-4 Technisch bewijs**: architectuurtekening, gegevensstroomregister (alle stromen van Klantgegevens, ook Metagegevens, Telemetrie, Logs, Back-ups, supportdumps, AI-verkeer, inclusief bestemmingsland en ontvangende entiteit), configuratie-exports, netwerkegress-metingen, en een door de Opdrachtgever of Onafhankelijke Auditor bijgewoonde demonstratie (proof-of-conformance), inclusief Intrekkingstest en sleuteltest.
- **B-5 Doorlopend**: auditrecht (AB-8 lid 3), jaarlijkse hertoets, steekproeven, en onaangekondigde technische controles door de Opdrachtgever of Onafhankelijke Auditor.
- **B-6 Wie controleert**: de Opdrachtgever beslist over de toets; de Onafhankelijke Auditor adviseert bindend over feiten. Een zelfverklaring zonder B-2, of met een voorbehoud ("voor zover", "naar beste weten", "in beginsel"), levert voor de toets het niveau 0 op voor het betrokken doel.

**AB-5 Sancties (S).**
- **S-1 Herstelplicht**: binnen [5] werkdagen herstel (en volledig rapport); boete [€ 10.000] per dag dat de overtreding voortduurt.
- **S-2 Boete**: verbeurt van rechtswege [€ 250.000] per overtreding, of [2%] van de jaarwaarde van de overeenkomst indien dat meer is, onverminderd recht op volledige schadevergoeding. Overtreding betreft elk afzonderlijk geval van Toegang, doorgifte, wijziging of onjuiste verklaring.
- **S-3 Opschorting en ontbinding**: de Opdrachtgever mag de eigen betalingsverplichtingen opschorten, en de overeenkomst geheel of gedeeltelijk buitengerechtelijk ontbinden (art. 6:267 BW), zonder dat de Opdrachtnemer schadevergoeding of boete kan vorderen en met behoud van recht op de dienst gedurende de exitperiode.
- **S-4 Exit op kosten van de Opdrachtnemer**: bij ontbinding of beëindiging op grond van deze bijlage verleent de Opdrachtnemer gedurende maximaal [24] maanden voortzetting van de Dienst tegen de oude prijs en alle medewerking aan migratie (export in open formaten, parallel draaien, kennisoverdracht, vrijgave van escrow), op kosten van de Opdrachtnemer. Zij verleent dit ook als zij de Dienst om redenen die buiten de wil van de Opdrachtgever liggen niet kan voortzetten (S-4 geldt ook bij sanctie of Niet-EU-Bevel).
- **S-5 Uitsluiting en schade**: bij een onjuiste verklaring in de inschrijving of tijdens de looptijd: uitsluiting van de lopende procedure en aanspraak op toepassing van art. 2.87 Aw ten aanzien van latere procedures; onbeperkte aansprakelijkheid voor schade uit ongeoorloofde Toegang of doorgifte van Klantgegevens (de gebruikelijke aansprakelijkheidsbeperking geldt niet).
- **S-6 Uitsluiting van tegenwerpingen**: de Opdrachtnemer kan zich niet beroepen op overmacht, op Niet-EU-wetgeving, op een bevel van een buitenlandse autoriteit, op een bepaling in een licentie of onlinevoorwaarden, of op het handelen van een Groepsmaatschappij of Onderaannemer, tegen toepassing van S-1 tot en met S-5.

**AB-6 Geen "voor zover wettelijk verplicht"-voorbehoud; Niet-EU-Bevelprotocol.**
"1. Geen bepaling uit deze overeenkomst, of uit een voorwaarde van de Opdrachtnemer of Onderaannemer, staat verstrekking van Klantgegevens, Toegang, opschorting of wijziging van de Dienst toe op grond van een Niet-EU-Bevel, 'voor zover wettelijk verplicht' of een soortgelijk voorbehoud. Wettelijk is uitsluitend D-23.
2. Bij een Niet-EU-Bevel: (a) de ontvanger weigert gehoor te geven voor zover het EU- of Nederlandse recht dat toestaat, en verzet zich met alle beschikbare rechtsmiddelen tot in hoogste instantie, op kosten van de Opdrachtnemer; (b) de Opdrachtnemer verstrekt uitsluitend gegevens die hij technisch zelf onbeperkt mag lezen en die niet in de Dienst bij de Opdrachtgever zijn versleuteld met Sleutelmateriaal waarover uitsluitend de Opdrachtgever beschikt; (c) de Opdrachtnemer meldt volgens AB-3 lid 2; (d) de Opdrachtnemer beperkt elke verstrekking tot het strikt noodzakelijke minimum.
3. Een verstrekking of opschorting in strijd met dit artikel is een toerekenbare tekortkoming. Een conflict met niet-EU-recht komt voor risico van de Opdrachtnemer, en leidt tot S-2, S-3 en S-4 naar keuze van de Opdrachtgever.
4. Heeft de Opdrachtnemer redelijkerwijs reden te verwachten dat zij niet kan voldoen zonder een wet te schenden, dan stelt zij de Opdrachtgever daarvan onmiddellijk in kennis en zet zij de Dienst op verzoek over naar een inrichting waarin zij daarmee niet in strijd kan komen (exit, S-4)."

**AB-7 Zeggenschap en Toegang als beslissend criterium.** Bij elk begrip waarover twijfel bestaat gelden D-7 en D-8. Bij een niveau-omschrijving uit het framework ("indirect control", "marginal control", "meaningful influence") geldt voor deze overeenkomst uitsluitend de operationalisering in D-20, D-21 en de eisen in deze bijlage; het framework-taalgebruik is voor de uitleg niet bepalend.

**AB-8 Auditrecht, hertoets en tijdelijke borging.**
"1. De Opdrachtnemer toont jaarlijks, en bij elke Triggergebeurtenis binnen [30] dagen, met B-2 aan dat zij aan elke eis voldoet. Zonder die verklaring geldt S-1.
2. De Opdrachtgever mag het aangeboden niveau per doel te allen tijde hertoetsen; een daling onder het vereiste minimum is een tekortkoming waarop S-1 tot en met S-4 van toepassing zijn.
3. De Opdrachtgever, de door haar aangewezen Onafhankelijke Auditor en bevoegde toezichthouders (bijv. toezichthouder cyberveiligheid, Auditdienst Rijk, AP) mogen zonder voorafgaande aankondiging, ter plaatse en op afstand, de Opdrachtnemer en alle Onderaannemers auditen, inclusief inzage in broncode, configuratie, logbestanden en contracten, en technische tests uitvoeren. Geheimhoudingsafspraken met derden gaan hier niet voor.
4. Als de Opdrachtgever de classificatie van gegevens of dienst verhoogt, is de Opdrachtnemer binnen [12] maanden verplicht het daarbij horende niveau te leveren, of anders de exit (S-4) te honoreren, zonder kosten voor de Opdrachtgever."

---

# DEEL B. Constructies per doel en niveau

Niveaubetekenis voor de eisen hieronder: **niveau 2** sluit de datakanalen, de rechtskeuze en de contractuele zeggenschap, en laat indirecte niet-EU-controle toe zolang die geen Toegang of Opschortingsmiddel geeft. **Niveau 3** eist daarbovenop structurele EU-Zeggenschap, technische onafhankelijkheid (Intrekkingstest, D-21) en beperkt niet-EU-invloed tot Marginale Afhankelijkheid (D-20). De formule zet de eis op SOV-2, 3, 4, 7 vanaf niveau 2 en begrenst op 3 (yaml `vorm`); daardoor is "gunning naar 4" nooit een harde eis (zie deel C).

Afkortingen in de eistekst: de Uitsluitingsformule "Uitgesloten Partij" is D-25 (daaronder: Opdrachtnemer, Groepsmaatschappijen, Onderaannemers, hun moedermaatschappijen en licentiegevers, elke Niet-EU-Entiteit en elke niet-EU-overheid).

---

## SOV-2 Legal & Jurisdictional Sovereignty

### Niveau 2

**2.2.1 EU-dochter als contractpartij, moeder buiten de EU**
- *Constructie.* De overeenkomst wordt gesloten met een BV of GmbH naar Nederlands/Duits recht; de uiteindelijke moeder zit in een niet-EU-land met extraterritoriale bevoegdheden (bijv. CLOUD Act "possession, custody or control"). De inschrijver stelt: "contractpartij is een EU-entiteit, EU-recht is van toepassing, dus SEAL-2".
- *Waarom het kan.* Het framework noemt "degree of exposure to non-EU laws with cross-border reach" en "channels through which non-EU authorities could compel access", maar vraagt niet naar de eigendomsketen als bewijs. Bij SEAL-2 is indirecte niet-EU-controle zelfs uitdrukkelijk toegestaan; de formule toetst alleen het door de inschrijver aangeboden niveau (`voldoet()` neemt het getal over).
- *Eis.* "Uitsluitend de Opdrachtgever heeft Toegang tot Klantgegevens, en geen Uitgesloten Partij, daaronder begrepen de Opdrachtnemer, diens Groepsmaatschappijen, Onderaannemers, hun moedermaatschappijen en elke Niet-EU-Entiteit, heeft die Toegang of kan die door een Niet-EU-Bevel verkrijgen. De Opdrachtnemer legt vóór gunning de volledige keten van Zeggenschap tot en met de Uiteindelijke Zeggenschapshebber vast (B-1). Voor de toepassing van deze eis geldt de aanwezigheid van een Niet-EU-Entiteit in de keten alleen als aanvaardbaar indien al het volgende vaststaat: (a) die Niet-EU-Entiteit heeft geen Toegang en geen Zeggenschap als bedoeld in D-7 onder (c) of (d); (b) Klantgegevens zijn niet leesbaar voor de Opdrachtnemer (zie 3.2.1); (c) AB-6 is van toepassing."
- *Bewijs.* B-1 en B-2 (scope: Toegang en Bevelsrisico), B-3 door ook de moedermaatschappij; jaarlijkse hertoets. Opdrachtgever controleert met Onafhankelijke Auditor.
- *Sanctie en doorwerking.* S-2, S-3, S-4; AB-2 voor alle Groepsmaatschappijen; AB-3 bij elke Wijziging van Zeggenschap; onjuiste B-3: S-5.

**2.2.2 Rechtskeuze, forum en voorwaardenhiërarchie**
- *Constructie.* Hoofdovereenkomst naar Nederlands recht, maar: arbitrage in het buitenland, een bevoegdheidsclausule voor een buitenlandse rechter voor IP- of licentiegeschillen, een "service terms"-bijlage naar recht van een niet-EU-staat, onlinevoorwaarden die bij gebruik gelden en bij botsing voorgaan, of acceptable-use-regels van de moeder.
- *Waarom het kan.* Het framework vraagt "the national legal system governing the provider's operations and contracts", niet naar het geheel van toepasselijke voorwaarden of hun rangorde.
- *Eis.* "Op de overeenkomst en alle daarmee verband houdende voorwaarden, bijlagen, productvoorwaarden, licenties, onlinevoorwaarden, service- en gebruiksbeleid is uitsluitend Nederlands recht van toepassing, en uitsluitend de Nederlandse rechter in [Den Haag] is bevoegd; arbitrage, mediation naar buitenlands recht en andere fora zijn uitgesloten. Geen voorwaarde van een Uitgesloten Partij is van toepassing, ook niet indien de Opdrachtgever door gebruik of klikken heeft ingestemd (AB-1 lid 4). Bij strijdigheid gaat de overeenkomst voor, en daarna deze bijlage."
- *Bewijs.* B-1 (volledige set contractdocumenten, inclusief alle verwijzingen naar voorwaarden op websites, bevroren als bijlage), B-3. Toets door Opdrachtgever (jurist).
- *Sanctie en doorwerking.* Strijdige bepaling is nietig (AB-1 lid 5); schending S-2; AB-2 voor Onderaannemer-voorwaarden; AB-3 lid 3 voor wijzigingen.

**2.2.3 "Voor zover wettelijk verplicht" als gat voor doorgifte en opschorting**
- *Constructie.* De voorwaarden zeggen: "wij verstrekken niet, tenzij wettelijk verplicht" en "wij kunnen de dienst opschorten indien nodig om te voldoen aan toepasselijk recht". "Toepasselijk recht" omvat dan ook niet-EU-recht van de moeder of een Groepsmaatschappij.
- *Waarom het kan.* SOV-2 beoordeelt "exposure"; het niveau-2-label ("EU law applicable and enforceable, with material non-EU dependencies remaining") zegt niets over wat een leverancier mag doen bij een buitenlands bevel.
- *Eis.* Opname van AB-6 integraal. Aanvullend: "De Opdrachtnemer verklaart dat geen Uitgesloten Partij op grond van enig niet-EU-recht verplicht kan worden Klantgegevens te verstrekken of de Dienst op te schorten die zij zelf kan lezen, en dat zij, voor zover dat toch zou kunnen, Klantgegevens technisch uitsluitend in een vorm bewaart die zij niet kan lezen (zie 3.2.1)."
- *Bewijs.* B-3 (inclusief transparantierapport van laatste [3] jaar over ontvangen Niet-EU-Bevelen per entiteit in de keten, ook nul-rapportage), B-2.
- *Sanctie en doorwerking.* S-2 per verstrekking, S-3, S-4, S-6; melding AB-3 lid 2 (dead-man-verklaring).

**2.2.4 Zelfverklaring van het niveau, certificaten als schijnbewijs**
- *Constructie.* Inschrijver verklaart "SEAL-2/3 op SOV-2" met verwijzing naar ISO 27001, SOC 2, C5, een "sovereign"-label of eigen whitepaper. De scope van die certificaten dekt de keten of de juridische blootstelling niet.
- *Waarom het kan.* Het framework: "assessment based on the answers of the tenderer supplemented by supporting document ... and by public information made available by the tenderer". Er staat niet dat verklaringen onafhankelijk worden geverifieerd en waarop de bewijslast ligt.
- *Eis.* "Het aangeboden niveau voor SOV-2 wordt uitsluitend erkend voor zover het is bevestigd in een verklaring van een Onafhankelijke Auditor (B-2) die expliciet de eisen 2.2.1 tot en met 2.2.6 dekt. Certificaten en zelfverklaringen zonder die dekking leveren niveau 0 op."
- *Bewijs.* B-2, B-6. *Sanctie en doorwerking.* Onjuiste verklaring: S-5; verval van de gunning; AB-8 hertoets.

**2.2.5 Eenzijdige wijziging van voorwaarden en overdracht van het contract**
- *Constructie.* Recht om "diensten en voorwaarden van tijd tot tijd te wijzigen" (algemeen in onlinevoorwaarden), vervanging van de contractpartij door een niet-EU Groepsmaatschappij, of overgang van het contract bij fusie.
- *Waarom het kan.* Het contract wordt per moment van inschrijving beoordeeld; wijzigingen na gunning staan buiten de toets (framework gaat over "evidence" bij inschrijving).
- *Eis.* AB-3 lid 3, aangevuld met: "Elke wijziging van de Dienst of de voorwaarden die een eis uit deze bijlage raakt, vereist voorafgaande, schriftelijke, specifieke instemming van de Opdrachtgever; stilzwijgen geldt nooit als instemming. De overeenkomst, rechten en plichten gaan niet over op een andere entiteit dan een EU-Entiteit zonder Niet-EU-Zeggenschap en alleen na goedkeuring."
- *Bewijs.* B-3, jaarlijkse B-2 (wijzigingenregister). *Sanctie en doorwerking.* Wijziging zonder instemming is nietig en S-2/S-3; AB-2 en AB-3.

**2.2.6 Verkoopentiteit ongelijk aan leverende entiteit (reseller-, marketplace- en backoffice-constructie)**
- *Constructie.* De contractpartij is een EU-bv die alleen factureert; de dienst wordt geleverd en beheerd door een niet-EU-Groepsmaatschappij onder een intragroepsovereenkomst, of door een "technologiepartner" die ook verwerker is.
- *Waarom het kan.* De formule en het framework beoordelen "the provider" als één entiteit.
- *Eis.* "De Opdrachtnemer levert en beheert de Dienst zelf, uitsluitend door Bevoegd Personeel; elke andere partij die Toegang heeft, treedt op als Onderaannemer volgens AB-2 en is vooraf goedgekeurd. Intragroepsovereenkomsten waarin een Uitgesloten Partij prestaties verricht, worden overgelegd (B-1) en zijn onderworpen aan AB-2."
- *Bewijs.* B-1, B-4 (gegevensstroomregister), B-2. *Sanctie en doorwerking.* S-2, S-3; AB-2 lid 4 (register).

### Niveau 3

**2.3.1 Joint venture of EU-bedrijf met niet-EU-technologiepartner (aandeelhoudersovereenkomst, vetorechten, licentie)**
- *Constructie.* Een EU-entiteit (soms met EU-meerderheid) exploiteert een dienst op technologie van een niet-EU-partner onder licentie. Reserved matters, vetorechten, benoemingsrechten, optierechten of de licentie zelf geven de partner feitelijke Zeggenschap. Zo kan een JV met EU-meerderheid in aandelen toch "marginal control" claimen.
- *Waarom het kan.* SEAL-3 spreekt van "meaningful but not full influence" en "marginal control"; er is geen meetlat. Een meerderheid in aandelen lijkt voldoende, terwijl de macht in de licentie zit (D-7 onder (c) en (d)).
- *Eis.* "Uitsluitend EU-Entiteiten hebben Zeggenschap over de Opdrachtnemer. Geen Niet-EU-Entiteit en geen andere Uitgesloten Partij heeft: een benoemings-, schorsings- of ontslagrecht of vetorecht ten aanzien van bestuurders of sleutelfunctionarissen; een vetorecht of goedkeuringsrecht over begroting, strategie, prijzen, personeel, locaties, Onderaannemers, producten, updates of de uitvoering van deze overeenkomst; opties of voorkeursrechten op aandelen; of de mogelijkheid de licentie, het Updatekanaal of de dienstverlening in te trekken, te beperken of te vertragen. Afhankelijkheden van een Niet-EU-Entiteit zijn uitsluitend toegestaan voor zover het Marginale Afhankelijkheid is (D-20)."
- *Bewijs.* B-1 inclusief integrale aandeelhouders-, licentie-, financierings- en intragroepsovereenkomsten, B-2 (Zeggenschapstoets door Onafhankelijke Auditor, zonder zwartlakken), B-3 van alle aandeelhouders met ≥ [10]%.
- *Sanctie en doorwerking.* S-3, S-4, S-5 (onjuist B-3); AB-2 voor de technologiepartner (rechtstreeks derdenbeding); AB-3 bij elke wijziging in overeenkomsten.

**2.3.2 Wijziging van Zeggenschap na gunning**
- *Constructie.* Aan het begin voldoet de structuur; na gunning wordt het bedrijf overgenomen, wordt een optie uitgeoefend, of verwatert het EU-belang via een emissie of converteerbare lening. De overeenkomst blijft formeel van kracht.
- *Waarom het kan.* Het framework noemt "assurances against change of control" alleen als contributing factor op SOV-1, dat in de formule alleen gunning is. Er is geen minimumeis en de formule kent geen doorlopende toets (alleen inschrijving).
- *Eis.* "Elke Wijziging van Zeggenschap bij de Opdrachtnemer, een Groepsmaatschappij of een Kritieke Onderaannemer die ertoe leidt dat een Niet-EU-Entiteit Zeggenschap krijgt, is slechts toegestaan met voorafgaande schriftelijke instemming van de Opdrachtgever. Instemming wordt geweigerd indien daardoor een eis uit deze bijlage niet meer wordt nageleefd. Bij ontstaan van zulke Zeggenschap zonder instemming heeft de Opdrachtgever het recht (a) te ontbinden, (b) een pre-agreed overnamerecht uit te oefenen via een door haar aangewezen EU-Entiteit op de Kritieke Componenten en de exploitatie tegen een door een onafhankelijk deskundige vastgestelde prijs, en (c) de exit (S-4) te activeren."
- *Bewijs.* AB-3 lid 1 melding; B-3 jaarlijks; aandeelhoudersregister en UBO-uittreksel [elk kwartaal]; B-2.
- *Sanctie en doorwerking.* S-2 [€ 1.000.000] bij niet-melden, S-3, S-4; AB-2 voor Onderaannemers (kettingbeding met overnamerecht).

**2.3.3 Ring-fenced "sovereignty board" en schijnonafhankelijkheid**
- *Constructie.* Een EU-entiteit met een bestuur of adviesraad van EU-ingezetenen, maar waarvan de moeder alle aandelen houdt, het bestuur kan ontslaan, de financiering levert en de IP bezit. De onafhankelijkheid is statutair, niet feitelijk.
- *Waarom het kan.* Bij "meaningful influence" telt de vermelde bestuursstructuur; de feitelijke machtsmiddelen (financiering, IP, personeel) blijven buiten beeld.
- *Eis.* "Geen Niet-EU-Entiteit en geen andere Uitgesloten Partij heeft het recht of de feitelijke mogelijkheid bestuurders of toezichthouders van de Opdrachtnemer te benoemen, te schorsen of te ontslaan, of de financiering, kasstromen, garanties, intragroepsleningen, cash pooling, liquiditeit of IP van de Opdrachtnemer te beheersen of te beperken. De Opdrachtnemer houdt een continuïteitsreserve aan van [12] maanden operationele kosten bij een EU-bank, onaantastbaar voor groepsbetalingen (ringfence). De bevoegdheden van bestuur en toezicht zijn statutair verankerd en niet bij overeenkomst te wijzigen zonder instemming van de Opdrachtgever."
- *Bewijs.* B-1 (statuten, besluitenregister, financieringsovereenkomsten), B-2, jaarrekening en bankverklaring; Onafhankelijke Auditor test onder meer of bestuurders ontslagen konden worden.
- *Sanctie en doorwerking.* S-3, S-4, S-5; AB-3 lid 1.

**2.3.4 Personeel met binding aan niet-EU-entiteit of -overheid**
- *Constructie.* Beheerders zijn formeel EU-medewerkers, maar vallen onder instructies of rapportage van de moeder, werken in een gedeelde organisatie, zijn gedetacheerd vanuit niet-EU, of staan onder een niet-EU-regime (bijv. verplichtingen om bevindingen aan een niet-EU-overheid te melden).
- *Waarom het kan.* "Operations under indirect control" omvat geen toets op arbeidsrelaties of rapportageplichten.
- *Eis.* "Uitsluitend Bevoegd Personeel (D-12) verricht werkzaamheden met Toegang tot de Dienst of Klantgegevens. Niemand die instructie-, rapportage- of vergelijkbare verplichtingen heeft jegens een Niet-EU-Entiteit of Niet-EU-overheid ten aanzien van de Dienst, verricht zulke werkzaamheden. Detachering of inlening vanuit een Uitgesloten Partij is verboden. De Opdrachtnemer houdt een personenregister bij (naam, werkgever, rol, Toegang, screening)." Dit stuurt op rechtspositie, niet op nationaliteit.
- *Bewijs.* B-4 (personenregister, HR-structuur, arbeidsovereenkomsten, verklaringen), B-2, steekproef door Opdrachtgever.
- *Sanctie en doorwerking.* S-1 (binnen [24] uur verwijderen van Toegang), S-2 per persoon; AB-2; AB-3 (mutaties binnen [5] werkdagen).

**2.3.5 Exportcontrole, sancties en "international regimes" als achterdeur**
- *Constructie.* De voorwaarden bevatten een recht om de dienst te beperken bij sancties, exportcontrole of "compliance with laws", of de technologie is zelf onder een niet-EU-exportregime gebracht (licentieplicht voor onderdelen, technologie of updates).
- *Waarom het kan.* Het framework noemt "applicability of international regimes, which may restrict usage or transfer" als factor, zonder meetbare drempel; de formule vertaalt dat niet.
- *Eis.* "De Opdrachtnemer verklaart en staat ervoor in dat geen sanctie-, exportcontrole- of handelsregime van een Niet-EU-Staat de levering, het gebruik, de updates, de Support of de exit van de Dienst of een Kritieke Component aan de Opdrachtgever kan beperken, en dat er geen licentie of toestemming van een niet-EU-autoriteit voor de uitvoering nodig is. Mocht dat veranderen, dan is dat een Triggergebeurtenis en blijft de Opdrachtnemer, ook zonder licentie, tot en met de exit gebonden aan alle prestaties. Een beroep op die regimes is uitgesloten (S-6). De Opdrachtnemer kan geen Opschortingsmiddel inroepen."
- *Bewijs.* B-3, B-2 (juridische analyse en export-classificatie van alle Kritieke Componenten door een Onafhankelijke Auditor/jurist), escrow volgens D-20.
- *Sanctie en doorwerking.* S-2, S-3, S-4 (ook zonder verwijtbaarheid); AB-2 voor leveranciers van Kritieke Componenten.

**2.3.6 Onbepaald niveau-3-label ("meaningful influence") in de beoordeling**
- *Constructie.* De inschrijver betoogt dat zijn eigen niet-EU-invloed "marginaal" is en bepleit SEAL-3 op SOV-2 via een kwalitatieve toelichting. De beoordelaar moet een open begrip invullen en loopt een bezwaar- en kort-gedingrisico.
- *Waarom het kan.* Zie fw.txt par. 4: "Material weaknesses ... will result in lowering the overall assurance level" laat de beslissing aan de beoordelaar zonder toetsingskader.
- *Eis.* "Voor de beoordeling van de SOV-2-score gelden uitsluitend de eisen 2.2.1 tot en met 2.3.5 en de definities D-7, D-8, D-20 als toetsingskader (AB-7). Elk niet-aantoonbaar onderdeel levert een lager niveau op; het hoogst haalbare niveau is het niveau van het laagst scorende onderdeel."
- *Bewijs.* B-2, B-6. *Sanctie.* S-5 bij onjuiste verklaring; heroverweging bij AB-8.

---

## SOV-3 Data & AI Sovereignty

### Niveau 2

**3.2.1 Sleutel van de klant, én van de leverancier (dubbele sleutel, escrow, noodsleutel, leveranciersbeheerde HSM)**
- *Constructie.* "Customer-managed key"/BYOK/HYOK, maar: (a) de leverancier houdt een eigen wrapping- of herstelsleutel, een escrow- of "break-glass"-sleutel, of de klantsleutel wordt in de KMS van de leverancier geïmporteerd en daar gebruikt; (b) de HSM-software, -firmware, -bedieningsomgeving of het beheer ligt bij de leverancier of diens technologiepartner, die dus de sleutels kan extraheren of de HSM kan manipuleren; (c) de sleutel mag in "noodgevallen" worden overruled; (d) sleutelbeheer door de klant is alleen via een console van de leverancier.
- *Waarom het kan.* Framework: "only the customer, not the provider, has effective control over cryptographic access". Het begrip "effective control" is niet gedefinieerd; "customer has a key" lijkt te volstaan. Bij SEAL-2 (indirect control) kan een tweede sleutel worden gepresenteerd als "indirect".
- *Eis.* "Uitsluitend de Opdrachtgever heeft Cryptografische Toegang tot Klantgegevens. Geen Uitgesloten Partij, daaronder begrepen de Opdrachtnemer, diens Groepsmaatschappijen en Onderaannemers, bezit, genereert, bewaart, kopieert, wrapt, herstelt, escrowt of kan gebruiken: Sleutelmateriaal (D-11), een wrapping-, herstel-, nood- of fragmentsleutel, of een kopie of afleiding daarvan; en heeft evenmin Zeggenschap over of Toegang tot de HSM, KMS, firmware, software of beheeromgeving waarin dat Sleutelmateriaal wordt gegenereerd of gebruikt. De Sleutelkluis staat onder uitsluitende Zeggenschap van de Opdrachtgever (eigen HSM in EU-locatie van Opdrachtgever of een EU-Entiteit-dienstverlener die geen Uitgesloten Partij is). Een overruling, noodprocedure of herstel door een Uitgesloten Partij is uitgesloten; vernietiging door de Opdrachtgever is onomkeerbaar. Sleutels zijn niet exporteerbaar naar, en worden niet gebruikt vanuit, systemen buiten de EU."
- *Bewijs.* B-4 (sleutelceremonie bijgewoond door Opdrachtgever en Onafhankelijke Auditor, sleutelhiërarchieschema, HSM-firmware-attest, configuratie-export), B-2 (inclusief "sleuteltest": Opdrachtgever vernietigt een testsleutel en de Opdrachtnemer toont dat geen testgegevens leesbaar zijn, ook niet vanuit back-ups), B-3.
- *Sanctie en doorwerking.* S-2 [€ 1.000.000 per vastgestelde kopie], S-3, S-4, S-5 (aansprakelijkheid onbeperkt); AB-2 voor HSM- en KMS-leveranciers; melding van elke wijziging in HSM-firmware of beheer volgens AB-3.

**3.2.2 "Data in de EU" maar Metagegevens, Logs en Telemetrie erbuiten**
- *Constructie.* Alleen de inhoud staat in de EU (data residency). Metagegevens, Telemetrie, Logs, diagnostische gegevens, facturatiegegevens, accountnamen, gebruikspatronen, antimisbruikanalyse en beheerdata worden naar centrale niet-EU-systemen gestuurd.
- *Waarom het kan.* Het framework spreekt over "storage and processing" en "no fallback to third countries", maar benoemt Metagegevens en Telemetrie niet. De formule kent alleen G (gegevensklasse) van de inhoud; Metagegevens vallen in de praktijk onder "intern".
- *Eis.* "Opslag, verwerking en Toegang ten aanzien van alle Klantgegevens, daaronder begrepen Metagegevens, Telemetrie en Logs, vinden uitsluitend plaats in de EU en uitsluitend door Bevoegd Personeel en systemen onder uitsluitende Zeggenschap van EU-Entiteiten. Geen Uitgesloten Partij ontvangt, leest of kan Metagegevens, Telemetrie of Logs ontvangen of afleiden, ook niet in geaggregeerde, gepseudonimiseerde of geanonimiseerde vorm, tenzij de Onafhankelijke Auditor aantoont dat herleiding onmogelijk is. Het bepaalde in dit artikel geldt ook voor tooling en systemen van Onderaannemers. De Opdrachtnemer verstrekt een volledig Gegevensstroomregister."
- *Bewijs.* B-4: gegevensstroomregister, netwerkegress-meting door de Onafhankelijke Auditor [gedurende 30 dagen, productie], DNS/IP-bestemming per stroom, configuratie van telemetrie-uitschakeling; B-2.
- *Sanctie en doorwerking.* S-1, S-2 per stroom, S-3; AB-2; AB-3 lid 3 (nieuwe stroom of nieuwe functie is wijziging).

**3.2.3 Back-ups, replica's, snapshots, supportdumps en crashdumps buiten de EU**
- *Constructie.* Primaire opslag in de EU, maar disaster recovery, geo-replicatie, supportdumps, crashrapporten of "abuse-scanning"-kopieën gaan naar niet-EU-regio's of worden naar het supportteam elders gestuurd.
- *Waarom het kan.* Zelfde als 3.2.2; de formule vraagt niet naar afgeleide kopieën.
- *Eis.* "Alle kopieën van Klantgegevens, daaronder begrepen back-ups, replica's, snapshots, archieven, dumps, crashrapporten, caches en testomgevingen, staan uitsluitend in de EU en zijn versleuteld met Sleutelmateriaal volgens 3.2.1. Het verzenden van dumps of Klantgegevens naar een Uitgesloten Partij ter analyse, diagnose of ontwikkeling is verboden, ook met toestemming van een medewerker van de Opdrachtgever, tenzij Opdrachtgever per geval schriftelijk en vooraf heeft ingestemd (Goedgekeurde Toegang)."
- *Bewijs.* B-4: inventaris van alle opslaglocaties met entiteit; steekproef; B-2.
- *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2; AB-3.

**3.2.4 AI-verwerking buiten de EU en gebruik van klantgegevens door de leverancier**
- *Constructie.* Data staat in de EU, maar prompts, context, embeddings of modeluitvoer worden verwerkt door een model in de VS ("cross-region inference", "global endpoints"), prompts worden gelogd voor "abuse monitoring" door menselijke reviewers, of klantgegevens verbeteren het model of de dienst.
- *Waarom het kan.* SOV-3 noemt AI-onderdelen ("extent to which AI models and data pipelines are ... hosted, and governed under EU control"), maar het is een "extent"-criterium en in de formule volgt dit het gegevensniveau G, dat AI-verkeer niet onderscheidt (tendersoort `ict-ai` heeft U=1 en G=2).
- *Eis.* "AI-invoer, -uitvoer, -context en alle tussenproducten van AI-verwerking (D-9) worden uitsluitend verwerkt op systemen in de EU onder uitsluitende Zeggenschap van EU-Entiteiten. Geen Uitgesloten Partij gebruikt Klantgegevens voor training, fine-tuning, evaluatie, productverbetering, misbruikdetectie of menselijke review. De modelgewichten die voor de Dienst worden ingezet staan in de EU en kunnen niet worden ingetrokken of geblokkeerd door een Uitgesloten Partij. Elke verwerking buiten de EU, ook 'tijdelijk', 'voor capaciteit' of 'bij uitval', is verboden (geen fallback)."
- *Bewijs.* B-4 (AI-gegevensstroom, modelherkomst, contractuele verklaring van modelleverancier), B-2, B-3 van de modelleverancier; modelaudit.
- *Sanctie en doorwerking.* S-1, S-2 per verwerkingsgebeurtenis, S-3; AB-2 voor model- en plug-in-leveranciers; AB-3 bij elke modelwijziging.

**3.2.5 "Verwijderd" maar niet weg (logische verwijdering, back-ups, bewaring)**
- *Constructie.* Verwijdering is een logische markering; kopieën leven maanden door in back-ups, bij Onderaannemers en in logs; "legal hold" van de leverancier houdt gegevens vast.
- *Waarom het kan.* Het framework vraagt "irreversible removal of data, with verifiable evidence", maar bij SEAL-2 kan een "beleid" bewijs lijken.
- *Eis.* "Na elke verwijderopdracht en bij einde van de overeenkomst zijn Klantgegevens binnen [30] dagen onomkeerbaar vernietigd, bij de Opdrachtnemer én alle Onderaannemers, door vernietiging van het Sleutelmateriaal (crypto-shredding) en overschrijving van het medium voor zover niet versleuteld. De Opdrachtnemer houdt geen kopie aan, ook niet op grond van een eigen belang of 'legal hold' op grond van niet-EU-recht. Een legal hold onder D-23 wordt direct gemeld."
- *Bewijs.* Vernietigingsverklaring per gebeurtenis (B-3), B-2, technische steekproef (herstelpoging door Auditor).
- *Sanctie en doorwerking.* S-2 per kopie, S-5 (aansprakelijkheid onbeperkt); AB-2.

**3.2.6 Zichtbaarheid en "Lockbox" die de leverancier kan overrulen**
- *Constructie.* Klant ziet toegangslogs, maar deze zijn gefilterd, vertraagd of beperkt in bewaartijd; of er is een goedkeuringsmechanisme (customer lockbox) waarvan de leverancier de uitkomst bij "noodsituatie" mag omzeilen of dat standaard "auto-approve" is.
- *Waarom het kan.* "Visibility into when, where, and by whom data is accessed" meet zichtbaarheid, niet beheersing.
- *Eis.* "Elke Toegang tot Klantgegevens door een Uitgesloten Partij is uitsluitend mogelijk als Goedgekeurde Toegang (D-8). De Opdrachtgever ontvangt alle toegangs-, beheer- en gegevenslogs ongefilterd, in real-time, in een door haar beheerd en onaantastbaar logsysteem, met een bewaartermijn van [24] maanden. Een noodprocedure ('break-glass') die de goedkeuring omzeilt is verboden."
- *Bewijs.* B-4 (live demonstratie van weigering en afdwinging; poging tot omzeiling door Auditor), B-2.
- *Sanctie en doorwerking.* S-1, S-2 per niet-goedgekeurde toegang, S-3; AB-2.

### Niveau 3

**3.3.1 Sleutelkluis: updatekanaal, firmware en vertrouwensanker bij niet-EU-partij**
- *Constructie.* De klant is formeel eigenaar van de sleutel, maar de HSM-firmware en -software komen van een niet-EU-fabrikant met remote update; of de sleutel wordt vrijgegeven aan een "enclave" na attestatie door een niet-EU-attestatiedienst of -rootkey.
- *Waarom het kan.* "Marginal control" laat een niet-EU-vertrouwensanker toe. Het framework zegt niet dat firmware en attestatie ook onder EU-Zeggenschap moeten vallen.
- *Eis.* "Voor Sleutelkluizen en vertrouwde rekenomgevingen (confidential computing) geldt: (a) firmware en software worden alleen geïnstalleerd na verificatie en vrijgave door Bevoegd Personeel van een EU-Entiteit onder Zeggenschap van de Opdrachtgever, met reproduceerbare builds of een onafhankelijke Source-review; (b) geen Uitgesloten Partij heeft een remote update-, beheer- of attestatiekanaal; (c) attestatie en sleutelvrijgave vinden plaats via een verificatiedienst onder uitsluitende Zeggenschap van de Opdrachtgever; (d) een niet-EU-vertrouwensanker (chipfabrikant-attestatie, HSM-rootcertificaat) is alleen toegestaan als Marginale Afhankelijkheid (D-20) en wordt aanvullend gecontroleerd door de Onafhankelijke Auditor; (e) de Opdrachtgever kan de Sleutelkluis zonder medewerking van een Uitgesloten Partij vervangen."
- *Bewijs.* B-4 (firmware-herkomst, ondertekeningsketen, audit van updateprocedure), B-2, sleuteltest, Intrekkingstest.
- *Sanctie en doorwerking.* S-2 [€ 2.000.000], S-3, S-4; AB-2 voor HSM- en chipleveranciers; AB-3 voor elke firmware-wijziging.

**3.3.2 Subverwerkers en tooling met Klantgegevens, en hun moeders**
- *Constructie.* De verwerkersovereenkomst noemt alleen "hostingpartner"; ticket-, chat-, monitoring-, observability-, e-mail- en CRM-tools van niet-EU-leveranciers bevatten Klantgegevens (screenshots, logs, foutmeldingen); of de moeder van een EU-subverwerker is niet-EU.
- *Waarom het kan.* Framework: "location and legal control of critical suppliers or subcontractors" (SOV-4) en subverwerkers vallen niet expliciet onder SOV-3; de formule kent geen onderaannemerstoets.
- *Eis.* "Elk systeem of elke dienst die Klantgegevens kan bevatten, ontvangen of verwerken is een Onderaannemer (D-4), geregistreerd en goedgekeurd (AB-2 lid 4 en 5), ook tooling van de Opdrachtnemer zelf. Geen Onderaannemer is een Niet-EU-Entiteit, tenzij de tooling aantoonbaar geen Klantgegevens bevat (Gegevensstroomregister, Auditor). Bij elke Onderaannemer wordt de keten tot en met de Uiteindelijke Zeggenschapshebber getoond (B-1)."
- *Bewijs.* B-1, B-4, B-2 (dekking van tooling), steekproef (Auditor onderzoekt tickets en logs op inhoud).
- *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2 (kettingbeding); AB-3 (elke nieuwe tool is wijziging).

**3.3.3 Afgeleide gegevens, "geanonimiseerde" gegevens en eigen gebruik door de leverancier**
- *Constructie.* De leverancier claimt eigendom of gebruiksrecht op afgeleide, geaggregeerde of "geanonimiseerde" data (gebruiksstatistiek, inzichten, modeltraining, prestatiegegevens) en verwerkt die buiten de EU.
- *Waarom het kan.* G in de formule gaat over de klasse van de brongegevens; afgeleiden vallen er niet uitdrukkelijk onder.
- *Eis.* "Afgeleide gegevens zijn Klantgegevens (D-9). De Opdrachtnemer en Uitgesloten Partijen hebben daarop geen rechten, behalve voor zover de Opdrachtgever vooraf schriftelijk en per doel toestemming geeft. Anonimisering is alleen geldig na toets door de Onafhankelijke Auditor (herleidbaarheid onmogelijk, ook in combinatie met andere gegevens)."
- *Bewijs.* B-2, B-4 (data-inventaris afgeleide datasets), B-3.
- *Sanctie en doorwerking.* S-2, S-5; AB-2; AB-3.

**3.3.4 Support die "tijdelijk" toegang krijgt (just-in-time, goedgekeurd door de leverancier zelf)**
- *Constructie.* Medewerkers buiten de EU krijgen just-in-time-toegang tot omgevingen met Klantgegevens, op goedkeuring van een manager van de leverancier ("follow the sun").
- *Waarom het kan.* SOV-3 en SOV-4 spreken over Toegang en locatie van support, maar niet over wie goedkeurt. Goedkeuring door de leverancier zelf wordt als "controle" gepresenteerd.
- *Eis.* Zie 4.2.4 en 4.3.3 voor Support; hier aanvullend: "Toegang tot Klantgegevens is uitsluitend Goedgekeurde Toegang (D-8), uitsluitend voor Bevoegd Personeel in de EU, en wordt uitsluitend door de Opdrachtgever verleend."
- *Bewijs.* B-4, B-2, toegangslogs (3.2.6). *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2.

**3.3.5 AI-model met intrekbare licentie of externe afhankelijkheid (modelkill switch en safety-telemetrie)**
- *Constructie.* Het AI-model draait in een EU-regio, maar het modelgebruik is gebonden aan een licentie- of API-sleutel van de modelmaker; veiligheidsfilters of updates komen uit het buitenland; de modelmaker kan toegang intrekken.
- *Waarom het kan.* Het framework vraagt "minimizing dependency on non-EU technology stacks" als streven, niet als drempel.
- *Eis.* "Modellen en modelcomponenten (gewichten, tokenizers, veiligheidsfilters, adapters) worden geleverd onder een onherroepelijke licentie, staan bij Opdrachtgever of bij een EU-Entiteit zonder Uitgesloten Partij-Zeggenschap, en functioneren zonder verbinding met een Uitgesloten Partij. Een Opschortingsmiddel (D-14) is verboden. Modelwijzigingen zijn alleen toegestaan na schriftelijke instemming, en voor [24] maanden blijft de laatste goedgekeurde versie beschikbaar."
- *Bewijs.* B-4, Intrekkingstest voor het AI-onderdeel, escrow (D-20 onder (d)), B-2.
- *Sanctie en doorwerking.* S-3, S-4; AB-2 voor de modelmaker.

---

## SOV-4 Operational Sovereignty

### Niveau 2

**4.2.1 Exitregeling op papier**
- *Constructie.* De overeenkomst bevat een "exitplan", maar met hoge uitgaande dataverkeerskosten (egress fees), alleen gesloten formaten, medewerking uitsluitend tegen uurtarieven, geen testplicht, exit pas na einde contract, kortere exitperiode dan nodig.
- *Waarom het kan.* De formule telt K (contract = 1) alleen als "geen exitregeling" bestaat; een regeling op papier maakt K = 0 en verlaagt SOV-4 en SOV-6 met een niveau. Het framework: "ease of migrating workloads" zonder toetsbare maat.
- *Eis.* "De Opdrachtnemer waarborgt dat de Opdrachtgever de Dienst en alle Klantgegevens op elk moment, zonder kosten voor gegevensuitvoer, in open, gedocumenteerde, machineleesbare formaten (genoemd in bijlage [x]) kan exporteren en naar een derde of eigen beheer kan migreren, met alle medewerking van de Opdrachtnemer en Onderaannemers gedurende [24] maanden tegen de oorspronkelijke prijs. De exit is jaarlijks getest (volledige export en herstel in een omgeving zonder Uitgesloten Partij); zonder geslaagde test geldt K = 1. Een exitregeling is pas 'bestaand' in de zin van de formule als de Onafhankelijke Auditor een geslaagde test heeft vastgelegd."
- *Bewijs.* B-4 (exittest bijgewoond), B-2, B-3.
- *Sanctie en doorwerking.* S-1, S-2, S-4; AB-2 voor Onderaannemers die gegevens bewaren.

**4.2.2 Licentie-intrekking, opschorting, remote disable en "kill switch"**
- *Constructie.* Licenties zijn herroepbaar of tijdgebonden met periodieke controle bij een licentieserver; de leverancier mag de dienst opschorten bij "schending", sanctie, exportcontrole, betalingsachterstand of een bevel; softwarelicenties verlopen automatisch zonder verbinding.
- *Waarom het kan.* SOV-1 noemt "requests to cease or suspend the service" maar is in de formule gunning; SOV-4 noemt het niet expliciet. Het Opschortingsmiddel valt buiten de minimumeis.
- *Eis.* "Geen Uitgesloten Partij beschikt over een Opschortingsmiddel (D-14). Licenties zijn onherroepelijk en niet gebonden aan verbindingen, tijd of controle door een Uitgesloten Partij, gedurende de overeenkomst en de exitperiode. Opschorting door de Opdrachtnemer is uitsluitend toegestaan na een onherroepelijk vonnis van de Nederlandse rechter. In ieder geval kan de Dienst de Opdrachtgever niet worden ontzegd wegens betalingsgeschil, sanctie, exportcontrole of een Niet-EU-Bevel; in die gevallen geldt S-4 en blijft de Dienst doorlopen."
- *Bewijs.* B-4 (broncode-/configuratie-review van licentie- en toegangscontroles door de Auditor; Intrekkingstest), B-2, B-3.
- *Sanctie en doorwerking.* S-2 [€ 5.000.000 per opschorting], S-3, S-4, S-5; AB-2 voor licentiegevers (derdenbeding); AB-3.

**4.2.3 Eenzijdige wijziging van dienst, voorwaarden, prijzen en uitfasering**
- *Constructie.* Na gunning mag de leverancier functies uitfaseren, voorwaarden of prijzen wijzigen, formaten of API's wijzigen (lock-in) of de dienst in een ander product laten opgaan.
- *Waarom het kan.* Het contract wordt beoordeeld op een moment; K (contractafhankelijkheid) kijkt alleen naar looptijd en exitregeling.
- *Eis.* AB-3 lid 3, aangevuld: "Prijzen staan vast en worden alleen geïndexeerd volgens [CBS-indexcijfer]. Functies, API's en formaten worden niet uitgefaseerd of onverenigbaar gewijzigd binnen [36] maanden na schriftelijke aankondiging, en nooit gedurende de looptijd zonder instemming."
- *Bewijs.* B-3, wijzigingenregister (B-2 jaarlijks). *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2.

**4.2.4 Support "follow the sun" met toegang vanuit niet-EU-locaties**
- *Constructie.* Eerste- en tweedelijnssupport in de EU, maar buiten kantooruren schakelt de leverancier over op teams in de VS of Azië; ook het derde-lijns-engineeringsteam zit daar en krijgt (remote) Toegang.
- *Waarom het kan.* Framework: "operational support is delivered from within the EU and subject exclusively to EU legal frameworks"; de formule toetst niet op tijdstip of lijn, en een leverancier kan dit als uitzondering voor "nood" verbergen.
- *Eis.* "Support in alle lijnen (D-13) wordt uitsluitend door Bevoegd Personeel in de EU geleverd, 24 uur per dag, zeven dagen per week. Geen Uitgesloten Partij heeft op enig moment Toegang tot de Dienst of Klantgegevens of kan meekijken (schermdeling, remote-sessies). Support-escalatie naar een Uitgesloten Partij is uitsluitend mogelijk zonder Klantgegevens, via een door Bevoegd Personeel opgestelde en door de Opdrachtgever vrijgegeven gesaneerde beschrijving (zonder Metagegevens, logs of dumps)."
- *Bewijs.* B-4 (rooster, toegangslogs, supportprocessen, steekproef van tickets), B-2.
- *Sanctie en doorwerking.* S-1, S-2 per sessie, S-3; AB-2; AB-3 (wijziging in supportmodel).

**4.2.5 Onderaannemers en hun moedermaatschappijen**
- *Constructie.* Kritieke onderdelen (hosting, netwerk, hardwarebeheer, monitoring) worden door onderaannemers geleverd waarvan de moeder buiten de EU zit of die van de aanbieding zelf verzwegen worden ("we gebruiken partners").
- *Waarom het kan.* Het framework noemt "location and legal control of critical suppliers or subcontractors", maar de formule heeft geen veld voor onderaannemers.
- *Eis.* AB-2 integraal, en: "Elke Kritieke Onderaannemer is vermeld met Uiteindelijke Zeggenschapshebber. Geen Kritieke Onderaannemer is een Niet-EU-Entiteit, tenzij de afhankelijkheid Marginale Afhankelijkheid is (D-20); voor elke Kritieke Onderaannemer heeft de Opdrachtnemer een vervanger beschikbaar en getest binnen [6] maanden."
- *Bewijs.* B-1, B-2, het register (AB-2 lid 4). *Sanctie en doorwerking.* S-2, S-3; AB-3 (elk nieuwe onderaannemer vooraf).

**4.2.6 Beheerplane, identiteit, DNS en PKI buiten de EU ("data plane in de EU, control plane in de VS")**
- *Constructie.* De werklast draait in de EU, maar het beheerplane (control plane, IdP, DNS, certificaatautoriteit, licentieserver, orkestratie) draait wereldwijd of in de VS onder beheer van de leverancier.
- *Waarom het kan.* Het framework spreekt over "run, support and evolve independently of foreign control", maar de formule kent geen eis aan het beheerplane.
- *Eis.* "Het Beheerplane (D-24) staat in de EU, is eigendom van en wordt beheerd door een EU-Entiteit onder Zeggenschap van de Opdrachtgever, en is voor beheer, authenticatie, licentie en DNS niet afhankelijk van een Uitgesloten Partij. Identiteiten van beheerders worden uitgegeven door een IdP onder Zeggenschap van de Opdrachtgever. Globale beheerders (global admin) bij de Opdrachtnemer of Onderaannemers zijn uitgesloten."
- *Bewijs.* B-4 (architectuur, DNS-/PKI-analyse, afhankelijkheidskaart), Intrekkingstest, B-2.
- *Sanctie en doorwerking.* S-2, S-3, S-4; AB-2.

**4.2.7 Documentatie, broncode en kennis die onbereikbaar zijn**
- *Constructie.* Documentatie staat in een leverancierportal dat kan worden afgesloten; broncode en runbooks ontbreken; de "EU-talent pool" bestaat uit onbevoegden of bevat geen personen die de dienst zonder niet-EU-hulp kunnen draaien.
- *Waarom het kan.* "Existence of an EU-based talent pool" en "availability of full technical documentation, source code" zijn open vragen waarop met beleid of aantallen wordt geantwoord.
- *Eis.* "De Opdrachtnemer levert, en houdt actueel, volledige technische documentatie, runbooks en (voor Kritieke Componenten, zie D-20 onder (d)) broncode en bouwomgeving in escrow bij een Onafhankelijke Escrow-agent in de EU, met vrijgave bij elke Triggergebeurtenis. De Opdrachtnemer toont jaarlijks, in een overnameoefening, dat Bevoegd Personeel van de Opdrachtgever of een door haar aangewezen EU-Entiteit de Dienst [30] dagen zonder enige medewerking van een Uitgesloten Partij draait."
- *Bewijs.* B-4 (overnameoefening), B-2, bewijs van escrow.
- *Sanctie en doorwerking.* S-1, S-2, S-4; AB-2 voor leveranciers van broncode.

### Niveau 3

**4.3.1 Updatekanaal van de niet-EU-technologiepartner (EU-bedrijf als "exploitant")**
- *Constructie.* Een EU-entiteit exploiteert de dienst, maar updates, patches en nieuwe versies komen uit het buitenland en worden automatisch of ongezien geïnstalleerd; het EU-team kan niet bouwen, inspecteren of weigeren.
- *Waarom het kan.* Niveau 3 staat marginale niet-EU-controle toe, en een updatekanaal wordt als "marginaal" voorgesteld, terwijl het het sterkste Opschortings- en Toegangsmiddel is.
- *Eis.* "Geen Uitgesloten Partij heeft een Updatekanaal naar de Dienst waarlangs software, firmware of configuratie zonder voorafgaande, individuele, technische en inhoudelijke vrijgave door Bevoegd Personeel kan worden geïnstalleerd. Updates worden uitsluitend geleverd als broncode of reproduceerbare builds, worden in de EU beoordeeld, getest en ondertekend met sleutels in een HSM onder Zeggenschap van de Opdrachtgever, en kunnen worden geweigerd of vertraagd zonder dat ondersteuning, licentie of garantie verloren gaat. Automatische updates en 'phone home'-functies zijn uitgeschakeld. De Opdrachtgever kan de software forken en zelf onderhouden (licentie conform D-20 onder (c))."
- *Bewijs.* B-4 (updateprocedure, ondertekeningsketen, bouwreproduceerbaarheid), Intrekkingstest, B-2.
- *Sanctie en doorwerking.* S-2 [€ 2.000.000], S-3, S-4, S-5; AB-2 (derdenbeding bij de technologiepartner).

**4.3.2 Marginale Afhankelijkheid die niet marginaal is (gesloten lijst en Intrekkingstest)**
- *Constructie.* "Slechts" de hypervisor, de database, de orchestrator of de besturingssystemen komen van buiten de EU, met een runtime-licentiecontrole of door de leverancier bepaald supportmodel; de aanbieder noemt dit "marginal".
- *Waarom het kan.* SEAL-3 definieert "marginal control" niet, en de formule laat het oordeel over aan de inschrijver.
- *Eis.* D-20 en D-21 gelden als toets. "Niet-EU-afhankelijkheden zijn uitsluitend toegestaan als Marginale Afhankelijkheid (D-20). De Opdrachtnemer overlegt een afhankelijkhedenkaart van alle Kritieke Componenten met herkomst, licentie, vervangbaarheid en de uitkomst van de Intrekkingstest. Een niet-geslaagde test betekent dat de afhankelijkheid niet marginaal is en het niveau 2 is."
- *Bewijs.* B-4 (Intrekkingstest bijgewoond, afhankelijkhedenkaart), B-2.
- *Sanctie en doorwerking.* S-2, S-3, S-4; AB-2; AB-3 (nieuwe component = wijziging).

**4.3.3 Support-escalatie naar het niet-EU-engineeringteam met "tijdelijke" toegang**
- *Constructie.* De EU-support is volwaardig behalve bij complexe storingen; dan krijgt een niet-EU-ontwikkelteam toegang of ontvangt het dumps, onder de noemer "tijdelijk" of "alleen lezen".
- *Waarom het kan.* "Without requiring non-EU vendor involvement" wordt niet gemeten, en de formule heeft geen kwantitatieve maat voor zelfstandig oplossen.
- *Eis.* "Bevoegd Personeel kan elke storing in de Dienst, ook Kritieke Storingen, binnen de SLA zonder enige betrokkenheid van een Uitgesloten Partij herstellen; de Opdrachtnemer toont dat in een jaarlijkse storingsoefening (waarin de niet-EU-escalatiepaden zijn afgesloten). Escalatie naar een Uitgesloten Partij gebeurt alleen met een gesaneerde, door de Opdrachtgever vrijgegeven beschrijving (zie 4.2.4), zonder Toegang."
- *Bewijs.* B-4 (oefeningsrapport), B-2. *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2.

**4.3.4 Intragroepsafhankelijkheid (transitional services, inkoopovereenkomsten) die de moeder kan opzeggen**
- *Constructie.* De EU-entiteit koopt facturatie, engineering, SOC, HR, inkoop of kernplatform bij de moeder onder een intragroepsovereenkomst die de moeder kan opzeggen of wijzigen.
- *Waarom het kan.* Intragroepsafspraken staan niet in de inschrijving en zijn geen onderdeel van de toets.
- *Eis.* "Alle intragroepsovereenkomsten en -prestaties die voor de Dienst nodig zijn, worden overgelegd (B-1), zijn onherroepelijk en niet opzegbaar gedurende de overeenkomst plus de exitperiode, en gaan bij een Triggergebeurtenis, op eerste verzoek van de Opdrachtgever, over op een door haar aangewezen EU-Entiteit (step-in), zonder vergoeding anders dan de reeds geldende prijs."
- *Bewijs.* B-1, B-2, B-3. *Sanctie en doorwerking.* S-3, S-4, S-5; AB-2, AB-3.

**4.3.5 Hardware, firmware en reserveonderdelen die kunnen worden geblokkeerd**
- *Constructie.* Servers, netwerkapparatuur, BMC/out-of-band-controllers en onderdelen komen van een niet-EU-fabrikant met remote management, geblokkeerde firmware of leverancierscontrole op reservedelen.
- *Waarom het kan.* SOV-5 (herkomst hardware) is in de formule alleen gunning (U-1) en wordt dus bij SOV-4 nooit meegenomen, hoewel hardware het uithoudingsvermogen bepaalt. Het eigen document noemt hardware "het zwakke punt".
- *Eis.* "De Opdrachtnemer houdt, in de EU, een voorraad reserveonderdelen voor [12] maanden aan, en elke hardware- of firmwarecomponent met een niet-EU-leverancier is zo ingericht dat de leverancier geen remote-, update- of blokkeringsmogelijkheid heeft (out-of-band-beheer uitgeschakeld of onder Zeggenschap van de Opdrachtgever; firmware-ondertekening in EU). Een leveringsstop of intrekking mag de Dienst gedurende [12] maanden niet degraderen (Intrekkingstest)."
- *Bewijs.* B-4 (voorraad, configuratie, test), B-2. *Sanctie en doorwerking.* S-2, S-3, S-4; AB-2 voor hardwareleveranciers.

**4.3.6 Schijnbare EU-capaciteit (kennis en personeel)**
- *Constructie.* "EU-based talent pool" van enkele medewerkers die zonder niet-EU-kennis niet kunnen werken; sleutelpersonen vertrekken zonder overdracht; concurrentiebeding.
- *Waarom het kan.* Het framework vraagt "existence" van een talent pool; de formule vraagt niet om een bewijs van zelfstandigheid.
- *Eis.* "De Opdrachtnemer onderhoudt een Bevoegd Personeelsbestand dat de Dienst zelfstandig kan draaien (minimaal [X] FTE in [rollen]), met kennisborging, overlap en een niet-concurrentieverbod dat kennisoverdracht aan de Opdrachtgever niet belemmert. De Opdrachtgever mag dit personeel bij een Triggergebeurtenis overnemen (overnamebeding) zonder boete."
- *Bewijs.* B-4 (roosters, CV's, overnameoefening), B-2. *Sanctie en doorwerking.* S-1, S-2, S-4; AB-2.

---

## SOV-7 Security & Compliance Sovereignty

### Niveau 2

**7.2.1 EU-SOC met niet-EU-tooling en analisten achter de schermen**
- *Constructie.* Het SOC zit in de EU, maar de SIEM/XDR-backend draait in de VS, telemetrie vloeit er naartoe en analisten daar kunnen meekijken (follow the sun).
- *Waarom het kan.* Het framework eist "SOC and response teams operating exclusively under EU jurisdiction" en "control over security monitoring/logging", maar de formule toetst niet op tooling.
- *Eis.* "Beveiligingsmonitoring, SOC, SIEM, detectie, incidentrespons en forensisch onderzoek worden uitsluitend uitgevoerd door Bevoegd Personeel in de EU, met tooling en gegevensopslag in de EU onder uitsluitende Zeggenschap van EU-Entiteiten. Geen Uitgesloten Partij ontvangt of kan inzien: beveiligingstelemetrie, alerts, logs, bedreigingsinformatie met Klantgegevens, of forensische kopieën."
- *Bewijs.* B-4 (SOC-architectuur, gegevensstromen, egress-meting), B-2. *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2 voor SOC-tool-leveranciers.

**7.2.2 Logs en toezicht die de klant niet echt kan zien**
- *Constructie.* Logs zijn gefilterd, vertraagd, niet-onaantastbaar of alleen via een leveranciersportal beschikbaar; admin-acties van de leverancier zijn niet zichtbaar.
- *Waarom het kan.* "customer or EU authority ability to oversee logs, alerts and monitoring functions directly" wordt met een dashboard beantwoord.
- *Eis.* 3.2.6 integraal, aangevuld: "De Opdrachtgever en door haar aangewezen toezichthouders hebben rechtstreeks, ongefilterd en real-time toegang tot alle beveiligingslogs, alerts en monitoringfuncties, inclusief alle handelingen van Uitgesloten Partijen."
- *Bewijs.* B-4 (live demonstratie), B-2. *Sanctie en doorwerking.* S-1, S-2, S-3.

**7.2.3 Certificaten met te smalle scope**
- *Constructie.* ISO 27001, SOC 2 of vergelijkbare certificaten dekken alleen het datacenter of de EU-entiteit, niet het beheerplane, de support of de moeder.
- *Waarom het kan.* Framework: "attainment of EU and internationally recognized certifications"; een certificaat op een deel telt als aantoning.
- *Eis.* "Certificaten gelden alleen voor zover de scope de volledige Dienstketen (D-22) omvat, blijkt uit een scope-verklaring die door de Onafhankelijke Auditor is gecontroleerd, en zijn afgegeven door een in de EU geaccrediteerde instantie. Voor elk onderdeel buiten de scope geldt B-2."
- *Bewijs.* Certificaat, scope-verklaring, B-2. *Sanctie en doorwerking.* S-5 bij misleidende verklaring.

**7.2.4 Meldvolgorde van incidenten en kwetsbaarheden**
- *Constructie.* Incidenten en kwetsbaarheden worden eerst aan de moeder of aan een niet-EU-autoriteit gemeld (bijv. wettelijke meldplicht aan een niet-EU-toezichthouder); de klant volgt later; kwetsbaarheden worden aan een niet-EU-overheid gemeld vóór er een patch is.
- *Waarom het kan.* Framework: "transparent, timely, and EU-compliant reporting of breaches or vulnerabilities" is een open criterium.
- *Eis.* "De Opdrachtnemer meldt incidenten en kwetsbaarheden die de Dienst raken uiterlijk [24] uur na ontdekking aan de Opdrachtgever, en eerder dan aan enige Uitgesloten Partij. Een kwetsbaarheid wordt niet gemeld aan een Niet-EU-overheid of -entiteit voordat een patch voor de Opdrachtgever beschikbaar is, tenzij de Opdrachtgever dat toestaat of EU/NL-recht dit verplicht stelt."
- *Bewijs.* B-3, incidentenregister (B-2), oefeningen. *Sanctie en doorwerking.* S-2 per overtreding, S-3; AB-3.

**7.2.5 Auditrecht dat in de praktijk niet bestaat**
- *Constructie.* Audit alleen op papier of via de rapporten van de leverancier, met lange aankondigingstermijn, beperking van frequentie, geen toegang tot onderaannemers of code.
- *Waarom het kan.* "Capacity for EU entities to perform independent security and compliance audits with full access" is niet gekwantificeerd.
- *Eis.* AB-8 lid 3 integraal.
- *Bewijs.* Auditrecht is zelf het bewijs; Opdrachtgever voert een proefaudit uit binnen [3] maanden na start. *Sanctie en doorwerking.* S-1, S-2 [€ 100.000 per geweigerde toegang], S-3; AB-2 (rechtstreeks recht bij Onderaannemers).

**7.2.6 Zelfverklaring van naleving ("compliance dashboard", self-attestation)**
- *Constructie.* Naleving van GDPR/NIS2/DORA wordt aangetoond met een dashboard of verklaring van de leverancier zelf.
- *Waarom het kan.* Het framework laat het bewijs "supplemented by supporting documents" toe.
- *Eis.* AB-4 B-6 en "Naleving wordt uitsluitend erkend voor zover bevestigd door B-2."
- *Bewijs.* B-2. *Sanctie en doorwerking.* S-5.

### Niveau 3

**7.3.1 Patchautonomie: patches alleen van de niet-EU-fabrikant**
- *Constructie.* De dienst is afhankelijk van patches van een niet-EU-leverancier; die kan ze vertragen, achterhouden, selectief verstrekken, of ze eerst aan een overheid melden.
- *Waarom het kan.* Framework: "maintenance autonomy: ability to develop, test, and apply security patches independently of non-EU vendors"; de formule toetst dat niet en SEAL-3 staat "marginal control" toe.
- *Eis.* "Bevoegd Personeel kan beveiligingspatches voor alle Kritieke Componenten zelfstandig ontwikkelen, testen en toepassen, op basis van beschikbare broncode en bouwomgeving (D-20 onder (d)), zonder dat een Uitgesloten Partij hiervoor toestemming, informatie of medewerking nodig heeft. De Opdrachtnemer toont dit jaarlijks door een gesimuleerde kritieke kwetsbaarheid die door het EU-team binnen [72] uur wordt gepatcht (Intrekkingstest-onderdeel)."
- *Bewijs.* B-4 (patchoefening, reproduceerbare build), B-2. *Sanctie en doorwerking.* S-2, S-3, S-4; AB-2.

**7.3.2 Beveiligingsagents en endpoint-tooling met remote-uitvoering vanuit niet-EU-cloud**
- *Constructie.* EDR/XDR-agents, monitoringagents of beheeragents draaien met hoge rechten en worden aangestuurd vanuit een niet-EU-consoles; zij kunnen opdrachten uitvoeren, bestanden ophalen of updaten.
- *Waarom het kan.* SOV-7 vraagt om monitoring "under EU jurisdiction"; de agent zelf wordt als "klantsoftware" (scope software) gezien.
- *Eis.* "Agents met Toegang (D-8) worden uitsluitend aangestuurd vanuit een beheeromgeving onder uitsluitende Zeggenschap van een EU-Entiteit; geen Uitgesloten Partij kan op afstand code uitvoeren, bestanden lezen of agents bijwerken. Uitgaand verkeer van agents is door de Opdrachtgever beperkt tot toegestane EU-bestemmingen (egress-allowlist)."
- *Bewijs.* B-4 (egress-meting, configuratie, test van remote-uitvoering), B-2. *Sanctie en doorwerking.* S-1, S-2, S-3; AB-2.

**7.3.3 Break-glass-accounts en incidentrespons door de leverancier**
- *Constructie.* De leverancier houdt noodaccounts met volledige rechten en schakelt bij een incident een wereldwijd response-team in met toegang.
- *Waarom het kan.* "Resilience measures controlled within the EU" is open en niet getoetst op noodroutes.
- *Eis.* "Noodaccounts staan onder dual control van de Opdrachtgever, worden alleen met haar goedkeuring geactiveerd (Goedgekeurde Toegang) en elke activering is volledig gelogd. Incidentrespons en forensisch onderzoek worden uitsluitend door Bevoegd Personeel verricht, binnen de EU."
- *Bewijs.* B-4 (oefening), B-2. *Sanctie en doorwerking.* S-1, S-2, S-3.

**7.3.4 Wettelijke plicht onder niet-EU-recht tot interceptiecapaciteit, achterdeuren en geheimhouding**
- *Constructie.* Een Groepsmaatschappij valt onder een wet die interceptie, meewerken of geheimhouding verplicht (bijv. FISA 702-achtige verplichtingen voor "electronic communication service providers"). De leverancier verklaart "wij hebben nog nooit een bevel ontvangen", wat niets zegt over gag orders.
- *Waarom het kan.* Het framework spreekt over "independence from foreign jurisdictions" zonder een bewijsmiddel dat bij gag orders werkt.
- *Eis.* AB-3 lid 2 (dead-man-verklaring) en AB-6 integraal, en: "De Opdrachtnemer verklaart dat geen Uitgesloten Partij verplicht is een capaciteit tot interceptie, toegang of achterdeur in de Dienst te bouwen of te handhaven, en dat geen daarvoor benodigde faciliteit bestaat. Ontstaat zo'n plicht, dan is dat een Triggergebeurtenis (S-3, S-4)."
- *Bewijs.* B-3 van Opdrachtnemer én moedermaatschappij, maandelijks (AB-3), B-2 (juridische analyse per jurisdictie waar een Groepsmaatschappij zetelt). *Sanctie en doorwerking.* S-2 [€ 5.000.000], S-3, S-4, S-5.

**7.3.5 Software-keten (SBOM, herkomst) en kwetsbaarheden in componenten van niet-EU-herkomst**
- *Constructie.* Componenten en bibliotheken van onbekende herkomst; afhankelijkheden die kwetsbaar of manipuleerbaar zijn; geen overzicht van wie wat mag veranderen.
- *Waarom het kan.* SOV-5 (supply chain) is gunning-only en SOV-7 raakt de herkomst niet.
- *Eis.* "De Opdrachtnemer levert een actuele SBOM voor elke Kritieke Component, met herkomst, licentie, ontwikkelaar en updateproces, en een bouwherkomstverklaring (build provenance). Wijzigingen in Kritieke Componenten vereisen vooraf melding (AB-3). De Opdrachtgever mag SBOM en bouwketen laten auditen (AB-8)."
- *Bewijs.* B-4 (SBOM, provenance-attestaties, steekproef). *Sanctie en doorwerking.* S-1, S-2; AB-2.

---

# DEEL C. Misbruik van de formule zelf (bereken.py en yaml)

Per punt: misbruik, waarom de formule het toelaat, sluitende tekst of formulewijziging, bewijs, sanctie. De formule is een instrument van de opdrachtgever; de inschrijver kan alleen invloed uitoefenen via marktconsultatie, nota van inlichtingen, bezwaar/kort geding, en via de inhoud van zijn aanbod. Alle punten zijn daarom ook zo beschreven.

**C-1 Alleen-gunning-doelen (SOV-1, 5, 6, 8): 55% van het gewicht zonder harde ondergrens**
- *Misbruik.* SOV-1 (strategisch, waaronder "requests to cease or suspend" en "change of control"), SOV-5, SOV-6 en SOV-8 hebben samen 15+20+15+5 = 55% van de Sovereignty Score en geen minimumeis (yaml `vorm.gunning`, `EIS_DOELEN`). De inschrijver behoudt een kill switch en een controlewijzigingsrecht (SOV-1), scoort laag op SOV-2/3/4/7 precies op het minimum, en compenseert met onverifieerbare "punten": EU-investeringen, banen, lidmaatschappen (Gaia-X, SCS), groene stroom via certificaten, open-source-beloften.
- *Waarom.* De score is "sum(Score/Max × weging)"; er is geen drempel per doel en niet voorgeschreven dat punten bewezen moeten zijn. Het framework zelf zegt dat SOV-2 en SOV-7 laag gewogen zijn omdat de procedure al "safeguards" bevat; de formule schrapt die safeguards voor SOV-1.
- *Sluitende tekst.* "Punten op een Sovereignty Objective worden uitsluitend toegekend voor zover bewezen met B-2 of B-4; onbewezen toezeggingen leveren nul punten op. Op elk gunningsdoel geldt een ondergrens van [30]% van het maximum; wie daaronder blijft, wordt uitgesloten. Toezeggingen worden contractueel vastgelegd; een niet-nagekomen toezegging die tot punten heeft geleid is een tekortkoming (S-2: boete ter hoogte van [het puntenvoordeel omgerekend naar contractwaarde]) en geeft recht op S-3."
- *Bewijs.* B-2, B-4, jaarlijkse hertoets. *Sanctie.* S-2, S-3, S-5.

**C-2 SOV-1 zonder minimumeis: kill switch en controlewijziging buiten de toets**
- *Misbruik.* Een Opschortingsmiddel (D-14), een controlewijzigingsrecht van de moeder, of een sanctieclausule blijft volledig toegestaan, omdat die aspecten alleen onder SOV-1 (gunning) vallen.
- *Waarom.* yaml `waarom`: "SOV-1 gaat over de onderneming zelf ... knock-out is niet proportioneel." Maar een contractuele nulconstructie is niet disproportioneel; het is een contractvoorwaarde, geen eis aan de onderneming.
- *Sluitende tekst.* AB-3, AB-6 en 4.2.2 gelden als **basiseisen op elk niveau en voor elk doel** (zie deel D, wijziging 1). "Geen Uitgesloten Partij beschikt over een Opschortingsmiddel; geen Wijziging van Zeggenschap zonder instemming; deze eisen gelden onafhankelijk van het SEAL-niveau of de score."
- *Bewijs.* B-3, B-2 (clausule-audit). *Sanctie.* S-2, S-3, S-4.

**C-3 Plafond op 3 en "eis op 3, gunning naar 4"**
- *Misbruik.* (a) Wie SEAL-4 nodig heeft (DigiD, SCADA) krijgt een eis van 3, en op 3 vallen "marginal control" en "meaningful influence" samen met het ontbreken van een meetlat; een leverancier met een kill switch beweert dat hij "marginaal" is. (b) Op "gunning naar 4" wordt gescoord op papier; de leverancier claimt 4-punten met een zelfverklaring. (c) De marktwaarschuwing in `bereken.py` ("bij de gunning van de EC haalde geen aanbieder SEAL-4"; "SEAL-3: meerdere EU-aanbieders") geeft de lobby een argument: "uw eis is alleen voor EU-aanbieders haalbaar, dus discriminatoir/onevenredig".
- *Waarom.* yaml `plafond` en `rem_op_overvragen` begrenzen de eis op 3; het framework definieert 3 vaag (fw.txt par. 3).
- *Sluitende tekst.* "Voor de eis op niveau 3 geldt uitsluitend de uitwerking in D-20, D-21 en deze bijlage als definitie van SEAL-3 (AB-7). Punten boven het eisniveau (gunning naar 4) worden uitsluitend toegekend voor zover een Onafhankelijke Auditor (B-2) de volledige afwezigheid van een Opschortingsmiddel, Toegang en Zeggenschap van Uitgesloten Partijen heeft bevestigd; anders nul." Daarnaast: motivering (marktverkenning en proportionaliteit, art. 1.10 Aw) vooraf en in het dossier vastleggen, en de marktwaarschuwing niet in publicatiestukken gebruiken.
- *Bewijs.* B-2, B-4. *Sanctie.* S-5 bij onjuiste verklaring van niveau 4.

**C-4 Scope "beheer": hosting via een verbonden partij, geen SOV-5, 6, 8**
- *Misbruik.* De inschrijver biedt de dienst aan als "beheer" (zonder eigen hosting) terwijl de infrastructuur van een Groepsmaatschappij komt, zodat SOV-5, 6 en 8 vervallen; of hij splitst het aanbod in een "beheer"-perceel en een "hosting"-perceel bij de zuster.
- *Waarom.* yaml `scope.beheer` laat SOV-5/6/8 vallen; de scope wordt door de opdrachtgever bepaald, maar de formule definieert scope niet op basis van wie *feitelijk* host.
- *Sluitende tekst.* "De scope van de overeenkomst wordt bepaald door de volledige Dienstketen (D-22). Hosting door een Groepsmaatschappij of Onderaannemer van de Opdrachtnemer maakt de Dienst een clouddienst (scope cloud). AB-1 lid 3 (samentelling)."
- *Bewijs.* B-4 (Dienstketen, gegevensstroomregister). *Sanctie.* S-2, S-3; AB-2.

**C-5 Scope "software": SOV-3 en G vallen weg, terwijl de software terugbelt of AI bevat ("cloud-at-customer", appliances, hybride licenties)**
- *Misbruik.* Een "software"-aanbod (on-prem appliance, "sovereign cloud in a box", hybride licentie, agent) wordt op afstand door de leverancier beheerd of heeft cloudkoppelingen, telemetrie, licentieserver en AI-functies. In scope software is G = 0 en SOV-3 komt niet voor (yaml: software heeft SOV-1, 2, 4, 5, 6, 7), dus de data- en AI-eisen verdwijnen en SOV-2/7 volgen alleen U.
- *Waarom.* `bereken.py`: `G = gegevens if scope in ("cloud","beheer") else 0`. De scope is een aanname op het moment van classificatie en volgt niet de feitelijke Toegang.
- *Sluitende tekst.* "Voor software die verbonden is met, beheerd wordt door, licentiecontrole ontvangt van, telemetrie verstuurt naar, of AI-functies levert via een Uitgesloten Partij, geldt scope cloud of beheer, ongeacht de leveringsvorm. Elke functie van de software die Toegang (D-8) geeft aan een Uitgesloten Partij is een dienst in de zin van deze bijlage. De Opdrachtnemer verklaart (B-3) welke verbindingen bestaan; ontbrekende verbindingen die later blijken, zijn een onjuiste verklaring (S-5)."
- *Bewijs.* B-4 (egress-meting, licentieonderzoek), B-2. *Sanctie.* S-2, S-3, S-5; AB-2.

**C-6 Scope "geen": inhuur, werkplek, pentest met privileged toegang of cloudbeheer**
- *Misbruik.* Tendersoorten `ict-werkplek`, `inh-ict`, `ict-pentest`, `fac-print` krijgen scope `geen` (geen SEAL-uitkomst), terwijl "werkplek" een cloud-managed omgeving bevat (MDM, Autopilot, EDR, e-mail), "inhuur" beheerders met root-rechten betreft (via een detacheerder van een niet-EU-groep), en pentesttools gegevens uploaden.
- *Waarom.* yaml `scope.geen` en `per_tendersoort`. De tendersoort is een grove standaard; de inschrijver of consultatie kan een tender in een "veilig" vakje plaatsen.
- *Sluitende tekst.* "Zodra een Uitgesloten Partij op enig moment Toegang krijgt tot Klantgegevens, systemen of beheerfuncties van de Opdrachtgever, ook via inhuur, detachering of tooling, geldt scope beheer of cloud, ongeacht de tendersoort. Inhuur van personeel met Toegang valt onder 2.3.4 en AB-2."
- *Bewijs.* B-4, B-3. *Sanctie.* S-1, S-2, S-3.

**C-7 K (contract/concentratie): splitsen en een exitplan op papier**
- *Misbruik.* Concentratie (3 of meer functies) wordt weggesplitst: aparte contracten, percelen, afroepen of Groepsmaatschappijen; contract = 1 vervalt door een exitregeling op papier of een looptijd van precies 4 jaar met verlengopties erbuiten.
- *Waarom.* yaml `concentratie` en `contract`: "onder dit contract"; geen samentelling per leverancierconcern; "looptijd incl. verlengingen > 4 jaar".
- *Sluitende tekst.* AB-1 lid 3 en 4.2.1: "Concentratie wordt vastgesteld per leveranciersconcern (Opdrachtnemer plus Groepsmaatschappijen) over alle lopende overeenkomsten van de Opdrachtgever. Een exitregeling telt alleen na geslaagde test (4.2.1)."
- *Bewijs.* B-1 (concernstructuur), register van overeenkomsten. *Sanctie.* S-2 bij onjuiste opgave.

**C-8 Verzwaring (`ondergrens`, hooguit 3) en "wettelijk minimum": herkwalificeren en de wet betwisten**
- *Misbruik.* (a) De leverancier bepleit in de marktconsultatie dat het systeem geen "openbare orde/veiligheid/justitie" is of dat gegevens afgeleid zijn en geen "brongegevens van een basisregistratie" (BRP, BRK), of hij noemt zijn aanbod "private/dedicated/sovereign region" om buiten het rijksbrede verbod voor publieke cloud te vallen. (b) De verzwaring is `min(ondergrens, max(U,G)+1)`: bij lage U en G blijft de eis ≤ 2; omlaag praten van U of G werkt dubbel door. (c) `wettelijk_minimum` "alleen met vindplaats": het voorstel Cloud and AI Development Act is nog geen wet en rijksbreed beleid is geen wet; de leverancier stelt dat er dus geen minimum geldt.
- *Waarom.* yaml `ondergrens`, `wettelijk_minimum`; `bereken.py` r. verzwaring; invuller neemt scores op basis van eigen inschatting.
- *Sluitende tekst.* "Voor de toepassing van de eisen geldt als 'systeem voor openbare orde, veiligheid, justitie, opsporing of defensie' elk systeem dat gegevens bevat of ondersteunt voor die taken, ongeacht de benaming; 'brongegevens van een basisregistratie' omvat elke kopie, replica, afgeleide of cache. De aanbestedende dienst bepaalt de classificatie; opmerkingen van inschrijvers hierover zijn niet bindend." Voor beleid: nieuw veld `beleidsminimum` (zie deel D).
- *Bewijs.* Classificatiedossier (opdrachtgever), geen bewijslast bij inschrijver. *Sanctie.* Niet van toepassing (dit is een zorgvuldigheidspunt van de opdrachtgever).

**C-9 Niveau 0 en 1: geen eis, dus alle nulconstructies mogen**
- *Misbruik.* Bij U = 0 of 1 en G ≤ 1 (bijv. `ict-gis`, `ict-iot`, `ict-web`, `ict-bi`) is er nergens een minimumeis (vorm "eis" begint bij 2). De inschrijver biedt SEAL-0 op SOV-2/3/4/7, met kill switch, eenzijdige wijziging en ongelimiteerde Toegang; dit kan omslaan als later gevoelige gegevens op het platform komen.
- *Waarom.* yaml `vorm.eis`: "alleen vanaf niveau 2".
- *Sluitende tekst.* Basiseisen B-0: AB-1, AB-3 lid 3 (geen eenzijdige wijziging), AB-6, 4.2.2 en 4.2.1 gelden bij elk niveau.
- *Bewijs.* B-3. *Sanctie.* S-1 tot en met S-3.

**C-10 Gebruiksdrift na gunning: standaardwaarden per tendersoort en latere dataklassen**
- *Misbruik.* De tendersoort `ict-ai` kent G = 2; later worden bijzondere persoonsgegevens (G = 3) of Dep.V-materiaal ingevoerd in een dienst die voor 2 is ingekocht. De leverancier legt dit zwijgend vast ("gebruikt u het toch niet in strijd met de algemene voorwaarden").
- *Waarom.* `kalibratie.per_tendersoort` geeft een vaste uitgangswaarde; de formule werkt één keer, bij de aanbesteding.
- *Sluitende tekst.* AB-8 lid 4 (hertoets en herclassificatie) en: "De Opdrachtnemer waarschuwt de Opdrachtgever schriftelijk wanneer gebruik, hoeveelheid of aard van de gegevens blijkens gebruikspatronen afwijkt van de classificatie, en wijst op de gevolgen."
- *Bewijs.* Gebruiksrapportage. *Sanctie.* S-1.

**C-11 `uitwijk = 1`: de eigen uitwijk van de leverancier telt als "zonder deze leverancier"**
- *Misbruik.* De leverancier biedt als "beproefde uitwijk" zijn eigen tweede regio of een product van zijn eigen groep aan, waarmee `tijd_eff = max(0, tijd - uitwijk)` omlaag gaat en U daalt.
- *Waarom.* yaml: "een werkwijze zonder deze leverancier"; "leverancier" is niet gedefinieerd als concern.
- *Sluitende tekst.* "Een uitwijk telt alleen als hij geen Uitgesloten Partij gebruikt en in de laatste 12 maanden door de Opdrachtgever zelf is geoefend en door een Onafhankelijke Auditor is vastgesteld."
- *Bewijs.* B-4, B-2. *Sanctie.* S-5 bij een onjuiste opgave in de inschrijving.

**C-12 `voldoet()` neemt het aangeboden niveau voor waar (zelfverklaring)**
- *Misbruik.* `voldoet(aangeboden, uitkomst)` toetst een door de inschrijver opgegeven getal per doel; er is geen veld voor bewijsstatus. Een ontbrekend doel is 0, maar een ingevuld getal zonder bewijs wordt gevolgd.
- *Waarom.* `bereken.py`: `aangeboden.get(doel, 0) < e`.
- *Sluitende tekst.* AB-4 B-6 en 2.2.4: "Het aangeboden niveau is het door de Onafhankelijke Auditor vastgestelde niveau; een niet-bevestigd niveau telt als 0." Wijziging van `voldoet()` in deel D.
- *Bewijs.* B-2. *Sanctie.* S-5.

**C-13 Open niveaubeschrijvingen: juridische aanval op de eis**
- *Misbruik.* Bezwaar of kort geding tegen de aanbesteding: de eis "SEAL-3" is onduidelijk (transparantiebeginsel), niet gerelateerd aan het onderwerp van de opdracht, disproportioneel, of discriminerend naar herkomst (art. 1.8 en 1.10 Aw, richtlijn 2014/24 art. 18 en 42; GPA).
- *Waarom.* De yaml definieert niveau 3 alleen als getal; het framework laat "all contributing factors" aan de beoordelaar.
- *Sluitende tekst en maatregel.* Neem de eisen in dit document op als technische specificaties naar effect (zeggenschap, toegang, bevelsrisico), niet naar nationaliteit; leg de motivering en marktverkenning vast (de yaml eist dat al bij niveau ≥3); bied een beroepsroute voor leveranciers die aantonen dat zij aan de eis voldoen, ook zonder EU-herkomst. Dat vermindert het proceskans en maakt de eis verdedigbaar.

**C-14 De kalibratie op titel en omschrijving**
- *Misbruik.* In de marktconsultatie wordt de beschrijving van de aanbesteding naar een "veiliger" tendersoort of titel gestuurd (bijv. "digitale balie" in plaats van "DigiD-koppeling"), waardoor signaalwoorden (`digid`, `meldkamer`, `basisregistratie`) niet afgaan en taak/tijd/ondergrens lager uitvallen.
- *Waarom.* `kalibratie.signaalwoorden` werken op titel; kalibratie is bedoeld als standaard, maar wordt in de praktijk de uitkomst.
- *Maatregel.* De invuller voert de factoren met uitleg en meerdere onafhankelijke scoorders in (yaml `invulregel`); de kalibratie is alleen een ondergrens, geen eindoordeel. Tekst: "De classificatie wordt vastgesteld door de aanbestedende dienst op basis van het feitelijke gebruik en de aard van de gegevens, niet op basis van titel of omschrijving."

---

# DEEL D. Moet de formule veranderen? Ja, op acht punten

De formule (taak, bereik, tijd, uitwijk, gegevens, K) bepaalt het *vereiste* niveau redelijk. De gaten zitten in wat daaromheen niet is geregeld: de definitie van de niveaus, de bewijsstatus van het aangeboden niveau, de scope-bepaling, en wat nooit mag.

1. **Basiseisen op elk niveau** (nieuw in yaml, `vorm.basis`): de "nulconstructies" (Opschortingsmiddel, sleutel bij de leverancier, eenzijdige wijziging, "voor zover wettelijk verplicht" op niet-EU-recht, overdracht zonder instemming, ontbreken van een geteste exit) zijn contractvoorwaarden en gelden bij U/G = 0 en bij elk doel, inclusief SOV-1. Dat is geen "knock-out op de onderneming" en dus niet disproportioneel.
2. **Niveaudefinities als checklist** (nieuw `niveaudefinities`): SEAL-2 en SEAL-3 worden operationeel gemaakt volgens D-20, D-21 en deel B; het framework-taalgebruik is niet bepalend (AB-7). De toets wordt niet "naar het oordeel van de beoordelaar", maar "alle checklistpunten aantoonbaar".
3. **`voldoet()` met bewijsstatus**: invoer wordt `{doel: {niveau, bewijs: "auditor"|"zelf"|"geen"}}`; alleen "auditor" telt, anders 0. Een ontbrekend doel waar een eis geldt, is 0.
4. **Scope volgt de feitelijke Toegang, niet het etiket**: scope = de hoogste van (a) wat de Dienstketen feitelijk mogelijk maakt (Toegang, hosting door groep, terugbelfuncties, AI) en (b) de aanbestedende dienst. Scope software krijgt SOV-3 en G zodra er verbinding of AI is; scope geen krijgt een waarschuwing bij elke Toegang.
5. **Samentelling (concentratie, K, scope) per leveranciersconcern** en over gelijktijdige overeenkomsten; anti-splitsing in de yaml.
6. **Gunning**: alleen bewezen punten; ondergrens [30]% per gunningsdoel; toezeggingen als contractuele verplichting met boete. Weeg SOV-1 niet 15% zonder dat de kill-switch-vraag eruit is gehaald en als basiseis (punt 1) is geregeld.
7. **`beleidsminimum`** naast `wettelijk_minimum` (bijv. rijksbreed cloudbeleid), met vindplaats, zodat de leverancier niet kan zeggen dat er "geen wet" is. De verzwaring (`ondergrens`) is nu relatief aan `max(U,G)+1` en maximaal 3; maak er een absolute vloer van voor de genoemde systeemklassen (minimaal 3 op SOV-2/3/4/7), met een definitie van de klassen.
8. **Doorlopende toets**: jaarlijkse hertoets en herclassificatie (AB-8), niet alleen bij inschrijving; wijzigingen van zeggenschap zijn een eigen eis (AB-3), geen gunningspunt op SOV-1.

Verder: haal de marktwaarschuwing uit publiek gebruikte uitvoer (C-3), en leg het uitgangspunt "uitsluitend de Opdrachtgever" op de plek van de huidige niveau-omschrijving in de aanbestedingsstukken (AB-7).

---

# DEEL E. Bronnen en onzekerheden

- **Gelezen**: `/mnt/project-files/onderzoek/seal-formule/seal-formule.yaml`, `bereken.py`, `motivering-per-categorie.md` en `/home/claude/work/pdf/fw.txt` (Cloud Sovereignty Framework v1.2.1). Geen bestaand bestand is gewijzigd.
- **Webzoekacties (4 van 8)**; alleen titels en links ontvangen, geen paginatekst gelezen. Dit zijn de kopteksten waarop de patronen gebaseerd zijn (verifieer voor gebruik):
  - S3NS/Bleu/Delos: [Thales details French sovereign cloud joint venture with Google](https://www.datacenterdynamics.com/en/news/thales-details-french-sovereign-cloud-joint-venture-with-google/), [S3NS receives SecNumCloud qualification](https://www.thalesgroup.com/en/news-centre/insights/group/s3ns-receives-secnumcloud-qualification-turning-point-trusted-cloud), [Bleu & Delos Cloud (SAP)](https://www.sap.com/uk/documents/two-countries-one-common-goal-bleu-1321021), [Forrester over S3NS](https://www.forrester.com/blogs/s3ns-summit-highlights-sovereignty-and-trusted-cloud-progress). Patroon: EU-entiteit met licentie op niet-EU-technologie; wat daarin precies is afgeschermd verschilt per constructie en is niet geverifieerd.
  - AWS European Sovereign Cloud: [Network World](https://www.networkworld.com/article/4118640/aws-european-cloud-service-launch-raises-questions-over-sovereignty-2.html), [heise](https://heise.de/-11335642), [AWS-persbericht governance](https://press.aboutamazon.com/aws/2025/6/aws-unveils-new-sovereign-controls-and-governance-structure-for-the-aws-european-sovereign-cloud), [The Register](https://www.theregister.com/2026/01/15/aws_european_sovereign_cloud/). Patroon: EU-entiteit met niet-EU-moeder, onafhankelijkheid vooral via bestuursstructuur (2.3.3).
  - Microsoft: [The Register, "Microsoft admits it cannot guarantee data sovereignty"](https://www.theregister.com/2025/07/25/microsoft_admits_it_cannot_guarantee/), [heise](https://heise.de/-10494789), [The Register over EU Data Boundary](https://www.theregister.com/2025/03/03/microsoft_unveils_a_finalized_eu/). Patroon: lokale hosting laat bevelsrisico op de moeder bestaan (2.2.1, 2.2.3, 3.2.2).
  - SEAL-zelfverklaring: [Europese Commissie, "sovereign cloud framework explained" (1 juni 2026)](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_nl). Niet gelezen; de inhoud over verificatie is onbekend. Eigen vaststelling uit fw.txt: het framework spreekt van beoordeling op "answers of the tenderer supplemented by supporting document ... and by public information", zonder verplichte onafhankelijke verificatie.
- **Niet gecontroleerd**: de artikelnummers van de Aanbestedingswet en het BW (kandidaat-vindplaatsen), de haalbaarheid van de voorgestelde bedragen en termijnen, en of Nederlandse aanbestedingsrechtelijke beginselen de herkomst- en structuurseisen zo toelaten. Jurist en inkoopdeskundige moeten dit toetsen.
- **Bekende spanning**: de strengste eisen (geen Niet-EU-Zeggenschap, geen Opschortingsmiddel, geen sleutel bij de leverancier, Intrekkingstest) maken in de praktijk elk aanbod van een niet-EU-concern met EU-dochter onhaalbaar op SOV-2/3/4/7 niveau 3. Dat is de bedoeling van niveau 3 zoals hier uitgewerkt; wie ook aanbieders onder "indirect control" (niveau 2) wil toelaten, houdt alleen de niveau-2-eisen en beperkt de eis tot 2.
