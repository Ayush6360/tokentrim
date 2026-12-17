# Architecture

TokenTrim is a Next.js (App Router) + TypeScript app. Today everything runs in the browser:
no server routes, no database. The pricing math is plain TypeScript with no React in it, so it
is easy to test and can move to the server later without changes.

```
src/
  app/page.tsx                 Server component: page shell, renders <Planner />
  components/
    Planner.tsx                Client component: reads the saved workload, builds the report
    WorkloadForm.tsx           The form (several workload lines + settings)
    Results.tsx                Headline numbers, per-line table, alternatives
    LeverChart.tsx             Savings by lever, as plain div bars
  lib/
    workload.ts                Zod schema for the form, example workload, safe parsing
    workloadStore.ts           localStorage store for useSyncExternalStore
    format.ts                  Money / percent formatting, clamping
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

## Not built yet

- Plain-English intake through an LLM (Day 4).
- Saving reports, email and share links (Day 5).
- Long-context prices, off-peak (DeepSeek) and background/flex tiers (OpenAI).
