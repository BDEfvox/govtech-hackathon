# Challenge brief: Inkooptafel (OneGov Hackathon, digitale autonomie)

*Status: 9 December 2026. Written for the team as shared context. Every claim links to a source in [§15](#15-sources). Items marked **(unverified)** could not be checked against a primary text.*

> **Repo rule from the challenge owners.** Material that is only shared through Alkemio does not go into this repository, into prompts or into the pitch deck. That includes the DACC eisenbibliotheek (the jury's checklist), the SVB ATLAS concept documents, the demo tool and any cases handed out there. This brief only uses public sources and the publicly readable challenge page.

---

## 0. The challenge in one page

**The question (challenge page, paraphrased):** how do we give a procurement officer (*inkoper*) the requirements (*eisen*) that fit their tender? They should fit the required sovereignty level (SEAL) *and* what is actually being bought, with an explanation for every requirement that is left out.

The challenge describes three steps. We build **step 3**; steps 1 and 2 are inputs.

| Step | What happens | Tools that already exist | Our job |
|---|---|---|---|
| **01 Classificeren** | How critical is the process or service? How sensitive is the data? Output: a profile. | Amsterdam/DACC *classificatietoets* (beta), the two axes of the DACC matrix, or SVB's ATLAS. | Input only. |
| **02 SEAL-niveau** | An indicative level comes from the DACC matrix: *kritikaliteit* K1–K4 × *dataclassificatie* D1–D4. ATLAS links profiles A/B/C indicatively to SEAL-2/3/4. Legal minimums stay the floor; deviating is allowed with a reason. | DACC inkoopeisen-tool (matrix part). | Input only. **An LLM may not decide this.** |
| **03 Gerichte eisenset** | Requirements that fit the SEAL level *and* the scope of the purchase, drawn from public sources, traceable per requirement, with a reason for each requirement that is dropped. Exportable, and demonstrated on several cases. | Today the DACC tool shows *all* requirements for a level and the inkoper crosses out what doesn't fit by hand. ATLAS (113 measures per profile) also selects only by profile. | **This is the challenge.** |

**Hard boundaries from the challenge page:**
- An LLM that determines the SEAL level, the classification or the **selection** is out of scope. An LLM *may* help find and order requirements in sources, as long as every requirement keeps its source and every decision stays testable.
- The DACC eisenbibliotheek is not shared with teams. The jury uses it as a checklist, so **our output will be compared against it**. Coverage of what a good inkoper would ask for matters.
- Challenge owners: VNG Realisatie and DACC / AMS Institute. Gemeente Amsterdam's data-governance lead is present as the content expert for the classificatietoets.

**The two core problems we address:**
1. **Selection.** From everything that could be asked, pick the requirements that fit this SEAL level *and* this purchase, and explain every one that is left out.
2. **Verifiability** (team insight, 9 Dec). The SEAL levels are general, generic descriptions. Today a buyer can at best roughly check whether an offer "fits" a level. To work in a tender, each level must be translated *beforehand* into direct, measurable criteria with a fixed proof, written into the documents before publication. See [§8.5](#85-core-problem-seal-levels-are-not-yet-verifiable-requirements).

**The personas on the challenge page:** an ICT procurement adviser at a mid-sized municipality who is tendering a new *zaaksysteem*. The council wants digital autonomy to count, but policy gives her no requirements she can put in the *bestek*, so she copies parts of earlier tenders and hopes it is right. *"Ik wil niet weten wat autonomie is. Ik wil weten wat ik mag eisen."* Her colleague manages 200+ applications and has no shared method for deciding which ones are truly critical.

**What the team has decided so far (from our Q&A, 9 Dec):**
- The SEAL level is set **per whole solution** (as in Hilversum's Eis 3), not per individual requirement. Note the nuance in [§8.3](#83-seal-levels-eu-cloud-sovereignty-framework): the EU framework itself sets a minimum *per sovereignty objective*, and "SEAL-4" as a single label means SEAL-4 on every objective.
- The output must be a **full Programma van Eisen plus proof**: each requirement with how it is verified (conformity statement, certificate, document, audit, and when).
- **Fidelity comes first.** The inkoper must be able to trust that each requirement is correct, sourced and legally sound.

---

## 1. Why this exists now

| When | What happened | Why it matters for us |
|---|---|---|
| Feb 2025 onward | US Executive Order 14203 sanctioned the ICC prosecutor, and later ICC judges. AP reported that Microsoft cut the prosecutor's ICC e-mail; Microsoft denied it had terminated services to the ICC (disputed). AP (12 Dec 2025) reported that sanctioned judges lost bank access, cards and Amazon/Google accounts. | The trigger in public debate: a foreign government can switch off services that Dutch institutions depend on. |
| 18 Mar 2025 | Tweede Kamer adopted the Kathmann motion for a tender for a *rijkscloud* in fully Dutch hands. | Political mandate. |
| Oct 2025 | VNG positionpaper on digital autonomy: classify data and applications where sovereignty is needed and draw up shared criteria. | Gemeenten want shared criteria, not per-municipality improvisation. |
| Oct 2025 | European Commission publishes the **Cloud Sovereignty Framework v1.2.1** with SEAL-0…SEAL-4. Used in its own €180m cloud tender (awarded Apr 2026, minimum SEAL-2). | The source of "SEAL". |
| Dec 2025 | Cabinet's *Visie Digitale autonomie en soevereiniteit van de overheid*: risk-based, "open waar het kan, beschermen waar het moet". Also: categorically excluding certain providers "past niet binnen het landenneutrale kabinetsbeleid". | Policy says *be risk-based and country-neutral*. That is a constraint on what we may generate. |
| Nov 2025 → Oct 2026 | Kyndryl (US) agreed to buy Solvinity (DigiD and MijnOverheid hosting; also Amsterdam's public cloud supplier) in Nov 2025. The state prohibited the takeover at the end of May 2026; Solvinity's objection was rejected in Oct 2026. | Shows that a supplier's sovereignty can change *during* a contract. Procurement law does not catch a parent-level takeover (see [§6](#6-when-is-it-final-the-lock-points)). |
| 11 Jun 2026 | Rijk NDS Cloud programme notitie: the EU framework is the *leidraad*; the government-wide cloud should target **SEAL-4**; "een werkplek op SEAL3 vereist … een clouddienst die tenminste ook SEAL3 behaalt". | First Dutch demand-side use of SEAL. |
| 3 Jul 2026 | *Herziening rijksbreed cloudbeleid* (binding for the Rijk, advice for others): storage and processing within EER + Switzerland; public cloud **forbidden** for staatsgeheim and TBB 1–3; non-EU jurisdiction **advised against** for critical entities; exit plan mandatory. | Hard legal floors for Rijk tenders. |
| Jul 2026 | VNG *Handreiking Eisen aan gemeentelijke Cloudvoorzieningen* (draft after market consultation): BIV → BBN → a catalogue of 59 requirements (G01–G38, S01–S10, P01–P11) with knock-out/wens, SaaS vs PaaS/IaaS, proof per requirement. | **The closest public example of what we're building.** See [§9](#9-public-requirement-sources-our-building-blocks). |
| 10 Jul 2026 | ACM, AFM, AP, DNB and RDI: *De route naar digitale autonomie*. "niet elk proces vereist hetzelfde niveau van autonomie"; use "concrete besliskaders … per type proces". | Supervisors back a risk-tiered approach. |
| 15 Aug 2026 | Cyberbeveiligingswet (NIS2) in force; BIO2 is mandatory through it for government entities in scope. | Legal security floor. |
| 20 Nov 2026 | Unie van Waterschappen data strategy: aim for at least **SEAL2** everywhere, **SEAL3** for critical and privacy-sensitive processes. | First adopted sector-level SEAL targets. |
| 7 Dec 2026 | BZK/DICTU/EZK launch the *Soeverein-app* (self-assessment per criterion). | Adjacent tool; organisations choose their own level. |
| **11 Dec 2026** | **VNG ALV votes** on proposals: for IaaS/PaaS the required SEAL level "wordt bepaald aan de hand van de proces- en gegevensclassificatie". Binding only after a later ALV adopts it in the GIBIT. Classification model due as a concept in Q1 2027. | Two days from now. The official BIV→SEAL link for gemeenten is announced but **not built yet**. |

---

## 2. Who trades what (the parties)

| Party | Role | Gives | Gets |
|---|---|---|---|
| **Aanbestedende dienst** (contracting authority: Rijk, gemeente, provincie, waterschap, publiekrechtelijke instelling; Aw art. 1.1) | Buyer | Tender documents, answers, award decision, contract, payment | Bids, then a delivered ICT service |
| Inside the buyer: **inkoopadviseur / inkoper** | Runs the procedure, writes or assembles the documents | | |
| **Budgethouder / proceseigenaar** | Owns the need and the money. The proceseigenaar chooses the security level (BIO) and checks supplier compliance (BIO2 5.22.01) | | |
| **CISO, privacy officer / FG, architect, jurist** | Classification (BIV), DPIA, security and privacy requirements, legal check | | |
| **Ondernemer → gegadigde → inschrijver** (Aw art. 1.1) | Supplier; *gegadigde* = candidate in a restricted procedure, *inschrijver* = has submitted a bid | Questions, UEA, bid, proof, signed contract | Award, contract, payment |
| **Combinatie / onderaannemer / derde** (art. 2.92, 2.94) | Joint bidders, subcontractors, parties relied on for capacity | Statements, UEA per party | |
| **Holding / moedermaatschappij** | Guarantees the bidder when its finances are relied on (Hilversum Bijlage 7) | Holdingverklaring | |
| **TenderNed** (Aw art. 4.13) | The government e-procurement system: publication, documents, Q&A, digital vault | | |
| **PIANOo** | Government procurement expertise centre (guidance, Gids Proportionaliteit, thresholds, MVI criteria tool) | Guidance | |
| **Klachtenmeldpunt** (per authority) → **Commissie van Aanbestedingsexperts** (art. 4.27) | Complaints; the Commissie gives non-binding advice | Advice | |
| **Rechter (kort geding)** | Binding court route; suspends contract signature during standstill (art. 2.131) | Judgment | |
| **Standard-setters** | VNG (GIBIT, GEMMA, model verwerkersovereenkomst, handreikingen), BZK/Rijk (ARBIT, ARVODI, BIO2, cloudbeleid), Forum Standaardisatie (open standards list), European Commission (SEAL framework) | Requirement and contract texts | |

---

## 3. The process as a path

This is the order a European tender follows. Article numbers are Aanbestedingswet 2012 (Aw).

```
PREPARE ─────────────── PUBLISH ─────────── QUESTIONS ────────── SUBMIT ─── ASSESS ──────────── AWARD ─────────────── CONTRACT ─────────── PERFORM
need, BIV/SEAL,         aankondiging +      NvI rounds,          digital    exclusion →         gunningsbeslissing   sign after           contract changes
market consultation,    aanbestedings-      rectificaties        vault      suitability →        (reasons) → 20-day   standstill;          only via
draft PvE               stukken (TenderNed)  (+ extensions)      closes     PvE conformity →     standstill, incl.    award notice         art. 2.163a-g
                                                                            award criteria       verification         ≤30 days
                                    ▲ requirements still changeable ▲   │◄── requirements frozen ──►│              │◄─ contract frozen ─►
```

| # | Phase | What happens | Key rule |
|---|---|---|---|
| 1 | **Behoefte & classificatie** | Need defined; process and data classified (BIV); sovereignty level chosen; budget (*raming*) set | BIO2 5.12.01 (classify with an explicit risk assessment); 5.19.01 (security requirements in tenders based on that risk assessment) |
| 2 | **Marktconsultatie** (optional) | Ask the market what exists. For SEAL this checks whether a requirement leaves real competition | Art. 2.25. Advice may be used as long as it doesn't distort competition (Dir. art. 40–41) |
| 3 | **Procedure choice** | Above EU threshold → European procedure. Below → national, *meervoudig* or *enkelvoudig onderhands* | 2026–2027 thresholds (supplies/services, excl. VAT): **€140,000** central government, **€216,000** decentral (gemeenten, provincies, waterschappen); €750,000 social services; €5,404,000 works |
| 4 | **Vooraankondiging** (optional) | Prior notice; can shorten deadlines to 29 days (not below 22) | Art. 2.71 lid 5–6 |
| 5 | **Aankondiging + aanbestedingsstukken** | Notice on TenderNed; all documents free and electronically available from day one | Art. 2.66, 2.67 |
| 6 | **Vragen → Nota van Inlichtingen (NvI)** | Bidders ask; answers go to everyone in an NvI; the NvI becomes part of the tender documents | Art. 2.53; answers at least **10 days** before the deadline (2.54) |
| 7 | **Rectificatie** | Formal correction of the notice or documents; significant changes require a proportionate deadline extension | Art. 2.67, 2.73 lid 1(d) and lid 2 |
| 8 | **Inschrijving** | Bids into the digital vault. Minimum periods: **45 days** open procedure; restricted: 30 days to apply + 40 days to bid | Art. 2.71 |
| 9 | **Beoordeling** | Order: (1) complete and valid, (2) exclusion grounds and suitability, (3) conformity with all eisen (knock-out), (4) award criteria | Hilversum leidraad §2.9.3; Aw 2.26 |
| 10 | **Gunningsbeslissing** | Reasoned decision to all bidders, incl. characteristics and relative advantages of the winning bid | Art. 2.130 |
| 11 | **Standstill (Alcatel-termijn)** | At least **20 calendar days**; a kort geding in this period blocks signature until the judge decides | Art. 2.127, 2.131 |
| 12 | **Verificatie** (runs during the standstill) | Proof is requested together with the gunningsbeslissing: the winner delivers what was self-declared in the UEA (certificates, references, GVA, tax statement); then a verification meeting, before definitive award | Hilversum §2.9.2, §3.8, §2.9.5 |
| 13 | **Definitieve gunning + overeenkomst** | Contract signed; the NvIs, verification report and bid become part of it | Signing without standstill → contract can be annulled (art. 4.15) |
| 14 | **Aankondiging gegunde opdracht** | Award notice within **30 days** | Art. 2.134 |
| 15 | **Uitvoering** | Contract management, audits, exit. Changes only through the closed list of art. 2.163a–g | See [§6](#6-when-is-it-final-the-lock-points) |

**Procedure types** (art. 2.25–2.39): *openbaar* (anyone bids; Hilversum ESB), *niet-openbaar* (selection first, then max. N candidates bid; Amsterdam HenT), *mededingingsprocedure met onderhandeling* and *concurrentiegerichte dialoog* (complex or innovative needs; minimum requirements and award criteria are fixed, the rest may evolve), *innovatiepartnerschap*, *onderhandelingsprocedure zonder aankondiging* (exceptional cases only).

---

## 4. The documents (what is exchanged)

Using the Hilversum ESB tender in `aanbestedingen/aanbesteding-hilversum-esb/` as the worked example.

**From buyer to market**

| Document | What it is | Hilversum file |
|---|---|---|
| **Aankondiging** (eForms notice, e.g. EF16) | Official notice on TenderNed/TED: scope, procedure, deadlines, criteria | `TN588272 - EF16 …` (3 versions = original + 2 rectificaties) |
| **Aanbestedingsleidraad** | The rulebook: procedure, planning, exclusion and suitability requirements, **Programma van Eisen**, award criteria, evaluation method | `Aanbestedingsleidraad ESB versie 1.3.pdf` |
| **Programma van Eisen (PvE)** | The requirements. In Hilversum it is §4.2 of the leidraad: **70 eisen** in 9 groups (algemeen, functioneel, technisch, standaarden, privacy & security, communicatie, managementinformatie, financieel, servicemanagement) | inside the leidraad |
| **Conceptovereenkomst** | Draft contract | `Bijlage B` |
| **Algemene inkoopvoorwaarden** | Standard terms: **GIBIT 2025** (gemeenten), **ARBIT-2022** (Rijk, IT), **ARVODI-2025** (Rijk, services) | `Bijlage C - GIBIT 2025.pdf` |
| **Verwerkersovereenkomst** | GDPR art. 28 processing agreement (VNG model) | `Bijlage F` |
| Other annexes | Social return, checklist, conflict-of-interest note, complaints procedure, integrations in scope | `Bijlage A, D, G, H, I` |
| **Nota('s) van Inlichtingen** | Q&A, binding, part of the tender documents | `Nota van Inlichtingen 1/2 …xlsx` |

**From market to buyer (the bid)**

| Document | What it is | Hilversum file |
|---|---|---|
| **UEA** (Uniform Europees Aanbestedingsdocument / ESPD) | Self-declaration on exclusion grounds and suitability; proof only from the intended winner | `uea_588272_…pdf` |
| **Conformiteitenlijst + inschrijfformulier** | Unconditional "Ja" to all eisen. In Hilversum it is **one "Ja" per chapter**, not per requirement. Plus holding, Russia-sanctions and signature sections | `Bijlage 2` |
| **Invulformulier tarieven** | Price form (fictitious bid sum) | `Bijlage 3` |
| **Antwoordformulier gunningscriteria** | Quality answers (Hilversum: a 6-page draft implementation plan) | `Bijlage 4` |
| References, subcontracting, holding statements | Proof of suitability | `Bijlage 5, 6, 7` |
| After provisional award: **bewijsstukken** | ISO 27001 certificate, Gedragsverklaring Aanbesteden, tax statement, chamber of commerce extract | leidraad §3.8 |

**After award:** gunningsbeslissing → (standstill) → signed overeenkomst (incl. verification report) → award notice on TenderNed.

---

## 5. Criteria: what kinds of requirements exist and how they are judged

| Type | About | Effect | Article | Example |
|---|---|---|---|---|
| **Uitsluitingsgronden** | The supplier | Mandatory (fraud, corruption, unpaid taxes…) or optional (bankruptcy, serious misconduct…) exclusion | 2.86, 2.87 | Hilversum §3.3, incl. EU Russia sanctions |
| **Geschiktheidseisen** | The supplier's capability | Pass/fail. Must relate to and be proportionate to the contract (2.90 lid 8). Turnover max **3× contract value** (2.90 lid 5) | 2.90–2.97 | ISO 27001 *of vergelijkbaar* (Hilversum §3.6.4) |
| **Selectiecriteria** | Ranking candidates (restricted procedures) | Who gets invited | 2.27(d) | Amsterdam: max. 5 candidates |
| **Eisen / technische specificaties** (PvE) | The offer | **Knock-out**: any reservation = excluded | 2.75–2.78b | Hilversum Eis 1–70 |
| **Gunningscriteria** | The offer | Scored. Default is best price-quality ratio (*BPKV/EMVI*); weights must be published | 2.114, 2.115 | Hilversum: price 30% / quality 70% |
| **Uitvoeringsvoorwaarden** | Performance of the contract | Contract obligations (social, economic, innovation-related) | 2.80 | Social return |
| **Contractbepalingen** | Contract terms | Via GIBIT/ARBIT + conceptovereenkomst | | GIBIT art. 22 data, 25 SBOM, 29 exit, 32 security |

**How Hilversum assessed bids (leidraad §2.9.3):** step 1 complete and valid → step 2 exclusion and suitability → step 3 conformity with *all* eisen ("Een voorbehoud op een Eis wordt beschouwd als het niet voldoen aan de Eis") → step 4 award criteria. Proof of suitability is only requested from the intended winner.

**The key design lever:** the same sovereignty concern can be written as a knock-out *eis* (strict, competition-limiting, must be proportionate) or as a scored *gunningscriterium* (softer, rewards better offers). A minimum score threshold within the quality evaluation is also lawful (CJEU *Montte*, C-546/16). The Commission's own SEAL tender does both: a minimum SEAL per objective as knock-out, plus a weighted Sovereignty Score as award criterion.

---

## 6. When is it final? (the lock points)

The premise "requirements are immutable from publication" is **legally not quite right, but practically close**. Deep-research result (full analysis: [`docs/research/immutability-legal-analysis.md`](research/immutability-legal-analysis.md)):

| Phase | Fixed | Can still change | How | Risk |
|---|---|---|---|---|
| Before publication | Nothing | Everything | Market consultation | Low |
| **Publication → submission deadline** (open/restricted) | Essential conditions in principle (CJEU *Borta* C-298/15, para 70) | **Tier 1** clarification / obvious errors → NvI. **Tier 2** significant change → rectificatie + proportionate extension (2.73; Dir. 47(3)). **Tier 3** change that alters the circle of potential bidders → withdraw and re-tender (*Borta* 74) | NvI, rectificatie, withdrawal | An NvI "cannot change … the meaning of the essential contractual conditions" (*Commission v NL*, C-368/10, para 55) |
| **Negotiated / dialogue / innovation partnership** | **Minimum requirements and award criteria from the start** (Dir. 29(3); Aw 2.126a lid 3) | Other specifications, with written notice and time | Negotiation rounds | Negotiating non-compliant bids (*Nordecon*) |
| **After the submission deadline** | Requirements, award criteria, weights, bids (*Manova* C-336/12; *Commission v Ireland* C-226/09) | Clarification of bids only, equally for all (2.55; *SAG ELV* C-599/10) | Clarification request | Even fixing an obvious error after the deadline was a fundamental defect → re-tender (Rb. Midden-Nederland, **Gemeente Hilversum**, ECLI:NL:RBMNE:2026:1293) |
| Any time before contract | n/a | The whole procedure | Reasoned *intrekking* | Court can reverse it (ECLI:NL:RBMNE:2025:776) |
| **After contract signature** | Contract terms | Only via the closed list of art. 2.163a–g: de minimis (<threshold and <10%), **pre-written review clauses/options (2.163c)**, additional work (≤50%), unforeseeable circumstances, succession, non-substantial changes | Pre-drafted clauses | Substantial change = new tender (*Pressetext* C-454/06). A parent-level takeover is generally *not* a change of contractor (*Pressetext* 51), so a sovereignty requirement must be protected by contract clauses |

**Grossmann rule (CJEU C-230/02):** bidders who don't complain about unclear or disproportionate requirements before the deadline usually lose the right to do so later (e.g. ECLI:NL:RBOBR:2025:5624). It does **not** protect the buyer against *fundamental defects* or conditions that only became understandable after award.

**What this means for the tool, "right first time":**
1. Requirements must be clear, precise and unequivocal. For SEAL: publish the assessment method and a **per-objective minimum**. A bare "SEAL-4" invites interpretation questions (Hilversum NvI 1, q28).
2. Tag every line: *knock-out eis*, *gunningscriterium* (optionally with a threshold), *uitvoeringsvoorwaarde*, or *optie/herzieningsclausule*.
3. Pre-draft the contract routes: SEAL step-up options, change-of-control notification and re-assessment, termination and exit (GIBIT art. 29).
4. Generate the motivations the law demands (Gids deviations, bundling/lots, why a sovereignty level is proportionate).

---

## 7. Legal guardrails for writing requirements

| Rule | Text (short) | Source | What the tool must do |
|---|---|---|---|
| **Proportionaliteit** | Only requirements "die in een redelijke verhouding staan tot het voorwerp van de opdracht" | Aw art. 1.10 lid 1 | Scale requirements to scope and value; warn when a heavy requirement meets a small purchase |
| **Gids Proportionaliteit** | Mandatory guideline (3rd revision, Jan 2022); chapters 3–4 contain binding *voorschriften*; deviations must be motivated in the tender documents ("pas toe of leg uit") | Aw 1.10 lid 3–4; PIANOo | Check generated geschiktheidseisen against the Gids; produce motivation text for deviations |
| **Technical specifications** | Must give equal access and not create unjustified obstacles to competition | Aw 2.75 lid 6; Dir. 42(2) | Prefer functional/performance requirements over prescribing means |
| **No brands or origins** | No reference to a make, source, origin, brand, patent or type unless justified; references to standards carry **"of gelijkwaardig"** | Aw 2.76 lid 2–4 | Auto-append "of gelijkwaardig"; flag product names (e.g. Hilversum Eis 32 names "MS Entra ID of GovConext") |
| **Equivalent certificates and labels** | Equivalent certificates and other proof must be accepted | Aw 2.78a–b; Dir. 62(1) | "ISO 27001 *of gelijkwaardig*"; never a single certifier |
| **Supplier requirements linked to the contract** | Only requirements on bidder and bid "die verband houden met en … in een redelijke verhouding staan tot het voorwerp van de opdracht" | Aw 2.90 lid 8 | Keep supplier-level SEAL criteria (ownership, control) tied to the service delivered |
| **Non-discrimination / GPA** | Equal treatment of suppliers from GPA countries; no less favourable treatment "on the basis of the degree of foreign affiliation or ownership" | Dir. 18, 25; GPA art. IV | Avoid nationality/ownership knock-outs. Prefer **functional** sovereignty requirements: enforceable EU law, no exposure to extraterritorial access, customer-held keys, EU-based operations, exit capability. Cabinet policy is country-neutral too |
| **Accessibility** | Technical specifications take accessibility into account | Aw 2.75 lid 4; Wet digitale overheid | EN 301 549 is a legal floor for public-facing software: today that means WCAG 2.1 A and AA ([Digitoegankelijk](https://www.digitoegankelijk.nl/wetgeving/wat-is-verplicht), checked 9 Dec 2026); an update to WCAG 2.2 is announced |
| **Open standards** | Gemeenten, provincies, Rijk, waterschappen and uitvoeringsorganisaties must ask for the relevant standards on the Forum Standaardisatie list, or explain in the annual report | Forum Standaardisatie; Instructie Rijksdienst art. 3 (Rijk, ≥ €50k) | Select only the standards *relevant to the scope* (Hilversum asked an ESB for election and water standards; see [§10](#10-lessons-from-the-example-tenders)) |

---

## 8. From classification to SEAL

### 8.1 BIV and BIO2 (security)

- **BIV** = *Beschikbaarheid* (availability), *Integriteit* (integrity), *Vertrouwelijkheid* (confidentiality). Classification is the *proceseigenaar*'s choice, based on risk (BIO).
- **BIO 1.04** mapped BIV to three *basisbeveiligingsniveaus*: BBN1 (B/I/V laag), BBN2 (midden), BBN3 (V hoog, e.g. Departementaal Vertrouwelijk).
- **BIO2 v1.3** (Stcrt. 2026, 7416) **replaced the BBNs with an explicit risk-based approach**. Control 5.12.01: classify information "met een expliciete risicoafweging" using an adopted impact-classification method. Since 15 Aug 2026 BIO is mandatory through the Cyberbeveiligingswet for government entities in scope; otherwise it is binding self-regulation. **(unverified)** exactly which gemeenten fall under the Cbw.
- BIO2 controls that become supplier requirements: **5.19.01** (security requirements in tenders, based on risk), **5.20.03** (supplier proves compliance via independent audits), **5.20.04** (right to audit), **5.20.06** (assess supplier dependency before contracting; exit strategy mandatory in the contract), **5.21.03** (requirements flow down to sub-suppliers), **5.23.01** (cloud policy and termination terms).
- Rijk only: VIR-BI 2025 classifications (Departementaal Vertrouwelijk = TBB 4; Staatsgeheim Confidentieel/Geheim/Zeer Geheim = TBB 3/2/1). Public cloud is forbidden for staatsgeheim and TBB 1–3.

### 8.2 The classification tools named in the challenge

| Tool | Owner / status | Scales | Public? |
|---|---|---|---|
| **Amsterdamse dataclassificatietoets** (beta, "Werkversie") | Gemeente Amsterdam with G4 colleagues, published via DACC | Process criticality: *Kritiek* (formally critical, or severe effects after 72h outage with no fallback) / *Kern* / *Ondersteunend* / *Onbekend*. **B and I: 1–5** (Laag, Beperkt, Merkbaar, Hoog, Zeer hoog), using IBD questions; the final score is the *highest*, never the sum or average. **V: Openbaar / Vertrouwelijk / Geheim**. Assessed per critical data element | Yes (PDF on the DACC site) |
| **DACC matrix** | DACC (Digitale Autonomie Competentiecentrum: AMS Institute, VNG, Digicampus, BZK, TU Delft, De Digitale Doetank, Gemeente Amsterdam) | Kritikaliteit **K1–K4** × dataclassificatie **D1–D4** → indicative SEAL level | **No public source found.** Only on the challenge page. Present it as "indicatief, per challenge owners" |
| **ATLAS** | SVB (Sociale Verzekeringsbank); concept material, not adopted policy | Profiles A/B/C → indicatively SEAL-2/3/4; *maatregelenbibliotheek* of 113 measures with checklists | **No public ATLAS document found.** The A/B/C → SEAL link and the 113-measure count are described on the public challenge page; the ATLAS documents themselves are Alkemio-only and stay out of the repo |
| **VNG Handreiking cloud** (Jul 2026, draft) | VNG | BIV → highest score sets BBN1/2/3; plus GEMMA sovereignty levels **S1** (highest: crisis, public order) to **S4** (market cloud, hyperscaler OK). Note: S runs *opposite* to SEAL | Yes |

**Crucial quote from the classificatietoets (p. 8):** *"Het SEAL-niveau volgt niet automatisch uit de BIV-score; de toets gaat over de concrete dienst die wordt ingekocht."* In other words, the challenge owners' own content expert says SEAL depends on *what is bought*, not just on the data. That is exactly why step 3 must use **scope**.

### 8.3 SEAL levels (EU Cloud Sovereignty Framework)

Source: *Cloud Sovereignty Framework, Version 1.2.1, Oct. 2025*, European Commission, DG Digital Services; plus *Implementation guidance* (listed 1 Jun 2026).

| Level | Name (v1.2.1) | Definition (verbatim) |
|---|---|---|
| **SEAL-0** | No Sovereignty | "Service, technology or operations under exclusive control of non-EU third parties, governed entirely in non-EU jurisdictions." |
| **SEAL-1** | Jurisdictional Sovereignty | "EU law formally applies with limited practical enforceability; service, technology or operations under exclusive control of non-EU third parties." |
| **SEAL-2** | Data Sovereignty | "EU law applicable and enforceable, with material non-EU dependencies remaining; service, technology or operations under indirect control of non-EU third parties." |
| **SEAL-3** | Digital Resilience | "EU law applicable and enforceable, EU actors exercising meaningful but not full influence; service, technology or operations under marginal control of non-EU third parties." |
| **SEAL-4** | Full Digital Sovereignty | "Technology and operations under complete EU control, subject only to EU law, with no critical non-EU dependencies." |

The implementation guidance calls SEAL-3 "Technological Sovereignty" and words some definitions slightly differently (e.g. "EU jurisdictions apply" for "EU law applicable and enforceable"); the names and quotes here are from the framework v1.2.1 itself.

**Eight sovereignty objectives and award weights:** SOV-1 Strategic (15%), SOV-2 Legal & Jurisdictional (10%), SOV-3 Data & AI (10%), SOV-4 Operational (15%), SOV-5 Supply Chain (20%), SOV-6 Technology (15%), SOV-7 Security & Compliance (10%), SOV-8 Environmental Sustainability (5%). Each objective has contributing factors: e.g. SOV-3 customer-only key control and EU-only processing; SOV-4 migration without lock-in and EU-only operations; SOV-5 hardware/firmware/software origin and sub-supplier visibility; SOV-6 open APIs, open licences, auditability.

**How it is meant to be used (verbatim):**
- "The tender specifications indicate a minimum SEAL level that the cloud service provider must reach **for each Sovereignty Objective**."
- "Tenders that do not offer the required (minimum) levels of assurance consistently across all objectives will be rejected."
- "The overall SEAL level is the lowest SEAL level achieved in any of the objectives." (guidance)
- "The Sovereignty Score contributes to the quality score of the tender, as an Award Criterion."
- Proof is mainly **self-assessment and self-declaration** plus supporting evidence and public documentation.
- Lessons learnt (guidance): SEAL-4 "is not today relevant … considering existing dependence to specific supply chains (chips, hardware)". The Commission's own eligibility bar was **SEAL-2**.

**Two caveats the team must keep in mind:**
1. **SEAL measures sovereignty; BIV/BIO measures security.** They are different axes. VNG puts it as "Compliance staat daarmee niet gelijk aan soevereiniteit". Our tool needs both: a security floor (BIO2, Cbw, AVG) *plus* sovereignty requirements.
2. **The framework was written for cloud services.** Applying it to an ESB, a zaaksysteem or a hosting contract is an analogy the tool should make explicit.

### 8.4 So where does BIV → SEAL come from?

**No adopted Dutch policy maps BIV to a SEAL level.** What exists:

| Source | Status | What it says |
|---|---|---|
| Amsterdam classificatietoets | Published beta | SEAL does **not** follow automatically from BIV |
| DACC K×D matrix, SVB ATLAS A/B/C | Challenge material, not public | Indicative mapping to SEAL-2/3/4 |
| VNG ALV proposal (vote 11 Dec 2026) | Proposal | For IaaS/PaaS, SEAL is determined from process and data classification; model due Q1 2027; binding only after a GIBIT update |
| VNG Handreiking cloud (Jul 2026) | Draft | BIV → BBN → required measures; BBN3: "Gebruik van non-EU oplossingen is niet toegestaan" (no SEAL mentioned) |
| Unie van Waterschappen (Nov 2026) | Adopted sector strategy | Aim SEAL2 everywhere, SEAL3 for critical and privacy-sensitive processes |
| Rijk NDS notitie (Jun 2026) | Exploratory note | SEAL per application, demand-side; government cloud targets SEAL4 |
| EU CADA proposal COM(2026) 502 | Proposal, not law | Member States set "Union assurance levels" 1–4 (**not** SEAL) per public-sector activity, based on sensitivity and criticality |

For us this is fine: **SEAL is an input** (step 2 is out of scope). The tool should record *where the level came from* (DACC matrix, ATLAS profile, own risk assessment) as part of the audit trail.

### 8.5 Core problem: SEAL levels are not yet verifiable requirements

**The problem (team insight, 9 Dec).** The SEAL levels are general descriptions. A buyer can at best roughly check afterwards whether an offer fits a level. To be usable in a tender, a SEAL level has to be translated *before publication* into direct, measurable criteria: what exactly must be true, how it is proven, and when. Without that translation, "SEAL-3" is a label, not a requirement.

**What the sources show:**
- **The definitions use relative words.** SEAL-2 allows "material non-EU dependencies", SEAL-3 asks for "meaningful but not full influence" and "marginal control of non-EU third parties" ([§8.3](#83-seal-levels-eu-cloud-sovereignty-framework)). The framework defines no threshold for "material", "meaningful" or "marginal".
- **Most of the per-level descriptors are qualitative too.** The implementation guidance's table of "the main requirements met by each level" includes, for example:
  - SOV-5 at SEAL-2: "Majority of the supply chains are documented"; at SEAL-3: "The majority of services are designed in the EU".
  - SOV-1 at SEAL-3: "Complete guarantee of operations continuity".
  - SOV-6 at SEAL-3: "Open-source majority and predominance of European contributors".
  
  "Majority", "complete" and "predominance" are not defined. A few descriptors are directly checkable: SOV-7 asks for "EAL2 level security" at SEAL-2 and "EAL 4-5" at SEAL-4 (Common Criteria evaluation levels, which are certified), and SOV-3 at SEAL-3 asks for "Logs recorded in real time in the EU".
- **The assessment is a judgement, not a test.** "The Contracting Authority will determine the assurance level given by the tenderer for each objective by taking all the above contributing factors into consideration. Material weaknesses identified in one or more contributing factor will result in lowering the overall assurance level recognized for the objective." (framework §4). The input is "the answers of the tenderer supplemented by supporting document … and by public information made available by the tenderer".
- **The Commission says so itself.** The guidance calls the framework "generic". Its lessons learnt: "relying on self-assessment and self-declaration requires a significant effort for contracting authorities during the evaluation of the declaration of the bidders. Further standardising the questions and the evidence to provide would certainly relieve the contracting authority from this workload." The Commission's own tender used 43 questions.
- **Hilversum shows the result in practice.** Eis 3 reads only "SEAL-4 conform het Cloud Sovereignty Framework". A bidder asked whether all hardware had to be European; the answer was informal (NvI 1, q28, see [§10](#10-lessons-from-the-example-tenders)).

**Why it matters legally:**
- **Clarity.** Requirements must be clear, precise and unequivocal (*Succhi di Frutta* C-496/99 P, para 111; *Borta* C-298/15, para 69), so that every bidder reads them the same way ([§6](#6-when-is-it-final-the-lock-points)).
- **Lock point.** The translation has to happen before publication. After the submission deadline the buyer can no longer explain what "SEAL-3" was supposed to mean: requirements are frozen (*Manova* C-336/12), and even fixing an obvious error then led to a re-tender (ECLI:NL:RBMNE:2026:1293).
- **Knock-out assessment.** Step 3 of the bid assessment is pass/fail conformity with every eis ([§5](#5-criteria-what-kinds-of-requirements-exist-and-how-they-are-judged)). An eis that cannot be tested pass/fail cannot be applied the same way to every bidder, which is an equal-treatment risk.
- **But measurable is not the same as product-specific.** The criteria must stay functional, proportionate and open to equivalents: no brands, "of gelijkwaardig", no nationality-based exclusions ([§7](#7-legal-guardrails-for-writing-requirements)).

**What the translation should look like (our proposal, not decided).** For each SOV objective at the required SEAL level, the tool produces one or more criteria. Each criterion carries:
- the **test**: pass/fail for a knock-out eis, or a published scale for a gunningscriterium;
- the **proof**, and how strong that proof is (see below);
- the **moment of proof**: with the bid, after provisional award, or during the contract;
- the **source**: the framework's contributing factor or descriptor it serves, plus the public text the concrete wording comes from.

**How strong is the proof?** From weakest to strongest:
1. Self-declaration.
2. A contractual commitment, enforceable after award with an audit right (e.g. BIO2 5.20.04, GIBIT).
3. A document: an architecture description, register or plan.
4. A test or demonstration, such as an export test.
5. An independent audit or certificate, such as ISO 27001 or a Common Criteria EAL certificate.

Some properties can only be verified during the contract (continuity, change of control). These become *uitvoeringsvoorwaarden* and contract clauses with audit rights and exit routes, written in advance ([§6](#6-when-is-it-final-the-lock-points), "right first time").

**Existing public requirements that already make parts of SEAL measurable.** *Our mapping, to be validated:*

| SOV objective, framework wording | Measurable public requirement | Proof (as stated in the source) |
|---|---|---|
| SOV-2 Legal & Jurisdictional | VNG G11 "EU/EER-jurisdictie of gelijkwaardig beschermingsniveau"; G14 "Verplichting tot juridisch betwisten van datavorderingen" | Contract; Verklaring |
| SOV-4 Operational, "migration without lock-in" | VNG G07 "Volledige data-export inclusief metadata"; G09 "Contractueel vastgelegde exit- en migratievoorwaarden"; GIBIT art. 29 exit | Testrapport; Contract |
| SOV-5 Supply Chain, "sub-supplier visibility" | VNG S03 "Transparantie subverwerkers"; S09 "Meldplicht subverwerkers"; GIBIT art. 25 SBOM | Register; Rapport |
| SOV-7 Security & Compliance | Guidance: "EAL2 level security" (SEAL-2), "EAL 4-5" (SEAL-4) | Common Criteria certificate |

Even these public requirements often rest on weak proof ("Verklaring", "Contract"). That is why the tool should show the strength of the proof next to every requirement.

---

## 9. Public requirement sources (our building blocks)

| Source | Maintainer / status | Format | Why useful |
|---|---|---|---|
| **EU Cloud Sovereignty Framework** v1.2.1 + implementation guidance | European Commission | PDF | SEAL definitions, 8 SOV objectives, contributing factors per objective; the backbone for sovereignty requirements |
| **VNG Handreiking *Eisen aan gemeentelijke Cloudvoorzieningen*** (Jul 2026) | VNG, draft after market consultation | PDF (+ a spreadsheet "PvE en EMVI gemeentelijke cloud" referenced) | **59 requirements with ID, eis/wens, scope (generic / SaaS / PaaS-IaaS), risk, borging, bewijs, and what to deliver with the bid**, mapped to BBN1–3, plus EMVI guidance. A ready-made data model |
| **GIBIT 2025** | VNG, adopted 12 Feb 2026, voluntary terms for gemeenten | PDF | Contract clauses: art. 8 standards, 14 AI, 21–22 data rights and access, 25 SBOM, 26 takeover, 29 exit, 31 processor, 32 security (backup RPO 28h / RTO 16 work hours default), ch. IV open source (EUPL 1.2) |
| **ARBIT-2022 / ARVODI-2025** | Rijk | PDF / wetten.overheid.nl | Rijk equivalents (no SBOM or open-source article in ARBIT) |
| **BIO2 v1.3** | BZK / OBDO | Staatscourant | Supplier controls 5.19–5.23 |
| **Herziening rijksbreed cloudbeleid** (3 Jul 2026) | Rijk | PDF | Hard floors for the Rijk (EER+CH, TBB rules, exit plan) |
| **Forum Standaardisatie "pas toe of leg uit" list** | Forum Standaardisatie, mandatory policy | Web + **open data (CC0) with SPARQL endpoint** | Machine-readable standards; select by scope |
| **ICO Wizard** | CIP / PIANOo | Web tool, Word export | BIO-based security requirements for BBN 1–2. A precedent for a requirements generator |
| **Grip op SSD** v3.0 | CIP | PDF | Secure software development requirements |
| **VNG model verwerkersovereenkomst** | VNG Beheergroep VWO | Document | Standard GDPR annex |
| **Haven, Common Ground, GEMMA** | VNG | Web | Platform independence and architecture references |
| **Digitoegankelijk / EN 301 549 (WCAG 2.1 A and AA; update to 2.2 announced)** | Logius | Web | Legal accessibility floor |
| **PIANOo MVI criteriatool** | Rijkswaterstaat / PIANOo | Web tool | UX precedent: ready-made minimum requirements and award criteria per product group at three ambition levels (basis / significant / ambitieus), each with a unique number. Its own warning: "Het zonder nadere afweging overnemen van eisen en criteria is niet de bedoeling." |
| **TenderNed open data** | PIANOo, CC0 | Dataset + API (account needed); individual documents downloadable | Real tender texts to test against |
| **RVICTO-MDA 2026** (Rijk, TenderNed 414368) | Rijk framework agreement | Tender document | Example of SEAL used as a *wish* under the sub-criterion "Risico's/Kansen", not as a knock-out |

The VNG cloud requirements table has exactly the columns a "PvE + proof" output needs:

| ID | Eis/Wens | Toepassingsgebied | Risico | PvE-bepaling | Toelichting | Borging | Bewijs | Aan te leveren bij aanbesteding |
|---|---|---|---|---|---|---|---|---|
| G11 | Eis | Algemeen | R3 non-EU jurisdiction | EU/EER-jurisdictie of gelijkwaardig beschermingsniveau | Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming | Contractueel | Contract | Juridische structuur |

---

## 10. Lessons from the example tenders

**Gemeente Hilversum, Enterprise Service Bus (2026, open, ~€790k):**
- **Eis 3 "SEAL-4 conform het Cloud Sovereignty Framework"** is a single line with no method, objectives or proof. In NvI 1 (q28) a bidder asked whether all hardware must be European and whether a roadmap was allowed. The answer was informal ("Als de hardware voor Europese fabrikanten in Europa wordt geproduceerd valt dat onder Seal-4") and the roadmap question went unanswered. → *Requirements need a method, a per-objective breakdown and a stated proof.*
- **Eis 36–49 paste the Forum Standaardisatie list**, including Aquo (water management) and EML_NL (elections) for an integration bus. In NvI 2 (q54) the municipality explained the standards were included "omdat wel verwacht wordt van Opdrachtnemer dat die die standaarden kent". → *The eis type didn't match the intent (knowledge expectation, not knock-out). Scope-based selection fixes this.*
- **NvI 2 q55**: a bidder asked which security framework applies (BIO/BIO2, ISO 27001, NEN?) and which certifications are needed. Answer: "Zie paragraaf 3.6.4" (ISO 27001 or ISAE 3000). → *The security floor was ambiguous.*
- **Open-source knock-out (Eis 1)**: about 15 questions challenged proportionality and market access (NvI 1 q30–38, NvI 2 q49–54). A complaint was declared unfounded by the municipality's complaints desk. → *Every strict requirement needs a written rationale ready.*
- **Conformiteitenlijst**: a single "Ja" per chapter. → *There is no per-requirement accountability; a per-requirement list with proof would be an improvement.*
- Separately, the same municipality lost a court case (RBMNE:2026:1293, a different tender) for fixing a price formula after the deadline. → *Errors cannot be fixed later.*

**Gemeente Amsterdam, HenT hosting (2025–2026, restricted, €153m estimate, won by KPN):** no adopted sovereignty policy at the time, so **no hard sovereignty requirements**, only wishes and room in scope (repatriation from hyperscalers, sovereign on-premise hosting). Quality 60% / sustainability 10% / price 30%. → *Without a policy anchor, buyers fall back to wishes.*

**Rijk RVICTO-MDA (2026):** sovereignty demands are allowed per call-off for national-security or business-critical systems, scored under "Risico's/Kansen" with a reference to SEAL-0…4. → *A scored route is used in practice.*

---

## 11. The problem restated

> An inkoper knows **what they are buying** (scope) and **how sovereign it must be** (SEAL level, from step 2). They need a **complete, proportionate, legally sound and verifiable set of requirements** that they can paste into the tender, and they need to be able to explain every inclusion *and* every exclusion. "Verifiable" means the SEAL level has been translated into measurable criteria with a fixed proof before publication ([§8.5](#85-core-problem-seal-levels-are-not-yet-verifiable-requirements)).

**What "fidelity" means here:**
1. **Provenance**: every requirement text comes verbatim from a named public source (document, version, article/ID, URL, retrieval date). Nothing is invented.
2. **Deterministic selection**: the same inputs always give the same output. Rules are explicit and inspectable, not decided by a model.
3. **Explained exclusions**: every requirement that is dropped says why (out of scope for SaaS, below the SEAL level, not relevant to the purchase, covered by the general terms…). The challenge explicitly asks for this.
4. **Typed correctly**: geschiktheidseis vs knock-out eis vs gunningscriterium vs uitvoeringsvoorwaarde vs contractbepaling, because the type has legal consequences.
5. **Provable**: each requirement states its proof and when it must be delivered (with the bid, after provisional award, during the contract).
6. **Legally checked**: proportionality warnings, "of gelijkwaardig", no brands or origin-based knock-outs, legal floors always included.
7. **Measurable**: every sovereignty requirement can be tested pass/fail, or scored on a published scale, against a named proof. No requirement just says "SEAL-n".

---

## 12. Design implications (current thinking, not decided)

**Inputs:** SEAL level (and where it came from), optionally a per-objective vector; scope profile (e.g. SaaS / PaaS / IaaS / on-premise / hosting / development; module vs core system; personal data yes/no; integrations; contract value and term; buyer type Rijk vs gemeente, which picks ARBIT vs GIBIT and whether cloudbeleid applies); BIV/BBN for the security floor.

**Catalogue:** a structured, versioned requirement store. Per requirement: ID, verbatim text, source and version, SOV objective(s), minimum SEAL, scope tags, BBN, legal-floor flag, type, proof, moment of proof, and the rule that decides when it applies.

**Translation layer** ([§8.5](#85-core-problem-seal-levels-are-not-yet-verifiable-requirements)): for each SEAL level × SOV objective, the catalogue holds the measurable criteria that make that level concrete. Each has a test, a proof with its strength, a moment of proof, and the framework wording it serves. So "SEAL-3" in the tool expands into a list of checkable criteria, never into the bare label.

**Engine:** transparent rules (a decision table) produce *included*, *excluded with reason*, and *needs human decision*. An LLM may only help search sources and suggest candidates for the catalogue, always with a citation, never deciding.

**Output:** PvE text ready to paste, a per-requirement conformiteitenlijst, a proof list, an exclusion report, proportionality notes and motivation snippets, and contract clauses (exit, change of control, SEAL step-up options). Export to Word/Excel plus JSON.

**Demo cases** (the challenge asks for several): a *zaaksysteem* as SaaS for a mid-sized gemeente (the persona's case), a small module on a heavy level (the "you don't need the whole list" case), an ESB (Hilversum), and a hosting contract (Amsterdam).

**Quality check:** run our output against the requirements in the example tenders and the public VNG catalogue. The jury compares against the DACC library, so measure coverage.

---

## 13. Open questions for the challenge owners

1. May we cite the K1–K4 and D1–D4 definitions and the matrix cells publicly (pitch, repo)? What is their status?
2. How does the classificatietoets output (Kritiek/Kern/Ondersteunend; B/I 1–5; V three levels) translate into K and D?
3. Does "SEAL-n" mean a minimum on **every** SOV objective, or one overall level? Should SOV-8 (sustainability) count?
4. How do the DACC matrix, the VNG ALV classification system, the Handreiking's S1–S4 and BBN levels, and the BZK *referentiekader* relate?
5. Which scope dimensions do you see as most decisive for selection (delivery model, criticality of the component, data, contract value)?
6. Which legal floors must the tool always include (BIO2/Cbw, AVG, Wdo accessibility, Forum list, Rijk cloud policy)?
7. Gemeenten only (GIBIT), or Rijk too (ARBIT/ARVODI)?
8. Which cases will you bring, and in what form will the jury compare our set with the DACC library (coverage, precision, explanations)?
9. Should sovereignty appear as knock-out eisen, award criteria, or both, and is a per-objective minimum vector acceptable to inkopers?
10. What export format do inkopers actually paste into (Word, Excel, TenderNed, Negometrix/Mercell)?
11. Per SEAL level and objective, what proof will you accept: self-declaration, a contract clause, a document, a test, or an independent audit or certificate?
12. May "SEAL-n" be translated into a set of measurable knock-out criteria, or must a tender keep the framework's own questionnaire and judgement-based assessment, perhaps with the measurable criteria as award criteria?

---

## 14. Glossary

| Term | Meaning |
|---|---|
| Aanbesteding | Public tender |
| Aanbestedende dienst | Contracting authority |
| Aanbestedingsleidraad | Tender guidelines (the rulebook document) |
| Aanbestedingswet 2012 (Aw) | Dutch Public Procurement Act |
| ARBIT / ARVODI / GIBIT | Standard purchase terms: Rijk IT / Rijk services / gemeenten IT |
| BBN | Basisbeveiligingsniveau (BIO 1.x security level 1–3; dropped in BIO2) |
| BIO / BIO2 | Baseline Informatiebeveiliging Overheid (government security baseline) |
| BIV | Beschikbaarheid, Integriteit, Vertrouwelijkheid (availability, integrity, confidentiality) |
| BPKV / EMVI | Beste prijs-kwaliteitverhouding / economisch meest voordelige inschrijving |
| Bestek / PvE | Specification / Programma van Eisen (requirements) |
| Cbw | Cyberbeveiligingswet (Dutch NIS2 law, in force 15 Aug 2026) |
| Conformiteitenlijst | List where the bidder confirms unconditionally ("Ja") that it meets the eisen |
| DACC | Digitale Autonomie Competentiecentrum |
| Eis / wens | Requirement (knock-out) / wish (scored) |
| Gegadigde / inschrijver | Candidate / bidder |
| Geschiktheidseis | Suitability requirement on the supplier |
| Gids Proportionaliteit | Mandatory proportionality guideline |
| Gunning / gunningscriterium | Award / award criterion |
| NvI | Nota van Inlichtingen (official Q&A document) |
| Rectificatie | Formal correction of a tender notice |
| SEAL | Sovereignty Effective(ness) Assurance Level, 0–4 (EU Cloud Sovereignty Framework) |
| SOV-1…8 | The eight sovereignty objectives in that framework |
| Standstill / Alcatel-termijn | 20-day waiting period between award decision and contract |
| TBB | Te Beschermen Belangen (Rijk classification levels) |
| TenderNed | The government e-procurement platform |
| UEA | Uniform Europees Aanbestedingsdocument (ESPD) |
| Uitvoeringsvoorwaarde | Contract performance condition |
| VNG | Vereniging van Nederlandse Gemeenten |

---

## 15. Sources

**Challenge**
- Inkooptafel challenge page: https://alkem.io/onegov-hackathon/challenges/inkooptafel
- DACC: https://digitaleautonomie.pleio.nl/
- Amsterdamse dataclassificatietoets (beta): https://digitaleautonomie.pleio.nl/project/view/8af92b12-c274-4284-8441-c785eb77032e/beta-amsterdamse-dataclassificatietoets

**SEAL and EU**
- Cloud Sovereignty Framework v1.2.1: https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf
- Implementation guidance: https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en?filename=Cloud+Sovereignty+Framework+-+Implementation+guidance.pdf
- Commission explainer (1 Jun 2026): https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en
- CADA proposal COM(2026) 502: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026PC0502
- Directive 2014/24/EU: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32014L0024
- WTO GPA: https://www.wto.org/english/docs_e/legal_e/rev-gpr-94_01_e.htm

**Dutch policy**
- Visie Digitale autonomie en soevereiniteit: https://open.overheid.nl/documenten/c49a2705-3f3d-44be-8a7d-2cecd2183604/file
- VNG positionpaper (Oct 2025): https://vng.nl/sites/default/files/2025-10/position-paper-digitale-autonomie.pdf
- VNG Handreiking *Eisen aan gemeentelijke Cloudvoorzieningen* (Jul 2026): https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf
- VNG ALV 11 Dec 2026 papers: https://vng.nl/sites/default/files/2026-11/complete-set-vergaderstukken-najaars-alv-11-december-2026.pdf
- Rijk notitie *Verkenning Overheidsbrede Soevereine Clouddiensten* (11 Jun 2026): https://open.overheid.nl/documenten/cbd6e900-b7d2-4660-acfd-812ac04b91dd/file
- Herziening rijksbreed cloudbeleid (3 Jul 2026): https://www.tweedekamer.nl/downloads/document?id=2026D35295
- Toezichthouders, *De route naar digitale autonomie* (10 Jul 2026): https://www.rdi.nl/documenten/2026/07/10/de-route-naar-digitale-autonomie
- Unie van Waterschappen datastrategie: https://unievanwaterschappen.nl/wp-content/uploads/UVW_sectorale-datastrategie_new-v2.pdf
- Amsterdam Meerjarenstrategie Digitale Autonomie 2026–2030: https://amsterdam.raadsinformatie.nl/document/16563456/1/Meerjarenstrategie+Digitale+Autonomie+2026-2030
- Kathmann motion: https://www.tweedekamer.nl/kamerstukken/moties/detail?id=2025Z04719&did=2025D10895

**Security**
- BIO2 v1.3 (Stcrt. 2026, 7416): https://zoek.officielebekendmakingen.nl/stcrt-2026-7416-n1.html
- Cyberbeveiligingsbesluit (Stb. 2026, 189): https://zoek.officielebekendmakingen.nl/stb-2026-189.html
- BIO 1.04zv (superseded, BBN definitions): https://repository.officiele-overheidspublicaties.nl/externebijlagen/exb-2024-4985/1/bijlage/exb-2024-4985.pdf

**Procurement law and guidance**
- Aanbestedingswet 2012 (official): https://wetten.overheid.nl/BWBR0032203 (copy used: https://www.lawcat.nl/wetten/BWBR0032203)
- PIANOo thresholds: https://www.pianoo.nl/nl/regelgeving/drempelbedragen-europees-aanbesteden
- Gids Proportionaliteit (3rd revision): https://www.pianoo.nl/nl/regelgeving/document/12664/gids-proportionaliteit
- PIANOo on non-substantial changes: https://www.pianoo.nl/nl/inkoopproces/fase-2-doorlopen-aanbestedingsprocedure/aankondigen/niet-wezenlijke-wijziging
- Grossmann C-230/02: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62002CJ0230
- Borta C-298/15: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62015CJ0298
- Pressetext C-454/06: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62006CJ0454
- ECLI:NL:RBMNE:2026:1293 (Hilversum, post-deadline fix): https://omgevingsweb.nl/jurisprudentie/eclinlrbmne20261293-rechtbank-midden-nederland-20-03-2026-c-16-604070-kg-za-25-616/

**Requirement sources**
- GIBIT 2025: https://vng.nl/sites/default/files/2026-03/gibit-2025-artikelen.pdf
- ARVODI-2025: https://www.pianoo.nl/sites/default/files/media/documents/2025-03/arvodi-2025-maart2025.pdf
- Forum Standaardisatie list: https://www.forumstandaardisatie.nl/open-standaarden/verplicht ; open data: https://www.forumstandaardisatie.nl/open-data-lijst-open-standaarden
- ICO Wizard: https://www.pianoo.nl/nl/ico-wizard-voor-informatiebeveiligingseisen
- MVI criteriatool: https://www.mvicriteria.nl
- TenderNed data export: https://www.tenderned.nl/cms/nl/vraag/exporteer-data-uit-tenderned-voor-bijvoorbeeld-rapportages-analyses-archivering
- RVICTO-MDA tender document: https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/414368/documenten/13865234/content

**Context**
- ICC / Microsoft (heise, Jun 2025): https://www.heise.de/en/news/Microsoft-denies-mail-blockade-at-the-International-Criminal-Court-10429628.html
- ICC judges and banks (AP via US News, 12 Dec 2025): https://www.usnews.com/news/world/articles/2025-12-12/cut-off-by-their-banks-and-even-iced-out-by-alexa-sanctioned-icc-staffers-remain-resolute
- Solvinity takeover ban upheld (security.nl, Oct 2026): https://www.security.nl/posting/957588
