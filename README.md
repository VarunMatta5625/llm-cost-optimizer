# Tokenwise: LLM Cost Optimizer

[![CI](https://github.com/VarunMatta5625/llm-cost-optimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/VarunMatta5625/llm-cost-optimizer/actions/workflows/ci.yml)

A free tool for engineers and founders. Describe the LLM work you run, in English or a form, and it
prices it from official provider pages and shows what cheaper models, prompt caching, batch pricing and
routing would save. Cost and recommendations are plain, tested code; an LLM is used only to read the
English description, and the tool works with it switched off.

**[Live site](https://llm-cost-optimizer-six.vercel.app)** · [Demo video](#demo-video) · [Screenshots](#screenshots) · [Quick start](#quick-start) · [Decisions](#decisions) · [Documents](#documents)

## Demo video

https://github.com/user-attachments/assets/9f8c7f84-2d59-40a6-8cbe-b824bd7b2dac

Source and rebuild steps are in [video/](video/README.md). 85 seconds, from describing a workload to a shared report. The narration is a synthetic voice (Kokoro), not a human recording, and the video was made with Remotion with sound effects and music generated in code. The footage is the real site; the description-to-review step replays an earlier real run, and the share click is mocked to open an existing report.

## Screenshots

| | |
|---|---|
| [![Describe: English or a form](docs/screenshots/describe.png)](docs/screenshots/describe.png)<br>**1. Describe** in English or a form | [![Review: guessed values are marked inferred](docs/screenshots/review.png)](docs/screenshots/review.png)<br>**2. Review.** Guessed values are marked "inferred" |
| [![Results: headline numbers and the savings bars](docs/screenshots/results.png)](docs/screenshots/results.png)<br>**3. Results.** What you pay today against optimised | [![A shared report, as someone opening the link sees it](docs/screenshots/shared-report.png)](docs/screenshots/shared-report.png)<br>**4. A shared report**, as the recipient sees it |

## What it does

- **Describe a workload** in one English sentence per job, or in a form. Up to 20 lines.
- **Review before anything is priced.** Every value the AI guessed is marked "inferred", and nothing is calculated until you have seen it.
- **Price 25 models from 7 providers** (OpenAI, Anthropic, Google, Mistral, DeepSeek, Together AI, Groq) from their official pricing pages. Every price is listed with its source URL and the date it was checked in [PRICING_SOURCES.md](PRICING_SOURCES.md).
- **Find the cheapest setup that keeps your quality bar:** a model change, prompt caching, batch pricing, or routing part of the traffic. The changes apply in order, so nothing is counted twice.
- **Explain it line by line:** a savings waterfall, today's model against the recommended one in plain words, a cost-against-quality chart, and a panel of sources.
- **Share a report** as a public link with a preview image. It holds numbers only, never an email, company or line name.
- **Offer help only where it is worth it:** a call with Meterline above $1,000 a month in savings, price-drop emails otherwise, and a plain "nothing much to fix" under $50.

## How it works

1. The visitor's description goes to a Gemini Flash-Lite call that returns structured JSON. A schema and checks against the visitor's own words reject anything unusable, and every failure falls back to the form.
2. The visitor reviews and confirms each line.
3. A pure-function cost engine in the browser prices every option and picks the plan. No AI is involved in the maths.

A daily spend cap and a per-visitor rate limit bound the LLM cost. See [ARCHITECTURE.md](ARCHITECTURE.md) for the diagram, the data flow and what would change at 10,000 reports a day.

**Built with** Next.js 16 (App Router) and React 19, strict TypeScript, Tailwind, Zod, Vitest, Neon Postgres, and Vercel. A Python prototype of the engine lives in `poc/`.

## Status and limits

- Prices are list prices checked on 16 Dec 2026, not your contract.
- Quality comes from one public benchmark. It is a proxy, so test before you switch.
- The 20% committed-capacity discount is an assumption. It is shown as a dashed bar and kept out of "you could save".
- A shared report is recomputed with current prices, and says so if they changed.
- The report email is written and tested against fakes, but nothing is sent yet because no sending domain is verified. The price-drop list collects emails and sends nothing.

## Quick start

Node 22 or later (developed on 25).

```bash
npm ci
cp .env.example .env     # optional: only needed for AI intake and the database
npm run dev              # http://localhost:3000
npm test
npm run lint && npm run typecheck   # what CI also runs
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

## Tests

102 automated tests in the web app (95 run without a database; 7 need `DATABASE_URL`) plus 24 in the Python prototype. CI runs lint, type-check, tests and the build on every push to `main`. [TESTS.md](TESTS.md) lists every test with the file, what it covers and how to run it.

## Decisions

1. **Plain code does the maths; the LLM only reads.** The model turns English into workload lines and nothing else. Costs and recommendations are pure, tested functions, so the same inputs always give the same answer and the tool still works with AI switched off. The cost: intake is the only part that can be wrong in a way a test cannot pin, so every guessed value is marked "inferred" and nothing is priced until the visitor has seen it.
2. **The engine runs in the browser.** A calculation costs nothing and is instant, and prices are public anyway. The cost: nothing is stored until the visitor shares or leaves an email, and a shared report is recomputed from its saved inputs, so its figures move when prices do (the page says so).
3. **The spend cap fails closed.** The worst-case cost of a call is reserved in one atomic SQL statement before the call, then refunded. If the database is down, intake refuses. The cost: a visitor can occasionally be told the daily limit is reached when the real spend is a little lower, and a timed-out call keeps its reservation.
4. **Committed capacity stays out of the totals, and small savings are said plainly.** The 20% discount is an assumption that depends on a contract, so it is a dashed bar, not part of "you could save". Under $50 a month the page says there is nothing much to fix and offers price-drop emails; a call is offered only above $1,000. The cost: the headline number is smaller and a sales page would have rounded up.
5. **Motion is optional, and has no dependency.** The form fill and the Results entrance use the browser's own Web Animations API and `requestAnimationFrame`, and are skipped under `prefers-reduced-motion`; the final numbers are in the page from the first render. I first used GSAP, but its licence is free to use and not open source, and the brief asks to avoid closed-source libraries, so I replaced it with about 40 lines in `src/lib/motion.ts`. The cost: no timeline tool, so the Results entrance computes each delay by hand, and the motion is slightly less elaborate.

## Documents

| File | What it is |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagram, data flow, stack, cost and latency bounds, 10,000 reports a day |
| [BUILD_LOG.md](BUILD_LOG.md) | One entry per day, with the assumptions made that day |
| [RETRO.md](RETRO.md) | Retrospective, including how AI coding tools were used |
| [TESTS.md](TESTS.md) | Every automated test and how to run it |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price with its official URL and the date checked |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Quality tiers per task type, with sources and where judgment was used |
| [PROMPTS.md](PROMPTS.md) | The intake prompt and output schema, and what did not work |
| [GTM.md](GTM.md) | Target user and the first 100 users |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | What a customer is worth, acquisition cost, and the path to $1M ARR |
| [METRICS.md](METRICS.md) | North Star metric, input metrics, what to instrument first |
| [LANDING_COPY.md](LANDING_COPY.md) | Headline, call to action, FAQ |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Notes from the customer conversations |

## About the name and Meterline

Tokenwise is the free tool from Meterline, the fictional company in the assignment brief, which sells committed LLM capacity and a routing gateway. The call offered above $1,000 a month in savings is a call with Meterline.

The name Tokenwise is inspired by EDWISE, an education consultancy.
