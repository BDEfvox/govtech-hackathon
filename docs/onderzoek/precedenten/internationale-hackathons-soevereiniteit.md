# Internationale hackathons en innovatie-uitdagingen, 2022–2026: digitale/cloud-soevereiniteit en eisen voor beveiliging/compliance

Onderzoeksdatum: 9 december 2026. Samengesteld door een lees-/samenvatsubagent. Reikwijdte: rapporteert wat de bronnen zeggen, met bronvermelding; geen interpretatie.

Reikwijdte van de zoekopdracht: evenementen 2022–2026 die raken aan (a) digitale of cloud-soevereiniteit, inclusief leveranciersbeoordeling op basis van soevereiniteitsniveaus (EU Cloud Sovereignty Framework, SEAL), of (b) het genereren, selecteren of controleren van beveiligings- of complianceeisen (compliance-as-code, OSCAL, ISO 27001-mapping, NIS2, DORA, AVG (GDPR)-tooling).

Resultaat in één zin: een reeks Gaia-X-hackathons over compliance-validatie met gepubliceerde winnaars, één soevereiniteitshackathon (DINUM HackDays 2025) met gepubliceerde winnaars, één OSCAL-gerelateerde challenge uit 2026 met een gepubliceerde winnaar die niet de OSCAL-inzending is, en een beoordelingskader van de Commissie voor soevereiniteit dat geen evenement is. Voor de meeste andere kandidaten is niets gevonden.

---

## 1. Gaia-X Hackathon #6 (Tech-X, 3–4 mei 2023)

- **Organisator:** Gaia-X (AISBL), Gaia-X Lab; auteur van het rapport Cristina Pauna, programmamanager voor de Open Source Community.
- **Land:** niet vermeld in het opgehaalde rapport (op locatie, samen met de Tech-X-conferentie).
- **Datum:** 3–4 mei 2023 (omslag van het rapport).
- **Thema (volgens het rapport):** "hands-on coding event ... focused on real-life end-to-end scenarios which leverage the Gaia-X Open-Source Software and the Trust Framework." Trust Framework 22.10 vóór het evenement beschikbaar gesteld; een signing wizard en een notarisdienst voor het registratienummer dat de Compliance-service gebruikt, zijn toegevoegd.
- **Eerste keer met prijzen:** "This hackathon was the first time we had a competition around it, awarding prizes in cash to the winning teams." (rapport, p. 2)
- **Sessies (koppen in het rapport):** Conditional Trust – ODRL; Data Product Passport with European Manufacturing & Gaia-X standards; Decentralized Compliance Service Hacking; DID as a Service – Hands On; Gaia-X compliant Trust and IAM framework; Implementing Verifiable Credentials in a real live use case; Self description generation via infrastructure discoverability features.
- **Winnaars (zoals het rapport vermeldt):**
  - **1e:** "Implementing Verifiable Credentials in a real live use case" — team liet zien hoe participant Self-Descriptions worden aangemaakt, hoe een datasysteem wordt toegetreden, hoe een dienst wordt gepubliceerd en gevonden in een catalogus, en hoe toegang wordt geweigerd bij verkeerde credentials. Teamcontact is in het rapport vermeld; teamnaam niet vermeld in de opgehaalde tekst.
  - **2e:** "Self description generation via infrastructure discoverability features" — scripts uitgebreid om Self-Descriptions te genereren voor OpenStack en Kubernetes; een Apache Airflow-pijplijn genereerde SD's en riep de Gaia-X-complianceservice aan. Het rapport linkt de code bij SovereignCloudStack/gx-self-description-generator.
  - **3e:** "Data Product Passport with European Manufacturing & Gaia-X standards" — zeven bedrijven; CO2-voetafdrukberekening via Gaia-X-compliant Verifiable Presentations; team gemeld als onder leiding van TNO (code op TSG gitlab, volgens het rapport).
- **Beoordelingscriteria:** niet vermeld in de opgehaalde tekst ("fulfilling as much as possible of the criteria" — criteria niet opgesomd).
- **Vervolg gemeld:** het rapport noemt ongeveer 40 bedrijven/instellingen en ongeveer 170 Self-Descriptions die zijn aangemaakt; feedbackenquête (>80% zou opnieuw meedoen).
- **Bronnen:** https://gaia-x.eu/wp-content/uploads/2023/05/Hackathon6_Report.pdf (ok)

## 2. Gaia-X Hackathon #7 / Tech-X Conference & Hackathon 2024 (Luxemburg)

