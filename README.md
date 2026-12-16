# LLM Cost Optimizer (name to be decided)

A free tool that shows engineers and founders what their LLM API workload costs today and how
much cheaper models, prompt caching and batch pricing would save.

**Status:** terminal proof of concept. The web app, deployment, screenshots and demo video are
not built yet.

## Quick start

Python 3.13, no dependencies.

```bash
python3 poc/optimizer.py --demo   # sample workload
python3 poc/optimizer.py          # your own workload
python3 -m unittest discover -s poc -v
```

The plain-English intake is optional. To turn it on, copy `.env.example` to `.env`, set
`AI_INTAKE_ENABLED=true` and put a Gemini API key in `LLM_API_KEY`. Without it you get the form.
On Gemini's free tier, Google may use what you send to improve its products.

## Decisions

To be written.
