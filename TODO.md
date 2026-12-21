# TODO — Tokenwise LLM Cost Optimizer (Round 1)

**Window:** Day 1 = Tue 15 Dec (brief received) to Day 6 = Sun 20 Dec. Deadline: Mon 21 Dec 2026, 11:59 PM IST.

Legend: **[YOU]** = only you can do it.

## Hard rules (missing any one means rejection or filtering)
- [x] Commit on at least 5 distinct days (16, 17, 18, 20, 21 Dec). Never backdated.
- [x] Conventional Commits, meaningful messages. No "wip" or "update".
- [x] All required files at repo root with exact names (checklist at bottom).
- [x] 3 **real** customer conversations. Never invented.
- [x] Live URL reachable, public repo, latest commit shows green CI.
- [x] No secrets in repo or client bundle (scanned 21 Dec).
- [x] Every price and tier placement has a source link.
- [ ] Build incrementally; understand every line (interview includes code walkthrough).
- [ ] Commit before midnight IST, so commit dates match that day's BUILD_LOG entry.

## Day 1 — Tue 15 Dec: research and ideation (done)
- [x] Receive brief. Research and ideation. No commits.

## Day 2 — Wed 16 Dec (today): repo, pricing data, terminal proof of concept
- [x] `git init`, `.gitignore`, `.env.example`, local context file (gitignored).
- [x] Stub all required root documents; BUILD_LOG Day 1 and Day 2.
- [x] `data/pricing.json` from **official pricing pages** (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq or Together): flagship, mid, smallest; input, output, cache read/write, batch; URL and date checked.
- [x] PRICING_SOURCES.md in the brief's exact format.
- [x] MODEL_TIERS.md first pass with sources.
- [x] `poc/`: Python terminal prototype of the flow and cost engine, with self-tests.
- [x] **[YOU]** First interview messages sent. Bookings carried to Day 3.
- [x] **[YOU]** BUILD_LOG hours and Day 1 notes.
- [x] **[YOU]** Prototype run; Gemini key added; plain-English intake tried live.

