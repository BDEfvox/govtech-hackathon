# SEAL in aanbestedingen en wat de markt levert (EU Cloud Sovereignty Framework v1.2.1), stand van december 2026

Opmerking over de werkwijze: alle feiten hieronder komen uit WebFetch-samenvattingen van de aangehaalde pagina's (een klein model vatte elke pagina samen, dus citaten zijn de weergave van de samenvatter; controleer dragende cijfers aan de hand van het origineel). "Gevonden in bron" = staat op de aangehaalde pagina. "Afleiding" = van mij. Ongeveer 20 aanroepen van hulpmiddelen; de dekking van andere afnemers en van claims van aanbieders is dun (zie Leemtes).

## 1. De eigen aanbesteding van de Commissie (DG DIGIT, Cloud III DPS, EUR 180 miljoen)

### Kernpunt
De competitie liep onder het Cloud III DPS (ref. EC-DIGIT/2025/DPS-RP/0049) en gebruikte SEAL als drempel (voldoet/voldoet niet) met een minimum van SEAL-2, en daarna de Sovereignty Score om te rangschikken. Vier contracten gingen naar Scaleway, STACKIT (Schwarz Digits), een door Post Telecom geleide groep en een door Proximus geleide groep. SEAL-niveaus zijn alleen per aanbieder gepubliceerd, niet per SOV-doel of per workload.

