+++
title = "What $25 and a Few Corrections Did for Qwen3-8B"
date = 2026-12-04
path = "what-25-and-a-few-corrections-did-for-qwen3-8b"
slug = "what-25-and-a-few-corrections-did-for-qwen3-8b"
description = "For about $25, we trained Qwen3-8B on 530 small corrections of its own answers. Grounded answers on FACTS Grounding rose from 40% to 49%, mostly by saying less."

[taxonomies]
tag = ["Machine Learning"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/what-25-and-a-few-corrections-did-for-qwen3-8b/nasa-rocket-injector-hot-fire-test.jpg"
math = false
+++

Give an LLM a financial report and ask it to summarize the risks. It may identify every risk correctly and still invent the company’s plan for addressing one of them. The detail might sound plausible enough that you only catch it when you go back to the report and ask, “Where does it say that?”

We wanted to see how much of that behavior we could fix with one rented GPU and about $25. After a first run broke even, we trained Qwen3-8B on 530 examples of its own answers, each paired with a small correction. Training took about 20 minutes on a single A100. On our 100-question pilot, [the number of answers fully supported by the source rose from **52 to 68**](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L260-L278). The answers also got shorter, which raised a question. Had Qwen learned to make fewer mistakes, or had it learned to say less?

The pilot turned out to overstate the gain. We later [evaluated all 860 public questions](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#results) with the benchmark’s own grading rubric. The $25 model still improved grounding, from **40.0% to 49.0%**, but that is nine points where the pilot showed sixteen, and most of it came from shorter answers. A separately funded follow-up reached **60.9%** with its adapter loaded at runtime. On that run, grounding also improved on questions where the trained model wrote as much as the base model or more.

## What counts as a good answer?

We used [FACTS Grounding](https://deepmind.google/blog/facts-grounding-a-new-benchmark-for-evaluating-the-factuality-of-large-language-models/), a benchmark that gives a model a reference document and a request. For [our pilot](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L47-L62), we took the first 100 public questions. The documents had a median length of about 1,400 tokens, and the longest reached 20,700. All fit without truncation.

We tracked two things. **Grounding** asks whether the document supports every factual claim in an answer. **Eligibility** asks whether the answer adequately addresses the request. Suppose you ask for three risks from a financial report and Qwen accurately describes one. Every word can be grounded while two-thirds of your question goes unanswered. Our combined score required an answer to pass both checks.

We generated answers with greedy decoding and Qwen’s thinking mode disabled. While [testing judges for the pilot](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L49-L74), we tried running Qwen3-14B locally. In our spot checks, it sometimes accepted extrapolations we considered unsupported. We used Claude Opus 5.5 for the reported scores. It judged 52 of the base model’s 100 answers grounded, 88 eligible, and 49 both.

## The first run broke even

Our first attempt drew on [Latent’s work on training models from their own answers](https://runlatent.ai/blog/post-training-benchmarks). We trained a lightweight classifier, called a *probe*, to read Qwen’s internal activations and estimate whether an answer contained a hallucination. Then we had Qwen generate five answers apiece to 3,000 news-summary and web-question prompts. For each prompt, we looked for two answers that differed in predicted risk while staying within 15% of each other in word count. That gave us [1,342 pairs for the first run](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#v1-probe-guided-dpo-0104).

We used those pairs for Direct Preference Optimization, or DPO. The idea is to show the model two answers to the same prompt and train it to favor the preferred one. After training, we merged the adapter into the base model and ran the pilot again. Grounding stayed at 52 out of 100. The [question-by-question verdicts](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/judge_results_v2.jsonl) showed how we ended up back where we started. **Seven previously ungrounded answers passed. Seven that had passed now failed.**

That tie says less about the method than it seems to. Forty of the first run’s 100 answers were word-for-word identical to the base model’s, and we later found that merging the adapter had left the saved model almost indistinguishable from the base. We come back to that at the end of this post.

At the time, we had other reasons to reconsider the setup. The probe ranked examples perfectly on its training data but was less reliable on held-out data. Even when two answers were similar in length, they could differ in wording, structure, and factual accuracy all at once. Looking at a pair, we couldn’t always tell what we were asking Qwen to learn. For the second run, we wanted a preference we could see on the page.

## Asking for the smallest possible edit

We had Qwen answer questions about government reports, with each source document capped at 6,500 tokens. Then we asked Claude Sonnet 5.5 to act like a careful editor. If the document supported an answer, leave it alone. If Qwen introduced an unsupported claim, fix or remove that passage and preserve the rest.

Of 617 answers successfully processed, Sonnet flagged 530. Each original answer became the rejected response, and its edit became the preferred one. When we [compared the originals with their edits](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L76-L92), we found a **mean word-level similarity of 0.93 and a median of 0.95**. There was already a hint of the trade-off we would see later. The edited answers were, on average, 7.5% shorter.

We trained a LoRA adapter, a small set of additional weights, on a rented 40 GB A100. Our [training configuration](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/07_train_dpo_v2.py) used gradient checkpointing and an adapter-based reference to fit DPO on one GPU. Two passes over the 530 pairs took about 66 optimizer steps at a learning rate of `1e-5`, or roughly 20 minutes. We merged the adapter and evaluated the result on the same 100 questions.

## The pilot results

| Model | Grounded | Eligible | Passed both |
|---|---:|---:|---:|
| Qwen3-8B base | 52/100 | 88/100 | 49/100 |
| DPO v1, probe-ranked pairs | 52/100 | — | — |
| DPO v2, minimal edits | **68/100** | **83/100** | **59/100** |

When we [compared v2 with the base model question by question](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L260-L278), it fixed 22 grounding failures and introduced six, a **16-point gain** (exact paired McNemar *p* = 0.004). Eligibility fell by five points. Ten more answers passed both checks, though that combined gain was uncertain on a sample this size (*p* = 0.10). We measured eligibility for the base model and v2 only.

One pilot question asked when a [veterinary manual](https://www.izsler.it/crnl/wp-content/uploads/sites/12/2023/06/NEL-04_OIE_Leptospirosis.pdf#page=1) recommended testing **dogs** for leptospirosis. The [base model](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/eval_base_v2.json) and [v1](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/eval_dpo_v2.json) gave exactly the same nine-item answer. Both included an eye condition the manual associated with **horses**. Qwen had even noticed the distinction. It explained that the condition was mentioned for horses, then included it in the answer about dogs anyway.

[V2’s answer](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/eval_dpo_v2_minimal.json) gave the four findings the manual explicitly linked to dogs. The answer went from **129 words to 33**, and the judge marked it both [grounded](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/judge_results_dpo_v2_minimal.jsonl#L4) and [responsive to the question](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/eligibility_results_v2.jsonl#L4). In this case, we could see exactly why getting shorter helped. The digression about horses disappeared, and all four dog-specific findings remained.

## Did Qwen just learn to say less?

Across the pilot, average answer length fell from **1,273 to 958 characters**, or from 195 to 151 words. Looking at [grounding and eligibility together](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#earlier-protocol-first-100-examples-judge-claude-opus-5-5) helped us see what that meant for readers. Before training, 39 answers addressed the question but included unsupported information. After training, 24 did. At the same time, the number of answers that stayed grounded but failed to address the request rose from three to nine. Sometimes cutting a passage removed the equivalent of the horse example. Sometimes the reader was left with too little.

For the [larger evaluation](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L97-L108), we used each example’s original prompt and had Claude Opus 5 apply the benchmark’s sentence-level grounding rubric. That is the protocol Latent describes for its own results, and under it our base model scores the same 40% they report for Qwen3-8B. On the **same first 100 questions**, the base model and v2 scored **44% and 51%** under this protocol. That is a seven-point gain where our pilot had shown sixteen, so the pilot numbers overstate what v2 did. Across **all 860**, grounding rose from **40.0% to 49.0%**, or [344 fully grounded answers to 421](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/facts_full/summary__claude-opus-5.json). This evaluation used one judge and measured grounding alone. The official leaderboard also checks eligibility and combines multiple judges.

When we [grouped the questions by how much answer length changed](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L229-L240), v2’s gain was concentrated on questions where its answers got shorter. On the 239 questions where it wrote at least as much as the base model, grounding went from 53.6% to 50.6%. So the answer to this section’s question is mostly yes. Where v2 wrote as much as the base model, it was no better grounded. Each model’s output length determines which questions enter that comparison, so it can’t tell us what shortening an answer *caused*. It does explain why we tried matching the lengths of preferred and rejected answers more closely in the follow-up.

That follow-up is [the run we call v4](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L136-L147). We also [piloted a v3](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L127-L134), which kept the minimal edits but verified each one and matched its length, and never ran it in full. For v4, we went back to the first run’s idea of ranking Qwen’s own answers and replaced the probe with a judge. Qwen answered each of 3,000 news-summary and web-question prompts five times, and Claude Opus 5 labeled every answer sentence by sentence with the benchmark’s rubric. Each pair set a fully grounded answer against the answer with the most unsupported sentences, with the two kept close in length. It gave our best result, 60.9% on the full set, so ranking the model’s own answers was a sounder idea than our first run made it look.

## What the $25 bought

We estimate that GPU rental and Claude API usage for the **530-pair v2 pilot** came to **$20–25**. The 20 minutes was the training step. The estimate excludes engineering time, the first experiment, and the later evaluation on all 860 questions.

The economics changed when we asked Opus to grade several answers per prompt for v4. From a [60-prompt screening pilot](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/20_build_v4_pairs.py#L14-L20), we projected about **$249** in batch labeling for roughly **1,150 pairs** at full scale. We also tried screening with cheaper judges and having Opus verify the selected pairs. Each cheaper screen yielded 10 verified pairs on those 60 prompts, compared with 23 using Opus throughout. That was **57% fewer pairs**.

The [completed v4 run](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L140-L165) produced **1,293 pairs**, with about **$264 in batch labeling after the screening pilot**. Training took 70 minutes on one A100. Grading 860 answers added about [**$33–40 per configuration**](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L97-L108). We could still do the training on a single rented GPU. The larger expense was deciding which answers deserved to win and checking whether the model had improved.

## One thing we’d do differently

We’d keep the original adapters. For v1 and v2, we folded the trained updates into the base model’s bfloat16 weights and evaluated the merged models. When we later [compared v1’s saved weights with the base model’s](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L176-L195), **98.1% of the entries we sampled were identical**. Without the original adapter, we can’t measure how much the merge cost v1. Its 52-out-of-100 result tells us how the saved model performed.

For v4, we kept both forms and could [test the same checkpoint two ways](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#the-bf16-merge-loses-most-of-the-update-24). Loading the adapter at runtime gave **60.9% grounding**. Merging it into bfloat16 weights gave **55.9%**. Small updates can round away when they’re added to much larger weights.

On the [307 questions where the runtime adapter wrote at least as much as the base model](https://github.com/lambdaclass/post_training_llms/blob/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo/README.md#L229-L258), grounding rose from **52.1% to 66.4%**. MMLU and GSM8K scores were essentially unchanged in our checks. We’d still like to see an independent judge grade those answers and check eligibility on the full set, especially since the same Opus model and rubric supplied the v4 training labels and the evaluation grades.

The follow-up also falls well short of the work it follows. Graded the same way, [Latent reports 40% to 76%](https://runlatent.ai/blog/post-training-benchmarks) for this base model, so our 60.9% covers 21 of their 36 points. Two differences on our side may explain part of the gap. Our judge produced a usable pair for only 43% of the prompts, and we stopped at 486 optimizer steps while the loss was still falling.

What made the $25 pilot worth doing was that we could trace a change in the score back to a change a reader would care about. Ask about dogs, and the model finally leaves out the horses. On other questions, it cut too much. Seeing both outcomes gave us a concrete idea for the next training run, and we could test it on the same size GPU.

*We’ve published the [training scripts, model answers, and per-answer verdicts](https://github.com/lambdaclass/post_training_llms/tree/7f3fd150564aaee11f436e60d05b52eb3d26cdd1/grounding_dpo) so you can follow any question from Qwen’s response to the judge’s decision.*
