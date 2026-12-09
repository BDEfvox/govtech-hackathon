# Legal and policy rules for using an AI decision model (GreenPT Metis-style) in Dutch government work, as of 9 Dec 2026

Method note: ~20 tool calls (searches, page fetches, local PDF extraction). Several pages were fetched via a summarising tool, so quotes are paraphrases unless marked. Law-firm summaries are secondary; the Official Journal text of Regulation (EU) 2026/1744 was NOT read directly. No bot-check/captcha blocks were met. Items without a source are in Gaps, not in findings.

## 1. GDPR/AVG Art. 22: SCHUFA, AP advice, meaningful human intervention

### Takeaway
After SCHUFA (C-634/21, 7 Dec 2023), producing a score can itself be an "automated decision" if a third party relies on it heavily, so a human signing off on the score does not automatically take the process out of Art. 22. The AP (10 Oct 2024) accepts automated risk selection only if the human intervention is "betekenisvol": the official must understand how the algorithm works and be able to assess whether the selection is justified. A Metis-style "high certainty = act automatically" pipeline is the exact pattern Art. 22 targets.

### Cited Findings
- CJEU (First Chamber) judgment of 7 Dec 2023, C-634/21 SCHUFA Holding (Scoring), ECLI:EU:C:2023:957: creating a credit score can be automated individual decision-making under Art. 22 where third parties rely strongly on it for their decision, even though a human formally takes the final decision — [Verfassungsblog "To score is to decide"](https://verfassungsblog.de/to-score-is-to-decide/); [A&O Shearman NL](https://www.aoshearman.com/insights/ao-shearman-in-the-netherlands/102k8l4/cjeu-rules-that-a-credit-score-constitutes-automated-decision-making-under-the-gd); [Thomas Helbing hub](https://www.thomashelbing.com/en/wissen/dsgvo-hub/rechtsprechung/1.4.32-eugh-schufa-scoring); original at [EUR-Lex summary](https://eur-lex.europa.eu/eli/C/2024/913/oj/eng)
- AP advice to the Staatssecretaris Fiscaliteit, "Advies artikel 22 AVG en geautomatiseerde selectie-instrumenten", dated 10 Oct 2024 (kenmerk 2024-011279), applies SCHUFA to Dutch practice without weakening it — [AP advice (copy on Eerste Kamer site)](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document); Staatssecretaris Struycken's reaction says AP does not read the judgment less strictly than the CJEU — search-result summary of [Kamerbrief 6 Mar 2025, Kamerstuk 32761 nr. 314](https://eerstekamer.nl/behandeling/20250306/brief_regering_toezegging/document3/f=/vmljlkejj4zz.pdf) (PDF itself unreadable via fetch; only metadata/title confirmed)
- AP (text read locally): automated risk selection is allowed without specific legislation if used only so that officials can assess with "betekenisvolle menselijke tussenkomst" whether consequences for the person are needed; if only the computer decides whether there are consequences, a specific legal basis is needed — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- AP: "Betekenisvolle tussenkomst vereist dat de behandelend ambtenaar weet hoe het geautomatiseerde proces (selectieregel/algoritme/technologie) werkt en begrijpt hoe en op welke wijze deze (de totstandkoming) van het uiteindelijke besluit vormt en beïnvloedt." — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- AP: if in practice only the computer decides (e.g. whether a home visit happens) and the official does not know how the algorithm works, it remains a fully automated, profiling-based decision that is unlawful without a specific legal basis — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- AP: automated decision-making must be "kenbaar, transparant en uitlegbaar" for the data subject, and Art. 22 compliance must be integrated in the DPIA; the risk of discriminatory processing must be investigated beforehand and reassessed periodically — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- AP: the human must be able to judge whether the selection is justified in the individual case; intervention that is only formal is not enough (also noted in an NJ annotation) — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document); [IViR annotation NJ 2024/334](https://ivir.nl/publicaties/download/Annotatie_NJ_2024_334.pdf) (annotation not read in full; secondary-source summary)
- AP: if a risk-selection output is stored/shared for other uses without meaningful human intervention, that quickly counts as a significant effect and is forbidden without a specific statutory provision — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- Critical academic view: AP advice on Art. 22 is in places hard to follow — [search summary pointing to Leiden Univ. commentary](https://scholarlypublications.universiteitleiden.nl/access/item%3A4245478/view) (not read)
- The user brief mentions "later case law" (post-SCHUFA, e.g. C-203/22 Dun & Bradstreet Austria, Feb 2025, on explanation rights) — an IAPP overview exists: [IAPP key takeaways from CJEU ADM rulings](https://iapp.org/news/a/key-takeaways-from-the-cjeus-recent-automated-decision-making-rulings); content not fetched.

### Inferences
- A Metis probability fed into a municipal/ministry workflow is a "score" under SCHUFA logic if the case handler (or a downstream body) strongly relies on it. Design should assume Art. 22 can apply to any score that is hard to deviate from, not only to "auto-approve" paths.
- "Low certainty goes to a human" does not make the "high certainty = automatic" branch lawful: that branch is fully automated and needs an Art. 22(2) exception (Dutch UAVG/Awb basis) plus safeguards. For a prototype: only use the score to prioritise/route, never to auto-decide on individuals.
- Under AP's reasoning the human must come between the algorithm output and the consequences, know the model, and be able to override. Automation bias (rubber-stamping) would defeat "meaningful".

### Gaps
- I did not read the SCHUFA judgment text itself or later CJEU rulings (e.g. Dun & Bradstreet, C-203/22) in full; descriptions rely on secondary sources.
- Exact AP wording on what counts as a "besluit" for scores relied on by others was seen only in the advice's tax-selection context.
- AP's own web guidance page on automated decision-making was not located.

## 2. EU AI Act: high-risk uses, deployer duties, timeline, transparency

### Takeaway
Procurement/tender scoring is not an Annex III category in itself; the relevant Annex III category for municipalities is 5(a) (eligibility for public benefits/services, including routing applications to the right authority per the Commission). The Digital Omnibus (Reg. (EU) 2026/1744) is now law: Annex III high-risk obligations apply from 2 Dec 2027, and public-authority systems already in use before 2 Aug 2026 have until 2 Aug 2030.

### Cited Findings
- Political agreement on the Digital Omnibus on AI reported 7 May 2026 — [Loyens & Loeff](https://www.loyensloeff.com/nl/insights/news--events/news/Digital-Omnibus-on-AI-what-is-changing-in-the-EU-and-what-this-means-for-your-compliance-strategy/)
- Council final approval 29 June 2026 — [Council/EEAS page](https://eeas.europa.eu/delegations/chile/artificial-intelligence-council-gives-final-green-light-simplify-and-streamline-rules_en)
- Published as Regulation (EU) 2026/1744 (dated 8 July 2026; amends 2024/1689, 2018/1139, 2023/1230) in the Official Journal on 24 July 2026; in force 27 July 2026 — [Cuatrecasas](https://www.cuatrecasas.com/en/global/intellectual-property/art/digital-omnibus-ai-has-been-published); [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act); [Lewis Silkin](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today?page=312) (publication/in-force dates came via a search summary; not checked on EUR-Lex)
- Final dates: Annex III / Art. 6(2) stand-alone high-risk: 2 Dec 2027 (was 2 Aug 2026); Annex I / Art. 6(1) product-embedded: 2 Aug 2028; systems placed on the market before the date are caught only if substantially modified afterwards — [Orrick](https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)
- Public-sector grandfathering: high-risk systems put into use by public authorities before 2 Aug 2026 must comply by 2 Aug 2030 — [Orrick](https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes); [Dutch Algoritmekader timeline](https://algoritmes.overheid.nl/nl/algoritmekader/ai-verordening/tijdlijn-ai-verordening)
- Dutch Algoritmekader timeline (reflects Omnibus): 2 Feb 2025 prohibitions + AI literacy; 2 Aug 2025 GPAI; 2 Aug 2026 transparency (Art. 50) etc.; 2 Dec 2026 Art. 50(2) deadline for generative systems already on market, plus new bans on non-consensual intimate imagery and CSAM; 2 Dec 2027 high-risk; 2 Aug 2028 product-embedded — [Algoritmekader tijdlijn](https://algoritmes.overheid.nl/nl/algoritmekader/ai-verordening/tijdlijn-ai-verordening)
- Commission AI Act Service Desk reading of Annex III 5(a): systems used to determine whether benefits/services are granted, denied, reduced, revoked or reclaimed by authorities; examples include analysing benefit applications for fraud indicators and a system that determines which authority should assess an application (the latter falls within 5(a) because it supports evaluation of an application) — via search summary of [AI Act Service Desk](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-27) (exact page text not fetched; verify)
- Commission draft guidelines on high-risk classification published 19 May 2026, consultation to 23 June 2026; contain a section on 5(a) — [Commission library](https://digital-strategy.ec.europa.eu/en/library/draft-commission-guidelines-classification-high-risk-ai-systems); [DLA Piper](https://www.dlapiper.com/insights/publications/2026/06/eu-commission-draft-guidelines-on-classification-of-high-risk-ai-systems-key-points). Final version status not verified.
- Art. 27 FRIA: applies to public bodies and private entities providing public services, and to deployers of Annex III 5(b)/(c) systems; assessment before first use; results notified to the market surveillance authority via template; can cross-refer to a DPIA — [AI Act Service Desk Art. 27](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-27); [Addleshaw Goddard on draft FRIA template](https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/technology/eu-ai-act-commission-publishes-draft-fundamental-rights-impact-assessment-template/) (summarised via search)
- AP position on FRIA (Binnenlands Bestuur, 17 Aug 2026): government bodies must assess in advance the fundamental-rights impact; cannot copy another organisation's FRIA; a result obligation; differs from DPIA; AP expects many predictive/risk-signalling algorithms to be AI systems needing EU database registration; AP pilot with ~10 organisations Oct to mid-Dec 2026; closing session Feb 2027; FRIA mandatory from 2 Dec 2027 — [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/ap-bereid-je-voor-op-verplichte-ai-grondrechtentoets)
- Registration: providers must still register in the EU database even where they self-assess as not high-risk (Omnibus kept/reinforced this) — [Loyens & Loeff](https://www.loyensloeff.com/nl/insights/news--events/news/Digital-Omnibus-on-AI-what-is-changing-in-the-EU-and-what-this-means-for-your-compliance-strategy/)
- Art. 26 deployer duties (human oversight by competent staff, use per provider instructions, log retention) and the link to Art. 14 — described in [Taylor Wessing deployer obligations PDF](https://taylorwessing.com/-/media/taylor-wessing/files/uk/2024/eu-ai-act-obligations/2409_obligations_on_deployers.pdf) and [artificialintelligenceact.eu Art. 26](https://artificialintelligenceact.eu/article/26/) (listed in results, not fetched in full)
- Transparency (Art. 50): Art. 50 applies from 2 Aug 2026; grace until 2 Dec 2026 for generative systems already on market (Art. 50(2) marking) — [Algoritmekader tijdlijn](https://algoritmes.overheid.nl/nl/algoritmekader/ai-verordening/tijdlijn-ai-verordening); [Orrick](https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)
- AI literacy (Art. 4) has applied since 2 Feb 2025 — [Algoritmekader tijdlijn](https://algoritmes.overheid.nl/nl/algoritmekader/ai-verordening/tijdlijn-ai-verordening). Whether the Omnibus softened Art. 4 was not confirmed (Orrick page silent).
- Omnibus also: bias-detection special-category data processing allowed under strict necessity (no duty to test) — [Orrick](https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)

### Inferences
- A Metis use that routes benefit/permit applications to teams is arguably 5(a) high-risk per Commission's own example. Routing internal questions/documents not tied to a natural person's eligibility is probably not.
- Procurement bid scoring concerns legal entities and is not an Annex III category as far as I found; it would still be bound by procurement law and GDPR where personal data appear (e.g. named staff in tenders). Not independently confirmed against the Annex text.
- Transparency duty relevant to a chat-style/"talk to citizens" interface (Art. 50(1)) is separate from Metis-style classification; a classifier returning probabilities mostly triggers Art. 26/27 if high-risk, not Art. 50.
- A hackathon prototype is "placed in use" only if deployed in real operations; a sandbox demo on synthetic or public data is outside deployer obligations in practice (my inference; not sourced).

### Gaps
- I did not read the Annex III text or Art. 6(3) derogation (narrow procedural/preparatory tasks) from EUR-Lex. Art. 6(3) is relevant to triage and should be checked.
- Official Journal text of 2026/1744 not read; whether FRIA/Art. 26 changed, and the exact grandfathering wording ("substantially modified"), rest on law-firm summaries.
- Dutch AI Act implementing act (Uitvoeringswet) status and designated authorities: not found.
- Final status of the Commission high-risk guidelines as of Dec 2026: not found.

## 3. Dutch-specific rules and guidance

### Takeaway
The Algoritmeregister is government policy, not (yet) a statutory duty for all algorithms; impactful and high-risk algorithms are meant to be published, but compliance is patchy. The Algoritmekader bundles the rules (AI Act, GDPR, IAMA, DPIA, procurement). Awb motivation and care principles plus case law (AERIUS, SyRI) set the transparency bar; a bill to adapt the Awb for algorithmic decisions is still only at consultation/study stage.

### Cited Findings
- Algoritmekader: "Belangrijkste wetten en regels voor verantwoord gebruik van overheidsalgoritmes"; sections on AI-verordening (tijdlijn, beslishulp), generative AI, public procurement, bias, privacy, lifecycle, roles — [Algoritmekader](https://algoritmes.overheid.nl/nl/algoritmekader/) (old address minbzk.github.io/Algoritmekader redirects here)
- Algoritmekader procurement page: build algorithm requirements into procurement; evaluation team needs algorithm knowledge; check whether the supplier's algorithm has decisive influence on decisions about people; page does not cover using AI to evaluate tenders — [Algoritmekader publieke inkoop](https://algoritmes.overheid.nl/nl/algoritmekader/onderwerpen/publieke-inkoop)
- Algoritmeregister: no statutory duty; government letters say a legal obligation is still being explored (Aug 2025) — [Eerste Kamer letter Aug 2025](https://www.eerstekamer.nl/behandeling/20250821/brief_regering_kabinetsreactie_op/document3/f=/vmq4iimc4pyv.pdf) (via search summary)
- Departments agreed to register all high-risk systems and plan impactful ("categorie B") algorithms by end 2026; register had ~1,000 algorithms vs 675 on 1 Jan 2025 — [Kamerstuk 26643-1394](https://zoek.officielebekendmakingen.nl/kst-26643-1394.html) (search summary, not read in full)
- Algemene Rekenkamer found only ~5% of high-risk systems were registered (earlier period) — [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/rijk-zegt-nauwelijks-hoog-risico-ai-te-gebruiken) (snippet-level; date uncertain)
- Awb bill "Wet versterking waarborgfunctie Awb" (consultation version; Stibbe blog 12 Aug 2025): art. 3:47 motivation in understandable language, art. 3:45b access to documents, art. 3:45 contact person for fully automated decisions; still no general algorithm transparency/registration duty; Kamerbrief July 2025 says government has not yet proposed specific algorithm rules and will research first — [Stibbe](https://www.stibbe.com/nl/publications-and-insights/wetsvoorstel-versterking-waarborgfunctie-awb-een-waardevolle-stap-voor). Status in Dec 2026 not verified.
- Open question per a 2025 Kamerbrief: what information about the algorithm must be in the motivation to allow effective appeal — [Eerste Kamer, 11 Jul 2025](https://www.eerstekamer.nl/behandeling/20250711/brief_van_de_staatssecretaris_van_3/document3/f=/vmq5hge7axyx.pdf) (search summary)
- AERIUS case law: cited by commentators as the leading Raad van State line on care and transparency for government calculation models — [Stibbe](https://www.stibbe.com/nl/publications-and-insights/wetsvoorstel-versterking-waarborgfunctie-awb-een-waardevolle-stap-voor). ABRvS rulings on AERIUS I found were about calculation distance/model acceptability, e.g. 5 Apr 2023 ECLI:NL:RVS:2023:1299 (25 km acceptable, requires proper motivation) — [Raad van State](https://www.raadvanstate.nl/uitspraken/@136592/201702813-17-r3/). I did not find the "Blankenburg" ruling or its transparency holding.
- SyRI: Rechtbank Den Haag 5 Feb 2020, ECLI:NL:RBDHA:2020:865: SyRI legislation violated Art. 8 ECHR; insufficiently transparent and verifiable; fair-balance test failed; GDPR transparency principle read into Art. 8(2) — [Rechtspraak.nl press release](https://www.rechtspraak.nl/organisatie-en-contact/organisatie/rechtbanken/rechtbank-den-haag/nieuws/2020/02/syri-legislation-in-breach-of-european-convention-on-human-rights); case notes [TRA 2020/49](https://inview.nl/document/ided0066fbf56d44c788bd1be8e7211e74/tra-2020-49-systeem-risico-indicatie-in-strijd-met-artikel-8-evrm) (secondary)
- Generative AI: overheidsbrede visie (18 Jan 2024); non-contracted services such as ChatGPT generally do not demonstrably comply with privacy and copyright law — [Kamerbrief 18 Jan 2024](https://rijksoverheid.nl/onderwerpen/ict/documenten/kamerstukken/2024/01/18/kamerbrief-bij-overheidsbrede-visie-generatieve-ai-artificiele-intelligentie) (search summary)
- Revised standpunt 22 Apr 2025 replaces the Dec 2023 provisional one: civil servants have more room (e.g. speeding permit applications, answering citizens) under conditions: clear risk analyses, reliable models, AI literacy training; European and open-source applications encouraged — [Rijksoverheid](https://www.rijksoverheid.nl/actueel/nieuws/2025/04/22/overheid-verruimt-standpunt-inzet-generatieve-ai)

### Inferences
- Metis (EU-hosted) fits the government's preference for European providers; GDPR still needs a processor agreement, DPIA, and checking for non-EU sub-processors/model lineage (not verified for GreenPT).
- If the prototype ever supports real decisions, plan to list it in the Algoritmeregister voluntarily and do IAMA/DPIA, as the Algoritmekader expects for impactful algorithms.
- Toeslagenaffaire lessons (discriminatory risk models, no human explainability) are consistent with AP's emphasis on bias investigation and explainability; I did not fetch a toeslagenaffaire source in this pass.

### Gaps
- IAMA details (structure, who must use it, that the Rijksoverheid mandates it for impactful algorithms) not fetched; no sourced statement made.
- The "Blankenburg" ruling and AERIUS transparency holding not found.
- Toeslagenaffaire source (e.g. POK report, AP fine on Belastingdienst/Toeslagen) not retrieved.
- Current (Dec 2026) algoritmeregister count/legal status, and status of the Awb bill: not verified. One commercial blog claimed 1,587 registrations at 12 Oct 2026; unverified, treat as unreliable.
- Dutch rules on non-EU AI services beyond the 2024/2025 generative-AI position: not found.

## 4. Procurement specifically (aanbesteden)

### Takeaway
I found no PIANOo guidance or case law that specifically allows or forbids AI-assisted scoring of tenders. The binding frame is general: equal treatment, transparency, proportionality, and the duty to motivate award decisions, plus GDPR/AI Act for any person-related data. A human must own the gunningsbeslissing.

### Cited Findings
- No Dutch AI-specific procurement rule expected: AG Connect/De Clercq article (Oct 2025) considers it unlikely AI gets a place in the new procurement directives because the AI Act already regulates it — [De Clercq article](https://declercq.com/assets/files/2025%2010%20artikel%20AG%20connect%20Aanbestedingen.pdf) (extracted text only partly legible; low confidence)
- PIANOo "Leidraad CoP Digitale innovaties" (Jan 2025) points to the AI Act and notes public values are subjective and hard to assess objectively in tenders — [PIANOo leidraad](https://pianoo.nl/sites/default/files/media/documents/2025-01/Leidraad-CoP-Digitale-innovaties-jan2025.pdf)
- Procurement bill to tighten motivation of rejection, exclusion and award decisions; consultation reaction proposes stating all scores, ranking, characteristics and relative advantages — [internetconsultatie reaction](https://internetconsultatie.nl/rechtsbeschermingaanbesteden/reactie/234023/bestand); [NJB on bill](https://www.njb.nl/wetgeving/wetsvoorstellen/rechtsbescherming-bij-aanbesteden/) (search summaries)
- Equal treatment and transparency: evaluation must be of tenders as submitted; authorities must treat bidders objectively and equally and make the procedure clear in advance — [Ondernemersplein](https://ondernemersplein.overheid.nl/stappenplan-meedoen-aan-een-aanbesteding/); Leiden thesis [here](https://scholarlypublications.universiteitleiden.nl/access/item%3A3143822/view)
- Commentary (ABN AMRO insight) claims AI can help assess tenders on measurable criteria but humans must remain in interpretation and decisions; skill-decay risk — [ABN AMRO](https://www.abnamro.nl/nl/zakelijk/insights/sectoren-en-trends/bouw/aanbesteden-onder-oogkleppen-versnellen-met-een-ai-bril.html) (bank marketing piece, weak source)
- Decision on award must be communicated to all bidders — [PIANOo](https://www.pianoo.nl) (via search summary)

### Inferences
- Disclose in tender documents if AI assists evaluation; the AI output cannot be the reasoning. Reasons must be reproducible by a human evaluator, who writes the motivation in the gunningsbeslissing. Probabilistic outputs are poor as sole motivation.
- Using AI to check requirements for proportionality is an internal preparatory aid for the contracting authority and carries far lower risk than scoring bidders, provided the human reviews and decides.
- Classifying public TenderNed notices involves public data and no individual decisions: lowest legal risk.

### Gaps
- No PIANOo page or law-firm article specifically on AI-scoring of bids was located; no case law on AI in gunning found.
- Aanbestedingswet 2012 articles (1.10 non-discrimination/transparency, 2.114+ motivation) were not fetched.

## 5. Low-risk vs high-risk patterns and recommended safeguards

### Takeaway
Keep the model advisory, internal, and about documents/requirements, not about individuals' entitlements or bidders' scores. Combine the AP "meaningful human intervention" criteria with Algoritmekader/AI Act safeguards.

### Cited Findings
- Safeguard criteria from AP: official understands the algorithm; can assess whether selection is justified; periodic bias/discrimination reassessment; explainability to the data subject; DPIA integration — [AP advice](https://www.eerstekamer.nl/overig/20241025/advies_artikel_22_avg_en/document)
- Commission example: system that routes an application to the right authority counts under Annex III 5(a) — [AI Act Service Desk](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-27) (verify)
- Procurement of algorithms: require documentation, audit rights, logging/data terms, training — [Algoritmekader publieke inkoop](https://algoritmes.overheid.nl/nl/algoritmekader/onderwerpen/publieke-inkoop)

### Inferences (design guidance; mine, not directly sourced)
- Lower risk: (1) classifying/tagging public TenderNed notices; (2) flagging possibly disproportionate or restrictive requirements in draft tender documents for a procurement officer; (3) triaging internal documents or questions to teams, with no effect on identifiable citizens or companies; (4) checking drafts against internal guidelines as a reviewer aid. Use public or synthetic data.
- Higher risk: auto-scoring or ranking bids; any routing/prioritising of citizen applications for benefits, permits or subsidies; fraud/risk selection of persons or firms; any "automatic if confident" action with legal or significant effect.
- Safeguards: advisory-only output (no auto action) in the prototype; threshold plus mandatory human review in both bands (not only low confidence) to avoid automation bias; show probabilities and the text evidence behind them; log inputs, model version, score, reviewer decision and override reasons; sample-based audits of "high-confidence" cases; bias/subgroup testing (e.g. by municipality size, language, supplier size); calibration check of Metis probabilities on a labelled Dutch sample; no personal data in prompts unless a DPIA and processor agreement exist; document in a model card and consider voluntary Algoritmeregister entry; train reviewers (AI literacy, Art. 4).

### Gaps
- Metis/GreenPT facts (hosting location, sub-processors, model provenance, calibration of probabilities) were not researched here and need checking against GreenPT docs.
- No empirical source found on calibration or automation-bias rates for such classifier APIs.
