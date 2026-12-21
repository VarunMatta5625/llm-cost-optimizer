# Unit economics

Every number below is an assumption I chose to make the arithmetic visible, not a measurement. The interviews and the first real leads should replace them.

## What a converted customer is worth

- A customer moves **$5,000 a month** of LLM spend onto Meterline's committed capacity: $60,000 a year. (Qualified reports show more than $1,000 a month of savings, which, at the 60 to 90% savings the engine finds on a mismatched setup, means a bill of roughly $1,500 to $10,000. $5,000 sits near the middle of that range, not at the top.)
- Meterline keeps **10% of that spend** as its margin (the spread between committed and list price, plus a service fee): **$6,000 a year** per customer. I treat this as revenue, so ARR means this figure.
- Customers stay **2 years** on average. Lifetime value is **$12,000**.

## Funnel needed

| Step | Assumed rate | Why |
|---|---|---|
| Report to call booked | 3% | About 25% of reports show over $1,000 a month, and about 12% of those ask for a call |
| Call to paying customer | 20% | A 30-minute call against a real invoice, then a contract |
| Report to paying customer | 0.6% | 3% × 20%, so 167 reports per customer |

## Acquisition cost by channel

Cash cost is nearly zero; the cost is founder time, valued at $50 an hour. Users from the GTM plan produce about 1.2 reports each. CAC is the cost per report times the 167 reports needed per customer.

| Channel | Time | Cost | Reports | Cost per report | CAC |
|---|---|---|---|---|---|
| Show HN | 10 h | $500 | 36 | $14 | $2,300 |
| Answering threads | 17 h | $850 | 30 | $28 | $4,700 |
| Direct messages | 6 h | $300 | 12 | $25 | $4,200 |
| Model-pair pages | 8 h | $400 | 24 | $17 | $2,800 |
| Share loop | none | about $0.003 of LLM cost per report | n/a | $0.003 | about $0.50 |

The best channel, Show HN, has a lifetime value to CAC ratio of 12,000 / 2,300, about 5. Answering threads is 12,000 / 4,700, about 2.6, and direct messages are about 2.9, both under the usual bar of 3. So the plan should lean on Show HN, the model-pair pages (about 4.3) and the share loop, and treat threads and direct messages as a way to learn rather than to scale. The tool's own running cost is small: a report costs about a third of a cent in model calls, and hosting and the database are on free tiers.

## What would have to be true for $1M ARR in 18 months

$1,000,000 / $6,000 = **167 customers**, so about 835 calls and about **27,900 reports** (167 per customer). That is about 1,550 reports a month on average, so volume is not the hard part. What has to hold:

1. **The 3% and 20% rates hold.** If call to customer is 10% instead, it takes about 55,600 reports.
2. **Average spend moved is $5,000 a month.** At $2,500, it takes 333 customers.
3. **The estimate is trusted.** A call is only booked if the saving looks real, so accuracy (one general benchmark, list prices from official pages) is the main product risk.
4. **Call capacity.** 835 calls of 30 minutes is about 418 hours, roughly one person for ten months at the pace I assumed, which is why the over $1,000 gate matters.
5. **Sales cycle under 60 days**, so customers signed late still count in the 18 months.
6. **Retention.** At a 1-year average life, lifetime value halves to $6,000 and every channel falls below the bar.

## What I would do first

Spend the early weeks on the 3% step. It decides everything, and the only way to learn it is to put the tool in front of people with a real bill and count who asks for a call.
