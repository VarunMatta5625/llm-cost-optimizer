# Metrics

This is a tool a person uses a few times a year, when a bill hurts or prices move. Daily active users would say nothing, so the measures follow one report from first visit to a conversation.

## North Star

**Qualified reports per week:** completed reports that show more than $1,000 a month in savings.

Why this one:
- It is the only report that can turn into revenue, because that is the band where Meterline offers a call.
- It multiplies the things I control: traffic, whether people finish, and whether the workload is big enough to matter. A cheap tool that mostly gets tiny workloads would look healthy on total reports and still make no money.
- It is hard to game with volume. A report with no real saving does not count.

## Three input metrics

1. **Completion rate:** visitors who reach Results divided by visitors who press Estimate or start the form. This is where the AI intake, the review step and the inferred values either work or lose people. Week-1 target: 35%.
2. **Share of qualified reports:** reports over $1,000 divided by all completed reports. It measures whether the audience is right. Target: about 25%.
3. **Offer conversion:** call requests divided by qualified reports. It measures whether the result is believed and the offer is worth taking. Target: about 12%, which the unit economics turns into 3% of all reports.

A fourth I would watch but not steer by: **reports opened from a shared link that start their own report**, which tells me if the growth loop works at all.

## What I would instrument first

Today only the `leads` and `reports` tables hold anything about visitors, so I can see who asked for something and which reports were shared, but not who left. First, five anonymous counters, with no text and no email, in Postgres: `intake_started`, `review_opened`, `results_viewed`, `offer_submitted`, `share_opened`. Each is a row with a day and a count. That gives the whole funnel above, costs almost nothing, and keeps the privacy promise on the site. I would add the qualified flag and the savings band to `results_viewed`, so the North Star is one query.

## What number would change my direction

- **Completion under 25% after 200 visitors:** the product, not the audience, is the problem. Stop promotion and fix the first screen and the intake.
- **Under 10% of completed reports over $1,000 after 300 reports:** the people I reach have small bills. Change the channel toward teams with larger spend, or accept this as a price-alert list and build that instead.
- **Under 1% of qualified reports asking for a call after 300 qualified reports:** the result is not trusted or the offer is wrong. Talk to the people who did not ask before building anything else.
- **Under 0.1 new reports per shared report after 50 shares:** the growth loop is not working; drop it from the plan and rely on the content channels.
