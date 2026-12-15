# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Read the brief and picked the stack (Next.js + TypeScript + Tailwind). Set up the repo: scaffold, CI workflow (lint, typecheck, tests), first cost function (`currentCost`) with 2 tests, and a typecheck fix so `next typegen` runs before `tsc`. Created the public repo and pushed; CI passed on the first push.
**Learned:** In this Next.js version, `LayoutProps` is a generated type, so plain `tsc` fails in CI unless `next typegen` runs first. Also, LLM pricing pages are messier than I expected (unlabeled tables, contact-sales models).
**Stuck on:** The OpenAI pricing page shows two pricing tables without clear labels, so it isn't obvious which one applies. Groq's Llama models are now contact-sales, so there is no public price to use.
**Tomorrow:** Full pricing data for 6 providers, cost engine levers, a no-double-count test, and a MODEL_TIERS draft.
