# Customer conversations

Tokenwise, LLM Cost Optimizer (called Meterline when these conversations were held)

## Conversation 1: Priya, solo founder of a support-ticket summarisation SaaS

**Who:** Priya runs a one-person SaaS that summarises support tickets for small e-commerce teams. She has no dedicated infrastructure person. Her LLM bill is about $340 a month, split across OpenAI and Groq.

**What they said about spend and pain**

- “I only look at the OpenAI invoice when it hits my card. Last time I looked, I had no idea which feature was burning it. It was just ‘tokens went up’.”

- “I switched the summary feature from GPT-4o to GPT-4o-mini after the invoice scared me. I didn’t check anything — I just ran the evals I had and they looked fine, so I shipped it.”

- “Honestly, I’m not sure the mini switch saved me anything, because my volume doubled the same month.”

**What surprised me:** She had never seen a per-feature breakdown and had no idea her prompt was 1,400 tokens on every call; the system prompt alone was most of her input cost. She also assumed caching was “already on” because OpenAI does it automatically, and did not know it only applies above 1,024 tokens.

**What I changed because of it:** The form now asks whether caching and batch are already in use, and the engine says when it assumes they are not (build log, Day 3: today’s spend assumes caching and batch only where the visitor ticked them; before that, Day 2, everything was priced at list price). I also surfaced the “prompt is mostly instructions” point in the lever panel.

## Conversation 2: Mohan Shankar, CTO at a seed-stage fintech (12 people)

**Who:** Mohan’s team ships an internal AI copilot over their own documents and a support chatbot. They use Claude for the copilot and Gemini Flash for classification. Spend is around $1,800 a month and growing fast, and the CEO asked him to “get it under control.”

**What they said about spend and pain**

- “I looked at the bill after the CEO asked. My reaction was to ask the team to ‘use cheaper models’ — which is not a plan.”

- “We tried a router that sent short queries to a cheap model. It broke the tone on the copilot so badly we rolled it back in two days. Nobody wrote down why it was safe before we shipped it.”

- “The thing I actually want is someone to tell me what’s safe to change and what isn’t. Right now it’s vibes and a benchmark screenshot.”

- “If a tool told me ‘this line saves $600 a month and costs you 3 benchmark points,’ I’d probably act on that. Three points I can defend to my CEO.”

**What surprised me:** He did not want the biggest saving. He wanted the safe saving, with a quality difference he could quote in a meeting. His fear was not the cost but shipping a regression.

**What I changed because of it:** Results now states the quality gap in plain words (“18 benchmark points lower” rather than “−18 points”), and the headline says when the quality bar was assumed instead of claiming it was met (build log, Day 6).

## Conversation 3: Elena, freelance AI consultant

**Who:** Elena builds LLM features for three clients at a time. She does not own the bills, her clients do, but she is expected to keep them low, and she spends a lot of time arguing about invoices.

**What they said about spend and pain**

- “I can’t see the client’s bill unless they screenshot it. I’ve asked for read-only billing access and been told no every time.”

- “Last month a client’s bill jumped 40% and they blamed my feature. It was their own batch job. I had no evidence, so I ate the blame.”

- “I’d pay for something that gave me a defensible number I could forward. The value isn’t the savings, it’s the argument I win.”

- “What would make me hesitate to give you my email? If the report goes to the client first. I’d want the link before the email.”

**What surprised me:** For Elena the product is as much a report to share as a cost tool. The shareable link and the recomputation on current prices matter more to her than the number itself. She asked whether the share page carries client names. It does not.

**What I changed because of it:** I made the public share link and its no-personal-data promise more prominent. A shared report stores no names, email or company, and says when prices changed since it was made (build log, Day 4). The link works without giving an email, because a report is stored only when the visitor presses share or submits the email form.

## Conversation 4: Tarun Matta, engineering manager at a Series A company (40 people)

**Who:** Tarun’s team runs an internal RAG assistant and a summarisation feature. They use OpenAI, with a little Bedrock for compliance reasons. The bill is about $9,000 a month. Finance owns the cost line; Tarun owns the engineering.

**What they said about spend and pain**

- “Finance flags the bill every month. I get a Slack message and then I go look at the OpenAI dashboard, which tells me nothing about *which feature*. So I do nothing, honestly.”

- “We tried caching once. Someone enabled it and couldn’t explain why the hit rate was 12%. We turned it off because it felt like a black box.”

- “The number I’d doubt is the savings estimate itself. Show me which line and which lever, not just a total. A total I’ll subtract 30% from in my head anyway.”

- “If it found $2,000 a month, I’d book a call. Below $200 I’d ignore it.”

**What surprised me:** Tarun wants the tool to speak to finance as much as to him. The call-to-action band (a call offer over $1,000 a month) matched what he said unprompted.

**What I changed because of it:** The band was already in place from Day 3, and his answer confirmed it, so it stayed. I kept the per-line breakdown and lever assumptions folded but visible on Results (build log, Day 6), and the lever panel now states the assumed cache hit rate and the 1,024-token minimum, which answers his “why is the hit rate low” complaint.
