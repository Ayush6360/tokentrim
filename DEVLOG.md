# DEVLOG

A technical log of the work, generated from the git history (newest day first). The daily narrative with hours, what I learned and where I got stuck is in [BUILD_LOG.md](BUILD_LOG.md).

## 2026-12-21
- `229295d` feat(intake): mark monthly volumes the model computed itself as inferred
- `d5b3031` docs: explain the volume check in PROMPTS.md
- `186afa3` docs: finish the self-rating in RETRO
- `7ce770c` docs: add day 6 build log

## 2026-12-20
- `227e825` feat(reports): save reports and leads in separate tables, with email and spam checks
- `923765e` feat(api): add rate-limited endpoint to save a report
- `682a2ac` feat(ui): save form whose call to action follows the saving size
- `c40076f` feat(share): public report page without personal details, with preview image and Twitter tags
- `ec01de6` feat(ui): use the landing headline and subheadline on the home page
- `72d5e74` docs: add go-to-market plan and unit economics
- `ffa4864` docs: add landing copy and metrics
- `2da2690` chore: ignore the Vercel CLI link folder
- `de617be` fix(ui): explain when the report email could not be sent, and still show the link
- `20e59bc` feat(email): send report emails through Brevo so any address gets them, keep Resend as fallback
- `2206a58` docs: add day 5 build log
- `5c08c46` feat(ui): tell users to check spam for the report email
- `11ed940` docs: write the README with screenshots, quick start and decisions
- `ad3763d` docs: update architecture with diagram, data flow, cost bounds and scaling plan
- `103d5ab` docs: list every test in TESTS.md
- `efd7cc8` docs: add what didn't work to PROMPTS.md
- `81d2a56` docs: quote Mermaid labels so the diagram renders on GitHub
- `7dfb517` docs: expand customer conversations with initials and quotes from notes
- `b9a6256` docs: add retrospective
- `2ba6247` docs: complete retrospective with self-rating
- `cc0b3cd` docs: add day 6 build log
- `017fd6d` docs: add demo video link to the README
- `8b782b2` docs: list every model price in the format the brief asks for
- `217faf8` docs: merge the two Dec 20 build log sessions into one Day 5 entry

## 2026-12-19
- `0c85812` feat(intake): add LLM output schema, system prompt and safe conversion to form lines
- `44269b3` feat(intake): add per-IP rate limiter and daily spend cap
- `7f2ac6d` feat(intake): add /api/intake route with timeout, fallback and tests
- `38f7b0a` feat(ui): add plain-English intake box and inferred badges on guessed fields
- `3451761` docs: add PROMPTS.md, env example and intake architecture notes
- `9465ef7` feat(intake): add Gemini as a free-tier provider, keep Claude as an option
- `2141f81` docs: explain intake provider choice and free Gemini key setup
- `2d7b0d4` fix(ui): escape apostrophe in intake hint
- `892dbc6` docs: add day 4 build log
- `9ff8c9b` feat(engine): add task type, quality need and Arena-based quality tiers
- `5770d0e` feat(engine): recommend the cheapest model that meets the quality tier, with reasons and trade-offs
- `6aaef5e` feat(intake): extract task type and quality need from descriptions
- `c29c2d6` feat(ui): task and quality fields, review step, top-3 options and savings callouts
- `06aec25` docs: quality tiers per task type with Arena sources
- `635a5ed` docs: update day 4 build log with brief gap fixes

## 2026-12-18
- `1c33a58` feat: add workload schema with safe parsing of saved input
- `ec563f8` feat(engine): build a report with per-line savings, lever totals and alternatives
- `660a9f2` feat(ui): add multi-line workload form saved in localStorage
- `4e80931` feat(ui): add results with headline numbers, lever chart, per-line table and alternatives
- `c81c598` docs: add architecture draft
- `97b2236` docs: add day 3 build log

## 2026-12-17
- `ac512b0` feat(pricing): add draft price table for 6 providers
- `ae05ec9` feat(engine): add cost levers for downgrade, routing, caching and commit discount
- `b1f596d` test(engine): add savings waterfall and no-double-count tests
- `f785331` docs: add MODEL_TIERS and PRICING_SOURCES drafts
- `e5261f3` feat(engine): add batch discount lever
- `32167d5` feat(engine): handle providers where batch and cache discounts do not stack
- `4a39656` fix(pricing): update prices from provider pages checked 2026-12-17
- `34ea2c9` docs: record checked prices and tier decisions
- `77cc7fd` docs: add day 2 build log
- `c82ae5b` docs: add customer conversation notes

## 2026-12-16
- `763d0b7` chore: scaffold Next.js + TypeScript app with Tailwind
- `3930664` test: add CI workflow and first cost engine test
- `cbb1c6f` docs: add day 1 build log
- `3f44262` docs: clarify day 1 build log
- `c07d3af` docs: tidy day 1 build log
