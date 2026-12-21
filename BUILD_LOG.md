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

## Day 5 — 2026-12-19
**Hours worked:** 2
**Shipped today:** No work was committed on this day; the git history has no commits on 19 Dec. This entry was written on 2026-12-21, not on the day, so the other fields are left as I recorded them.
**Learned:** Nothing recorded at the time.
**Stuck on:** The report email still had no verified sending domain.
**Tomorrow:** Nothing recorded.

## Day 6 — 2026-12-20
**Hours worked:** 2
**Shipped today:** Replaced GSAP with the browser's own Web Animations API and `requestAnimationFrame`, because GSAP's licence is not open source and the brief asks for open-source dependencies only; the form fill and the Results entrance behave the same and still stop under reduced motion. Then walked the live site end to end (desktop, a 375px phone, light mode) and fixed what that turned up: a real favicon and app icon in place of the Next.js default, a branded 404 page, theme colour, manifest, robots.txt and sitemap, footer links to the data FAQ, pricing sources and source code. Results got plainer wording (the headline now says when the quality bar was assumed, "18 benchmark points lower" instead of "−18 points", and the call and price-drop buttons say what actually happens), a compact Meterline offer near the top for large savings, a waterfall without the empty column, folded sections for the lever assumptions and the cost-against-quality chart, and a preview image that shows today's bill against the optimised one. The form now skips the Review screen when nothing was guessed. The calculate switch became a plain button and the J/K/A/E shortcuts were removed. A test run in the evening showed two more problems, both fixed: the model field was a text box that did not behave like a dropdown, and the AI intake filled in a model when the description named none. It is now a grouped list, and a model is only filled in when the text names one. The savings chart became two horizontal bars (today, then the model change) with the optimised figure in a panel below, because the old bars looked the same height. Last, a pass over claims and data: two Gemini source links that redirected, the benchmark version (v5.0.2, with a note that the site has since moved to v5.1), the DeepSeek peak-hours wording, and the per-customer figure in UNIT_ECONOMICS.md, which contradicted its own bill range. 95 tests (7 need a database), 24 Python tests, CI green on all four commits. Lighthouse on the live URL, mobile: home 100/100/100/100, Results with data 99/100/100/100.
**Learned:** A "calculate button hangs for 10 seconds" in the audit was the screenshot tool lagging; timing the click directly gave about half a second, so I did not change it. An unknown share link cannot return a real 404 here: the route would have to wait on the database at build time, which breaks the build when the database is unreachable, so it stays a 200 page marked noindex and says so. Mono digits made "$4,320" read as "$4 ,320"; tabular digits in the body font fix it without losing alignment.
**Stuck on:** The sandbox I was working in could not reach the database, so a test report I created during the audit had to be deleted by hand. The customer conversations are still not written up, and the report email still has no verified domain.
**Tomorrow:** Last day. Write up the customer conversations and the retrospective in my own words, record the demo video and link it in the README, settle the product name, spot-check prices against the provider pages, and submit the Google Form before 11:59 PM IST.

_Assumptions (2026-12-20):_
- Results claims the visitor's quality bar is met only when they set it; when it was defaulted to "good enough", the headline says the bar was assumed.
- The price-drop list collects emails but sends nothing yet, and the page says so.
- A form with no guessed values goes straight to Results; any guessed value still goes through Review.

## Day 7 — 2026-12-21
**Hours worked:** 4
**Shipped today:** The customer conversations written up from my notes (four, each with quotes, the most surprising thing said and what it changed). The product renamed from Meterline to Tokenwise across the app, the business documents and the prototype, with the name credited to EDWISE in the footer and the README only; the browser storage key is now tokenwise.workload.v1. An 85-second demo video (2560 by 1440, 60 fps) made with Remotion from a frame-by-frame capture of the live site, narrated by a synthetic voice (Kokoro), with sound effects and music generated in code; it is uploaded to GitHub and linked from the README with that disclosure. The four README screenshots retaken as Tokenwise, and the README restructured (what it does, how it works, status and limits, tests, a table of documents). Final checks: a fresh clone passes lint, type-check, the 95 tests that run without a database, and the build; a search of tracked files, git history and the client bundle found none of the live keys; CI is green on today's commits; the live URL returns 200. Later in the day a full audit against the brief led to: a darker light-mode green so text meets contrast (4.29:1 to 5.37:1), the docs brought in line with the code (PROMPTS.md, UNIT_ECONOMICS.md, LANDING_COPY.md, GTM.md, METRICS.md), Mistral 5 Flash and Nano added to the catalogue, the footer, FAQ and call offer naming Meterline as the company behind the call, cache-write assumptions written into the pricing notes, and break-even conversion rates added to UNIT_ECONOMICS.md. One push failed CI on a Python lint error (a line over 100 characters) because the linter was not installed locally; it was fixed in the next commit and CI is green again.
**Learned:** GitHub caps video uploads at 10 MB on a free plan, so the 31 MB cut needed a 7 MB copy, and a video uploaded from an unsubmitted issue draft returned 404 for anyone not signed in until the issue was posted. The site had no theme toggle and followed the system colour scheme, so the demo was filmed with the browser set to light; I then made light the default and added a dark-mode toggle that remembers the choice.
**Stuck on:** No sending domain, so the report email still sends nothing.
**Tomorrow:** Nothing; the deadline is tonight at 11:59 PM IST. Submit the Google Form.

_Assumptions (2026-12-21):_
- The demo's description-to-review step replays an earlier real run, and the share click is mocked to open an existing report; the README says so.
- BUILD_LOG and CUSTOMER_CONVERSATIONS keep the name Meterline where it was true when written.
- Tokenwise is the free tool; Meterline, the company in the brief, is the one that sells committed capacity and takes the call. The site, README and business documents now say so.
- Mistral 5 Flash and Mistral 5 Nano (released 17 Dec) were added on 21 Dec with their v5.1 benchmark scores, which read a few points below the older v5.0.2 scores, so they are slightly undercounted against the other models. Their prices were read from the official page on 21 Dec by a fetch tool, not by hand.
- A spot-check of the other prices against the official pages on 21 Dec (by a fetch tool, not by hand) matched on input, output and cache-read price. No provider except Mistral publishes a cache-write price, so the stored write price equals the input price, and PRICING_SOURCES.md now says so. A 50% batch discount is confirmed for OpenAI, Anthropic, Google and Groq, and assumed for Mistral.
