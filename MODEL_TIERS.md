# Model tiers

Every provider's models are sorted into three sizes so the engine can suggest a
like-for-like downgrade ("flagship → mid") or route easy traffic to a "small" model.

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
the downgrade suggestions misleading, so the engine skips it.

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
