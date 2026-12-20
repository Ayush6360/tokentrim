# Architecture

TokenTrim is a Next.js 16 (App Router) + TypeScript app deployed on Vercel. The calculator runs in the
browser; the server does three things: plain-English intake (one LLM call), saving a report, and serving
public share pages with their preview images.

## System diagram

```mermaid
flowchart LR
  U["Visitor browser"] -->|types or describes workload| P["Planner page<br/>form + live results"]
  P <-->|save / read| LS[(localStorage)]
  P -->|POST description| I["/api/intake"]
  I -->|checks: length, rate limit, daily cap| I
  I -->|structured JSON request| G["Gemini 3.5 Flash-Lite<br/>or Claude"]
  G -->|JSON lines| I
  I -->|clamped, zod-validated lines<br/>with inferred flags| P
  P -->|review, then| E["Cost engine<br/>pure TypeScript"]
  E --> P
  P -->|POST email + workload| R["/api/reports"]
  R -->|workload| DBR[("Supabase: reports")]
  R -->|email, company, role| DBL[("Supabase: leads")]
  R -->|report link| M["Brevo / Resend"]
  S["/r/:id share page<br/>+ opengraph-image"] -->|reads only| DBR
  X[Someone opening a shared link] --> S
```

## Data flow: from a sentence to a shared report

1. **Describe.** The visitor types e.g. "support chatbot on GPT, about 3,000 chats a day, long system prompt".
2. **Intake.** `/api/intake` rejects the request early if the text is outside 10-2,000 characters, the IP is
   over 5 calls a minute or 30 a day, or today's spend cap is used up. Otherwise it calls the model with a
   JSON schema and a 20 s timeout (`src/lib/intake/`).
3. **Validate.** The reply is checked twice: the provider enforces the JSON shape, then `toWorkload.ts` clamps
   every number to the form's limits, fills missing values with defaults, and runs the form's own zod schema.
   Anything the model guessed is marked *inferred*.
4. **Review.** The lines replace the form and a review panel hides the results until the visitor confirms.
5. **Calculate.** `buildReport` (pure TypeScript, no AI) prices each line, picks the cheapest model that meets
   the quality tier for its task (`src/lib/quality/tiers.ts`), plans the levers and runs the savings waterfall.
   Results update on every keystroke; the workload is saved in `localStorage`.
6. **Save.** The visitor leaves an email. `/api/reports` validates it, checks a honeypot and a per-IP rate limit,
   writes the workload to `reports` and the person to `leads`, then emails the link (best effort).
7. **Share.** `/r/<id>` rebuilds the report from the stored workload with the same engine, so it always matches
   the math. `opengraph-image.tsx` draws the yearly saving into a 1200×630 preview; Twitter card tags point to it.

## Code layout

```
src/
  app/
    page.tsx                     Home: headline + <Planner />
    api/intake/route.ts          Plain-English intake (thin wrapper around lib/intake/handle.ts)
    api/reports/route.ts         Save a report (thin wrapper around lib/reports/handle.ts)
    r/[id]/page.tsx              Public shared report + metadata (OG / Twitter)
    r/[id]/opengraph-image.tsx   Generated link preview
  components/                    Planner, IntakeBox, ReviewPanel, WorkloadForm, Results, LeverChart, SaveReport
  lib/
    workload.ts                  Zod schema for the form; validates anything from outside the code
    pricing/models.ts            Price table: 6 providers, 16 models, each row with source date
    quality/tiers.ts             Arena scores → tier per task type; what each quality need allows
    engine/                      currentCost, levers, waterfall, report, reason (no React, no AI)
    intake/                      Prompt, schema, callers (Gemini / Claude), limits, handler
    reports/                     Save schema, store (Supabase or memory), email (Brevo / Resend), handler
supabase/schema.sql              The two tables, with row-level security on
```

Route files are thin: each `handle.ts` takes its dependencies (model caller, store, email sender, rate limiter)
as arguments, so the logic is tested without Next.js, network or keys.

## Why this stack

- **Next.js + React.** One project gives the interactive calculator, the API routes that keep keys on the server,
  server-rendered share pages with dynamic metadata, and Open Graph images, all deployed in one step on Vercel.
  The share page and its preview image are the growth loop, and they need server rendering to work in link previews.
- **TypeScript (strict) + zod.** The money math has to be right, and data arrives from four untrusted places
  (localStorage, the LLM, the request body, the database). One zod schema checks all of them.
- **Tailwind, no component library, no chart library.** The lever chart is a few divs. Less JavaScript is part of
  why Lighthouse performance is 99 on mobile.
- **Supabase.** Real Postgres with a free tier, and Vercel's marketplace wires its keys in without them passing
  through anyone's hands.
- **Vitest.** Fast, TypeScript-native, and the engine has no framework code to mock.

## Keeping LLM cost and latency bounded

- **One call per intake, no retries**, 4,000 output tokens max, 20 s timeout. The cheapest checks run first, so
  bad or abusive requests never reach the model.
- **Small, cheap model.** Gemini 3.5 Flash-Lite. A typical call (~2,000 in, ~400 out) costs about $0.0016 at
  paid rates.
- **Per-IP limits:** 5 calls a minute, 30 a day.
- **Daily spend cap:** every call, including failed ones, is priced from our own table and added to a daily total.
  At `INTAKE_DAILY_BUDGET_USD` (default $2) the route stops calling the model and tells visitors to use the form.
- **The hard ceiling is the key itself.** The rate limiter and cap live in server memory, so each Vercel instance
  keeps its own count and they reset on a cold start. On its own that could not promise "never more than $5 a
  day". The deployed key is a Gemini free-tier key on a Google project without billing, so Google cannot charge
  it at all; when free-tier quota runs out, calls fail and the manual form takes over. With a paid key, the next
  step is moving the counters to a shared store (see below) and setting a budget alert at the provider.

## What I'd change for 10,000 reports a day

10,000 saved reports a day is about 7 a minute on average, maybe 50 a minute at peak. Postgres handles that
easily; the weak points are the in-memory parts and the LLM.

1. **Shared rate limits and spend cap.** Move the counters from memory to Redis (Upstash) or a Postgres table with
   atomic increments, so limits hold across every serverless instance.
2. **Cache intake answers.** Many descriptions are near-duplicates ("support bot on GPT"). Hash the normalised text
   and reuse the answer for a day; it cuts both cost and latency.
3. **Paid LLM tier with a budget.** At maybe 30% of visitors using intake, 3,000+ calls a day is ~$5/day on
   Flash-Lite. Move to the paid tier (which also keeps prompts out of training), with a provider-side budget alert.
4. **Cache share pages.** A saved report never changes, so render `/r/<id>` and its image once and cache them at the
   edge with `use cache`, instead of reading the database on every view. Shared links are read far more than written.
5. **Email through a queue.** Send emails from a background job with retries instead of inside the request, and use a
   verified domain for deliverability.
6. **Analytics events** for the funnel in METRICS.md, written to a separate table or tool, not the hot path.
7. **Database housekeeping:** an index on `leads.created_at` for the sales team's queries, and a retention policy for
   reports nobody has opened in a year.
