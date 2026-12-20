# TokenTrim — Retrospective

## 1. The hardest bug I hit, and how I found it

Honestly, the pricing and calculation part was more complicated than I initially expected.

Every provider has a slightly different pricing structure. Some charge separately for cache reads and writes, some offer batch discounts, and some don't allow caching and batch discounts to be combined.

While checking OpenAI pricing, I got confused because there were two tables and one showed prices at almost half the regular rate. Claude helped me investigate this, and I understood that the second table was for batch processing.

Implementing multiple cost-saving methods without double-counting the savings was another challenge.

For example, if switching a model reduces a $100 bill to $60, a further 50% batch discount should be calculated on the $60, not the original $100.

To handle this, the engine applies the optimization methods in a fixed order. Automated tests check that the total savings match the difference between the original and optimized costs.

Another unexpected issue came during deployment. I was using Resend for emails, but without a verified domain, its free plan only delivered emails to my own registered address. This would have created a problem for anyone evaluating the website.

Since I didn't want to spend money on a domain just for this project, I switched to Brevo and kept Resend as a fallback.

These issues taught me that building a working feature and making it reliable for actual users are two different things.

## 2. A decision I reversed during the week, and what changed my mind

Initially, I was more focused on comparing prices and showing maximum possible savings. Later, I understood that developers also care about reliability, model quality and whether changing a model is actually worth the effort.

The customer conversations helped me understand that people don't necessarily want the cheapest model. They want something cheaper that can still handle their workload properly.

I wanted users to understand where their savings were coming from rather than just displaying an attractive percentage. I also wanted model recommendations to consider quality because moving everything to the cheapest model is not necessarily a good decision.

Another decision was using Gemini's free tier for the live AI input feature. Initially, Claude was the intended provider, but I didn't have a paid Anthropic API key. I wanted the deployed website to remain functional without spending money.

Switching from Claude to Gemini for the live intake feature was important because I didn't want the evaluators to open the website and find that one of its main features wasn't working. I realized that choosing a practical solution within my budget was more important than sticking to my original technology choice.

## 3. How the intake prompt evolved: one input that broke it, and how I handled it

During live testing of TokenTrim, a few more complicated descriptions were tested to check whether the AI could correctly understand the workload.

One of the actual inputs tested was:

> "We use GPT-6.2 Sol to classify 1000 invoices once per working day, Monday to Friday, but only for 4 weeks each month. Every invoice requires exactly 3 separate API calls, not one. Each API call has 300 input tokens and 50 output tokens."

The expected monthly request count was:

1000 × 5 × 4 × 3 = 60,000 requests.

However, the AI returned 6,000 requests per month. It correctly identified the model, task type, input tokens and output tokens, but the monthly request count was wrong.

What surprised me was that the AI's explanation mentioned the correct calculation method, including 20 working days and three calls per invoice, but the actual value was still incorrect. It wasn't even marked as inferred.

This showed me that getting a valid JSON response doesn't guarantee that the information inside it is correct.

That is why the application requires users to review the AI-filled workload before calculating their savings. Inferred values are highlighted, and users can manually correct any field.

I also used Zod validation to handle invalid values, along with timeouts and a manual form fallback when the AI fails.

If I improve this feature further, I would add normal mathematical validation for request count conversions and ask follow-up questions when a description is complicated.

The main lesson here is that AI is useful for understanding language, but it should not be blindly trusted with numerical calculations.

## 4. How I used AI coding tools

Claude helped me quite a lot throughout this project, and I don't want to claim that I wrote every single line of code without assistance.

It helped me understand the technical requirements, structure the project, implement features, debug errors and write automated tests.

Two specific areas where Claude was particularly helpful were checking the provider pricing and implementing the batch processing lever. Understanding how batch discounts interact with caching and other optimization methods was something I needed assistance with.

However, I was responsible for deciding what the product should offer and which trade-offs made sense.

I chose to keep the actual calculation engine separate from the AI so that the numbers could be checked and tested.

I also prioritized keeping the interface understandable, making reports shareable and ensuring that personal information was not exposed through public report links.

For me, Claude was a development assistant. It helped me implement things faster, but I still needed to understand the features, review the results and decide what should be included in the final product.

There was a point where Claude suggested using Resend for sending reports without considering that the free setup without a verified domain could only send emails to the registered owner. When I asked how the evaluators would receive their reports, we identified the limitation and switched to Brevo. This taught me that even if Claude suggests a technically correct solution, I still need to check whether it works for my actual use case.

## 5. Self-rating

These are my honest ratings for this week, based on how the project actually went.

- **Discipline — 8/10:** I followed a daily development plan, maintained a build log and completed most of the requirements within the given time, although I could have tested the integrations earlier.
- **Code quality — 8/10:** I focused on modular code, proper validation and automated testing, but there is still room to improve some edge cases.
- **Design sense — 7/10:** I tried to keep the website clean, responsive and easy to understand, but I think the interface could be improved further with actual user feedback.
- **Problem-solving — 9/10:** I was able to find alternatives when I faced problems with API pricing, paid API keys and email delivery without increasing my budget.
- **Product thinking — 8/10:** I focused on what would actually be useful for developers instead of just completing the technical requirements, but I still need to validate the product with more potential customers.

## What I would do differently

I would also improve the AI input feature by making it more interactive. Rather than guessing important information immediately, the AI could ask questions whenever something is unclear.

For example, if someone says their chatbot handles 500 conversations daily, the tool could ask how many API calls normally happen in one conversation. This would help avoid inaccurate cost estimates.

Another feature I would like to add is testing two different models on the same set of prompts. Currently, the quality recommendations are based on public benchmark scores, but those scores cannot guarantee that a model will perform equally well on every company's workload.

Finally, I would start testing deployment and third-party integrations earlier instead of leaving them towards the end.

This project taught me that building a product is not just about completing the technical requirements. It is also about understanding the users, making practical decisions and being honest about what the product can and cannot do.
