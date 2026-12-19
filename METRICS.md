# Metrics

People use a cost calculator a few times a year: when the bill jumps, or before a launch. So the metrics count
useful reports and qualified leads, not daily visits.

## North Star: qualified reports saved per week

**A qualified report** shows over $1,000 a month of potential savings, and the person behind it left their email.

Why this one:

- It only goes up when the tool is **useful** (they got a real result), **trusted** (they were willing to leave
  an email after seeing it) and **valuable to Meterline** (the workload is big enough to sell to).
- Completed reports alone can be inflated by hobbyists with $20 bills. Calls booked are too rare in the first
  months to steer by week to week.

## Three input metrics

1. **Report completion rate:** visitors who see a result ÷ visitors. This shows whether the input is easy enough.
   The plain-English box exists to raise it. Target: 30%.
2. **Qualified share:** reports with over $1k a month of savings ÷ completed reports. This measures whether
   distribution reaches teams that spend enough. Target: 10%.
3. **Email capture on qualified reports:** emails ÷ qualified reports. This measures trust in the numbers and how
   strong the call-to-action is. Target: 25%.

Qualified reports saved = visitors × (1) × (2) × (3). Each input has a clear owner: (1) is product, (2) is
distribution, (3) is trust and copy.

## What I'd instrument first

The funnel, as events with no personal data:

1. `page_view` (with referrer: HN, X, Reddit, share link)
2. `intake_submitted` and its result (success or fallback reason code, which the API already returns)
3. `report_shown`, with the saving size band (under $50, $50 to $1k, over $1k)
4. `save_submitted`, with the intent (save, call, price alert)
5. `share_link_opened`, to measure the share loop

These five answer the most important early questions: where people drop off, whether the AI intake helps or hurts,
and whether share links bring new visitors. Intake failures by reason code also show whether the Gemini free tier is
running into its limits.

## What would make me change direction

- **Qualified share under 5% after 1,000 completed reports.** The audience is too small-spend for Meterline. I would
  stop posting in hobbyist places and go after larger teams directly, for example through the gateway channel or
  outreach to companies hiring "AI engineers".
- **Completion rate under 15%.** People bounce before seeing a result. I would make plain-English the default and
  show an example report before asking for any input.
- **Email capture under 10% on qualified reports.** People don't trust the numbers enough to act. I would add more
  proof to the results (side-by-side quality notes, links to sources) before changing the call-to-action.