- **Organisator:** Gaia-X, in samenwerking met Gaia-X Hub Luxembourg (Luxinnovation).
- **Land:** Luxemburg.
- **Datum:** 23–24 mei 2024 (rapport); persbericht gedateerd 24 mei 2024.
- **Thema:** het persbericht (opgehaald) zegt dat het evenement het Gaia-X-ecosysteem verkende; citaat van Gaia-X CTO Pierre Gronlier: "By leveraging the Gaia-X Trust Framework and fostering open-source solutions, we have made significant strides in enhancing user experience and compliance validation." Rapport: teams gebruikten de Gaia-X Trust Framework en de componenten van de Gaia-X Digital Clearing House. Een zoekfragment beschrijft de focus als compliance; niet bevestigd door de opgehaalde tekst, afgezien van het citaat hierboven.
- **Beoordelingscriteria (rapport):** "prizes to the top three teams based on their impact on the community, the adoption of Gaia-X, and the quality of their presentations."
- **Tracks (rapport):**
  - Advancing the LinkML-based CI infrastructure of WG Service Characteristics — **3e prijs**. Team breidde de LinkML-repository uit voor enum-velden; voegde LinkML-toolinvoer samen met aangepaste SHACL-bestanden "to describe constraints that they were not able to express using LinkML directly."
  - From data sharing initiative to data space — onboarding-API die de DID, keypair, Legal Registration Number en T&Cs van een deelnemer aanmaakt; DID/credential-opslagserver.
  - Signing Credentials using vault instead of transferring private keys — RegistrationNumber Notary aangepast om te ondertekenen via env vars, HashiCorp Vault of Azure Vault. (geen prijs vermeld in de opgehaalde tekst)
  - Cloud federation with Gaia-X for SME CSPs based on K8s and Liqo — **1e prijs** (persbericht: "Team G.R.E.A.T."). Twee CSP's delen diensten in een catalogus en maken contracten; ISO 27001-certificering uitgegeven als VC door een Conformity Assessment Body of een geaccrediteerde notaris; SHACL-bestanden controleerden de certificerings-VC en de contracten op "conforming to the format they were expecting"; het Gaia-X Terms & Conditions-model is uitgebreid met specifieke clausules.
  - Gaia-X LLM Integration for Enhanced Experience — **2e prijs**. Zoeken in natuurlijke taal over datasets; chatbot over CSV-data. Het rapport merkt op dat de datakwaliteit van de Credentials Events Service "very poor" is; de meeste credentials zijn niet meer geldig.
  - OpenID-Wallet-Plugfest — "not led on-site ... No more information is available."
- **Jury:** niet genoemd in de opgehaalde tekst.
- **Vervolg:** het rapport zegt dat het evenement "has once again demonstrated the potential of collaborative innovation" (conclusie). Geen latere vervolgactie gevonden.
- **Bronnen:** https://gaia-x.eu/wp-content/uploads/2024/05/Hackathon_Report.pdf (ok); https://gaia-x.eu/gaia-x-revolutionizes-compliance-at-the-tech-x-conference-hackathon-in-luxembourg/ (ok)

## 3. Gaia-X Tech-X Hackathon #8 (2025)

- **Organisator:** Gaia-X AISBL (hackathonleiders vermeld op de Gaia-X-pagina; award-slides gepresenteerd door Christoph F. Strnadl, CTO Gaia-X AISBL).
- **Land / exacte datum:** niet vermeld in de opgehaalde bronnen. Het bestand met de award-slides is geüpload in mei 2025; de slides dragen de tags #MarketX25 #TechX25.
- **Prijzen (Gaia-X hackathonpagina):** 1e €5.000; 2e €3.000; 3e €1.500.
- **Deelnamevoorwaarden (award-slides):** moet betrekking hebben op het Gaia-X-ecosysteem; "should use Gaia-Compliance Document 24.11 (v2, Loire) and GXDCH for compliance validation"; het meeste werk is tijdens de hackathon gedaan.
- **Beoordelingsschema (award-slides):** vier groepen criteria, 1–5 punten per criterium per jurylid:
  - Creativity: novelty, uniqueness, technical complexity (creativiteit: nieuwheid, uniciteit, technische complexiteit)
  - Value & Impact: business value, real-world problem, social impact, usefulness (waarde en impact: zakelijke waarde, reëel probleem, maatschappelijke impact, bruikbaarheid)
  - Functionality: implementation, usability, execution (functionaliteit: implementatie, gebruiksgemak, uitvoering)
  - Community Impact & Presentation: community impact, communication, handling of questions (impact op de community en presentatie: impact op de community, communicatie, omgang met vragen)
