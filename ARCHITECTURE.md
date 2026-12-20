# Architecture

## System diagram

```mermaid
flowchart LR
  subgraph Browser
    D[Describe<br/>English or form] --> R[Review<br/>edit, confirm]
    R --> E[Cost engine<br/>pure functions]
    E --> X[Results<br/>chart, cards, offer]
    S[(localStorage<br/>draft lines)]
    D <--> S
    R <--> S
    X <--> S
  end
  D -- description, 2,000 chars max --> I[/api/intake/]
  I --> G{Guards}
  G -- rate_hits, daily_spend --> P[(Neon Postgres)]
  G -- allowed --> L[Gemini Flash-Lite<br/>structured output]
  L --> V[Zod schema +<br/>checks against the text]
  V -- lines --> D
  X -- email, optional details --> K[/api/leads/]
  K -- validate, rate limit --> P
  X -- share: numbers only --> W[/api/reports/]
  W -- validate, rate limit --> P
  P --> H[/r/id page and<br/>preview image/]
  K -. if configured .-> M[Resend email<br/>with report link]
```

The visitor's calculation runs in the browser. The server reads English into lines, stores leads and shared reports, and renders a shared report with the same engine.

## Data flow, from English to report

1. **Describe.** The visitor types a description (at most 2,000 characters) or fills the form. Pressing Estimate sends the text to `POST /api/intake` and shows the form at once, with placeholders.
2. **Intake route** (`src/lib/intake/run.ts`). Checks the text length, then the per-visitor rate limit, then reserves the worst-case cost of one call against the daily cap, all before the model is called. The call is Gemini's REST API with a response schema, a 15 s timeout and no retry.
3. **Validation** (`parse.ts`). The answer is parsed with Zod, then checked against the visitor's own words: a value they never stated is marked `inferred`, a monthly figure is not multiplied by 30, quality defaults to "good enough" unless stated. Anything unusable returns a clear message and the form stays available.
4. **Review.** Lines are saved in the browser (`localStorage`, validated again on every read). Inferred fields are dashed and badged. Nothing is priced until the visitor presses the calculate switch.
5. **Engine** (`src/lib/engine/`). Pure functions over `data/pricing.json` and `data/tiers.json`. Lever order: model change or routing (never both), then caching on the chosen model, then batch on the share that can wait. The order matters: caching on a model that is about to be replaced is not a real saving, so the model is settled first; batch comes after caching because on some providers the two do not stack, so it counts only what it adds. A new model that is cheaper only once its caching or batch applies has its saving shown under that lever, with nothing credited to the model change. Committed capacity (flat 20% on what is left) is shown apart and is not in the totals. Models with no benchmark score are never recommended.
6. **Results.** The savings chart (horizontal bars of what is left after each change, with the optimised total below), per-line cards and "how we calculated this" are built from the same report object, by tested functions in `results-model.ts`. A call-to-action band is chosen by the saving: over $1,000 a month, a call; otherwise price-drop emails, with a plain "nothing much to fix" under $50.
7. **Lead.** `POST /api/leads` validates every field, applies the same per-visitor limit, and upserts one row per (email, intent) in Postgres.
8. **Share.** `POST /api/reports` stores only the numeric and enum fields of each line (no line names, email or company) under a random 128-bit id. `/r/[id]` recomputes the report on the server with the same engine, and `opengraph-image` draws the saving into the link preview. The page is `noindex`.
9. **Report email.** When a lead is saved with a report, the link and the engine's figure are sent through Resend. Nothing the visitor typed goes into the message, sends are limited to 3 a day per address and 90 a day in total, and a failure never loses the lead.

## Why this stack

