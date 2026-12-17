# LLM Cost Optimizer (name to be decided)

A free tool for engineers and founders. Describe the LLM work you run, in English or a form, and it
prices it from official provider pages and shows what cheaper models, prompt caching, batch pricing and
routing would save. Cost and recommendations are plain, tested code; an LLM is used only to read the
English description, and the tool works with it switched off.

**Live:** https://llm-cost-optimizer-six.vercel.app

**Status (Day 3 of 6):** the form, Review and Results screens, the cost engine, and the plain-English intake
with its spend cap and rate limit work. Not built yet: saving a report by email, share links with a preview image,
and the call-to-action bands on Results. Screenshots and the demo video will be added at the end.

## Quick start

Node 22+ (built on 25).

```bash
npm ci
cp .env.example .env     # optional: only needed for AI intake and the database
npm run dev              # http://localhost:3000
npm test
```

Without any environment variables the tool runs fully: the manual form works and AI intake shows as off.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `AI_INTAKE_ENABLED` | AI intake | Set `true` to turn it on. Anything else keeps it off. |
| `LLM_API_KEY` | AI intake | Gemini key from Google AI Studio. Server only; never sent to the browser. |
| `LLM_MODEL` | AI intake | Defaults to `gemini-3.5-flash-lite`. |
| `LLM_DAILY_CAP_USD` | AI intake | Can lower the $5/day hard cap, never raise it. |
| `DATABASE_URL` | AI intake | Postgres (Neon). Holds the spend cap and rate-limit counters. Run `npm run db:migrate` once. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email (not built yet) | |
| `NEXT_PUBLIC_APP_URL` | Report links (not built yet) | |

On Gemini's free tier, Google may use what you send to improve its products.

### Deploy

Hosted on Vercel from `main`. Add the variables above in the project settings (use
`vercel env add NAME production --sensitive`), keep `AI_INTAKE_ENABLED` unset until the database is connected.

### Prototype

`poc/` holds the original Python terminal prototype. It still generates `PRICING_SOURCES.md` and
`MODEL_TIERS.md` from `data/` (`python3 poc/optimizer.py --docs`). See `TESTS.md`.

## Decisions

To be written.
