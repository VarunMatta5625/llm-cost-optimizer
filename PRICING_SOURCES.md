# Pricing sources

All prices are USD per 1M tokens, standard tier, taken from official pages.
Generated from `data/pricing.json` by `python3 poc/optimizer.py --docs`.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Long context (GPT-6.3 Astra, over 272,000 input tokens): input $16 / output $60, cache write $20 / read $0.8 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Long context (GPT-6.2 Sol, over 272,000 input tokens): input $4 / output $15, cache write $5 / read $0.2 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Long context (GPT-6.1 Terra, over 272,000 input tokens): input $2 / output $7.5, cache write $2.5 / read $0.1 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Long context (GPT-6 Luna, over 272,000 input tokens): input $0.2 / output $0.75, cache write $0.25 / read $0.02 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch: 50% of standard price, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Minimum cacheable prefix: 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Note: Cache write is the 30-minute rate; a 12-hour write costs double.
- Note: Above 272,000 input tokens the long-context rates apply.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Long context (Claude Haiku 5.5, over 100,000 input tokens): input $0.5 / output $2.5, cache write $0.625 / read $0.05 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Batch: 50% of standard price, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Minimum cacheable prefix: 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Note: Cache write is the 5-minute rate; a 1-hour write costs 2x base input.
- Note: Haiku 5.5 has higher rates for prompts over 100,000 tokens.

## Google (Gemini)
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $4 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $3 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $1.5 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $0.3 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $0.25 / read $0.025 per 1M tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Batch: 50% of standard price, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Minimum cacheable prefix: 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Note: Implicit caching has no write surcharge today. From 2027-01-12 cache writes on Gemini 4 cost 1.25x base input.
- Note: The 4,096-token minimum is documented for Gemini 4 models; it is assumed for the Flash-Lite models.

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch: 50% of standard price, stacks with caching — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Minimum cacheable prefix: 64 tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Note: No generalist 'Medium' model is listed, so Mistral Small 4 is treated as mid and Ministral 3 (3B) as smallest.
- Note: The pricing page lists no cached-input price for Mistral Small 4 or Ministral 3 (3B), so no caching savings are assumed for them.
- Note: Mistral 5 Nano and Mistral 5 Flash appear on the pricing page (checked 2026-12-20) but are not included: Artificial Analysis has no page for them yet, so they cannot be placed against a quality bar.

## DeepSeek
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Batch: 50% of standard price, stacks with caching — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
  - No batch API. Off-peak hours are half price, so delayable traffic is scheduled off-peak.
- Note: Peak rates are used. Peak is only 01:00-04:00 and 06:00-10:00 UTC on weekdays (not Chinese public holidays); every other hour is half price. That is cautious when DeepSeek is the suggested model, but overstates current spend (and so savings) for a team already on DeepSeek.
- Note: Only two models are sold: there is no separate mid tier.

## Together AI
- GLM-5.3: input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Prompt caching: write $1.26 / read $0.234 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- MiniMax M3.1 Flash: input $0.15 / output $0.6 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Prompt caching: write $0.15 / read $0.015 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Batch: no discount for these models — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-16
- Note: The batch discount only covers selected audio models, so no batch savings are assumed.

## Groq
- GPT-OSS 120B (open weight): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- GPT-OSS 20B (open weight): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch: 50% of standard price, does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-16
- Note: Batch and cache discounts do not stack.
- Note: Llama models are listed as contact-sales, so only self-serve priced open-weight models are included.
