# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Read the brief and picked the stack. Set up the repo with Claude's help: Claude generated the scaffold, CI and first test, and I reviewed them. Scaffolded a Next.js + TypeScript app with Tailwind. Set up CI on GitHub Actions (lint, typecheck, tests), which passed on the first push. Wrote the first cost function (`currentCost`) with 2 tests. Fixed the typecheck script to run `next typegen` first, because `LayoutProps` is a generated type and `tsc` failed without it. Created the public repo and pushed.
**Learned:** In this Next.js version, `LayoutProps` is a generated type, so plain `tsc` fails in CI unless `next typegen` runs first. Also, LLM pricing pages are messier than I expected (unlabeled tables, contact-sales models).
**Stuck on:** The OpenAI pricing page shows two pricing tables without clear labels, so it isn't obvious which one applies. Groq's Llama models are now contact-sales, so there is no public price to use.
**Tomorrow:** Full pricing data for 6 providers, cost engine levers, a no-double-count test, and a MODEL_TIERS draft.
