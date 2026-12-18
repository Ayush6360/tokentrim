# Architecture

TokenTrim is a Next.js (App Router) + TypeScript app. The calculator runs entirely in the browser;
the only server code is `/api/intake`, which turns a plain-English description into form lines with an LLM.
There is no database yet. The pricing math is plain TypeScript with no React in it, so it
is easy to test and can move to the server later without changes.

```
src/
  app/page.tsx                 Server component: page shell, renders <Planner />
  app/api/intake/route.ts      POST: plain-English description -> form lines (thin wrapper)
  components/
    Planner.tsx                Client component: reads the saved workload, builds the report
    IntakeBox.tsx              "Describe it in words" box + the inferred badge
    WorkloadForm.tsx           The form (several workload lines + settings)
    Results.tsx                Headline numbers, per-line table, alternatives
    LeverChart.tsx             Savings by lever, as plain div bars
  lib/
    workload.ts                Zod schema for the form, example workload, safe parsing
    workloadStore.ts           localStorage store for useSyncExternalStore
    format.ts                  Money / percent formatting, clamping
    intake/                    Plain-English intake (see PROMPTS.md)
      schema.ts                What the LLM must return + request validation
      prompt.ts                System prompt, built from the price table
      toWorkload.ts            LLM answer -> clamped, validated form lines
      extract.ts               One intake call, behind a fake-able interface
      callers/                 Gemini (free tier, default) and Claude; picked from env keys
      limits.ts                Per-IP rate limiter, daily spend cap
      handle.ts                The route's logic, testable without Next.js
    pricing/
      types.ts                 ModelPrice type
      models.ts                Price table (6 providers x flagship/mid/small)
    engine/
      currentCost.ts           List-price cost of one workload line
      levers.ts                costWithPlan(): one cost with all levers applied together
      waterfall.ts             Savings per lever, adding up exactly to the total
      report.ts                Whole form -> report (plans, totals, alternatives)
```

## Data flow

1. **Input.** The user edits the form. Every change is saved to `localStorage` (`workloadStore.ts`).
2. **Read back.** `Planner` reads the saved value with React's `useSyncExternalStore`. On the server
   (and during hydration) it renders the example workload; in the browser it renders what was saved.
   Anything read from storage is checked with zod (`parseWorkload`). Bad or old data falls back to the example.
3. **Plan.** `buildReport` turns each line into a lever plan (`planFor`):
   - *Route*: the "simple requests" share goes to the same provider's small model.
   - *Cache*: the "repeated prompt" share, with an assumed 80% hit rate.
   - *Batch*: the "can wait 24h" share.
   - *Downgrade* (opt-in): one tier down at the same provider.
   - *Commit* (opt-in): 20% off.
4. **Price.** `savingsWaterfall` switches the levers on one at a time and records each saving.
   Each step works on what the previous steps left, so per-lever savings add up exactly to the total.
5. **Show.** `Results` shows the totals, the lever chart, each line's changes in plain English,
   and the 3 cheapest same-size models at other providers.

## Key decisions

- **One page, live results.** The results update as you type, so there is no separate results
  route or "submit" step yet. A shareable results URL comes on Day 5.
- **No double counting by construction.** We never add up savings computed separately; see `waterfall.ts`.
- **Quality-sensitive levers are opt-in or caveated.** Downgrade is off by default, and every routing
  or downgrade suggestion says to test quality first. All three customer conversations asked for this.
- **No chart library.** The lever chart is a handful of divs: less JavaScript, and easy to read.
- **Validation at the edge.** Data from outside the code (localStorage today, an LLM and a database later)
  goes through zod before the engine sees it.

## Plain-English intake

`/api/intake` checks, cheapest first: is a key configured, is the text 10-2,000 characters, is this IP
under 5 calls a minute and 30 a day, is today's spend under the cap. Only then does it call the LLM (Gemini by default, Claude
if configured) with structured outputs and a 20 s timeout. The answer is clamped and validated, and guessed fields carry an
"inferred" badge in the form until edited. Any failure returns a friendly message and leaves the form as it
was. Limits live in server memory, so they reset on restart and are per instance. Details in PROMPTS.md.

## Not built yet

- Saving reports, email and share links (Day 5).
- Long-context prices, off-peak (DeepSeek) and background/flex tiers (OpenAI).
