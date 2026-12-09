# Alternatives to a dedicated "decision model" API (case text -> calibrated probabilities for fixed options), and the evidence on which works best

Date of research: 9 Dec 2026. Method note: most sources below were read at abstract/model-card level only (the fetch tool returned abstracts for arXiv pages); per-benchmark numbers that were not on the page are listed under Gaps rather than guessed. Peer-review status is given where the page showed it. Items marked "(background, unverified)" come from my own prior knowledge and have no fetched source; the report writer should treat them as lower confidence.

## 1. Approaches and trade-offs (accuracy, calibration, cost, latency, data needs, EU hosting)

### Takeaway
Fine-tuned small models (encoders or 7-9B LLMs) beat zero-/few-shot prompted frontier LLMs on classification when moderate labelled data exists; prompted LLMs win when there is little or no labelled data. For confidence, raw token probabilities from a base-like model are the best-grounded signal, verbalised confidence is coarse and overconfident, and every approach needs a post-hoc calibration step on local labelled data. Metis-style "fine-tuned 9B returning option probabilities" is one point in a well-known design space, not a unique capability; a SetFit/DeBERTa/RobBERT encoder or a self-hosted 8B model with logprobs reproduces the pattern at lower cost and with full control.

### Cited Findings
**A. Prompting a general LLM with structured outputs / JSON schema**
- Verbalised confidence output from such prompts is sparse: Qwen3-32B produced only 8 distinct confidence values on SST-2, with over half exactly 95%; pattern held across 4 datasets and 2 LLMs. Weighting verbalised digits by their token probabilities ("verbalization logprobs") gave the best AUARC, +2.3 points over vanilla verbalisation, at no extra inference cost (ACL 2026 Findings, peer-reviewed) — [Merdjanovska, Zaidan, Rucklé, ACL Findings 2026](https://aclanthology.org/2026.findings-acl.1671/)
- A 2026 preprint compares 7 ways to build a confidence score for black-box LLM classification (single verbalised number, token probabilities, multi-query aggregation) over 25 model-dataset pairs (9 LLMs, 3 benchmarks). Single-shot verbalised confidence ranks cases well but takes only a handful of distinct values, so only a few coarse thresholds are possible; multi-query aggregation helps weaker models but can degrade already-strong ones — [Sun, Sun, Geng, arXiv 2606.22179, June 2026 (v2 Aug 2026), preprint](https://arxiv.org/abs/2606.22179)
- Practitioner note: Claude's API does not expose token logprobs, so sampling-agreement (self-consistency) is the fallback there; this is practitioner commentary, not primary documentation — [DEV Community post surfaced via search](https://dev.to/ji_ai/why-token-logprobs-beat-asking-your-llm-how-confident-it-is-4jk1)

**B. Reading option-token logprobs**
- Kadavath et al. (Anthropic, 2022): larger models are well calibrated on multiple-choice and true/false questions when the format is right (a base-style "A/B/C/D" token distribution). Preprint (arXiv 2207.05221, v4 Nov 2022) — [Kadavath et al.](https://arxiv.org/abs/2207.05221)
- Xiong et al. (ICLR 2024, peer-reviewed): white-box (logit-based) methods are better than black-box elicitation but the gap is narrow (example AUROC 0.522 -> 0.605); no single technique consistently wins; all methods struggle on tasks that need professional knowledge — [Xiong et al.](https://arxiv.org/abs/2306.13063)
- Option-position / label-token bias: LLMs prefer specific option IDs (A/B/C/D); tested on 20 LLMs and 3 benchmarks; mainly token bias. PriDe is a label-free inference-time debiasing that estimates the label prior by shuffling options on a few samples (ICLR 2024 Spotlight, peer-reviewed) — [Zheng et al.](https://arxiv.org/abs/2309.03882)

**C. Verbalised confidence ("say how sure you are")**
- Tian et al. (EMNLP 2023, peer-reviewed): for RLHF models (ChatGPT, GPT-4, Claude), verbalised confidence was generally better calibrated than the model's conditional token probabilities on TriviaQA, SciQ and TruthfulQA, often cutting ECE by a relative ~50% — [Tian et al.](https://arxiv.org/abs/2305.14975)
- Xiong et al. found LLMs are overconfident when verbalising, probably imitating human patterns; calibration improves with model capability; human-inspired prompts and multi-sample consistency reduce overconfidence — [Xiong et al.](https://arxiv.org/abs/2306.13063)
- Conflict to flag: Tian et al. says verbalised > logprobs for RLHF chat models (open-ended QA); Xiong et al. and the 2026 classification papers say logprob-based is better or that verbalisation is too coarse for thresholding. The setting differs (open QA with chat APIs vs classification with token access), so both can be true.

**D. Zero-shot NLI classifiers (DeBERTa-v3 zeroshot, bart-large-mnli)**
- MoritzLaurer deberta-v3-large-zeroshot-v2.0, mean f1_macro over 28 tasks: bart-large-mnli 0.497; deberta-v3-large-zeroshot-v2.0-c 0.676; deberta-v3-large-zeroshot-v2.0 0.673 zero-shot and 0.846 with up to 500 examples/class of few-shot training. Example: banking77 0.513 vs 0.312 (v2.0-c vs bart-mnli). Trained on Mixtral-generated synthetic data (500+ tasks, 25 professions) plus MNLI/FEVER-NLI (and ANLI/WANLI/LingNLI for the non "-c" model). Model is MIT; "-c" variants use commercially-clean data. 512-token context; multilingual performance worse than English, page suggests machine translating to English first; model card gives no latency and does not discuss calibration or thresholds — [HF model card](https://huggingface.co/MoritzLaurer/deberta-v3-large-zeroshot-v2.0)

**E. Small fine-tuned encoders (ModernBERT, RobBERT, SetFit)**
- ModernBERT (Dec 2024 preprint; Answer.AI/LightOn et al.): encoder trained on 2T tokens, native 8192-token context, claims state-of-the-art on many classification and retrieval tasks and to be the most speed/memory-efficient encoder in the authors' comparison. Abstract gives no numbers — [Warner et al.](https://arxiv.org/abs/2412.13663)
- RobBERT (Dutch RoBERTa; EMNLP Findings 2020): improves SOTA on several Dutch tasks, "especially when fine-tuning datasets are small"; models public — [Delobelle et al.](https://arxiv.org/abs/2001.06286). Note: this is a 2020 model; I did not verify whether RobBERT-2023 or newer Dutch encoders outperform it (see Gaps).
- SetFit (Sep 2022 preprint): prompt-free contrastive fine-tuning of Sentence Transformers then a classification head; comparable to PEFT/PET at roughly an order of magnitude faster training and orders of magnitude fewer parameters; multilingual by swapping the encoder body — [Tunstall et al.](https://arxiv.org/abs/2209.11055)

**F. Fine-tuned small LLMs (7-9B) with classification head or constrained decoding**
- Direct head-to-head evidence on 7-9B decoder fine-tunes vs frontier LLMs was not retrieved. The nearest cited evidence is for BERT-style fine-tunes (section 3) and the calibration-fine-tuning paper below.
- Kapoor et al. (NeurIPS 2024 camera-ready): prompting alone is insufficient for good calibration; fine-tuning with LoRA on a small dataset of correct/incorrect answers (about 1,000 graded examples) outperforms baselines; trains through internal features; the uncertainty estimators can be general-purpose across models; a user study found the estimates help humans in human-AI collaboration — [Kapoor et al.](https://arxiv.org/abs/2406.08391)
- Caution on fine-tuning and overconfidence: UQ4CT reports fine-tuned LLMs tend to be overconfident, attributed to limited training data; it cuts ECE by more than 25% across 5 benchmarks (preprint) — [arXiv 2410.06431](https://arxiv.org/html/2410.06431v4)

**G. LLM-as-judge / reward models, ensembles, self-consistency**
- Self-consistency/multi-sample: Kadavath et al. found self-evaluation improves when the model considers many of its own samples; Xiong et al. found consistency across sampled responses reduces overconfidence — sources above. The 2026 granularity paper finds multi-query aggregation helps weak models but can hurt strong ones — [arXiv 2606.22179](https://arxiv.org/abs/2606.22179)
- Retrieved no direct evidence on LLM-as-judge or reward models as calibrated classifiers (Gaps).

**H. Cost / latency / EU hosting (list prices)**
- Mistral list prices (USD per 1M tokens, input/output): Mistral Small 4 $0.15/$0.60; Ministral 3 14B $0.20/$0.20; Ministral 3 8B $0.15/$0.15; Ministral 3 3B $0.10/$0.10; Mistral Large 4 $0.70/$2.10. Regional inference (global or EU endpoints) costs 10% more; the page does not say which models support EU endpoints — [Mistral docs](https://docs.mistral.ai/inference/pricing). A search snippet (not directly verified) shows EUR prices e.g. Small 4 EUR 0.12 in / 0.5 out and Ministral 3 8B EUR 0.13 — [Mistral pricing](https://mistral.ai/en/pricing)
- Third-party price aggregators disagree with the official page (stale figures); use official pages — [Mistral docs](https://docs.mistral.ai/inference/pricing)
- Metis comparison point from the brief (not re-verified here): EUR 0.12 per 1M input tokens, <100 ms claim. Mistral Small 4 input at EUR 0.12/1M is the same input price, but with a generated-text output at EUR 0.5/1M; a 1-token logprob answer makes output cost negligible.

### Inferences
- Cost per 1,000 decisions is dominated by input tokens: at 1,000 input tokens per case, EUR 0.12/1M gives about EUR 0.00012 per decision (EUR 0.12 per 1,000 decisions); at Mistral Small 4 prices a 1-token-output call costs about the same. A self-hosted encoder costs only GPU/CPU time. So price alone does not separate Metis from a generic small LLM; the differentiators are calibration quality, the multi-question single-pass design, and latency.
- Option logprobs require a model/endpoint that exposes them; hosted APIs differ (Claude does not per practitioner note; open-weight via vLLM does). For an EU/self-hosted setup that rules out some frontier APIs as a probability source.
- A multi-question (up to 32) single-pass design amortises the case text across questions; with generic prompting this needs either one call per question (cost x32 unless prompt-cached) or one JSON call with 32 verbalised answers, which sits in the weakest calibration regime (verbalised, sparse values).
- (Background, unverified) vLLM supports `logprobs` and guided/constrained decoding on open-weight models; a 7-9B model on a single modern GPU commonly handles a short classification prompt in tens to low hundreds of ms; a DeBERTa/ModernBERT encoder on CPU/GPU typically runs in single-digit to tens of ms. These are not sourced here.

### Gaps
- No measured latency (ms/decision) found for DeBERTa-zeroshot, ModernBERT, SetFit, or 7-9B models; model card for DeBERTa says no latency figures.
- No sourced EUR price per 1,000 decisions for each approach; only the list prices above and my arithmetic.
- No retrieved sources on EU-hosted GPT/Claude options, Scaleway/OVH/IONOS hosting, or vLLM guided decoding docs.
- No evidence retrieved on LLM-as-judge or reward models as probability sources.
- Whether a Dutch-specific encoder (RobBERT, newer Dutch ModernBERT/BERTje variants) beats multilingual encoders on Dutch government text was not checked.

## 2. Calibration evidence (token probabilities vs verbalised; effect of RLHF; fixes; metrics)

### Takeaway
Pre-trained base models are well calibrated on multiple-choice formats; RLHF/instruction tuning damages token-probability calibration (GPT-4 report), though verbalised confidence can partly compensate for chat models. Fine-tuning on small task data can re-introduce overconfidence. Post-hoc calibration (temperature/Platt/isotonic) on a local held-out set, plus risk-coverage and Brier/ECE evaluation, is required; conformal methods give finite-sample guarantees under exchangeability.

### Cited Findings
- Kadavath et al. 2022: larger models are well calibrated on diverse multiple-choice and true/false questions in the right format; P(IK) calibration is weaker on new tasks (generalisation across tasks is only partial) — [Kadavath et al.](https://arxiv.org/abs/2207.05221)
- GPT-4 Technical Report (OpenAI, 2023): the pre-trained model is "highly calibrated" on an MMLU subset; Figure 8 caption states "post-training hurts calibration significantly." Qualitative plots, no ECE numbers given in the text read — [GPT-4 Technical Report](https://arxiv.org/html/2303.08774v6)
- Tian et al. EMNLP 2023: verbalised confidence beats conditional probabilities for RLHF models, ~50% relative ECE reduction — [Tian et al.](https://arxiv.org/abs/2305.14975)
- Xiong et al. ICLR 2024: verbalised confidence overconfident; white-box slightly better; scale helps — [Xiong et al.](https://arxiv.org/abs/2306.13063)
- Kapoor et al. NeurIPS 2024: ~1,000 graded examples with LoRA fine-tuning produce calibrated uncertainty estimators that outperform prompting baselines — [Kapoor et al.](https://arxiv.org/abs/2406.08391)
- Survey: Geng et al., "A Survey of Confidence Estimation and Calibration in LLMs" (arXiv Nov 2023, v2 Mar 2024; preprint per the page, no venue listed; later published at NAACL 2024 per my background knowledge, unverified) — [Geng et al.](https://arxiv.org/abs/2311.08298)
- Practitioner/secondary: raw LLM logprobs are usually sharper than reality and temperature scaling fixes sharpness without changing accuracy — [DEV Community post](https://dev.to/ji_ai/why-token-logprobs-beat-asking-your-llm-how-confident-it-is-4jk1) (blog; low weight)
- Metric guidance: ECE is the weighted average absolute gap between confidence and accuracy over bins (survey summary), and should be evaluated on OOD data or simulated shifts — [Robustness survey, arXiv 2505.18658](https://arxiv.org/pdf/2505.18658). Risk-coverage curves: each threshold gives coverage (fraction accepted) and risk (error among accepted); AURC/AUARC summarises; if the score equals P(correct|x), a threshold rule is optimal under 0-1 loss. The coverage-at-target-error framing is from search-snippet text of arXiv 2509.01455; see Gaps — treat as general statement.
- Avoid: arXiv 2509.01455 ("UniCR", unified calibration + risk-controlled refusal) was WITHDRAWN by arXiv admins for "unverifiable authorship and affiliation"; do not cite its claims — [arXiv 2509.01455](https://arxiv.org/abs/2509.01455)

### Inferences
- Because instruction-tuned/fine-tuned models are the usual production choice, one should assume raw token probabilities are miscalibrated until measured, and always fit a calibration map (temperature scaling first; isotonic only with enough data, e.g. hundreds-plus per bin region) on held-out local cases.
- Recommended metrics bundle: Brier score (proper scoring, also reflects accuracy), ECE with fixed bins (report bin count; ECE is noisy at small n), reliability diagram, AURC / selective accuracy at fixed coverage, and AUROC of confidence for error detection. For multi-option and ordinal outputs use top-label confidence plus per-class checks.
- A Metis-like model fine-tuned on unknown data warrants an independent calibration check on the team's own labelled cases before any automatic action.

### Gaps
- Per-benchmark ECE/Brier numbers for Kadavath, Tian and the GPT-4 figure were not available from abstract-level pages.
- No direct comparison found of temperature vs Platt vs isotonic on LLM classification outputs (I know of general ML literature, e.g. Guo et al. 2017 for temperature scaling; not fetched here).
- The 2025 Chhikara TMLR overconfidence paper was mentioned in a search snippet only; unread.

## 3. Small fine-tuned models vs frontier LLMs with enough labelled data

### Takeaway
Several studies find fine-tuned BERT-style models beat zero-shot GPT-3.5/GPT-4/Claude Opus on text classification, with the largest gaps on specialised tasks; but most compare fine-tuned models against prompted (not fine-tuned) LLMs and use older GPT-4 checkpoints, so the margin on 2026 frontier models is untested in the sources found.

### Cited Findings
- Bucher & Martini 2024 (arXiv, preprint): fine-tuned BERT-style models "consistently and significantly outperform" zero-shot GPT-3.5, GPT-4 and Claude Opus across sentiment, approval, emotion and party-position tasks (news, tweets, speeches); abstract gives no F1 numbers — [arXiv 2406.08660](https://arxiv.org/abs/2406.08660)
- Search-summary of related work (secondary, via search tool): a RoBERTa model scored F1 96% vs 83% for GPT-3.5 on a 16-class Walmart survey task; Pangakis et al. found small models trained on ground-truth labels slightly beat few-shot GPT-4 and models trained on GPT-4 labels nearly match GPT-4; a 2026 cost-aware benchmark says BERT-family encoders are competitive and often superior to LLM prompting; "Open, Closed, or Small Language Models for Text Classification?" (2023) says small supervised models often match or beat costlier generative LLMs — [arXiv 2610.24260](https://arxiv.org/pdf/2610.24260), [arXiv 2308.10092](https://arxiv.org/pdf/2308.10092), [arXiv 2602.06370](https://www.arxiv.org/pdf/2602.06370), [arXiv 2512.05525](https://arxiv.org/pdf/2512.05525). I did not open these pages myself; the figures come from the search tool's summary.
- Counter-evidence: search summary notes some earlier work found ChatGPT on par with or ahead of fine-tuned models on some tasks — [search summary](https://arxiv.org/abs/2406.08660); I did not retrieve the specific papers.
- SetFit and DeBERTa few-shot show small encoders reach strong accuracy with few examples (0.846 f1_macro with up to 500 examples/class on 28 tasks) — [HF model card](https://huggingface.co/MoritzLaurer/deberta-v3-large-zeroshot-v2.0), [SetFit](https://arxiv.org/abs/2209.11055)
- Conformal sets with LLMs on multiple-choice QA correlate tightly with accuracy (ICML 2023 TEACH workshop, preprint): [arXiv 2305.18404](https://arxiv.org/abs/2305.18404). Abstract contains no small-vs-large comparison.

### Inferences
- With a few hundred to a few thousand labelled cases per decision type, a fine-tuned encoder or small LLM is the evidence-supported default for accuracy and cost; prompting a frontier LLM is the evidence-supported default for cold start. LLM-labelled data can bootstrap an encoder (distillation), per the Pangakis summary.
- Metis may therefore be competitive mainly where the user has no labelled data and needs reasoning over long, complex case text; for well-labelled routine decisions an in-house fine-tune is likely cheaper and better calibrated on-domain. This is an inference, not a tested result.

### Gaps
- No 2026 head-to-head of 7-9B fine-tuned decoders (with classification head) vs current frontier LLMs with the same labels; no Dutch-language government-text benchmark found.
- F1 gap sizes in Bucher & Martini and the related papers not read.

## 4. Selective prediction / human-in-the-loop: thresholds, automation fraction, conformal guarantees, failure modes

### Takeaway
Pick the threshold on a held-out, representative labelled set to hit a target error rate among auto-decided cases, report the resulting coverage (automation rate) with confidence intervals, and monitor for shift. Conformal risk control gives finite-sample, distribution-free guarantees but only under exchangeability, which distribution shift breaks.

### Cited Findings
- Threshold selection: tune acceptance threshold on a held-out calibration set; choose the largest threshold whose observed error among answered examples stays at or under the target (search-snippet wording of method in arXiv 2509.01455, which was withdrawn — cite only as a generic description, not as evidence). The risk-coverage sweep and AURC summary are standard.
- Conformal prediction for NLP: returns a label set containing the true label with probability at least 1 - alpha; holds under exchangeability — [Campos et al., TACL 2024 survey](https://aclanthology.org/2024.tacl-1.82.pdf), [arXiv 2405.01976](https://arxiv.org/html/2405.01976v1)
- Conformal risk control (Angelopoulos, Bates, Fisch, Lei, Schuster; arXiv, v4 June 2025, no peer-reviewed venue shown on page): controls the expected value of any monotone loss (e.g. false negative rate), tight up to O(1/n), with extensions to distribution shift — [arXiv 2208.02814](https://arxiv.org/abs/2208.02814)
- Conformal on LLM multiple-choice: set size correlates with accuracy and supports selective classification; the authors examine whether exchangeability holds for out-of-subject questions — [arXiv 2305.18404](https://arxiv.org/abs/2305.18404)
- ConU (arXiv 2407.00499) obtains correctness-coverage guarantees by converting generation to multiple-choice — [ConU](https://arxiv.org/pdf/2407.00499)
- Failure modes:
  - Option-order/label bias (see Zheng et al. ICLR 2024 above): shuffle/permute options, average probabilities, or apply PriDe — [Zheng et al.](https://arxiv.org/abs/2309.03882)
  - Sparse/coarse scores limit threshold resolution (Merdjanovska et al., Sun et al. above).
  - P(IK)-style confidence generalises only partly to new tasks (Kadavath) — [Kadavath et al.](https://arxiv.org/abs/2207.05221)
  - Fine-tuned LLMs are overconfident with limited training data, and calibration should be tested OOD — [arXiv 2410.06431](https://arxiv.org/html/2410.06431v4), [arXiv 2505.18658](https://arxiv.org/pdf/2505.18658)
  - All confidence-elicitation methods struggle on professional-knowledge tasks (Xiong et al.) — [Xiong et al.](https://arxiv.org/abs/2306.13063)
  - Prompt sensitivity: no dedicated source retrieved beyond the DeBERTa card noting template/class wording changes results — [HF model card](https://huggingface.co/MoritzLaurer/deberta-v3-large-zeroshot-v2.0)

### Inferences
- Automation fraction at target error rate = coverage at the chosen threshold on the calibration set; with n calibration cases and target error e, the usable threshold has statistical uncertainty roughly proportional to 1/sqrt(n_accepted); for a 1% error target one needs at least several hundred accepted examples to verify (rule of thumb, my arithmetic, not sourced). Use a conformal / Clopper-Pearson upper bound rather than the point estimate.
- Conformal guarantees are marginal (average over cases), not per-subgroup or per-case; for government decisions, check coverage by subgroup and category.
- Because the guarantee needs exchangeability, re-run calibration after any change in case mix, form templates, law/policy changes, or model version, and keep a randomly sampled audit stream of auto-decided cases to measure live error.
- Safe pattern: calibrated probability from a local calibration map -> threshold from risk-coverage on held-out data -> random human audit of a few percent of auto-decisions -> drift monitor on confidence distribution and on audit error.
- Legal context (not researched): automated decisions with legal effect for citizens raise GDPR Article 22 and EU AI Act questions; confidence-gated automation does not remove those obligations.

### Gaps
- No Dutch-government-specific evidence on selective-prediction deployments; no sourced study of automation fractions achieved in practice.
- No source retrieved on prompt-sensitivity of probability outputs beyond the above.
- Did not retrieve the Angelopoulos & Bates conformal tutorial, or Quach et al. "Conformal Language Modeling" (ICLR 2024, only listed in the survey's references per search tool).
- ECE, Brier and risk-coverage sections rely on survey/snippet descriptions rather than primary metric papers.