- **Juryleden (award-slides, rollen):** Daniel Sáez (ITI, Gaia-X Hub Spain); Stefan Dumss (Posedio, Gaia-X Evangelist); Giuditta del Buono (Gaia-X AISBL, Technical Product Manager); Pierre Gronlier (Gaia-X AISBL, Chief Innovation Officer).
- **Winnaars (alleen titels op de slides; teamnamen niet vermeld):**
  - **1e:** ODRL Evaluation Library (hack-list-teamleider: Tom Last)
  - **2e:** Extending the Gaia-X Digital Clearing House: Automated RDF & SHACL Driven Certification for Marketplace Access (hack-list-team: TNO, leiders Giulia Biagioni, Alex Montoya Franco, Ioannis Tolios, Inés Martínez)
  - **3e:** Data Space Onboarding with Gaia-X Credentials (hack-list-teamleider: Stefan Wiedemann)
- **Overige hacks die zijn vermeld (zonder ranking):** Gaia-X Ontology Bridge (pySHACL, RDFLib, JSON-LD, GXDCH CLI); Gaia-X Federated Metadata Repository; Semantic Catalogue for Loire release (XFSC Federated Catalogue); Gaia-Sense GenAI assistant for Gaia-X.
- **Bronnen:** https://gaia-x.eu/wp-content/uploads/2025/05/Hackathon-2025_Award-Ceremony.pdf (ok); https://gaia-x.eu/tech-x-hackathon-2025/ (ok)

## 4. Gaia-X Tech-X & Hackathon #9 (Athene, 28–29 mei 2026)

