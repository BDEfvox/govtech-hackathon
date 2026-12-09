# GreenPT model router and "decision model" (as of 9 December 2026)

Method note: pages were read with WebFetch, which returns a model-generated summary of each page, not verbatim text. Quotes below are as reported by that tool; treat exact wording as approximate. The Medium article by Robert Keus returned HTTP 403 (blocked), so its router wording is only known from a search-result snippet. No bot checks were bypassed.

## 1. How does the GreenPT router decide? Is it documented, trained, open source?

### Takeaway
GreenPT has published no technical description of a router: no paper, model card, GitHub repo or Hugging Face model was found. "Routing" appears only as marketing phrases ("smallest capable model", "automatic routing"). The one thing GreenPT officially calls a "decision model" is **Metis**, a separate product that is not a router.

### Cited Findings
- Sustainability page: "We deliberately route each task to the smallest model that can answer it well." The page names no router and does not explain the mechanism. [Company claim] — [greenpt.com/sustainability](https://www.greenpt.com/sustainability)
- Eco-friendly-AI page: "Each request goes to the leanest model that answers it well"; FAQ: routes "each request to the smallest capable model to cut compute." The page does not describe the mechanism. [Company claim] — [greenpt.com/eco-friendly-ai](https://greenpt.com/eco-friendly-ai)
- Models page: "Lighter, quantised models and automatic routing mean each request uses the least compute that still does the job." The word "router" does not appear on the page. It does not say which models are chosen between or whether routing can be turned off. [Company claim] — [greenpt.com/models](https://greenpt.com/models)
- Homepage: "We match each task to the most efficient model that can handle it." Placed next to a "20-30% energy efficiency" tile that is labelled "model compression and quantization", "Measured against standard inference, no quality loss." [Company claim] — [greenpt.com](https://greenpt.com/)
- Frida (chatbot platform) page: "automatically sends each conversation to the most efficient model that can answer it well, so simple FAQs use far less energy than complex reasoning tasks"; also prompt caching, batched inference and response compression. The page gives no mechanism. [Company claim] — [greenpt.com/frida](https://www.greenpt.com/frida)
- Keus podcast (AI x Climate Podcast ep. 3, dated 22 Sep 2026): the platform "orchestrates between small, medium and large language models, so a task does not automatically land on the biggest model available." No sizes or mechanism given. [Company claim] — [enjins.com podcast page](https://enjins.com/ai-x-climate-podcast-ep-3-inside-greenpt-robert-keus-founder-ceo/)
- Medium listicle by Robert Keus "The 10 Best EU AI Chat Platforms in 2026" (ranks GreenPT first, so self-promotional): per a search snippet, "The GreenPT Router intelligently directs your requests to the right model based on complexity, reducing compute by 20-30% without sacrificing output quality." I could not open the page (403), so this wording is unverified against the original. This is the only source found that explicitly names a "GreenPT Router" and ties it to "complexity". [Company claim, snippet only] — [Medium](https://medium.com/@robertkeus/the-10-best-eu-ai-chat-platforms-in-2026-privacy-first-alternatives-to-chatgpt-and-claude-56e2bc69fb76)
- Early product (July 2025): the DEN interview shows only two user-selected models, GreenR (reasoning) and GreenL (text/translation). Keus said "We are investigating whether we can be even more sustainable with a smaller model", and that GreenPT uses existing trained models and does not train its own. — [DEN, 21 Jul 2025](https://www.den.nl/en/knowledge-and-inspiration/greenpt-a-sustainable-dutch-ai-platform)
- A user reviewer (April 2025) describes switching between GreenL and GreenR in the same tab as "modular AI" chosen by task type, which suggests manual selection at that time. Not independent testing of a router. — [Camilla Pang, Substack, 17 Apr 2025](https://camillapang.substack.com/p/my-experience-with-greenpt)
- No GitHub repo, Hugging Face model, paper or model card for a router surfaced in any search or in the docs pages fetched (docs home, Models API, Model Cards, pricing, Metis page).

### Inferences
- The "router" is probably (a) a marketing label for the product design, where several models of different sizes are offered, and/or (b) an internal, undocumented component of the web chat and Frida. Nothing found says whether it is a classifier, an LLM judge, rules or embeddings. Do not claim any of these.
- The signals (complexity, task type, length, language) cannot be confirmed. "Complexity" appears only in the Medium snippet.

### Gaps
- Mechanism, training data, signals and any benchmark of the router: not found.
- Medium article not readable (403); verify the exact wording and publication date manually.
- LinkedIn posts and the Product Hunt page were not examined.

## 2. Which models does it route between; is routing exposed in the API?

### Takeaway
In the public API, routing is not exposed: there is no "auto" or router model ID. The caller picks a model by name. GreenPT's own chat/Frida products may route internally, but this is undocumented.

### Cited Findings
- `GET /v1/models` lists 14 IDs: z.ai `glm-5.3`, `glm-5.3-flash`, `glm-5.2`; Moonshot `kimi-k3`; DeepSeek `deepseek-v4.1-flash`, `deepseek-v4.1-flash-1017`, `deepseek-v4-flash-0731`; OpenAI `gpt-oss-120b`; Google `gemma4`; Mistral `mistral-small-3.2-24b-instruct-2506`; GreenPT `green-r`, `green-r-raw`, `green-l`, `green-l-raw`. No router/auto ID is listed. The compression models and Metis are not in that list. [Primary doc] — [docs.greenpt.ai/models](https://docs.greenpt.ai/models)
- Model Cards: 11 current models across chat, coding, embeddings, STT, reranking and decisions; 19 IDs are "not recommended" and 12 are deprecated; `glm-5.3` is recommended for chat, `glm-5.3-flash` is the light tier at a tenth of the price. The default endpoint is EU (`api.greenpt.ai/v1`); a US catalog exists at `api.us.greenpt.ai`. [Primary doc] — [docs.greenpt.ai/model-cards](https://docs.greenpt.ai/model-cards)
- Models page advice is manual: "Pick by capability and budget", "match the smallest model that handles your task"; `glm-5.3` for a coding agent, `deepseek-v4.1-flash-1017` for routine edits. [Primary doc] — [greenpt.com/models](https://greenpt.com/models)
- `green-l` is based on Mistral Small 3.2 (the 24B Instruct model, 128k context) and `green-r` on GPT-OSS 120B (128k). Both carry a built-in sustainability system prompt; the `-raw` variants do not. [Eden AI's description of GreenPT, not GreenPT's own docs] — [Eden AI provider page](https://www.edenai.co/providers/greenpt). The Model Cards page confirms the system-prompt vs `-raw` split. (Note: the 2025 DEN article said GreenR was "based on Perplexity" — older, superseded.)
- Compression models (GLM 5.2 base): `caveman` (shorter prose), `ponytail` (shorter code), `honey` (both), each in `-lite` and `-ultra`; same per-token price as the base model; they add a few hundred input tokens of instruction. These are user-selected model names, not automatic routing. [Eden AI, quoting GreenPT] — [Eden AI post](https://www.edenai.co/post/greenpt-green-alternative-ai-models-eden-ai)
- Hosting: the 2025 DEN article named Scaleway (France) and Leafcloud (Netherlands). The Eden AI provider page says France and Finland. Verda/Helsinki was not confirmed on GreenPT's homepage (Scaleway only appears as the source of PUE figures). — [DEN](https://www.den.nl/en/knowledge-and-inspiration/greenpt-a-sustainable-dutch-ai-platform); [Eden AI](https://www.edenai.co/providers/greenpt); [greenpt.com](https://greenpt.com/)
- Chat-model pricing (EU, EUR per 1M tokens, in/cached/out): glm-5.3 1.10/0.275/4.40; glm-5.3-flash 0.11/0.022/0.44; deepseek-v4.1-flash-1017 0.36/0.04/1.45; minimax-m3 0.44/0.11/2.20; kimi-k3.1-pro 3.30/0.825/16.50. Prices may change on 30 days' notice. — [docs.greenpt.ai/pricing](https://docs.greenpt.ai/pricing)

### Inferences
- The large price gap (glm-5.3 vs glm-5.3-flash is 10x) is what makes manual or built-in routing worthwhile. A team can build its own router on top of the OpenAI-compatible API by picking among these IDs per request.

### Gaps
- Which models the internal routing in chat/Frida picks between: not documented.
- Whether the web-chat product is on the same model list as the API: unknown.

## 3. The claims, how they were measured, baselines, quality numbers

### Takeaway
All numbers are company claims; most have no stated baseline or method. The same "20-30%" is attached to three different things (compute, energy, tokens) depending on the source. Nothing found measures answer quality under routing.

### Cited Findings
- "20-30% compute reduction" via router, "without sacrificing output quality" — Keus Medium listicle, snippet only, no baseline given. [Company claim] — [Medium](https://medium.com/@robertkeus/the-10-best-eu-ai-chat-platforms-in-2026-privacy-first-alternatives-to-chatgpt-and-claude-56e2bc69fb76)
- "Energy efficiency 20-30%": "Less energy use through model compression and quantization", "Measured against standard inference, no quality loss." [Company claim, no data] — [greenpt.com](https://greenpt.com/)
- "Using sustainable prompt settings reduces token usage by 20-30%" (sustainability page); eco-friendly page: "Smarter prompt handling trims token use by a further 20 to 30%" (a token, not a compute figure). [Company claim] — [sustainability](https://www.greenpt.com/sustainability); [eco-friendly-ai](https://greenpt.com/eco-friendly-ai)
- Podcast: 20-30% in tokens from "input compression and output instructions", plus agent-to-agent handling; an open-source package brings the same savings into Claude Code. [Company claim] — [enjins.com](https://enjins.com/ai-x-climate-podcast-ep-3-inside-greenpt-robert-keus-founder-ceo/)
- "Lower-parameter models... cuts computational requirements by ~40-50% without sacrificing output quality where it matters." The eco-friendly page limits the 40-50% to "the tasks smaller models handle". No baseline stated. [Company claim] — [sustainability](https://www.greenpt.com/sustainability); [eco-friendly-ai](https://greenpt.com/eco-friendly-ai)
- "40% lower CO2 per query than US hyperscalers": homepage note says comparison is to the AWS/Azure average, citing the Scaleway Impact Report 2025. The eco-friendly page instead compares only PUE (1.25 vs 1.55 industry average, 19.4% better) and WUE (0.25 vs 1.8). So the 40% figure is not backed by a published calculation. Eden AI calls it "their claim" and does not verify it. [Company claim] — [greenpt.com](https://greenpt.com/); [eco-friendly-ai](https://greenpt.com/eco-friendly-ai); [Eden AI](https://www.edenai.co/post/the-greenest-ai-call-is-the-one-you-did-not-oversize)
- Frida page: "40% lower CO2 than hyperscalers, over 20% less energy, 90% of AI tasks handled by GreenPT", with no sources. (">20% less energy via model selection" is the Frida phrasing; "90% of AI tasks handled by GreenPT" is not explained.) [Company claim] — [greenpt.com/frida](https://www.greenpt.com/frida)
- Output-length reduction, "roughly one-third to three-quarters versus the base model" (GLM 5.2): GreenPT's own test set; most savings came from shorter reasoning and explanations, not shorter code. The article gives no test set, sample size, prompts or per-model numbers. This applies to the compression models, not the router. Eden AI repeats GreenPT's figure. [Company claim, relayed by a commercial partner] — [Eden AI post, last updated 4 Dec 2026](https://www.edenai.co/post/greenpt-green-alternative-ai-models-eden-ai)
- Energy/CO2 measurement: per Eden AI quoting GreenPT, energy is read from the GPU hardware and carbon uses live grid intensity; each response has an `impact` object (inference time, watt-milliseconds, micrograms CO2e). GreenPT's own pages say energy is "based on data from NVIDIA and hardware" and give a worked example (0.42 Wh at 52 g CO2e/kWh = 0.02 g). The two descriptions differ (hardware read-out vs modelled estimate). "Methodology is published... auditor-ready" but the document was not linked on the page fetched. The page also says it "can't yet verify" the models were trained on renewable energy. [Company claim] — [Eden AI post](https://www.edenai.co/post/greenpt-green-alternative-ai-models-eden-ai); [sustainability](https://www.greenpt.com/sustainability); [eco-friendly-ai](https://greenpt.com/eco-friendly-ai)
- Quality or accuracy numbers for routing: none found anywhere.
- Contradiction on Eden AI: one Eden AI post says "GreenPT is not on Eden AI", while another post (4 Dec 2026) and the provider page list GreenPT models. The posts are days apart, so the earlier one is probably stale. — [post A](https://www.edenai.co/post/the-greenest-ai-call-is-the-one-you-did-not-oversize); [post B](https://www.edenai.co/post/greenpt-green-alternative-ai-models-eden-ai)

### Inferences
- The Medium "router -> 20-30% compute" statement appears to be a loose paraphrase of figures that elsewhere refer to quantization/compression (energy) or prompt compression (tokens). The wording is inconsistent across GreenPT's own materials, so the report should not present "router = 20-30%" as established.
- The Eden AI "one-third to three-quarters" is an output-token reduction from prompt instructions on one model, not routing and not a CO2 measurement.

### Gaps
- No baseline, sample, or method for 20-30%, 40-50%, or 40% CO2 claims. No quality evaluation.

## 4. Does GreenPT call anything else a "decision model"?

### Takeaway
Yes, and this is likely what the hackathon materials mean: **Metis**, launched around 8-12 October 2026, is explicitly "GreenPT's decision model". It is a classifier-style model that returns probabilities for fixed options; it is not a router for choosing LLMs. The coordinator should check whether the hackathon's "decision model" refers to Metis rather than a router.

### Cited Findings
- Metis answers yes/no, multiple-choice and scale questions about a case with a probability for each answer and generates no text. Up to 32 questions per request. [Primary doc] — [docs.greenpt.ai/systemone](https://docs.greenpt.ai/systemone)
- API: `POST /v1/systemone` with `model: "metis"`, a `state` (the case) and `questions` (1-32). Question types: `noul` (yes/no), `choice` (2-255 options), `score` (2-10 ordered levels). `choice`/`score` answers include a 0-1 `confidence`. Questions in one request are decided jointly. Billed on input tokens only; context 32,768 tokens (EU), 262,128 (US). It does not look things up, explain its reasoning or calculate reliably, and is not legal/tax/investment advice. [Primary doc] — [docs.greenpt.ai/systemone](https://docs.greenpt.ai/systemone)
- Underlying model per the docs: "Clef-flash" (Cloudflare, Apache 2.0), a fine-tune of Qwen3.5-9B (Alibaba, Apache 2.0). [Primary doc] — [docs.greenpt.ai/systemone](https://docs.greenpt.ai/systemone)
- Price: EUR 0.12 per 1M tokens. — [greenpt.com/models](https://greenpt.com/models)
- Launch coverage: example of a payment-outage ticket answered in 72 ms (95% service down, 93% technical team, 96% direct action), 0.0047 Wh; "up to five times faster than comparable chat systems", typically under 100 ms; GreenPT positions it against US "Jev" from TypeSafe AI. Use cases named: sorting/routing customer questions, checking case files against internal guidelines; "with high certainty a process can act automatically", low certainty goes to a human. EU-only, no training on customer data. No customers or government users named. All figures from GreenPT. [Company claim via trade press] — [IO+ (8 Oct 2026)](https://ioplus.nl/nl/posts/nederlands-beslismodel-metis-neemt-het-op-tegen-amerikaanse-ai); [Dutch IT Channel (12 Oct 2026)](https://www.dutchitchannel.nl/news/762301/greenpt-lanceert-europese-ai-beslismodel-metis)
- Also available via Eden AI as `greenpt/metis` (32k context), through Eden AI's decisions endpoint (alpha). — [Eden AI provider page](https://www.edenai.co/providers/greenpt)
- Frida is GreenPT's customisable chatbot/assistant platform (FAQ and document upload, website crawl, widget); not called a decision model. A "Government" solution (AI for public-sector organisations) is listed on the site with no detail. — [greenpt.com/frida](https://www.greenpt.com/frida)

### Inferences
- If the hackathon brief says "decision model that chooses which LLM handles each request", it may conflate Metis (decision model) with the "router". Metis could technically be used as a building block for routing (e.g. classify a prompt as simple/complex and pick a model by confidence), but GreenPT does not say it is used that way.

### Gaps
- Whether Metis is used inside GreenPT's own router: not stated anywhere.
- No independent benchmark of Metis (accuracy, calibration).

## 5. Independent testing, academic links

### Takeaway
No independent benchmark or audit of GreenPT's router or its sustainability figures was found, and no academic link to the TU Delft thesis or GreenServ. Only user reviews and product-listing sites exist.

### Cited Findings
- TU Delft MSc thesis "Multi-Model Routing for Energy-Efficient LLM Code Generation" (J.M. Chan, graduation 28 Apr 2026): router sending easier coding tasks to smaller models cut energy by up to 15.3% on HumanEval and MBPP; savings shrink as the accuracy target nears the strong model's level. The record does not mention GreenPT. — [TU Delft repository](https://repository.tudelft.nl/record/uuid:c375c7d0-cd1f-4292-9646-06a2afd61da3)
- GreenServ (arXiv 2601.17551; Ziller, Ilager, Tundo, Bartocci, Mariani, Brandic): contextual-bandit (LinUCB) routing using task type, semantic cluster and text complexity; vs random routing, +22% accuracy and -31% cumulative energy over 5 benchmarks and 16 open LLMs; 71.7% mean accuracy on RouterBench; code is on GitHub. Does not mention GreenPT. — [arXiv](https://arxiv.org/abs/2601.17551)
- A KONVENS 2025 paper on a router combining predicted answer quality with environmental cost reports -39% environmental cost and +3.3% quality vs the best single model. No GreenPT link. — [ACL Anthology](https://preview.aclanthology.org/corrections-2025-09/2025.konvens-2.20.pdf)
- These papers are useful independent evidence that complexity-aware routing can save energy (roughly 15-40% depending on setup and accuracy target), but they are not evidence about GreenPT.
- Reviews: felloai.com review (affiliate-style) calls the numbers "strong on paper" and notes models were trained on conventional infrastructure; Capterra lists a Starter plan at EUR 4.5/month with 15 prompts per day; G2 and Product Hunt listings exist. Camilla Pang's Substack (Apr 2025) is a positive personal account from an unpaid early tester. None tests routing, quality or the carbon numbers. — [felloai](https://felloai.com/greenpt/); [Capterra](https://www.capterra.com/p/10041361/GreenPT/); [Substack](https://camillapang.substack.com/p/my-experience-with-greenpt)
- Eden AI reproduces GreenPT's numbers as GreenPT's own and says it publishes no carbon figure per call itself. It is a commercial partner, so not independent. — [Eden AI](https://www.edenai.co/post/the-greenest-ai-call-is-the-one-you-did-not-oversize)
- No LMArena or other leaderboard entry for GreenPT's own models was found (not exhaustively searched). aiworld.eu, techround/UK100, the EcoSend podcast and G2/Capterra review text were not read.

### Gaps
- LMArena/leaderboards, journalist testing, aiworld.eu, techround, EcoSend podcast not checked.
- Any academic paper citing GreenPT: none found in the searches run.

## 6. Pricing, API, data handling, EU hosting, licensing, Dutch government relevance

### Takeaway
GreenPT offers an OpenAI-compatible EU-hosted API with per-token EUR pricing, a "no training on inputs" statement, and a GDPR/DPA section. No municipal or government customer, procurement framework or partnership was found.

### Cited Findings
- API: OpenAI-compatible `/v1/chat/completions` (with streaming), `/v1/models`, embeddings, reranker; EU default base URL `https://api.greenpt.ai`, US `https://api.us.greenpt.ai`. [Primary doc] — [docs.greenpt.ai](https://docs.greenpt.ai)
- Pricing: see section 2; embeddings `green-embedding` EUR 0.20/1M; rerank EUR 0.12/1M; speech-to-text EUR 0.23-0.37 per hour of audio; reasoning tokens billed as output. — [docs.greenpt.ai/pricing](https://docs.greenpt.ai/pricing)
- Consumer chat: Capterra lists a Starter plan at EUR 4.5/month (15 prompts/day). Frida plans: Individual EUR 49.99, Pro EUR 249.99, Business EUR 399.99 per month; 14-day free trial. — [Capterra](https://www.capterra.com/p/10041361/GreenPT/); [greenpt.com/frida](https://www.greenpt.com/frida)
- Data: "Data stored in EU", "No model training on your inputs", "The models themselves don't store any conversation data"; no retention periods on the homepage. Eden AI relays "only short-lived operational caching". Docs have a Privacy & Legal section (GDPR, processing locations, processors, ToS, custom DPA request) whose sub-pages I could not read (the processors page 404'd). Frida footer claims GDPR, ISO 27001 certified infrastructure, EU hosting. Metis runs only on the EU endpoint. [Company claim] — [greenpt.com](https://greenpt.com/); [docs privacy](https://docs.greenpt.ai/privacy); [greenpt.com/frida](https://www.greenpt.com/frida); [Eden AI](https://www.edenai.co/post/greenpt-green-alternative-ai-models-eden-ai)
- Licensing: GreenPT's own platform code is not shown to be open source; models served are third-party open-weight models (Mistral, OpenAI gpt-oss, GLM, DeepSeek, Kimi, MiniMax, Gemma). Metis is a fine-tune of Apache-2.0 models per the docs; whether GreenPT's own weights are published was not found. The podcast mentions an open-source package for token savings inside Claude Code and fine-tuned Qwen 9B and 27B coding models ("GreenPT Code" lines), details not verified. — [docs.greenpt.ai/systemone](https://docs.greenpt.ai/systemone); [enjins.com](https://enjins.com/ai-x-climate-podcast-ep-3-inside-greenpt-robert-keus-founder-ceo/)
- Government: homepage and Frida page list a "Government: AI for public-sector organisations" solution with no detail; searches found no municipality using GreenPT or Frida. Not found: any link to Amsterdam, Hilversum or "Code overheid". Company background: Utrecht-based, founded 2025, CEO Robert Keus (also behind the Brthrs agency), CTO Cas Burggraaf. — [greenpt.com](https://greenpt.com/); [IO+](https://ioplus.nl/nl/posts/nederlands-beslismodel-metis-neemt-het-op-tegen-amerikaanse-ai); [DEN](https://www.den.nl/en/knowledge-and-inspiration/greenpt-a-sustainable-dutch-ai-platform)

### Inferences
- For a hackathon, GreenPT's API could serve as an EU-hosted model backend. Whether it meets a given government's procurement or data-processing requirements needs a direct check of the DPA, sub-processors and retention terms.

### Gaps
- Data retention periods, sub-processor list, DPA terms: not read.
- Verda (Helsinki) as a provider: only partly corroborated (Eden AI says Finland; GreenPT's page lists Helsinki PUE data per the sustainability page).
- Any Dutch government customer: none found.
- Outdated risk: DEN (July 2025) lists Perplexity-based GreenR and Leafcloud, now superseded by the current docs.
