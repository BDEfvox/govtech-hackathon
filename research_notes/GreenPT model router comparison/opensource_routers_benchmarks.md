# Open-source and academic LLM routers, and independent benchmarks of routers (research as of 9 Dec 2026)

Status labels: PR = peer-reviewed venue (as stated on the source page or search result), PP = arXiv preprint (no venue found). Several venue facts could not be confirmed from the pages fetched; these are flagged.

## Main open-source router designs and their reported results

### Takeaway
Router designs fall into five families: (1) preference/similarity-trained binary routers (RouteLLM), (2) embedding/kNN/classifier routers on per-query correctness (RouterBench baselines, RouterDC, GraphRouter, MixLLM), (3) cascades with a verifier (FrugalGPT, AutoMix), (4) policy/intent routers where a human writes the route rules (Arch-Router, semantic-router, vLLM Semantic Router, NVIDIA blueprint), and (5) online bandits (GreenServ, MixLLM). Headline savings in the original papers (40-98%) are measured on narrow benchmarks against a single strong model; independent benchmarks (next section) find much smaller or no gains in many settings.

### Cited Findings
**RouteLLM (LMSYS; arXiv 2406.18665, June 2024, v4 Feb 2025)**
- Four trained routers plus random baseline: `mf` (matrix factorization, recommended), `sw_ranking` (similarity-weighted Elo), `bert` (BERT classifier), `causal_llm` (LLM classifier). Apache-2.0. Default pair GPT-4 / Mixtral 8x7B, any pair configurable via LiteLLM; a per-request cost threshold sets the trade-off, and the repo recommends calibrating the threshold on a sample of your own queries. Needs an OpenAI key for mf/sw_ranking embeddings. — [GitHub](https://github.com/lm-sys/RouteLLM)
- Repo claims up to 85% cost reduction at 95% of GPT-4 quality on MT-Bench. — [GitHub](https://github.com/lm-sys/RouteLLM)
- Paper table (calls to GPT-4 needed, random router needs ~50%): MT-Bench at 95% of GPT-4 quality: best router (matrix factorization, Arena + judge data) 13.4% of calls (3.66x saving vs random). MMLU at 92% of GPT-4: best (SW ranking, Arena + gold labels) 35.4%. GSM8K at 87% of GPT-4: best (causal LLM, Arena + judge) 33.6%. Note the three quality targets differ; the page flagged an internal inconsistency in the GSM8K text. — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4)
- Training data: ~80k Chatbot Arena battles (65k after pruning, 64 models, 10 tiers); ~120k judge-labelled augmentation samples costing ~$700; gold-label augmentation of ~1,500 MMLU questions (<2% of data). On MMLU/GSM8K, plain Arena data alone did not work well; augmentation was needed. — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4)
- Routing overhead per million requests: MF $3.32 (155 req/s), BERT $3.19 (70 req/s), causal LLM $5.23 (42 req/s), SW ranking $39.26 (2.9 req/s); at most 0.4% of GPT-4 generation cost. — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4)
- Generalisation without retraining to other model pairs (MT-Bench): Claude 3 Opus/Sonnet and Llama 3.1 70B/8B; best routers need about half the strong-model calls of random at CPT(80%). — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4)
- Venue: arXiv page shows only a preprint; ICLR 2025 acceptance not confirmed from the pages I read (my recollection is ICLR 2025, unverified). — [arXiv](https://arxiv.org/abs/2406.18665)

**Arch-Router (Katanemo; arXiv 2506.16655, June 2025, PP)**
- 1.5B model fine-tuned from Qwen2.5-1.5B on ~43k samples (5,194 conversations, 981 domains, 3,156 actions). Users write route policies (name + natural-language description, Domain-Action taxonomy) and map each to a model; the router reads the conversation plus policies and outputs the route name. New models are added by editing the mapping, no retraining. — [arXiv HTML](https://arxiv.org/html/2506.16655)
- It routes by policy match (preference/intent alignment), NOT by predicted quality or cost; paper reports no cost comparison and lists quality/cost hybrid as future work. — [arXiv HTML](https://arxiv.org/html/2506.16655)
- Policy-matching accuracy 93.17% overall vs Claude-3.7-Sonnet 92.79%, GPT-4o 89.74%, GPT-4o-mini 82.79% (margin over best rival ~0.4 points; benchmark labels partly LLM-made). Latency 51 ± 12 ms self-hosted on L40S vs 737-1450 ms for API LLMs (different hosting conditions, OpenRouter snapshots). Limitations: overlapping policies, fails most on ambiguous first turns, quality capped by the user's model choice. A case study vs RouteLLM is a single conversation (anecdotal). — [arXiv HTML](https://arxiv.org/html/2506.16655)

**FrugalGPT (Chen, Zaharia, Zou; arXiv 2305.05176, May 2023; no venue on arXiv page)**
- Cascade: query cheap models first, a learned scorer accepts or escalates. Reports matching the best single LLM (e.g. GPT-4) with up to 98% cost reduction, or +4% accuracy over GPT-4 at equal cost. — [arXiv](https://arxiv.org/abs/2305.05176)

**Hybrid LLM (Ding et al.; arXiv 2404.14618, Apr 2024; ICLR 2024 main track)**
- Binary router between a small and large model with a tunable quality threshold; up to 40% fewer large-model calls with no drop in quality. — [arXiv](https://arxiv.org/abs/2404.14618)

**AutoMix (arXiv 2310.12963; NeurIPS 2024 per arXiv comments)**
- Self-verification by the small model plus a POMDP router; >50% compute cost reduction at comparable performance across five models and five datasets. — [arXiv](https://arxiv.org/abs/2310.12963)

**RouterDC (arXiv 2409.19886; NeurIPS 2024)**
- Encoder plus learnable LLM embeddings trained with dual contrastive losses; +2.76% in-distribution and +1.90% out-of-distribution over the top individual LLMs and existing routers (page does not specify the baseline/metric). — [arXiv](https://arxiv.org/abs/2409.19886)

**GraphRouter (arXiv 2410.03834, Oct 2024, v2 Mar 2025; venue not confirmed on page)**
- Heterogeneous graph of tasks, queries, LLMs; edge prediction of quality and cost; inductive, so new LLMs need no retraining. Claims at least 12.3% improvement over existing routers. — [arXiv](https://arxiv.org/abs/2410.03834)

**MixLLM (arXiv 2502.18482; NAACL 2025 main per arXiv comments)**
- Query tags + lightweight quality/cost predictors + meta decision maker, contextual bandit with continual training so models can be added/removed. 97.25% of GPT-4 quality at 24.18% of cost under a time constraint. — [arXiv](https://arxiv.org/abs/2502.18482)

**EmbedLLM (arXiv 2410.02223, Oct 2024)**: abstract gives no numbers; venue not confirmed. In LLMRouterBench it is among the leading methods (see below). — [arXiv](https://arxiv.org/abs/2410.02223)

**semantic-router (Aurelio Labs; MIT)**
- Embeds each route's example utterances and picks the nearest route to the query; optional confidence threshold returns None; no model training needed, optional calibration with labelled queries (docs example uses 18). Claims "milliseconds" with no benchmark figures. It is a topic/intent matcher, not a quality-predicting router. — [GitHub](https://github.com/aurelio-labs/semantic-router)

**vLLM Semantic Router (arXiv 2603.04444, Feb 2026, v4 Jun 2026, PP)**
- Signal-driven decision engine with thirteen selection algorithms, plugin chains for safety/hallucination detection, routes across vLLM, OpenAI, Anthropic, Azure, Bedrock, Gemini; project blog (Jul 2026) moves toward "Mixture-of-Models". — [arXiv](https://arxiv.org/abs/2603.04444), [GitHub](https://github.com/vllm-project/semantic-router)
- In RouterArena it reached 67.3% accuracy at $1.67/1k queries and about 35% lower cost than the best model with <2% accuracy loss (see benchmarks). — [RouterArena](https://arxiv.org/html/2510.00202v3)

**NVIDIA LLM Router blueprint (v2 experimental; Apache-2.0)**
- Returns a model name only (does not proxy). Intent-based router: Qwen 1.7B classifies intents (hard_question, chit_chat, image_understanding...) mapped to models, no training. Auto-router: CLIP embeddings + neural net predicting best model by quality/latency/cost. Needs a 16 GB GPU for the Qwen intent router. Docs give no quantified results or training-data description. — [GitHub](https://github.com/NVIDIA-AI-Blueprints/llm-router)

**LiteLLM routing**: only used as the model-access layer by RouteLLM (per RouteLLM README). I did not research LiteLLM's own router (load balancing/fallback, not quality-based) - see Gaps. — [GitHub](https://github.com/lm-sys/RouteLLM)

**Newer 2026 methods**
- GreenServ (energy-aware contextual bandit) - see energy section.
- "Measured Joules, Learned Routes" (arXiv 2609.23085, 19 Sep 2026, PP): LLM router trained with SFT then GRPO on measured GPU energy/latency/correctness across 7 tasks; abstract page gives no savings numbers. — [arXiv](https://arxiv.org/abs/2609.23085)
- Avengers / Avengers-Pro (clustering-based, no neural training) is near the top in LLMRouterBench. — [arXiv HTML](https://arxiv.org/html/2601.07206)

### Inferences
- For a hackathon, the cheapest credible builds are: RouteLLM (Apache-2.0, ready-made, but trained on English Arena data and a strong/weak pair), a kNN or embedding+classifier router on your own labelled data (strong in benchmarks, below), or a rule/intent router (semantic-router, Arch-Router) if the aim is policy control rather than cost optimisation.
- Arch-Router and semantic-router solve a different problem (matching a prompt to a human-defined category) from quality/cost routers; accuracy numbers are not comparable across the two groups.

### Gaps
- LiteLLM's own routing strategies, and the NVIDIA v1 blueprint results, were not examined.
- Venue for GraphRouter, EmbedLLM, RouteLLM (ICLR 2025?) not confirmed on fetched pages.
- Paper-by-paper numbers on RouterDC/GraphRouter/MixLLM come from abstracts only (baselines unspecified).

## Independent benchmarks: do routers beat simple baselines?

### Takeaway
Independent benchmarks consistently find that trained routers give modest gains over always-use-the-best-model, often cluster at a common "plateau" far below the oracle, and that a tuned kNN or a fixed task-to-model table is competitive with complex learned routers. Large savings (30-35% cost at <2% accuracy loss) appear for the better routers in some settings, but several (including popular commercial and open ones) lose to the best single model.

### Cited Findings
**RouterBench (Hu et al., Martian; arXiv 2403.12031, Mar 2024; PP on arXiv page)**
- 405k+ precomputed outcomes, 11 models, 8 datasets/64 tasks. Introduces AIQ (normalised area under the non-decreasing convex hull of the cost-quality curve) and a "Zero router" baseline (probabilistic mixing of models on the convex hull); a router is only meaningful if it beats it. — [arXiv HTML](https://arxiv.org/html/2403.12031)
- KNN/MLP predictive routers roughly match the best single LLMs at similar or lower cost but do not significantly beat the Zero router; AIQ higher on MMLU and Winogrande, comparable on HellaSwag/GSM8K, lower on ARC-Challenge and MBPP. Oracle far better (MMLU ~0.96 accuracy at ~0.30 cost vs ~0.83 at ~4.09 for GPT-4). Cascades beat the Zero router only if the judge error rate is below ~0.1 and degrade quickly above ~0.2. Quality and dollar cost only, no latency. — [arXiv HTML](https://arxiv.org/html/2403.12031)

**RouterEval (Huang et al., Sun Yat-sen Univ.; arXiv 2503.10657, Mar 2025; EMNLP 2025 Findings)**
- 200M+ performance records, 12 evaluations, 8,500+ LLMs. Finds a capable router with many candidates would give "model-level scaling up", but most existing routing methods still have significant room for improvement. — [search result](https://arxiv.org/abs/2503.10657v2), [ACL Anthology](https://aclanthology.org/2025.findings-emnlp.208/)

**"When Simple kNN Beats Complex Learned Routers" (Li; arXiv 2505.12601, 19 May 2025; PP)**
- Tuned kNN (k=100) matches or beats learned routers on utility prediction (avg AUC 52.68 vs MLP 51.71, graph 51.82; linear 53.14 is slightly higher; oracle 64.91, random 40.35). But in model selection (average utility) kNN (39.75) trails linear 42.33, MLP 42.85, D-Attn 43.31. Benchmarks: AlpacaEval, Open LLM Leaderboard v2, HELM-Lite, RouterBench, plus a vision-language set. No tests of generalisation to new models/tasks. No empirical data-size figures. — [arXiv HTML](https://arxiv.org/html/2505.12601v1)

**RouterArena (Rice Univ.; arXiv 2510.00202, v3; ICLR 2026 poster)**
- Open platform, leaderboard at routeworks.github.io, code github.com/RouteWorks/RouterArena. Scores accuracy, cost, optimality (optimal selection/accuracy/cost ratios), robustness, latency; Arena Score = weighted harmonic mean of normalised cost and accuracy (beta 0.1, favouring accuracy). — [arXiv HTML v3](https://arxiv.org/html/2510.00202v3), [ICLR](https://iclr.cc/virtual/2026/poster/10011126)
- Overall accuracy / cost per 1k queries: GPT-5 (single model) 74.0% / $14.02; Azure-Router 68.1% / $0.54; NotDiamond 68.0% / $9.34; vLLM-SR 67.3% / $1.67; MLP 61.6% / $4.83; KNN 58.7% / $4.27; RouteLLM 47.0% / $0.27; RouterDC 32.0% / $0.07. — [arXiv HTML v3](https://arxiv.org/html/2510.00202v3)
- vLLM-SR and CARROT ~35% lower cost than the best model at <2% accuracy loss. Routers generally choose models costlier than needed (MIRT-BERT reaches ~77% of optimal accuracy at ~5x optimal cost); the paper concludes no router combines low cost and high accuracy. Robustness to perturbations uniformly low. vLLM-SR and RouteLLM latency high because they call an embedding API; others under 100 ms. — [arXiv HTML v3](https://arxiv.org/html/2510.00202v3)
- Caveat: the accuracy gap of RouteLLM (47.0%) is partly because it is a binary strong/weak router configured with its default pair, so the comparison with multi-model routers is not like-for-like (my inference; the page does not say this).

**LLMRouterBench (arXiv 2601.07206, 12 Jan 2026; PP)**
- ~400k instances, 21 datasets, 33 models. In the 7B-class setting (20 models, 15 datasets) many routers perform similarly and several recent approaches fail to reliably beat a simple baseline; big gap to oracle remains. In the flagship performance-cost setting (13 models, 10 datasets, GPT-5 as best single), top routers gain up to ~4% accuracy over Best Single and cut cost up to 31.7% at matched accuracy; several routers do not beat Best Single; binary routers (HybridLLM, FrugalGPT) struggle to save cost without losing accuracy; OpenRouter is -24.7% relative to Best Single. Embedding model choice matters little; adding models gives diminishing returns and a well-chosen subset can beat a larger pool. — [arXiv HTML](https://arxiv.org/html/2601.07206)

**"The Routing Plateau" (Lu et al.; arXiv 2606.07587, 27 May 2026, v2 28 Sep 2026; PP)**
- 21 routing methods on 5 benchmarks reach similar accuracy well below the oracle; routers learn global average model quality not query-specific signals. A 300K-query benchmark (Nine-by-300k) with more data, bigger encoders and end-to-end fine-tuning added only 1.24 percentage points on average across eight routers. — [arXiv](https://arxiv.org/abs/2606.07587)

**"Most of the LLM Routing Gap Is Task Type" (Lee; arXiv 2608.23023, Aug 2026; PP, single author)**
- 14 models, 294 questions, 7 task types, 3 languages (Korean, English, Hindi). A static one-model-per-task-type table solved 262/294 at $3.33 vs 245/294 for the best single model at $7.69; rerunning the same matrix changed 5.37% of scores. Only 6 questions left for a learned router. Caveats: tiny dataset, fit and score on the same questions without holdout. — [arXiv](https://arxiv.org/abs/2608.23023)

**Generalisation to new models/domains**
- RouteLLM transfers to other model pairs without retraining at reduced but real benefit (see above) — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4); RouterDC reports +1.90% out-of-distribution — [arXiv](https://arxiv.org/abs/2409.19886); GraphRouter and MixLLM are designed to accept new models without full retraining — [GraphRouter](https://arxiv.org/abs/2410.03834), [MixLLM](https://arxiv.org/abs/2502.18482). A 2025 survey names poor generalisation to new LLM candidates as a key limitation — [arXiv 2502.00409](https://arxiv.org/pdf/2502.00409v3) (seen via search snippet only). Li (kNN paper) did not test it. I found no independent benchmark that directly tests adding unseen models.

### Inferences
- When judging any router (GreenPT's included), the minimum bar is: beat best-single-model and the Zero/convex-hull mix (random mix between cheap and strong model) on a cost-quality curve measured on your own queries. Many published routers fail this bar on independent benchmarks.
- Cost savings of ~30-35% at ~1-2% quality loss versus a strong flagship model appear to be the realistic ceiling for good routers in RouterArena/LLMRouterBench; 85-98% numbers come from original papers on easy pairs (e.g. GPT-4 vs Mixtral on MT-Bench) and cheap-vs-expensive gaps.
- The 20-30% compute-savings claim of GreenPT is in the same range as the better independently measured routers, but I did not evaluate GreenPT itself.

### Gaps
- Full LLMRouterBench text beyond first 100k characters not read; per-router numbers (Gap@Oracle) are in figures not available as text.
- RouterArena live leaderboard numbers may have changed; figures are from v3 paper.
- RouterEval per-router results not retrieved.
- No benchmark found that evaluates Dutch.

## Energy-focused routing research

### Takeaway
Energy-aware routing papers report roughly 15-30% energy savings versus naive baselines (random mixing or an interpolated cheap/strong baseline), with savings shrinking as accuracy targets approach the strong model. Neither TU Delft thesis nor GreenServ mentions GreenPT on the pages I read.

### Cited Findings
**GreenServ (Ziller, Ilager, Tundo, Bartocci, Mariani, Brandic; arXiv 2601.17551, 24 Jan 2026, v2 27 Feb 2026; PP; affiliations not shown on the page)**
- Contextual multi-armed bandit (LinUCB) using query features: task type, semantic cluster, text complexity; learns online, no offline calibration, models can be added. 16 open LLMs, 5 tasks. Versus random routing: +22% accuracy and -31% cumulative energy. — [arXiv abs](https://arxiv.org/abs/2601.17551), [arXiv HTML v2](https://arxiv.org/html/2601.17551v2)
- Versus static models (lambda=0.4): accuracy ~0.65 at ~165 Wh; random ~0.51; largest model (Yi-34B) ~0.39 accuracy, GreenServ uses 64% less energy; highest-accuracy model (Gemma-3-27B) GreenServ uses ~75-77% less energy but is 10-12% lower in accuracy; smallest model (Qwen2.5-0.5B) accuracy ~0.33, but uses less energy. On RouterBench (~36k queries, 9 tasks): AIQ 0.607, avg accuracy 71.7%, peak 75.7%. — [arXiv HTML v2](https://arxiv.org/html/2601.17551v2)
- Energy measured on one NVIDIA A100 with the zeus library, batch size 1. Routing overhead ~7.77 ms per query (task classification 3.04 ms, clustering 3.37 ms, complexity 0.15 ms, bandit 0.86 ms) = ~3.9% of median latency for Gemma-3-27B, ~21.6% for Llama-3.2-1B. — [arXiv HTML v2](https://arxiv.org/html/2601.17551v2)
- Limitations stated: assumes stationary rewards (slow drift adaptation); only tasks with objective ground truth (EM, ROUGE); no concurrency/batching; hardware-specific latency profiles; no multilingual mention. — [arXiv HTML v2](https://arxiv.org/html/2601.17551v2)

**TU Delft thesis "Multi-Model Routing for Energy-Efficient LLM Code Generation" (J.M. Chan; MSc, graduation 28 Apr 2026; supervisors E. Barba Roque, L. Miranda da Cruz; committee A. van Deursen, J. Yang)** — [TU Delft repository](https://repository.tudelft.nl/record/uuid:c375c7d0-cd1f-4292-9646-06a2afd61da3)
- Two-model pool: DeepSeek-Coder-1.3B (53.25% accuracy, 82.09 J/task) and Qwen2.5-Coder-3B (68.01%, 160.84 J/task) on HumanEval + MBPP (1,138 tasks); Oracle 72.93% at 94.01 J. Optimal labels send 64% of tasks to the small model. Measured on an RTX 4090. — [thesis PDF](https://repository.tudelft.nl/file/File_e0b4fee2-13bb-4cd4-9a56-7d953aceba5f) (read locally via pdftotext)
- Routers (CodeBERT embeddings): XGBoost regressor 59.30% accuracy at 96.86 J = 15.3% energy reduction vs an interpolated cheap/strong baseline (114.36 J); KNN regressor 11.45%; logistic-regression classifier 59.81% at 107.34 J = 8.32%; KNN classifier 6.44%. Savings fall sharply as accuracy targets approach the stronger model's. — [thesis PDF](https://repository.tudelft.nl/file/File_e0b4fee2-13bb-4cd4-9a56-7d953aceba5f)
- Overhead: CodeBERT embedding dominates routing overhead (~405 J to embed the whole dataset), then XGBoost; logistic regression negligible. Limitations: small, simple datasets; unit tests not sufficient for correctness (router may prefer short, partly-correct code); prompt-phrasing sensitivity. — [thesis PDF](https://repository.tudelft.nl/file/File_e0b4fee2-13bb-4cd4-9a56-7d953aceba5f)
- Note the "up to 15.3%" is relative to a hypothetical interpolation between the two models, not relative to always using the large model. Versus always-Qwen, the router at 59.3% accuracy sacrifices ~9 points accuracy to save ~40% energy (my arithmetic from the table: 96.86 vs 160.84 J).

**Other energy/carbon routing preprints (abstract-level only, not verified in full)**
- Carbon-aware function calling in edge-cloud LLM systems (arXiv 2609.13559): ~4x average carbon reduction at cloud-level accuracy. GAR carbon-aware routing via constrained optimisation (arXiv 2605.11603). Edge-cluster sustainability (arXiv 2512.04088). Context-aware model switching (arXiv 2602.22261). All via one search-result summary. — [search results](https://arxiv.org/pdf/2609.13559), [GAR](https://arxiv.org/pdf/2605.11603)
- Measured Joules, Learned Routes (arXiv 2609.23085): see above, no numbers on abstract page. — [arXiv](https://arxiv.org/abs/2609.23085)

**GreenPT link**
- Neither the GreenServ arXiv page nor the TU Delft record mentions GreenPT. A web search about GreenPT surfaced press about a GreenPT "Metis" decision model (October 2026) whose energy figures come from GreenPT and are not independently verified. — [Dutch IT Channel](https://www.dutchitchannel.nl/news/762301/greenpt-lanceert-europese-ai-beslismodel-metis), [IO+](https://ioplus.nl/en/posts/dutch-ai-model-metis-takes-on-us-giants-in-automated-decisions) (search snippets only, not opened)

### Inferences
- Energy savings track the compute gap between pool models; with a 2-model pool of similar size (1.3B vs 3B), only ~15% beyond interpolation is achievable. Savings "vs random" (GreenServ -31%) are weaker evidence than savings vs always-best-model.
- Energy is measured only on GPU/CPU inference, not router training or embedding for the whole system (the thesis does include embedding overhead).

### Gaps
- No evidence found of a link between GreenServ/TU Delft thesis and GreenPT (pages searched for the name only via WebFetch summaries).
- Authors' affiliation for GreenServ not confirmed on page.
- Energy papers' numbers for newer 2026 preprints not verified beyond abstracts.

## Practical guidance: data needs, latency, failure modes, evaluation

### Takeaway
Routers can be trained with ~1.5k to ~100k labelled examples depending on design; embedding-based routers add well under 10 ms (when run locally), but API-embedding routers can add hundreds of ms. Documented failure modes are misrouting by averaging, brittleness to perturbation, English-centric training, and non-stationarity. Evaluate on your own traffic using a cost-quality curve against best-single and Zero-router baselines.

### Cited Findings
- Data: RouteLLM used ~65k Arena battles plus judge/gold augmentation (gold: ~1.5k labelled examples, <2% of data, sufficed to lift MMLU performance) — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4). Arch-Router: ~43k samples — [arXiv HTML](https://arxiv.org/html/2506.16655). semantic-router: a handful of example utterances per route, calibration with ~18 labelled queries in docs example — [GitHub](https://github.com/aurelio-labs/semantic-router). GreenServ: online bandit, no offline calibration — [arXiv HTML v2](https://arxiv.org/html/2601.17551v2). The Routing Plateau: 300K queries and bigger encoders gave only +1.24 points — [arXiv](https://arxiv.org/abs/2606.07587), so more data is not the main lever.
- Latency: GreenServ ~7.8 ms; Arch-Router 51 ms; RouteLLM MF 155 req/s but needs an OpenAI embedding call; RouterArena measured vLLM-SR and RouteLLM as slow because of API embedding calls, others <100 ms — sources above. LLMRouterBench: latency varies widely between models of similar accuracy (e.g. ~262 s vs ~32 s on tau2-Bench), so router choices that ignore latency can hurt — [arXiv HTML](https://arxiv.org/html/2601.07206).
- Failure modes: routers recognise poorly when cheaper models suffice and over-select expensive ones; robustness to perturbed prompts uniformly low — [RouterArena](https://arxiv.org/html/2510.00202v3). Routers learn global average model quality rather than query-specific signals — [Routing Plateau](https://arxiv.org/abs/2606.07587). Cascades depend on judge quality (error <0.1) — [RouterBench](https://arxiv.org/html/2403.12031). Bandit routers adapt slowly to drift — [GreenServ](https://arxiv.org/html/2601.17551v2). Router sensitivity to prompt phrasing and unseen prompts — [TU Delft thesis](https://repository.tudelft.nl/file/File_e0b4fee2-13bb-4cd4-9a56-7d953aceba5f). Overlapping policies cause arbitrary routing in Arch-Router — [arXiv HTML](https://arxiv.org/html/2506.16655). Run-to-run noise of ~5% in model scores can mask small router gains — [Lee](https://arxiv.org/abs/2608.23023).
- Multilingual/Dutch: I found no router benchmark broken out by language or including Dutch. A 2026 preprint states RouterBench, RouterEval, LLMRouterBench and the Routing Plateau do not report results by language (search-result summary only) — [Lee 2608.23023](https://arxiv.org/abs/2608.23023); an English-trained probe retains ranking ability across languages but its scores lose consistent probabilistic meaning (calibration fixed by multilingual training, 38-69% lower ECE) — [arXiv 2610.06216](https://arxiv.org/pdf/2610.06216) (snippet only); PolyRoute (12 languages, department-routing classification, not LLM selection) found a simple TF-IDF+LR baseline (91.9%) beat a shipped multilingual checkpoint (77.3%), and language-detection-by-script misrouted Latin-script languages (e.g. Turkish) — [arXiv](https://arxiv.org/abs/2611.13843). Whether PolyRoute includes Dutch is not stated on its page.
- Evaluation metrics: AIQ and Zero-router baseline (RouterBench) — [arXiv HTML](https://arxiv.org/html/2403.12031); CPT(x%) = share of strong-model calls to reach x% of the gap between weak and strong, and APGR (average performance gap recovered) in RouteLLM — [arXiv HTML v4](https://arxiv.org/html/2406.18665v4) (APGR defined in the paper; I did not see the formula text in the fetched summary, it is described from memory of the paper); RouterArena metrics: accuracy, cost, optimal selection/accuracy/cost ratios, robustness, latency, Arena Score — [arXiv HTML v3](https://arxiv.org/html/2510.00202v3); LLMRouterBench: gain over Best Single, cost saving at matched accuracy, ParetoDist, Gap@Oracle — [arXiv HTML](https://arxiv.org/html/2601.07206); energy: Joules or Wh per query with zeus or equivalent (GreenServ), and saving vs interpolated baseline (TU Delft).

### Inferences
- Minimal self-evaluation recipe: collect a few hundred to a few thousand Dutch prompts representative of the users; label correctness of each candidate model (human or judge, re-run to estimate noise); plot cost (or Joules) vs quality for the router at several thresholds; compare against always-large, always-small, random mix (Zero router/interpolation), a one-model-per-task-type table, and a kNN router; also report AIQ or APGR and an oracle upper bound, plus latency overhead and a perturbation/robustness test and a Dutch-vs-English split.
- Because an LLM judge error rate above ~0.1-0.2 undermines cascades, any router using LLM-judged labels should have the judge audited on Dutch.

### Gaps
- No direct data on how many labelled examples a router needs for a good result on a new domain; the figures above are from different designs.
- No verified Dutch-language router evaluation.
- APGR/CPT formulas were not confirmed from primary text in this session.
- Peer-review status for several 2026 preprints (LLMRouterBench, Routing Plateau, Lee, PolyRoute, GreenServ) is "preprint" as far as the pages show.
