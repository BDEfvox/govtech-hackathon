# International hackathons and innovation challenges, 2022–2026: digital/cloud sovereignty and security/compliance requirements

Research date: 9 December 2026. Compiled by reader/summariser sub-agent. Scope: reports what sources say, attributed; no interpretation.

Scope of search: events 2022–2026 touching (a) digital or cloud sovereignty, including supplier assessment against sovereignty levels (EU Cloud Sovereignty Framework, SEAL), or (b) generating, selecting or checking security/compliance requirements (compliance-as-code, OSCAL, ISO 27001 mapping, NIS2, DORA, GDPR tooling).

Result in one line: a set of Gaia-X compliance-validation hackathons with published winners, one sovereignty hackathon (DINUM HackDays 2025) with published winners, one 2026 OSCAL-related challenge with a published winner that is not the OSCAL entry, and a Commission sovereignty-assessment framework that is not an event. Most other candidates were not found.

---

## 1. Gaia-X Hackathon #6 (Tech-X, 3–4 May 2023)

- **Organiser:** Gaia-X (AISBL), Gaia-X Lab; report author Cristina Pauna, Program Manager for the Open Source Community.
- **Country:** not stated in the fetched report (on-site, collocated with Tech-X conference).
- **Date:** 3–4 May 2023 (report cover).
- **Theme (per report):** "hands-on coding event ... focused on real-life end-to-end scenarios which leverage the Gaia-X Open-Source Software and the Trust Framework." Trust Framework 22.10 made available before the event; a signing wizard and a notarization service for the registration number used by the Compliance service were added.
- **First time with prizes:** "This hackathon was the first time we had a competition around it, awarding prizes in cash to the winning teams." (report, p.2)
- **Sessions (report headings):** Conditional Trust – ODRL; Data Product Passport with European Manufacturing & Gaia-X standards; Decentralized Compliance Service Hacking; DID as a Service – Hands On; Gaia-X compliant Trust and IAM framework; Implementing Verifiable Credentials in a real live use case; Self description generation via infrastructure discoverability features.
- **Winners (as stated in report):**
  - **1st:** "Implementing Verifiable Credentials in a real live use case" — team demonstrated creating participant Self-Descriptions, joining a data ecosystem, publishing and discovering a service in a catalogue, and access denial with wrong credentials. Team contact given in report; team name not stated in fetched text.
  - **2nd:** "Self description generation via infrastructure discoverability features" — extended scripts to generate Self-Descriptions for OpenStack and Kubernetes; an Apache Airflow pipeline generated SDs and called the Gaia-X compliance service. Report links code at SovereignCloudStack/gx-self-description-generator.
  - **3rd:** "Data Product Passport with European Manufacturing & Gaia-X standards" — seven companies; carbon footprint calculation via Gaia-X compliant Verifiable Presentations; team reported as TNO-led (code at TSG gitlab, per report).
- **Jury criteria:** not stated in fetched text ("fulfilling as much as possible of the criteria" — criteria not listed).
- **Follow-up reported:** report lists ~40 companies/institutions, ~170 Self-Descriptions created; feedback survey (>80% would attend again).
- **Sources:** https://gaia-x.eu/wp-content/uploads/2023/05/Hackathon6_Report.pdf (ok)

## 2. Gaia-X Hackathon #7 / Tech-X Conference & Hackathon 2024 (Luxembourg)

