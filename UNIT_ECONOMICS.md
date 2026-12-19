# Unit economics

Rough numbers, with every assumption stated. Change an assumption and the rest of the math follows.

## What a customer is worth to Meterline

**Assumptions**

- A typical customer from this tool spends **$4,000 a month at list price**, inside the GTM.md target range.
- Meterline sells committed capacity at **20% off list** (the brief's figure), so the customer pays
  $4,000 × 0.8 = **$3,200 a month, or $38,400 a year**. That is the contract size.
- Meterline buys capacity in bulk at about 32% off list, so its **gross margin is 15%** of what the customer pays.
  My assumption: resold compute has thin margins.
- Customers stay **2 years** on average.

**Value of one customer**

- Gross profit a year: $38,400 × 15% = **$5,760**
- Lifetime gross profit (2 years): **$11,520**

## Acquisition cost per channel

There is no ad budget, so the cost is people's time. I value founder or marketer time at **$50 an hour**, and a
sales call (prep, the call, follow-up) at **$150**.

The funnel from GTM.md, used for every channel: **10%** of completed reports show over $1k a month of savings and
get the call offer; **15%** of those book a call; **20%** of calls close. So **0.3%** of completed reports become a
paying customer, which means **333 reports per customer**, plus 5 calls ($750) per customer.

| Channel | Time spent | Reports it brings | Cost per report | CAC (333 reports + 5 calls) |
|---|---|---|---|---|
| Show HN and the launch posts | 15 h ($750) | 400 | $1.88 | $625 + $750 = **$1,375** |
| Replying to cost complaints | 20 h ($1,000) | 150 | $6.67 | $2,220 + $750 = **$2,970** |
| Data post and newsletters | 10 h ($500) | 300 | $1.67 | $555 + $750 = **$1,305** |
| Price-change posts | 2 h per change ($100) | 60 | $1.67 | $555 + $750 = **$1,305** |
| Meterline gateway reports | Built once; then ~$0 | ~all gateway trial users | ~$0 | ~$0 + $750 = **~$750** |

Replies cost the most per report but may convert better than 0.3%. That is the first thing to measure.

**Payback:** at a blended CAC of about $1,500 and $480 gross profit a month ($5,760 / 12), one customer pays back
in about **3 months**, and returns about **7.7x** their CAC over 2 years.

## Conversion rates needed to be profitable

A customer is worth $11,520 of gross profit. The channel is profitable while CAC stays under that.

The sales calls cost $150 each, so call-to-close can be as low as **1.3%** before calls alone eat the margin
($150 / $11,520). With the report side costing about $1.80 per report, the full funnel (report → call → customer)
needs to be at least about **0.017%** (1 customer per 6,000 reports) to break even.

The plan assumes 0.3%, about 18 times break-even. The real risk is not conversion but whether enough visitors are
big spenders.

## What has to be true for $1M ARR in 18 months

$1M ARR ÷ $38,400 per customer = **27 customers** by month 18.

At 0.3% report-to-customer, that takes about **9,000 completed reports** in 18 months, or **500 a month**. At a 30%
completion rate, that is about **1,700 visitors a month**: realistic for a free tool with a share loop.

For this to be true:

1. **10% of reports show over $1k a month of savings.** If the tool mostly attracts hobbyists, this fails first.
2. **20% call-to-close.** Plausible: they come in warm, and the report already made the argument.
3. **Customers stay 2 years.** At 1 year a customer is worth half; it still pays back, but $1M ARR needs more customers.
4. **The gateway channel works.** If 30% of the 27 customers come through it, blended CAC drops to about $1,300.

If the average customer spends $10k a month instead of $4k, only 11 customers are needed. A few large accounts
matter more than many small ones, which is why only the "over $1k" callout points to Meterline.
