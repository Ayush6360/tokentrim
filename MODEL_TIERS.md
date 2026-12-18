# Model tiers

This file has two parts:

1. **Quality tiers per task type** decide which cheaper models the engine may recommend
   (`src/lib/quality/tiers.ts`).
2. **Sizes per provider** (flagship / mid / small) decide where the routing lever sends
   simple requests (the provider's small model).

## 1. Quality tiers per task type

Every model is placed from a public leaderboard score, never from "model X feels better".

| Task type | Leaderboard used | Why |
|---|---|---|
| Chat, classification / extraction, summarisation, RAG / Q&A | [Arena Text, overall](https://arena.ai/leaderboard/chat/text) | Blind human votes on real prompts; the widest coverage of the models we price |
| Code generation, agentic / multi-step | [Arena Text, Coding category](https://arena.ai/leaderboard/chat/text/coding) | Coding prompts only; the closest public proxy for tool-heavy agent work |

Scores read on 2026-12-19 (the leaderboards were last updated Dec 18, 2026).

**Tier thresholds:** Text: Frontier ≥ 1500, Strong ≥ 1450, otherwise Basic.
Coding: Frontier ≥ 1540, Strong ≥ 1500, otherwise Basic.

| Model | Arena Text | Text tier | Arena Coding | Coding tier |
|---|---|---|---|---|
| GPT-6.3 Astra | 1550 | Frontier | 1575 | Frontier |
| Gemini 4 Carbon | 1527 | Frontier | 1555 | Frontier |
| Claude Opus 5.5 | 1504 | Frontier | 1543 | Frontier |
| Gemini 4 Hydrogen | 1494 | Strong | 1516 | Strong |
| Claude Sonnet 5.5 | 1473 | Strong | 1516 | Strong |
| GPT-6.2 Sol | 1465 | Strong | 1516 | Strong |
| DeepSeek V4 Pro | 1458 | Strong | 1501 | Strong |
| Gemini 3.5 Flash-Lite | 1455 | Strong | 1502 | Strong |
| GPT-6 Luna | 1441 | Basic | 1500 | Strong |
| DeepSeek Flash (V4.1) | 1436 | Basic | 1484 | Basic |
| Mistral Large 4 | 1423 | Basic | 1488 | Basic |
| Claude Haiku 5.5 | 1422 | Basic | 1489 | Basic |
| gpt-oss-120b (Groq) | 1352 | Basic | 1389 | Basic |
| gpt-oss-20b (Groq) | 1317 | Basic | 1368 | Basic |
| Mistral Small 4 | not ranked | Basic | not ranked | Basic |
| Ministral 3 (3B) | not ranked | Basic | not ranked | Basic |

**What each quality requirement allows:**

| Requirement | Chat, extraction, summarisation | RAG, code, agentic |
|---|---|---|
| Must stay frontier | Frontier only | Frontier only |
| Good enough is fine | Frontier or Strong | Frontier or Strong |
| Cheapest that works | Any tier | Frontier or Strong |

The engine recommends the cheapest model that meets the requirement, and only if it is at
least 5% cheaper than the current model at list price. Smaller gains are not worth a migration
and a round of quality testing.

### Where I used judgment

- **The thresholds.** 1500 / 1450 (text) and 1540 / 1500 (coding) are my cut-offs. On coding there
  is a clear gap: the top three are at 1543+ and the next models are at 1516. On text the gap is
  small (Opus 5.5 at 1504, Gemini 4 Hydrogen at 1494), so that line is the most debatable one.
  Arena scores have confidence intervals of several points, so a model close to a line could
  reasonably sit on either side. The same three providers' flagships are on top of both boards,
  which is why I kept 1500 as the text line.
- **"Cheapest that works" still asks for Strong on RAG, code and agents.** Weak models fail
  these tasks in ways that cost more than the tokens saved (wrong answers from documents, broken
  code, agents that loop). Simple extraction and summarisation are where small models hold up.
- **Arena variants.** Arena lists models by reasoning setting, e.g. "Claude Opus 5.5 (High)" or
  "GPT-6.3 Astra (Max)". I used the variant shown on the board. For DeepSeek V4 Pro I used the
  plain "DeepSeek-V4-Pro" entry (1458) rather than the dated "High" one (1464). Both are Strong.
- **DeepSeek Flash.** Arena lists "DeepSeek-V4-Flash"; our priced model is DeepSeek's current
  Flash (V4.1), so I used the V4 Flash score as the closest public number.
- **Unranked models go to Basic.** Mistral Small 4 and Ministral 3 (3B) are not on either board,
  so the engine never suggests them as a quality-preserving switch. That is conservative on purpose.
- **Coding as a proxy for agentic work.** No public leaderboard covers all 16 models on agent tasks,
  so the coding board stands in for it.

## 2. Sizes per provider (used for routing)

Every provider's models are sorted into three sizes so the routing lever can send easy
traffic to the provider's "small" model.

- **flagship**: the provider's strongest generally available model for everyday API use.
- **mid**: the balanced default most teams ship with.
- **small**: the cheapest current model that is still useful for simple tasks (classification, extraction, routing).

| Provider | Flagship | Mid | Small |
|---|---|---|---|
| Anthropic | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna |
| Google | Gemini 4 Carbon | Gemini 4 Hydrogen | Gemini 3.5 Flash-Lite |
| Mistral | Mistral Large 4 | Mistral Small 4 | Ministral 3 (3B) |
| DeepSeek | DeepSeek V4 Pro | n/a | DeepSeek Flash |
| Groq (open-weight) | gpt-oss-120b | n/a | gpt-oss-20b |

## Why some cells are n/a

DeepSeek only offers two models, and Groq's price list only has two open-weight text models
with a public price (its Llama models are contact-sales). Inventing a mid tier would make
the size table misleading, so it is left empty. Model switches use the quality tiers above, so
they are not limited by this.

## Judgment calls

- **Anthropic flagship is Opus 5.5, not Fable 5.2.** Fable ($8 / $40) is pricier and aimed at the
  hardest reasoning work. Anthropic's own pricing page says to start with Opus 5.5 for most
  workloads, so Opus is what most teams would actually run at scale.
- **OpenAI flagship is GPT-6.3 Astra.** The pricing page now lists it first, at the same
  price as 6.2 Astra, so the Day 1 naming mismatch no longer matters for cost. GPT-6.1 Terra ($1 / $5) sits between Sol and Luna; it was left
  out to keep one model per tier.
- **Google moved to Gemini 4.** The Day 1 draft used Gemini 3.x, but Gemini 4 Carbon is now
  Google's most capable model and is not a preview, which settles the "preview as flagship" worry.
  Hydrogen is mid rather than Neon ($3 / $15) because Google pitches it for everyday work.
  3.5 Flash-Lite is the newest small model; 3.1 Flash-Lite is a bit cheaper but older.
  Gemini 3.8 Flash ($0.75 / $3.75) was skipped because its price is only listed "through December 31, 2026".
- **Mistral Small 4 stays mid.** It costs about the same as Ministral 3 (3B) on input but 6x more on
  output, and it is the stronger general model.
