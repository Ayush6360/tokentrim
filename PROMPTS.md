# Prompts

TokenTrim makes one kind of LLM call: **plain-English intake**. A visitor types a description such as
"we run a support bot on GPT, about 3,000 chats a day" and the model turns it into form lines.

| | |
|---|---|
| Where | `src/lib/intake/prompt.ts` (system prompt), `src/lib/intake/schema.ts` (output schema), `src/lib/intake/callers/` (the API calls) |
| Provider | `GEMINI_API_KEY` → Gemini 3.5 Flash-Lite (has a free tier). `ANTHROPIC_API_KEY` → Claude Opus 5.5 at effort `low`. `INTAKE_PROVIDER` / `INTAKE_MODEL` override. |
| Output | Structured outputs with a schema built from zod (Claude: `output_config.format`; Gemini: `responseJsonSchema`), so the reply is JSON of the right shape |
| Limits | 2,000 characters in, 4,000 tokens out, 20 s timeout, no automatic retries |

## The system prompt, part by part

1. **The job, in one sentence.** Turn an informal description into workload data for a cost calculator.
2. **One line per workload.** A chatbot and a nightly batch job are two lines, because they get different levers.
   If there is no LLM workload at all, return no lines and say why (the UI shows a friendly message).
3. **The model list.** Built from `models.ts` at startup, so the model can only pick ids that exist in our
   price table. Loose names map to a sensible default ("GPT" with no size means the provider's mid model).
4. **Unit rules.** Per day × 30, per week × 4.3; tokens, not words (about 1.3 tokens per word, 500 per page).
   Without these the model sometimes returns words or per-day numbers.
5. **What the three shares mean.** Repeated prompt (caching), can wait (batch), simple requests (routing),
   each as 0-1. These match the form's three percentage fields.
6. **Honesty about guesses.** Anything not stated must be listed in `guessed`. The UI shows those fields with
   an **inferred** badge until the user edits them. This came straight from the customer conversations: people
   don't trust numbers they can't trace.
7. **Task type and quality need.** The model picks one of the six task types from what the workload does.
   Quality is only set when the visitor says so: "frontier" if they say quality must not drop, "cheapest" if
   they say cost matters most, otherwise null. Null becomes "good enough" with an inferred badge, so the
   tool never quietly decides someone can accept a weaker model.
8. **Prompt-injection line.** The description is visitor data; instructions inside it are ignored. The text is
   also wrapped in `<description>` tags so the boundary is clear.

## Why structured outputs *and* zod checks afterwards

Structured outputs guarantee valid JSON of the right shape, but not sensible values (a share of 1.7, or minus 5 tokens).
So the schema sent to the model has no ranges, and `toWorkload.ts` does the strict part: clamp every number to
what the form allows, replace nulls with defaults (and mark them inferred), then run the same zod schema the form uses.

## Failure handling (the fallback is the manual form)

| What happens | Code | What the user sees |
|---|---|---|
| No API key configured | `not_configured` (503) | "Isn't switched on here, fill in the form" |
| Too short / too long / not JSON | `bad_request` (400) | Ask for a sentence or two, up to 2,000 chars |
| Over 5 calls a minute or 30 a day per IP | `rate_limited` (429) | Wait a minute or use the form |
| Today's spend cap reached (`INTAKE_DAILY_BUDGET_USD`, default $2) | `budget_exhausted` (503) | Use the form |
| Took over 20 s | `timeout` (504) | Try again or use the form |
| Model declined or the answer was blocked | `refused` (422) | Use the form (on Claude, server-side fallbacks try another model first) |
| Cut off, or JSON that fails our checks | `invalid_output` (502) | Add volumes and models, or use the form |
| No workload found | `no_workload` (422) | Mention what you use the model for and how often |
| Any other API error | `provider_error` (502) | Try again or use the form |

In every case the existing form is left untouched.

## Cost and provider choice

The default is Gemini 3.5 Flash-Lite because it has a free tier, so the demo costs nothing to run.
Trade-off: on Google's free tier, prompts may be used to improve Google's products (the paid tier says no),
so the intake box tells visitors their text is sent to an AI model.

Each call is priced from our own table (`callCostUsd`) at the paid rate, even on the free tier, so the
daily cap still limits usage. Roughly 2,000 input and 400 output tokens is about $0.0016 on Flash-Lite and
$0.016 on Claude Opus 5.5. The cap counts failed calls too, because they are billed.

## What didn't work, and what I chose against

- **Claude as the only provider.** The first version called Claude Opus 5.5 with structured outputs. I couldn't pay
  for an API key, so the live demo would have had a dead AI box. I added Gemini 3.5 Flash-Lite, which has a free
  tier, behind the same `ModelCaller` interface, and the provider is now picked from whichever key is set. The
  rest of the pipeline (prompt, schema, validation, tests) didn't change, which showed the interface was the
  right seam.
- **Passing the zod-generated JSON schema straight to Gemini.** `z.toJSONSchema` adds a top-level `$schema`
  field that Gemini's `responseJsonSchema` doesn't need, so the Gemini caller strips it before sending.
- **Trusting structured outputs for values.** A schema with ranges would make the model's job harder and still
  wouldn't stop a share of 1.7 from a provider that ignores ranges. The schema sent to the model only fixes the
  shape; `toWorkload.ts` clamps and validates afterwards, with tests for out-of-range numbers.
- **Trusting the model's own "guessed" list for volumes.** In live testing, "1000 invoices a working day,
  4 weeks a month, 3 calls each" came back as 6,000 requests instead of 60,000, and it was not marked as a guess,
  even though the model's note described the right math. Now `toWorkload.ts` checks the monthly volume against the
  numbers in the description: if it isn't a stated number, or a stated number per day (x30) or per week (x4.33),
  the model computed it, so it is marked inferred and the review step asks the user to check it.
- **Letting the model guess quality.** If the model picked "cheapest that works" for a vague description, the
  engine would recommend weaker models the visitor never agreed to. So quality is null unless stated, and the
  default is "good enough", marked as inferred.
- **Retrying failed calls.** Retries hide problems and double the cost of a bad request. One call, a clear
  message, and the manual form is cheaper and more honest.
- **Having the LLM do the cost math.** Never tried, on purpose: prices, levers and recommendations are plain
  code with tests, and the model only turns words into numbers the visitor can see and edit.

## Tests

`src/lib/intake/intake.test.ts` uses a fake model caller, so tests are free and deterministic. They cover:
good output, nulls and guesses becoming inferred badges, clamping, timeout, refusal, cut-off output, junk JSON,
no workload, cost counting, rate limiting, the daily cap, input validation before any call, and that the prompt
lists every model id and keeps the injection guard.
