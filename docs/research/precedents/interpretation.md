# Precedents: what they mean for our build and pitch

*Written 9 December 2026 for the Inkooptafel team. Interprets the four factual summaries in this folder plus `docs/challenge-brief.md`. Deadline: Thursday 10 December, 14:00, via Alkemio.*

## Bottom line

1. No precedent does our exact job (select requirements by sovereignty level and scope, with a reason for every exclusion). The closest ones match on one dimension only, and the searches had stated coverage limits.
2. The closest match is Faiber's "Explainer-as-Code", winner of OneGov #1: a rules engine decides and a generated explanation follows. That is our architecture. It is one case, reported by the winner itself.
3. No OneGov edition has published jury criteria or jury names. "What wins" is inference from the stated themes: open source, public values, explainability, reuse inside government.
4. Our first gate is the challenge owners (VNG Realisatie, DACC / AMS Institute), who pick the best team per challenge. Build for their checklist: coverage against their library, a reason per exclusion, a source per requirement.
5. Build order: sourced catalogue → rule table and engine → one screen with included / excluded with reason / your decision → export → three cases. GreenPT comes last.
6. Demo the difference in numbers: same SEAL level, different scope, fewer requirements, each dropped one with its reason. Then run it twice and show the identical result.
7. Use GreenPT only outside the decision: to find candidate requirements in public sources at build time (human-approved, with citation), and to explain in plain Dutch a decision the rules already made. Show an "AI uit" switch that leaves the selection unchanged.
8. Borrow three patterns: catalogue → profile → resolved set (OSCAL), a rule-based check of requirement text for known mistakes (Strimco), and stating your limits openly (the Gaia-X 2026 winner did).
9. Position the tool as the missing scope filter after the owners' own tools, able to load DACC's own library, open source, and timely for the VNG ALV vote on 11 December.
10. Ask the owners today: how they compare output with the DACC library, whether gunningscriteria are expected (the public event text says so), and whether the AI explanation layer is acceptable.

**Tags used below.** **[snippet]** = rests on a search snippet the readers did not open. **[unverified]** = marked unverified in a summary or the brief. **[inference]** = my reading, not stated in a source. **[checked today]** = I opened the page myself on 9 Dec 2026 (two pages only, listed in §6).

---

## 1. Similarity to our challenge (ranked)

