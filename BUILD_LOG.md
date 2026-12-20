# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Read the brief and picked the stack (Next.js + TypeScript + Tailwind). Set up the repo: scaffold, CI workflow (lint, typecheck, tests), first cost function (`currentCost`) with 2 tests, and a typecheck fix so `next typegen` runs before `tsc`. Created the public repo and pushed; CI passed on the first push.
**Learned:** In this Next.js version, `LayoutProps` is a generated type, so plain `tsc` fails in CI unless `next typegen` runs first. Also, LLM pricing pages are messier than I expected (unlabeled tables, contact-sales models).
**Stuck on:** The OpenAI pricing page shows two pricing tables without clear labels, so it isn't obvious which one applies. Groq's Llama models are now contact-sales, so there is no public price to use.
**Tomorrow:** Full pricing data for 6 providers, cost engine levers, a no-double-count test, and a MODEL_TIERS draft.

## Day 2 — 2026-12-17
**Hours worked:** 3-4
**Shipped today:** Price table for all 6 providers (flagship / mid / small), checked against each provider's pricing page. Cost engine with five levers: downgrade, routing to a cheaper model, prompt caching, batch, and a 20% commit discount. A savings waterfall that shows what each lever saves, plus a no-double-count test that proves the per-lever savings add up exactly to the total. MODEL_TIERS.md and PRICING_SOURCES.md.
**Learned:** Savings from different levers can't just be added up, because each lever shrinks the bill the next one works on. Computing one cost with all levers on, then crediting levers one at a time in a fixed order, avoids double counting. Also, batch and cache discounts stack on most providers but not on Groq.
**Stuck on:** Nothing blocking. The Day 1 OpenAI question is solved: the half-price table is the Batch tab. Google has moved to Gemini 4, so the Day 1 draft's Gemini models were out of date.
**Tomorrow:** Workload form (multiple lines, saved in localStorage), results page with headline numbers, per-line table, top-3 comparison and a lever chart.

## Day 3 — 2026-12-18
**Hours worked:** 3
**Shipped today:** The input form and results page. The form takes several workload lines (model, requests, tokens, plus how much of the prompt repeats, how much can wait 24h, and how many requests are simple) and is saved in the browser so it survives a refresh. Results update live: spend now vs after, monthly and yearly saving, a bar chart of savings by lever, a per-workload table explaining each change, and the 3 cheapest same-size models at other providers. Added a "what if usage grows" slider, an opt-in downgrade with a quality warning, and an opt-in commit discount. Wrote ARCHITECTURE.md.
**Learned:** Reading localStorage in useEffect causes a hydration mismatch and trips the new React lint rule; useSyncExternalStore with a server snapshot solves both. Saved data should be validated with zod on the way back in, because it can be stale or broken.
**Stuck on:** Nothing blocking. The customer conversations shaped the settings: all three people worried about quality, so downgrades are off by default and every switch says to test quality first.
**Tomorrow:** Plain-English intake: an LLM turns a description into form values, with zod validation, "inferred" badges, a timeout and fallback, and rate and spend limits.

## Day 4 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Plain-English intake. A visitor describes their usage in a sentence or two and an LLM fills in the form. Guessed values get an "inferred" badge until the user edits them. The `/api/intake` route checks input length (10 to 2,000 characters), rate limits each IP (5 a minute, 30 a day), stops at a daily spend cap, and times out after 20 seconds. Any failure shows a friendly message and leaves the manual form as it was. The model's JSON is clamped and validated with the same zod schema as the form. Gemini 3.5 Flash-Lite (free tier) is the default and Claude is an option, picked by which key is set. Wrote PROMPTS.md. Tests use a fake LLM, so they are free and cover every failure case. Then I checked the brief again and closed gaps: each line now has a task type and a quality need, models are placed in quality tiers per task from Arena leaderboard scores (MODEL_TIERS.md), the engine suggests the cheapest model that meets the tier, each line gets a one-sentence reason and a top-3 comparison, results over $1k point to Meterline and under $50 say so honestly, and AI-filled values must be reviewed before costs show.
**Learned:** Structured outputs guarantee the shape of the JSON, not sensible values, so the app still has to check ranges itself. Keeping the route logic out of the Next.js file made it easy to unit test.
**Stuck on:** I can't pay for an Anthropic key, so I added Gemini's free tier. On the free tier Google may use prompts to improve its products, so the box says text is sent to an AI model.
**Tomorrow:** Save reports in Supabase, email them with Resend, a share link without personal data, OG image, deploy on Vercel, Lighthouse. Docs: GTM, unit economics, landing copy, metrics.

## Day 5 — 2026-12-20
**Hours worked:** 4-5
**Shipped today:** Save and share. After seeing results, a visitor can leave their email (company, role and spend band are optional) to save the report. Reports and leads go into two separate Supabase tables, so the public page at `/r/<id>` can only read the numbers, never the email or company. Each shared report has its own Open Graph image with the savings figure, plus Twitter card tags. The save endpoint has its own rate limit (3 a minute, 20 a day per IP) and a hidden honeypot field for bots. The report email goes out through Brevo, with Resend as a fallback. The form's call to action follows the saving size: a Meterline call over $1k a month, a price-drop alert under $50. Deployed on Vercel with Supabase connected through Vercel's marketplace, so the database keys never left Vercel. Lighthouse mobile on the live URL: performance 99, accessibility 96, best practices 100. Wrote GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md and METRICS.md, and put the landing headline on the home page.
**Learned:** Splitting reports and leads into two tables is a simpler privacy guarantee than stripping fields before showing a report: the share page has no way to read personal data at all. Also, Resend's free plan without your own domain only delivers to the account owner, which I only found out when testing with a second address.
**Stuck on:** The email limit. I had no domain to verify in Resend, so evaluators would not have received the email. I switched to Brevo, which can send to anyone from one verified sender address on its free plan (300 a day), and kept Resend as a fallback. If sending fails, the report is still saved and the page shows the link.
**Tomorrow:** README with screenshots and a Decisions section, ARCHITECTURE update (diagram, data flow, 10,000 reports a day), TESTS.md, PROMPTS "what didn't work", RETRO, demo video, final checks and submit.

## Day 6 — 2026-12-20
**Hours worked:** 3
**Shipped today:** A second session on the same calendar day, because I'm submitting a day early instead of on Dec 21. Wrote the README (what it is, screenshots of the live site, quick start, environment variables, six decisions), rewrote ARCHITECTURE.md (system diagram, data flow, why this stack, how LLM cost is bounded, what changes at 10,000 reports a day), listed all 76 tests in TESTS.md, and added a "what didn't work" section to PROMPTS.md. Expanded CUSTOMER_CONVERSATIONS.md with initials and the quotes from my notes, and wrote RETRO.md. Added a "check your spam folder" hint after saving a report.
**Learned:** Testing the AI box with a harder description (1,000 invoices a working day, 3 calls each) showed the model can explain the right calculation and still return the wrong number (6,000 instead of 60,000) without marking it as inferred. The review step before results matters more than I thought.
**Stuck on:** Nothing blocking. The in-memory rate limits and spend cap are per server instance, so the real ceiling on cost is the free-tier Gemini key, which can't be billed. Documented in ARCHITECTURE.md.
**Tomorrow:** Submitted. Next ideas: compute request counts in code from the parts the model extracts, and side-by-side model testing on real prompts.
