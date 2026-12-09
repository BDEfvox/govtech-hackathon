# Measuring and checking LLM energy and carbon claims (inference and routing)

Research date: 9 Dec 2026. About 28 tool calls, mostly search snippets plus full fetches of key pages. Items I could not source are listed under Gaps. Where a number comes from a search summary rather than a page I read in full, I say so.

## 1. Established tools and methods: what they measure (GPU vs server vs data centre; operational vs embodied)

### Takeaway
The tools sit on a ladder of scope. AI Energy Score and ML.ENERGY measure GPU energy only. CodeCarbon and Zeus are measurement libraries you run yourself. EcoLogits is a model-based estimator that adds server overhead, PUE and embodied emissions. Google's 2025 Gemini paper is the broadest boundary, with idle machines, host CPU/DRAM, PUE and embodied emissions. Numbers from different rungs are not comparable without adjusting for scope. A GPU-only figure is typically about 40-60% of the whole-stack figure (Google: 0.10 Wh vs 0.24 Wh).

### Cited Findings

**EcoLogits (GenAI Impact), estimator**
- A bottom-up, life-cycle-based estimator for API calls. It is model-based, not measured. Energy per output token is a regression on active parameters and batch size, fitted to ML.ENERGY Leaderboard data (H100 80GB, vLLM): f_E = α·e^(β·B)·P_active + γ, with α = 1.17e-6, β = -1.12e-2, γ = 4.05e-5, and batch size fixed at B = 64. — [EcoLogits docs](https://ecologits.ai/latest/methodology/llm_inference/)
- It adds non-GPU server power of 1.2 kW (an AWS p5.48xlarge with 8 GPUs), shared by GPUs used and batch size. It then multiplies by a PUE taken from provider disclosures, 1.09 to 1.20 (1.09 for Google, 1.20 for OpenAI/Azure). — [EcoLogits docs](https://ecologits.ai/latest/methodology/llm_inference/)
- Embodied emissions are included. A server without GPUs is 5,700 kgCO2eq and an H100 is 273 kgCO2eq, allocated by request latency over a 3-year lifetime. Electricity factors are country averages (Our World in Data). — [EcoLogits docs](https://ecologits.ai/latest/methodology/llm_inference/)
- Stated limitations: text-only; the parameter counts of closed models are guesses; it assumes H100, 16-bit and vLLM; it excludes networking, storage, idle capacity and cloud overhead; electricity mixes are country-level. — [EcoLogits docs](https://ecologits.ai/latest/methodology/llm_inference/)
- Because EcoLogits is calibrated on ML.ENERGY and fixes the GPU, it cannot see the real hardware, batching or model-routing behaviour of a given provider. One comparison reported a wide range (1.83-6.95 Wh) for a 50-token prompt across tools; this comes from a search summary and I did not verify it. — [search summary of JOSS paper and arXiv 2508.15734](https://www.theoj.org/joss-papers/joss.07471/10.21105.joss.07471.pdf)

**Hugging Face AI Energy Score**
- Only GPU energy is scored, in Wh per 1,000 queries. CPU and RAM are recorded but excluded. Measurement uses CodeCarbon (nvidia-smi). — [AI Energy Score docs](https://huggingface.github.io/AIEnergyScore)
- All runs are on NVIDIA H100 80GB, with batch size 1, and FP16 for text generation. There are 10 tasks. Each task uses 1,000 queries sampled from 3 datasets, and each model is run 10 times and averaged. — [AI Energy Score docs](https://huggingface.github.io/AIEnergyScore)
- Star ratings are relative: five equal 20% bands, recalculated at each leaderboard update (roughly every 6-9 months). Text generation is split by class: A = single consumer GPU up to about 20B parameters; B = single H100 up to about 66B; C = multi-GPU above about 66B. — [AI Energy Score docs](https://huggingface.github.io/AIEnergyScore)
- Batch size 1 makes it a worst-case-per-query measure. It will overstate per-query energy relative to a well-batched production service (see section 2). It is not a carbon measure at all.

**ML.ENERGY Benchmark and Zeus (measurement)**
- Zeus is the energy-measurement library used. The benchmark reports energy per complete response, not per token. — [ML.ENERGY paper (arXiv 2505.06371)](https://arxiv.org/html/2505.06371v2)
- The 2026 follow-up "Where Do the Joules Go?" measures GPU energy only, on H100 and B200 with vLLM, across 1,858 configurations. The authors say they focus on the GPU because accelerators account for 50-70% of data-centre power. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- GreenServ (the routing paper) also uses Zeus, so its "energy" is GPU-only. — [GreenServ HTML](https://arxiv.org/html/2601.17551v2)

**CodeCarbon and Green Algorithms**
- CodeCarbon was used by Luccioni et al. "Power Hungry Processing" (FAccT 2024), who measured 1,000 inferences per task across 88 models. — [arXiv 2311.16863](https://arxiv.org/pdf/2311.16863) (via search summary)
- A Hugging Face maintainer discussion notes that the paper's SDXL figure (11.41 kWh per 1,000 images) is much higher than AI Energy Score's because the paper used default, larger image sizes. This shows how setup choices swing results. — [HF discussion](https://huggingface.co/spaces/AIEnergyScore/Leaderboard/discussions/3)
- I did not retrieve a source on the Green Algorithms calculator in this session (see Gaps).

**Google (Aug 2025), provider disclosure with the broadest boundary**
- Median Gemini Apps text prompt (May 2025): 0.24 Wh, 0.03 gCO2e, 0.26 mL water. — [Google Cloud blog](https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference), [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1)
- Breakdown of the 0.24 Wh: active accelerators 0.14 Wh (58%), host CPU/DRAM 0.06 Wh (25%), idle machines 0.02 Wh (about 10%), data-centre overhead 0.02 Wh (about 8%). A narrower "existing" method (active accelerators only, top-10% most efficient data centres) gives 0.10 Wh, so the comprehensive figure is 2.4x higher. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1)
- Carbon is market-based. The location-based factor was 366 g/kWh (2023) and 345 g/kWh (2024). Carbon-free energy procurement brought these down to 135 and 94 gCO2e/kWh. Embodied (Scope 1 and 3) emissions for accelerators and host are included. Fleet-wide PUE is 1.09. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1)
- Google reports a 33x energy reduction and 44x emissions reduction per prompt in the year to May 2025 (about 23x from model improvements, 1.4x from utilisation). — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1)
- Caveats from commentators: it is a median, not a mean, so it is not comparable with OpenAI's mean; the token length of the "median prompt" is not defined; reasoning prompts cost more. — [search summary: Fast Company/Towards Data Science/Tom's Guide](https://towardsdatascience.com/is-googles-reveal-of-geminis-impact-progress-or-greenwashing/)

**Mistral and ADEME/Carbone 4 (Jul 2025), life-cycle analysis**
- Mistral Large 2 over 18 months to Jan 2025: 20.4 ktCO2e, 281,000 m3 water, 660 kg Sb eq. Marginal inference for a 400-token Le Chat response: 1.14 gCO2e, 45 mL water, 0.16 mg Sb eq. — [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)
- Method: AFNOR Frugal AI, GHG Protocol Product Standard, ISO 14040/44, with Carbone 4 and ADEME and peer review by Resilio and Hubblo. Electricity is location-based. GPU embodied impacts were approximated, and Mistral calls it a first approximation. No PUE was published. — [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)
- Mistral recommends choosing the smallest model that meets the need, and says public institutions should put model size and efficiency into procurement criteria. — [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)
- Scope contrast: Google 0.03 gCO2e per prompt is market-based and operational plus embodied. Mistral 1.14 gCO2e per 400-token response is location-based and full life-cycle. The two cannot be compared directly.

**OpenAI and third parties**
- Altman (June 2025 blog): the average ChatGPT query uses about 0.34 Wh. No method was given. Epoch AI independently estimated about 0.3 Wh for GPT-4o from FLOPs and typical token counts. — [DCD](https://www.datacenterdynamics.com/en/news/sam-altman-chatgpt-queries-consume-034-watt-hours-of-electricity-and-0000085-gallons-of-water/), [TechCrunch](https://techcrunch.com/2025/02/11/chatgpt-may-not-be-as-power-hungry-as-once-assumed)
- Jegham et al. "How Hungry is AI?" (arXiv 2505.09598, revised several times) estimates per-prompt energy for 30 models from API latency data and hardware inference. It reports short GPT-4o queries at 0.42 Wh and the most energy-intensive models above 29 Wh per long prompt, over 65x the most efficient. These are outside-in proxies, not disclosed measurements. — [arXiv 2505.09598](https://arxiv.org/abs/2505.09598?context=cs)

**GreenPT's own method**
- GreenPT says energy figures come from its "own research using NVIDIA data and hardware data" and does not publish a formula. Example: a contract summary at 0.42 Wh and 0.02 g CO2e, using a grid intensity of 52 g/kWh. — [GreenPT sustainability](https://greenpt.com/sustainability), [GreenPT eco-friendly AI](https://greenpt.com/eco-friendly-ai)
- Check: 0.42 Wh x 52 g/kWh = 0.022 g, so the arithmetic is internally consistent.
- GreenPT states that the training energy of the underlying open models is not verified. — [GreenPT sustainability](https://greenpt.com/sustainability)

### Inferences
- A GPU-only tool (AI Energy Score, ML.ENERGY, Zeus) understates what a customer's electricity bill or footprint reflects. Google's split suggests multiplying GPU-only energy by about 1.7x for host, idle and overhead, then by PUE if the PUE is not already included. This is my arithmetic on Google's numbers (0.24/0.14), not a published factor.
- If GreenPT's "per prompt" Wh figure comes from NVIDIA datasheet power times time, it is likely GPU-only or a modelled value. Ask whether it includes host CPU/DRAM, idle capacity and PUE.
- Embodied emissions are the item most often missing. EcoLogits and Google include them. GreenPT does not mention them in the pages I read.

### Gaps
- No primary source retrieved for the Green Algorithms calculator or the CodeCarbon docs.
- AI Energy Score per-model Wh values were not retrievable (the methodology page has none; the leaderboard is dynamic).
- Power Hungry Processing per-task kWh figures were not extracted from the paper itself.
- OpenAI has not published a methodology for 0.34 Wh.

## 2. How energy per query varies (model size, output length, batching, hardware)

### Takeaway
Variation is large: about 25x between short chat and reasoning responses on the same model, 3-5x from batching, about 3.5x between dense and MoE models of similar total size, and over 65x across commercial models in outside-in estimates. Any per-token figure is meaningless without model, output length, batch size and hardware.

### Cited Findings
- Task and output length: on B200 hardware at minimum-energy configurations, reasoning/problem-solving averages about 4,625 J (about 1.28 Wh) per response versus about 184 J (0.05 Wh) for text conversation, roughly 25x. Mean output is 6,988 vs 717 tokens, so about 10x more tokens plus higher energy per token. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Qwen 3 32B on one B200: about 95 J (0.026 Wh) per conversation response vs about 2,192 J (0.61 Wh) per problem-solving response (23x). — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Output length also raises energy per token: at maximum batch, Qwen 3 32B uses 0.312 J/token on problem solving vs 0.151 J/token on conversation (2.1x), because a longer KV cache limits batch size. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Batching: energy per token falls 3-5x as batch size grows, then plateaus. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Model size and architecture: for dense models, energy per token rises with parameters. The MoE Qwen 3 30B-A3B uses about 3.56x less energy per token than the dense 32B. Qwen 3 235B-A22B uses more than 32B because it needs more GPUs. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Hardware: B200 beat H100 in 63 of 72 LLM comparisons (88%), with a median 35% energy reduction. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Multi-GPU: at the same batch size, more GPUs raise energy per token (81% of B200 cases), but if the extra memory allows a bigger batch, energy can fall (68% lower for GPT-OSS 120B on 2 H100s, batch 2,048 vs 64). — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Precision: FP8 was about 30% worse at batch 8-16 but about 11% better at batch 65-256. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)
- Provider-scale figures for a typical chat query: Gemini median 0.24 Wh (0.10 Wh GPU-only) and ChatGPT mean about 0.3-0.34 Wh. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1), [DCD](https://www.datacenterdynamics.com/en/news/sam-altman-chatgpt-queries-consume-034-watt-hours-of-electricity-and-0000085-gallons-of-water/)
- Software and utilisation improvements matter as much as hardware: Google's 33x per-prompt reduction in one year was about 23x model/software and 1.4x utilisation. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1)
- Mistral: impacts "scale roughly with model size", so choosing the smallest adequate model is its first recommendation. — [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)
- Image and video are far costlier than text: one video is about 26 kJ to 1.16 MJ, one to two orders of magnitude more than an image. — [arXiv 2601.22076](https://arxiv.org/html/2601.22076v2)

### Inferences
- GreenPT's "energy per token" display would be misleading if it assumes a constant Wh/token: batch size (that is, load on the service) changes it 3-5x, and long reasoning outputs increase it further. A fair per-conversation metric should use measured or modelled energy at the actual serving load, not a fixed coefficient.
- Utilisation matters: a small EU provider with low traffic may run at smaller batches than a hyperscaler, which would offset some of its PUE and grid advantages. I did not find data on GreenPT's utilisation.

### Gaps
- No like-for-like table of Wh per 1,000 queries for small vs large open models was extracted (AI Energy Score leaderboard not machine-readable here).

## 3. Evidence on routing and cascading savings

### Takeaway
Measured energy savings from routing exist but depend entirely on the baseline. Against always using the largest model, GreenServ reports about 64% less GPU energy, but under controlled lab conditions and with the router's overhead excluded from the energy figure. Against a strong-model baseline held at equal accuracy, a TU Delft thesis found up to about 15%. A 20-30% compute saving is plausible for mixed traffic, but it is not a measured figure for GreenPT. I found no independent audit of GreenPT's router.

### Cited Findings
- GreenServ (arXiv 2601.17551, v2 Feb 2026, under submission, venue ICPE 2026 listed): contextual bandit routing over 16 open LLMs, five tasks, one A100 80GB, energy measured with Zeus (GPU only). — [arXiv abs](https://arxiv.org/abs/2601.17551), [HTML v2](https://arxiv.org/html/2601.17551v2)
  - vs random routing: +22% accuracy, -31% energy.
  - vs the largest static model (Yi-34B): accuracy about 0.65 vs 0.39 normalised, energy about 165 Wh, a 64% reduction.
  - vs the most accurate single model (Gemma-3-27B): 10-12% lower accuracy for 75-77% lower energy.
  - Router overhead: about 7.77 ms per query (classification 3.04 ms, clustering 3.37 ms, complexity 0.15 ms, bandit 0.86 ms). That is about 21.6% of median latency for a 1B model (36 ms) and 3.9% for a 27B model (200 ms). Router energy is not reported.
  - Stated limitations: batch size 1, no concurrency or queueing, latency excludes routing and model loading, one GPU type, objective-ground-truth tasks only, bandits assume stationary rewards.
- The 31% figure is against random routing, not against a sensible default. The "up to 64%" figure is against the largest model in the pool, a strawman for most deployments. These are the numbers a vendor would be tempted to quote.
- A TU Delft master's thesis on energy-aware routing for code generation (HumanEval/MBPP) found up to 15.3% energy reduction with minimal overhead, shrinking as the accuracy target approaches the strong model's. — [TU Delft repository](https://repository.tudelft.nl/file/File_e0b4fee2-13bb-4cd4-9a56-7d953aceba5f) (search summary, not read in full)
- KONVENS 2025: using 3B instead of 32B models for the first two chain-of-thought stages cost under 2.4% quality. — [ACL Anthology](https://preview.aclanthology.org/corrections-2025-09/2025.konvens-2.20.pdf) (search summary)
- FrugalGPT reports up to 98% inference cost reduction versus the best single API. This is cost, not energy. — [search summary](https://web.stanford.edu/~shuhuiq/blog/review-routing-cascades.html)
- "Energy-Aware Routing to Large Reasoning Models" (arXiv 2601.00823) is theoretical with parametric simulation and reports no deployed energy saving or overhead values. Do not cite it as empirical. — [arXiv 2601.00823](https://arxiv.org/html/2601.00823v1)
- "Measured Joules, Learned Routes" (arXiv 2609.23085) re-implements GreenServ as a baseline. I could not read its text (PDF binary); only the title and authors were confirmed. — [arXiv 2609.23085](https://arxiv.org/pdf/2609.23085)
- GreenPT claims that smaller models cut compute by roughly 40-50% on tasks they can handle, and prompt optimisation cuts token use by 20-30%. The sustainability page gives no router saving figure and does not say how it was measured. — [GreenPT sustainability](https://greenpt.com/sustainability)
- Rebound: the IEA lists efficiency, uptake and model capabilities as competing drivers. It projects data-centre electricity roughly doubling to about 945-950 TWh by 2030 despite efficiency gains. Its high-efficiency case saves more than 15% by 2035 versus the base case. — [IEA Energy and AI](https://www.iea.org/reports/energy-and-ai/executive-summary)
- Jegham et al. describe a paradox in which cheaper and faster AI drives adoption that outweighs per-query gains. — [arXiv 2505.09598](https://arxiv.org/abs/2505.09598?context=cs)
- Utrecht University for the Dutch Interior Ministry modelled government GenAI electricity use at 14.6, 27.2 or 53.3 GWh per year across slow/average/fast scenarios, noting that external providers are often not transparent. — [Utrecht University, 22 May 2025](https://www.uu.nl/nieuws/toenemende-inzet-van-generatieve-ai-door-overheid-vereist-aandacht-voor-duurzaamheid)

### Inferences
- A 20-30% compute saving from routing is plausible and arguably conservative if the baseline is "always the biggest model" and traffic is mostly easy (GreenServ shows more). It is optimistic if the baseline is "a mid-size model chosen by a human" (the TU Delft result is about 15%), or if quality is held constant on hard tasks. The claim is meaningless without naming the baseline, quality constraint and traffic mix.
- Router overhead is small in latency for large models but can be a notable fraction for tiny ones (21.6% for a 1B model). A learned classifier adds negligible energy compared with an LLM call; an LLM-as-router (a separate model call) would not. GreenServ did not publish router energy, so I cannot give a number.
- Retries and escalation (cascades that call a small model, then a large one on low confidence) make the worst case more than the large model alone. Savings depend on the escalation rate. No source quantified this for energy.
- Rebound effects are system-level (IEA, Jegham). For a hackathon prototype the practical rebound risk is that cheaper tokens encourage longer outputs or more calls; the monitoring metric should be total Wh per user task, not per token.
- Distinguish a 20-30% saving in compute from a saving in GPU-hours billed or in CO2. Idle capacity and PUE do not shrink with lower compute unless the provider can scale capacity down.

### Gaps
- No peer-reviewed measurement of router overhead energy, retry or escalation energy, or production-load routing savings.
- No independent evaluation of GreenPT's router. The specific "20-30% compute" and "over 20% less energy through model selection" statements were not found on the pages I read. I found only 40-50% (small models on suitable tasks) and 20-30% (token use via prompt optimisation) on GreenPT's site, so the team's figures may come from another GreenPT source.

## 4. Reading renewable-energy and "X% lower CO2 than hyperscalers" claims

### Takeaway
GreenPT's headline comparison appears to be mostly about renewable share (100% vs a 60% "industry average"), a market/procurement attribute, and not a measured emissions difference. A credible claim needs a stated accounting method (location-based and market-based both), a stated baseline, a PUE measured under the EU reporting rules, and an energy measurement boundary.

### Cited Findings
- GreenPT's page lists PUE 1.25 (vs "industry average" 1.55), WUE 0.25 L/kWh (vs 1.8), and renewable share 100% (vs 60%). The "40% better" label reflects the 40-point renewable-share gap. It names Scaleway Paris (PUE 1.25) and Verda Helsinki (FIN-01 and FIN-03 at 1.2, FIN-02 at 1.3). The baseline is an "industry average", not hyperscalers specifically. Guarantees of origin, grid intensity and Scope 2 figures are not stated on that page. — [GreenPT sustainability](https://greenpt.com/sustainability)
- Inconsistencies on GreenPT's own pages: PUE "as low as 1.2" vs 1.25; an older Dutch page cites PUE 1.37 and WUE 0.067; the industry-average PUE appears as 1.8 on one page and 1.55 on others. — [GreenPT eco-friendly AI](https://greenpt.com/eco-friendly-ai) and [Dutch page](https://greenpt.com/nl/google) (via search summary)
- Scaleway says PAR-DC5 is optimised to a PUE of 1.25, while its 2024 average PUE is 1.37. So 1.25 is a site figure, not a fleet figure. — [Scaleway](https://www.scaleway.com/en/environmental-leadership/) (via search summary)
- Hyperscaler PUE benchmarks: Google reports a fleet PUE of 1.09; EcoLogits lists 1.09-1.20 for Google, OpenAI/Azure. GreenPT's 1.25 is therefore not better than the big providers' published figures. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1), [EcoLogits docs](https://ecologits.ai/latest/methodology/llm_inference/)
- GreenPT's example calculation uses a grid intensity of 52 g CO2e/kWh. — [GreenPT eco-friendly AI](https://greenpt.com/eco-friendly-ai) (via search summary)
- Grid figures (differing methods, so not interchangeable): France power sector 56 g/kWh (2023, Ember via Statista); Finland about 79 g/kWh (2023, secondary post citing Ember, unverified); Netherlands 268.5 g/kWh (2023, Ember via Statista), about 263 g/kWh flow-traced for 2024 (Electricity Maps), about 200 g/kWh by the integral method (CBS 2024). — [Statista France](https://statista.com/statistics/1290216/carbon-intensity-power-sector-france), [Statista NL](https://statista.com/statistics/1290441/carbon-intensity-power-sector-netherlands), [Electricity Maps NL](https://www.electricitymaps.com/grid-in-review-2025/the-netherlands), [CBS](https://www.cbs.nl/nl-nl/achtergrond/2025/49/energie-en-emissiefactoren-elektriciteit-update-2024), [Ember review](https://ember-energy.org/latest-insights/european-electricity-review-2024/eu-electricity-trends/)
- Annual vs hourly matching: even 100% annual matching leaves a temporal mismatch. MIT CEEPR found annual matching hides supply shortfalls and recommends hourly matching in the long term. Critics note that unbundled guarantees of origin from existing plants add no new renewable generation. ENTSO-E has called for time matching and deliverability requirements on GOs. — [arXiv 2403.07876](https://arxiv.org/html/2403.07876v1), [MIT CEEPR WP 2024-08](https://ceepr.mit.edu/wp-content/uploads/2024/06/MIT-CEEPR-WP-2024-08.pdf), [24/7 CFE briefing](https://zenodo.org/record/7180098/files/247CFE-Europe.pdf)
- Market vs location: Google reports market-based only (net 94 g/kWh in 2024 vs 345 g/kWh location-based); Mistral uses location-based. Both are legitimate; they answer different questions. — [arXiv 2508.15734](https://arxiv.org/html/2508.15734v1), [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)
- EU Energy Efficiency Directive: Delegated Regulation 2024/1364 requires data centres of at least 500 kW to report annually to a European database, including PUE, WUE and renewable-energy indicators (first reports were due 15 Sep 2024 for 2023). A 2026 draft amendment proposes efficiency classes (PUE class A at 1.15 or lower, class G above 1.9; WUE class G above 1.0). It was a draft as of Sep 2026, so check its final status. — [EUR-Lex 2024/1364](https://eur-lex.europa.eu/eli/reg_del/2024/1364/oj), [Commission page](https://energy.ec.europa.eu/topics/energy-efficiency/energy-efficiency-targets-directive-and-rules/energy-efficiency-directive/energy-performance-data-centres_it), [CMS summary](https://cms.law/en/int/blogs/law-now-blog/specification-of-the-european-publication-obligations-for-data-centres)
- Scaleway offers an environmental footprint calculator and an impact report; Helsinki Verda sites are described by GreenPT as ISO 27001 certified. ISO 50001 is claimed for GreenPT's operations. — [Scaleway calculator](https://www.scaleway.com/en/environmental-footprint-calculator/), [GreenPT sustainability](https://greenpt.com/sustainability)

### Inferences
- Sanity check on location-based grids: a French or Finnish grid (roughly 50-80 g/kWh) is about 3-5x cleaner than the Dutch grid (roughly 200-270 g/kWh), so hosting in Paris or Helsinki can genuinely reduce operational CO2 per kWh versus a typical Dutch data centre. That is a real, checkable advantage and does not need a renewable-share claim. Against a hyperscaler that is already at about 94 g/kWh market-based and PUE 1.09, the gap is much smaller and may reverse on PUE.
- "40% lower CO2 than hyperscalers" cannot be verified from the page. It looks like a renewable-share delta, not an emissions delta. Ask for the formula, baseline and boundary.
- A credible, auditable claim would state: (1) boundary (GPU, host, idle, PUE, embodied); (2) both location-based and market-based factors, with the source year; (3) PUE and WUE from the facility's EED report, not marketing; (4) guarantees-of-origin details (country of origin, vintage, hourly vs annual); (5) measured utilisation and batch conditions; (6) the baseline model and prompt set; (7) uncertainty ranges; (8) third-party verification (for example ISO 14064-3 or the Frugal AI approach). The last two items are my recommendations, not sourced requirements.

### Gaps
- No Ember 2024 figures for France, Finland and the Netherlands were retrieved from Ember itself; Finland's number is a secondary, unverified value.
- No source found for GreenPT's guarantees of origin, or for Verda's or Scaleway's actual EED-reported PUE/WUE.
- The GHG Protocol Scope 2 revision (hourly matching) status was not checked.

## 5. EU and Dutch guidance on green AI and sustainable IT procurement

### Takeaway
The EU AI Act already requires general-purpose AI model providers to document known or estimated energy consumption (Annex XI), but this is documentation to regulators, not a public label. Dutch government material focuses on data-centre and hardware criteria and on monitoring generative-AI electricity use; I found no PIANOo criteria specific to buying AI services.

### Cited Findings
- AI Act Article 53(1)(a) requires GPAI providers to keep technical documentation containing at least the Annex XI information, which includes known or estimated energy consumption of the model. Where energy is not measured, it may be estimated from compute used. The Commission may adopt delegated acts on measurement and calculation methods. — [AI Act Service Desk, Annex XI](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-11), [Article 53](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-53), [Bundesnetzagentur](https://bundesnetzagentur.de/EN/Areas/Digitalisation/AI/12_EnergyEfficiency/start.html)
- The GPAI Code of Practice Transparency chapter includes a Model Documentation Form that providers can use for energy consumption. — [Bundesnetzagentur](https://bundesnetzagentur.de/EN/Areas/Digitalisation/AI/12_EnergyEfficiency/start.html)
- Downstream deployers of open-weight models may not see this data directly, so provider documentation matters. — [arXiv 2610.31588](https://arxiv.org/pdf/2610.31588) (search summary)
- Dutch Actieplan Duurzame Digitalisering names AI energy use as a driver of growing demand. A Kamerbrief says the Rijk, under the CIO Rijk, is working to get a grip on government data-centre energy use and limit growth from generative AI. — [Actieplan (EC ERA portal copy)](https://european-research-area.ec.europa.eu/system/files/documents/2024-08/Actieplan%20Duurzame%20Digitalisering%3B%20De%20Digitale%20Sector%20Verduurzamen%20%26%20Digitalisering%20Inzetten%20voor%20Verduurzaming.pdf), [Kamerbrief](https://zoek.officielebekendmakingen.nl/blg-1224157.pdf) (via search summary)
- PIANOo has environmental criteria for ICT hardware and data centres, covering energy-efficient use. It is relevant for hosting, but those pages cover hardware and data centres, not AI-as-a-service. — [PIANOo MVI factsheet](https://www.pianoo.nl/sites/default/files/media/documents/2026-07/factsheet-mvi-zet-2025-juli2026.pdf) (via search summary; I did not open it)
- Utrecht University (for the Interior Ministry, May 2025) recommends including sustainability in digital policy, monitoring costs, reusing tools, and weighing in-house vs external buying because external providers are often not transparent. — [Utrecht University](https://www.uu.nl/nieuws/toenemende-inzet-van-generatieve-ai-door-overheid-vereist-aandacht-voor-duurzaamheid)
- Mistral recommends that public institutions include model size and efficiency in procurement criteria and that a buyer-facing scoring system be created. — [Mistral](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)

### Inferences
- The most defensible procurement ask today is: model-level energy figure per Annex XI (or equivalent), data-centre PUE/WUE from the EED report, location and grid factor, and both accounting methods, with an agreed benchmark prompt set. This synthesis is mine.
- Annex XI covers model training and (where known) inference; it does not give a per-conversation figure for a platform like GreenPT, so platform claims still need separate verification.

### Gaps
- I did not open the PIANOo criteria documents or the Rijksoverheid generative-AI guidance, so I cannot say whether they contain AI-service-specific sustainability criteria. The one search found none.
- I did not verify whether the Commission has adopted a delegated act on AI energy-measurement methodology.
- Rijksoverheid and Dutch ministry documents on AI and sustainability were identified only via search summaries (Actieplan, Kamerbrief), not read in full.