- **Organiser:** Gaia-X, in partnership with Gaia-X Hub Luxembourg (Luxinnovation).
- **Country:** Luxembourg.
- **Date:** 23–24 May 2024 (report); press release dated 24 May 2024.
- **Theme:** Press release (fetched) says the event explored the Gaia-X ecosystem; quote from Gaia-X CTO Pierre Gronlier: "By leveraging the Gaia-X Trust Framework and fostering open-source solutions, we have made significant strides in enhancing user experience and compliance validation." Report: teams used the Gaia-X Trust Framework and the Gaia-X Digital Clearing House components. A search snippet describes the focus as compliance; not confirmed by fetched text beyond the quote above.
- **Judging criteria (report):** "prizes to the top three teams based on their impact on the community, the adoption of Gaia-X, and the quality of their presentations."
- **Tracks (report):**
  - Advancing the LinkML-based CI infrastructure of WG Service Characteristics — **3rd prize**. Team extended LinkML repository for enum fields; merged LinkML tool output with custom SHACL files "to describe constraints that they were not able to express using LinkML directly."
  - From data sharing initiative to data space — onboarding API that creates a participant's DID, keypair, Legal Registration Number and T&Cs; DID/credential storage server.
  - Signing Credentials using vault instead of transferring private keys — RegistrationNumber Notary modified to sign via env vars, HashiCorp Vault or Azure Vault. (no prize stated in fetched text)
  - Cloud federation with Gaia-X for SME CSPs based on K8s and Liqo — **1st prize** (press release: "Team G.R.E.A.T."). Two CSPs share services in a catalogue and create contracts; ISO 27001 certification emitted as a VC by a Conformity Assessment Body or accredited notary; SHACL files checked the certification VC and contracts "conforming to the format they were expecting"; Gaia-X Terms & Conditions model extended with specific clauses.
  - Gaia-X LLM Integration for Enhanced Experience — **2nd prize**. Natural-language search over datasets; chatbot over CSV data. Report notes Credentials Events Service data quality "very poor"; most credentials no longer valid.
  - OpenID-Wallet-Plugfest — "not led on-site ... No more information is available."
- **Jury:** not named in fetched text.
- **Follow-up:** report says the event "has once again demonstrated the potential of collaborative innovation" (conclusion). No later follow-up found.
- **Sources:** https://gaia-x.eu/wp-content/uploads/2024/05/Hackathon_Report.pdf (ok); https://gaia-x.eu/gaia-x-revolutionizes-compliance-at-the-tech-x-conference-hackathon-in-luxembourg/ (ok)

## 3. Gaia-X Tech-X Hackathon #8 (2025)

- **Organiser:** Gaia-X AISBL (hackathon leads listed on Gaia-X page; award slides presented by Christoph F. Strnadl, CTO Gaia-X AISBL).
- **Country / exact date:** not stated in fetched sources. Award-slide file uploaded May 2025; slides carry #MarketX25 #TechX25 tags.
- **Prizes (Gaia-X hackathon page):** 1st €5,000; 2nd €3,000; 3rd €1,500.
- **Participation conditions (award slides):** must concern the Gaia-X ecosystem; "should use Gaia-Compliance Document 24.11 (v2, Loire) and GXDCH for compliance validation"; most implementation done during the hackathon.
- **Evaluation scheme (award slides):** four criteria groups, 1–5 points per criterion per judge:
  - Creativity: novelty, uniqueness, technical complexity
  - Value & Impact: business value, real-world problem, social impact, usefulness
  - Functionality: implementation, usability, execution
  - Community Impact & Presentation: community impact, communication, handling of questions
- **Judges (award slides, roles):** Daniel Sáez (ITI, Gaia-X Hub Spain); Stefan Dumss (Posedio, Gaia-X Evangelist); Giuditta del Buono (Gaia-X AISBL, Technical Product Manager); Pierre Gronlier (Gaia-X AISBL, Chief Innovation Officer).
- **Winners (titles only on slides; team names not stated):**
  - **1st:** ODRL Evaluation Library (hack-list team lead: Tom Last)
  - **2nd:** Extending the Gaia-X Digital Clearing House: Automated RDF & SHACL Driven Certification for Marketplace Access (hack-list team: TNO, leads Giulia Biagioni, Alex Montoya Franco, Ioannis Tolios, Inés Martínez)
  - **3rd:** Data Space Onboarding with Gaia-X Credentials (hack-list team lead: Stefan Wiedemann)
- **Other hacks listed (no ranking):** Gaia-X Ontology Bridge (pySHACL, RDFLib, JSON-LD, GXDCH CLI); Gaia-X Federated Metadata Repository; Semantic Catalogue for Loire release (XFSC Federated Catalogue); Gaia-Sense GenAI assistant for Gaia-X.
- **Sources:** https://gaia-x.eu/wp-content/uploads/2025/05/Hackathon-2025_Award-Ceremony.pdf (ok); https://gaia-x.eu/tech-x-hackathon-2025/ (ok)

## 4. Gaia-X Tech-X & Hackathon #9 (Athens, 28–29 May 2026)

