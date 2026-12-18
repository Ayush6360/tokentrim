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
