# Go-to-market

## Target user

**The founding engineer or CTO at a seed to Series A startup (5 to 40 people) whose product runs on LLM APIs and
spends $2k to $20k a month on them.** They picked a model at launch and never went back. They own the code,
so they can act on a report the same day. The smaller spenders I interviewed ($20 to $200 a month) will use the
tool and spread it, but they are not Meterline customers.

## The moment they need it

Something just made the bill visible:

- The invoice doubled with usage, and the CEO asked why.
- A provider sent a spend alert email.
- They are about to launch something that multiplies volume (an agent, a bulk document job).

What they type into Google or ask ChatGPT: "reduce OpenAI API cost", "Claude vs GPT price per token",
"prompt caching savings", "is Batch API worth it", "cheaper model than GPT for classification".

## Where they spend time

- **Hacker News**, especially Show HN and threads about model launches and pricing changes.
- **X**: the AI-engineering crowd that reacts to every new model and price cut.
- **Reddit**: r/OpenAI, r/ClaudeAI, r/LocalLLaMA (cost-conscious builders), r/SaaS.
- **Discord**: the official OpenAI, Anthropic and Google AI developer servers, and the Latent Space community.
- **Newsletters**: Latent Space, TLDR AI, Ben's Bites.
- **Indie Hackers** and the OpenAI Developer Community forum, where "my bill is too high" threads come up.

## First 100 users in 30 days, no paid budget

1. **Day 1 to 3: seed with real reports.** Run the tool on 10 public example workloads ("support bot on GPT-6.2
   Sol", "nightly summaries on Sonnet"). Each one gets its own share link and preview image, ready to post.
2. **Week 1: Show HN.** "Show HN: I built a free calculator for what your LLM bill should cost." In the first
   comment, explain the lever order and quality tiers; HN rewards showing the math. Target: 40 users.
3. **Week 1 to 2: answer, don't announce.** Search Reddit, the OpenAI forum and X for people complaining about API
   cost in the last 30 days. Reply with a share link of a report built from *their* numbers. About 30 replies at
   a 1-in-3 click rate gives about 10 users, and these are high-intent.
4. **Week 2: one data post.** "We ran 50 workloads through TokenTrim: 70% were on a model one tier too high for the
   task." Post it to r/OpenAI and r/ClaudeAI and pitch it to TLDR AI as a link. Target: 30 users.
5. **Week 3 to 4: ride price changes.** Providers change prices often. Within a day of each change, post "here is
   what the new price does to a typical workload" with a share link. Target: 20 users.

One interviewee's lead approves model changes, not the engineer who feels the cost. The share link is built for
that hand-off.

## A channel only Meterline can use

**Meterline's routing gateway already sees real traffic.** Every free or trial gateway user gets a monthly
TokenTrim report built from their *actual* request logs, with no form to fill in. Nobody else has that data. The
reports with over $1k a month of savings go straight to Meterline's sales team.

## What good week-1 numbers look like (targets, not results)

| Step | Week 1 target |
|---|---|
| Visitors | 800 |
| Completed reports (results shown) | 250 (about 30% of visitors) |
| Reports with over $1k a month to save | 25 (10%) |
| Emails left | 40 |
| Calls booked with Meterline | 3 |

If fewer than 5% of reports show over $1k a month of savings, the traffic is too small-spend and the channels
need to shift toward larger teams.
