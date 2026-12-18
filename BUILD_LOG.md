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
**Hours worked:** 3
**Shipped today:** Next.js app with strict TypeScript, Tailwind, ESLint and Vitest, and a web job in CI (lint, type-check, test, build). The cost engine ported from Python to typed pure functions, with a Zod-validated price and tier loader. The Describe screen with both the English description and the form, the Review screen with per-field errors, model suggestions and a slide-to-calculate control, and the Results screen. Saved form state in the browser. Deployed to Vercel. A benchmark page linked for every model in MODEL_TIERS.md. Later in the day: Results cut down to one card per line (option comparison and chart folded inside it, no repeated tables), phone layouts for the header, Review and Results, a Neon Postgres database with an atomic $5/day spend cap and a per-IP rate limit (tested with simultaneous requests), and the plain-English intake route with schema validation, a 15 s timeout and fallback to the form on every failure, checked live against Gemini. Then an animation pass with GSAP: the Estimate button slides in the form and fills it word by word, the slider became a compact switch (click, key or drag), and Results enters with a count-up and growing bars, all skipped under reduced motion. Results also drops the timing line and any lever that saved nothing. Intake tested live and switched on for the live URL (it read a two-line brief correctly, refused an injection and an off-topic text, and stopped at 5 calls an hour). The Results call-to-action: a call offer over $1,000 a month, price-drop emails otherwise, an honest "nothing much to fix" under $50, and the annual saving in the headline. Leads are stored in Postgres (one row per email and intent) with field limits, a per-visitor limit and a hidden honeypot field. First drafts of ARCHITECTURE, GTM, UNIT_ECONOMICS, METRICS and LANDING_COPY, and README decisions. 75 tests (69 run in CI). Not done: the report email (no sending domain yet), the share page and preview image, the sources panel, screenshots and video, the interviews, and CUSTOMER_CONVERSATIONS and RETRO, which have to come from real conversations and my own notes.
**Learned:** The Neon HTTP driver cannot hold a transaction open, so the spend cap is one INSERT ... ON CONFLICT ... WHERE statement; ten simultaneous 30-cent reservations against a $1 cap let exactly three through. A real intake call took 8 to 10 seconds against a 15 second timeout, which is tighter than I expected. Asking whether a team already uses caching or batch changes the arithmetic, not just the label. The savings levers now start from today's real bill and still add up to the saving for every combination of ticks. The design's sample numbers did not match the engine: it cached a 600-token prompt that is below OpenAI's 1,024-token minimum, so I built from engine output instead. A fast drag on the slide control released before the page re-rendered and never completed; the position is now tracked outside the render.
**Stuck on:** GitHub Education approved my student status on 16 Dec but partner offers, including the free domain, open 72 hours later (about 19 Dec). Resend needs a verified domain to email anyone but me, so the report email and the "email me when prices drop" follow-up wait for it; for now a lead is stored and read by hand. The three customer conversations are not done and are the biggest risk to the plan.
**Tomorrow:** Reports table and the public share page with a preview image (recomputed by the same engine, no email or company on it). Sources panel. Mobile polish for the Describe screen. Fix anything the first conversations show. The email waits for the domain.

_Assumptions (2026-12-17):_
- Today's spend assumes caching and batch only where the visitor ticked them on a line; otherwise it is priced at list price.
- A form line the visitor does not change is priced as "good enough".
- Eight inputs per line count towards the "inferred" total: the six typed fields, the task and the quality bar.
- A successful AI intake replaces any lines already saved in the browser.
- Intake allows 5 calls per visitor per hour; the daily cap is reserved at the worst-case cost of a call and the unused part is refunded after the answer.
- A timed-out call keeps its reservation, since the provider may still have billed it.
- The call-to-action band comes from the monthly saving: over $1,000 a call, under $50 "nothing much to fix", otherwise price-drop emails. Both email bands store a lead; nothing is sent yet.
- A lead stores the email, any details typed, the model ids on the lines and the rounded saving. It holds no description text.
- The business documents (GTM, UNIT_ECONOMICS, METRICS) use assumed numbers, stated as assumptions in the files. They are drafts to be corrected by the interviews.

## Day 4 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Shareable report links with a generated preview image, the report email code (off until a domain is verified), and fixes for gaps against the brief, including a layout shift that put the Results page under the Lighthouse performance bar.
**Learned:** A headline that counts up can fail Lighthouse even when the page loads fast, because every wider number moves the text around it.
**Stuck on:** No sending domain yet, so no real email has been sent. The customer conversations are held but not yet written up.
**Tomorrow:** Write up the customer conversations, verify a sending domain for the report email, and choose a product name.

_Assumptions (2026-12-18):_
- A shared report stores only each line's numbers, model, task and quality bar, never names, email or company.
- A shared report is recomputed with current prices, and says so if they changed since it was made.
- A report is stored only when the visitor presses share or submits the email form.
- Share links are limited to 10 an hour per visitor; report emails to 3 a day per address and 90 a day in total.
