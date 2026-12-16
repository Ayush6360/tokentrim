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
