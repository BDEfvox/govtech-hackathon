# SEAL in tenders and market delivery (EU Cloud Sovereignty Framework v1.2.1), status December 2026

Method note: all facts below come from WebFetch summaries of the cited pages (a small model summarised each page, so quotes are the summariser's rendering; verify load-bearing numbers against the original). "Found in source" = stated in the cited page. "Inference" = mine. About 20 tool calls; coverage of other buyers and provider claims is thin (see Gaps).

## 1. The Commission's own tender (DG DIGIT, Cloud III DPS, EUR 180M)

### Takeaway
The competition ran under Cloud III DPS (ref. EC-DIGIT/2025/DPS-RP/0049) and used SEAL as a pass/fail gate with a minimum of SEAL-2, then used the Sovereignty Score to rank. Four contracts went to Scaleway, STACKIT (Schwarz Digits), a Post Telecom-led group and a Proximus-led group. SEAL levels were published only per provider, not per SOV objective or per workload.

### Cited Findings
- Launch 10 Oct 2025: up to EUR 180M over 6 years, up to four providers already in the Cloud III DPS, eight objectives, "each objective has a minimum assurance level". The page names no SEAL levels, lots or weights. — [Commission, 10 Oct 2025](https://commission.europa.eu/news-and-media/news/commission-moves-forward-cloud-sovereignty-eur-180-million-tender-2025-10-10_en)
- Framework document: the overall SEAL is the lowest SEAL across all objectives. The contracting authority sets the minimum. "For this competition, that minimum was SEAL-2." No per-objective minimum is set in the text. A criterion where every response grants SEAL-4 does not affect the SEAL. — [Framework document](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Same document: "It is important to emphasize the prevalence of the SEAL criterion over the Sovereignty Score." SEAL is used first as a threshold; the Score then compares the offers that meet it. Score is a weighted consolidation of eight objective scores. Weights are in a matrix (p. 7) / calculator, numeric values not retrieved. Authorities can adapt the answer scores. — [Framework document](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Same document: SEAL evaluation should focus on critical aspects and at least cover compute, storage, network, security, IAM and critical PaaS services. 43 questions (9 about contractors/sub-contractors, 19 apply to every technical dimension). Lessons learnt: relying on self-declaration takes considerable effort; standardised questions and evidence would reduce it. Assessment uses bidder answers, supporting documents and public information. — [Framework document](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- SEAL definitions: 0 No Sovereignty; 1 Jurisdictional (EU law applies "with limited practical enforceability"); 2 Data Sovereignty (material dependencies, indirect non-EU control); 3 Technological Sovereignty (EU "meaningful but not full influence", non-EU only marginal control); 4 Full Digital Sovereignty ("complete EU control", no critical non-EU dependencies). — [Framework document](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Award announced 17 Apr 2026: four contracts, "SEAL-2 was the minimum needed to be eligible". Per-provider levels: Post Telecom-led (with OVHcloud, Clever Cloud) SEAL-3; STACKIT SEAL-3; Scaleway SEAL-3; Proximus-led (S3NS, Clarence, Mistral) SEAL-2. Sovereignty was "an important factor" alongside technical quality, managed PaaS, developer experience, security. No numeric weights published there. — [Commission, 17 Apr 2026 (da page, English text)](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_da)
- Winners as reported by trade press, 20 Apr 2026: Post Telecom with CleverCloud and OVHcloud; STACKIT; Scaleway; Proximus with S3NS (Thales/Google Cloud JV), Clarence, Mistral. Commission argued non-EU technology can meet the minimum "operated within a strict and appropriate framework". Next step: apply criteria to its own digital services and publish an updated framework. — [Help Net Security](https://www.helpnetsecurity.com/2026/04/20/eu-sovereign-cloud-tender-180-million-eu/); [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)
- Official procurement record (Publications Office): "Multiple Sourcing of EU Sovereign IaaS/PaaS Cloud Services", award criteria Quality 70% / Price 30%; EUR 180M is the total consumption ceiling over four contracts; listed contractors Scaleway SAS, Proximus, Clever Cloud SAS, Post Telecom SA, Schwarz Digits Cloud GmbH & Co. KG; award date shown as 17/06/2026; minimum SEAL not on the page. — [OP procurement record](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e)
- Commission explainer 1 Jun 2026 (SEAL-2 = data sovereignty, SEAL-3 = technological autonomy, SEAL-4 = full sovereignty; Score based on 48 criteria in eight categories, no weights stated; contract awarded April 2026). — [Commission explainer](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)

### Inferences
- The Sovereignty Score weight inside the 70% quality part is unknown; the sovereignty effect on the award was probably the SEAL gate plus part of quality. Inference.
- No evidence in found sources that SEAL minima were differentiated by workload type; the single minimum SEAL-2 applied to the whole DPS competition. Inference from the framework text.
- Real market observation: with SEAL-2 as the gate, 3 of 4 winners reported SEAL-3 and none SEAL-4. Inference from the press release.

### Gaps
- Per-objective minimum levels in the tender documents, workload types, lots, numeric Sovereignty Score weights, and the contribution of the Score to the 70/30 split: not found (tender documents not retrieved).
- Discrepancies: award date 17 Apr 2026 (press) vs 17 Jun 2026 (OP record); OP lists Clever Cloud and Schwarz Digits as contractors, press lists OVHcloud as partner and STACKIT; SEAL-3 is labelled "technological autonomy/sovereignty" in one source and "digital resilience" in the press release/ITPro. Not reconciled.

## 2. Other contracting authorities that name SEAL or the framework

### Takeaway
Beyond DIGIT I found no other published tender that names a SEAL level. Dutch Rijk uses the framework as policy input and a reference point (NDS Cloud ambition, cloud policy footnote), not as a tender requirement I could verify.

### Cited Findings
- Rijksoverheid / CIO Rijk (BZK), "Verkenning Soevereine Cloud" by Gartner for Programma NDS Cloud, v1.0, 30 Apr 2026: NDS ambition "een minimaal soevereiniteitsniveau van SEAL-4 volgens het EU Cloud Sovereignty Framework". Scope: data up to Departementaal Vertrouwelijk (DV). A targeted tender can follow once a scenario is chosen (no dates). Footnote 26: the framework has no formal status for individual countries. — [Tweede Kamer 2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381); same report cited via [officielebekendmakingen blg-1263101](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf)
- Same report, Table 5: ambition SEAL-4 for SOV-1 to SOV-4 and SOV-7; "SEAL-4*" (full independence unrealistic short/medium term) for SOV-5 supply chain and SOV-6 technology; SOV-8 has no SEAL (existing MVI criteria apply). — [Tweede Kamer 2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- "Herziening rijksbreed cloudbeleid 2026", 3 Jul 2026, final: framework mentioned once (footnote 11) as guidance for supplier selection; no SEAL levels; risk linked to application classification via BIV or TBB. — [Tweede Kamer 2026D35295](https://www.tweedekamer.nl/downloads/document?id=2026D35295)
- DICTU "Toetsingsinstrument Soevereiniteit Clouddiensten" v1.0.1, Jan 2026: for tender/selection use, five dimensions (Legal, Data & AI, Technology, Operational, People) with own 1-5 scales; references the EC framework and EuroStack, notes SEALs as "minimum access requirement" in the EC approach but does not adopt SEALs. — [DICTU](https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf)
- VNG "Handreiking cloud voor gemeenten" (July 2026): no SEAL or EC framework mention; uses its own S1-S4 sovereignty levels per GEMMA domain. — [VNG PDF](https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf); announcement [VNG news](https://vng.nl/nieuws/nieuwe-handreiking-helpt-bij-inkoop-clouddiensten) (not fetched)
- Search results listed several TenderNed publications and a second OP procurement record (6b6861da...) but I did not open them, so no tender naming SEAL is confirmed. — [TenderNed search hits](https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/407541/documenten/13538669/content)

### Inferences
- Dutch policy is converging on the EC framework as a vocabulary while building national scales (DICTU, VNG S1-S4); a formula mapping to SEAL would be a new bridge, not an existing standard. Inference.

### Gaps
- Other member states, provinces, water boards, municipalities, Logius, DACC, Amsterdam, SVB ATLAS: no SEAL-naming tender or policy found. TED/TenderNed not systematically searched (no search tooling for them). Unopened TenderNed hits remain to be checked. Second Tweede Kamer docs (2026D34382, 2026D34383, blg-1263102, blg-1264434) were not opened.

## 3. Dutch links between criticality / data class and SEAL

### Takeaway
No public Dutch source found that maps criticality or data class to a SEAL level. Every document checked keeps the two separate.

### Cited Findings
- Gartner/NDS report: mentions "meest kritieke overheidstaken" and scope up to DV but does not tie either to a SEAL; sets SEAL-4 as blanket ambition. — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- Rijksbreed cloudbeleid 2026: BIV/TBB classification drives risk assessment, no SEAL. — [2026D35295](https://www.tweedekamer.nl/downloads/document?id=2026D35295)
- VNG handreiking: BIV sets minimum security level (BBN); sovereignty levels S1-S4 set per GEMMA domain; S2 covers highly confidential data (personal data, social domain); link to BIV only indirect. — [VNG PDF](https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf)
- DICTU instrument: no data classification or criticality tiers mapped. — [DICTU](https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf)
- EC framework: the authority chooses the minimum SEAL; no mapping to data class given. — [Framework](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)

### Inferences
- A deterministic impact-to-SEAL formula has no public Dutch precedent; the nearest analogues are VNG's S1-S4 per domain and Gartner's typology of providers. Inference.

### Gaps
- Logius, DACC, Amsterdam, SVB ATLAS: not found/not searched in depth. Final 20,000 characters of the Gartner report unread.

## 4. Providers at SEAL-2/3/4 and who assessed

### Takeaway
The only demonstrated, officially published levels are the Commission's own assessments in the Cloud III award (SEAL-3: Post Telecom group, STACKIT, Scaleway; SEAL-2: Proximus group). No SEAL-4 provider found. Others: only a Dutch Gartner indicative typology, explicitly not an assessment.

### Cited Findings
- Commission assessed bidders in the tender (see section 1); levels as above. — [Commission 17 Apr 2026](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_da)
- Gartner indicative typology (not an assessment; "actual SEAL levels must be set per provider"): hyperscalers with non-EU control and management SEAL 0-1 (Azure, AWS, GCP); non-EU control with EU management SEAL 1-2 (AWS European Sovereign Cloud, Oracle EU Sovereign Cloud); EU control and management with proprietary platform SEAL 2-3 (S3NS, Delos Cloud, KPN, Eurofiber); EU open-source based SEAL 3 or even 4 (OVHcloud, STACKIT, Cleura). — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- Commission says the Proximus group using S3NS reached the minimum SEAL-2 level (press: non-EU tech acceptable if operated under strict framework). — [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)
- AWS ESC: search returned AWS blogs on a "Sovereign Reference Framework" and compliance milestones (SOC 2, C5, ISO); no SEAL claim verified (not opened). — [AWS blog](https://aws.amazon.com/blogs/security/exploring-the-new-aws-european-sovereign-cloud-sovereign-reference-framework)

### Inferences
- The OVHcloud SEAL-3 status is via the Post Telecom consortium, not a standalone assessment. Inference.
- Who is not shown: IONOS, T-Systems, Bleu, Delos, Microsoft, Google were not found with any SEAL claim or assessment.

### Gaps
- IONOS, T-Systems, Bleu, Delos, Microsoft, Google, AWS ESC SEAL claims: not found. No SEAL-4 evidence. No independent third-party SEAL assessor found; the assessor is the contracting authority.

## 5. Criticism of the framework

### Takeaway
CISPE (Oct 2025) is the main documented critic: vague, weighted scoring, binary-sovereignty objection, possible bias to hyperscalers. Others (EuroStack, CCIA, academics) not retrieved.

### Cited Findings
- CISPE (38 providers): framework loosely drafted; criteria "so broad and weighted that they could allow a provider to tick enough boxes"; "you are either sovereign or you are not"; European providers may score lower than hyperscalers, possibly on purpose. — [The Register, 27 Oct 2025](https://theregister.com/2025/10/27/cispe_eu_sovereignty_framework/)
- CISPE via heise: "no 75 percent sovereign"; mixes unattainable goals (full EU control of every hardware component) with vague ones ("safeguards against changes in control"); compensation loophole via investments; proposes Gaia-X Level 3-based "Sovereign Cloud" label. — [heise](https://heise.de/-10925491)
- Framework itself acknowledges self-declaration burden. — [Framework](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Gartner/NDS: framework has no formal national status. — [2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381)
- ITPro piece on award reported no critical voices. — [ITPro](https://www.itpro.com/uk/cloud/cloud-computing/european-commission-awards-digital-sovereignty-contracts-backs-google-cloud-involvement)

### Inferences
- Because overall SEAL is a minimum across objectives, a single weak objective caps the level; CISPE's weighting critique applies to the Score, not the SEAL. Inference from framework text.

### Gaps
- EuroStack, CCIA, academic critiques, Dutch trade press (Computable, AG Connect, Tweakers): not found in searches.
