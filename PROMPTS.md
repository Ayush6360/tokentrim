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
7. **Prompt-injection line.** The description is visitor data; instructions inside it are ignored. The text is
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

## Tests

`src/lib/intake/intake.test.ts` uses a fake model caller, so tests are free and deterministic. They cover:
good output, nulls and guesses becoming inferred badges, clamping, timeout, refusal, cut-off output, junk JSON,
no workload, cost counting, rate limiting, the daily cap, input validation before any call, and that the prompt
lists every model id and keeps the injection guard.
