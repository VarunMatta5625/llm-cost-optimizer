# Unit economics

Every number below is an assumption chosen to make the arithmetic visible, not a measurement. Real leads should replace them.

## What a converted customer is worth

- A customer moves **$5,000 a month** of LLM spend onto Meterline's committed capacity: $60,000 a year. (Qualified reports save over $1,000 a month; at the 60 to 90% the engine finds on a mismatched setup, that means a bill of roughly $1,500 to $10,000. $5,000 is near the middle.)
- Meterline keeps **10% of that spend** as its margin (the spread between committed and list price, plus a service fee): **$6,000 a year** per customer. I treat this as revenue, so ARR means this figure.
- Customers stay **2 years** on average. Lifetime value is **$12,000**.

## Funnel needed

| Step | Assumed rate | Why |
|---|---|---|
| Report to call booked | 3% | About 25% of reports show over $1,000 a month, and about 12% of those ask for a call |
| Call to paying customer | 20% | A 30-minute call against a real invoice, then a contract |
| Report to paying customer | 0.6% | 3% × 20%, so 167 reports per customer |

To reach a lifetime value to CAC ratio of 3 (CAC under $4,000), report to customer must be at least the cost per report divided by $4,000: Show HN 0.35%, model-pair pages 0.43%, direct messages 0.63%, threads 0.70%, against the 0.6% assumed.
With call to customer held at 20%, that means report to call booked of at least 1.8% for Show HN and 3.5% for threads, against the 3% assumed. Bare break-even (value equal to CAC) needs a third of these.

## Acquisition cost by channel

Cash cost is nearly zero; the cost is founder time at $50 an hour. Each GTM user produces about 1.2 reports. CAC is cost per report times 167 reports per customer.

| Channel | Time | Cost | Reports | Cost per report | CAC |
|---|---|---|---|---|---|
| Show HN | 10 h | $500 | 36 | $14 | $2,300 |
| Answering threads | 17 h | $850 | 30 | $28 | $4,700 |
| Direct messages | 6 h | $300 | 12 | $25 | $4,200 |
| Model-pair pages | 8 h | $400 | 24 | $17 | $2,800 |
| Share loop | none | about $0.003 of LLM cost per report | n/a | $0.003 | about $0.50 |

The best channel, Show HN, has a lifetime value to CAC ratio of 12,000 / 2,300, about 5. Answering threads is 12,000 / 4,700, about 2.6, and direct messages are about 2.9, both under the usual bar of 3. So lean on Show HN, the model-pair pages (about 4.3) and the share loop; use threads and direct messages to learn, not to scale. Running cost is small: about a third of a cent of model calls per report, with hosting and database on free tiers.

## What would have to be true for $1M ARR in 18 months

$1,000,000 / $6,000 = **167 customers**, so about 835 calls and about **27,900 reports** (167 per customer). That is about 1,550 reports a month, so volume is not the hard part. What has to hold:

1. **The 3% and 20% rates hold.** If call to customer is 10% instead, it takes about 55,600 reports.
2. **Average spend moved is $5,000 a month.** At $2,500, it takes 333 customers.
3. **The estimate is trusted.** A call is only booked if the saving looks real, so accuracy is the main product risk.
4. **Call capacity.** 835 calls of 30 minutes is about 418 hours, roughly one person for ten months, which is why the $1,000 gate matters.
5. **Sales cycle under 60 days**, so late signings still count.
6. **Retention.** At a 1-year life, lifetime value halves to $6,000 and every channel falls below the bar.

## What I would do first

Spend the early weeks on the 3% step. It decides everything, and the only way to learn it is to put the tool in front of people with a real bill and count the calls.