| # | Precedent | Similarity | Similar on | Not similar on | Result |
|---|---|---|---|---|---|
| 1 | **Faiber, "Explainer-as-Code"** (OneGov #1, Feb 2026, PGGM challenge) | **High** | Mechanism (rules-as-code engine decides; explanation generated from the computed result). Series and organisers, including VNG Realisatie | Problem (pension choice), users (citizens) | Winner, per Faiber's own article [checked today] |
| 2 | **Strimco** (Ukraine–Estonia AI/GovTech Hackathon, Jun 2026, Prozorro challenge) | **High** on problem, **medium** on mechanism | Problem (quality of procurement documents before publication), users (procurement staff), challenge owner on the jury | Mechanism: it checks existing documents for errors, ambiguous requirements and risky provisions; it does not select. Technology not stated | 1st place, €7,500 |
| 3 | **"Regulator"** (Microsoft & CCI challenge, Sep 2026, SCuBA/OSCAL track) | **High** on mechanism only | A profile step selects a subset of a control baseline ("the full baseline, or only BOD 25-01 mandatory policies") and outputs machine-readable evidence | Domain, users, jury | No prize result stated. The $10,000 went to a disaster-recovery resource finder |
| 4 | **Hankelooja** (Estonia) and **GovTech4All** tender drafting (Iceland) | **Medium** | Users and document type (technical descriptions, evaluation criteria for tenders) | Mechanism is the opposite: generative AI trained on past tenders. Not hackathon outputs | In development. "Up to 70%" drafting time saved is the developer's own figure |
| 5 | **Gaia-X hackathons**: #7 1st (SHACL checks an ISO 27001 credential), #8 2nd (RDF and SHACL driven certification), #9 1st (LLM agents plus knowledge-graph reasoning) | **Medium** | Theme (sovereignty, compliance), mechanism (declarative rules check evidence; LLM kept apart from the symbolic check) | Users (cloud providers and developers, not buyers). Supply side, not demand side | Winners in 2024, 2025, 2026 |
| 6 | **Zuid-Holland AI hackathon** (Feb 2025, AI.Co.NL) | **Medium** on organiser ecosystem | Provincie Zuid-Holland host, VNG Realisatie's GROEI programme, theme of not depending on one hyperscaler (Haven), an app store that shows which conditions each app meets. An Alkemio initiator is named [snippet] | Mechanism, problem | No winner stated. A demo led to the EuropAI project proposal |
| 7 | **Open Inkoopdata App Challenge** (BZK + Open State, 2023–24) | **Medium** on domain | Dutch public procurement, government jury, published criteria (open-source licence required, reuse of open data, feasible plan) | Mechanism (data app), format (months, €25,000 budget) | Winner "AI Tenderportaal" [snippet]; delivery not confirmed |
| 8 | **OneGov #2 winners** (Jun 2026, four teams) | Organiser **high**, rest **unknown** | Same series; "open-source AI-oplossingen die zij in 48 uur bouwden"; one winner per challenge | Problems differ (bereavement admin, synthetic population, drinking water, skill library). Team names and technology not found. "Team Navaro" is [snippet] | Four winners pitched at GovTech Day, 11 Jun 2026 |
| 9 | **DINUM HackDays 2025** (Paris) | **Low to medium** | Sovereignty theme, 3-minute first pitch round, a Dutch government open-source lead on the jury | Winners were integrations into an existing open-source suite; none selects or checks requirements | Winners published |
| 10 | **GovTech Singapore {build}** procurement projects (AuditMate, EvalAI, Procurement Buddy) | **Low to medium** | Users (procurement and legal staff) | Internal six-week format | Project list is [snippet] |
| 11 | KNAB Latvia 2025, EU Datathon 2022, Taiwan 2020, ProZorro 2018 | **Low** | Procurement as a field | They analyse procurement data for fraud, transparency or bidder counts | n/a |
| 12 | Hackathon Open Overheid 2025 | **Low** | Dutch government jury with weighted criteria | Topic (Woo) | Winner not found |

**Reading of the table [inference].** Nobody has shown a level-and-scope selector for sovereignty requirements at a hackathon the readers could find. That is good for novelty and bad for evidence: there is no proven winning formula to copy. The nearest non-hackathon tools (ICO Wizard, PIANOo MVI criteriatool, the VNG Handreiking table) are already in the challenge brief §9 and are closer to our product than any hackathon entry.

---

## 2. What wins in the OneGov series

### Evidence

| Fact | Source status |
|---|---|
| Organisers across editions: GovTech NL, Digicampus, VNG (Realisatie), Provincie Zuid-Holland, Gemeente Den Haag, Platform AI & Overheid, The Hague Tech | Fetched pages |
| Edition 1 theme: open source AI "voor een transparante en slagvaardige overheid"; focus "niet alleen op de techniek, maar juist op publieke waarden, ethische kaders en schaalbaarheid binnen de overheid" | Fetched |
| Edition 1 winner Faiber built three parts, in this order: "Rules-engine voor scenariovergelijking", "Geautomatiseerde uitleg", "Toegankelijke output" (script and video). Faiber's own conclusion: "uitvoerbaarheid en uitlegbaarheid hand in hand" | [checked today] |
| Edition 2: one winning team per challenge, described as open-source solutions built in 48 hours, then given a stage at GovTech Day | Fetched |
| Edition 3 theme asks "Welke rol speelt open source daarin?" and how to avoid dependence on "één partij of platform" | Fetched |
| Edition 3 process: technical jury gives feedback via Alkemio in the first round; "De challenge owners kiezen per challenge het beste team"; then finals and "Juryberaad" | Fetched (Alkemio programme) |
| Edition 3, day 2: Hack Safari for guests at 11:00, before the 14:00 deadline | Fetched |
| Jury criteria, jury names, prize amounts: not published for any edition | Not found |

### Inference (mine, with confidence)

| Inference | Confidence | Why |
|---|---|---|
| The challenge owners are the judges that matter first. Their stated needs on the challenge page are the real scoring sheet | High | The programme says they pick the best team per challenge; no other criteria exist |
| A deterministic rules core with a generated explanation on top is a shape this series has rewarded | Low to medium | One winner, self-reported; we do not know the other finalists or why the jury chose it |
| Open source is expected, not a bonus | Medium to high | Named in the theme of all three editions and in the edition 2 winner description |
| A working, clickable demo counts more than slides | Medium | "48 uur gebouwd" wording; the neighbouring Zuid-Holland event's motto "schrijf geen memo, maak een demo" comes from the same organiser circle, which is association, not proof |
| Output a non-technical person can use matters | Medium | Faiber's third component was accessible output; our persona says "Ik wil weten wat ik mag eisen" |
| A credible path to adoption helps | Medium | Edition 2 winners got a conference stage; the 2025 Zuid-Holland demo became a funded proposal. DACC is described as still in its start-up phase [snippet], so a tool it could adopt is plausible |

**What we cannot say.** We cannot claim rules-as-code "wins consistently": edition 2 winners' technology is unknown.

---

## 3. Patterns in comparable solutions, and what they suggest

| Pattern | Seen in | Mechanism | What it suggests for us |
|---|---|---|---|
| **Check the document before it is published** | Strimco (won). Also AuditMate [snippet], Brazil's "Alice", Hansel pilots (not hackathons) | AI reads tender text and flags errors, ambiguous requirements, risky provisions | Add a small **rule-based** check on the result and on pasted requirement text: bare "SEAL-4" with no method or proof, a brand name, a standard without "of gelijkwaardig", a standard outside the scope. These checks are deterministic, so they stay inside the challenge rule |
| **Generate drafts from past tenders** | Hankelooja, GovTech4All, KaizenIQ (US) | Generative model over earlier tenders | This is the automated form of what our persona does by hand ("copies parts of earlier tenders"). Their own reported lessons are "decision support rather than automation" and "trust, safety and legal compliance". Our contrast: we select from authoritative sources by rule, we do not imitate earlier tenders. Say it without attacking those tools |
| **Compliance as code: catalogue → profile → resolved set** | OSCAL; "Regulator" selected a baseline subset in its profile step | A fixed catalogue of controls with IDs; a profile states what is included, excluded or adjusted; a resolved baseline is the output | This is our design in standard vocabulary. Use the three words on a slide. Do not implement OSCAL now; export JSON with catalogue version, rule version and inputs. Note: the include / exclude / alter structure of OSCAL profiles is my background knowledge, not from the summaries |
| **Declarative rules check evidence; LLM kept outside the check** | Gaia-X #7, #8, #9 winners | SHACL shapes validate certificates and service descriptions; in 2026 LLM agents handled language while knowledge-graph reasoning did the checking | Supports our split: language model for text, rules for decisions. Also supports a proof column per requirement (certificate, statement, audit) as structured data, so bids could later be checked per requirement |
| **State limits openly** | Gaia-X #9 winner listed "TRL 4" and "Only PaaS and SaaS are demonstrated" | n/a | One honest "what this does not do yet" slide is safe and fits a fidelity-first story [inference] |
| **Visible conditions per item** | Zuid-Holland app store prototype ("Is er … een DPIA uitgevoerd?") | Each item shows which conditions it meets | Same idea as showing, per requirement, its source, type and proof |
| **A human problem beats plumbing** | The OSCAL entry did not take the single Microsoft/CCI prize; a disaster-help finder did | n/a | Lead with the inkoper, not with the engine [inference from one event] |

### Design consequences for "selection with full traceability, no LLM in the decision"

1. **Rules as data.** Each catalogue row carries its own condition (minimum SEAL, scope tags, buyer type). One small pure function evaluates it. No rule lives in a prompt.
2. **Three outcomes.** Included, excluded with reason, needs your decision. The third bucket is where judgement is honest instead of hidden.
3. **Closed list of reason codes** for exclusions, for example: below the chosen SEAL level; not applicable to this delivery model; not relevant to this type of system; already covered by the general terms (name the GIBIT article); duplicate of a stricter requirement. Each exclusion shows the code, the rule ID and the input value that triggered it.
4. **Provable determinism.** Print a hash of inputs + catalogue version + rule version + result in the export. Run twice in the demo.
5. **Verbatim text.** Requirement text is copied from the source and never rewritten by a model. Every row has document, version, ID or page, URL.
6. **The LLM has two places only**, see §4.4.

---

## 4. Implications for the next 26 hours

### 4.1 Build order

| Order | What | Why first | Done when |
|---|---|---|---|
| 1 | **Catalogue** of sourced requirements with type, scope tags, minimum SEAL, proof and moment of proof. Start from the VNG Handreiking table (it already has eis/wens, scope and proof), then EU framework factors per objective, BIO2 5.19–5.23, GIBIT clauses, Forum standards by scope | The jury compares output with the DACC library. Coverage and correct sources are the product; the rest is presentation | Enough rows that the three cases give clearly different sets. Quality over count |
| 2 | **Rule table and engine** with reason codes and the three outcomes | Small, and it is the claim we make | Same input gives same hash |
| 3 | **One screen**: inputs on the left (SEAL level, where it came from, scope), three tabs on the right, a source card per requirement | The challenge page asks for a tool an inkoper can use; the public text says "eenvoudige beslishulp" | A stranger can run a case without help |
| 4 | **Export**: PvE, per-requirement conformity list with proof, exclusion report. Excel first, Word if time | The challenge asks for exportable output | File opens and reads well |
| 5 | **Three cases as fixed inputs** (zaaksysteem as SaaS, small module at a high level, ESB or hosting) with a visible difference between them | The challenge asks for several cases | Switching case changes the counts |
| 6 | **Coverage figure** against the public VNG catalogue and the example tenders | A number the owners can relate to their own check | One honest percentage plus what is missing |
| 7 | **GreenPT explanation layer** and the **rule-based text check** | Adds the bonus prize route and a strong "before / after" moment, but neither is needed to meet the challenge | Works with "AI uit" giving the identical selection |
| 8 | **Public repo**: licence (EUPL-1.2 fits Dutch government practice and GIBIT chapter IV), README, catalogue as open data | Series values open source | Link on the last slide |

**Timing.** Have something clickable by **11:00 on day 2**: guests walk round on the Hack Safari then, and challenge owners may be among them [inference]. Freeze features at 12:00. Use 12:00–13:30 for slides and a recorded backup of the demo. Submit by 13:30, not 14:00.

### 4.2 What to demo (about 90 seconds)

1. The persona's case: zaaksysteem, SaaS, mid-sized gemeente, SEAL level given by step 2. Show "where the level came from" as a recorded field.
2. One number: "the full list for this level is N requirements; for this purchase it is M; K were left out, each with a reason."
3. Click one excluded requirement: reason code, rule, the input that triggered it.
4. Click one included requirement: verbatim text, source and version, type (eis or gunningscriterium), proof and when.
5. Switch to the small-module case at the same level: the counts drop again.
6. Export. Run again. Same hash.
7. Flip "AI uit": the selection does not change, only the plain-language explanation disappears.

Optional, strong if it works: paste one single-line "SEAL-4" requirement and one out-of-scope standard, and let the rule-based check flag both. The brief documents a real tender where these caused bidder questions. Those documents are public, but present it as a common pattern, not as one municipality's mistake.

### 4.3 The three minutes

| Time | Say |
|---|---|
| 0:00–0:25 | The persona's sentence: "Ik wil niet weten wat autonomie is. Ik wil weten wat ik mag eisen." Today she gets every requirement for a level and crosses out by hand, or copies an old tender. |
| 0:25–0:40 | One sentence: we turn a SEAL level plus what you are actually buying into a requirement set you can paste, where every requirement has a source and every omission has a reason. |
| 0:40–2:10 | The demo above. |
| 2:10–2:35 | Why you can trust it: rules decide, not a model; same input, same output; text is verbatim from public sources; our coverage against the public VNG catalogue is X%. |
| 2:35–3:00 | What happens next: the rules and catalogue are open source; DACC can load its own library into the same format; it fits the classification approach the VNG ALV votes on tomorrow. Name one limit honestly. |

Use 5 or 6 slides, not 10. The live tool is the middle of the pitch.

### 4.4 GreenPT without breaking the rule

**What GreenPT is [checked today, greenpt.com/nl]:** hosted in Europe on green power, no training on inputs, an OpenAI-compatible API, open-weight models, energy and CO₂ shown per prompt in its chat. The models listed are from labs outside the EU (GLM, Kimi, DeepSeek, Qwen, Gemma). So the hosting is European but the model origin is not: do not call it "sovereign AI" or attach a SEAL level to it.

The challenge page allows an LLM to "help find and order requirements in sources, as long as every requirement keeps its source and every decision stays testable".

| Use | Allowed? | How to keep it safe |
|---|---|---|
| **Build time: find candidate requirements in public PDFs** | Yes, this is the permitted use | Each candidate keeps a page citation; a team member approves it; the row records "found with AI, checked by a person" |
| **Run time: plain-Dutch explanation of an inclusion or exclusion** | Yes [inference; confirm with owners] | Generated from the reason code and the source text, after the rules ran; labelled "AI-toelichting"; the "AI uit" switch proves it does not affect the set. This mirrors Faiber's winning structure |
| **Search in the catalogue** ("do we have something on exit?") | Yes, it is finding and ordering | Returns catalogue rows with their sources, nothing new |
| Suggesting scope tags from a free-text description | **Avoid** unless the owners agree | Scope drives selection, so this is one step from "the model selects" |
| Choosing the SEAL level, the classification, which requirements apply, or eis versus wens | **No** | Stated boundary |
| Rewriting requirement text | **No** | Breaks verbatim provenance, which is our fidelity claim |

For the bonus prize [inference, criteria unknown]: make the GreenPT use visible and meaningful, say why a European-hosted open-weight model fits a tool about autonomy, and, if the API returns it, show the energy used per explanation (it links to SOV-8). Check docs.greenpt.ai for whether the API exposes that. Keep Alkemio-only material out of every prompt, per the repo rule.

### 4.5 Positioning against the likely values

- **Extend, do not replace.** The owners already have tools for steps 1 and 2. We take their output as input and add the scope filter their own challenge text says is missing.
- **Library-agnostic.** We never saw the DACC library. Turn that into a feature: the engine works on any catalogue in our format, so they can load theirs.
- **Country-neutral and functional.** Requirements are about enforceable EU law, key control, exit and operations, not about a supplier's nationality. This matches cabinet policy and avoids looking like a "ban vendor X" tool.
- **Expect "how is this different from…".** One sentence each, from the brief: the DACC tool shows all requirements for a level; ATLAS selects by profile only; the Soeverein-app is a self-assessment; the ICO Wizard covers security only. Ours filters by scope and explains what it leaves out.
- **Never claim coverage of the DACC library.** We can only measure against public sources.

---

## 5. Risks, gaps and things to verify

### Thin, contradictory or snippet-only evidence

| Item | Problem | Effect on our conclusions |
|---|---|---|
| Jury criteria for OneGov #1, #2, #3 | Not published | All of §2 "inference" could be wrong |
| Faiber as "the" winner | Self-reported; other finalists unknown; unclear whether it was the overall winner or best of its challenge. That its challenge was the "Rules as Code" one is likely (the article is tagged Rules as Code) but not stated | The architecture precedent is one data point |
| OneGov #2 winners | Team names, technology and challenge owners not found; "Team Navaro" [snippet] | Cannot generalise about what won |
| Participant counts for edition 2 | 150 versus 200 in different sources | None |
| Strimco | Technology and jury criteria not stated | We know what it did, not how or why it won |
| "Regulator" not winning | Inferred from its absence in Microsoft's post; the repo states no result | Weak support for "human story beats plumbing" |
| Hankelooja's 70% | Developer-reported | Do not quote it as fact |
| AI Tenderportaal as winner; Singapore project list; DACC "start-up phase"; Alkemio initiator at the 2025 hackathon | [snippet] | Colour only; do not put on slides |
| Gaia-X criteria | Written for a developer community | Transfer to our jury is limited |
| No sovereignty-requirements hackathon found | Searches had stated limits (few event pages returned, LinkedIn only as snippets) | "No precedent" means "none found" |
| **SEAL level names differ between our own documents** | The brief gives SEAL-3 as "Digital Resilience" (framework v1.2.1); the sovereignty summary quotes "Technological Sovereignty" from the Commission document it fetched; SEAL-2 wording also differs slightly | **Check the PDF before any SEAL name goes on a slide or into the tool** |
| "48 criteria in eight categories" | In the Commission explainer per the summary; not in the brief | Useful as a coverage yardstick if confirmed |
| Event times | Sources differ on end times | Follow the Alkemio programme |
| **Public event text versus challenge page** | Public text: "praktische eisen, gunningscriteria en een eenvoudige beslishulp". Challenge page (per the brief): a targeted requirement set with explained exclusions. The team has decided on a full PvE plus proof | Risk of building too much and of missing award criteria. Include at least a few gunningscriteria / wensen and keep the screen simple |
| GreenPT bonus prize | Amount and criteria not found | Ask GreenPT directly |

### Verify with the challenge owners (in this order)

1. **How will you compare our output with the DACC library**: coverage, precision, or the quality of the exclusion reasons? On which cases?
2. **Eisen only, or gunningscriteria too?** How simple should the "beslishulp" be?
3. **Is an AI-written explanation acceptable** if it comes after a deterministic selection and can be switched off? And AI-assisted extraction into the catalogue with human approval?
4. **Which scope dimensions decide most** (delivery model, type of system, data, contract value)?
5. **Does "SEAL-n" mean a minimum on every objective** or one overall label?
6. **Will you share the column layout of your library** (not its content), so our catalogue format can load it?
7. To GreenPT: what the bonus prize is judged on.

The longer list in the brief §13 still stands; these seven change what we build tonight.

---

## 6. What I checked myself

Two pages, both opened on 9 December 2026, because key conclusions rest on them:

- https://faiber.nl/nieuws/faiber-wint-eerste-onegov-ai-hackathon/ : confirms the three-part structure (rules engine, automated explanation, accessible output) behind conclusion 2.
- https://greenpt.com/nl (redirect from greenpt.ai) : confirms European hosting, open-weight models, OpenAI-compatible API and per-prompt energy display behind conclusion 7.

Everything else comes from the four summaries and the challenge brief.