### Bevindingen met bron
- Start op 10 oktober 2025: tot EUR 180 miljoen over 6 jaar, tot vier aanbieders die al in het Cloud III DPS zitten, acht doelen, "each objective has a minimum assurance level". De pagina noemt geen SEAL-niveaus, percelen of wegingen. — [Commissie, 10 oktober 2025](https://commission.europa.eu/news-and-media/news/commission-moves-forward-cloud-sovereignty-eur-180-million-tender-2025-10-10_en)
- Kaderdocument: het algemene SEAL-niveau is het laagste SEAL-niveau over alle doelen. De aanbestedende dienst stelt het minimum vast. "For this competition, that minimum was SEAL-2." In de tekst is geen minimum per doel vastgesteld. Een criterium waarbij elk antwoord SEAL-4 oplevert, heeft geen invloed op het SEAL-niveau. — [Kaderdocument](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Zelfde document: "It is important to emphasize the prevalence of the SEAL criterion over the Sovereignty Score." SEAL wordt eerst als drempel gebruikt; de Score vergelijkt daarna de aanbiedingen die eraan voldoen. De Score is een gewogen samenvoeging van de scores van de acht doelen. De wegingen staan in een matrix (p. 7) / rekenhulp, de numerieke waarden zijn niet opgehaald. Aanbestedende diensten kunnen de scores van de antwoorden aanpassen. — [Kaderdocument](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Zelfde document: de SEAL-beoordeling moet zich op kritieke aspecten richten en ten minste rekenkracht, opslag, netwerk, beveiliging, IAM en kritieke PaaS-diensten omvatten. 43 vragen (9 over opdrachtnemers en onderaannemers, 19 gelden voor elke technische dimensie). Geleerde lessen: vertrouwen op eigen verklaringen kost veel inspanning; gestandaardiseerde vragen en bewijsstukken zouden die verminderen. De beoordeling gebruikt de antwoorden van de inschrijver, ondersteunende documenten en openbare informatie. — [Kaderdocument](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- SEAL-definities: 0 No Sovereignty; 1 Jurisdictional (EU-recht is van toepassing "with limited practical enforceability"); 2 Data Sovereignty (materiële afhankelijkheden, indirecte zeggenschap van buiten de EU); 3 Technological Sovereignty (de EU heeft "meaningful but not full influence", partijen van buiten de EU slechts marginale zeggenschap); 4 Full Digital Sovereignty ("complete EU control", geen kritieke afhankelijkheden van buiten de EU). — [Kaderdocument](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Gunning aangekondigd op 17 april 2026: vier contracten, "SEAL-2 was the minimum needed to be eligible". Niveaus per aanbieder: de door Post Telecom geleide groep (met OVHcloud, Clever Cloud) SEAL-3; STACKIT SEAL-3; Scaleway SEAL-3; de door Proximus geleide groep (S3NS, Clarence, Mistral) SEAL-2. Soevereiniteit was "an important factor" naast technische kwaliteit, beheerde PaaS, ontwikkelaarservaring en beveiliging. Daar zijn geen numerieke wegingen gepubliceerd. — [Commissie, 17 april 2026 (da-pagina, Engelse tekst)](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_da)
- Winnaars zoals gemeld door de vakpers, 20 april 2026: Post Telecom met CleverCloud en OVHcloud; STACKIT; Scaleway; Proximus met S3NS (joint venture van Thales en Google Cloud), Clarence, Mistral. De Commissie betoogde dat technologie van buiten de EU aan het minimum kan voldoen als zij "operated within a strict and appropriate framework" wordt. Volgende stap: de criteria op de eigen digitale diensten toepassen en een bijgewerkt kader publiceren. — [Help Net Security](https://www.helpnetsecurity.com/2026/04/20/eu-sovereign-cloud-tender-180-million-eu/); [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)
- Officiële aanbestedingsregistratie (Publicatiebureau): "Multiple Sourcing of EU Sovereign IaaS/PaaS Cloud Services", gunningscriteria kwaliteit 70% / prijs 30%; EUR 180 miljoen is het totale afnameplafond over vier contracten; vermelde opdrachtnemers Scaleway SAS, Proximus, Clever Cloud SAS, Post Telecom SA, Schwarz Digits Cloud GmbH & Co. KG; als gunningsdatum staat 17 juni 2026 vermeld; het minimale SEAL-niveau staat niet op de pagina. — [OP-aanbestedingsregistratie](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e)
- Uitleg van de Commissie van 1 juni 2026 (SEAL-2 = data sovereignty, SEAL-3 = technological autonomy, SEAL-4 = full sovereignty; de Score is gebaseerd op 48 criteria in acht categorieën, geen wegingen vermeld; contract gegund in april 2026). — [uitleg van de Commissie](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)

### Afleidingen
- Het gewicht van de Sovereignty Score binnen het kwaliteitsdeel van 70% is onbekend; het effect van soevereiniteit op de gunning was waarschijnlijk de SEAL-drempel plus een deel van de kwaliteit. Afleiding.
- In de gevonden bronnen is er geen bewijs dat de SEAL-minima per type workload verschilden; het ene minimum SEAL-2 gold voor de hele DPS-competitie. Afleiding uit de tekst van het kader.
- Werkelijke marktwaarneming: met SEAL-2 als drempel meldden 3 van de 4 winnaars SEAL-3 en geen enkele SEAL-4. Afleiding uit het persbericht.

### Leemtes
- Minimumniveaus per doel in de aanbestedingsstukken, typen workloads, percelen, numerieke wegingen van de Sovereignty Score en de bijdrage van de Score aan de verdeling 70/30: niet gevonden (aanbestedingsstukken niet opgehaald).
- Tegenstrijdigheden: gunningsdatum 17 april 2026 (pers) tegenover 17 juni 2026 (OP-registratie); OP vermeldt Clever Cloud en Schwarz Digits als opdrachtnemers, de pers vermeldt OVHcloud als partner en STACKIT; SEAL-3 heet in de ene bron "technological autonomy/sovereignty" en in het persbericht/ITPro "digital resilience". Niet opgelost.

## 2. Andere aanbestedende diensten die SEAL of het kader noemen

### Kernpunt
Buiten DIGIT heb ik geen andere gepubliceerde aanbesteding gevonden die een SEAL-niveau noemt. Het Nederlandse Rijk gebruikt het kader als beleidsinput en referentiepunt (ambitie voor de NDS Cloud, voetnoot in het cloudbeleid), niet als aanbestedingseis die ik kon verifiëren.

### Bevindingen met bron
- Rijksoverheid / CIO Rijk (BZK), "Verkenning Soevereine Cloud" door Gartner voor Programma NDS Cloud, v1.0, 30 april 2026: de NDS-ambitie is "een minimaal soevereiniteitsniveau van SEAL-4 volgens het EU Cloud Sovereignty Framework". Reikwijdte: gegevens tot en met Departementaal Vertrouwelijk (DV). Een gerichte aanbesteding kan volgen zodra een scenario is gekozen (geen data). Voetnoot 26: het kader heeft geen formele status voor individuele landen. — [Tweede Kamer 2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381); hetzelfde rapport aangehaald via [officielebekendmakingen blg-1263101](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf)
- Zelfde rapport, tabel 5: ambitie SEAL-4 voor SOV-1 tot en met SOV-4 en SOV-7; "SEAL-4*" (volledige onafhankelijkheid op korte en middellange termijn niet realistisch) voor SOV-5 toeleveringsketen en SOV-6 technologie; SOV-8 heeft geen SEAL-niveau (de bestaande MVI-criteria gelden). — [Tweede Kamer 2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- "Herziening rijksbreed cloudbeleid 2026", 3 juli 2026, definitief: het kader wordt eenmaal genoemd (voetnoot 11) als leidraad voor leveranciersselectie; geen SEAL-niveaus; het risico wordt via BIV of TBB aan de classificatie van toepassingen gekoppeld. — [Tweede Kamer 2026D35295](https://www.tweedekamer.nl/downloads/document?id=2026D35295)
- DICTU "Toetsingsinstrument Soevereiniteit Clouddiensten" v1.0.1, januari 2026: voor gebruik bij aanbesteding en selectie, vijf dimensies (Juridisch, Data en AI, Technologie, Operationeel, Mensen) met eigen schalen van 1-5; verwijst naar het EC-kader en EuroStack, merkt op dat SEAL-niveaus in de aanpak van de EC een "minimum access requirement" zijn, maar neemt SEAL niet over. — [DICTU](https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf)
- VNG "Handreiking cloud voor gemeenten" (juli 2026): geen vermelding van SEAL of het EC-kader; gebruikt eigen soevereiniteitsniveaus S1-S4 per GEMMA-domein. — [VNG-pdf](https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf); aankondiging [VNG-nieuws](https://vng.nl/nieuws/nieuwe-handreiking-helpt-bij-inkoop-clouddiensten) (niet opgehaald)
- De zoekresultaten bevatten verschillende TenderNed-publicaties en een tweede OP-aanbestedingsregistratie (6b6861da...), maar ik heb die niet geopend, dus geen enkele aanbesteding die SEAL noemt is bevestigd. — [TenderNed-zoekresultaten](https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/407541/documenten/13538669/content)

### Afleidingen
- Het Nederlandse beleid beweegt naar het EC-kader als gemeenschappelijke taal, terwijl nationale schalen worden gebouwd (DICTU, VNG S1-S4); een formule die naar SEAL vertaalt, zou een nieuwe brug zijn, geen bestaande norm. Afleiding.

### Leemtes
- Andere lidstaten, provincies, waterschappen, gemeenten, Logius, DACC, Amsterdam, SVB ATLAS: geen aanbesteding of beleid gevonden dat SEAL noemt. TED/TenderNed niet systematisch doorzocht (geen zoekhulpmiddelen daarvoor). De niet-geopende TenderNed-resultaten moeten nog worden gecontroleerd. Andere Tweede Kamerdocumenten (2026D34382, 2026D34383, blg-1263102, blg-1264434) zijn niet geopend.

## 3. Nederlandse verbanden tussen kritikaliteit / gegevensklasse en SEAL

### Kernpunt
Er is geen openbare Nederlandse bron gevonden die kritikaliteit of gegevensklasse aan een SEAL-niveau koppelt. Elk gecontroleerd document houdt de twee gescheiden.

### Bevindingen met bron
- Gartner/NDS-rapport: noemt de "meest kritieke overheidstaken" en een reikwijdte tot en met DV, maar koppelt geen van beide aan een SEAL-niveau; stelt SEAL-4 als algemene ambitie. — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- Rijksbreed cloudbeleid 2026: de BIV-/TBB-classificatie stuurt de risicobeoordeling, geen SEAL. — [2026D35295](https://www.tweedekamer.nl/downloads/document?id=2026D35295)
- VNG-handreiking: BIV bepaalt het minimale beveiligingsniveau (BBN); soevereiniteitsniveaus S1-S4 worden per GEMMA-domein vastgesteld; S2 dekt zeer vertrouwelijke gegevens (persoonsgegevens, sociaal domein); het verband met BIV is slechts indirect. — [VNG-pdf](https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf)
- DICTU-instrument: geen koppeling aan gegevensclassificatie of niveaus van kritikaliteit. — [DICTU](https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf)
- EC-kader: de aanbestedende dienst kiest het minimale SEAL-niveau; er wordt geen koppeling aan gegevensklasse gegeven. — [Kader](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)

### Afleidingen
- Voor een deterministische formule van impact naar SEAL bestaat geen openbaar Nederlands precedent; de dichtstbijzijnde analogieën zijn de S1-S4 per domein van de VNG en de typologie van aanbieders van Gartner. Afleiding.

### Leemtes
- Logius, DACC, Amsterdam, SVB ATLAS: niet gevonden/niet diepgaand doorzocht. De laatste 20.000 tekens van het Gartner-rapport zijn niet gelezen.

## 4. Aanbieders op SEAL-2/3/4 en wie heeft beoordeeld

### Kernpunt
De enige aangetoonde, officieel gepubliceerde niveaus zijn de eigen beoordelingen van de Commissie bij de gunning van Cloud III (SEAL-3: Post Telecom-groep, STACKIT, Scaleway; SEAL-2: Proximus-groep). Geen aanbieder op SEAL-4 gevonden. Voor de overige is er alleen een Nederlandse indicatieve typologie van Gartner, uitdrukkelijk geen beoordeling.

### Bevindingen met bron
- De Commissie beoordeelde de inschrijvers in de aanbesteding (zie paragraaf 1); niveaus als hierboven. — [Commissie 17 april 2026](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_da)
- Indicatieve typologie van Gartner (geen beoordeling; "actual SEAL levels must be set per provider"): hyperscalers met zeggenschap en beheer van buiten de EU SEAL 0-1 (Azure, AWS, GCP); zeggenschap van buiten de EU met beheer in de EU SEAL 1-2 (AWS European Sovereign Cloud, Oracle EU Sovereign Cloud); zeggenschap en beheer in de EU met een propriëtair platform SEAL 2-3 (S3NS, Delos Cloud, KPN, Eurofiber); onder EU-zeggenschap en op open source gebaseerd SEAL 3 of zelfs 4 (OVHcloud, STACKIT, Cleura). — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- De Commissie zegt dat de Proximus-groep die S3NS gebruikt het minimumniveau SEAL-2 haalde (pers: technologie van buiten de EU is aanvaardbaar als zij binnen een strikt kader wordt geëxploiteerd). — [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)
- AWS ESC: de zoekopdracht gaf AWS-blogs over een "Sovereign Reference Framework" en mijlpalen in compliance (SOC 2, C5, ISO); geen SEAL-claim geverifieerd (niet geopend). — [AWS-blog](https://aws.amazon.com/blogs/security/exploring-the-new-aws-european-sovereign-cloud-sovereign-reference-framework)

### Afleidingen
- De SEAL-3-status van OVHcloud loopt via het consortium van Post Telecom, niet via een zelfstandige beoordeling. Afleiding.
- Wie niet voorkomt: van IONOS, T-Systems, Bleu, Delos, Microsoft en Google is geen enkele SEAL-claim of beoordeling gevonden.

### Leemtes
- SEAL-claims van IONOS, T-Systems, Bleu, Delos, Microsoft, Google, AWS ESC: niet gevonden. Geen bewijs voor SEAL-4. Geen onafhankelijke externe SEAL-beoordelaar gevonden; de beoordelaar is de aanbestedende dienst.

## 5. Kritiek op het kader

### Kernpunt
CISPE (oktober 2025) is de belangrijkste gedocumenteerde criticus: vaag, gewogen scoring, bezwaar dat soevereiniteit binair is, mogelijke voorkeur voor hyperscalers. Andere critici (EuroStack, CCIA, wetenschappers) niet opgehaald.

### Bevindingen met bron
- CISPE (38 aanbieders): het kader is los geformuleerd; de criteria zijn "so broad and weighted that they could allow a provider to tick enough boxes"; "you are either sovereign or you are not"; Europese aanbieders kunnen lager scoren dan hyperscalers, mogelijk met opzet. — [The Register, 27 oktober 2025](https://theregister.com/2025/10/27/cispe_eu_sovereignty_framework/)
- CISPE via heise: "no 75 percent sovereign"; het mengt onhaalbare doelen (volledige EU-zeggenschap over elk hardwareonderdeel) met vage ("safeguards against changes in control"); een compensatielek via investeringen; stelt een op Gaia-X Level 3 gebaseerd label "Sovereign Cloud" voor. — [heise](https://heise.de/-10925491)
- Het kader erkent zelf de last van eigen verklaringen. — [Kader](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Gartner/NDS: het kader heeft geen formele nationale status. — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- Het artikel van ITPro over de gunning meldde geen kritische stemmen. — [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)

### Afleidingen
- Omdat het algemene SEAL-niveau een minimum over de doelen is, begrenst één zwak doel het niveau; de kritiek van CISPE op de weging geldt voor de Score, niet voor SEAL. Afleiding uit de tekst van het kader.

### Leemtes
- EuroStack, CCIA, wetenschappelijke kritiek, Nederlandse vakpers (Computable, AG Connect, Tweakers): niet gevonden in zoekopdrachten.
