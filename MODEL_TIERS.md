# Model tiers

Every provider's models are sorted into three sizes so the engine can suggest a
like-for-like downgrade ("flagship → mid") or route easy traffic to a "small" model.

- **flagship**: the provider's strongest generally available model for everyday API use.
- **mid**: the balanced default most teams ship with.
- **small**: the cheapest model that is still useful for simple tasks (classification, extraction, routing).

| Provider | Flagship | Mid | Small |
|---|---|---|---|
| Anthropic | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna |
| Google | Gemini 3.1 Pro (preview) | Gemini 3.5 Flash | Gemini 3.1 Flash-Lite |
| Mistral | Mistral Large 4 | Mistral Small 4 | Ministral 3 (3B) |
| DeepSeek | DeepSeek V4 Pro | n/a | DeepSeek Flash |
| Groq (open-weight) | gpt-oss-120b | n/a | gpt-oss-20b |

## Why some cells are n/a

DeepSeek only offers two models, and Groq's public price list only has two open-weight
models with a public price (its Llama models are contact-sales). Inventing a mid tier
would make the downgrade suggestions misleading, so the engine skips it.

## Open decisions

- **Anthropic flagship: Opus 5.5 or Fable 5.2?** Fable ($8 / $40) sits above Opus. Draft uses Opus
  because it is the model most teams actually run at scale.
- **OpenAI flagship name and price.** The pricing page and the compare page disagree (6.2 vs 6.3 Astra),
  and there are two unlabeled Standard tables.
- **Gemini Pro is a preview model.** Is a preview model acceptable as a flagship?
- **Mistral mid vs small.** Small 4 and Ministral 3 are close in price; is Small 4 really "mid"?
