# User interviews

The same three conversations as [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md), kept under this name too because the submission form refers to it.

Three short conversations (10-15 minutes each) with people who pay for LLM APIs. People are named by initials.
The conversations were in a mix of Hindi and English. The quotes below are translated to English and
**reconstructed from my notes**, so they are close to what was said but not word-for-word recordings.

## 1. A.K., freelance developer

**Company stage:** solo freelancer, building for clients.
**Uses:** OpenAI APIs, mainly for chatbots and document summarisation in client projects.
**Monthly LLM spend:** about $20-30, depending on how many client projects are running.

**What they said (reconstructed from notes, translated):**

> "At first I used the same model for everything because it was easier. Later I started using smaller models for simple tasks."

> "My API spend isn't that much right now, but when several client projects are running at once, it goes up."

> "Saving money is fine, but if a cheaper model starts giving wrong answers, the client will blame me. There should be some indication of quality too."

A.K. works alone and makes every technical decision, so a cost tool has to be quick and trustworthy on its own.
They had already found one lever by themselves (smaller models for simple tasks), but only by trial and error.

**Most surprising:** even at $20-30 a month, the bigger worry was quality, not price. Losing a client over bad
answers costs more than the whole API bill.

**What it changed:** cheaper models are never shown without a quality signal. Every suggestion carries its quality
tier and the benchmark score difference, the user picks the quality they need first, and every switch says to
test on your own prompts before shipping.

## 2. S.R., startup co-founder

**Company stage:** startup with a live product and a growing user base.
**Uses:** Claude and OpenAI, for customer support and personalised responses.
**Monthly LLM spend:** about $150-200, and rising as users grow.

**What they said (reconstructed from notes, translated):**

> "Honestly, at the start we didn't pay much attention to API cost. The product just had to work. Now users are growing, so the cost is growing too."

> "We've made prompts shorter and tried cheaper models, but we haven't explored caching or batch processing yet."

> "If it shows the calculation based on actual API pricing, that's useful. And I also want to see what the bill will be if our users double tomorrow."

S.R. decides on this together with their co-founder. They had tried the obvious fixes (shorter prompts, cheaper
models), but not the levers that need no model change at all.

**Most surprising:** they hadn't tried caching or batch, the two levers that save money without touching quality.

**What it changed:** caching and batch are shown as separate levers in the savings chart and in each line's
changes; every price comes from the provider's pricing page with the date checked (PRICING_SOURCES.md); and a
"what if usage grows" slider shows the bill from half to 5x today's volume.

## 3. R.S., software engineer on a small product team

**Company stage:** small product team inside a company; an engineering lead approves model changes.
**Uses:** Gemini and OpenAI, for document extraction, classification and an internal RAG app.
**Monthly LLM spend:** about $400-500 across the team.

**What they said (reconstructed from notes, translated):**

> "We already use smaller models for simple tasks. The problem is we don't know whether a cheaper model will work properly for every use case."

> "Just showing that this model is cheaper is not enough. Show the benchmark and the calculation too, only then can I trust the recommendation."

> "An option to compare two models on the same prompt would be really useful. Anyway, before changing a model we have to get approval from the team lead."

R.S. is the most advanced of the three: routing simple work to small models is already done. What they are
missing is evidence they can show someone else.

**Most surprising:** the person who feels the cost is not the person who approves the change; the lead decides.

**What it changed:** quality tiers come from public leaderboard scores with links (MODEL_TIERS.md); each line shows
the top 3 options with price, tier and trade-off; the savings breakdown shows every lever; and saved reports get a
share link the engineer can send to their lead. Side-by-side testing of two models on the same prompt is the next
version: it needs live API calls with tight cost limits.
