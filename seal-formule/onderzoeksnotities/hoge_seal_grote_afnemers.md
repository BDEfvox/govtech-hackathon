# Large public buyers requiring high sovereignty (SEAL-3/SEAL-4 or equivalent), as of Dec 2026

Labels: "found in source" = in a page I fetched; "inference" = my reasoning. Several fetches were summarised by a fetch tool, so exact wording should be checked in the original before quoting.

## 1. EC Cloud III DPS: per-objective minima, lots, questionnaire, score weight

### Takeaway
The Commission set a single overall minimum (SEAL-2) and did not tie SEAL-3/4 to any workload class. The framework leaves the minimum SEAL and the list of critical services to the contracting authority. The Sovereignty Score only ranks bidders who already meet the minimum.

### Cited Findings
- Found in source. The Implementation Guidance has no version number and is described as the first iteration used for Cloud III. Overall SEAL = the lowest SEAL achieved in any objective. An objective where all answers give SEAL-4 has no effect on the result. The evaluator makes the final call. — [Cloud Sovereignty Framework Implementation Guidance](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en)
- Found in source. The contracting authority sets the minimum SEAL and may choose the critical services to assess. These should at least include compute, storage, network, security, IAM and critical PaaS. The guidance does not map SEAL levels to workloads or data. — same
- Found in source. 43 questions in total: 9 target the contractor and its sub-contractors (mainly strategic and legal), 19 apply to every technical dimension. The weights per SOV objective are in an image not reproduced in the text. Answer scores can be adapted by contracting authorities. — same
- Found in source. Authors plan to revise based on lessons learned, e.g. "relaxing SEAL-4" and standardising questions and evidence. — same (note: this suggests SEAL-4 was seen as too strict to achieve)
- Found in source. SOV weights as reported by a secondary source: Strategic 15%, Legal 10%, Data & AI 10%, Operational 15%, Supply chain 20%, Technology 15%, Security & Compliance 10%, Environmental 5%. The Commission page itself says 48 criteria in 8 categories and states no weights. Both a 43-question and a 48-criteria count appear, and I could not reconcile them. — [Securiti](https://securiti.ai/blog/eu-digital-sovereignty-policy-to-procurement/); [Commission explainer, 1 Jun 2026](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)
- Found in source. Bidders below the minimum on any objective are disqualified; only qualifying bidders are ranked by the weighted score. No assessed provider reached SEAL-4. — Securiti (same URL)
- Found in source. Award criteria on the Publications Office procurement page: Quality 70%, price 30%. No separate weight for sovereignty is shown, and no lots. Services must be multi-tenant IaaS/PaaS "located fully in the EU" with "proven sovereignty assurances". Awarded 17/06/2026 to five contractors per that page (Scaleway, Proximus, Clever Cloud, Post Telecom, Schwarz Digits), although the text says four contracts. EUR 180M, 6 years. — [op.europa.eu](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e)
- Found in source. Award news 17 Apr 2026: SEAL-3 for Post Telecom/OVH/Clever Cloud, STACKIT, Scaleway; SEAL-2 for Proximus-led group. — [Commission news](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en)

### Inferences
- Inference. Cloud III is a general-purpose framework with one floor (SEAL-2) and no "high-sensitivity lot". It gives no reason-for-level evidence for SEAL-3/4. A formula cannot cite Cloud III for "function X implies SEAL-3".
- Inference. Since SEAL = min over objectives, a formula should work per SOV objective (the 'weakest link' rule) and not as an average.

### Gaps
- Not found: the sovereignty points inside the 70% quality share. The portal page and the Commission pages state none. The tender specification and annexes (EU Funding & Tenders / TED) were not retrievable here.
- Not found: any per-objective minimum SEAL or workload-class lots in Cloud III.
- Not found: official Q&A text from the tender.

## 2. Dutch Rijk: Gartner NDS Cloud report, Tweede Kamer letter, Rijk rules

### Takeaway
The Gartner report sets the ambition at minimum SEAL-4 for the NDS Cloud but ties it to a platform (IaaS/PaaS, data up to Departementaal Vertrouwelijk), not to a use-case table. The report has no workload-to-SEAL mapping. Separate cloud rules of 3 July 2026 use qualitative triggers, not SEAL.

### Cited Findings
- Found in source. The report is "Verkenning Soevereine Cloud" v1.0, 30 Apr 2026, for BZK. Ambition is minimum SEAL-4, endorsed by the steering committee. SOV-1/2/3/4/7 target SEAL-4, SOV-5 and SOV-6 SEAL-4* (nuanced because of non-EU hardware dependence), SOV-8 uses existing MVI criteria. — [Gartner report, blg-1263101](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf)
- Found in source. Scope: IaaS/PaaS incl. Container-as-a-Service; SaaS out of scope for now; information up to and including Departementaal Vertrouwelijk; highly classified information (state secrets, "HGI") out of scope. Aim is to support all primary and operational processes tied to legal tasks, phased in. Principle 3d: the sovereign cloud is not meant to serve all needs. — same
- Found in source. Indicative SEAL by market type (section 5.2): non-EU hyperscalers SEAL 0-1; EU subsidiaries of non-EU providers (AWS European Sovereign Cloud, Oracle EU) SEAL 1-2; EU-controlled with proprietary software (S3NS, Delos, KPN/Eurofiber with VMware) SEAL 2-3; EU-controlled on open-source OpenStack (OVHcloud, STACKIT, Cleura) SEAL 3-4. — same
- Found in source. Scenario chapter (6.3, 6.4): Scenario A and B both aim at SEAL-4*; no workload-to-level assignment, no hybrid guidance in the part I could read (the fetch covered about 120k characters; scenarios C/D detail not seen). — same
- Found in source. Government letter: preferred direction is a cloud "as sovereign as possible", hosted in government data centres (ODCs) where feasible; Haven-compatible open-source container platform; proof of concept (Digilab); OBDO approved 11 Jun 2026; first applications possibly on a small-scale production environment end 2026; no tender timeline; delivery organisation form open. — [Kamerbrief kst-1263099](https://zoek.officielebekendmakingen.nl/kst-1263099.pdf)
- Found in source. Rijk cloud rules (3 Jul 2026): all Rijk organisations need a cloud strategy and exit plans for important services; "critical organisations" are discouraged from using non-EU/EEA-law providers for core tasks; e-mail and document management are a national interest and discouraged in public cloud; basisregistratie source data (BRP, Kadaster) "may not be managed in a public cloud" (only hard prohibition). Defence and the hoge colleges van staat are excluded. Existing services get four years. No SEAL levels used. — [rijksoverheid.nl](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid)

### Inferences
- Inference. Dutch triggers for "fully sovereign": (a) basisregistraties (legal-task source data), (b) core tasks of critical organisations, (c) e-mail/document management as national interest, (d) classified data up to DV on the NDS platform. These map naturally to SEAL-4 or high SEAL-3, but the sources do not say so explicitly.
- Inference. The Gartner market-type table gives a practical lookup: only EU-controlled OpenStack-type providers reach SEAL 3-4.

### Gaps
- Not found: the Tweede Kamer debate or committee response on the Gartner report; letters 2026D34379-83 and 2026D35294/5 were not read.
- Not found: a Rijk tender with a stated SEAL (SSC-ICT, Logius, ODC-Noord, DICTU). The letter gives no tender timeline.
- Not found: any Belastingdienst, UWV, SVB, Defensie or Politie specific SEAL requirement, or large-municipality requirement (VNG "Handreiking cloud voor gemeenten", July 2026, appeared in search but was not read).

## 3. Other large buyers

### Takeaway
Other buyers state triggers in terms of data type or function (health data, defence/classified, judicial communications), mostly with national certifications or no formal level, not SEAL.

### Cited Findings
- Found in source. Germany, Bundeswehr (BWI), 5 Jun 2025: pCloudBw with an air-gapped Google stack run by BWI in its own data centres with vetted staff; two separate instances, one for open data and one for VS-NfD; VS-Geheim a future goal; edge/deployable variants must work when disconnected from Germany. Rationale: avoid single-provider dependence, no outflow of data even to the US vendor. Note this is a US-vendor stack and reflects a control model (air gap, local operation) rather than EU-owned supply. — [bundeswehr.de](https://www.bundeswehr.de/de/meldungen/partnerschaft-bwi-google-bundeswehr-eigene-cloud-5952950)
- Found in source. Germany, procurement law: Vergabebeschleunigungsgesetz (in force 1 Jul 2026) lets digital sovereignty be a qualitative award criterion (§58 VgV) and an execution condition (§128 GWB). BSI published the C3A catalogue (April 2026) as an extension of C5 on self-determined usability. Bitkom recommends higher levels only for clearly defined security-critical areas. The article cites CSF v1.2.1. — [Cosinex, 6 Nov 2026](https://blog.cosinex.de/2026/11/06/digitale-souveraenitaet-oeffentliche-beschaffung/)
- Found in source. France, Health Data Hub: holds a copy of the main SNDS database (French national health data). Government aim: platform "secured, resilient, not subject to extra-EU legislation", read by the article as SecNumCloud; full SNDS copy on the new platform expected end 2026. The article cites no specific legal text. Other pages in search results report Scaleway chosen as host (not fetched). — [Next.ink](https://next.ink/223140/health-data-hub-le-gouvernement-promet-une-bascule-sur-secnumcloud-dici-fin-2026/)
- Found in source (secondary, motive not official). ICC moving from Microsoft Office to openDesk (ZenDiS), reported 31 Oct 2025, against the background of US sanctions on ICC officials; ICC declined to comment on motives. Function: office/collaboration/e-mail. — [The Register](https://www.theregister.com/2025/10/31/international_criminal_court_ditches_office/)

### Inferences
- Inference. Function-based triggers seen across buyers: defence and classified data; national health data; judicial/prosecutorial communications exposed to foreign sanctions; core registers. Impact trigger: a foreign-law-induced suspension or compelled access.

### Gaps
- Not found / not searched in depth: European Parliament, Council, ECB, EUIPO, eu-LISA, Europol, EIB, NATO/NCIA (a Google Distributed Cloud for NATO item appeared in results but was not read), Deutsche Verwaltungscloud, ZenDiS beyond ICC, Schleswig-Holstein details, Denmark, Austria, DINUM. No found SEAL-based requirement from any of them.

## 4. Mappings from criticality or data class to level

### Takeaway
The only published criticality-to-level logic I found is the proposed Cloud and AI Development Act (CADA), which uses its own four Union Assurance Levels, and law-firm commentary on it. No Gartner/Forrester/CISPE/Gaia-X/CIGREF/ENISA mapping to SEAL was found.

### Cited Findings
- Found in source. CADA, proposed 3 Jun 2026 (COM(2026) 502): Level 1 = EU establishment, EU data residency incl. metadata/telemetry, subcontractor transparency (self-assessment); Level 2 = adds EU infrastructure and personnel, EU-only support, SBOM, no use of data to train third-country AI, third-country-controlled providers may qualify if insulated; Level 3 = adds no third-country control over provider/subcontractors, EU-citizen personnel; Level 4 = adds "high" certification and proof that no third country has effective control over development/maintenance of software components. Levels 2-4 need independent audit. — [activeMind.legal guide](https://www.activemind.legal/guides/cada/)
- Found in source. Art. 29-30: public bodies must procure at least Level 1; for public-order activities in NIS2 annex sectors and areas such as internal security, defence, justice and law enforcement, only Level 2, 3 or 4 are allowed; Member States/Union bodies determine this by risk assessment. — same
- Found in source. Another summary: Level 4 for "mission-critical and highly sensitive activities", defence and national security possibly Level 4 after risk assessment. — [Hogan Lovells (hlc.com)](https://www.hlc.com/en/publications/the-eus-cloud-and-ai-development-act-cada-towards-a-sovereigntyfocused-framework-for-cloud)
- Found in source (law-firm opinion). Likely mapping: Levels 1-2 for general admin, public-facing, low-sensitivity workloads; Levels 3-4 for sensitive personal data, core regulatory functions, critical state infrastructure; classification depends on sensitivity, criticality and tolerance for external interference more than service type. — [Pinsent Masons, 8 Jul 2026](https://www.pinsentmasons.com/out-law/analysis/expect-sovereignty-bigger-factor-eu-cloud-procurements)
- Found in source. Reassessment every two years; adoption not expected before 2027, enforcement 2028 at the earliest. — Securiti (above)

### Inferences
- Inference. CADA's Levels 1-4 are not the same as SEAL-1 to 4. The SEAL descriptions are about influence of non-EU actors; CADA levels stack requirements. No official crosswalk was found. A formula should not equate them without flagging this.
- Inference. A defensible formula skeleton: baseline floor SEAL-2 (Cloud III); SEAL-3 for sensitive personal data and core tasks of critical entities; SEAL-4 for defence/security/justice/law-enforcement-type functions and classified or register source data where failure is irreversible or a foreign-law shutdown is unacceptable. This is my synthesis, not a stated rule.

### Gaps
- Not found: Gartner/Forrester/CISPE/Gaia-X/CIGREF/ENISA workload-to-SEAL mappings.

## 5. Framework updates after v1.2.1

### Takeaway
No post-v1.2.1 revision of the CSF itself was found. The change that matters is that CADA proposes to replace SEAL with four Union Assurance Levels.

### Cited Findings
- Found in source. The Commission explainer of 1 Jun 2026 refers only to "additional clarification" and implementation guidance; it names no version. — [Commission](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)
- Found in source. A Nov 2026 article still cites "CSF version 1.2.1". — Cosinex (above)
- Found in source (secondary). CADA would replace SEAL with Union Assurance Levels 1-4; Level 1 self-assessment, Levels 2-4 audited. — Securiti (above)

### Gaps
- Not found: any "v1.3" or 2026 version of the CSF. The text of the CADA proposal annex (eerstekamer.nl copy of COM(2026) 502) was not read directly.
