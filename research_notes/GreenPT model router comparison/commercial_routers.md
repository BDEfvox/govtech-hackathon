# Commercial and managed LLM routers (state as of 9 Dec 2026)

Scope note: about 19 tool calls. Several items come from search-engine summaries of pages rather than the pages themselves; these are marked "(search summary)". Not reached or not found: Martian's own docs (the how-the-router-works URL returned 404) and the Martian pricing page; the full text of the Vertex Model Optimizer page (the redirect fetch returned unrelated content); Unify, Portkey, TextCortex, Langdock, and IBM watsonx routing (nothing relevant found). No bot-check blocks were encountered.

## 1. How does each router decide, and what does it optimise?

### Takeaway
The hyperscaler routers (Azure, Bedrock, Vertex) use vendor-trained predictors of per-prompt quality and then pick on cost. Not Diamond and OpenRouter Auto use a small decision model with a policy over live price and benchmark data. Requesty and LiteLLM use a classifier or complexity rules that the user configures. Every router optimises quality against cost, and some also optimise latency. None optimises energy or CO2. Only Azure and OpenRouter document exposing the chosen model and reasoning per request.

### Cited Findings
- **Azure (Microsoft Foundry) model router:** a routing model "trained by Microsoft on billions of interactions" that judges how demanding each request is. It routes across 45 models from OpenAI, Anthropic, Microsoft AI, xAI, DeepSeek, Meta and Fireworks (as of 18 Nov 2026). Version 2025-11-18 is GA, and the older preview versions retire on 27 Jan 2027. Three modes: Balanced (default; the most cost-effective model within a small quality band, "for example, 1-2%", of the best), Quality (ignores cost), and Cost (a wider band, "for example, 5-6%"). Routing is based on the text only, even for image input. It fails over automatically on retryable errors. Session affinity (preview) keeps a conversation on one model to preserve prompt-cache hits. A request must fit the smallest context window in the pool. "Auto" (preview) is a no-deploy endpoint using `model: auto`. The page was updated 3 Dec 2026. — [Microsoft Learn: model router](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router)
- **AWS Bedrock Intelligent Prompt Routing:** it "predict[s] the response quality of each model" for the prompt and routes to the best quality/cost combination. You pick exactly two models from the same family. A configured router takes a fallback model and a "response quality difference" threshold (for example 10%): it switches away from the fallback only if the other model's predicted quality is better by more than that. Default routers cover Amazon Nova (Lite/Pro) and Meta Llama 3.1/3.3. The listed models are limited and the AWS doc does not list Claude among the default-router models, although its CLI example uses Claude Sonnet 4.5 for a configured router. Limitations in AWS's own words: optimised for English prompts only, cannot adjust to application-specific performance data, and effectiveness "depends on the initial training data". — [AWS Bedrock user guide](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html)
- **OpenRouter `openrouter/auto`:** first narrows the pool by guardrails, zero-data-retention, capabilities, provider restrictions, BYOK, and allow/exclude lists. A "fast decision model" then rates eleven aspects of the request in one call, and a routing policy weighs that rating against live prices, cache status and benchmark performance. It also picks a reasoning effort. A `cost_tier` setting (low/medium/high) steers the policy. Later turns use session signals and switch models only when the expected gain justifies rebuilding the prompt cache. The `X-OpenRouter-Metadata: enabled` header exposes the reason for each decision. The current OpenRouter doc does not mention Not Diamond or name the decision model. — [OpenRouter Auto Router docs](https://openrouter.ai/docs/guides/routing/routers/auto-router). The claim "OpenRouter uses Not Diamond under the hood" appears in [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/the-pulse-a-new-trend-smart-model) (date not checked, probably 2025). It is not confirmed by OpenRouter's current docs, and the "jev-router" stage name in the metadata plus the Requesty page's mention of "Typesafe's Jev" suggest the engine may now be a different vendor (inference; see below).
- **Not Diamond:** a trained recommender that maps a prompt to a model. Its pricing page describes "privacy-preserving routing" in which Not Diamond decides from derived request metadata and local features and "never sees your payload, inputs, or outputs". Newer benchmarks (vendor) say it approximates or exceeds "Opus xhigh" quality at a 20-80% cost reduction, and Not Diamond Code claims 39-61% savings vs Opus 4.8 Xhigh on coding benchmarks. The older claim was "nearly 30%" cheaper than GPT-4o on MMLU. It also claims 51% savings on its own inference. — [Not Diamond pricing](https://notdiamond.ai/pricing); claims as relayed in a search summary of [Not Diamond docs/blog](https://docs.notdiamond.ai/docs/benchmark-performance) and [its blog](https://www.notdiamond.ai/blog/using-not-diamond-to-reduce)
- **Martian (Model Router):** I could not read Martian's current docs (404). A search summary reports Martian's docs say the router reduced costs "by an average of 20%" in its own testing, while a secondary report cites "up to 98%". Accenture invested in Martian in Sept 2024 and published no savings percentage. — search summary of [Martian docs](https://docs.withmartian.com/martian-model-router/model-router/how-the-router-works), [VentureBeat](https://venturebeat.com/ai/why-accenture-and-martian-see-model-routing-as-key-to-enterprise-ai-success), [Accenture newsroom](https://newsroom.accenture.com/news/2024/accenture-invests-in-martian-to-bring-dynamic-routing-of-large-language-queries-and-more-effective-ai-systems-to-clients). Mechanism (reported publicly elsewhere as model-mapping/interpretability-based) was not verified in this session.
- **Google Vertex AI "Model Optimizer":** a dynamic meta-endpoint that picks between Gemini models (Pro/Flash) based on cost/quality priorities. It is text-only: multimodal input returns INVALID_ARGUMENT, only function declarations are accepted as tools, and Google Search/Maps tools error out. The docs reference an experimental model ID (`model-optimizer-exp-04-09`), which suggests preview or experimental status; I did not confirm GA. It routes only across Gemini models. — search summary of [Vertex AI Model Optimizer docs](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/vertex-ai-model-optimizer)
- **Requesty Auto Routing (beta):** a user-defined "policy" with route labels. A classifier model (user-chosen decision model) reads only the first user message of a conversation and scores each label. If the top label meets a confidence threshold (50% suggested), the request goes to that route's model, otherwise to a fallback. The choice is pinned for 60 minutes per conversation. — [Requesty docs](https://docs.requesty.ai/features/auto-routing)
- **LiteLLM Auto Router (beta):** a `complexity_router` with tiers (SIMPLE/MEDIUM/COMPLEX/REASONING) mapped to models; v2 adds keyword rules, LLM-based classification, adaptive routing and session affinity. LiteLLM's own benchmark reportedly found the rule-based complexity router did not preserve quality as well as its semantic router, and that the complexity score was not predictive of when a cheaper model is acceptable. — search summary of [LiteLLM auto-routing docs](https://docs.litellm.ai/docs/proxy/auto_routing) and [benchmark](https://docs.litellm.ai/docs/proxy/auto_routing_benchmark)
- **Portkey:** appeared mainly as a governance/observability gateway with user-set rules (conditional routing, fallbacks), not automatic complexity scoring; thin evidence. — search summary of [Requesty's comparison blog](https://www.requesty.ai/blog/best-llm-routing-platforms-compared-2026-requesty-portkey-litellm-openrouter) (competitor-authored)
- **Mistral:** offers regional routing (an EU endpoint), which costs 10% on top of standard pricing and does not cover all features (for example Files API/agents). It is endpoint selection, not per-prompt model selection. — [The Decoder](https://the-decoder.com/mistral-now-offers-eu-data-processing-and-priority-access-but-both-come-with-important-limits/)
- **IBM watsonx, Langdock, TextCortex, Unify:** no automatic per-prompt routing product found. One directory lists Unify as deprecated. IBM hosts Mistral models in Frankfurt (eu-de) and London (eu-gb) but model choice is manual. — [IBM/Mistral docs](https://docs.mistral.ai/deployment/cloud/ibm-watsonx)
- **Cortecs (Vienna-based "Europe's LLM Router"):** removes providers that fail user-selected requirements (for example EU-only), then ranks the rest by price and performance. This is provider routing for the same model, not a prompt-complexity router. Claimed: 120-150+ models and 10+ EU providers. — search summary of [cortecs.ai](https://cortecs.ai/) and [Cortecs comparison on dev.to](https://dev.to/cortecs/comparing-llm-routers-54dl)

### Inferences
- Two families exist. (a) Complexity/quality predictors that choose among models (Azure, Bedrock, Vertex, Not Diamond, Martian, OpenRouter Auto). (b) Policy or provider routers that the user configures (Requesty policies, LiteLLM, Portkey, Cortecs). GreenPT's complexity-based approach sits in family (a), but at EU-hosted-model scale.
- The OpenRouter engine attribution is unstable. Verify before writing "OpenRouter Auto = Not Diamond" in a report; the current docs are silent and name only a "fast decision model".
- Bedrock's router is the narrowest: two models, same family, English-optimised. Vertex is Gemini-only and text-only.

### Gaps
- Martian's current mechanism, status and docs (404).
- Full Vertex Model Optimizer page: GA/preview status, regions and price.
- Whether Portkey has any automatic routing in Dec 2026.
- No Langdock, TextCortex or Unify routing documentation found.

## 2. Claimed quality/cost results, and independent verification

### Takeaway
All figures are vendor claims against varying baselines (usually "always use the top model"), with savings ranging from about 20% to 80%. The independent evidence (RouterArena, LLMRouterBench, and a Nov-2026-era preprint) is sceptical: commercial routers often do not beat simple baselines.

### Cited Findings
- **Vendor claims:**
  - Not Diamond: 20-80% cost reduction at roughly Opus-xhigh quality; 39-61% on coding vs Opus 4.8 Xhigh; older: about 30% (MMLU vs GPT-4o). — [Not Diamond pricing/blog via search summary](https://docs.notdiamond.ai/docs/benchmark-performance)
  - Martian: average 20% (docs), "up to 98%" (secondary report). — [VentureBeat](https://venturebeat.com/ai/why-accenture-and-martian-see-model-routing-as-key-to-enterprise-ai-success)
  - Requesty: "up to 43% lower cost" and "up to 30% lower latency" from "early internal" coding benchmarks versus sending everything to the strongest model. — [Requesty docs](https://docs.requesty.ai/features/auto-routing)
  - Azure: states "frontier-level quality at a lower cost" and shows a Monitor tab comparing cost with single-model baselines, but the fetched page gives no headline percentage. It advises customers to evaluate on their own prompts before moving production traffic. — [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router)
  - Other (non-commercial-router) data point: Factory Router claims 20-25% savings; Not Diamond is credited with "around 30%" for coding auto-selection. — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/the-pulse-a-new-trend-smart-model)
- **Independent evidence:**
  - RouterArena (ICLR 2026): the ICLR version reportedly scored Azure-Router 66.4 and NotDiamond 59.4, behind the best academic router MIRT-BERT at 67.3. The arXiv v1 had Azure 66.7 and NotDiamond 57.3, so numbers shifted between versions. — search summary of [RouterArena](https://arxiv.org/html/2510.00202v3). I did not open the paper to confirm these figures.
  - LLMRouterBench (400K+ instances, 21 datasets, 33 models): many routing methods perform similarly, and several approaches including commercial ones fail to reliably beat simple baselines. OpenRouter is named as failing to beat the best single model or reliably cut cost. — search summary of [LLMRouterBench](https://arxiv.org/html/2601.07206)
  - "Dynamic LLM Routers are Often Misguided" (arXiv 2610.02762): across six commercial routers and 14 settings, "none of them outperforms a router that randomly selects between two well-chosen models at matched cost", and some underperform by more than 10 percentage points. Attributed to difficulty blindness, length reversal, semantic matching and roster suboptimality. The abstract does not name the routers (a search summary said it covers Azure and Not Diamond; I could not confirm that from the abstract). — [arXiv abstract](https://arxiv.org/abs/2610.02762)
  - The Pragmatic Engineer reports that the few developers he asked gave Copilot's Auto mode little positive feedback, and that Cursor's Auto savings go to Cursor, not customers. — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/the-pulse-a-new-trend-smart-model)

### Inferences
- No third party appears to have independently confirmed any "X% savings at Y% quality" vendor headline. The benchmarks above test accuracy-versus-cost curves, not those marketing claims directly.
- The preprints suggest that a GreenPT-style claim of 20-30% savings is plausible in magnitude relative to vendor claims, but that evidence that routers beat a well-chosen two-model setup is weak. The hackathon should benchmark on its own government prompts (Dutch-language included; no commercial router documents Dutch performance, and Bedrock is English-only).

### Gaps
- Exact per-router numbers in RouterArena / LLMRouterBench were not verified from the papers.
- Whether the "six commercial routers" paper includes Azure and Not Diamond is unconfirmed.
- No independent test of Martian, Requesty or Vertex Model Optimizer found.
- Preprints may not be peer reviewed.

## 3. Energy or CO2 optimisation

### Takeaway
No commercial router found optimises for energy or CO2 or reports per-request energy. The topic exists only in academic preprints, so this does look like a real GreenPT differentiator, subject to the caveat that absence of evidence is not proof.

### Cited Findings
- A search for commercial carbon- or energy-aware routers returned only research papers: an energy-aware router cutting environmental cost by 39% ([KONVENS 2025](https://preview.aclanthology.org/corrections-2025-09/2025.konvens-2.20.pdf)); GAR carbon-aware routing ([arXiv 2605.11603](https://arxiv.org/pdf/2605.11603)); CarbonRouter ([arXiv 2610.35230](https://arxiv.org/pdf/2610.35230)); grid-aware placement with about 51% lower modelled GPU emissions ([arXiv 2608.06188](https://arxiv.org/pdf/2608.06188)); a router trained on measured joules ([arXiv 2609.23085](https://arxiv.org/pdf/2609.23085)). Several results are modelled or simulated rather than measured.
- The documented objectives of Azure, Bedrock, OpenRouter, Requesty and Not Diamond are quality, cost, latency and availability; none mentions energy or CO2. — [Azure](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router), [AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html), [OpenRouter](https://openrouter.ai/docs/guides/routing/routers/auto-router)

### Inferences
- A "cheaper model" is only a proxy for lower energy; a cost-optimising router will save energy mostly by accident, and price does not map reliably to joules (my inference).

### Gaps
- Hyperscaler sustainability dashboards might expose per-request emissions outside the router product; not checked.

## 4. Pricing, BYO models, self-hosting, data location

### Takeaway
Routing is cheap or free (0 to about 5%), so price is not the differentiator. The sovereignty fit is: hyperscaler routers are US-company services (CLOUD Act exposure) whose strongest EU guarantees require non-default options, and the independent routers are mostly US companies with limited EU residency.

### Cited Findings
- **Azure:** a routing fee per 1M input tokens plus the selected model's own rate. For PTU deployments you pay only the routing fee. The fee amount is on a separate Azure pricing page that I did not fetch. Prompts are not stored. Data: Global Standard may process data in any geography where the selected model is deployed; Data Zone Standard (EU data zone) keeps processing in the zone but requires your own deployment (not Auto). "Auto always processes data as Global Standard." 32 regions support Global Standard, and 23 also offer Data Zone Standard. Not available in Azure Government. Admins can restrict the model subset via Azure Policy. Fireworks and Claude models need extra opt-in, and each brings its own processor. — [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router)
- **AWS Bedrock:** the docs fetched list no separate router fee (not verified on the pricing page). The Nova and Llama default routers have cross-region inference profiles in EU regions (eu-central-1, eu-west-1, eu-west-3 for Nova), but Llama 3.x profiles are listed for US regions only. — [AWS docs](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html)
- **OpenRouter Auto:** "no additional fee for using the Auto Router" (you pay the selected model's rate; OpenRouter may charge platform fees elsewhere, not checked). It is available only in the global data region. Zero-data-retention can be used as a pool filter. — [OpenRouter docs](https://openrouter.ai/docs/guides/routing/routers/auto-router). OpenRouter is a US company (general knowledge, not sourced here).
- **Not Diamond:** pay-as-you-go at $0.05 per million tokens routed, plus an Enterprise tier with volume discounts and "privacy-preserving deployment". No free tier is mentioned on the current page (an older page offered 10K free recommendations). It states SOC 2 and ISO 27001. The page does not mention EU hosting or self-hosting. — [Not Diamond pricing](https://notdiamond.ai/pricing)
- **Martian:** no public pricing page found (404). Directories report pass-through per-model pricing and a possible free tier; sources conflict. — search summary of [apis.io](https://apis.io/plans/martian-ai/martian-ai-plans-pricing/)
- **Requesty:** provider list price plus a 5% service fee, which also applies to BYOK. EU endpoints exist (`router.eu.requesty.ai`, `@eu` model IDs). The classifier call is billed as a normal request. Beta. — [Requesty docs](https://docs.requesty.ai/features/auto-routing)
- **Cortecs:** a flat 5% fee on top-ups. EU routing and residency, GDPR processor role, and ISO-27001 are claimed on its site and in listings; no independent verification found. — search summary of [cortecs.ai](https://cortecs.ai/)
- **LiteLLM:** open source and self-hostable (the proxy runs in your own infrastructure) with a beta auto router (general knowledge plus docs hit); this is the only self-hostable option found among the commercial-ecosystem tools. — [LiteLLM docs](https://docs.litellm.ai/docs/proxy/auto_routing)
- **Mistral:** EU regional routing at +10% on standard pricing with feature gaps. — [The Decoder](https://the-decoder.com/mistral-now-offers-eu-data-processing-and-priority-access-but-both-come-with-important-limits/)

### Inferences
- CLOUD Act: Microsoft, AWS, Google, OpenRouter, Not Diamond, Martian, Portkey and Requesty (as far as I know, a Dutch/US status was not verified for Requesty) are, or may be, subject to US jurisdiction. EU data-zone options reduce residency risk but not jurisdiction risk. This is a general legal point, not sourced from the vendor pages above; the Dutch government's cloud policy was not researched.
- Cortecs (Austria) and LiteLLM self-hosted on Dutch/EU infrastructure are the only options found that avoid US-company control of the routing layer, but Cortecs's routing is provider-level and not prompt-complexity-based.

### Gaps
- Azure routing fee amount; Bedrock router fee; Martian and Vertex pricing.
- Not Diamond and Martian data residency (EU region unmentioned).
- Company domicile of Requesty and Portkey not verified.
- Dutch and EU sovereignty framework (for example the EU Cloud Sovereignty Framework) not researched here.

## 5. Known limitations and criticisms

### Takeaway
The main documented problems are weak independent proof of benefit, opaque or shifting decision models, narrow scope, and conversation consistency and cache-invalidation issues. Lock-in is mild for gateways but strong for hyperscaler routers.

### Cited Findings
- Dynamic routers frequently fail to beat random two-model selection at matched cost, with a gap above 10 points for some. — [arXiv 2610.02762](https://arxiv.org/abs/2610.02762)
- Bedrock: English-only optimisation, no adaptation to application data, and dependent on its initial training data. — [AWS docs](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html)
- Azure: routing decisions use text only; effective context is the smallest in the pool; unsupported parameters such as `temperature` are silently dropped; the headline modes are quality bands, not guarantees; Auto and several features are preview with no SLA. — [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router)
- Vertex Model Optimizer: text-only, limited tools, Gemini-only, apparently experimental. — search summary of [Google docs](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/vertex-ai-model-optimizer)
- OpenRouter Auto: conversational input only, global region only, no combining with other routers, 404 if filters leave no eligible model. — [OpenRouter docs](https://openrouter.ai/docs/guides/routing/routers/auto-router)
- Requesty: the classifier sees only the first user message and pins the choice, so later complexity changes are not re-routed; beta. — [Requesty docs](https://docs.requesty.ai/features/auto-routing)
- LiteLLM's own benchmark found the complexity score not predictive of when a cheaper model suffices. — search summary of [LiteLLM benchmark](https://docs.litellm.ai/docs/proxy/auto_routing_benchmark)
- Session affinity is offered by both Azure and OpenRouter because switching models mid-conversation destroys prompt-cache savings and can change behaviour. — [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router), [OpenRouter docs](https://openrouter.ai/docs/guides/routing/routers/auto-router)
- Incentive concern: in tools with built-in auto-modes (Cursor), the savings may accrue to the vendor rather than the customer. — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/the-pulse-a-new-trend-smart-model)

### Inferences
- Opacity is partly mitigated by Azure (response `model` field, Monitor tab) and OpenRouter (metadata header), which matters for public-sector accountability and auditing.
- Model-pool churn (Azure adds and retires models automatically) means outputs can change without code changes, which is a reproducibility concern for government use.

### Gaps
- No Hacker News threads or practitioner post-mortems on Azure or Bedrock routers were reviewed.
- No evidence found on routing errors for Dutch or other non-English text.

## Quick comparison table (compiled from the findings above)

| Router | Decision method | Optimises | Fee | EU processing | Self-host | Independent evidence |
|---|---|---|---|---|---|---|
| Azure Model Router | Trained routing model, 3 modes | Quality/cost, latency | Routing fee/1M input tokens plus model | Data Zone Standard for own deployments only; Auto is global | No | RouterArena (reported) |
| Bedrock IPR | Quality predictor, 2 models in family | Quality/cost | Not verified | EU cross-region profiles for Nova | No | None found |
| Vertex Model Optimizer | Meta-endpoint, Gemini only | Cost/quality | Not verified | Not verified | No | None found |
| OpenRouter Auto | Decision model plus policy on live prices | Cost/quality/cache | No extra fee | Global only | No | LLMRouterBench (negative) |
| Not Diamond | Trained recommender | Quality/cost | $0.05/1M tokens routed | Not stated | Enterprise "privacy-preserving deployment" | RouterArena (reported, behind Azure) |
| Martian | Not verified | Cost/quality | Unclear | Not stated | Unknown | None found |
| Requesty | Classifier on first message, user policy | Cost/latency | 5% | Yes (EU endpoint) | No | None |
| LiteLLM | Complexity or semantic router, user rules | Cost | Open source | Self-hosted | Yes | Own benchmark only |
| Cortecs | Provider ranking with EU filter | Price/performance/compliance | 5% | EU by design (claimed) | No | None |