## Day 3 — Thu 17 Dec: web app skeleton + TypeScript engine
Carried over from Day 2:
- [ ] **[YOU]** Reach 10+ interview messages; book 4-5 calls for 17-19 Dec.
- [x] GitHub billing lock cleared; CI green on 16 Dec.
- [ ] **[YOU]** Create Vercel, database (Supabase or Neon) and Resend accounts.
- [ ] **[YOU]** Get a domain and verify it in Resend.
- [x] Pick a product name (Tokenwise, 21 Dec).
- [ ] **[YOU]** Find the Google Form link.
- [ ] **[YOU]** Spot-check a few prices against the official pages.
- [x] Ask whether caching/batch are already in use (done: ticks on Review change today's bill).
- [ ] Decide: make "good enough" relative to the current model instead of fixed.

- [x] Public GitHub repo, push (done 16 Dec).
- [x] Scaffold Next.js + TypeScript (strict), Tailwind, Vitest, ESLint.
- [x] `.github/workflows/ci.yml`: lint, type-check, test on push to main (Python version runs green; extend for TypeScript).
- [x] Deploy to Vercel.
- [x] MODEL_TIERS.md: benchmark or doc link for every placement, judgment calls noted.
- [x] Zod schema for workload lines; typed loader for `data/pricing.json`.
- [x] Port engine as pure functions. Lever order:
  1. Model change: downgrade **or** routing, whichever saves more (never stack).
  2. Caching on the chosen model (including write cost).
  3. Batch on the delayable share (per-provider stacking rules).
  4. Committed capacity: flat 20% off, labelled assumption, shown separately.
- [x] Routing split decided and documented.
- [x] Quality requirement respected; top 3 options with price, tier, trade-off, reason.
- [x] Tests (5+ on engine), incl. **no double-counting** and already-optimal = zero savings.
- [x] **[YOU]** Interview 1 (written up 21 Dec).

## Day 4 — Fri 18 Dec: form + AI intake
- [x] Multi-line form with all seven fields; persists across reload.
- [x] Accessible labels, keyboard use, visible errors. (Re-check with Lighthouse on Day 6.)
- [x] DB schema for rate limits and daily LLM spend (before the intake route).
- [x] Intake route: structured output, Zod validation, timeout.
- [x] Review-and-edit before calculation; inferred values marked.
- [x] Fallback to manual form with clear message; env flag turns AI off.
- [x] Max input length, per-IP rate limit, **$5/day hard cap** reserved atomically before each call (built and tested). AI stays off on the deployed URL until tested there.
- [x] Tests (2+ on LLM output validation).
- [x] PROMPTS.md; save broken inputs for RETRO Q3.
- [x] **[YOU]** Interview 2 (written up 21 Dec).

## Day 5 — Sat 19 Dec: results, storage, leads, sharing
- [x] Results page: current, optimised, annual savings; per-line breakdown; top 3; lever chart with text alternative.
- [x] Over $1,000/month: Tokenwise call offer. Under $50/month: honest message + price-drop signup. (Both store a lead; nothing is emailed yet.)
- [x] "How we calculated this" section.
- [x] Tables: reports and leads (separate); email asked **after** results.
- [x] Lead endpoint: validation, field max lengths, rate limit, honeypot (`/api/leads`, `leads` table).
- [x] Transactional email with report link (code and tests done).
- [ ] **[YOU]** Verify a domain in Resend, set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel, send one real test. **Reminder: get Resend email sending working (asked 2026-12-20, to do later).**
- [x] Public URL (unguessable ID), no email or company; dynamic OG image; Twitter tags; growth-loop CTA.
- [x] **[YOU]** Interview 3 (written up 21 Dec).
- [x] End-to-end check on deployed URL (20 and 21 Dec).

## Day 6 — Sun 20 Dec: polish, documents, verification
- [x] Visual polish, mobile; Lighthouse mobile 85 / 90 / 90. (20 Dec live: home 100/100/100, Results with data 99/100/100; shared report not re-run.)
- [x] CUSTOMER_CONVERSATIONS.md (3 × 150-300 words, 3+ quotes each). Four written up 21 Dec, each 258-268 words.
- [x] LANDING_COPY.md, GTM.md (300-700), UNIT_ECONOMICS.md (300-700), METRICS.md (200-500). (Drafts 17 Dec with stated assumptions; **[YOU]** correct them with what the interviews show.)
- [x] ARCHITECTURE.md incl. diagram, abuse protection, cap behaviour, 10k reports/day. (Draft 17 Dec; update when the share page ships.)
- [x] README.md with screenshots, demo video link, 5 decisions (decisions written 17 Dec). Video linked and screenshots retaken 21 Dec.
- [x] TESTS.md (102 tests listed). [x] RETRO.md (5 × 150-400 words), written by me.
- [x] Fresh clone check, secret scan, `wc -w *.md` (21 Dec). [ ] Manual failure-path tests. [ ] **[YOU]** spot-check 5 prices.
- [x] BUILD_LOG Day 6; CI green.

## Mon 21 Dec: deadline 11:59 PM IST (buffer)
- [ ] No new features. **[YOU]** Submit the Google Form by 11:59 PM IST.

## Licensing (revisit before submitting)
- [x] GSAP removed (20 Dec): replaced by the Web Animations API in `src/lib/motion.ts`; README decision 5 and ARCHITECTURE updated.
- [ ] Re-check the licence of every runtime dependency after any change.

## Polish pass, 20 Dec (from the live-site audit)
Blockers
- [x] 1. Real favicon, apple icon (replace the Next.js default)
- [x] 2. Delete unused starter SVGs from public/
- [x] 3. Branded 404 page
- [ ] 4. /r/<bad id> as a real 404 status. Tried: it needs `instant = false`, which makes the route block on the database during the build and fail offline. Reverted. Stays a 200 with noindex and a clear message.
- [x] 5. Tokenwise offer visible near the top above $1k, reframed around capturing the saving
Trust and clarity
- [x] 6. Headline says the quality bar was assumed when it was inferred
- [x] 7. Plain-words copy for "little to save" below the bar
- [x] 8. Price-drop button and copy admit alerts are not automatic yet
- [x] 9. "Request a call" says what happens next
- [x] 10. "points" becomes "benchmark points lower/higher"
- [x] 11. AI failure message: one clear line, shown where the visitor is looking
- [x] 12. Empty Results links to Describe
- [x] 13. "Is my data stored?" as short bullets
Visual polish
- [x] 14. Money figures in the body font with tabular digits (no `$4 ,320`)
- [x] 15. Waterfall: no empty gap column, small levers stay visible
- [x] 16. Form row labels that do not wrap
- [x] 17. Quality card text not cut with "…"
- [x] 18. No layout jump when "Opening results" appears
- [x] 19. Share preview image shows today against optimised
- [x] 20. theme-color, manifest, robots.txt, sitemap
- [x] 21. Footer links (source, pricing sources, data FAQ)
- [x] 22. Mobile: compact stat rows, one mocked example
Remove or simplify
- [x] 23. Form path skips the Review screen when nothing was guessed
- [x] 24. Calculate savings is a plain button
- [x] 25. Remove J/K/A/E shortcuts
- [x] 26. Results headline stops repeating the yearly figure the card shows
- [x] 27. "How we calculated this" folded, order still visible
- [x] 28. Cost-against-score chart behind a toggle
- [x] 29. AI privacy note only in describe mode

## Required files
- [x] README.md
- [x] ARCHITECTURE.md
- [x] BUILD_LOG.md
- [x] RETRO.md
- [x] TESTS.md
- [x] .github/workflows/ci.yml
- [x] PRICING_SOURCES.md
- [x] MODEL_TIERS.md
- [x] PROMPTS.md
- [x] GTM.md
- [x] UNIT_ECONOMICS.md
- [x] CUSTOMER_CONVERSATIONS.md
- [x] LANDING_COPY.md
- [x] METRICS.md

## BUILD_LOG entry format (exact)
```
## Day 1 — 2026-12-15
**Hours worked:** X
**Shipped today:** ...
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
```
Write each entry the same day. Day off: hours 0 plus one-line reason.

## Cut order if behind
Skip all bonus features (only consider a launch post if everything else is done). Then cut visual extras. Never cut: the six MVP features, tests, CI, docs, conversations.

## Interview outreach + script
Message: "I'm building a free tool that estimates how much teams could save on LLM API bills. Could I get 12 minutes to hear how you pick models and track spend? No pitch."

1. What do you use LLMs for, and roughly what do you spend a month?
2. How did you choose your current model? When did you last revisit it?
3. Do you use prompt caching or batch? Why or why not?
4. Do you know your request volume and token sizes? Where would you look?
5. Has the bill ever surprised you? What did you do?
6. What would a tool need to show before you trusted a cheaper-model suggestion?
7. Would you share a savings report? Would you give your email?