- **Next.js (App Router) on Vercel.** One repo holds the pages, the API routes and the preview-image routes; a push to `main` deploys. The brief asks for a justified framework, and this one gives static pages plus server routes without a second service.
- **TypeScript strict, Zod at every boundary.** Form input, saved state, model output and lead input all pass through a schema. The engine's types make "unscored model" and "unknown model" unrepresentable downstream.
- **Engine in the browser.** Free to run, instant, and identical on the server later because it is pure. Prices are public, so shipping them in the bundle leaks nothing.
- **Neon Postgres over the HTTP driver.** Serverless-friendly (no pool to exhaust). The driver cannot hold a transaction open, so each guard is one atomic SQL statement.
- **Plain code for the maths, an LLM only for reading.** The same inputs always give the same answer, tests can pin it, and the LLM's cost is one small call per report.
- **Gemini Flash-Lite.** Cheap ($0.30 in, $2.50 out per million tokens), supports structured output and has a free tier. I did not benchmark other models for this job; `LLM_MODEL` swaps it.
- **Native browser animation** (Web Animations API and `requestAnimationFrame`, in `src/lib/motion.ts`) for the entrance animations, so there is no animation dependency and nothing to download. All are skipped under `prefers-reduced-motion`.

## Keeping LLM cost and latency bounded

| Bound | Value | What happens at the limit |
|---|---|---|
| Input size | 2,000 characters | Rejected with a message before any call |
| Output size | 2,048 tokens | The model cannot write more |
| Calls per visitor | 5 an hour, keyed by a hash of the IP | HTTP 429; "use the form" |
| Daily spend | **$5 for the whole key**, an env var may lower it, never raise it | See below |
| Time | 15 s | The visitor is returned to the form |
| Retries | None | A retry would double the cost of one failure |

**When the cap is hit.** The worst-case cost of a call (one input token per byte of the request, which no language can exceed, and the full output budget out) is reserved with one `INSERT … ON CONFLICT … WHERE` statement. If it would pass $5, the call is not made and the visitor sees "AI intake has reached its daily limit. Please use the form; it gives the same result." After the answer the unused part is refunded. A provider error refunds all of it; a timeout refunds none, since the provider may still bill. If the database is down the route refuses (fail closed). A test fires ten simultaneous 30-cent reservations at a $1 cap and exactly three succeed. The rest of the product keeps working at the cap.

Latency: a live call takes 8 to 10 seconds, so the form slides in immediately with placeholders and fills as the answer arrives.

Creating a share link is limited to 10 an hour per visitor. The lead form has the same per-visitor limit as intake, a hidden honeypot field, field length limits and a database check on each column. A repeat submission looks identical to a first, so the form cannot reveal who has signed up.

## What I would change for 10,000 reports a day

Today a report costs one LLM call (a few tenths of a cent on the calls measured) and a few small queries, and the engine costs nothing. 10,000 a day is about 7 a minute on average, perhaps 70 at a peak. The bottlenecks would be:

1. **Budget.** At about $0.003 a call, 10,000 intakes is roughly $30 a day, so the $5 cap becomes a deliberate setting, raised with a per-day alert instead of a hard stop, plus a cheaper fallback when the primary model is rate limited by the provider.
2. **Rate limiting off the database.** Each intake does 3 to 4 round trips to Postgres. Move counters to an edge store (Redis or the platform firewall) and keep Postgres for the spend ledger and leads. `rate_hits` also needs a scheduled cleanup, which is not written yet.
3. **Serving reports.** Rows are small and append-only, and each server caches a report for hours, but the preview image is rendered on request: it should be cached at the CDN by report id so a viral report costs one render. Old reports need a retention rule.
4. **Email.** Send through a queue with retries and idempotency keys, not inline in the request.
5. **Bots.** A challenge (Turnstile or BotID) on the lead form; the current honeypot stops only naive bots.
6. **Observability.** Per-route latency and error rates, cap-hit counts and a funnel, none of which exist yet (see METRICS.md).
7. **Prices.** A scheduled job that checks provider pages for change, so "checked on" dates stay true without hand work.

The engine and results code would not change: they are pure, run in the browser and are the part that scales for free.
