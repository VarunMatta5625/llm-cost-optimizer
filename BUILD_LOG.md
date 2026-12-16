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
