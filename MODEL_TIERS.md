# Model tiers

Benchmark: Artificial Analysis Intelligence Index v5.0.2 (highest listed reasoning effort), checked 2026-12-16.
Note: Scores are a snapshot from 2026-12-16 on v5.0.2. The site moved to v5.1 on 2026-12-18, where some scores differ by a few points (Claude Haiku 5.5 shows 34 there, 37 here). They were not re-scored, so a line near a bar could land on the other side of it. Mistral 5 Flash (37) and Mistral 5 Nano (33) were released on 2026-12-17, after the snapshot, so they carry their v5.1 scores from 2026-12-21. Against the older scores that is conservative for them, since v5.1 reads a few points lower for the same model.
Generated from `data/tiers.json` by `python3 poc/optimizer.py --docs`.

## chat

Minimum score: frontier 50, good 35, cheapest 10. Easy share for routing: 60%.

Why that share (an assumption): most turns are short, routine questions, and a minority need real reasoning.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | good | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## classification

Minimum score: frontier 50, good 25, cheapest 0. Easy share for routing: 80%.

Why that share (an assumption): fixed labels and short structured output, with few ambiguous cases.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | good | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | good | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | good | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## summarisation

Minimum score: frontier 50, good 25, cheapest 10. Easy share for routing: 50%.

Why that share (an assumption): length and stakes vary widely, so half is assumed.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | good | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | good | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | good | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## code

Minimum score: frontier 55, good 40, cheapest 25. Easy share for routing: 30%.

Why that share (an assumption): mistakes are costly and context is long, so only boilerplate and small edits are handed off.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | good | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | none | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## rag

Minimum score: frontier 50, good 30, cheapest 20. Easy share for routing: 50%.

Why that share (an assumption): a lookup answered by one retrieved passage is easy, but combining several is not.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | good | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | good | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | good | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## agentic

Minimum score: frontier 55, good 45, cheapest 35. Easy share for routing: 20%.

Why that share (an assumption): a wrong step carries into every later step, so few calls are safe to hand off.

| Model | Score | Highest bar met | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-fable-5-2) |
| GPT-6.3 Astra | 64 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| Gemini 4 Neon | 62 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-neon) |
| Gemini 4 Carbon | 60 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Claude Opus 5.5 | 59 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-opus-5-5) |
| GPT-6.2 Sol | 57 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| Claude Sonnet 5.5 | 55 | frontier | [Artificial Analysis](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Gemini 4 Hydrogen | 54 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-4-hydrogen) |
| GPT-6.1 Terra | 51 | good | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| DeepSeek V4.1 Flash | 41 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Claude Haiku 5.5 | 37 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Mistral 5 Flash | 37 | cheapest | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| GLM-5.3 | 32 | none | [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) |
| MiniMax M3.1 Flash | 29 | none | [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash) |
| GPT-6 Luna | 28 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-6-luna) |
| Mistral Large 4 | 26 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-large-4) |
| DeepSeek V4 Pro | 23 | none | [Artificial Analysis](https://artificialanalysis.ai/models/deepseek-v4-pro) |
| Gemini 3.5 Flash-Lite | 12 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) |
| Mistral Small 4 | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/mistral-small-4) |
| GPT-OSS 120B (open weight) | 4 | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-120b) |
| Gemini 3.1 Flash-Lite | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| Ministral 3 (3B) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/ministral-3-3b) |
| Qwen3.5 9B | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-5-9b) |
| GPT-OSS 20B (open weight) | unscored | none | [Artificial Analysis](https://artificialanalysis.ai/models/gpt-oss-20b) |

## Judgment calls

- The benchmark scores models; it does not say how good is good enough. Every bar below is my own choice, and the shared 'frontier' bar is 50 so that GPT-6.1 Terra (51) and above count as frontier. Code and agentic work use 55 because errors compound across steps; that keeps GPT-6.1 Terra (51) and Gemini 4 Hydrogen (54) out and lets Claude Sonnet 5.5 (55) in.
- 'Good enough' bars are lower and differ by task: chat 35, classification 25, summarisation 25, RAG 30, code 40, agentic 45. They are set so that short, structured jobs (labels, summaries) accept a small model while open-ended and multi-step jobs do not. They have not been tested against real workloads.
- One general index is used for all six tasks in this first pass, so a model can rank well overall and still be weak at one task. Task-specific benchmarks for code, agentic and RAG are not added yet. Test before switching.
- Each score is the leaderboard row's own value, and rows carry a variant label (for example Max, Xhigh, High, Reasoning). Variants differ between models, so two scores are not always at the same effort. DeepSeek V4 Pro and V4.1 Flash are dated builds (0813 and 1214) on the leaderboard.
- Models with no published score meet no bar, so they are never recommended, routed to or listed as options. Ministral 3 (3B), Qwen3.5 9B and GPT-OSS 20B show no Intelligence Index value on the leaderboard; a row for Gemini 3.1 Flash-Lite could not be confirmed, so its Source is the leaderboard itself.
- The easy-request shares used for routing are assumptions, not measurements.
- Each Source link opens that model's own page on Artificial Analysis. Their titles were checked on 2026-12-17; the scores were taken from the leaderboard on 2026-12-16.
