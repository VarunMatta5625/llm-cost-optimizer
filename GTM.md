# Go to market

Everything here is a hypothesis. The four customer conversations (CUSTOMER_CONVERSATIONS.md) shaped the product, but four people are too few to confirm this plan.

## Target user

A founding engineer or head of engineering at a seed to Series A startup of 5 to 40 people. Their product calls an LLM API in production, the provider bill is $2,000 to $30,000 a month, and they pick the models themselves. No finance team reviews the bill, so nobody else is looking for savings.

## The moment they need it

- A monthly invoice jumped by half or more after a launch or a large new customer.
- Free credits are running out and the next invoice will be real money.
- An investor or co-founder asks what the gross margin on the AI feature is.
- A new cheaper model ships and they wonder whether it is good enough.

They search for: "reduce OpenAI API cost", "GPT vs Claude price per million tokens", "prompt caching savings", "OpenAI batch API discount", "LLM cost calculator".

## Where they spend time

Hacker News (Show HN and "Ask HN" threads about API bills), r/OpenAI, r/ClaudeAI and r/ChatGPTCoding, X (AI engineering accounts and lists), the Latent Space and AI Engineer communities, Indie Hackers, and newsletters such as TLDR AI and Latent Space. I have not verified which of these my target user reads; the conversations did not rank them.

## First 100 users in 30 days, no paid budget

| Channel | Action | Users |
|---|---|---|
| Show HN, week 1 | One honest post: "paste your LLM workload, see what a cheaper setup costs". Reply to every comment with a number | 30 |
| Answering cost threads | 5 threads a day for 20 days (Reddit, HN, X) where someone states a bill. Run their numbers, reply with the result and a report link, no bare link-drop | 25 |
| Direct messages | 40 messages to founders who posted publicly about LLM costs, offering to run their numbers | 10 |
| Model-pair pages | 40 static pages generated from `pricing.json` ("GPT-6.2 Sol vs GPT-6 Luna: cost for 1M requests"), each ending in the tool | 20 |
| Share loop | Each report has a public link and a preview image showing the saving; people post them | 15 |

## A channel only Meterline could use

Meterline, the company behind Tokenwise, buys committed capacity, so it sees provider price changes and contract terms before the public does. It can publish a monthly "what changed in LLM prices and what it does to a $10,000 bill" built from that, sent to the price-drop list this tool collects. Competitors with only a public calculator cannot write it, and the list grows by itself with every report.

## What good week-1 numbers look like

- 500 visitors.
- 175 completed reports (35% of visitors get to Results).
- 45 reports showing more than $1,000 a month in savings (about 25%).
- 15 email signups, and 5 call requests (about 12% of the 45).
- At least one report opened by someone who is not the sender.

Under 100 completed reports in week 1 means the problem is the first screen, not the audience. If reports are completed but almost none show over $1,000, the audience is too small, not the tool.
