# GreenPT Metis decision model: technical and evidential profile (with Cloudflare Clef / Clef-flash and TypeSafe AI Jev)

Research date: 9 December 2026. All benchmark numbers below are vendor-reported unless explicitly marked as independent. Several arXiv papers were read only as abstract pages, not full text.

## 1. How does Metis work, and what does GreenPT claim and publish?

### Takeaway
Metis is a thin GreenPT-hosted endpoint over Cloudflare's open-weight Clef-flash (Qwen3.5-9B plus a small scoring head). It returns one softmax probability distribution per question in a single forward pass. GreenPT publishes no accuracy, calibration or benchmark numbers of its own for Metis, only a single 72 ms / 0.0047 Wh example and a link to the Clef-flash model card.

### Cited Findings
- Metis answers yes/no (`noul`), multiple-choice (`choice`) and ordered-score (`score`) questions about a case, returns a probability for every answer, and "reads every answer of a request in a single forward pass, and generates no text". — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- The docs say Metis runs Clef-flash, "a Cloudflare decision model built on Qwen3.5-9B", both Apache 2.0, and that `metis` "is GreenPT's id for this endpoint's model: the model behind it can be replaced without the id changing". So the underlying model is not contractually fixed. — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- Probability mechanics (docs): state, all questions with options, and a fixed instruction form one prompt. `noul` returns P(yes), `no` is the complement. `choice` returns the most likely option plus a probability per option (ties go to first option). `score` returns the expected level (can fall between levels); docs advise reading the largest probability for the most likely level because the two can differ. Each question's probabilities sum to 1. `confidence` exists for `choice` and `score` only and measures "how concentrated the probability is". — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- "Decided jointly": "The questions of a request are decided jointly, so one question can inform the answer to another." To keep answers independent, send a question in its own request. — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- Limits: 32 questions per request; 2–255 options per `choice`; 2–10 levels per `score`; 2,048 total options per request (a `noul` counts as 2); context 32,768 tokens on the EU endpoint and 262,128 on the US endpoint; account-wide rate limit 600 requests per 5-minute window shared across all GreenPT endpoints; if any question fails the whole request fails and nothing is billed. — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- Docs caveats: "It does not calculate reliably", does not look things up, no explanations; not legal/tax/investment advice; with the TypeSafe SDK set both base URL and model and raise the timeout to at least 60 s (SDK default of 10 s can make every attempt fail). — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- Docs example (support ticket): about 0.95 outage, 0.93 for team `technical`, 0.96 for urgency `immediately`; 409 input tokens, 0 output tokens, 72 ms inference, 16,882 Wms energy, 80 µgCO2e. This is the single published data point and is a vendor demo. — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- The docs page does not state prices (it points to `GET /v1/pricing/metis`), languages, privacy/retention terms, or any benchmark/calibration results; it links to the Clef-flash model card for evaluation. — [GreenPT docs: systemone](https://docs.greenpt.ai/systemone)
- IO+ (8 Oct 2026): GreenPT calls Metis a fully European decision model and alternative to US Jev; example of failed payments with 95% service down, 93% technical team, 96% direct action; 72 ms and 0.0047 Wh; "up to five times faster than comparable chat systems", typically under 100 ms, up to 32 questions; comparison systems not named; GreenPT figures unverified. Runs only on GreenPT's EU endpoint on renewable-powered European data centres; GreenPT says it does not train on customer data; per-response impact report. GreenPT founded 2025; CEO Robert Keus, CTO Cas Burggraaf. GreenPT cites reports that TypeSafe hit a $100M annual run rate within a week of Jev's launch. — [IO+](https://ioplus.nl/nl/posts/nederlands-beslismodel-metis-neemt-het-op-tegen-amerikaanse-ai)
- Dutch IT Channel (12 Oct 2026): three questions answered in 72 ms in a payment outage test, "the only speed figure"; use cases are routing/categorising customer questions and checking files against internal guidelines; EU-only infrastructure; energy per request said to be considerably lower than with LLMs; no quantitative comparison with other models; limitation: the model only assesses the given context and does no external calculation. The "five times faster" claim and supported languages do not appear in this article (a fetch summary reported this; I could not re-verify against the raw page). — [Dutch IT Channel](https://www.dutchitchannel.nl/news/762301/greenpt-lanceert-europese-ai-beslismodel-metis)
- Eden AI lists Metis as `greenpt/metis` (also `metis`): 32,768-token context, EU region, zero data retention, up to 32 questions, $0.13 per 1M input tokens (price/region checked 2 Nov 2026 per Eden). Endpoint is alpha: request/response shapes, model ids and pricing can change without deprecation; "safe to experiment with but risky for critical paths". — [Eden AI decisions docs](https://www.edenai.co/docs/v3/llms/decisions); [Eden AI decision API page](https://www.edenai.co/feature/decision-api)

### Inferences
- Because Metis = Clef-flash (per GreenPT's own docs), the mechanism is the Clef design (section 2), not token log-probs of a chat model. Whether GreenPT further fine-tuned the model is not stated; the docs wording ("the model behind it can be replaced") suggests Metis is a routing id rather than a distinct trained model. This is an inference, not confirmed.
- Latency "72 ms" is inference time reported in the response, probably excluding network; it is not comparable to Cloudflare's 38.8 ms (model-side) or round-trip times without caveats.
- The 262,128-token US context versus 32,768 EU suggests the EU deployment is a smaller or differently configured serving setup; Clef-flash's own context is 16,384–24,576 depending on source (section 2), so GreenPT's 32,768 EU figure does not match Cloudflare's. Unresolved.

### Gaps
- No GreenPT-published accuracy, calibration, Dutch-language or any benchmark for Metis. No SDK, changelog or GreenPT marketing Metis page was retrieved (docs.greenpt.ai/models/metis returned 404; I did not locate greenpt.com Metis page).
- Language support, data retention and EUR price were not on the docs page; EUR 0.12/1M comes from the brief and was not re-verified by me. Eden shows $0.13.
- "Five times faster than comparable chat systems": reported by IO+ summary, absent in Dutch IT Channel; baseline unspecified.
- Whether weights for Metis are downloadable: Clef-flash weights are open (below), but nothing says GreenPT published a distinct Metis checkpoint.

## 2. Cloudflare Clef / Clef-flash

### Takeaway
Clef (27B) and Clef-flash (9B) are open-weight decision models released by Cloudflare on 1 Oct 2026, Jev-API-compatible, with a Qwen backbone plus a joint scoring head trained on synthetic data with calibration-oriented losses and RLCD. Evidence is almost entirely Cloudflare self-reported: Clef-flash roughly matches Jev on knowledge/classification-style tasks but is far weaker on reasoning (GPQA), and no calibration metrics are published.

### Cited Findings
- Release: 1 Oct 2026; Clef 27B (Qwen3.8-27B) and Clef-flash 9B (Qwen3.5-9B), hosted on Workers AI as `@cf/cloudflare/clef-flash`, API compatible with Jev. — [Cloudflare changelog](https://developers.cloudflare.com/changelog/post/2026-10-01-clef-workers-ai/); [Cloudflare blog](https://blog.cloudflare.com/clef-decision-models/); [The Register](https://theregister.com/ai-and-ml/2026/10/01/cloudflare-tries-to-outplay-jev-with-open-weight-clef-models/5300649)
- Architecture: Qwen backbone (frozen) plus a "small transformer head" / joint schema head that scores all options jointly; one logit per option, softmax per question; Clef-flash also has the Qwen vision encoder and takes text, JSON, images (up to 4) and video. So probabilities come from a classification-style head, not LM token log-probs. — [Hugging Face model card](https://huggingface.co/cloudflare/clef-flash); [Cloudflare Workers AI model page](https://developers.cloudflare.com/workers-ai/models/clef-flash/index.md)
- Training (Cloudflare blog): frozen backbones; routing head and rank-256 LoRA adapters optimised jointly; label-smoothed cross-entropy plus a Brier loss for calibration; "internal synthetic datasets permutating field orders, prompts, and schema structures". RLCD stage grants partial credit to adjacent ordinal choices and uses a reference penalty. Datasets are not public (Cloudflare PM confirmed per The Register). — [Cloudflare blog](https://blog.cloudflare.com/clef-decision-models/); [The Register](https://theregister.com/ai-and-ml/2026/10/01/cloudflare-tries-to-outplay-jev-with-open-weight-clef-models/5300649)
- License: Apache-2.0 on Hugging Face (weights); Workers AI page says terms are in the HF license file. — [Hugging Face](https://huggingface.co/cloudflare/clef-flash); [Cloudflare Workers AI page](https://developers.cloudflare.com/workers-ai/models/clef-flash/index.md)
- Context/pricing on Workers AI: 24,576-token context; $0.038 per 1M input tokens, no output charge; zero data retention. HF `encode_record` defaults to 16,384 tokens. Eden AI lists Clef-flash at 16,384 context and $0.04 (served on OVHcloud, EU); a blog reported $0.09. These conflict. — [Cloudflare Workers AI page](https://developers.cloudflare.com/workers-ai/models/clef-flash/index.md); [Eden AI](https://www.edenai.co/docs/v3/llms/decisions); [Flavio Copes](https://flaviocopes.com/clef/)
- Self-reported evals (Cloudflare, "Decision Index 0.2.1", internal run): MMLU 91.8 (Jev 91.7); GPQA Diamond 51.0 (Jev 78.3); ForecastBench Brier 10.6 (Jev 17.4, lower better); invoice processing exact actions 57.1 (Jev 61.8); median latency 38.8 ms (Jev 524.1, a hosted round trip). — [Hugging Face model card](https://huggingface.co/cloudflare/clef-flash)
- Blog table (Clef / Clef-flash / Jev): BFCL 98.47 / 98.76 / 95.75; BANKING77 macro-F1 94.20 / 90.93 / 79.74; CLINC150+OOS 97.43 / 66.77 / 89.27; PhishNChips 79.60 / 75.05 / 62.55. Clef-flash is weaker than Clef on several tasks, notably CLINC150+OOS. Latency median/p95: Clef 209.3/238.6 ms, Clef-flash 38.8/122.4 ms, Jev 524.1/536.0 ms. — [Cloudflare blog](https://blog.cloudflare.com/clef-decision-models/)
- Overall index (as relayed by a blog): Clef 61.2, Jev 57.9, Clef-flash 57.1; Jev wins reasoning-heavy tests (GPQA, MMLU-Pro 82.7 vs 65.9, BBH 92.9 vs 73.7 against Clef). Third-party author measured Clef-flash median ~191–205 ms via REST from Italy, with no side-by-side Jev run. — [Flavio Copes](https://flaviocopes.com/clef/)
- The Register: Cloudflare's scores are not reproduced on the official Decision Index leaderboard and no independent comparisons were cited. — [The Register](https://theregister.com/ai-and-ml/2026/10/01/cloudflare-tries-to-outplay-jev-with-open-weight-clef-models/5300649)
- HF page reports other metadata metrics (safeagents-judge-bench balanced accuracy 0.89, AUROC 0.97; typed-decisions accuracy 0.71), without protocol detail. — [Hugging Face](https://huggingface.co/cloudflare/clef-flash)
- Independent research on the family of designs: an arXiv controlled study re-implemented five readouts (including a Clef-style 27M joint schema head) on one backbone; head design barely matters (81.3–82.0% in-domain on Qwen3-0.6B); asking all questions in one prompt matches one prompt per question but answers depend on question order under causal attention; backbone size matters more. Authors: Rastogi and Saravia, submitted 11 Nov 2026 (v5 1 Dec). — [arXiv 2611.15592](https://arxiv.org/abs/2611.15592)
- Joint-prompt order dependence is relevant to Metis's "decided jointly". — [arXiv 2611.15592](https://arxiv.org/abs/2611.15592)
- Practitioner survey (Roitman, 24 Oct 2026) treats calibration via proper scoring rules/RLCD as central and reports IIA violations and ordinal-scale bias as newly observed phenomena; it does not name Jev/Clef/Metis in the page read. — [arXiv 2610.33775](https://arxiv.org/abs/2610.33775)

### Inferences
- Clef-flash being a 9B model with a head means Metis inherits its profile: strong on routing/classification, weaker on reasoning-heavy questions (GPQA 51.0 vs Jev 78.3). That matters if Metis is used for case-file guideline checks requiring multi-step reasoning.
- CLINC150+OOS macro-F1 of 66.77 for Clef-flash versus 97.43 for Clef suggests large variance across tasks, and out-of-scope handling may be weak at 9B. Not independently verified.
- Cloudflare's "calibrated" claim rests on training losses; no ECE/reliability numbers were found, so confidence thresholds for automatic action need local validation.

### Gaps
- Full Hugging Face model card (training data, limitations, languages) is absent; the page lacks these sections. Dutch/multilingual performance not published (Qwen3.5 is multilingual but no decision eval in Dutch was found).
- No independent evaluation of Clef-flash found. Pricing and context-window figures conflict across sources.
- The Hugging Face license text itself was not read; one search summary said Apache-2.0 while another source says open-weight only. The HF page states Apache-2.0.

## 3. TypeSafe AI Jev and other decision models

### Takeaway
Jev (launched 15 Sep 2026) is a closed, API-only "System One" model that the whole category copies; it is the only one with several independent academic evaluations. Those show good accuracy and calibration on classification-style benchmarks but order/option-name sensitivity and weakness on rubric, noisy-label and low-resource-language tasks.

### Cited Findings
- Launch 15 Sep 2026 with a $40M seed (DCVC); TypeSafe claims 40–200x faster than LLMs at a fraction of the cost, 70–500 ms latency. Coverage flags these as vendor-reported; TypeSafe admits its workflow evals were built by its own team. Weights and parameter count undisclosed; trained with RLCD. — [The Register](https://www.theregister.com/a/5296711); [InfoQ](https://infoq.com/news/2026/10/typesafe-ai-jev-released); [VKTR](https://www.vktr.com/ai-platforms/chatgpt-cocreator-launches-typesafe-ai-with-jev/)
- Price $0.042 per 1M input tokens, output free, versus $2 input / $12 output for a comparison LLM in TypeSafe's demo; demo 0.114 s vs 8.566 s. The "hallucination-free" claim is criticised as apples-to-oranges. The Register cites no independent testing. — [The Register](https://www.theregister.com/a/5296711)
- Jev limits: up to 64k tokens per request, state plus longest question limited to 32k; text only. — [The Register](https://theregister.com/ai-and-ml/2026/10/01/cloudflare-tries-to-outplay-jev-with-open-weight-clef-models/5300649)
- Independent evaluation 1 (Deußer et al., submitted 29 Sep 2026, v2 29 Oct): zero-shot on 37 datasets for under $10; Jev 95–99% on IMDB, SST-2, HellaSwag, ARC; beats Qwen3.8-27B on 27 of 37 datasets and Gemma-4-E4B on all 37; choice probabilities "well calibrated" and support selective prediction; all models struggle with low-resource languages, fine-grained/noisy labels and rubric judgments; threshold tuning raised micro-F1 on UNFAIR-ToS from 0.50 to 0.75; sequential tasks mixed (ALFWorld 35%, TextWorld 42%, BabyAI-Text 21%; Qwen higher on ALFWorld/TextWorld). Code and raw responses released. — [arXiv 2609.37647](https://arxiv.org/abs/2609.37647)
- Independent evaluation 2 (Song et al., Oct 2026): option shuffling keeps Jev accuracy within 2 pp but its cumulative failure set grows by 27.3–28.5%; Jev does not generally outperform generative LLMs in keeping correct choices; unanimous votes often still wrong. — [arXiv 2610.35826](https://arxiv.org/abs/2610.35826)
- Independent evaluation 3 (Sun et al., 22 Sep 2026, v3 8 Oct): typed decision models follow option names rather than definitions; using yes/no names raised decision flip rates by up to 70.4 pp and cut mean AUC from 93.8% to 23.2% after reassignment; 0% type errors does not mean correct decisions. — [arXiv 2609.26758](https://arxiv.org/abs/2609.26758)
- Other "decision models" with probability outputs: Cloudflare Clef/Clef-flash; Microsoft Decision 1 (Azure AI Foundry, 32,768 context, $0.042 per Eden); open reproductions (arXiv notes Nimble, Decision 1.0–3.0; Roitman notes 70+ reproductions); DiffusionGemma Jev, Kev 9B and Laya in Cloudflare's comparison. Eden AI says it lists "8 decision models" but named five (Jev, Clef-flash/Clef, Metis, Decision 1, plus others not named on the page read). — [Eden AI](https://www.edenai.co/docs/v3/llms/decisions); [arXiv 2611.15592](https://arxiv.org/abs/2611.15592)
- Price comparison (per 1M input tokens, Eden AI): Jev $0.042, Clef-flash $0.04, Clef $0.24, Decision 1 $0.042, Metis $0.13. Metis costs about 3x the other 9B-class and Jev options when bought through Eden. — [Eden AI](https://www.edenai.co/docs/v3/llms/decisions)

### Inferences
- Metis's price premium (about 3x Clef-flash on Workers AI/Eden) buys EU-only hosting, GreenPT's impact report and a European vendor, not a better model, given it is the same Clef-flash. Eden also lists Clef-flash itself as EU-hosted (OVHcloud) with zero retention, so EU residency alone does not differentiate Metis.
- The independent findings on Jev (calibrated on average, but sensitive to option order and names) plausibly transfer to Clef-flash and thus Metis because they share a design family and the same Jev-compatible interface. Only one independent paper tested Jev's calibration; none tested Metis or Clef-flash. This transfer is inference.
- Metis's "decided jointly" design and question-order dependence (arXiv 2611.15592) mean question order and batching could change answers; GreenPT's own advice to send questions separately for independence supports this.

### Gaps
- No independent evaluation of Jev's real latency/price at scale; no independent test of Metis, Clef or Clef-flash found.
- Jev docs (typesafe.ai) were not read directly; Jev facts come from press and arXiv. Some arXiv papers were read as abstracts only.

## 4. Independent testing of Metis, and practical details

### Takeaway
No independent test, benchmark, developer blog, LinkedIn test or hackathon material on Metis was found as of 9 Dec 2026; all performance claims trace to GreenPT's launch materials.

### Cited Findings
- Searches for Metis tests/reviews returned only the two launch articles; coverage notes GreenPT's numbers are unverified and no Dutch-language results exist. — [IO+](https://ioplus.nl/nl/posts/nederlands-beslismodel-metis-neemt-het-op-tegen-amerikaanse-ai); [Dutch IT Channel](https://www.dutchitchannel.nl/news/762301/greenpt-lanceert-europese-ai-beslismodel-metis)
- Practical: EU-only (EU endpoint 32,768 tokens; US endpoint 262,128 tokens per the docs); EU, zero data retention per Eden AI; GreenPT says it does not train on customer data; rate limit 600 requests/5 min account-wide; billed on input tokens; Eden AI alpha caveat; API is TypeSafe System One compatible so the Jev SDK works with changed base URL and model. — [GreenPT docs](https://docs.greenpt.ai/systemone); [Eden AI](https://www.edenai.co/docs/v3/llms/decisions); [IO+](https://ioplus.nl/nl/posts/nederlands-beslismodel-metis-neemt-het-op-tegen-amerikaanse-ai)
- Self-hosting: Clef-flash weights are Apache-2.0 on Hugging Face and an Ollama listing exists; one outlet says Clef-flash needs a GPU with at least 41 GB VRAM at 64k context. — [Hugging Face](https://huggingface.co/cloudflare/clef-flash); [The Register](https://theregister.com/ai-and-ml/2026/10/01/cloudflare-tries-to-outplay-jev-with-open-weight-clef-models/5300649)

### Inferences
- Anyone wanting open weights can self-host Clef-flash directly, without Metis; Metis adds a managed EU endpoint.
- Comparison with a general LLM: no GreenPT-published head-to-head exists; the only comparative evidence is Jev-vs-LLM papers (mixed) and Cloudflare's own tables.

### Gaps
- Languages supported (Dutch) not documented by GreenPT; EUR price and data-retention terms not verified on GreenPT's own privacy page; no SDK or changelog found; greenpt.com Metis page not read.
- Brief's claims that I could not re-verify directly: EUR 0.12 price, "five times faster" (conflicting between the two articles).
