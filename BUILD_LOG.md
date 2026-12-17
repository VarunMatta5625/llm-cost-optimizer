## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** Nothing committed. Research and ideation.
**Learned:** Studied the brief (requirements, deliverables, deadline) and compared existing tools.
**Stuck on:** Nothing recorded.
**Tomorrow:** Set up the repository, collect pricing from official pages, build a terminal proof of concept.

## Day 2 — 2026-12-16
**Hours worked:** 3
**Shipped today:** Plan and public repository; pricing data for seven providers from official pages (`data/pricing.json`, PRICING_SOURCES.md); first pass of model tiers (MODEL_TIERS.md); a Python terminal proof of concept of the cost engine with plain-English intake, review before calculating, lead capture and a public report, with 21 tests; a CI workflow. Sent the first customer interview messages.
**Learned:** Discount rules differ a lot by provider: Groq's batch and cache discounts do not stack, Together gives no batch discount on chat models, DeepSeek has no batch API but is half price off-peak, and Claude Haiku 5.5 costs more above 100k input tokens. Email providers need a verified domain or approval before they can email strangers. A schema does not make LLM output true: live runs returned guesses presented as stated facts and multiplied a monthly figure by 30, so the code now checks values against the visitor's own words.
**Stuck on:** CI would not start for part of the evening: GitHub reported the account as locked for a billing issue, with no payment method, balance or payment history. A later push ran and passed. Model tiers rest on one general benchmark.
**Tomorrow:** Next.js skeleton, TypeScript port of the engine, task-specific benchmarks, book and hold the first customer conversation.

_Assumptions (2026-12-16):_
- The brief was received on 2026-12-15, so the deadline is 2026-12-21 11:59 PM IST.
- Today's spend is priced at list price, with no caching or batch already in use (the form does not ask).
- Cache hit rate 90%, and no caching below about one request every 5 minutes.
- DeepSeek is priced at peak rates, which overstates current spend for teams already on it.
- Where a provider states no minimum cacheable prefix (DeepSeek, Together, Groq), 1,024 tokens is assumed.
- Providers without a clear mid tier (DeepSeek, Groq) list only the models they sell.
- The proof of concept is in Python to check the maths quickly; the product will be TypeScript.

## Day 3 — 2026-12-17
**Hours worked:** 2
**Shipped today:** Next.js app with strict TypeScript, Tailwind, ESLint and Vitest, and a web job in CI (lint, type-check, test, build). The cost engine ported from Python to typed pure functions, with a Zod-validated price and tier loader. The Describe screen with both the English description and the form, the Review screen with per-field errors, model suggestions and a slide-to-calculate control, and the Results screen: savings waterfall, per-line breakdown, cost-against-quality chart, top 3 options and calculation notes. Saved form state in the browser. 30 tests. Not done: the Vercel deploy, the email and share card on Results, and the AI intake route.
**Learned:** Asking whether a team already uses caching or batch changes the arithmetic, not just the label. The savings levers now start from today's real bill and still add up to the saving for every combination of ticks. The design's sample numbers did not match the engine: it cached a 600-token prompt that is below OpenAI's 1,024-token minimum, so I built from engine output instead. A fast drag on the slide control released before the page re-rendered and never completed; the position is now tracked outside the render.
**Stuck on:** Nothing blocking. The Results screen still has no email, share link or "talk to Meterline" card because they need storage that is planned for Day 5.
**Tomorrow:** The AI intake route with structured output, validation, a timeout, a per-IP rate limit and the $5/day cap reserved before each call, and the tests for its validation.

_Assumptions (2026-12-17):_
- Today's spend assumes caching and batch only where the visitor ticked them on a line; otherwise it is priced at list price.
- A form line the visitor does not change is priced as "good enough".
- Eight inputs per line count towards the "inferred" total: the six typed fields, the task and the quality bar.
