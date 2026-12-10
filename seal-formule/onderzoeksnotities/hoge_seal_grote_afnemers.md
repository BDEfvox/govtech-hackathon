# Grote publieke afnemers die hoge soevereiniteit eisen (SEAL-3/SEAL-4 of gelijkwaardig), stand van december 2026

Labels: "gevonden in bron" = stond op een pagina die ik heb opgehaald; "afleiding" = mijn eigen redenering. Een aantal opgehaalde pagina's is door een ophaalhulpmiddel samengevat, dus controleer de exacte bewoordingen in het origineel voordat u citeert.

## 1. EC Cloud III DPS: minima per doel, percelen, vragenlijst, gewicht van de score

### Kernpunt
De Commissie stelde één algemeen minimum (SEAL-2) vast en koppelde SEAL-3/4 niet aan enige klasse van workloads. Het kader laat het minimale SEAL-niveau en de lijst van kritieke diensten over aan de aanbestedende dienst. De Sovereignty Score rangschikt alleen inschrijvers die al aan het minimum voldoen.

### Bevindingen met bron
- Gevonden in bron. De Implementation Guidance heeft geen versienummer en wordt beschreven als de eerste versie, gebruikt voor Cloud III. Het algemene SEAL-niveau = het laagste SEAL-niveau dat bij enig doel is behaald. Een doel waarbij alle antwoorden SEAL-4 opleveren, heeft geen effect op de uitkomst. De beoordelaar neemt de eindbeslissing. — [Cloud Sovereignty Framework Implementation Guidance](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Gevonden in bron. De aanbestedende dienst stelt het minimale SEAL-niveau vast en mag de te beoordelen kritieke diensten kiezen. Die moeten ten minste rekenkracht, opslag, netwerk, beveiliging, IAM en kritieke PaaS omvatten. De leidraad koppelt SEAL-niveaus niet aan workloads of gegevens. — zelfde
- Gevonden in bron. In totaal 43 vragen: 9 richten zich op de opdrachtnemer en zijn onderaannemers (vooral strategisch en juridisch), 19 gelden voor elke technische dimensie. De wegingen per SOV-doel staan in een afbeelding die niet in de tekst is weergegeven. Aanbestedende diensten kunnen de scores van de antwoorden aanpassen. — zelfde
- Gevonden in bron. De auteurs willen herzien op basis van geleerde lessen, bijvoorbeeld "relaxing SEAL-4" en het standaardiseren van vragen en bewijs. — zelfde (opmerking: dit wijst erop dat SEAL-4 als te streng werd gezien om te halen)
- Gevonden in bron. SOV-wegingen zoals gemeld door een secundaire bron: Strategisch 15%, Juridisch 10%, Data en AI 10%, Operationeel 15%, Toeleveringsketen 20%, Technologie 15%, Beveiliging en compliance 10%, Milieu 5%. De pagina van de Commissie zelf spreekt van 48 criteria in 8 categorieën en noemt geen wegingen. Zowel een telling van 43 vragen als een van 48 criteria komt voor, en ik kon die niet met elkaar rijmen. — [Securiti](https://securiti.ai/blog/eu-digital-sovereignty-policy-to-procurement/); [uitleg van de Commissie, 1 juni 2026](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)
- Gevonden in bron. Inschrijvers die bij enig doel onder het minimum blijven, worden uitgesloten; alleen inschrijvers die voldoen, worden gerangschikt op de gewogen score. Geen van de beoordeelde aanbieders haalde SEAL-4. — Securiti (zelfde URL)
- Gevonden in bron. Gunningscriteria op de aanbestedingspagina van het Publicatiebureau: kwaliteit 70%, prijs 30%. Er is geen apart gewicht voor soevereiniteit vermeld, en er zijn geen percelen. De diensten moeten multi-tenant IaaS/PaaS zijn, "located fully in the EU" met "proven sovereignty assurances". Volgens die pagina op 17 juni 2026 gegund aan vijf opdrachtnemers (Scaleway, Proximus, Clever Cloud, Post Telecom, Schwarz Digits), hoewel de tekst van vier contracten spreekt. EUR 180 miljoen, 6 jaar. — [op.europa.eu](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e)
- Gevonden in bron. Nieuwsbericht over de gunning van 17 april 2026: SEAL-3 voor Post Telecom/OVH/Clever Cloud, STACKIT, Scaleway; SEAL-2 voor de door Proximus geleide groep. — [nieuws van de Commissie](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en)

### Afleidingen
- Afleiding. Cloud III is een raamwerk voor algemeen gebruik met één ondergrens (SEAL-2) en zonder "perceel voor hoge gevoeligheid". Het levert geen onderbouwing voor het niveau SEAL-3/4. Een formule kan Cloud III niet aanhalen voor "functie X impliceert SEAL-3".
- Afleiding. Omdat SEAL = het minimum over de doelen, moet een formule per SOV-doel werken (de regel van de 'zwakste schakel') en niet als gemiddelde.

### Leemtes
- Niet gevonden: de punten voor soevereiniteit binnen het kwaliteitsaandeel van 70%. De portaalpagina en de pagina's van de Commissie noemen er geen. Het bestek en de bijlagen (EU Funding & Tenders / TED) waren hier niet op te halen.
- Niet gevonden: enig minimaal SEAL-niveau per doel of percelen per klasse van workloads in Cloud III.
- Niet gevonden: officiële tekst van vragen en antwoorden uit de aanbesteding.

## 2. Nederlands Rijk: Gartner-rapport NDS Cloud, Kamerbrief, regels voor het Rijk

### Kernpunt
Het Gartner-rapport legt de ambitie voor de NDS Cloud op minimaal SEAL-4, maar koppelt die aan een platform (IaaS/PaaS, gegevens tot en met Departementaal Vertrouwelijk), niet aan een tabel met toepassingen. Het rapport bevat geen koppeling van workload aan SEAL-niveau. Aparte cloudregels van 3 juli 2026 gebruiken kwalitatieve aanleidingen, niet SEAL.

### Bevindingen met bron
- Gevonden in bron. Het rapport is "Verkenning Soevereine Cloud" v1.0, 30 april 2026, voor BZK. De ambitie is minimaal SEAL-4, onderschreven door de stuurgroep. SOV-1/2/3/4/7 mikken op SEAL-4, SOV-5 en SOV-6 op SEAL-4* (genuanceerd vanwege de afhankelijkheid van hardware van buiten de EU), SOV-8 gebruikt de bestaande MVI-criteria. — [Gartner-rapport, blg-1263101](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf)
- Gevonden in bron. Reikwijdte: IaaS/PaaS inclusief Container-as-a-Service; SaaS valt voorlopig buiten de reikwijdte; informatie tot en met Departementaal Vertrouwelijk; hooggerubriceerde informatie (staatsgeheimen, "HGI") valt erbuiten. Doel is alle primaire en operationele processen te ondersteunen die aan wettelijke taken verbonden zijn, gefaseerd ingevoerd. Principe 3d: de soevereine cloud is niet bedoeld om in alle behoeften te voorzien. — zelfde
- Gevonden in bron. Indicatief SEAL-niveau per type aanbieder (paragraaf 5.2): hyperscalers van buiten de EU SEAL 0-1; EU-dochters van aanbieders van buiten de EU (AWS European Sovereign Cloud, Oracle EU) SEAL 1-2; onder EU-zeggenschap met propriëtaire software (S3NS, Delos, KPN/Eurofiber met VMware) SEAL 2-3; onder EU-zeggenschap op opensource-OpenStack (OVHcloud, STACKIT, Cleura) SEAL 3-4. — zelfde
- Gevonden in bron. Scenariohoofdstuk (6.3, 6.4): scenario A en B mikken beide op SEAL-4*; geen toewijzing van niveaus aan workloads, geen aanwijzingen voor hybride gebruik in het deel dat ik kon lezen (de ophaalactie besloeg ongeveer 120.000 tekens; de uitwerking van scenario's C/D heb ik niet gezien). — zelfde
- Gevonden in bron. Kamerbrief: de voorkeursrichting is een cloud die "as sovereign as possible" is, waar haalbaar gehost in overheidsdatacentra (ODC's); een met Haven compatibel opensource-containerplatform; proof of concept (Digilab); OBDO stemde op 11 juni 2026 in; eerste toepassingen mogelijk eind 2026 op een kleinschalige productieomgeving; geen planning voor een aanbesteding; de vorm van de uitvoeringsorganisatie staat nog open. — [Kamerbrief kst-1263099](https://zoek.officielebekendmakingen.nl/kst-1263099.pdf)
- Gevonden in bron. Cloudregels van het Rijk (3 juli 2026): alle rijksorganisaties hebben een cloudstrategie en exitplannen voor belangrijke diensten nodig; "critical organisations" wordt ontraden voor kerntaken aanbieders te gebruiken die onder recht van buiten de EU/EER vallen; e-mail en documentbeheer zijn een nationaal belang en worden in de publieke cloud ontraden; brongegevens van basisregistraties (BRP, Kadaster) "may not be managed in a public cloud" (het enige harde verbod). Defensie en de hoge colleges van staat zijn uitgezonderd. Bestaande diensten krijgen vier jaar. Er worden geen SEAL-niveaus gebruikt. — [rijksoverheid.nl](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid)

### Afleidingen
- Afleiding. Nederlandse aanleidingen voor "volledig soeverein": (a) basisregistraties (brongegevens voor wettelijke taken), (b) kerntaken van kritieke organisaties, (c) e-mail en documentbeheer als nationaal belang, (d) gerubriceerde gegevens tot en met DV op het NDS-platform. Deze sluiten van nature aan bij SEAL-4 of een hoog SEAL-3, maar de bronnen zeggen dat niet uitdrukkelijk.
- Afleiding. De tabel van Gartner per type aanbieder biedt een praktische opzoektabel: alleen aanbieders onder EU-zeggenschap van het OpenStack-type halen SEAL 3-4.

### Leemtes
- Niet gevonden: het debat of de commissiereactie in de Tweede Kamer op het Gartner-rapport; de brieven 2026D34379-83 en 2026D35294/5 zijn niet gelezen.
- Niet gevonden: een aanbesteding van het Rijk met een vermeld SEAL-niveau (SSC-ICT, Logius, ODC-Noord, DICTU). De brief geeft geen planning voor een aanbesteding.
- Niet gevonden: enige specifieke SEAL-eis van de Belastingdienst, UWV, SVB, Defensie of Politie, of een eis van een grote gemeente (de VNG "Handreiking cloud voor gemeenten", juli 2026, kwam in de zoekresultaten voor maar is niet gelezen).

## 3. Andere grote afnemers

### Kernpunt
Andere afnemers formuleren aanleidingen in termen van het soort gegevens of de functie (gezondheidsgegevens, defensie/gerubriceerd, gerechtelijke communicatie), meestal met nationale certificeringen of zonder formeel niveau, niet met SEAL.

### Bevindingen met bron
- Gevonden in bron. Duitsland, Bundeswehr (BWI), 5 juni 2025: pCloudBw met een air-gapped Google-stack die door BWI in eigen datacentra met gescreend personeel wordt beheerd; twee gescheiden instanties, een voor open gegevens en een voor VS-NfD; VS-Geheim is een doel voor later; edge-/inzetbare varianten moeten werken wanneer ze van Duitsland zijn losgekoppeld. Motivering: afhankelijkheid van één aanbieder vermijden, geen uitstroom van gegevens, ook niet naar de Amerikaanse leverancier. Let op: dit is een stack van een Amerikaanse leverancier en weerspiegelt een model van zeggenschap (air gap, lokale uitvoering) en niet levering in EU-eigendom. — [bundeswehr.de](https://www.bundeswehr.de/de/meldungen/partnerschaft-bwi-google-bundeswehr-eigene-cloud-5952950)
- Gevonden in bron. Duitsland, aanbestedingsrecht: het Vergabebeschleunigungsgesetz (in werking op 1 juli 2026) staat toe dat digitale soevereiniteit een kwalitatief gunningscriterium (§58 VgV) en een uitvoeringsvoorwaarde (§128 GWB) is. Het BSI publiceerde de C3A-catalogus (april 2026) als uitbreiding van C5 op het punt van zelfbepaald gebruik. Bitkom beveelt hogere niveaus alleen aan voor duidelijk afgebakende veiligheidskritieke gebieden. Het artikel haalt CSF v1.2.1 aan. — [Cosinex, 6 november 2026](https://blog.cosinex.de/2026/11/06/digitale-souveraenitaet-oeffentliche-beschaffung/)
- Gevonden in bron. Frankrijk, Health Data Hub: bevat een kopie van de belangrijkste SNDS-database (nationale Franse gezondheidsgegevens). Doel van de regering: een platform dat "secured, resilient, not subject to extra-EU legislation" is, door het artikel gelezen als SecNumCloud; de volledige SNDS-kopie op het nieuwe platform wordt eind 2026 verwacht. Het artikel haalt geen specifieke wettekst aan. Andere pagina's in de zoekresultaten melden dat Scaleway als host is gekozen (niet opgehaald). — [Next.ink](https://next.ink/223140/health-data-hub-le-gouvernement-promet-une-bascule-sur-secnumcloud-dici-fin-2026/)
- Gevonden in bron (secundair, motief niet officieel). Het ICC stapt van Microsoft Office over op openDesk (ZenDiS), gemeld op 31 oktober 2025, tegen de achtergrond van Amerikaanse sancties tegen functionarissen van het ICC; het ICC wilde niet op de motieven ingaan. Functie: kantoor, samenwerking, e-mail. — [The Register](https://www.theregister.com/2025/10/31/international_criminal_court_ditches_office/)

### Afleidingen
- Afleiding. Aanleidingen op basis van functie die bij verschillende afnemers voorkomen: defensie en gerubriceerde gegevens; nationale gezondheidsgegevens; communicatie van rechtspraak en vervolging die aan buitenlandse sancties is blootgesteld; kernregisters. Aanleiding op basis van impact: een door buitenlands recht veroorzaakte opschorting of afgedwongen toegang.

### Leemtes
- Niet gevonden / niet diepgaand doorzocht: Europees Parlement, Raad, ECB, EUIPO, eu-LISA, Europol, EIB, NAVO/NCIA (een bericht over Google Distributed Cloud voor de NAVO kwam in de resultaten voor maar is niet gelezen), Deutsche Verwaltungscloud, ZenDiS buiten het ICC, details over Sleeswijk-Holstein, Denemarken, Oostenrijk, DINUM. Bij geen van hen is een op SEAL gebaseerde eis gevonden.

## 4. Koppelingen van kritikaliteit of gegevensklasse aan niveau

### Kernpunt
De enige gepubliceerde logica van kritikaliteit naar niveau die ik heb gevonden, is de voorgestelde Cloud and AI Development Act (CADA), die eigen vier Union Assurance Levels gebruikt, en het commentaar van advocatenkantoren daarop. Er is geen koppeling aan SEAL van Gartner/Forrester/CISPE/Gaia-X/CIGREF/ENISA gevonden.

### Bevindingen met bron
- Gevonden in bron. CADA, voorgesteld op 3 juni 2026 (COM(2026) 502): niveau 1 = vestiging in de EU, dataresidentie in de EU inclusief metadata en telemetrie, transparantie over onderaannemers (zelfbeoordeling); niveau 2 = daarbij infrastructuur en personeel in de EU, ondersteuning uitsluitend vanuit de EU, SBOM, geen gebruik van gegevens om AI uit derde landen te trainen, aanbieders onder zeggenschap uit derde landen kunnen in aanmerking komen als zij zijn afgeschermd; niveau 3 = daarbij geen zeggenschap uit derde landen over aanbieder en onderaannemers, personeel met EU-burgerschap; niveau 4 = daarbij certificering op niveau "high" en bewijs dat geen derde land feitelijke zeggenschap heeft over de ontwikkeling en het onderhoud van softwarecomponenten. De niveaus 2-4 vereisen een onafhankelijke audit. — [activeMind.legal-gids](https://www.activemind.legal/guides/cada/)
- Gevonden in bron. Art. 29-30: overheidsinstanties moeten ten minste niveau 1 inkopen; voor activiteiten van openbare orde in sectoren uit de bijlagen van NIS2 en op terreinen als binnenlandse veiligheid, defensie, justitie en rechtshandhaving zijn alleen niveau 2, 3 of 4 toegestaan; de lidstaten en instellingen van de Unie bepalen dit met een risicobeoordeling. — zelfde
- Gevonden in bron. Een andere samenvatting: niveau 4 voor "mission-critical and highly sensitive activities", defensie en nationale veiligheid mogelijk niveau 4 na een risicobeoordeling. — [Hogan Lovells (hlc.com)](https://www.hlc.com/en/publications/the-eus-cloud-and-ai-development-act-cada-towards-a-sovereigntyfocused-framework-for-cloud)
- Gevonden in bron (mening van een advocatenkantoor). Waarschijnlijke koppeling: niveaus 1-2 voor algemene administratie, publieksgerichte en weinig gevoelige workloads; niveaus 3-4 voor gevoelige persoonsgegevens, kerntaken van toezicht en regelgeving, kritieke infrastructuur van de staat; de indeling hangt meer af van gevoeligheid, kritikaliteit en tolerantie voor inmenging van buitenaf dan van het type dienst. — [Pinsent Masons, 8 juli 2026](https://www.pinsentmasons.com/out-law/analysis/expect-sovereignty-bigger-factor-eu-cloud-procurements)
- Gevonden in bron. Herbeoordeling om de twee jaar; vaststelling niet verwacht vóór 2027, handhaving op zijn vroegst in 2028. — Securiti (hierboven)

### Afleidingen
- Afleiding. De niveaus 1-4 van CADA zijn niet hetzelfde als SEAL-1 tot en met 4. De SEAL-beschrijvingen gaan over de invloed van partijen van buiten de EU; de CADA-niveaus stapelen eisen. Er is geen officiële concordantietabel gevonden. Een formule mag ze niet gelijkstellen zonder dit te vermelden.
- Afleiding. Een verdedigbaar geraamte voor een formule: ondergrens SEAL-2 als basis (Cloud III); SEAL-3 voor gevoelige persoonsgegevens en kerntaken van kritieke entiteiten; SEAL-4 voor functies van het type defensie, veiligheid, justitie en rechtshandhaving en voor gerubriceerde gegevens of brongegevens van registers waar uitval onomkeerbaar is of uitschakeling op grond van buitenlands recht onaanvaardbaar is. Dit is mijn synthese, geen vastgelegde regel.

### Leemtes
- Niet gevonden: koppelingen van workload aan SEAL van Gartner/Forrester/CISPE/Gaia-X/CIGREF/ENISA.

## 5. Updates van het kader na v1.2.1

### Kernpunt
Er is geen herziening van het CSF zelf na v1.2.1 gevonden. De verandering die ertoe doet, is dat CADA voorstelt SEAL te vervangen door vier Union Assurance Levels.

### Bevindingen met bron
- Gevonden in bron. De uitleg van de Commissie van 1 juni 2026 spreekt alleen van "additional clarification" en implementatierichtsnoeren; er wordt geen versie genoemd. — [Commissie](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)
- Gevonden in bron. Een artikel uit november 2026 haalt nog steeds "CSF version 1.2.1" aan. — Cosinex (hierboven)
- Gevonden in bron (secundair). CADA zou SEAL vervangen door Union Assurance Levels 1-4; niveau 1 zelfbeoordeling, niveaus 2-4 geaudit. — Securiti (hierboven)

### Leemtes
- Niet gevonden: enige "v1.3" of versie van het CSF uit 2026. De tekst van de bijlage bij het CADA-voorstel (kopie van COM(2026) 502 op eerstekamer.nl) is niet rechtstreeks gelezen.