- **Organiser:** Gaia-X, with Gaia-X Hub Greece (operated by Laboratory for Manufacturing Systems & Automation, LMS, University of Patras).
- **Country:** Greece. Venue "ZEUS Wyndham Grand" per search result snippet (not fetched).
- **Dates:** Hackathon #9: 28–29 May 2026 (Gaia-X agenda); winners announced 29 May (search snippet).
- **Prizes (search snippet and Gaia-X agenda context):** €5,000 / €3,000 / €1,500. A Dutch trade article (search snippet only) gives a total pot of €9,500.
- **Winners (Gaia-X winner slide PDFs, uploaded June 2026, fetched):**
  - **1st — "Agentic automation of Trust Exchange in Gaia-X framework"**, Team AItitos (Inés Martínez, Giulia Biagioni, Ioannis Tolios, Ivo van Dijck). Slides describe a neuro-symbolic workflow with LLM agents and semantic (knowledge-graph) reasoning over the Gaia-X ontology; prototype features: "Verification of the service compatibility" and "Provider's trust check"; SHACL shapes to represent constraints of service characteristics. Stated limitations: "TRL 4"; "Only PaaS and SaaS are demonstrated." Stated next steps include signed Verifiable Credentials for service-compatibility of characteristics.
  - **2nd — "Selective Disclosure, Cross-Jurisdiction ..." (hack-list #7: "Selective-Disclosure, Cross-Jurisdiction Identity Credentials for Gaia-X")**. Slides: a Gaia-X compliance extension proving a business is registered with its country's tax authority "without revealing which company you are", using SD-JWT-VC; "Built as a proper Gaia-X Danube extension"; "Plug & Play Jurisdiction"; includes live demo. Team names not stated on slide.
  - **3rd — "Policy and Credential-Aware A2A Skill Invocation on Gaia-X Danube"** (hack-list #2). Slides by Yushi Yamada, Yudai Tanabe, Cheanfei Shee, Nagare Kameno: "An end-to-end demonstrator integrating A2A with the Gaia-X Trust Framework."
- **Hack list (no ranking):** The ODRL Policy Hub; Agentic Automation of Trust Exchange (1st); Human Capability Layer for Federated Data Spaces; Pythia: Ask Your Dataspace; Forecast-Driven Multi-Site AI Training for Sustainable Cloud Architectures; Selective-Disclosure, Cross-Jurisdiction Identity Credentials (2nd); Policy- and Credential-Aware A2A Skill Invocation (3rd).
- **Jury criteria:** not found in fetched sources.
- **Sources:** https://gaia-x.eu/tech-x-2026-agenda/ (ok); https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_1st-place.pdf (ok); https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_2nd-place.pdf (ok); https://gaia-x.eu/wp-content/uploads/2026/06/Hackathon_winner_3rd-place.pdf (ok)

## 5. HackDays 2025 (Paris, DINUM) — sovereignty theme

- **Organiser:** DINUM (Direction interministérielle du numérique), French government digital directorate; focus product: LaSuite (open-source public-sector tools).
- **Country:** France (Paris, École normale supérieure Jourdan campus).
- **Date:** 2–4 June 2025 (search snippet; OpenProject post says "three days").
- **Theme (OpenProject post):** "collaborate on open source projects, notably DINUM's own suite of applications for the public sector in France, called LaSuite. The event also aimed at strengthening European digital sovereignty by exploring the potential for cross-border collaboration."
- **Scale:** over 300 participants from 17 countries; 53 teams (OpenProject post).
- **Process:** 3-minute private pitch to juries in round one; top 10 invited to a 5-minute public pitch.
- **Jury (named in OpenProject post):** Stéphanie Schaer (DINUM director); Markus Richter (State Secretary, Federal Ministry for Digital and State Modernization, Germany); Boris Van Hoytema (Quartermaster, Open Source Program Office, Ministry of the Interior, Netherlands); Jean-Baptiste Kempf (founder, VLC); Valérie Dagand (managing director, Numeum).
- **Winners (OpenProject post):**
  - **1st:** Visio Room Connector — made LaSuite's Meet work with real-world video conference rooms (SIP interoperability).
  - **2nd:** Hacking Borders – Integration Docs with OpenProject (OpenProject team: Wieland Lindenthal, Dominic Bräunlein, Bruno Pagno, Eric Schubert, Parimal Satyal) — two-way integration between Docs (BlockNote editor) and OpenProject, SSO via OpenID Connect; a basic LLM layer converting text to a predefined format.
  - **3rd:** Math & chart integration into Docs — LaTeX write/display in Docs.
  - **Public vote:** Panographix — interactive databases and charts in Docs using Grist.
- **Requirement selection / compliance checking:** none of the fetched winner descriptions involve selecting or checking security or compliance requirements.
- **Follow-up (OpenProject):** "We are currently exploring ways to integrate BlockNote more generically with OpenProject." Docs also joined the openDesk ecosystem (ZenDiS).
- **Sources:** https://www.openproject.org/blog/hacking-borders-our-participation-in-hack-days-2025/ (ok); https://github.com/lterm/hackdays2025 (search result only; not fetched — thin)

## 6. Microsoft and CCI Innovation Challenge for Virginia (21–25 September 2026) — SCuBA / OSCAL track

- **Organisers:** Microsoft with Commonwealth Cyber Initiative (CCI, Virginia Tech / George Mason University ecosystem).
- **Country:** USA (Virginia).
- **Date:** Sep. 21–25, 2026 (CCI event page); Microsoft announcement forum post dated 2 Oct 2026 (search result).
- **Theme / challenge options:** three challenges — Disaster assistance navigator; **SCuBA Security Application: "OSCAL-based representation of SCuBA security baseline content and / or assessment results"**; Policy and Public Sentiment Analyst.
- **Judging criteria (Microsoft post):** Performance; Innovation; Economic value and societal impact; Feasibility.
- **Prize:** single $10,000 prize.
- **Winner:** Last Mile (GitHub: iamenibrahim/last-mile) — disaster recovery resource finder; students Iamen R Ibrahim and Caleb Zerihun (George Mason University). This is not the SCuBA/OSCAL track.
- **Other entries named as examples in Microsoft post:** ScubeSec; CoORDINATE; PolicyLens; PolicyTrace; ReliefRN. Microsoft post says "more than a dozen very strong entries."
- **SCuBA/OSCAL entry found:** GitHub repo "Regulator" (desaimann37/Microsoft_CCI_Hackathon) describes itself as built for this challenge: it "Turns CISA SCuBA guidance and ScubaGear assessment results into validated NIST OSCAL evidence." Its profile step selects "the full baseline, or only BOD 25-01 mandatory policies." Repo does not state a prize result. "Regulator" does not appear in the Microsoft post's list of example repositories (0 matches on search of fetched page).
- **Sources:** https://techcommunity.microsoft.com/discussions/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation-challenge-for-virginia/4561704 (ok); https://cyberinitiative.org/events-programs/2026/microsoft-and-CCI-hackathon.html (ok); https://github.com/desaimann37/Microsoft_CCI_Hackathon (ok)

## 7. ZenDiS × DINUM "100-Day Challenges" (Franco-German, 2024) — digital autonomy

- **Organisers:** ZenDiS (Germany) and DINUM (France); MoU signed February 2024 by Markus Richter (Germany's Federal CIO) and Stéphanie Schaer (DINUM) (search snippet).
- **Country:** Germany / France (Netherlands joined a trilateral MoU at the final event).
- **Date:** cycles June–December 2024; final event December 2024 at GovTech Campus Berlin (search snippets).
- **Format:** each cycle sets goals; about three months later teams present results; each product team invests about 100 man-days (search snippet).
- **Result (search snippet only):** "The three challenge teams presented solutions that directly address key challenges of digital autonomy." Team names, solutions and jury criteria not found.
- **Status:** partial; sourced from search snippets only; no fetch of ZenDiS or DINUM pages succeeded in this session.
- **Sources:** https://www.opendesk.eu/en/blog/strategic-partnerships-for-digital-autonomy (search result only — thin); https://fosdem.org/2026/schedule/event/100-day-challenges_advancing_european_sovereign_it_together (search result only — thin)

## 8. Reference (not an event): European Commission Cloud Sovereignty Framework and SEAL levels

Included because it is the framework named in scope (a). It is not a hackathon or challenge.

- **Owner:** European Commission, DG Digital Services. Introduced in Cloud III DPS tender for EU institutions (search snippet: first presented October 2025).
- **Procurement outcome:** April 2026, EUR 180 million contract for sovereign cloud for EU institutions, bodies, offices and agencies, awarded to four providers (Commission explainer, 1 June 2026).
- **Structure (explainer):** two scores — SEAL calculation "designed to assess whether providers meet defined thresholds of sovereignty and resilience"; and an overall sovereignty score from 48 criteria in eight categories (strategic; legal and jurisdictional; data and AI; operational; supply chain; technological; security and compliance; environmental sustainability).
- **SEAL levels (Commission framework document, verbatim descriptions):**
  - SEAL-0 "No Sovereignty: Service, technology or operations under exclusive control of non-EU third parties, governed entirely by non-EU jurisdictions."
  - SEAL-1 "Jurisdictional Sovereignty: EU law formally applies with limited practical enforceability; ..."
  - SEAL-2 "Data Sovereignty: EU jurisdictions apply, with material dependencies remain; service, technology or operations under indirect control of non-EU third parties."
  - SEAL-3 "Technological Sovereignty: EU jurisdictions apply, EU actors exercising meaningful but not full influence; ... marginal control of non-EU third parties."
  - SEAL-4 "Full Digital Sovereignty: Technology and operations under complete EU control, subject only to EU jurisdiction, with no critical non-EU dependencies."
- **Rules (framework document):** "The overall SEAL level is the lowest SEAL level achieved in any of the objectives." The Contracting Authority decides the minimum SEAL required; the sovereignty score is "used to compare the offers that have reached the minimum required SEAL." SEAL-2 was the minimum set for that competition.
- **Scoring:** answers each carry a score that "can be adapted by contracting authorities"; values "take into account the return of experience of the tender."
- **Critique (search snippet, secondary source):** one analysis argues the model focuses more on the quantitative score than on the qualitative, making individual assurance levels hard to differentiate. Not verified.
- **Hackathon linked to SEAL:** not found.
- **Sources:** https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en (ok); https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en (ok, framework document); https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en (search result only — thin)

## 9. Schleswig-Holstein-linked events (2026): Coding.Waterkant and Baltic Sea Region Hackathon

- **Coding.Waterkant 2026 (Kiel):** festival and camp, 6–10 July 2026 (camp), at former MFG5 site, Kiel-Holtenau. State government report: 83 participants (event listing said 80). Open source one of central themes; topics included AI, open source, cloud infrastructure, green coding. Format: "open innovation lab"; participants could bring or join projects. No winners or jury criteria found. Described by the state as not a classic hackathon. Earlier edition (2020) billed as hackathon for data scientists.
- **Baltic Sea Region Hackathon 2026 (#b_hack), Lübeck:** 2–5 July 2026; organised and funded by the state of Schleswig-Holstein with CBSS and TH Lübeck (search snippets). Topic per search snippet: "Cross-border innovation for a safer future." Winners, specific challenges and sovereignty/compliance content not verified (page fetched but not analysed in detail).
- **Schleswig-Holstein open-source funding (search snippet):** 17 projects selected October 2025 for digital sovereignty; December 2025 announcement: 31 open-source projects funded, about €6 million.
- **Sources:** https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/I/_startseite/Artikel2026/III/260709_coding_waterkant (search result only — thin); https://www.zbw.eu/de/ueber-uns/zbw-aktuell/meldung/coding-waterkant (search result only — thin); https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ (fetched, status ok; content not analysed in detail); https://cbss.org/?p=27917 (search result only — thin)

## 10. NIST OSCAL plugfest and OSCAL Escape Room (2025–2026)

- **Organisers:** NIST OSCAL team; OSCAL Foundation (plugfest).
- **OSCAL Plugfest (NIST blog, dated 11/19/2025, from search snippet):** Washington, DC. Morning session invitation-only; "a technical hackathon where experts test OSCAL tools and content in an interoperability workshop"; activity focus on the OSCAL Mapping Model.
- **OSCAL Virtual Escape Room (launched 16 April 2026, ISACA Future Tech DC 2026, George Mason University Arlington; hosts Dr. Michaela Iorga and Selena Xiao):** 30 minutes to repair corrupted OSCAL data after a simulated cyberattack; playable at pages.nist.gov/OSCALER.
- **Winners / results:** none found for either event.
- **Sources:** https://pages.nist.gov/OSCAL/about/blog (search result only — thin); https://csrc.nist.gov/Projects/open-security-controls-assessment-language/oscal-escape-room (search result only — thin); https://csrc.nist.gov/presentations/2026/continuous-assurance-with-oscal (search result only — thin)

---

## Sources

| URL | Fetch status |
|---|---|
| https://gaia-x.eu/wp-content/uploads/2023/05/Hackathon6_Report.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2024/05/Hackathon_Report.pdf | ok |
| https://gaia-x.eu/gaia-x-revolutionizes-compliance-at-the-tech-x-conference-hackathon-in-luxembourg/ | ok |
| https://gaia-x.eu/wp-content/uploads/2025/05/Hackathon-2025_Award-Ceremony.pdf | ok |
| https://gaia-x.eu/tech-x-hackathon-2025/ | ok |
| https://gaia-x.eu/tech-x-2026-agenda/ | ok (winner names shown only as "Winning Team") |
| https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_1st-place.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2026/06/hackathon_winner_2nd-place.pdf | ok |
| https://gaia-x.eu/wp-content/uploads/2026/06/Hackathon_winner_3rd-place.pdf | ok |
| https://www.openproject.org/blog/hacking-borders-our-participation-in-hack-days-2025/ | ok |
| https://techcommunity.microsoft.com/discussions/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation-challenge-for-virginia/4561704 | ok |
| https://cyberinitiative.org/events-programs/2026/microsoft-and-CCI-hackathon.html | ok |
| https://github.com/desaimann37/Microsoft_CCI_Hackathon | ok |
| https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en | ok |
| https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en | ok |
| https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ | ok (fetched; not analysed in detail) |
| https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/I/_startseite/Artikel2026/III/260709_coding_waterkant | thin (search result only, not fetched) |
| https://www.zbw.eu/de/ueber-uns/zbw-aktuell/meldung/coding-waterkant | thin (search result only, not fetched) |
| https://cbss.org/?p=27917 | thin (search result only, not fetched) |
| https://github.com/lterm/hackdays2025 | thin (search result only, not fetched) |
| https://www.opendesk.eu/en/blog/strategic-partnerships-for-digital-autonomy | thin (search result only, not fetched) |
| https://fosdem.org/2026/schedule/event/100-day-challenges_advancing_european_sovereign_it_together | thin (search result only, not fetched) |
| https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en | thin (search result only, not fetched) |
| https://pages.nist.gov/OSCAL/about/blog | thin (search result only, not fetched) |
| https://csrc.nist.gov/Projects/open-security-controls-assessment-language/oscal-escape-room | thin (search result only, not fetched) |
| https://csrc.nist.gov/presentations/2026/continuous-assurance-with-oscal | thin (search result only, not fetched) |
| https://gaia-x.eu/?p=22767 | ok (redirects to tech-x-hackathon-2025; fetched as above) |
| Search-only: https://gaia-x.eu/gaia-x-sets-practical-interoperability-in-motion-during-its-tech-x-athens-edition/ | thin (search result only) |
| Search-only: https://www.dailysquib.co.uk/sci_tech/66918-gaia-x-advances-practical-interoperability-at-tech-x-athens.html | thin (search result only) |
| Search-only: https://www.dutchitchannel.nl/news/753111/gaia-x-3.0-danube-maakt-soevereine-data-uitwisseling-operationeel | thin (search result only) |
| Search-only: https://www.infoq.com/news/2025/11/eu-seal-framework-governance | thin (search result only) |
| Search-only: https://www.blackberry.com/en/secure-communications/insights/blog/sovereignty-effective-assurance-levels-explainer | thin (search result only; secondary, vendor) |
| Search-only: https://www.opendesk.eu/en/blog/ckki-abschluss ; https://www.openproject.org/blog/hack-days-hackathon-2025/ | thin (search result only) |
| Search-only: https://www.fokus.fraunhofer.de/ ; https://www.route-fifty.com/digital-government/2021/11/oscal-automates-fedramp-assessments/316485/ | thin (search result only) |
| Search-only: https://techcommunity.microsoft.com/t5/azure/announcing-the-winner-of-the-microsoft-and-cci-innovation/m-p/4561704 | thin (duplicate of fetched post) |
| Search-only: https://github.com/iamenibrahim/last-mile ; https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/LLNL/hackathon/programm | thin / not fetched |
| Search-only: https://github.com/richardlzluo/opensource-securitycon-2025-oscal-in-action | thin (search result only) |
| Search-only: https://www.gsa.gov/about-gsa/newsroom/news-releases/gsa-celebrates-major-fedramp-milestones-08112025 | thin (search result only; not a hackathon) |
| Search-only: https://www.enisa.europa.eu/news/sweden-sweeps-the-winning-title-of-the-european-cybersecurity-challenge | thin (search result only; CTF, not requirements) |

Note on the fetch log: "blocked" was not recorded for any URL in this session; no captcha or login wall was encountered.

---

## Not found / open

- **Sovereignty/requirements hackathons with winners found:** Gaia-X Hackathons #6, #7, #8, #9 (see sections 1–4); DINUM HackDays 2025 (section 5); Microsoft & CCI Virginia challenge (section 6).
- **Gaia-X #6 team names:** report gives session/prize but not team names for 1st–3rd.
- **Gaia-X #7 jury criteria:** stated in report summary; per-team scores not published.
- **Gaia-X #8 (2025) event date, venue and team names for 1st–3rd:** not found; slides give titles only.
- **Gaia-X #9 (2026) jury criteria and team names for 2nd/3rd beyond slide authors:** not in fetched text; Athens venue from search snippet only.
- **Gaia-X 2024 press release full winners list:** only 1st (Team G.R.E.A.T.) named in fetched text.
- **ZenDiS / openDesk hackathon or challenge with winners:** not found; only ZenDiS × DINUM 100-Day Challenges (partial, search snippets).
- **Schleswig-Holstein digital sovereignty hackathon:** not found. Coding.Waterkant 2026 and Baltic Sea Region Hackathon 2026 found; winners and sovereignty/compliance content not verified.
- **BSI events, Sovereign Tech Agency challenges:** not searched in depth; not found in initial searches.
- **France DINUM "cloud de confiance" / SecNumCloud-related challenge:** not found. HackDays 2025 (DINUM) found; no cloud-de-confiance content in fetched sources.
- **EU Commission hackathon on Cloud Sovereignty Framework or CADA:** not found. The Commission framework is documented (section 8) but no event was linked.
- **ENISA challenge on cybersecurity requirements:** not found. ENISA results were European Cybersecurity Challenge / International Cybersecurity Challenge (capture-the-flag competitions) only; ECSC 2026 Sweden winner, Finland second, Austria third (search snippet).
- **NIST OSCAL hackathon with winners:** not found. Plugfest (invitation-only technical hackathon, DC, per NIST blog snippet) and Escape Room (April 2026): no results published.
- **FedRAMP / GSA compliance automation challenge with winners:** not found. FedRAMP 20x exists (program, not a challenge). GSA's AI/ML challenge (2020, EULA) is not compliance-requirements-related. Knox Systems won a 2026 SC Award "Best Compliance Solution" (trade award, not a challenge).
- **Nordic / Baltic GovTech hackathon on cloud exit or sovereignty (2022–2026):** not found. Estonia "Digital Nation Hackathon 2025" and Ukraine–Estonia AI GovTech hackathon (June 2025) found in search results, not cloud-exit themed (not fetched in detail).
- **NIS2 requirements-tool hackathon:** not found. Search returned vendor pages and a CISPA hackathon (team SeeWeedZ, Sweden) and ITWeb Security Summit 2026 hackathon (Team Doria), neither NIS2-specific.
- **ISO 27001 control-mapping hackathon:** not found. Related non-hackathon items: Cloud Security Alliance CCM v4.1 to ISO 27001 mapping; Secure Controls Framework ISO 27001:2022 mapping (search snippets).
- **DORA and GDPR requirement-tool hackathons:** not searched in depth; not found in initial searches.
- **Open-source tools from such events that select requirements or controls by risk level:** not found. The Microsoft & CCI "Regulator" repository selects controls by baseline (full or BOD 25-01 mandatory) and does not state a prize result (section 6).
- **Jury criteria for Gaia-X #6 and #9:** not published in fetched text.
- **Follow-up of the Commission's SEAL framework in an event:** not found.
- **Fetched but not analysed in detail:** https://cbss.org/event/b_hack-baltic-sea-region-hackathon-2026/ (Baltic Sea Region Hackathon 2026 page).
