# Tests

80 automated tests in 10 files, run with [Vitest](https://vitest.dev). All of them run on every push to `main` in GitHub Actions (`.github/workflows/ci.yml`), together with lint and type-check.

## How to run

```bash
npm install
npm test            # all tests once
npx vitest          # watch mode
npx vitest run src/lib/engine   # just the cost engine
```

The tests need no API keys or network: the LLM, the database and the email service are replaced with fakes passed in as arguments.

## What the brief asks for, and where it is

| Requirement | Tests |
|---|---|
| At least 5 on the cost engine | 28 in `src/lib/engine/` |
| One proving levers aren't double-counted | `waterfall.test.ts` > *lever savings add up to exactly list cost minus final cost*, and `report.test.ts` > *per-lever totals add up to the total saving* |
| At least 2 validating LLM output | `intake.test.ts`: *keeps stated values and marks guessed ones as inferred*, *clamps out-of-range numbers instead of trusting the model*, *handles a refusal, a cut-off reply and junk JSON*, *marks a volume the model computed itself as inferred*, and more (22 in the file) |

## Every test, by file

### `src/lib/engine/currentCost.test.ts` (2)

List-price cost of one workload line.

- monthlyListCost › prices input and output tokens per million
- monthlyListCost › is zero for zero requests

### `src/lib/engine/levers.test.ts` (12)

Each lever on its own: model switch, routing, caching, batch, commitment, and how caching and batch stack per provider.

- costWithPlan › equals the list cost when no lever is used
- costWithPlan › downgrade: prices everything on the new model
- costWithPlan › routing: splits requests between the two models
- costWithPlan › caching: bills cache hits, cache writes and fresh input separately
- costWithPlan › caching: does nothing for a model with no cache price
- costWithPlan › commit: takes the discount off the final total
- costWithPlan › rejects shares outside 0-1
- batch lever › discounts only the batched share
- batch lever › changes nothing when the provider has no batch tier
- batch lever › works inside costWithPlan
- batch lever › stacks with caching by default
- batch lever › drops the cache discount for batched requests when the provider does not stack them

### `src/lib/engine/waterfall.test.ts` (4)

**No double counting:** per-lever savings add up exactly to list cost minus final cost, and are smaller than adding each lever's saving on its own.

- no double counting › lever savings add up to exactly list cost minus final cost
- no double counting › never saves more than the bill or goes below zero
- no double counting › is less than naively adding each lever's saving on its own
- no double counting › skips levers that are not in the plan

### `src/lib/engine/report.test.ts` (10)

Recommendations: cheapest model that meets the quality tier, never below it, the 5% minimum saving, routing target, totals across lines, growth multiplier, top-3 options.

- planFor › moves to the cheapest model whose tier meets the requirement
- planFor › never suggests a model below the required tier
- planFor › does not suggest a switch that saves less than 5%
- planFor › routes to the small model of the provider the main traffic ends up on
- planFor › only adds the levers the user filled in
- buildReport › adds the lines up
- buildReport › per-lever totals add up to the total saving (no double counting across lines)
- buildReport › scales with the growth multiplier
- buildReport › lists up to 3 options that all meet the requirement, cheapest first
- buildReport › reports a zero saving share when there is no spend

### `src/lib/quality/tiers.test.ts` (5)

Quality tiers: every priced model has a benchmark entry, unranked models are Basic, coding board for code and agentic tasks.

- quality tiers › has a benchmark entry (score or explicit null) for every model in the price table
- quality tiers › puts unranked models in the basic tier
- quality tiers › uses the coding board for code and agentic tasks
- quality tiers › asks more for harder tasks under 'cheapest that works'
- quality tiers › always leaves at least one model for every task and quality level

### `src/lib/pricing/models.test.ts` (6)

Price table sanity: 6 providers, unique ids, cache and batch never above input price, real check dates.

- price table › has unique ids
- price table › has at most one model per provider and size
- price table › covers all 6 providers with a flagship and a small model
- price table › never prices a cache hit or batch above the normal input price
- price table › uses a real YYYY-MM-DD date once a row is verified
- price table › throws on an unknown model id

### `src/lib/intake/intake.test.ts` (22)

**LLM output validation** and the intake route: inferred flags, defaults, clamping bad numbers, checking the monthly volume against the description, timeout, refusal, cut-off and junk JSON, cost counting, rate limit, daily cap, input checks, prompt contents.

- toWorkloadLine › keeps stated values and marks guessed ones as inferred
- toWorkloadLine › fills nulls with defaults and marks them inferred
- toWorkloadLine › clamps out-of-range numbers instead of trusting the model
- extractWorkload › returns form lines on a good reply
- extractWorkload › falls back cleanly on a timeout
- extractWorkload › treats other errors as a provider problem
- extractWorkload › handles a refusal, a cut-off reply and junk JSON
- extractWorkload › still reports what a failed call cost, so the spend cap counts it
- callCostUsd › prices the call from our own table
- limits › rate limiter allows max calls per window, then resets
- limits › spend cap blocks once reached and resets the next UTC day
- handleIntake › returns lines on success
- handleIntake › rejects bad input before calling the model
- handleIntake › returns 503 when no API key is configured
- handleIntake › returns 429 when rate limited
- handleIntake › stops calling the model once the daily budget is used up
- system prompt › lists every model id the form accepts
- system prompt › tells the model to treat the description as data
- checking the monthly volume against the description › reads numbers written with commas, k and million
- checking the monthly volume against the description › trusts a volume the user stated per month, per day or per week
- checking the monthly volume against the description › marks a volume the model computed itself as inferred (the 6,000 vs 60,000 invoice case)
- checking the monthly volume against the description › leaves a stated volume unmarked

### `src/lib/intake/callers/callers.test.ts` (5)

Provider choice from environment keys, and the JSON schema sent to Gemini.

- callerFromEnv › is off when no key is set
- callerFromEnv › uses Gemini when only a Gemini key is set
- callerFromEnv › uses Anthropic when only an Anthropic key is set
- callerFromEnv › is off when INTAKE_PROVIDER names a provider without a key
- JSON schema sent to Gemini › lists the model ids and allows null for unknown values

### `src/lib/reports/reports.test.ts` (11)

Saving a report: reports and leads stored separately (no email in the public data), bad email, honeypot, rate limit, email failure, store failure, Brevo request.

- handleSaveReport › saves the workload and the lead separately, and emails the link
- handleSaveReport › rejects a bad email without saving
- handleSaveReport › gives bots that fill the honeypot a fake success and stores nothing
- handleSaveReport › rate limits
- handleSaveReport › still returns the link when the email fails
- handleSaveReport › returns 500 when the store fails
- handleSaveReport › drops the review flag before saving
- report ids and email › makes short random ids that match the route pattern
- report ids and email › writes an honest email for small savings
- brevoSender › posts the email to Brevo with the verified sender
- brevoSender › throws when Brevo refuses, so the page can say the email failed

### `src/lib/workload.test.ts` (3)

Reading the saved form back from localStorage, with fallback on broken data.

- parseWorkload › gives the example when nothing is saved
- parseWorkload › reads back a valid saved workload
- parseWorkload › falls back to the example on broken JSON or bad values