- **Organisator:** Gaia-X, met Gaia-X Hub Greece (beheerd door Laboratory for Manufacturing Systems & Automation, LMS, University of Patras).
- **Land:** Griekenland. Locatie "ZEUS Wyndham Grand" volgens een zoekresultaatfragment (niet opgehaald).
- **Data:** hackathon #9: 28–29 mei 2026 (Gaia-X-agenda); winnaars bekendgemaakt op 29 mei (zoekfragment).
- **Prijzen (zoekfragment en context van de Gaia-X-agenda):** €5.000 / €3.000 / €1.500. Een Nederlands vakartikel (alleen zoekfragment) geeft een totale prijzenpot van €9.500.
- **Winnaars (Gaia-X-winnaarsslide-pdf's, geüpload in juni 2026, opgehaald):**
  - **1e — "Agentic automation of Trust Exchange in Gaia-X framework"**, team AItitos (Inés Martínez, Giulia Biagioni, Ioannis Tolios, Ivo van Dijck). De slides beschrijven een neuro-symbolische workflow met LLM-agents en semantisch redeneren (kennisgraaf) over de Gaia-X-ontologie; prototypefuncties: "Verification of the service compatibility" en "Provider's trust check"; SHACL-shapes om constraints van servicekenmerken weer te geven. Genoemde beperkingen: "TRL 4"; "Only PaaS and SaaS are demonstrated." Genoemde vervolgstappen omvatten ondertekende Verifiable Credentials voor de servicecompatibiliteit van kenmerken.
  - **2e — "Selective Disclosure, Cross-Jurisdiction ..." (hack-list #7: "Selective-Disclosure, Cross-Jurisdiction Identity Credentials for Gaia-X")**. Slides: een Gaia-X-complianceuitbreiding die aantoont dat een bedrijf bij de belastingdienst van zijn land is geregistreerd "without revealing which company you are", met SD-JWT-VC; "Built as a proper Gaia-X Danube extension"; "Plug & Play Jurisdiction"; bevat een live demo. Teamnamen niet vermeld op de slide.
  - **3e — "Policy and Credential-Aware A2A Skill Invocation on Gaia-X Danube"** (hack-list #2). Slides van Yushi Yamada, Yudai Tanabe, Cheanfei Shee, Nagare Kameno: "An end-to-end demonstrator integrating A2A with the Gaia-X Trust Framework."
- **Hack-lijst (zonder ranking):** The ODRL Policy Hub; Agentic Automation of Trust Exchange (1e); Human Capability Layer for Federated Data Spaces; Pythia: Ask Your Dataspace; Forecast-Driven Multi-Site AI Training for Sustainable Cloud Architectures; Selective-Disclosure, Cross-Jurisdiction Identity Credentials (2e); Policy- and Credential-Aware A2A Skill Invocation (3e).
- **Jurycriteria:** niet gevonden in de opgehaalde bronnen.
- **Bronnen:** https://gaia-x.eu/tech-x-2026-agenda/ (ok); https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_1st-place.pdf (ok); https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_2nd-place.pdf (ok); https://gaia-x.eu/wp-content/uploads/2026/06/Hackathon_winner_3rd-place.pdf (ok)

## 5. HackDays 2025 (Parijs, DINUM) — soevereiniteitsthema

- **Organisator:** DINUM (Direction interministérielle du numérique), de Franse rijksdienst voor digitale zaken; kernproduct: LaSuite (open-source tools voor de publieke sector).
- **Land:** Frankrijk (Parijs, campus van de École normale supérieure Jourdan).
- **Datum:** 2–4 juni 2025 (zoekfragment; het OpenProject-bericht spreekt van "three days").
- **Thema (OpenProject-bericht):** "collaborate on open source projects, notably DINUM's own suite of applications for the public sector in France, called LaSuite. The event also aimed at strengthening European digital sovereignty by exploring the potential for cross-border collaboration."
- **Omvang:** meer dan 300 deelnemers uit 17 landen; 53 teams (OpenProject-bericht).
- **Proces:** pitch van 3 minuten voor de juryleden in de eerste ronde; de top 10 wordt uitgenodigd voor een publieke pitch van 5 minuten.
- **Jury (genoemd in het OpenProject-bericht):** Stéphanie Schaer (directeur DINUM); Markus Richter (staatssecretaris, Federaal ministerie voor Digitalisering en Staatsmodernisering, Duitsland); Boris Van Hoytema (Quartermaster, Open Source Program Office, ministerie van Binnenlandse Zaken, Nederland); Jean-Baptiste Kempf (oprichter, VLC); Valérie Dagand (algemeen directeur, Numeum).
- **Winnaars (OpenProject-bericht):**
  - **1e:** Visio Room Connector — maakte LaSuite's Meet bruikbaar met echte videoconferentieruimtes (SIP-interoperabiliteit).
  - **2e:** Hacking Borders – Integration Docs with OpenProject (OpenProject-team: Wieland Lindenthal, Dominic Bräunlein, Bruno Pagno, Eric Schubert, Parimal Satyal) — tweerichtingsintegratie tussen Docs (BlockNote-editor) en OpenProject, SSO via OpenID Connect; een basis-LLM-laag die tekst omzet naar een vooraf gedefinieerd formaat.
  - **3e:** Math & chart integration into Docs — LaTeX schrijven/weergeven in Docs.
  - **Publieke stem:** Panographix — interactieve databases en grafieken in Docs met Grist.
- **Selectie van eisen / compliancecontrole:** geen van de opgehaalde beschrijvingen van winnaars gaat over het selecteren of controleren van beveiligings- of complianceeisen.
- **Vervolg (OpenProject):** "We are currently exploring ways to integrate BlockNote more generically with OpenProject." Docs is ook aangesloten bij het openDesk-ecosysteem (ZenDiS).
- **Bronnen:** https://www.openproject.org/blog/hacking-borders-our-participation-in-hack-days-2025/ (ok); https://github.com/lterm/hackdays2025 (alleen zoekresultaat; niet opgehaald — dun)

## 6. Microsoft en CCI Innovation Challenge voor Virginia (21–25 september 2026) — SCuBA-/OSCAL-spoor

- **Organisatoren:** Microsoft met Commonwealth Cyber Initiative (CCI, ecosysteem van Virginia Tech / George Mason University).
- **Land:** VS (Virginia).
- **Datum:** 21–25 september 2026 (CCI-evenementpagina); aankondiging van Microsoft op het forum gedateerd 2 oktober 2026 (zoekresultaat).
- **Thema / challengeopties:** drie challenges — Disaster assistance navigator; **SCuBA Security Application: "OSCAL-based representation of SCuBA security baseline content and / or assessment results"**; Policy and Public Sentiment Analyst.
- **Beoordelingscriteria (Microsoft-bericht):** Prestaties; Innovatie; Economische waarde en maatschappelijke impact; Haalbaarheid.
- **Prijs:** één prijs van $10.000.
- **Winnaar:** Last Mile (GitHub: iamenibrahim/last-mile) — zoeker naar hulpbronnen voor herstel na rampen; studenten Iamen R Ibrahim en Caleb Zerihun (George Mason University). Dit is niet het SCuBA/OSCAL-spoor.
- **Andere inzendingen die als voorbeeld worden genoemd in het Microsoft-bericht:** ScubeSec; CoORDINATE; PolicyLens; PolicyTrace; ReliefRN. Het Microsoft-bericht spreekt van "more than a dozen very strong entries."
- **SCuBA/OSCAL-inzending gevonden:** GitHub-repo "Regulator" (desaimann37/Microsoft_CCI_Hackathon) beschrijft zichzelf als gebouwd voor deze challenge: het "Turns CISA SCuBA guidance and ScubaGear assessment results into validated NIST OSCAL evidence." De profielstap kiest "the full baseline, or only BOD 25-01 mandatory policies." De repo vermeldt geen prijsresultaat. "Regulator" staat niet in de lijst met voorbeeldrepositories van het Microsoft-bericht (0 treffers bij doorzoeking van de opgehaalde pagina).
- **Bronnen:** https://techcommunity.microsoft.com/discussions/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation-challenge-for-virginia/4561704 (ok); https://cyberinitiative.org/events-programs/2026/microsoft-and-CCI-hackathon.html (ok); https://github.com/desaimann37/Microsoft_CCI_Hackathon (ok)

## 7. ZenDiS × DINUM "100-Day Challenges" (Frans-Duits, 2024) — digitale autonomie

- **Organisatoren:** ZenDiS (Duitsland) en DINUM (Frankrijk); MoU getekend in februari 2024 door Markus Richter (Duitse federale CIO) en Stéphanie Schaer (DINUM) (zoekfragment).
- **Land:** Duitsland / Frankrijk (Nederland sloot zich bij de slotbijeenkomst aan bij een trilateraal memorandum).
- **Datum:** cycli juni–december 2024; slotbijeenkomst december 2024 op de GovTech Campus Berlin (zoekfragmenten).
- **Opzet:** elke cyclus stelt doelen; ongeveer drie maanden later presenteren teams hun resultaten; elk productteam investeert ongeveer 100 man-dagen (zoekfragment).
- **Resultaat (alleen zoekfragment):** "The three challenge teams presented solutions that directly address key challenges of digital autonomy." Teamnamen, oplossingen en beoordelingscriteria niet gevonden.
- **Status:** gedeeltelijk; uitsluitend uit zoekfragmenten; geen ophaalpoging van ZenDiS- of DINUM-pagina's is in deze sessie gelukt.
- **Bronnen:** https://www.opendesk.eu/en/blog/strategic-partnerships-for-digital-autonomy (alleen zoekresultaat — dun); https://archive.fosdem.org/2026/schedule/event/BRMWMN-100-day-challenges_advancing_european_sovereign_it_together/ (alleen zoekresultaat — dun)

## 8. Referentie (geen evenement): European Commission Cloud Sovereignty Framework en SEAL-niveaus

Opgenomen omdat het het kader is dat in reikwijdte (a) wordt genoemd. Het is geen hackathon of challenge.

- **Eigenaar:** European Commission, DG Digital Services. Geïntroduceerd in de Cloud III DPS-tender voor EU-instellingen (zoekfragment: voor het eerst gepresenteerd in oktober 2025).
- **Uitkomst van de aanbesteding:** april 2026, contract van EUR 180 miljoen voor soevereine cloud voor EU-instellingen, -organen, -kantoren en -agentschappen, gegund aan vier aanbieders (toelichting van de Commissie, 1 juni 2026).
- **Opbouw (toelichting):** twee scores — SEAL-berekening "designed to assess whether providers meet defined thresholds of sovereignty and resilience"; en een totale soevereiniteitsscore op basis van 48 criteria in acht categorieën (strategic; legal and jurisdictional; data and AI; operational; supply chain; technological; security and compliance; environmental sustainability).
- **SEAL-niveaus (kaderdocument van de Commissie, letterlijke beschrijvingen):**
  - SEAL-0 "No Sovereignty: Service, technology or operations under exclusive control of non-EU third parties, governed entirely by non-EU jurisdictions."
  - SEAL-1 "Jurisdictional Sovereignty: EU law formally applies with limited practical enforceability; ..."
  - SEAL-2 "Data Sovereignty: EU jurisdictions apply, with material dependencies remain; service, technology or operations under indirect control of non-EU third parties."
  - SEAL-3 "Technological Sovereignty: EU jurisdictions apply, EU actors exercising meaningful but not full influence; ... marginal control of non-EU third parties."
  - SEAL-4 "Full Digital Sovereignty: Technology and operations under complete EU control, subject only to EU jurisdiction, with no critical non-EU dependencies."
- **Regels (kaderdocument):** "The overall SEAL level is the lowest SEAL level achieved in any of the objectives." De aanbestedende dienst bepaalt het minimaal vereiste SEAL-niveau; de soevereiniteitsscore wordt "used to compare the offers that have reached the minimum required SEAL." SEAL-2 was het minimum dat voor die aanbesteding was vastgesteld.
- **Scoring:** elk antwoord krijgt een score die "can be adapted by contracting authorities"; waarden "take into account the return of experience of the tender."
- **Kritiek (zoekfragment, secundaire bron):** één analyse stelt dat het model meer op de kwantitatieve score dan op de kwalitatieve let, waardoor individuele zekerheidsniveaus moeilijk te onderscheiden zijn. Niet geverifieerd.
- **Hackathon gekoppeld aan SEAL:** niet gevonden.
- **Bronnen:** https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en (ok); https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en (ok, kaderdocument); https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en (alleen zoekresultaat — dun)

## 9. Evenementen met een link naar Schleswig-Holstein (2026): Coding.Waterkant en Baltic Sea Region Hackathon

- **Coding.Waterkant 2026 (Kiel):** festival en camp, 6–10 juli 2026 (camp), op de voormalige locatie MFG5, Kiel-Holtenau. Rapport van de deelstaatregering: 83 deelnemers (de evenementpagina noemde 80). Open source is een van de centrale thema's; onderwerpen waren onder meer AI, open source, cloudinfrastructuur en green coding. Opzet: "open innovation lab"; deelnemers konden eigen projecten meebrengen of aansluiten bij projecten. Geen winnaars of beoordelingscriteria gevonden. De deelstaat omschrijft het als geen klassieke hackathon. Een eerdere editie (2020) werd aangekondigd als hackathon voor datawetenschappers.
- **Baltic Sea Region Hackathon 2026 (#b_hack), Lübeck:** 2–5 juli 2026; georganiseerd en gefinancierd door de deelstaat Schleswig-Holstein met CBSS en TH Lübeck (zoekfragmenten). Onderwerp volgens het zoekfragment: "Cross-border innovation for a safer future." Winnaars, specifieke challenges en inhoud over soevereiniteit/compliance niet geverifieerd (pagina opgehaald, maar niet in detail geanalyseerd).
- **Financiering van open source in Schleswig-Holstein (zoekfragment):** 17 projecten geselecteerd in oktober 2025 voor digitale soevereiniteit; aankondiging in december 2025: 31 open-sourceprojecten gefinancierd, ongeveer €6 miljoen.
- **Bronnen:** https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/I/_startseite/Artikel2026/III/260709_coding_waterkant (alleen zoekresultaat — dun); https://www.zbw.eu/de/ueber-uns/zbw-aktuell/meldung/coding-waterkant (alleen zoekresultaat — dun); https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ (opgehaald, status ok; inhoud niet in detail geanalyseerd); https://cbss.org/?p=27917 (alleen zoekresultaat — dun)

## 10. NIST OSCAL-plugfest en OSCAL Escape Room (2025–2026)

- **Organisatoren:** NIST OSCAL-team; OSCAL Foundation (plugfest).
- **OSCAL Plugfest (NIST-blog, gedateerd 19 november 2025, uit zoekfragment):** Washington, DC. Ochtendsessie op uitnodiging; "a technical hackathon where experts test OSCAL tools and content in an interoperability workshop"; activiteit gericht op het OSCAL Mapping Model.
- **OSCAL Virtual Escape Room (gelanceerd op 16 april 2026, ISACA Future Tech DC 2026, George Mason University Arlington; hosts Dr. Michaela Iorga en Selena Xiao):** 30 minuten om beschadigde OSCAL-data te herstellen na een gesimuleerde cyberaanval; speelbaar op pages.nist.gov/OSCALER.
- **Winnaars / resultaten:** voor geen van beide evenementen gevonden.
- **Bronnen:** https://pages.nist.gov/OSCAL/about/blog (alleen zoekresultaat — dun); https://csrc.nist.gov/Projects/open-security-controls-assessment-language/oscal-escape-room (alleen zoekresultaat — dun); https://csrc.nist.gov/presentations/2026/continuous-assurance-with-oscal (alleen zoekresultaat — dun)

---

## Bronnen

| URL | Ophaalstatus |
|---|---|
| https://gaia-x.eu/wp-content/uploads/2023/05/Hackathon6_Report.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2024/05/Hackathon_Report.pdf | ok |
| https://gaia-x.eu/gaia-x-revolutionizes-compliance-at-the-tech-x-conference-hackathon-in-luxembourg/ | ok |
| https://gaia-x.eu/wp-content/uploads/2025/05/Hackathon-2025_Award-Ceremony.pdf | ok |
| https://gaia-x.eu/tech-x-hackathon-2025/ | ok |
| https://gaia-x.eu/tech-x-2026-agenda/ | ok (winnaarsnamen alleen getoond als "Winning Team") |
| https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_1st-place.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_2nd-place.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2026/06/Hackathon_winner_3rd-place.pdf | ok |
| https://www.openproject.org/blog/hacking-borders-our-participation-in-hack-days-2025/ | ok |
| https://techcommunity.microsoft.com/discussions/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation-challenge-for-virginia/4561704 | ok |
| https://cyberinitiative.org/events-programs/2026/microsoft-and-CCI-hackathon.html | ok |
| https://github.com/desaimann37/Microsoft_CCI_Hackathon | ok |
| https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en | ok |
| https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en | ok |
| https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ | ok (opgehaald; niet in detail geanalyseerd) |
| https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/I/_startseite/Artikel2026/III/260709_coding_waterkant | dun (alleen zoekresultaat, niet opgehaald) |
| https://www.zbw.eu/de/ueber-uns/zbw-aktuell/meldung/coding-waterkant | dun (alleen zoekresultaat, niet opgehaald) |
| https://cbss.org/?p=27917 | dun (alleen zoekresultaat, niet opgehaald) |
| https://github.com/lterm/hackdays2025 | dun (alleen zoekresultaat, niet opgehaald) |
| https://www.opendesk.eu/en/blog/strategic-partnerships-for-digital-autonomy | dun (alleen zoekresultaat, niet opgehaald) |
| https://archive.fosdem.org/2026/schedule/event/BRMWMN-100-day-challenges_advancing_european_sovereign_it_together/ | dun (alleen zoekresultaat, niet opgehaald) |
| https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en | dun (alleen zoekresultaat, niet opgehaald) |
| https://pages.nist.gov/OSCAL/about/blog | dun (alleen zoekresultaat, niet opgehaald) |
| https://csrc.nist.gov/Projects/open-security-controls-assessment-language/oscal-escape-room | dun (alleen zoekresultaat, niet opgehaald) |
| https://csrc.nist.gov/presentations/2026/continuous-assurance-with-oscal | dun (alleen zoekresultaat, niet opgehaald) |
| https://gaia-x.eu/?p=22767 | ok (doorverwijzing naar tech-x-hackathon-2025; opgehaald zoals hierboven) |
| Alleen zoekresultaat: https://gaia-x.eu/gaia-x-sets-practical-interoperability-in-motion-during-its-tech-x-athens-edition/ | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.dailysquib.co.uk/sci_tech/66918-gaia-x-advances-practical-interoperability-at-tech-x-athens.html | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.dutchitchannel.nl/news/753111/gaia-x-3.0-danube-maakt-soevereine-data-uitwisseling-operationeel | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.infoq.com/news/2025/11/eu-seal-framework-governance | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.blackberry.com/en/secure-communications/insights/blog/sovereignty-effective-assurance-levels-explainer | dun (alleen zoekresultaat; secundaire bron, van een leverancier) |
| Alleen zoekresultaat: https://www.opendesk.eu/en/blog/ckki-abschluss ; https://www.openproject.org/blog/hack-days-hackathon-2025/ | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.fokus.fraunhofer.de/ ; https://www.route-fifty.com/digital-government/2021/11/oscal-automates-fedramp-assessments/316485/ | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://techcommunity.microsoft.com/discussions/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation-challenge-for-virginia/4561704 | dun (duplicaat van opgehaalde post) |
| Alleen zoekresultaat: https://github.com/iamenibrahim/last-mile ; https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/LLNL/hackathon/programm | dun / niet opgehaald |
| Alleen zoekresultaat: https://github.com/richardlzluo/opensource-securitycon-2025-oscal-in-action | dun (alleen zoekresultaat) |
| Alleen zoekresultaat: https://www.gsa.gov/about-gsa/newsroom/news-releases/gsa-celebrates-major-fedramp-milestones-08112025 | dun (alleen zoekresultaat; geen hackathon) |
| Alleen zoekresultaat: https://www.enisa.europa.eu/news/sweden-sweeps-the-winning-title-of-the-european-cybersecurity-challenge | dun (alleen zoekresultaat; CTF, geen eisen) |

Opmerking bij het ophaallogboek: "blocked" is voor geen enkele URL in deze sessie vastgelegd; er is geen captcha of inlogmuur tegengekomen.

---

## Niet gevonden / open

- **Soevereiniteits-/eisenhackathons met gevonden winnaars:** Gaia-X Hackathons #6, #7, #8, #9 (zie secties 1–4); DINUM HackDays 2025 (sectie 5); Microsoft & CCI Virginia-challenge (sectie 6).
- **Gaia-X #6-teamnamen:** het rapport geeft sessie en prijs, maar geen teamnamen voor de 1e–3e plaats.
- **Gaia-X #7-beoordelingscriteria:** vermeld in de samenvatting van het rapport; scores per team niet gepubliceerd.
- **Gaia-X #8 (2025) — evenementdatum, locatie en teamnamen voor de 1e–3e plaats:** niet gevonden; de slides geven alleen titels.
- **Gaia-X #9 (2026) — beoordelingscriteria en teamnamen voor de 2e/3e plaats naast de auteurs van de slides:** niet in de opgehaalde tekst; de locatie Athene komt alleen uit een zoekfragment.
- **Volledige winnaarslijst van het Gaia-X-persbericht uit 2024:** alleen de 1e plaats (Team G.R.E.A.T.) is in de opgehaalde tekst genoemd.
- **ZenDiS / openDesk-hackathon of challenge met winnaars:** niet gevonden; alleen de ZenDiS × DINUM 100-Day Challenges (gedeeltelijk, uit zoekfragmenten).
- **Digitale-soevereiniteitshackathon van Schleswig-Holstein:** niet gevonden. Coding.Waterkant 2026 en de Baltic Sea Region Hackathon 2026 zijn gevonden; winnaars en inhoud over soevereiniteit/compliance niet geverifieerd.
- **BSI-evenementen, Sovereign Tech Agency-challenges:** niet in diepte gezocht; in de eerste zoekopdrachten niet gevonden.
- **Frankrijk, DINUM "cloud de confiance" / SecNumCloud-gerelateerde challenge:** niet gevonden. HackDays 2025 (DINUM) is gevonden; geen inhoud over cloud de confiance in de opgehaalde bronnen.
- **EU-Commissiehackathon over het Cloud Sovereignty Framework of CADA:** niet gevonden. Het kader van de Commissie is gedocumenteerd (sectie 8), maar er is geen evenement aan gekoppeld.
- **ENISA-challenge over eisen voor cyberbeveiliging:** niet gevonden. De ENISA-resultaten betroffen alleen de European Cybersecurity Challenge / International Cybersecurity Challenge (capture-the-flag-wedstrijden); ECSC 2026: Zweden winnaar, Finland tweede, Oostenrijk derde (zoekfragment).
- **NIST OSCAL-hackathon met winnaars:** niet gevonden. Plugfest (technische hackathon op uitnodiging, DC, volgens NIST-blogfragment) en Escape Room (april 2026): geen resultaten gepubliceerd.
- **FedRAMP-/GSA-compliance-automatiseringschallenge met winnaars:** niet gevonden. FedRAMP 20x bestaat (programma, geen challenge). De AI/ML-challenge van GSA (2020, EULA) heeft geen betrekking op complianceeisen. Knox Systems won in 2026 een SC Award "Best Compliance Solution" (vakprijs, geen challenge).
- **Noords / Baltisch GovTech-hackathon over cloud-exit of soevereiniteit (2022–2026):** niet gevonden. Estland "Digital Nation Hackathon 2025" en de Ukraine–Estland AI GovTech-hackathon (juni 2025) zijn gevonden in zoekresultaten; geen thema over cloud-exit (niet in detail opgehaald).
- **NIS2-eisentool-hackathon:** niet gevonden. De zoekopdracht leverde leverancierspagina's en een CISPA-hackathon (team SeeWeedZ, Zweden) en een hackathon op de ITWeb Security Summit 2026 (Team Doria) op; geen van beide is NIS2-specifiek.
- **ISO 27001-controlemapping-hackathon:** niet gevonden. Verwante niet-hackathonitems: CSA CCM v4.1 naar ISO 27001-mapping; Secure Controls Framework ISO 27001:2022-mapping (zoekfragmenten).
- **DORA- en AVG (GDPR)-eisentool-hackathons:** niet in diepte gezocht; in de eerste zoekopdrachten niet gevonden.
- **Open-sourcetools uit zulke evenementen die eisen of controls op risiconiveau selecteren:** niet gevonden. De Microsoft & CCI-repository "Regulator" selecteert controls op basis van baseline (volledig of BOD 25-01 verplicht) en vermeldt geen prijsresultaat (sectie 6).
- **Beoordelingscriteria voor Gaia-X #6 en #9:** niet gepubliceerd in de opgehaalde tekst.
- **Vervolg van het SEAL-kader van de Commissie in een evenement:** niet gevonden.
- **Opgehaald maar niet in detail geanalyseerd:** https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ (pagina Baltic Sea Region Hackathon 2026).
