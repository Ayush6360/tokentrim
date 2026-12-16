# Customer conversations

Three short conversations (10-15 minutes each) with people who pay for LLM APIs.
Names are left out; each person is described by their role.

## 1. Freelance developer
**Uses:** OpenAI, for chatbots and document summarization in client projects.
**Spend:** about $20-30 a month, depending on how many projects are active.

- Started with one model for everything because it was easier.
- Later moved simple tasks to smaller models, which cut costs.
- Would try a cost calculator, **especially if it showed how much quality might drop** when switching models. Saving money is good, but clients complaining about wrong answers is worse.
- Works alone, so makes all technical decisions.

**Surprised me:** even at $20-30 a month, the worry is quality, not price.

## 2. Startup co-founder
**Uses:** Claude and OpenAI, for customer support and personalized responses.
**Spend:** about $150-200 a month, and growing as they add users.

- Did not pay much attention to API cost at first; the focus was getting the product working.
- Has tried shorter prompts and cheaper models, but **has not looked at caching or batch** yet.
- A calculator would help if it **used real provider prices and explained how it got the savings**.
- Wants to see **what the bill looks like if the user base doubles**.
- Decides with the co-founder.

**Surprised me:** they hadn't tried the two levers (caching, batch) that need no model change at all.

## 3. Engineer on a small product team
**Uses:** Gemini and OpenAI, for document extraction, classification and an internal RAG app.
**Spend:** about $400-500 a month across the team.

- Already routes simpler requests to smaller models.
- The hard part is knowing **whether a cheaper model can handle their specific workload reliably**.
- Would not trust a calculator that just recommends the cheapest model. Wants **benchmark references, transparent math, and a breakdown of where the savings come from**.
- Would like to **compare two models on the same prompt**.
- The engineering lead approves model changes after internal evals.

**Surprised me:** the buyer (engineering lead) is not the person feeling the cost day to day.

## What this changes in the product

| Heard | Product response |
|---|---|
| "Show me the quality I might lose" (1, 3) | Label each downgrade with its tier jump (e.g. flagship → small) and a short quality caveat; never present the cheapest model as automatically best. |
| "Use real prices and explain the math" (2, 3) | Show the source link and checked date for every price, and the per-lever savings waterfall (already built and tested to never double count). |
| "Hasn't tried caching or batch" (2) | Show caching and batch as separate, no-model-change levers, ahead of model switches. |
| "What if our users double?" (2) | Add a growth slider (e.g. 1x-3x volume) on the results page. |
| "Compare two models on the same prompt" (3) | Out of scope for the take-home (needs live API calls); note it as a next step. A side-by-side cost comparison of two models is in scope. |
| Decision made by a lead after evals (3) | Make the report shareable (Day 5 share URL) so the person feeling the cost can send it to the approver. |
