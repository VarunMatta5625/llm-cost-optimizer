# Tests

59 automated tests in the web app (TypeScript, Vitest), plus 23 in the Python prototype.
This file is generated from `vitest list`, so every test is named exactly as it appears in the run.

## How to run

```bash
npm ci
npm test                      # 54 run, 5 database tests skip
npm run lint && npm run typecheck   # what CI also runs
```

The 5 database tests need a Postgres database. To run them, set `DATABASE_URL` (see `.env.example`),
run `npm run db:migrate` once, then `node --env-file=.env node_modules/vitest/vitest.mjs run`.
They clean up the rows they create. CI has no database, so it skips them.

## What the brief asks for

| Requirement | Where |
|---|---|
| 8+ tests in total | 59 in the web app |
| 5+ on the cost engine, including one proving levers are not double-counted | `src/lib/engine/engine.test.ts` (16), see "levers > never double-counts" |
| 2+ on validating LLM output | `src/lib/intake/parse.test.ts` (9) and `run.test.ts` (12) |

## By file


### Cost engine
`src/lib/engine/engine.test.ts` — 16 tests. Pricing, caching, batch, routing, quality bars, committed capacity, and that levers are never double-counted. Includes the brief's "levers must not double-count" proof.

- cost engine > prices a request at list price
- cost engine > caching uses cache read and write prices
- cost engine > does not cache below the minimum prefix or traffic
- cost engine > batches only the delayable share
- cost engine > does not stack Groq batch with caching
- cost engine > uses long-context rates above the threshold
- levers > never double-counts: levers sum to the saving and none is negative
- levers > prices today's bill with only the levers already in use
- levers > keeps levers non-negative and summing to the saving whatever is ticked
- levers > applies the committed discount to what is left, outside the totals
- quality bars > keeps frontier lines on frontier models and never routes them
- quality bars > admits when the current model is below the bar
- quality bars > reports zero savings when already on the cheapest eligible setup
- quality bars > never recommends, routes to or lists an unscored model
- line validation > rejects values outside bounds, unknown models and wrong types
- parity with the Python prototype > matches the prototype on the demo workload

### LLM output validation
`src/lib/intake/parse.test.ts` — 9 tests. Rejects unusable model output and checks every value against the visitor's own words (false ×30, unmarked guesses, quality default).

- rejecting unusable model output > rejects text that is not JSON
- rejecting unusable model output > rejects the wrong shape, an empty list, and too many lines
- rejecting unusable model output > rejects values the engine could not price
- rejecting unusable model output > ignores extra fields instead of trusting them
- checking the answer against the visitor's own words > does not multiply a nightly job's count by 30
- checking the answer against the visitor's own words > keeps a count the visitor gave per day, and treats it as stated
- checking the answer against the visitor's own words > marks every value the visitor did not state, even when the model forgot to
- checking the answer against the visitor's own words > does not mark a share the visitor stated as a percentage
- checking the answer against the visitor's own words > uses good enough unless the visitor asked for something else

### LLM intake: failure paths and cost bound
`src/lib/intake/run.test.ts` — 12 tests. Every way intake can fail falls back to the form with a clear message, and the paid call is never made when a guard refuses. Uses fakes for the network and database.

- intake falls back instead of failing > returns checked lines and refunds the unused part of the reservation
- intake falls back instead of failing > is off unless switched on, and needs a key
- intake falls back instead of failing > rejects an over-long description before touching the database or the API
- intake falls back instead of failing > stops a visitor over the per-IP limit without calling the API
- intake falls back instead of failing > stops at the daily spend cap without calling the API
- intake falls back instead of failing > fails closed when the database is down
- intake falls back instead of failing > falls back on a provider error and gives the reservation back
- intake falls back instead of failing > falls back on a timeout and keeps the reservation, since it may still be billed
- intake falls back instead of failing > falls back when the model returns invalid data
- intake falls back instead of failing > tells the visitor when their text describes no workload
- intake falls back instead of failing > never lets an env var raise the cap above the hard limit
- cost bound > prices the worst case of one call well under a cent

### Abuse guards (needs a database)
`src/lib/abuse.test.ts` — 7 tests. Daily spend cap and per-IP rate limit under concurrent requests. The 5 database tests skip unless DATABASE_URL is set, so CI skips them.

- helpers > stores money as whole micro-dollars
- helpers > keys a visitor by a hash, never the raw address
- abuse guards against the database > never lets concurrent reservations overshoot the daily cap
- abuse guards against the database > refuses a single reservation larger than the whole cap
- abuse guards against the database > frees budget when a reservation is refunded
- abuse guards against the database > allows only `limit` hits per window, even when sent together
- abuse guards against the database > starts a fresh count in the next window and keeps visitors apart

### Form and saved state
`src/lib/workload.test.ts` — 6 tests. Model matching, per-field validation, and rejecting corrupt saved state.

- model matching > matches by label, name or id, ignoring case and punctuation
- model matching > suggests the closest names for a typo
- draft validation > turns text fields into a typed line
- draft validation > reports each bad field instead of stopping at the first
- draft validation > rejects fractions, text and huge numbers where a whole count is needed
- saved state > is rejected when it does not match the schema

### Results page data
`src/lib/results-model.test.ts` — 9 tests. Waterfall arithmetic, per-line explanations and chart data, so the numbers on screen come from tested code.

- formatting > shows whole dollars, and cents only under $10
- formatting > rounds an axis up to 1, 2 or 5 times a power of ten
- waterfall > steps add up from today to the optimised total
- waterfall > selection of all lines equals the report totals
- line explanations > says what routing would have saved when a model switch won
- line explanations > explains that frontier lines are never routed
- chart data > never plots or lists an unscored model
- chart data > marks the picked model in the top options
- why text > names the bar and the model that clears it, from the catalog

## Python prototype (23 tests)

`poc/test_optimizer.py` tests the original terminal prototype, which the TypeScript engine was ported
from. One TypeScript test (`parity with the Python prototype`) checks both give the same numbers on the demo workload.
The prototype still generates `PRICING_SOURCES.md` and `MODEL_TIERS.md` from `data/`.

```bash
python3 -m unittest discover -s poc -v
```

## Not covered by automated tests

The React screens (Describe, Review, Results, the slide control) are checked by hand in a browser and by
Lighthouse; there are no component or end-to-end tests yet. The email and share-page tests will be added
with those features.

