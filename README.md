# Tokenwise: LLM Cost Optimizer

A free tool for engineers and founders. Describe the LLM work you run, in English or a form, and it
prices it from official provider pages and shows what cheaper models, prompt caching, batch pricing and
routing would save. Cost and recommendations are plain, tested code; an LLM is used only to read the
English description, and the tool works with it switched off.

**Live:** https://llm-cost-optimizer-six.vercel.app

**Status (Day 4 of 6):** the form, plain-English intake (with its spend cap and rate limit), Review, Results,
lead storage, public report links with a preview image, and the report email are built. The email stays off until a
sending domain is verified. The demo video is still to come.

![Results: headline numbers and the savings chart](docs/screenshots/results.png)
![A shared report, as someone opening the link sees it](docs/screenshots/shared-report.png)
![Describe the workload in plain English or with a form](docs/screenshots/describe.png)

## Quick start

Node 22+ (built on 25).

```bash
npm ci
cp .env.example .env     # optional: only needed for AI intake and the database
npm run dev              # http://localhost:3000
npm test
```

Without any environment variables the tool runs: the manual form and the calculation work, AI intake shows as off, and sharing and the lead form report that they could not save.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `AI_INTAKE_ENABLED` | AI intake | Set `true` to turn it on. Anything else keeps it off. |
| `LLM_API_KEY` | AI intake | Gemini key from Google AI Studio. Server only; never sent to the browser. |
| `LLM_MODEL` | AI intake | Defaults to `gemini-3.5-flash-lite`. |
| `LLM_DAILY_CAP_USD` | AI intake | Can lower the $5/day hard cap, never raise it. |
| `DATABASE_URL` | AI intake, leads, shared reports | Postgres (Neon). Holds the spend cap, rate-limit counters, leads and reports. Run `npm run db:migrate` once (safe to re-run). |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report email | Both needed, with a verified sending domain. Without them the report link is shown on screen only. |
| `NEXT_PUBLIC_APP_URL` | Links in emails and previews | Optional on Vercel, which supplies the production address. |

On Gemini's free tier, Google may use what you send to improve its products.

### Deploy

Hosted on Vercel from `main`. Add the variables above in the project settings (use
`vercel env add NAME production --sensitive`), keep `AI_INTAKE_ENABLED` unset until the database is connected. Production has it set to `true`.

### Prototype

`poc/` holds the original Python terminal prototype. It still generates `PRICING_SOURCES.md` and
`MODEL_TIERS.md` from `data/` (`python3 poc/optimizer.py --docs`). See `TESTS.md`.

## Decisions

1. **Plain code does the maths; the LLM only reads.** The model turns English into workload lines and nothing else. Costs and recommendations are pure, tested functions, so the same inputs always give the same answer and the tool still works with AI switched off. The cost: intake is the only part that can be wrong in a way a test cannot pin, so every guessed value is marked "inferred" and nothing is priced until the visitor has seen it.
2. **The engine runs in the browser.** A calculation costs nothing and is instant, and prices are public anyway. The cost: nothing is stored until the visitor shares or leaves an email, and a shared report is recomputed from its saved inputs, so its figures move when prices do (the page says so).
3. **The spend cap fails closed.** The worst-case cost of a call is reserved in one atomic SQL statement before the call, then refunded. If the database is down, intake refuses. The cost: a visitor can occasionally be told the daily limit is reached when the real spend is a little lower, and a timed-out call keeps its reservation.
4. **Committed capacity stays out of the totals, and small savings are said plainly.** The 20% discount is an assumption that depends on a contract, so it is a dashed bar, not part of "you could save". Under $50 a month the page says there is nothing much to fix and offers price-drop emails; a call is offered only above $1,000. The cost: the headline number is smaller and a sales page would have rounded up.
5. **Motion is optional, and has no dependency.** The form fill and the Results entrance use the browser's own Web Animations API and `requestAnimationFrame`, and are skipped under `prefers-reduced-motion`; the final numbers are in the page from the first render. I first used GSAP, but its licence is free to use and not open source, and the brief asks to avoid closed-source libraries, so I replaced it with about 40 lines in `src/lib/motion.ts`. The cost: no timeline tool, so the Results entrance computes each delay by hand, and the motion is slightly less elaborate.

## Documents

`ARCHITECTURE.md` (diagram, data flow, cost bounds, 10,000 reports a day), `BUILD_LOG.md`, `PRICING_SOURCES.md`,
`MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`, and the business files `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `LANDING_COPY.md`,
`CUSTOMER_CONVERSATIONS.md`, `RETRO.md`.

## About the name

The name Tokenwise is inspired by EDWISE, an education consultancy.
